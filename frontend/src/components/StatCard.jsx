export default function StatCard({ label, value, icon: Icon, tone = "ink" }) {
  const toneClasses = {
    ink: "bg-ink text-amber",
    sage: "bg-sage/15 text-sage",
    coral: "bg-coral/15 text-coral",
  };

  return (
    <div className="rounded-xl border border-ink/10 bg-paper p-5">
      <div className="flex items-center justify-between">
        <span className={`flex h-9 w-9 items-center justify-center rounded-lg ${toneClasses[tone]}`}>
          <Icon size={17} />
        </span>
      </div>
      <p className="mt-4 font-mono text-2xl font-600 text-ink">{value}</p>
      <p className="mt-1 font-body text-xs text-charcoal-60">{label}</p>
    </div>
  );
}
