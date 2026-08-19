import { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X, Zap } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const links = [
  { label: "How it works", href: "#how-it-works" },
  { label: "For students", href: "#students" },
  { label: "For admins", href: "#admins" },
  { label: "Leaderboard", href: "#leaderboard" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { user } = useAuth();

  const dashboardPath = user?.role === "ADMIN" ? "/admin/dashboard" : "/student/dashboard";

  return (
    <header className="sticky top-0 z-50 border-b border-ink/10 bg-paper/90 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link to="/" className="flex items-center gap-2 font-display text-lg font-700 tracking-tight text-ink">
          <span className="flex h-8 w-8 items-center justify-center rounded-md bg-ink text-amber">
            <Zap size={18} strokeWidth={2.5} />
          </span>
          QuizForge
        </Link>

        <ul className="hidden items-center gap-8 md:flex">
          {links.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                className="font-body text-sm font-500 text-charcoal-60 transition-colors hover:text-ink"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <Link
              to={dashboardPath}
              className="rounded-md bg-ink px-4 py-2 font-body text-sm font-600 text-paper transition-transform hover:-translate-y-0.5"
            >
              My dashboard
            </Link>
          ) : (
            <>
              <Link to="/login" className="font-body text-sm font-600 text-ink transition-opacity hover:opacity-70">
                Log in
              </Link>
              <Link
                to="/register"
                className="rounded-md bg-ink px-4 py-2 font-body text-sm font-600 text-paper transition-transform hover:-translate-y-0.5"
              >
                Start a quiz
              </Link>
            </>
          )}
        </div>

        <button
          className="text-ink md:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
        >
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
      </nav>

      {open && (
        <div className="border-t border-ink/10 bg-paper px-6 py-4 md:hidden">
          <ul className="flex flex-col gap-4">
            {links.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="font-body text-sm font-500 text-charcoal"
                >
                  {link.label}
                </a>
              </li>
            ))}
            <li className="flex gap-3 pt-2">
              {user ? (
                <Link to={dashboardPath} className="font-body text-sm font-600 text-ink">
                  My dashboard
                </Link>
              ) : (
                <>
                  <Link to="/login" className="font-body text-sm font-600 text-ink">Log in</Link>
                  <span className="text-ink/30">/</span>
                  <Link to="/register" className="font-body text-sm font-600 text-ink">Sign up</Link>
                </>
              )}
            </li>
          </ul>
        </div>
      )}
    </header>
  );
}
