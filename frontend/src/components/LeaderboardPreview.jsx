const rows = [
  { rank: 1, name: "Rahul Mehta", score: 96 },
  { rank: 2, name: "Priya Sharma", score: 93 },
  { rank: 3, name: "Amit Verma", score: 91 },
];

export default function LeaderboardPreview() {
  return (
    <section id="leaderboard" className="border-t border-ink/10 bg-ink py-24 text-paper">
      <div className="mx-auto max-w-6xl px-6">
        <div className="grid gap-12 md:grid-cols-2 md:items-center">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-amber">Leaderboard</p>
            <h2 className="mt-3 font-display text-3xl font-700 tracking-tight sm:text-4xl">
              A little competition keeps quizzes from feeling like homework.
            </h2>
            <p className="mt-5 max-w-md font-body text-[15px] leading-relaxed text-paper/70">
              Rank by highest score, average score, or quizzes completed —
              overall, by category, or reset weekly. Students see exactly
              where they stand.
            </p>
          </div>

          <div className="divide-y divide-paper/10 rounded-2xl border border-paper/10 bg-ink-soft p-2">
            {rows.map((row) => (
              <div
                key={row.rank}
                className="flex items-center justify-between rounded-xl px-5 py-4"
              >
                <div className="flex items-center gap-4">
                  <span
                    className={`flex h-8 w-8 items-center justify-center rounded-full font-mono text-sm font-600 ${
                      row.rank === 1
                        ? "bg-amber text-ink"
                        : "bg-paper/10 text-paper/70"
                    }`}
                  >
                    {row.rank}
                  </span>
                  <span className="font-body text-sm font-500">{row.name}</span>
                </div>
                <span className="font-mono text-sm text-sage">{row.score}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
