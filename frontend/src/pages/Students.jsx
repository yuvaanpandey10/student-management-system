import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, m } from "motion/react";
import {
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  Pencil,
  Plus,
  Search,
  Trash2,
  Users,
  X,
} from "lucide-react";
import toast from "react-hot-toast";
import { deleteStudent, getStudents } from "../services/studentService";
import EditStudentForm from "../components/students/EditStudentForm";
import StudentForm from "../components/students/StudentForm";
import { dialogMotion, overlayMotion, springTransition } from "../motion";

const pageSize = 10;

export default function Students() {
  const [students, setStudents] = useState([]);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    totalStudents: 0,
    totalPages: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [deletingStudent, setDeletingStudent] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const requestId = useRef(0);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    const currentRequest = ++requestId.current;
    let active = true;

    getStudents({ page, limit: pageSize, search })
      .then((response) => {
        if (!active || currentRequest !== requestId.current) return;
        setStudents(response.data.students);
        setPagination(response.data.pagination);
        setError("");
      })
      .catch((requestError) => {
        if (!active || currentRequest !== requestId.current) return;
        setError(
          requestError.response?.data?.message || "Unable to load students.",
        );
        setStudents([]);
      })
      .finally(() => {
        if (active && currentRequest === requestId.current) setLoading(false);
      });

    return () => {
      active = false;
      requestId.current += 1;
    };
  }, [page, search, refreshKey]);

  const refreshStudents = () => {
    setLoading(true);
    setError("");
    setRefreshKey((current) => current + 1);
  };

  const setCurrentPage = (nextPage) => {
    requestId.current += 1;
    setLoading(true);
    setError("");
    setPage(nextPage);
  };

  const handleDelete = async () => {
    if (!deletingStudent) return;

    setDeleting(true);
    try {
      await deleteStudent(deletingStudent._id);
      toast.success("Student deleted.");
      setDeletingStudent(null);

      if (students.length === 1 && page > 1) {
        setCurrentPage(page - 1);
      } else {
        refreshStudents();
      }
    } catch (requestError) {
      toast.error(
        requestError.response?.data?.message || "Unable to delete student.",
      );
    } finally {
      setDeleting(false);
    }
  };

  const formatDate = (value) => {
    if (!value) return "—";
    const date = new Date(value);
    return Number.isNaN(date.getTime())
      ? "—"
      : new Intl.DateTimeFormat(undefined, {
          year: "numeric",
          month: "short",
          day: "numeric",
        }).format(date);
  };

  const totalPages = pagination.totalPages || 1;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-blue-700">Directory</p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-950">
            Students
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Browse and manage student records.
          </p>
        </div>
        <m.button
          type="button"
          onClick={() => setShowForm(true)}
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.98 }}
          transition={springTransition}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          <Plus size={18} />
          Add student
        </m.button>
      </div>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-blue-50 text-blue-700">
              <Users size={19} />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900">
                Student records
              </p>
              <p className="text-xs text-slate-500">
                {pagination.totalStudents}{" "}
                {pagination.totalStudents === 1 ? "student" : "students"} total
              </p>
            </div>
          </div>

          <label className="relative block w-full sm:max-w-sm">
            <span className="sr-only">Search students</span>
            <Search
              size={17}
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="search"
              value={searchInput}
              onChange={(event) => {
                requestId.current += 1;
                setLoading(true);
                setError("");
                setSearchInput(event.target.value);
              }}
              placeholder="Name, email or admission number"
              maxLength={100}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-10 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => setSearchInput("")}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
              >
                <X size={15} />
              </button>
            )}
          </label>
        </div>

        {error ? (
          <div
            role="alert"
            className="m-5 flex flex-col items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 sm:flex-row sm:items-center sm:justify-between"
          >
            <span>{error}</span>
            <button
              type="button"
              onClick={refreshStudents}
              className="font-semibold underline underline-offset-2"
            >
              Try again
            </button>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] text-left text-sm">
                <thead className="bg-slate-50/80 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <tr>
                    <th scope="col" className="w-16 px-4 py-3.5 text-center">S.N.</th>
                    <th scope="col" className="px-6 py-3.5">Student</th>
                    <th scope="col" className="px-6 py-3.5">Admission no.</th>
                    <th scope="col" className="px-6 py-3.5">Email</th>
                    <th scope="col" className="px-6 py-3.5">Class / grade</th>
                    <th scope="col" className="px-6 py-3.5">Registered</th>
                    <th scope="col" className="px-6 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {loading ? (
                    <tr>
                      <td colSpan={7} className="px-6 py-16 text-center">
                        <span
                          className="mx-auto block h-7 w-7 animate-spin rounded-full border-[3px] border-blue-100 border-t-blue-600"
                          role="status"
                          aria-label="Loading students"
                        />
                        <span className="mt-3 block text-sm text-slate-500">
                          Loading student records…
                        </span>
                      </td>
                    </tr>
                  ) : students.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-6 py-16 text-center">
                        <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-slate-100 text-slate-500">
                          <GraduationCap size={24} />
                        </div>
                        <p className="mt-3 font-semibold text-slate-800">
                          {search ? "No matching students" : "No students yet"}
                        </p>
                        <p className="mt-1 text-sm text-slate-500">
                          {search
                            ? "Try another name, email or admission number."
                            : "Add a student to start building your directory."}
                        </p>
                        {!search && (
                          <button
                            type="button"
                            onClick={() => setShowForm(true)}
                            className="mt-4 text-sm font-semibold text-blue-700 hover:text-blue-800"
                          >
                            Add your first student
                          </button>
                        )}
                      </td>
                    </tr>
                  ) : (
                    students.map((student, index) => (
                      <tr
                        key={student._id}
                        className="transition-colors hover:bg-slate-50/70"
                      >
                        <td className="px-4 py-4 text-center text-xs font-medium tabular-nums text-slate-400">
                          {(page - 1) * pageSize + index + 1}
                        </td>
                        <td className="whitespace-nowrap px-6 py-4">
                          <div className="flex items-center gap-3">
                            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-blue-50 text-xs font-bold uppercase text-blue-700">
                              {student.firstName?.charAt(0)}
                              {student.lastName?.charAt(0)}
                            </span>
                            <Link
                              to={`/students/${student._id}`}
                              className="font-semibold text-slate-900 hover:text-blue-700"
                            >
                              {student.firstName} {student.lastName}
                            </Link>
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-6 py-4 font-medium text-slate-700">
                          {student.admissionNumber || "—"}
                        </td>
                        <td className="whitespace-nowrap px-6 py-4 text-slate-600">
                          {student.email || "—"}
                        </td>
                        <td className="whitespace-nowrap px-6 py-4 text-slate-600">
                          {student.grade || "—"}
                        </td>
                        <td className="whitespace-nowrap px-6 py-4 text-slate-600">
                          {formatDate(student.createdAt)}
                        </td>
                        <td className="whitespace-nowrap px-6 py-4">
                          <div className="flex justify-end gap-1">
                            <button
                              type="button"
                              onClick={() => setEditingStudent(student)}
                              aria-label={`Edit ${student.firstName} ${student.lastName}`}
                              className="rounded-lg p-2 text-slate-500 transition hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-2 focus-visible:outline-blue-600"
                            >
                              <Pencil size={18} aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeletingStudent(student)}
                              aria-label={`Delete ${student.firstName} ${student.lastName}`}
                              className="rounded-lg p-2 text-slate-500 transition hover:bg-rose-50 hover:text-rose-700 focus-visible:outline-2 focus-visible:outline-rose-600"
                            >
                              <Trash2 size={18} aria-hidden="true" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col gap-3 border-t border-slate-100 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <p className="text-xs text-slate-500">
                {pagination.totalStudents === 0
                  ? "No records"
                  : `Showing ${(page - 1) * pageSize + 1}–${Math.min(
                      page * pageSize,
                      pagination.totalStudents,
                    )} of ${pagination.totalStudents}`}
              </p>
              <div className="flex items-center justify-between gap-3 sm:justify-end">
                <span className="text-xs font-medium text-slate-600">
                  Page {page} of {totalPages}
                </span>
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => setCurrentPage(Math.max(1, page - 1))}
                    disabled={page <= 1 || loading}
                    aria-label="Previous page"
                    className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronLeft size={17} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setCurrentPage(Math.min(totalPages, page + 1))}
                    disabled={page >= totalPages || loading}
                    aria-label="Next page"
                    className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronRight size={17} />
                  </button>
                </div>
              </div>
            </div>
          </>
        )}
      </section>

      <AnimatePresence initial={false}>
        {showForm && (
          <StudentForm
            key="student-create"
            onClose={() => setShowForm(false)}
            onSuccess={refreshStudents}
          />
        )}
        {editingStudent && (
          <EditStudentForm
            key="student-edit"
            student={editingStudent}
            onClose={() => setEditingStudent(null)}
            onSuccess={refreshStudents}
          />
        )}
        {deletingStudent && (
          <m.div
            key={`delete-${deletingStudent._id}`}
            {...overlayMotion}
            className="fixed inset-0 z-[60] grid place-items-center bg-slate-950/45 p-4 backdrop-blur-sm"
          >
          <m.section
            {...dialogMotion}
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-student-title"
            aria-describedby="delete-student-description"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="grid h-11 w-11 place-items-center rounded-xl bg-rose-50 text-rose-700">
              <Trash2 size={20} />
            </div>
            <h2
              id="delete-student-title"
              className="mt-4 text-lg font-semibold text-slate-900"
            >
              Delete student?
            </h2>
            <p
              id="delete-student-description"
              className="mt-2 text-sm leading-6 text-slate-600"
            >
              This will permanently remove{" "}
              <strong className="font-semibold text-slate-800">
                {deletingStudent.firstName} {deletingStudent.lastName}
              </strong>{" "}
              and cannot be undone.
            </p>
            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setDeletingStudent(null)}
                disabled={deleting}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
              >
                {deleting && (
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                )}
                {deleting ? "Deleting…" : "Delete student"}
              </button>
            </div>
          </m.section>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}
