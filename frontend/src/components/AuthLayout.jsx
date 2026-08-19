import { Link } from "react-router-dom";
import { Zap } from "lucide-react";

// Shared shell for every auth page (login, register, forgot/reset
// password) — keeps the branded side panel and form container
// consistent instead of rebuilding it four times.
export default function AuthLayout({ eyebrow, title, subtitle, children }) {
  return (
    <div className="grid min-h-screen md:grid-cols-2">
      <div className="hidden flex-col justify-between bg-ink p-10 text-paper md:flex">
        <Link to="/" className="flex items-center gap-2 font-display text-lg font-700">
          <span className="flex h-8 w-8 items-center justify-center rounded-md bg-paper/10 text-amber">
            <Zap size={18} strokeWidth={2.5} />
          </span>
          QuizForge
        </Link>

        <div className="max-w-sm">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-amber">Score: 80%</p>
          <p className="mt-3 font-display text-2xl font-600 leading-snug">
            "Every attempt is graded the moment it lands — no spreadsheets, no waiting."
          </p>
          <p className="mt-4 font-body text-sm text-paper/60">
            Backend-verified scoring keeps results honest, for every student, every time.
          </p>
        </div>

        <p className="font-mono text-xs text-paper/40">Quiz Management &amp; Assessment Platform</p>
      </div>

      <div className="flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-sm">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-charcoal-60">{eyebrow}</p>
          <h1 className="mt-2 font-display text-3xl font-700 tracking-tight text-ink">{title}</h1>
          {subtitle && <p className="mt-2 font-body text-sm text-charcoal-60">{subtitle}</p>}
          <div className="mt-8">{children}</div>
        </div>
      </div>
    </div>
  );
}
