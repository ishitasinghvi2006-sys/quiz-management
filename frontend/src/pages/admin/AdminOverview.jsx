import { useEffect, useState } from "react";
import {
  Users,
  FileQuestion,
  FileCheck2,
  FileClock,
  HelpCircle,
  ClipboardList,
  Percent,
  ThumbsUp,
  ThumbsDown,
} from "lucide-react";
import StatCard from "../../components/StatCard";
import { getDashboardStats } from "../../api/admin";
import { useAuth } from "../../context/AuthContext";

export default function AdminOverview() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const { data } = await getDashboardStats();
        setStats(data.stats);
      } catch (err) {
        setError(err.response?.data?.message || "Couldn't load dashboard stats.");
      }
    })();
  }, []);

  const cards = stats && [
    { label: "Total students", value: stats.totalStudents, icon: Users, tone: "ink" },
    { label: "Total quizzes", value: stats.totalQuizzes, icon: FileQuestion, tone: "ink" },
    { label: "Published quizzes", value: stats.publishedQuizzes, icon: FileCheck2, tone: "sage" },
    { label: "Draft quizzes", value: stats.draftQuizzes, icon: FileClock, tone: "ink" },
    { label: "Total questions", value: stats.totalQuestions, icon: HelpCircle, tone: "ink" },
    { label: "Total quiz attempts", value: stats.totalAttempts, icon: ClipboardList, tone: "ink" },
    { label: "Average score", value: `${stats.averageScore}%`, icon: Percent, tone: "ink" },
    { label: "Passed attempts", value: stats.passedAttempts, icon: ThumbsUp, tone: "sage" },
    { label: "Failed attempts", value: stats.failedAttempts, icon: ThumbsDown, tone: "coral" },
  ];

  return (
    <div className="px-8 py-8">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-charcoal-60">Admin dashboard</p>
      <h1 className="mt-2 font-display text-2xl font-700 text-ink">Welcome back, {user?.name}</h1>

      {error && (
        <p className="mt-4 rounded-md border border-coral/30 bg-coral/10 px-4 py-3 font-body text-sm text-coral">
          {error}
        </p>
      )}

      {!stats && !error && (
        <p className="mt-8 font-mono text-sm text-charcoal-60">Loading stats…</p>
      )}

      {cards && (
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {cards.map((card) => (
            <StatCard key={card.label} {...card} />
          ))}
        </div>
      )}

      {stats && stats.totalQuizzes === 0 && (
        <p className="mt-8 max-w-md font-body text-sm text-charcoal-60">
          These numbers will fill in as quizzes, questions, and attempts get built
          on Days 5–9. Right now they reflect exactly what's in the database — 0,
          honestly, until there's real data to show.
        </p>
      )}
    </div>
  );
}
