import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Search, Clock, HelpCircle, FileQuestion } from "lucide-react";
import { getPublishedQuizzes } from "../../api/studentQuiz";

const difficultyStyles = {
  Beginner: "bg-sage/15 text-sage",
  Intermediate: "bg-amber/15 text-ink",
  Advanced: "bg-coral/15 text-coral",
};

export default function BrowseQuizzes() {
  const [quizzes, setQuizzes] = useState([]);
  const [search, setSearch] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async (searchTerm = search, diff = difficulty) => {
    setLoading(true);
    setError("");
    try {
      const { data } = await getPublishedQuizzes({ search: searchTerm, difficulty: diff || undefined });
      setQuizzes(data.quizzes);
    } catch (err) {
      setError(err.response?.data?.message || "Couldn't load quizzes.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load("", "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    load(search, difficulty);
  };

  const handleDifficultyChange = (value) => {
    setDifficulty(value);
    load(search, value);
  };

  return (
    <div className="px-8 py-8">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-charcoal-60">Quiz discovery</p>
      <h1 className="mt-2 font-display text-2xl font-700 text-ink">Browse quizzes</h1>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <form onSubmit={handleSearchSubmit} className="flex items-center gap-2">
          <div className="relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-charcoal-60" />
            <input
              type="text"
              placeholder="Search quizzes…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-64 rounded-md border border-ink/15 bg-paper py-2 pl-9 pr-3 font-body text-sm text-ink outline-none focus:border-ink"
            />
          </div>
          <button
            type="submit"
            className="rounded-md bg-ink px-4 py-2 font-body text-sm font-600 text-paper hover:opacity-90"
          >
            Search
          </button>
        </form>

        <div className="flex gap-1.5">
          {["", "Beginner", "Intermediate", "Advanced"].map((d) => (
            <button
              key={d || "ALL"}
              onClick={() => handleDifficultyChange(d)}
              className={`rounded-full px-3 py-1.5 font-mono text-[11px] transition-colors ${
                difficulty === d ? "bg-ink text-paper" : "bg-paper-dim text-charcoal-60 hover:text-ink"
              }`}
            >
              {d || "ALL"}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <p className="mt-4 rounded-md border border-coral/30 bg-coral/10 px-4 py-3 font-body text-sm text-coral">
          {error}
        </p>
      )}

      {loading && <p className="mt-8 font-mono text-sm text-charcoal-60">Loading…</p>}

      {!loading && quizzes.length === 0 && (
        <div className="mt-8 rounded-xl border border-ink/10 py-14 text-center">
          <FileQuestion size={22} className="mx-auto text-charcoal-60/40" />
          <p className="mt-2 font-body text-sm text-charcoal-60">No quizzes match right now.</p>
        </div>
      )}

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {quizzes.map((quiz) => (
          <Link
            key={quiz.id}
            to={`/student/quizzes/${quiz.id}`}
            className="flex flex-col rounded-xl border border-ink/10 bg-paper p-5 transition-transform hover:-translate-y-0.5"
          >
            <div className="flex items-start justify-between gap-2">
              <p className="font-display text-base font-700 text-ink">{quiz.title}</p>
              <span className={`shrink-0 rounded-full px-2.5 py-1 font-mono text-[10px] ${difficultyStyles[quiz.difficulty]}`}>
                {quiz.difficulty}
              </span>
            </div>
            {quiz.Category && (
              <span className="mt-1 font-mono text-[11px] text-charcoal-60">{quiz.Category.name}</span>
            )}
            {quiz.description && (
              <p className="mt-2 line-clamp-2 font-body text-sm text-charcoal-60">{quiz.description}</p>
            )}
            <div className="mt-4 flex items-center gap-4 border-t border-ink/10 pt-3">
              <span className="flex items-center gap-1.5 font-mono text-xs text-charcoal-60">
                <Clock size={13} /> {quiz.duration} min
              </span>
              <span className="flex items-center gap-1.5 font-mono text-xs text-charcoal-60">
                <HelpCircle size={13} /> {quiz.questionCount} questions
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
