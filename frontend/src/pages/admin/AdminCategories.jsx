import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, ChevronDown, ChevronRight, FolderKanban } from "lucide-react";
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  getCategoryQuizzes,
} from "../../api/category";

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [expandedId, setExpandedId] = useState(null);
  const [expandedQuizzes, setExpandedQuizzes] = useState([]);
  const [expandedLoading, setExpandedLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await getCategories();
      setCategories(data.categories);
    } catch (err) {
      setError(err.response?.data?.message || "Couldn't load categories.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const resetForm = () => {
    setName("");
    setDescription("");
    setEditingId(null);
  };

  const startEdit = (category) => {
    setEditingId(category.id);
    setName(category.name);
    setDescription(category.description || "");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSubmitting(true);
    setError("");
    try {
      if (editingId) {
        const { data } = await updateCategory(editingId, { name, description });
        setCategories((prev) =>
          prev.map((c) => (c.id === editingId ? { ...c, ...data.category } : c))
        );
      } else {
        const { data } = await createCategory({ name, description });
        setCategories((prev) =>
          [...prev, { ...data.category, quizCount: 0 }].sort((a, b) => a.name.localeCompare(b.name))
        );
      }
      resetForm();
    } catch (err) {
      setError(err.response?.data?.message || "Couldn't save that category.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (category) => {
    const warning =
      category.quizCount > 0
        ? `Delete "${category.name}"? Its ${category.quizCount} quiz(zes) will become uncategorized, not deleted.`
        : `Delete "${category.name}"?`;
    if (!window.confirm(warning)) return;

    try {
      await deleteCategory(category.id);
      setCategories((prev) => prev.filter((c) => c.id !== category.id));
      if (expandedId === category.id) setExpandedId(null);
    } catch (err) {
      setError(err.response?.data?.message || "Couldn't delete that category.");
    }
  };

  const toggleExpand = async (category) => {
    if (expandedId === category.id) {
      setExpandedId(null);
      return;
    }
    setExpandedId(category.id);
    setExpandedLoading(true);
    try {
      const { data } = await getCategoryQuizzes(category.id);
      setExpandedQuizzes(data.quizzes);
    } catch {
      setExpandedQuizzes([]);
    } finally {
      setExpandedLoading(false);
    }
  };

  return (
    <div className="px-8 py-8">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-charcoal-60">Quiz management</p>
      <h1 className="mt-2 font-display text-2xl font-700 text-ink">Categories</h1>
      <p className="mt-1 font-body text-sm text-charcoal-60">{categories.length} total</p>

      {error && (
        <p className="mt-4 rounded-md border border-coral/30 bg-coral/10 px-4 py-3 font-body text-sm text-coral">
          {error}
        </p>
      )}

      <form
        onSubmit={handleSubmit}
        className="mt-6 flex max-w-xl flex-col gap-3 rounded-xl border border-ink/10 bg-paper-dim p-5"
      >
        <p className="font-body text-sm font-600 text-ink">
          {editingId ? "Edit category" : "Add a category"}
        </p>
        <div className="flex gap-3">
          <input
            type="text"
            placeholder="Name (e.g. JavaScript)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="flex-1 rounded-md border border-ink/15 bg-paper px-3 py-2 font-body text-sm text-ink outline-none focus:border-ink"
            required
          />
          <input
            type="text"
            placeholder="Description (optional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="flex-1 rounded-md border border-ink/15 bg-paper px-3 py-2 font-body text-sm text-ink outline-none focus:border-ink"
          />
        </div>
        <div className="flex gap-2">
          <button
            type="submit"
            disabled={submitting || !name.trim()}
            className="flex items-center gap-1.5 rounded-md bg-ink px-4 py-2 font-body text-sm font-600 text-paper hover:opacity-90 disabled:opacity-50"
          >
            <Plus size={15} /> {editingId ? "Save changes" : "Add category"}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="rounded-md border border-ink/15 px-4 py-2 font-body text-sm font-600 text-ink"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="mt-6 max-w-2xl">
        {loading && <p className="font-mono text-sm text-charcoal-60">Loading…</p>}

        {!loading && categories.length === 0 && (
          <div className="rounded-xl border border-ink/10 py-10 text-center">
            <FolderKanban size={22} className="mx-auto text-charcoal-60/40" />
            <p className="mt-2 font-body text-sm text-charcoal-60">No categories yet — add one above.</p>
          </div>
        )}

        <div className="flex flex-col gap-2">
          {categories.map((category) => (
            <div key={category.id} className="rounded-xl border border-ink/10 bg-paper">
              <div className="flex items-center justify-between px-4 py-3">
                <button
                  onClick={() => toggleExpand(category)}
                  className="flex flex-1 items-center gap-2 text-left"
                >
                  {expandedId === category.id ? (
                    <ChevronDown size={15} className="text-charcoal-60" />
                  ) : (
                    <ChevronRight size={15} className="text-charcoal-60" />
                  )}
                  <div>
                    <p className="font-body text-sm font-600 text-ink">{category.name}</p>
                    {category.description && (
                      <p className="font-body text-xs text-charcoal-60">{category.description}</p>
                    )}
                  </div>
                  <span className="ml-2 rounded-full bg-paper-dim px-2 py-0.5 font-mono text-[11px] text-charcoal-60">
                    {category.quizCount} {category.quizCount === 1 ? "quiz" : "quizzes"}
                  </span>
                </button>
                <div className="flex items-center gap-3">
                  <button onClick={() => startEdit(category)} title="Edit" className="text-charcoal-60 hover:text-ink">
                    <Pencil size={15} />
                  </button>
                  <button
                    onClick={() => handleDelete(category)}
                    title="Delete"
                    className="text-charcoal-60 hover:text-coral"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>

              {expandedId === category.id && (
                <div className="border-t border-ink/10 px-4 py-3">
                  {expandedLoading && <p className="font-mono text-xs text-charcoal-60">Loading…</p>}
                  {!expandedLoading && expandedQuizzes.length === 0 && (
                    <p className="font-body text-xs text-charcoal-60">No quizzes in this category yet.</p>
                  )}
                  {!expandedLoading &&
                    expandedQuizzes.map((quiz) => (
                      <div key={quiz.id} className="flex items-center justify-between py-1.5">
                        <span className="font-body text-sm text-ink">{quiz.title}</span>
                        <span className="font-mono text-[11px] text-charcoal-60">{quiz.status}</span>
                      </div>
                    ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
