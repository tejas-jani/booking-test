import Joi from "joi";
import { nanoid } from "nanoid";
import prisma from "../models/prisma.js";

function joiMessage(error) {
  return error.details[0]?.message?.replace(/"/g, "") || "Validation failed";
}

function parseSlotDateTime(dateStr, timeStr) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr);
  const t = /^(\d{1,2}):(\d{2})$/.exec(timeStr.trim());
  if (!m || !t) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]) - 1;
  const d = Number(m[3]);
  const hh = Number(t[1]);
  const mm = Number(t[2]);
  if (hh > 23 || mm > 59) return null;
  return new Date(y, mo, d, hh, mm, 0, 0);
}

export async function createBookingLink(req, res) {
  const slotSchema = Joi.object({
    date: Joi.string()
      .pattern(/^\d{4}-\d{2}-\d{2}$/)
      .required(),
    startTime: Joi.string()
      .pattern(/^\d{1,2}:\d{2}$/)
      .required(),
    endTime: Joi.string()
      .pattern(/^\d{1,2}:\d{2}$/)
      .required(),
  });

  const schema = Joi.object({
    title: Joi.string().allow("", null).max(500).optional(),
    slots: Joi.array().items(slotSchema).min(1).required(),
  });

  const { error, value } = schema.validate(req.body, { abortEarly: true });
  if (error) {
    return res.status(400).json({ message: joiMessage(error) });
  }

  const normalized = [];
  for (const s of value.slots) {
    const dayStart = parseSlotDateTime(s.date, "0:00");
    const start = parseSlotDateTime(s.date, s.startTime);
    const end = parseSlotDateTime(s.date, s.endTime);
    if (!dayStart || !start || !end) {
      return res.status(400).json({ message: "Invalid date or time format" });
    }
    if (end <= start) {
      return res.status(400).json({ message: "End time must be after start time for each slot" });
    }
    normalized.push({
      date: dayStart,
      startTime: start,
      endTime: end,
    });
  }

  let slug = nanoid(12);
  for (let i = 0; i < 5; i++) {
    const taken = await prisma.bookingLink.findUnique({ where: { slug } });
    if (!taken) break;
    slug = nanoid(12);
  }

  const link = await prisma.bookingLink.create({
    data: {
      userId: req.userId,
      slug,
      title: value.title || null,
      timeSlots: {
        create: normalized.map((n) => ({
          date: n.date,
          startTime: n.startTime,
          endTime: n.endTime,
        })),
      },
    },
    include: {
      timeSlots: true,
    },
  });

  return res.status(201).json({
    slug: link.slug,
    title: link.title,
    id: link.id,
  });
}
