import { Timer, ShieldCheck, BarChart3, ListChecks } from "lucide-react";

const features = [
  {
    icon: Timer,
    title: "Server-verified timer",
    body: "The clock lives on the backend, not the browser. Refresh the page mid-quiz and the countdown picks up exactly where it left off.",
  },
  {
    icon: ShieldCheck,
    title: "Scoring you can't spoof",
    body: "Every answer is graded server-side. There's no client-side score a student could inspect or edit before it's submitted.",
  },
  {
    icon: BarChart3,
    title: "Analytics that update live",
    body: "Attempt trends, pass/fail ratios, and category popularity refresh on the admin dashboard as soon as results come in.",
  },
  {
    icon: ListChecks,
    title: "Review, not just a score",
    body: "Students see every question afterward: their answer, the correct one, and why — turning each quiz into a study tool.",
  },
];

export default function Features() {
  return (
    <section id="how-it-works" className="border-t border-ink/10 bg-paper-dim py-24">
      <div className="mx-auto max-w-6xl px-6">
        <div className="max-w-lg">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-charcoal-60">Under the hood</p>
          <h2 className="mt-3 font-display text-3xl font-700 tracking-tight text-ink sm:text-4xl">
            Built so the numbers can be trusted.
          </h2>
        </div>

        <div className="mt-14 grid gap-x-8 gap-y-12 sm:grid-cols-2">
          {features.map(({ icon: Icon, title, body }) => (
            <div key={title} className="flex gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-ink text-amber">
                <Icon size={20} />
              </span>
              <div>
                <h3 className="font-display text-lg font-600 text-ink">{title}</h3>
                <p className="mt-1.5 font-body text-[15px] leading-relaxed text-charcoal-60">{body}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
