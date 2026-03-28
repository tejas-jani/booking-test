import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "@/features/authSlice";
import Button from "@/common/Button";

export default function Layout({ children }) {
  const token = useSelector((s) => s.auth.token);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  function handleGenerateClick() {
    if (token) {
      navigate("/generate-link");
    } else {
      navigate("/login", { state: { from: "/generate-link" } });
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3">
          <div className="flex items-center gap-6">
            <Link to="/" className="text-lg font-semibold text-slate-900">
              Booking
            </Link>
            <Button type="button" variant="secondary" onClick={handleGenerateClick}>
              Generate link
            </Button>
          </div>
          <nav className="flex items-center gap-3">
            {token ? (
              <>
                <span className="text-sm text-slate-600">Signed in</span>
                <Button type="button" variant="secondary" onClick={() => dispatch(logout())}>
                  Log out
                </Button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-sm font-medium text-slate-700 hover:text-slate-900"
                >
                  Log in
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center justify-center rounded-md bg-slate-800 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700"
                >
                  Sign up
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-8">{children}</main>
    </div>
  );
}
