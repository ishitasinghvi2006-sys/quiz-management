import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { CheckCircle2, XCircle, Circle, Clock } from "lucide-react";
import { getAttemptResult } from "../../api/attempt";

export default function QuizResult() {
  const { id: attemptId } = useParams();
  const [attempt, setAttempt] = useState(null);
  const [review, setReview] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const { data } = await getAttemptResult(attemptId);
        setAttempt(data.attempt);
        setReview(data.review);
      } catch (err) {
        setError(err.response?.data?.message || "Couldn't load this result.");
      }
    })();
  }, [attemptId]);

  if (error) {
    return (
      <div className="px-8 py-8">
        <p className="rounded-md border border-coral/30 bg-coral/10 px-4 py-3 font-body text-sm text-coral">{error}</p>
      </div>
    );
  }

  if (!attempt) {
    return <div className="px-8 py-8 font-mono text-sm text-charcoal-60">Loading…</div>;
  }

  const passed = attempt.status === "PASSED";
  const mm = String(Math.floor(attempt.timeTaken / 60)).padStart(2, "0");
  const ss = String(attempt.timeTaken % 60).padStart(2, "0");

  return (
    <div className="px-8 py-8">
      <div className="mx-auto max-w-2xl">
        <div className={`rounded-2xl border p-8 text-center ${passed ? "border-sage/30 bg-sage/5" : "border-coral/30 bg-coral/5"}`}>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-charcoal-60">{attempt.Quiz.title}</p>
          <p className={`mt-2 font-display text-5xl font-700 ${passed ? "text-sage" : "text-coral"}`}>
            {Math.round(attempt.percentage)}%
          </p>
          <span
            className={`mt-3 inline-block rounded-full px-3 py-1 font-mono text-xs ${
              passed ? "bg-sage/15 text-sage" : "bg-coral/15 text-coral"
            }`}
          >
            {attempt.status}
          </span>

          <div className="mt-6 grid grid-cols-3 gap-4 border-t border-ink/10 pt-6">
            <div>
              <p className="font-mono text-xl font-600 text-sage">{attempt.correctAnswers}</p>
              <p className="font-body text-[11px] text-charcoal-60">Correct</p>
            </div>
            <div>
              <p className="font-mono text-xl font-600 text-coral">{attempt.incorrectAnswers}</p>
              <p className="font-body text-[11px] text-charcoal-60">Incorrect</p>
            </div>
            <div>
              <p className="font-mono text-xl font-600 text-charcoal-60">{attempt.unanswered}</p>
              <p className="font-body text-[11px] text-charcoal-60">Unanswered</p>
            </div>
          </div>

          <p className="mt-4 flex items-center justify-center gap-1.5 font-mono text-xs text-charcoal-60">
            <Clock size={13} /> Time taken: {mm}:{ss}
          </p>
        </div>

        <div className="mt-4 flex justify-center gap-4">
          <Link to="/student/quizzes" className="font-body text-sm font-600 text-charcoal-60 hover:text-ink">
            Browse more quizzes
          </Link>
          <Link to="/student/dashboard" className="font-body text-sm font-600 text-charcoal-60 hover:text-ink">
            Back to dashboard
          </Link>
        </div>

        <div className="mt-10">
          <p className="font-display text-lg font-700 text-ink">Review your answers</p>
          <div className="mt-4 flex flex-col gap-4">
            {review.map((q, i) => (
              <div key={q.questionId} className="rounded-xl border border-ink/10 bg-paper p-5">
                <p className="font-mono text-[11px] uppercase tracking-widest text-charcoal-60">Q{i + 1}</p>
                <p className="mt-1 font-body text-sm font-600 text-ink">{q.questionText}</p>

                <div className="mt-3 flex flex-col gap-1.5">
                  {q.options.map((opt) => {
                    const wasSelected = q.selectedOptionId === opt.id;
                    let Icon = Circle;
                    let colorClass = "text-charcoal-60/40";
                    if (opt.isCorrect) {
                      Icon = CheckCircle2;
                      colorClass = "text-sage";
                    } else if (wasSelected && !opt.isCorrect) {
                      Icon = XCircle;
                      colorClass = "text-coral";
                    }
                    return (
                      <div key={opt.id} className="flex items-center gap-2">
                        <Icon size={14} className={colorClass} />
                        <span
                          className={`font-body text-sm ${
                            opt.isCorrect ? "font-600 text-sage" : wasSelected ? "text-coral" : "text-charcoal-60"
                          }`}
                        >
                          {opt.optionText}
                          {wasSelected && !opt.isCorrect && " (your answer)"}
                        </span>
                      </div>
                    );
                  })}
                  {q.selectedOptionId == null && (
                    <p className="font-body text-xs italic text-charcoal-60">You didn't answer this one.</p>
                  )}
                </div>

                {q.explanation && (
                  <p className="mt-3 rounded-md bg-paper-dim px-3 py-2 font-body text-xs text-charcoal-60">
                    {q.explanation}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
