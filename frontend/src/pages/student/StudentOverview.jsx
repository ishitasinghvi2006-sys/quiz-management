import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ClipboardList, ThumbsUp, ThumbsDown, Percent, Trophy, HelpCircle } from "lucide-react";
import StatCard from "../../components/StatCard";
import { getStudentDashboardStats, getMyAttempts } from "../../api/attempt";
import { useAuth } from "../../context/AuthContext";

export default function StudentOverview() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const [statsRes, attemptsRes] = await Promise.all([getStudentDashboardStats(), getMyAttempts()]);
        setStats(statsRes.data.stats);
        setRecent(attemptsRes.data.attempts.slice(0, 5));
      } catch (err) {
        setError(err.response?.data?.message || "Couldn't load your dashboard.");
      }
    })();
  }, []);

  const cards = stats && [
    { label: "Quizzes attempted", value: stats.quizzesAttempted, icon: ClipboardList, tone: "ink" },
    { label: "Passed", value: stats.passed, icon: ThumbsUp, tone: "sage" },
    { label: "Failed", value: stats.failed, icon: ThumbsDown, tone: "coral" },
    { label: "Average score", value: `${stats.averageScore}%`, icon: Percent, tone: "ink" },
    { label: "Highest score", value: `${stats.highestScore}%`, icon: Trophy, tone: "ink" },
    { label: "Questions answered", value: stats.totalQuestionsAnswered, icon: HelpCircle, tone: "ink" },
  ];

  return (
    <div className="px-8 py-8">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-charcoal-60">Student dashboard</p>
      <h1 className="mt-2 font-display text-2xl font-700 text-ink">Welcome back, {user?.name} 👋</h1>

      {error && (
        <p className="mt-4 rounded-md border border-coral/30 bg-coral/10 px-4 py-3 font-body text-sm text-coral">
          {error}
        </p>
      )}

      {!stats && !error && <p className="mt-8 font-mono text-sm text-charcoal-60">Loading…</p>}

      {cards && (
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3">
          {cards.map((card) => (
            <StatCard key={card.label} {...card} />
          ))}
        </div>
      )}

      {stats && stats.quizzesAttempted === 0 && (
        <div className="mt-8 rounded-xl border border-ink/10 bg-paper-dim p-6">
          <p className="font-body text-sm text-charcoal-60">You haven't attempted a quiz yet.</p>
          <Link
            to="/student/quizzes"
            className="mt-2 inline-block font-body text-sm font-600 text-ink underline decoration-amber decoration-2 underline-offset-2"
          >
            Browse quizzes to get started
          </Link>
        </div>
      )}

      {recent.length > 0 && (
        <div className="mt-8">
          <p className="font-body text-sm font-600 text-ink">Recent attempts</p>
          <div className="mt-3 flex flex-col divide-y divide-ink/10 rounded-xl border border-ink/10 bg-paper">
            {recent.map((a) => (
              <Link
                key={a.id}
                to={`/student/attempts/${a.id}/result`}
                className="flex items-center justify-between px-5 py-3.5 hover:bg-paper-dim"
              >
                <span className="font-body text-sm font-600 text-ink">{a.Quiz.title}</span>
                <div className="flex items-center gap-3">
                  <span className="font-mono text-sm text-charcoal-60">{Math.round(a.percentage)}%</span>
                  <span
                    className={`rounded-full px-2.5 py-1 font-mono text-[11px] ${
                      a.status === "PASSED" ? "bg-sage/15 text-sage" : "bg-coral/15 text-coral"
                    }`}
                  >
                    {a.status}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
