import Joi from "joi";
import prisma from "../models/prisma.js";

function joiMessage(error) {
  return error.details[0]?.message?.replace(/"/g, "") || "Validation failed";
}

function dateKey(d) {
  const x = new Date(d);
  const y = x.getFullYear();
  const m = String(x.getMonth() + 1).padStart(2, "0");
  const day = String(x.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function timeLabel(d) {
  const x = new Date(d);
  const hh = String(x.getHours()).padStart(2, "0");
  const mm = String(x.getMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

export async function getBookingLinkPublic(req, res) {
  const slug = req.params.slug;
  if (!slug || typeof slug !== "string") {
    return res.status(404).json({ message: "Link not found" });
  }

  const link = await prisma.bookingLink.findFirst({
    where: { slug, isActive: true },
    include: {
      timeSlots: {
        orderBy: [{ date: "asc" }, { startTime: "asc" }],
        include: { booking: true },
      },
    },
  });

  if (!link) {
    return res.status(404).json({ message: "Link not found" });
  }

  const datesSet = new Set();
  const slotsByDate = {};

  for (const slot of link.timeSlots) {
    const dk = dateKey(slot.date);
    datesSet.add(dk);
    if (!slotsByDate[dk]) slotsByDate[dk] = [];
    const booked = Boolean(slot.booking) || !slot.isAvailable;
    slotsByDate[dk].push({
      id: slot.id,
      startTime: timeLabel(slot.startTime),
      endTime: timeLabel(slot.endTime),
      startDateTime: slot.startTime.toISOString(),
      endDateTime: slot.endTime.toISOString(),
      isBooked: booked,
    });
  }

  const dates = Array.from(datesSet).sort();

  return res.json({
    title: link.title,
    slug: link.slug,
    dates,
    slotsByDate,
  });
}

export async function bookSlot(req, res) {
  const slug = req.params.slug;

  const schema = Joi.object({
    timeSlotId: Joi.string().uuid().required(),
    guestEmail: Joi.string().trim().email().required(),
  });

  const { error, value } = schema.validate(req.body, { abortEarly: true });
  if (error) {
    return res.status(400).json({ message: joiMessage(error) });
  }

  try {
    const result = await prisma.$transaction(async (tx) => {
      const slot = await tx.timeSlot.findFirst({
        where: {
          id: value.timeSlotId,
          bookingLink: { slug, isActive: true },
        },
        include: { booking: true, bookingLink: true },
      });

      if (!slot) {
        const err = new Error("NOT_FOUND");
        throw err;
      }

      if (slot.booking || !slot.isAvailable) {
        const err = new Error("TAKEN");
        throw err;
      }

      await tx.booking.create({
        data: {
          timeSlotId: slot.id,
          guestEmail: value.guestEmail.toLowerCase(),
        },
      });

      await tx.timeSlot.update({
        where: { id: slot.id },
        data: { isAvailable: false },
      });

      return { ok: true };
    });

    return res.status(201).json({ message: "Booking confirmed", ...result });
  } catch (e) {
    if (e.message === "NOT_FOUND") {
      return res.status(404).json({ message: "Slot or link not found" });
    }
    if (e.message === "TAKEN") {
      return res.status(409).json({ message: "This time slot is no longer available" });
    }
    if (e.code === "P2002") {
      return res.status(409).json({ message: "You already have a booking for this slot" });
    }
    throw e;
  }
}
