import { useState, useCallback, useEffect } from "react";
import {
  Search,
  Users,
  ChevronLeft,
  ChevronRight,
  Plus,
  Pencil,
  Trash2,
} from "lucide-react";
import toast from "react-hot-toast";

import { getStudents, deleteStudent } from "../services/studentService";

import StudentForm from "../components/students/StudentForm";
import EditStudentForm from "../components/students/EditStudentForm";

export default function Students() {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const [pagination, setPagination] = useState({
    total: 0,
    totalPages: 1,
    limit: 10,
  });

  const [loading, setLoading] = useState(true);

  const fetchStudents = useCallback(async () => {
    setLoading(true);

    try {
      const response = await getStudents({
        page,
        limit: 10,
        search: search.trim(),
      });

      const records =
        response.data?.students ??
        response.data ??
        response.students ??
        response.data?.data ??
        [];

      const meta = response.pagination ?? response.data?.pagination ?? {};

      setStudents(Array.isArray(records) ? records : []);

      setPagination({
        total: meta.total ?? meta.totalStudents ?? records.length,
        totalPages: meta.totalPages ?? meta.pages ?? 1,
        limit: meta.limit ?? 10,
      });
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to load students");
      setStudents([]);
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  const handleSearch = (event) => {
    setSearch(event.target.value);
    setPage(1);
  };

  const handleDelete = async (student) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${student.firstName} ${student.lastName}?`,
    );

    if (!confirmed) return;

    setDeletingId(student._id);

    try {
      await deleteStudent(student._id);

      toast.success("Student deleted successfully!");

      if (students.length === 1 && page > 1) {
        setPage((current) => current - 1);
      } else {
        fetchStudents();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to delete student");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Students</h2>
          <p className="mt-1 text-sm text-slate-500">
            Manage and view all registered students.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 rounded-lg bg-white px-4 py-3 shadow-sm ring-1 ring-slate-200">
            <Users size={20} className="text-indigo-600" />
            <span className="text-sm text-slate-600">
              Total: <strong>{pagination.total}</strong>
            </span>
          </div>

          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-3 text-sm font-medium text-white hover:bg-indigo-700"
          >
            <Plus size={18} />
            Add Student
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
        <div className="relative max-w-md">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="text"
            value={search}
            onChange={handleSearch}
            placeholder="Search by name, email or admission number..."
            className="w-full rounded-lg border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          />
        </div>
      </div>

      {/* Students table */}
      <div className="overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-slate-200">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-6 py-4">Student</th>
                <th className="px-6 py-4">Admission No.</th>
                <th className="px-6 py-4">Email</th>
                <th className="px-6 py-4">Phone</th>
                <th className="px-6 py-4">Class</th>
                <th className="px-6 py-4">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td
                    colSpan="6"
                    className="px-6 py-12 text-center text-slate-500"
                  >
                    Loading students...
                  </td>
                </tr>
              ) : students.length === 0 ? (
                <tr>
                  <td
                    colSpan="6"
                    className="px-6 py-12 text-center text-slate-500"
                  >
                    No students found.
                  </td>
                </tr>
              ) : (
                students.map((student) => (
                  <tr
                    key={student._id}
                    className="transition hover:bg-slate-50"
                  >
                    <td className="whitespace-nowrap px-6 py-4 font-medium">
                      <button
                        onClick={() =>
                          window.location.assign(`/students/${student._id}`)
                        }
                        className="text-indigo-600 hover:text-indigo-800 hover:underline"
                      >
                        {student.firstName} {student.lastName}
                      </button>
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-slate-600">
                      {student.admissionNumber || "—"}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-slate-600">
                      {student.email || "—"}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-slate-600">
                      {student.phone || "—"}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-slate-600">
                      {student.className || student.class || "—"}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setEditingStudent(student)}
                          className="rounded-lg p-2 text-indigo-600 hover:bg-indigo-50"
                          title="Edit student"
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          onClick={() => handleDelete(student)}
                          disabled={deletingId === student._id}
                          className="rounded-lg p-2 text-red-600 hover:bg-red-50 disabled:opacity-50"
                          title="Delete student"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between border-t border-slate-100 px-6 py-4">
          <p className="text-sm text-slate-500">
            Page {page} of {Math.max(1, pagination.totalPages)}
          </p>

          <div className="flex gap-2">
            <button
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              disabled={page <= 1 || loading}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Previous page"
            >
              <ChevronLeft size={18} />
            </button>

            <button
              onClick={() =>
                setPage((current) =>
                  Math.min(pagination.totalPages, current + 1),
                )
              }
              disabled={page >= pagination.totalPages || loading}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Next page"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>

      {/* Add Student modal */}
      {showForm && (
        <StudentForm
          onClose={() => setShowForm(false)}
          onSuccess={fetchStudents}
        />
      )}

      {/* Edit Student modal */}
      {editingStudent && (
        <EditStudentForm
          student={editingStudent}
          onClose={() => setEditingStudent(null)}
          onSuccess={fetchStudents}
        />
      )}
    </div>
  );
}
