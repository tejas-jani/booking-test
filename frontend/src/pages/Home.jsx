import { Link } from "react-router-dom";
import { useSelector } from "react-redux";

export default function Home() {
  const token = useSelector((s) => s.auth.token);
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-8 shadow-sm">
      <h1 className="mb-2 text-2xl font-semibold text-slate-900">Schedule bookings with a link</h1>
      <p className="mb-6 text-slate-600">
        Create a booking link with time slots, share it, and let guests reserve a slot with their
        email.
      </p>
      {token ? (
        <Link
          to="/generate-link"
          className="inline-flex items-center justify-center rounded-md bg-slate-800 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700"
        >
          Create a booking link
        </Link>
      ) : (
        <div className="flex flex-wrap gap-3">
          <Link
            to="/login"
            className="inline-flex items-center justify-center rounded-md bg-slate-800 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700"
          >
            Log in
          </Link>
          <Link
            to="/register"
            className="inline-flex items-center justify-center rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50"
          >
            Sign up
          </Link>
        </div>
      )}
    </div>
  );
}
