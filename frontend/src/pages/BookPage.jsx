import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useFormik } from "formik";
import * as Yup from "yup";
import toast from "react-hot-toast";
import { useGetBookingLinkBySlugQuery, useBookSlotMutation } from "@/api/publicApi";
import Button from "@/common/Button";
import Input from "@/common/Input";
import Modal from "@/common/Modal";
import { useModal } from "@/common/useModal";
import NotFound from "./NotFound";

const emailSchema = Yup.object({
  guestEmail: Yup.string().email("Enter a valid email").required("Email is required"),
});

export default function BookPage() {
  const { slug } = useParams();
  const { data, error, isLoading, refetch } = useGetBookingLinkBySlugQuery(slug, {
    skip: !slug,
  });
  const modal = useModal();
  const [activeSlotId, setActiveSlotId] = useState(null);
  const [bookSlot, { isLoading: bookingLoading }] = useBookSlotMutation();
  const [selectedDate, setSelectedDate] = useState("");

  const formik = useFormik({
    initialValues: { guestEmail: "" },
    validationSchema: emailSchema,
    onSubmit: async (values) => {
      if (!slug || !activeSlotId) return;
      try {
        await bookSlot({
          slug,
          timeSlotId: activeSlotId,
          guestEmail: values.guestEmail.trim(),
        }).unwrap();
        toast.success("Slot booked");
        formik.resetForm();
        modal.close();
        setActiveSlotId(null);
        refetch();
      } catch {
        /* errors handled by publicBaseQuery toast */
      }
    },
  });

  useEffect(() => {
    const dates = data?.dates || [];
    if (dates.length > 0 && (!selectedDate || !dates.includes(selectedDate))) {
      setSelectedDate(dates[0]);
    }
  }, [data, selectedDate]);

  if (error && (error.status === 404 || error.originalStatus === 404)) {
    return <NotFound />;
  }

  if (isLoading || (!data && !error)) {
    return (
      <div className="rounded-lg border border-slate-200 bg-white p-8 text-center text-slate-600 shadow-sm">
        Loading…
      </div>
    );
  }

  if (!data) {
    return <NotFound />;
  }

  const dates = data.dates || [];
  const slots =
    selectedDate && data.slotsByDate && data.slotsByDate[selectedDate]
      ? data.slotsByDate[selectedDate]
      : [];

  function openBook(id) {
    setActiveSlotId(id);
    formik.resetForm();
    modal.open();
  }

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-8 shadow-sm">
      <h1 className="mb-2 text-xl font-semibold text-slate-900">
        {data.title || "Book a time"}
      </h1>
      <p className="mb-6 text-sm text-slate-600">Pick a date, then choose an available slot.</p>

      {dates.length === 0 ? (
        <p className="text-slate-600">No dates available.</p>
      ) : (
        <>
          <div className="mb-6 max-w-xs">
            <label className="mb-1 block text-sm font-medium text-slate-700">Date</label>
            <select
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-slate-500 focus:outline-none focus:ring-1 focus:ring-slate-500"
              value={selectedDate || dates[0]}
              onChange={(e) => setSelectedDate(e.target.value)}
            >
              {dates.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <ul className="divide-y divide-slate-200 rounded-md border border-slate-200">
            {slots.map((slot) => (
              <li
                key={slot.id}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
              >
                <span className="text-slate-800">
                  {slot.startTime} – {slot.endTime}
                  {slot.isBooked ? (
                    <span className="ml-2 rounded bg-slate-200 px-2 py-0.5 text-xs text-slate-700">
                      Booked
                    </span>
                  ) : null}
                </span>
                {!slot.isBooked ? (
                  <Button type="button" onClick={() => openBook(slot.id)}>
                    Book slot
                  </Button>
                ) : null}
              </li>
            ))}
          </ul>
        </>
      )}

      <Modal
        isOpen={modal.isOpen}
        title="Book this slot"
        onClose={() => {
          modal.close();
          setActiveSlotId(null);
          formik.resetForm();
        }}
      >
        <form onSubmit={formik.handleSubmit} className="flex flex-col gap-4">
          <Input
            label="Your email"
            name="guestEmail"
            type="email"
            autoComplete="email"
            value={formik.values.guestEmail}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={formik.touched.guestEmail && formik.errors.guestEmail}
          />
          <Button type="submit" disabled={bookingLoading}>
            {bookingLoading ? "Booking…" : "Confirm"}
          </Button>
        </form>
      </Modal>
    </div>
  );
}
