import { useEffect, useState } from "react";
import { Search, Trash2, UserCheck, UserX, ChevronLeft, ChevronRight } from "lucide-react";
import { getStudents, updateStudentStatus, deleteStudent } from "../../api/admin";

export default function AdminStudents() {
  const [students, setStudents] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actioningId, setActioningId] = useState(null);

  const load = async (page = 1, searchTerm = search) => {
    setLoading(true);
    setError("");
    try {
      const { data } = await getStudents({ page, search: searchTerm });
      setStudents(data.students);
      setPagination(data.pagination);
    } catch (err) {
      setError(err.response?.data?.message || "Couldn't load students.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load(1, "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    load(1, search);
  };

  const toggleStatus = async (student) => {
    setActioningId(student.id);
    const nextStatus = student.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";
    try {
      await updateStudentStatus(student.id, nextStatus);
      setStudents((prev) =>
        prev.map((s) => (s.id === student.id ? { ...s, status: nextStatus } : s))
      );
    } catch (err) {
      setError(err.response?.data?.message || "Couldn't update that student's status.");
    } finally {
      setActioningId(null);
    }
  };

  const handleDelete = async (student) => {
    if (!window.confirm(`Delete ${student.name}'s account? This can't be undone.`)) return;
    setActioningId(student.id);
    try {
      await deleteStudent(student.id);
      setStudents((prev) => prev.filter((s) => s.id !== student.id));
      setPagination((prev) => ({ ...prev, total: prev.total - 1 }));
    } catch (err) {
      setError(err.response?.data?.message || "Couldn't delete that student.");
    } finally {
      setActioningId(null);
    }
  };

  return (
    <div className="px-8 py-8">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-charcoal-60">User management</p>
      <h1 className="mt-2 font-display text-2xl font-700 text-ink">Students</h1>
      <p className="mt-1 font-body text-sm text-charcoal-60">{pagination.total} registered</p>

      <form onSubmit={handleSearchSubmit} className="mt-6 flex max-w-sm items-center gap-2">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-charcoal-60" />
          <input
            type="text"
            placeholder="Search by name or email…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-md border border-ink/15 bg-paper py-2 pl-9 pr-3 font-body text-sm text-ink outline-none focus:border-ink"
          />
        </div>
        <button
          type="submit"
          className="rounded-md bg-ink px-4 py-2 font-body text-sm font-600 text-paper hover:opacity-90"
        >
          Search
        </button>
      </form>

      {error && (
        <p className="mt-4 rounded-md border border-coral/30 bg-coral/10 px-4 py-3 font-body text-sm text-coral">
          {error}
        </p>
      )}

      <div className="mt-6 overflow-x-auto rounded-xl border border-ink/10">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-ink/10 bg-paper-dim">
              <th className="px-4 py-3 font-body text-xs font-600 uppercase tracking-wide text-charcoal-60">Name</th>
              <th className="px-4 py-3 font-body text-xs font-600 uppercase tracking-wide text-charcoal-60">Email</th>
              <th className="px-4 py-3 font-body text-xs font-600 uppercase tracking-wide text-charcoal-60">Registered</th>
              <th className="px-4 py-3 font-body text-xs font-600 uppercase tracking-wide text-charcoal-60">Attempted</th>
              <th className="px-4 py-3 font-body text-xs font-600 uppercase tracking-wide text-charcoal-60">Avg. Score</th>
              <th className="px-4 py-3 font-body text-xs font-600 uppercase tracking-wide text-charcoal-60">Status</th>
              <th className="px-4 py-3 font-body text-xs font-600 uppercase tracking-wide text-charcoal-60">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink/10">
            {loading && (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center font-mono text-sm text-charcoal-60">
                  Loading…
                </td>
              </tr>
            )}

            {!loading && students.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center font-body text-sm text-charcoal-60">
                  No students found.
                </td>
              </tr>
            )}

            {!loading &&
              students.map((student) => (
                <tr key={student.id} className="bg-paper">
                  <td className="px-4 py-3 font-body text-sm font-600 text-ink">{student.name}</td>
                  <td className="px-4 py-3 font-body text-sm text-charcoal-60">{student.email}</td>
                  <td className="px-4 py-3 font-mono text-xs text-charcoal-60">
                    {new Date(student.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3 font-mono text-sm text-ink">{student.quizzesAttempted}</td>
                  <td className="px-4 py-3 font-mono text-sm text-ink">{student.averageScore}%</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-1 font-mono text-[11px] ${
                        student.status === "ACTIVE"
                          ? "bg-sage/15 text-sage"
                          : "bg-charcoal-60/10 text-charcoal-60"
                      }`}
                    >
                      {student.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => toggleStatus(student)}
                        disabled={actioningId === student.id}
                        title={student.status === "ACTIVE" ? "Deactivate" : "Activate"}
                        className="text-charcoal-60 hover:text-ink disabled:opacity-40"
                      >
                        {student.status === "ACTIVE" ? <UserX size={16} /> : <UserCheck size={16} />}
                      </button>
                      <button
                        onClick={() => handleDelete(student)}
                        disabled={actioningId === student.id}
                        title="Delete account"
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
              className="flex items-center gap-1 rounded-md border border-ink/15 px-3 py-1.5 font-body text-xs font-600 text-ink disabled:opacity-30"
            >
              <ChevronLeft size={14} /> Prev
            </button>
            <button
              onClick={() => load(pagination.page + 1)}
              disabled={pagination.page >= pagination.totalPages}
              className="flex items-center gap-1 rounded-md border border-ink/15 px-3 py-1.5 font-body text-xs font-600 text-ink disabled:opacity-30"
            >
              Next <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
