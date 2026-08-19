import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Search, Plus, Pencil, Trash2, Eye, EyeOff, FileQuestion, ListChecks } from "lucide-react";
import { getQuizzes, updateQuizStatus, deleteQuiz } from "../../api/quiz";

const statusStyles = {
  DRAFT: "bg-charcoal-60/10 text-charcoal-60",
  PUBLISHED: "bg-sage/15 text-sage",
  UNPUBLISHED: "bg-coral/15 text-coral",
};

export default function AdminQuizzes() {
  const [quizzes, setQuizzes] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actioningId, setActioningId] = useState(null);

  const load = async (page = 1, searchTerm = search, status = statusFilter) => {
    setLoading(true);
    setError("");
    try {
      const { data } = await getQuizzes({ page, search: searchTerm, status: status || undefined });
      setQuizzes(data.quizzes);
      setPagination(data.pagination);
    } catch (err) {
      setError(err.response?.data?.message || "Couldn't load quizzes.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load(1, "", "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    load(1, search, statusFilter);
  };

  const handleStatusFilterChange = (value) => {
    setStatusFilter(value);
    load(1, search, value);
  };

  const togglePublish = async (quiz) => {
    setActioningId(quiz.id);
    setError("");
    const nextStatus = quiz.status === "PUBLISHED" ? "UNPUBLISHED" : "PUBLISHED";
    try {
      await updateQuizStatus(quiz.id, nextStatus);
      setQuizzes((prev) => prev.map((q) => (q.id === quiz.id ? { ...q, status: nextStatus } : q)));
    } catch (err) {
      setError(err.response?.data?.message || "Couldn't change that quiz's status.");
    } finally {
      setActioningId(null);
    }
  };

  const handleDelete = async (quiz) => {
    if (!window.confirm(`Delete "${quiz.title}"? This also deletes its questions and any attempts.`)) return;
    setActioningId(quiz.id);
    try {
      await deleteQuiz(quiz.id);
      setQuizzes((prev) => prev.filter((q) => q.id !== quiz.id));
      setPagination((prev) => ({ ...prev, total: prev.total - 1 }));
    } catch (err) {
      setError(err.response?.data?.message || "Couldn't delete that quiz.");
    } finally {
      setActioningId(null);
    }
  };

  return (
    <div className="px-8 py-8">
      <div className="flex items-start justify-between">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-charcoal-60">Quiz management</p>
          <h1 className="mt-2 font-display text-2xl font-700 text-ink">Quizzes</h1>
          <p className="mt-1 font-body text-sm text-charcoal-60">{pagination.total} total</p>
        </div>
        <Link
          to="/admin/quizzes/new"
          className="flex items-center gap-1.5 rounded-md bg-ink px-4 py-2.5 font-body text-sm font-600 text-paper hover:opacity-90"
        >
          <Plus size={16} /> New quiz
        </Link>
      </div>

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
          {["", "DRAFT", "PUBLISHED", "UNPUBLISHED"].map((s) => (
            <button
              key={s || "ALL"}
              onClick={() => handleStatusFilterChange(s)}
              className={`rounded-full px-3 py-1.5 font-mono text-[11px] transition-colors ${
                statusFilter === s ? "bg-ink text-paper" : "bg-paper-dim text-charcoal-60 hover:text-ink"
              }`}
            >
              {s || "ALL"}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <p className="mt-4 rounded-md border border-coral/30 bg-coral/10 px-4 py-3 font-body text-sm text-coral">
          {error}
        </p>
      )}

      <div className="mt-6 overflow-x-auto rounded-xl border border-ink/10">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-ink/10 bg-paper-dim">
              <th className="px-4 py-3 font-body text-xs font-600 uppercase tracking-wide text-charcoal-60">Title</th>
              <th className="px-4 py-3 font-body text-xs font-600 uppercase tracking-wide text-charcoal-60">Category</th>
              <th className="px-4 py-3 font-body text-xs font-600 uppercase tracking-wide text-charcoal-60">Difficulty</th>
              <th className="px-4 py-3 font-body text-xs font-600 uppercase tracking-wide text-charcoal-60">Questions</th>
              <th className="px-4 py-3 font-body text-xs font-600 uppercase tracking-wide text-charcoal-60">Duration</th>
              <th className="px-4 py-3 font-body text-xs font-600 uppercase tracking-wide text-charcoal-60">Status</th>
              <th className="px-4 py-3 font-body text-xs font-600 uppercase tracking-wide text-charcoal-60">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink/10">
            {loading && (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center font-mono text-sm text-charcoal-60">Loading…</td>
              </tr>
            )}

            {!loading && quizzes.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center">
                  <FileQuestion size={22} className="mx-auto text-charcoal-60/40" />
                  <p className="mt-2 font-body text-sm text-charcoal-60">No quizzes yet.</p>
                  <Link to="/admin/quizzes/new" className="mt-1 inline-block font-body text-sm font-600 text-ink underline decoration-amber decoration-2 underline-offset-2">
                    Create your first one
                  </Link>
                </td>
              </tr>
            )}

            {!loading &&
              quizzes.map((quiz) => (
                <tr key={quiz.id} className="bg-paper">
                  <td className="px-4 py-3 font-body text-sm font-600 text-ink">{quiz.title}</td>
                  <td className="px-4 py-3 font-body text-sm text-charcoal-60">{quiz.Category?.name || "—"}</td>
                  <td className="px-4 py-3 font-body text-sm text-charcoal-60">{quiz.difficulty}</td>
                  <td className="px-4 py-3 font-mono text-sm text-ink">{quiz.questionCount}</td>
                  <td className="px-4 py-3 font-mono text-sm text-ink">{quiz.duration} min</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2.5 py-1 font-mono text-[11px] ${statusStyles[quiz.status]}`}>
                      {quiz.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <Link
                        to={`/admin/quizzes/${quiz.id}/questions`}
                        title="Manage questions"
                        className="text-charcoal-60 hover:text-ink"
                      >
                        <ListChecks size={16} />
                      </Link>
                      <button
                        onClick={() => togglePublish(quiz)}
                        disabled={actioningId === quiz.id || quiz.status === "DRAFT" && quiz.questionCount === 0}
                        title={quiz.status === "PUBLISHED" ? "Unpublish" : "Publish"}
                        className="text-charcoal-60 hover:text-ink disabled:opacity-30"
                      >
                        {quiz.status === "PUBLISHED" ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                      <Link
                        to={`/admin/quizzes/${quiz.id}/edit`}
                        title="Edit"
                        className="text-charcoal-60 hover:text-ink"
                      >
                        <Pencil size={16} />
                      </Link>
                      <button
                        onClick={() => handleDelete(quiz)}
                        disabled={actioningId === quiz.id}
                        title="Delete"
                        className="text-charcoal-60 hover:text-coral disabled:opacity-40"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {pagination.totalPages > 1 && (
        <div className="mt-4 flex items-center justify-between">
          <p className="font-mono text-xs text-charcoal-60">
            Page {pagination.page} of {pagination.totalPages}
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => load(pagination.page - 1)}
              disabled={pagination.page <= 1}
              className="rounded-md border border-ink/15 px-3 py-1.5 font-body text-xs font-600 text-ink disabled:opacity-30"
            >
              Prev
            </button>
            <button
              onClick={() => load(pagination.page + 1)}
              disabled={pagination.page >= pagination.totalPages}
              className="rounded-md border border-ink/15 px-3 py-1.5 font-body text-xs font-600 text-ink disabled:opacity-30"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
