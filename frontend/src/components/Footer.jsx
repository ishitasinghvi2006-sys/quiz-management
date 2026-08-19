import { Zap } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-ink/10 bg-paper-dim py-10">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 sm:flex-row">
        <a href="#top" className="flex items-center gap-2 font-display text-sm font-700 text-ink">
          <span className="flex h-6 w-6 items-center justify-center rounded bg-ink text-amber">
            <Zap size={13} strokeWidth={2.5} />
          </span>
          QuizForge
        </a>
        <p className="font-body text-xs text-charcoal-60">
          Built as a learning project — frontend, backend, auth &amp; database, end to end.
        </p>
      </div>
    </footer>
  );
}
