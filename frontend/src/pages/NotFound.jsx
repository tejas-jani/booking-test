import { useNavigate } from "react-router-dom";
import Button from "@/common/Button";

export default function NotFound() {
  const navigate = useNavigate();
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-12 text-center shadow-sm">
      <p className="mb-2 text-4xl font-semibold text-slate-900">404</p>
      <h1 className="mb-4 text-xl text-slate-700">This link is invalid or no longer available.</h1>
      <Button type="button" onClick={() => navigate("/")}>
        Go home
      </Button>
    </div>
  );
}
