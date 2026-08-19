import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getAttempt, submitAttempt } from "../../api/attempt";

export default function QuizAttempt() {
  const { id: attemptId } = useParams();
  const navigate = useNavigate();

  const [quiz, setQuiz] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({}); // { [questionId]: optionId }
  const [currentIndex, setCurrentIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Guards against the timer firing an auto-submit more than once,
  // and against double-submits from the manual button + timer racing.
  const submittedRef = useRef(false);

  const doSubmit = useCallback(
    async (auto = false) => {
      if (submittedRef.current) return;
      submittedRef.current = true;
      setSubmitting(true);
      try {
        const payload = Object.entries(answers).map(([questionId, selectedOptionId]) => ({
          questionId: Number(questionId),
          selectedOptionId,
        }));
        await submitAttempt(attemptId, payload);
        navigate(`/student/attempts/${attemptId}/result`, { replace: true });
      } catch (err) {
        submittedRef.current = false;
        setSubmitting(false);
        setError(err.response?.data?.message || "Couldn't submit your quiz. Please try again.");
        if (auto) {
          // If auto-submit failed, still try to route them to the result
          // page — the backend may have already finalized it server-side.
          navigate(`/student/attempts/${attemptId}/result`, { replace: true });
        }
      }
    },
    [answers, attemptId, navigate]
  );

  // Load (or resume) the attempt. The backend is the source of truth
  // for how much time is left — never the browser's own clock.
  useEffect(() => {
    (async () => {
      try {
        const { data } = await getAttempt(attemptId);

        if (data.attempt.status !== "IN_PROGRESS") {
          navigate(`/student/attempts/${attemptId}/result`, { replace: true });
          return;
        }

        setQuiz(data.quiz);
        setQuestions(data.questions);
        const remaining = Math.max(0, Math.floor((new Date(data.expiresAt).getTime() - Date.now()) / 1000));
        setSecondsLeft(remaining);
      } catch (err) {
        setError(err.response?.data?.message || "Couldn't load this attempt.");
      } finally {
        setLoading(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attemptId]);

  // Countdown tick, auto-submits the moment it hits zero.
  useEffect(() => {
    if (secondsLeft == null) return;
    if (secondsLeft <= 0) {
      doSubmit(true);
      return;
    }
    const tick = setInterval(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearInterval(tick);
  }, [secondsLeft, doSubmit]);

  const selectAnswer = (questionId, optionId) => {
    setAnswers((prev) => ({ ...prev, [questionId]: optionId }));
  };

  const handleManualSubmit = () => {
    const answeredCount = Object.keys(answers).length;
    const unansweredCount = questions.length - answeredCount;
    const confirmMsg =
      unansweredCount > 0
        ? `You have ${unansweredCount} unanswered question(s). Submit anyway?`
        : "Submit your quiz now?";
    if (window.confirm(confirmMsg)) doSubmit(false);
  };

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center bg-paper font-mono text-sm text-charcoal-60">Loading…</div>;
  }

  if (error && !quiz) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-paper px-6">
        <p className="rounded-md border border-coral/30 bg-coral/10 px-4 py-3 font-body text-sm text-coral">{error}</p>
      </div>
    );
  }

  const question = questions[currentIndex];
  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const ss = String(secondsLeft % 60).padStart(2, "0");
  const isLowTime = secondsLeft <= 60;

  return (
    <div className="min-h-screen bg-paper">
      <header className="sticky top-0 z-10 border-b border-ink/10 bg-paper/95 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-6 py-4">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-widest text-charcoal-60">
              Question {currentIndex + 1} of {questions.length}
            </p>
            <p className="font-display text-sm font-600 text-ink">{quiz.title}</p>
          </div>
          <div
            className={`rounded-md px-3 py-1.5 text-center font-mono text-sm tabular-nums ${
              isLowTime ? "bg-coral/15 text-coral" : "bg-ink text-paper"
            }`}
          >
            {mm}:{ss}
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-3xl px-6 py-8">
        {error && (
          <p className="mb-4 rounded-md border border-coral/30 bg-coral/10 px-4 py-3 font-body text-sm text-coral">
            {error}
          </p>
        )}

        <p className="font-body text-lg leading-snug text-ink">{question.questionText}</p>

        <div className="mt-6 flex flex-col gap-2.5">
          {question.Options.map((opt, i) => {
            const isSelected = answers[question.id] === opt.id;
            return (
              <button
                key={opt.id}
                onClick={() => selectAnswer(question.id, opt.id)}
                className={`flex items-center gap-3 rounded-lg border px-4 py-3 text-left font-body text-sm transition-colors ${
                  isSelected ? "border-ink bg-ink/5" : "border-ink/15 hover:border-ink/30"
                }`}
              >
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border font-mono text-xs ${
                    isSelected ? "border-ink bg-ink text-paper" : "border-ink/30 text-charcoal-60"
                  }`}
                >
                  {String.fromCharCode(65 + i)}
                </span>
                <span className="text-ink">{opt.optionText}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-8 flex items-center justify-between">
          <button
            onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
            disabled={currentIndex === 0}
            className="rounded-md border border-ink/15 px-4 py-2.5 font-body text-sm font-600 text-ink disabled:opacity-30"
          >
            Previous
          </button>

          {currentIndex < questions.length - 1 ? (
            <button
              onClick={() => setCurrentIndex((i) => Math.min(questions.length - 1, i + 1))}
              className="rounded-md bg-ink px-5 py-2.5 font-body text-sm font-600 text-paper hover:opacity-90"
            >
              Next
            </button>
          ) : (
            <button
              onClick={handleManualSubmit}
              disabled={submitting}
              className="rounded-md bg-amber px-5 py-2.5 font-body text-sm font-600 text-ink hover:opacity-90 disabled:opacity-50"
            >
              {submitting ? "Submitting…" : "Submit Quiz"}
            </button>
          )}
        </div>

        <div className="mt-8 border-t border-ink/10 pt-6">
          <p className="font-body text-xs font-600 text-charcoal-60">Jump to a question</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {questions.map((q, i) => {
              const answered = answers[q.id] != null;
              const isCurrent = i === currentIndex;
              return (
                <button
                  key={q.id}
                  onClick={() => setCurrentIndex(i)}
                  className={`flex h-8 w-8 items-center justify-center rounded-md font-mono text-xs transition-colors ${
                    isCurrent
                      ? "bg-ink text-paper"
                      : answered
                      ? "bg-sage/20 text-sage"
                      : "bg-paper-dim text-charcoal-60"
                  }`}
                >
                  {i + 1}
                </button>
              );
            })}
          </div>
          <div className="mt-3 flex items-center gap-4">
            <span className="flex items-center gap-1.5 font-body text-[11px] text-charcoal-60">
              <span className="h-2.5 w-2.5 rounded-full bg-sage/40" /> Answered
            </span>
            <span className="flex items-center gap-1.5 font-body text-[11px] text-charcoal-60">
              <span className="h-2.5 w-2.5 rounded-full bg-paper-dim" /> Unanswered
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
