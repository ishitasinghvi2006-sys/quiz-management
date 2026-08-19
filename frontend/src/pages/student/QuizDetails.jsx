import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Clock, HelpCircle, Target, RotateCcw } from "lucide-react";
import { getPublishedQuizById } from "../../api/studentQuiz";
import { startAttempt } from "../../api/attempt";

export default function QuizDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [quiz, setQuiz] = useState(null);
  const [error, setError] = useState("");
  const [starting, setStarting] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await getPublishedQuizById(id);
        setQuiz(data.quiz);
      } catch (err) {
        setError(err.response?.data?.message || "Couldn't load this quiz.");
      }
    })();
  }, [id]);

  const handleStart = async () => {
    setStarting(true);
    setError("");
    try {
      const { data } = await startAttempt(id);
      navigate(`/student/attempts/${data.attempt.id}`);
    } catch (err) {
      setError(err.response?.data?.message || "Couldn't start this quiz.");
      setStarting(false);
    }
  };

  if (error && !quiz) {
    return (
      <div className="px-8 py-8">
        <p className="rounded-md border border-coral/30 bg-coral/10 px-4 py-3 font-body text-sm text-coral">{error}</p>
      </div>
    );
  }

  if (!quiz) {
    return <div className="px-8 py-8 font-mono text-sm text-charcoal-60">Loading…</div>;
  }

  return (
    <div className="px-8 py-8">
      <Link
        to="/student/quizzes"
        className="flex items-center gap-1.5 font-body text-sm font-600 text-charcoal-60 hover:text-ink"
      >
        <ArrowLeft size={15} /> Back to quizzes
      </Link>

      <div className="mt-6 max-w-xl">
        {quiz.Category && (
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-charcoal-60">{quiz.Category.name}</p>
        )}
        <h1 className="mt-2 font-display text-3xl font-700 text-ink">{quiz.title}</h1>
        {quiz.description && <p className="mt-3 font-body text-charcoal-60">{quiz.description}</p>}

        <div className="mt-6 grid grid-cols-2 gap-4 rounded-xl border border-ink/10 bg-paper-dim p-5 sm:grid-cols-4">
          <div>
            <Clock size={16} className="text-charcoal-60" />
            <p className="mt-1.5 font-mono text-sm font-600 text-ink">{quiz.duration} min</p>
            <p className="font-body text-[11px] text-charcoal-60">Duration</p>
          </div>
          <div>
            <HelpCircle size={16} className="text-charcoal-60" />
            <p className="mt-1.5 font-mono text-sm font-600 text-ink">{quiz.questionCount}</p>
            <p className="font-body text-[11px] text-charcoal-60">Questions</p>
          </div>
          <div>
            <Target size={16} className="text-charcoal-60" />
            <p className="mt-1.5 font-mono text-sm font-600 text-ink">{quiz.passingScore}%</p>
            <p className="font-body text-[11px] text-charcoal-60">Passing score</p>
          </div>
          <div>
            <RotateCcw size={16} className="text-charcoal-60" />
            <p className="mt-1.5 font-mono text-sm font-600 text-ink">{quiz.maxAttempts}</p>
            <p className="font-body text-[11px] text-charcoal-60">Max attempts</p>
          </div>
        </div>

        {error && (
          <p className="mt-4 rounded-md border border-coral/30 bg-coral/10 px-4 py-3 font-body text-sm text-coral">
            {error}
          </p>
        )}

        <button
          onClick={handleStart}
          disabled={starting}
          className="mt-6 rounded-md bg-ink px-6 py-3 font-body text-sm font-600 text-paper transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {starting ? "Starting…" : "Start Quiz"}
        </button>
        <p className="mt-2 font-body text-xs text-charcoal-60">
          The timer starts the moment you click Start — make sure you're ready.
        </p>
      </div>
    </div>
  );
}
