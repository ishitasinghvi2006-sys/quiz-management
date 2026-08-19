import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Plus, Trash2, Pencil, X, CheckCircle2, Circle, HelpCircle } from "lucide-react";
import SelectField from "../../components/SelectField";
import Alert from "../../components/Alert";
import { getQuestions, createQuestion, updateQuestion, deleteQuestion } from "../../api/question";

const emptyOption = () => ({ optionText: "", isCorrect: false });

const emptyForm = () => ({
  questionText: "",
  marks: 1,
  difficulty: "Easy",
  explanation: "",
  options: [emptyOption(), emptyOption()],
});

export default function QuizQuestions() {
  const { id: quizId } = useParams();

  const [quizTitle, setQuizTitle] = useState("");
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm());
  const [submitting, setSubmitting] = useState(false);

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await getQuestions(quizId);
      setQuizTitle(data.quiz.title);
      setQuestions(data.questions);
    } catch (err) {
      setError(err.response?.data?.message || "Couldn't load questions.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quizId]);

  const openNewForm = () => {
    setEditingId(null);
    setForm(emptyForm());
    setShowForm(true);
    setError("");
  };

  const openEditForm = (question) => {
    setEditingId(question.id);
    setForm({
      questionText: question.questionText,
      marks: question.marks,
      difficulty: question.difficulty,
      explanation: question.explanation || "",
      options: question.Options.map((o) => ({ optionText: o.optionText, isCorrect: o.isCorrect })),
    });
    setShowForm(true);
    setError("");
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
  };

  const handleOptionTextChange = (index, value) => {
    setForm((prev) => ({
      ...prev,
      options: prev.options.map((o, i) => (i === index ? { ...o, optionText: value } : o)),
    }));
  };

  const handleCorrectChange = (index) => {
    setForm((prev) => ({
      ...prev,
      options: prev.options.map((o, i) => ({ ...o, isCorrect: i === index })),
    }));
  };

  const addOption = () => {
    setForm((prev) => ({ ...prev, options: [...prev.options, emptyOption()] }));
  };

  const removeOption = (index) => {
    setForm((prev) => ({ ...prev, options: prev.options.filter((_, i) => i !== index) }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const correctCount = form.options.filter((o) => o.isCorrect).length;
    if (correctCount !== 1) {
      setError("Mark exactly one option as the correct answer.");
      return;
    }
    if (form.options.some((o) => !o.optionText.trim())) {
      setError("Every option needs text.");
      return;
    }

    setSubmitting(true);
    try {
      if (editingId) {
        await updateQuestion(editingId, form);
      } else {
        await createQuestion(quizId, form);
      }
      closeForm();
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Couldn't save that question.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (question) => {
    if (!window.confirm("Delete this question and its options?")) return;
    try {
      await deleteQuestion(question.id);
      setQuestions((prev) => prev.filter((q) => q.id !== question.id));
    } catch (err) {
      setError(err.response?.data?.message || "Couldn't delete that question.");
    }
  };

  return (
    <div className="px-8 py-8">
      <Link
        to="/admin/quizzes"
        className="flex items-center gap-1.5 font-body text-sm font-600 text-charcoal-60 hover:text-ink"
      >
        <ArrowLeft size={15} /> Back to quizzes
      </Link>

      <div className="mt-4 flex items-start justify-between">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-charcoal-60">Question management</p>
          <h1 className="mt-2 font-display text-2xl font-700 text-ink">
            {loading ? "Loading…" : quizTitle}
          </h1>
          <p className="mt-1 font-body text-sm text-charcoal-60">{questions.length} questions</p>
        </div>
        {!showForm && (
          <button
            onClick={openNewForm}
            className="flex items-center gap-1.5 rounded-md bg-ink px-4 py-2.5 font-body text-sm font-600 text-paper hover:opacity-90"
          >
            <Plus size={16} /> Add question
          </button>
        )}
      </div>

      <Alert type="error">{error}</Alert>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="mt-4 flex flex-col gap-4 rounded-xl border border-ink/10 bg-paper-dim p-6"
        >
          <div className="flex items-center justify-between">
            <p className="font-body text-sm font-600 text-ink">
              {editingId ? "Edit question" : "New question"}
            </p>
            <button type="button" onClick={closeForm} className="text-charcoal-60 hover:text-ink">
              <X size={18} />
            </button>
          </div>

          <label className="block">
            <span className="font-body text-sm font-600 text-ink">Question text</span>
            <textarea
              rows={2}
              value={form.questionText}
              onChange={(e) => setForm((prev) => ({ ...prev, questionText: e.target.value }))}
              placeholder="Which method converts a JSON string into a JavaScript object?"
              className="mt-1.5 w-full resize-none rounded-md border border-ink/15 bg-paper px-3.5 py-2.5 font-body text-sm text-ink outline-none focus:border-ink"
              required
            />
          </label>

          <div>
            <span className="font-body text-sm font-600 text-ink">Options</span>
            <p className="mt-0.5 font-body text-xs text-charcoal-60">
              Click the circle to mark the correct answer.
            </p>
            <div className="mt-2 flex flex-col gap-2">
              {form.options.map((option, index) => (
                <div key={index} className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleCorrectChange(index)}
                    title="Mark as correct answer"
                    className={option.isCorrect ? "text-sage" : "text-charcoal-60 hover:text-ink"}
                  >
                    {option.isCorrect ? <CheckCircle2 size={19} /> : <Circle size={19} />}
                  </button>
                  <input
                    type="text"
                    value={option.optionText}
                    onChange={(e) => handleOptionTextChange(index, e.target.value)}
                    placeholder={`Option ${index + 1}`}
                    className="flex-1 rounded-md border border-ink/15 bg-paper px-3 py-2 font-body text-sm text-ink outline-none focus:border-ink"
                    required
                  />
                  {form.options.length > 2 && (
                    <button
                      type="button"
                      onClick={() => removeOption(index)}
                      title="Remove option"
                      className="text-charcoal-60 hover:text-coral"
                    >
                      <Trash2 size={15} />
                    </button>
                  )}
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={addOption}
              className="mt-2 flex items-center gap-1 font-body text-xs font-600 text-ink underline decoration-amber decoration-2 underline-offset-2"
            >
              <Plus size={13} /> Add another option
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <label className="block">
              <span className="font-body text-sm font-600 text-ink">Marks</span>
              <input
                type="number"
                min={1}
                value={form.marks}
                onChange={(e) => setForm((prev) => ({ ...prev, marks: Number(e.target.value) }))}
                className="mt-1.5 w-full rounded-md border border-ink/15 bg-paper px-3.5 py-2.5 font-body text-sm text-ink outline-none focus:border-ink"
              />
            </label>
            <SelectField
              label="Difficulty"
              value={form.difficulty}
              onChange={(e) => setForm((prev) => ({ ...prev, difficulty: e.target.value }))}
            >
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </SelectField>
          </div>

          <label className="block">
            <span className="font-body text-sm font-600 text-ink">Explanation (optional)</span>
            <textarea
              rows={2}
              value={form.explanation}
              onChange={(e) => setForm((prev) => ({ ...prev, explanation: e.target.value }))}
              placeholder="Shown to students after they answer, win or lose."
              className="mt-1.5 w-full resize-none rounded-md border border-ink/15 bg-paper px-3.5 py-2.5 font-body text-sm text-ink outline-none focus:border-ink"
            />
          </label>

          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={submitting}
              className="rounded-md bg-ink px-5 py-2.5 font-body text-sm font-600 text-paper hover:opacity-90 disabled:opacity-50"
            >
              {submitting ? "Saving…" : editingId ? "Save changes" : "Add question"}
            </button>
            <button type="button" onClick={closeForm} className="font-body text-sm font-600 text-charcoal-60 hover:text-ink">
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="mt-6 flex flex-col gap-3">
        {loading && <p className="font-mono text-sm text-charcoal-60">Loading…</p>}

        {!loading && questions.length === 0 && !showForm && (
          <div className="rounded-xl border border-ink/10 py-12 text-center">
            <HelpCircle size={22} className="mx-auto text-charcoal-60/40" />
            <p className="mt-2 font-body text-sm text-charcoal-60">No questions yet.</p>
            <button
              onClick={openNewForm}
              className="mt-1 font-body text-sm font-600 text-ink underline decoration-amber decoration-2 underline-offset-2"
            >
              Add the first one
            </button>
          </div>
        )}

        {!loading &&
          questions.map((question, qIndex) => (
            <div key={question.id} className="rounded-xl border border-ink/10 bg-paper p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <p className="font-mono text-[11px] uppercase tracking-widest text-charcoal-60">
                    Q{qIndex + 1} · {question.difficulty} · {question.marks} {question.marks === 1 ? "mark" : "marks"}
                  </p>
                  <p className="mt-1 font-body text-sm font-600 text-ink">{question.questionText}</p>

                  <div className="mt-3 flex flex-col gap-1.5">
                    {question.Options.map((opt) => (
                      <div key={opt.id} className="flex items-center gap-2">
                        {opt.isCorrect ? (
                          <CheckCircle2 size={14} className="text-sage" />
                        ) : (
                          <Circle size={14} className="text-charcoal-60/40" />
                        )}
                        <span className={`font-body text-sm ${opt.isCorrect ? "text-sage" : "text-charcoal-60"}`}>
                          {opt.optionText}
                        </span>
                      </div>
                    ))}
                  </div>

                  {question.explanation && (
                    <p className="mt-3 rounded-md bg-paper-dim px-3 py-2 font-body text-xs text-charcoal-60">
                      {question.explanation}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={() => openEditForm(question)}
                    title="Edit"
                    className="text-charcoal-60 hover:text-ink"
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    onClick={() => handleDelete(question)}
                    title="Delete"
                    className="text-charcoal-60 hover:text-coral"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            </div>
          ))}
      </div>
    </div>
  );
}
