import { CheckCircle2 } from "lucide-react";

const adminItems = [
  "Create quizzes with categories, difficulty & attempt limits",
  "Build question banks with explanations, per admin control",
  "Watch dashboard stats update as attempts come in",
  "Activate, deactivate, or remove student accounts",
];

const studentItems = [
  "Browse published quizzes by category or difficulty",
  "Answer, flag, and jump between questions freely",
  "Get results the instant you submit — no waiting",
  "Track your average score and rank on the leaderboard",
];

function RoleCard({ eyebrow, title, items, tone }) {
  const accent = tone === "amber" ? "text-amber" : "text-sage";
  const iconBg = tone === "amber" ? "bg-amber/15" : "bg-sage/15";

  return (
    <div className="rounded-2xl border border-ink/10 bg-paper p-8">
      <p className={`font-mono text-xs uppercase tracking-[0.2em] ${accent}`}>{eyebrow}</p>
      <h3 className="mt-2 font-display text-2xl font-700 text-ink">{title}</h3>
      <ul className="mt-6 flex flex-col gap-3.5">
        {items.map((item) => (
          <li key={item} className="flex items-start gap-3">
            <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${iconBg} ${accent}`}>
              <CheckCircle2 size={14} />
            </span>
            <span className="font-body text-[15px] leading-relaxed text-charcoal">{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Roles() {
  return (
    <section id="admins" className="border-t border-ink/10 bg-paper py-24">
      <div className="mx-auto max-w-6xl px-6">
        <div className="max-w-lg">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-charcoal-60">Two roles, one platform</p>
          <h2 className="mt-3 font-display text-3xl font-700 tracking-tight text-ink sm:text-4xl">
            Built for the person setting the quiz — and the one taking it.
          </h2>
        </div>

        <div id="students" className="mt-14 grid gap-6 md:grid-cols-2">
          <RoleCard eyebrow="Admin" title="Full control over content" items={adminItems} tone="amber" />
          <RoleCard eyebrow="Student" title="A focused place to be tested" items={studentItems} tone="sage" />
        </div>
      </div>
    </section>
  );
}
