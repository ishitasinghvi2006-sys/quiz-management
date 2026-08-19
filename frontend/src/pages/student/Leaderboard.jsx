import { useEffect, useState } from "react";
import { Trophy, Medal } from "lucide-react";
import { getLeaderboard, getStudentCategories } from "../../api/leaderboard";
import { useAuth } from "../../context/AuthContext";

const scopes = [
  { value: "overall", label: "Overall" },
  { value: "monthly", label: "Monthly" },
  { value: "weekly", label: "Weekly" },
];

const sortOptions = [
  { value: "avgScore", label: "Average Score" },
  { value: "highestScore", label: "Highest Score" },
  { value: "completed", label: "Quizzes Completed" },
];

const rankStyles = {
  1: "bg-amber text-ink",
  2: "bg-charcoal-60/20 text-ink",
  3: "bg-coral/20 text-ink",
};

export default function Leaderboard() {
  const { user } = useAuth();
  const [scope, setScope] = useState("overall");
  const [sortBy, setSortBy] = useState("avgScore");
  const [category, setCategory] = useState("");
  const [categories, setCategories] = useState([]);
  const [rows, setRows] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getStudentCategories()
      .then(({ data }) => setCategories(data.categories))
      .catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    setError("");
    getLeaderboard({ scope, sortBy, category: category || undefined })
      .then(({ data }) => {
        setRows(data.leaderboard);
        setCurrentUser(data.currentUser);
      })
      .catch((err) => setError(err.response?.data?.message || "Couldn't load the leaderboard."))
      .finally(() => setLoading(false));
  }, [scope, sortBy, category]);

  const sortLabel = sortOptions.find((s) => s.value === sortBy)?.label;
  const valueFor = (row) => (sortBy === "completed" ? row.completed : `${row[sortBy]}%`);

  return (
    <div className="px-8 py-8">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-charcoal-60">Competition</p>
      <h1 className="mt-2 font-display text-2xl font-700 text-ink">Leaderboard</h1>

      <div className="mt-6 flex flex-wrap items-center gap-4">
        <div className="flex gap-1.5">
          {scopes.map((s) => (
            <button
              key={s.value}
              onClick={() => setScope(s.value)}
              className={`rounded-full px-3.5 py-1.5 font-mono text-[11px] transition-colors ${
                scope === s.value ? "bg-ink text-paper" : "bg-paper-dim text-charcoal-60 hover:text-ink"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="rounded-md border border-ink/15 bg-paper px-3 py-1.5 font-body text-xs text-ink outline-none focus:border-ink"
        >
          {sortOptions.map((s) => (
            <option key={s.value} value={s.value}>
              Sort by {s.label}
            </option>
          ))}
        </select>

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-md border border-ink/15 bg-paper px-3 py-1.5 font-body text-xs text-ink outline-none focus:border-ink"
        >
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>

      {error && (
        <p className="mt-4 rounded-md border border-coral/30 bg-coral/10 px-4 py-3 font-body text-sm text-coral">
          {error}
        </p>
      )}

      {loading && <p className="mt-8 font-mono text-sm text-charcoal-60">Loading…</p>}

      {!loading && rows.length === 0 && (
        <div className="mt-8 rounded-xl border border-ink/10 py-14 text-center">
          <Trophy size={22} className="mx-auto text-charcoal-60/40" />
          <p className="mt-2 font-body text-sm text-charcoal-60">No completed attempts in this view yet.</p>
        </div>
      )}

      {rows.length > 0 && (
        <div className="mt-6 overflow-hidden rounded-xl border border-ink/10">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-ink/10 bg-paper-dim">
                <th className="px-4 py-3 font-body text-xs font-600 uppercase tracking-wide text-charcoal-60">Rank</th>
                <th className="px-4 py-3 font-body text-xs font-600 uppercase tracking-wide text-charcoal-60">Student</th>
                <th className="px-4 py-3 font-body text-xs font-600 uppercase tracking-wide text-charcoal-60">{sortLabel}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/10">
              {rows.map((row) => (
                <tr key={row.userId} className={row.userId === user?.id ? "bg-amber/10" : "bg-paper"}>
                  <td className="px-4 py-3">
                    <span
                      className={`flex h-7 w-7 items-center justify-center rounded-full font-mono text-xs font-600 ${
                        rankStyles[row.rank] || "bg-paper-dim text-charcoal-60"
                      }`}
                    >
                      {row.rank <= 3 ? <Medal size={13} /> : row.rank}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-body text-sm font-600 text-ink">
                    {row.name} {row.userId === user?.id && <span className="font-body text-xs text-charcoal-60">(you)</span>}
                  </td>
                  <td className="px-4 py-3 font-mono text-sm text-ink">{valueFor(row)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {currentUser && currentUser.rank > 20 && (
        <div className="mt-4 rounded-xl border border-amber/30 bg-amber/10 px-4 py-3">
          <p className="font-body text-sm text-ink">
            Your rank: <span className="font-mono font-600">#{currentUser.rank}</span> — {valueFor(currentUser)}
          </p>
        </div>
      )}
    </div>
  );
}