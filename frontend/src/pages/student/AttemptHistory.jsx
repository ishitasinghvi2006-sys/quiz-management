import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { History } from "lucide-react";
import { getMyAttempts } from "../../api/attempt";

export default function AttemptHistory() {
  const [attempts, setAttempts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const { data } = await getMyAttempts();
        setAttempts(data.attempts);
      } catch (err) {
        setError(err.response?.data?.message || "Couldn't load your attempt history.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div className="px-8 py-8">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-charcoal-60">Your history</p>
      <h1 className="mt-2 font-display text-2xl font-700 text-ink">Attempt history</h1>

      {error && (
        <p className="mt-4 rounded-md border border-coral/30 bg-coral/10 px-4 py-3 font-body text-sm text-coral">
          {error}
        </p>
      )}

      {loading && <p className="mt-8 font-mono text-sm text-charcoal-60">Loading…</p>}

      {!loading && attempts.length === 0 && (
        <div className="mt-8 rounded-xl border border-ink/10 py-14 text-center">
          <History size={22} className="mx-auto text-charcoal-60/40" />
          <p className="mt-2 font-body text-sm text-charcoal-60">No attempts yet.</p>
          <Link
            to="/student/quizzes"
            className="mt-1 inline-block font-body text-sm font-600 text-ink underline decoration-amber decoration-2 underline-offset-2"
          >
            Browse quizzes
          </Link>
        </div>
      )}

      {attempts.length > 0 && (
        <div className="mt-6 overflow-x-auto rounded-xl border border-ink/10">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-ink/10 bg-paper-dim">
                <th className="px-4 py-3 font-body text-xs font-600 uppercase tracking-wide text-charcoal-60">Quiz</th>
                <th className="px-4 py-3 font-body text-xs font-600 uppercase tracking-wide text-charcoal-60">Date</th>
                <th className="px-4 py-3 font-body text-xs font-600 uppercase tracking-wide text-charcoal-60">Score</th>
                <th className="px-4 py-3 font-body text-xs font-600 uppercase tracking-wide text-charcoal-60">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/10">
              {attempts.map((a) => (
                <tr key={a.id} className="cursor-pointer bg-paper hover:bg-paper-dim">
                  <td className="px-4 py-3">
                    <Link to={`/student/attempts/${a.id}/result`} className="font-body text-sm font-600 text-ink">
                      {a.Quiz.title}
                    </Link>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-charcoal-60">
                    {new Date(a.completedAt).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3 font-mono text-sm text-ink">{Math.round(a.percentage)}%</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-1 font-mono text-[11px] ${
                        a.status === "PASSED" ? "bg-sage/15 text-sage" : "bg-coral/15 text-coral"
                      }`}
                    >
                      {a.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
