import { useFormik } from "formik";
import * as Yup from "yup";
import { useSelector } from "react-redux";
import { Navigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useCreateBookingLinkMutation } from "@/api/authApi";
import Input from "@/common/Input";
import Button from "@/common/Button";
import ENV from "@/utils/env";
import { useState } from "react";

const slotSchema = Yup.object({
  date: Yup.string().required("Date is required"),
  startTime: Yup.string().required("Start time is required"),
  endTime: Yup.string().required("End time is required"),
});

const schema = Yup.object({
  title: Yup.string().max(500),
  slots: Yup.array().of(slotSchema).min(1, "Add at least one time slot"),
});

function appOrigin() {
  return ENV.VITE_APP_ORIGIN || ( window.location.origin ||"");
}

export default function GenerateLink() {
  const token = useSelector((s) => s.auth.token);
  const [createLink, { isLoading }] = useCreateBookingLinkMutation();
  const [generatedSlug, setGeneratedSlug] = useState(null);

  const formik = useFormik({
    initialValues: {
      title: "",
      slots: [{ date: "", startTime: "", endTime: "" }],
    },
    validationSchema: schema,
    onSubmit: async (values) => {
      for (const s of values.slots) {
        if (s.endTime <= s.startTime) {
          toast.error("Each end time must be after its start time");
          return;
        }
      }
      try {
        const body = {
          title: values.title.trim() || null,
          slots: values.slots.map((s) => ({
            date: s.date,
            startTime: s.startTime,
            endTime: s.endTime,
          })),
        };
        const res = await createLink(body).unwrap();
        setGeneratedSlug(res.slug);
        toast.success("Your booking link is ready");
        formik.resetForm({
          values: {
            title: "",
            slots: [{ date: "", startTime: "", endTime: "" }],
          },
        });
      } catch {
      
      }
    },
  });

  if (!token) {
    return <Navigate to="/login" state={{ from: "/generate-link" }} replace />;
  }

  const shareUrl =
    generatedSlug && `${appOrigin()}/book/${generatedSlug}`;

  async function copyLink() {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      toast.success("Link copied");
    } catch {
      toast.error("Could not copy");
    }
  }

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-8 shadow-sm">
      <h1 className="mb-2 text-xl font-semibold text-slate-900">Generate booking link</h1>
      <p className="mb-6 text-sm text-slate-600">
        Add a title, optional, then one or more date and time ranges. Submit to get a shareable
        link.
      </p>

      {shareUrl ? (
        <div className="mb-6 rounded-md border border-slate-200 bg-slate-50 p-4">
          <p className="mb-2 text-sm font-medium text-slate-800">Your link</p>
          <div className="flex flex-wrap items-center gap-2">
            <code className="break-all rounded bg-white px-2 py-1 text-sm text-slate-800">
              {shareUrl}
            </code>
            <Button type="button" onClick={copyLink}>
              Copy
            </Button>
          </div>
        </div>
      ) : null}

      <form onSubmit={formik.handleSubmit} className="flex flex-col gap-6">
        <Input
          label="Title (optional)"
          name="title"
          value={formik.values.title}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          error={formik.touched.title && formik.errors.title}
        />

        <div>
          <p className="mb-2 text-sm font-medium text-slate-800">Time slots</p>
          {formik.values.slots.map((slot, index) => (
            <div
              key={index}
              className="mb-4 grid grid-cols-1 gap-3 rounded-md border border-slate-200 p-4 md:grid-cols-3"
            >
              <Input
                label="Date"
                name={`slots[${index}].date`}
                type="date"
                value={slot.date}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={
                  formik.touched.slots?.[index]?.date && formik.errors.slots?.[index]?.date
                }
              />
              <Input
                label="Start time"
                name={`slots[${index}].startTime`}
                type="time"
                value={slot.startTime}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={
                  formik.touched.slots?.[index]?.startTime &&
                  formik.errors.slots?.[index]?.startTime
                }
              />
              <Input
                label="End time"
                name={`slots[${index}].endTime`}
                type="time"
                value={slot.endTime}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={
                  formik.touched.slots?.[index]?.endTime && formik.errors.slots?.[index]?.endTime
                }
              />
              {formik.values.slots.length > 1 ? (
                <div className="md:col-span-3">
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => {
                      const next = formik.values.slots.filter((_, i) => i !== index);
                      formik.setFieldValue("slots", next);
                    }}
                  >
                    Remove slot
                  </Button>
                </div>
              ) : null}
            </div>
          ))}
          {typeof formik.errors.slots === "string" ? (
            <p className="text-sm text-red-600">{formik.errors.slots}</p>
          ) : null}
          <Button
            type="button"
            variant="secondary"
            className="mt-2"
            onClick={() =>
              formik.setFieldValue("slots", [
                ...formik.values.slots,
                { date: "", startTime: "", endTime: "" },
              ])
            }
          >
            Add slot
          </Button>
        </div>

        <Button type="submit" disabled={isLoading}>
          {isLoading ? "Creating…" : "Submit"}
        </Button>
      </form>
    </div>
  );
}
