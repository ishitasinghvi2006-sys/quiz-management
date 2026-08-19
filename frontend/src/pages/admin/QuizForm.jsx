import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { Plus } from "lucide-react";
import FormField from "../../components/FormField";
import TextareaField from "../../components/TextareaField";
import SelectField from "../../components/SelectField";
import Alert from "../../components/Alert";
import { getQuizById, createQuiz, updateQuiz } from "../../api/quiz";
import { getCategories, createCategory } from "../../api/category";

const emptyForm = {
  title: "",
  description: "",
  categoryId: "",
  difficulty: "Beginner",
  duration: 10,
  passingScore: 60,
  maxAttempts: 1,
  status: "DRAFT",
  thumbnail: "",
};

export default function QuizForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(emptyForm);
  const [categories, setCategories] = useState([]);
  const [newCategory, setNewCategory] = useState("");
  const [addingCategory, setAddingCategory] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await getCategories();
        setCategories(data.categories);
      } catch {
        // Non-fatal — the form still works with categoryId left blank.
      }

      if (isEdit) {
        try {
          const { data } = await getQuizById(id);
          const q = data.quiz;
          setForm({
            title: q.title || "",
            description: q.description || "",
            categoryId: q.categoryId || "",
            difficulty: q.difficulty || "Beginner",
            duration: q.duration,
            passingScore: q.passingScore,
            maxAttempts: q.maxAttempts,
            status: q.status,
            thumbnail: q.thumbnail || "",
          });
        } catch (err) {
          setError(err.response?.data?.message || "Couldn't load this quiz.");
        } finally {
          setLoading(false);
        }
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleAddCategory = async () => {
    if (!newCategory.trim()) return;
    setAddingCategory(true);
    try {
      const { data } = await createCategory({ name: newCategory.trim() });
      setCategories((prev) => [...prev, data.category].sort((a, b) => a.name.localeCompare(b.name)));
      setForm((prev) => ({ ...prev, categoryId: data.category.id }));
      setNewCategory("");
    } catch (err) {
      setError(err.response?.data?.message || "Couldn't add that category.");
    } finally {
      setAddingCategory(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    const payload = {
      ...form,
      categoryId: form.categoryId || null,
      duration: Number(form.duration),
      passingScore: Number(form.passingScore),
      maxAttempts: Number(form.maxAttempts),
    };

    try {
      if (isEdit) {
        await updateQuiz(id, payload);
      } else {
        await createQuiz(payload);
      }
      navigate("/admin/quizzes");
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong saving this quiz.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="px-8 py-8 font-mono text-sm text-charcoal-60">Loading…</div>;
  }

  return (
    <div className="px-8 py-8">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-charcoal-60">Quiz management</p>
      <h1 className="mt-2 font-display text-2xl font-700 text-ink">{isEdit ? "Edit quiz" : "Create a new quiz"}</h1>

      <Alert type="error">{error}</Alert>

      <form onSubmit={handleSubmit} className="mt-6 flex max-w-xl flex-col gap-5">
        <FormField
          label="Quiz title"
          name="title"
          type="text"
          placeholder="JavaScript Fundamentals"
          value={form.title}
          onChange={handleChange}
          required
        />

        <TextareaField
          label="Description"
          name="description"
          rows={3}
          placeholder="Test your knowledge of JavaScript fundamentals."
          value={form.description}
          onChange={handleChange}
        />

        <div>
          <SelectField label="Category" name="categoryId" value={form.categoryId} onChange={handleChange}>
            <option value="">No category</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </SelectField>
          <div className="mt-2 flex items-center gap-2">
            <input
              type="text"
              placeholder="Add a new category…"
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              className="flex-1 rounded-md border border-ink/15 bg-paper px-3 py-1.5 font-body text-xs text-ink outline-none focus:border-ink"
            />
            <button
              type="button"
              onClick={handleAddCategory}
              disabled={addingCategory || !newCategory.trim()}
              className="flex items-center gap-1 rounded-md border border-ink/15 px-2.5 py-1.5 font-body text-xs font-600 text-ink disabled:opacity-40"
            >
              <Plus size={13} /> Add
            </button>
          </div>
          <p className="mt-1.5 font-body text-xs text-charcoal-60">
            Full category management (editing, deleting) is built out on Day 6 — this just adds one quickly.
          </p>
        </div>

        <SelectField label="Difficulty" name="difficulty" value={form.difficulty} onChange={handleChange}>
          <option value="Beginner">Beginner</option>
          <option value="Intermediate">Intermediate</option>
          <option value="Advanced">Advanced</option>
        </SelectField>

        <div className="grid grid-cols-3 gap-4">
          <FormField
            label="Duration (min)"
            name="duration"
            type="number"
            min={1}
            value={form.duration}
            onChange={handleChange}
            required
          />
          <FormField
            label="Passing score (%)"
            name="passingScore"
            type="number"
            min={0}
            max={100}
            value={form.passingScore}
            onChange={handleChange}
            required
          />
          <FormField
            label="Max attempts"
            name="maxAttempts"
            type="number"
            min={1}
            value={form.maxAttempts}
            onChange={handleChange}
            required
          />
        </div>

        <FormField
          label="Thumbnail URL (optional)"
          name="thumbnail"
          type="text"
          placeholder="https://…"
          value={form.thumbnail}
          onChange={handleChange}
        />

        <SelectField label="Status" name="status" value={form.status} onChange={handleChange}>
          <option value="DRAFT">Draft</option>
          <option value="PUBLISHED">Published</option>
          <option value="UNPUBLISHED">Unpublished</option>
        </SelectField>
        <p className="-mt-3 font-body text-xs text-charcoal-60">
          Only published quizzes are visible to students. Publishing requires at least one question — add
          questions from the quiz list once Day 6 ships the question builder.
        </p>

        <div className="mt-2 flex items-center gap-3">
          <button
            type="submit"
            disabled={submitting}
            className="rounded-md bg-ink px-5 py-2.5 font-body text-sm font-600 text-paper transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {submitting ? "Saving…" : isEdit ? "Save changes" : "Create quiz"}
          </button>
          <Link to="/admin/quizzes" className="font-body text-sm font-600 text-charcoal-60 hover:text-ink">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
