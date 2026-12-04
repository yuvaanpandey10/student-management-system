import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { AnimatePresence, m } from "motion/react";
import {
  ArrowLeft,
  CalendarDays,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Trash2,
  UserRound,
} from "lucide-react";
import toast from "react-hot-toast";
import EditStudentForm from "../components/students/EditStudentForm";
import StudentPhoto from "../components/students/StudentPhoto";
import { deleteStudent, getStudentById } from "../services/studentService";
import { dialogMotion, overlayMotion } from "../motion";

const formatDate = (value) => {
  if (!value) return "Not provided";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Not provided"
    : new Intl.DateTimeFormat(undefined, {
        year: "numeric",
        month: "long",
        day: "numeric",
      }).format(date);
};

const displayGender = (gender) => {
  if (!gender) return "Not provided";
  if (gender === "prefer_not_to_say") return "Prefer not to say";
  return gender.charAt(0).toUpperCase() + gender.slice(1);
};

export default function StudentDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let active = true;

    getStudentById(id)
      .then((response) => {
        if (!active) return;
        setStudent(response.data.student);
        setError("");
      })
      .catch((requestError) => {
        if (!active) return;
        setStudent(null);
        setError(
          requestError.response?.data?.message ||
            "Unable to load this student record.",
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id, refreshKey]);

  const retryStudent = () => {
    setLoading(true);
    setError("");
    setRefreshKey((current) => current + 1);
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteStudent(id);
      toast.success("Student deleted.");
      navigate("/students", { replace: true });
    } catch (requestError) {
      toast.error(
        requestError.response?.data?.message || "Unable to delete student.",
      );
      setConfirmDelete(false);
    } finally {
      setDeleting(false);
    }
  };

  const details = student
    ? [
        { label: "Admission number", value: student.admissionNumber },
        { label: "Email address", value: student.email, icon: Mail },
        { label: "Phone number", value: student.phone, icon: Phone },
        { label: "Date of birth", value: formatDate(student.dateOfBirth), icon: CalendarDays },
        { label: "Gender", value: displayGender(student.gender) },
        { label: "Class / grade", value: student.grade },
        { label: "Guardian name", value: student.guardianName },
        { label: "Guardian phone", value: student.guardianPhone },
        { label: "Registered on", value: formatDate(student.createdAt), icon: CalendarDays },
        { label: "Address", value: student.address, icon: MapPin, wide: true },
      ]
    : [];

  return (
    <div className="space-y-6">
      <button
        type="button"
        onClick={() => navigate("/students")}
        className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-blue-700"
      >
        <ArrowLeft size={17} />
        Back to students
      </button>

      {loading ? (
        <div className="grid min-h-64 place-items-center rounded-2xl border border-slate-200 bg-white">
          <div className="text-center">
            <span
              className="mx-auto block h-8 w-8 animate-spin rounded-full border-[3px] border-blue-100 border-t-blue-600"
              role="status"
              aria-label="Loading student details"
            />
            <p className="mt-3 text-sm text-slate-500">Loading student record…</p>
          </div>
        </div>
      ) : error || !student ? (
        <section
          role="alert"
          className="rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center shadow-sm"
        >
          <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-slate-100 text-slate-500">
            <UserRound size={24} />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-slate-900">
            {error === "Student not found." || !error
              ? "Student not found"
              : "Could not load student"}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
            {error || "This record may have been removed or the link is invalid."}
          </p>
          {error && error !== "Student not found." && (
            <button
              type="button"
              onClick={retryStudent}
              className="mt-4 text-sm font-semibold text-blue-700 hover:text-blue-800"
            >
              Try again
            </button>
          )}
        </section>
      ) : (
        <>
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="bg-gradient-to-r from-blue-700 to-indigo-700 px-5 py-7 text-white sm:px-8 sm:py-9">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-4">
                  <StudentPhoto
                    key={student._id}
                    student={student}
                    variant="hero"
                  />
                  <div>
                    <p className="text-sm font-medium text-blue-100">
                      Student profile
                    </p>
                    <h1 className="mt-1 text-2xl font-bold tracking-tight">
                      {student.firstName} {student.lastName}
                    </h1>
                    <p className="mt-1 text-sm text-blue-100">
                      {student.admissionNumber}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setEditing(true)}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-3.5 py-2.5 text-sm font-semibold text-blue-800 transition hover:bg-blue-50"
                  >
                    <Pencil size={16} />
                    Edit student
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(true)}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/10 px-3.5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20"
                  >
                    <Trash2 size={16} />
                    Delete
                  </button>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-8">
              <h2 className="text-sm font-semibold text-slate-900">
                Student information
              </h2>
              <span
                className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${
                  student.status === "active"
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                {student.status || "active"}
              </span>
            </div>

            <dl className="grid gap-x-8 gap-y-6 p-5 sm:grid-cols-2 sm:p-8 lg:grid-cols-3">
              {details.map(({ label, value, icon: Icon, wide }) => (
                <div key={label} className={wide ? "sm:col-span-2 lg:col-span-3" : ""}>
                  <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
                    {Icon && <Icon size={14} aria-hidden="true" />}
                    {label}
                  </dt>
                  <dd className="mt-2 whitespace-pre-line break-words text-sm font-medium text-slate-800">
                    {value || "Not provided"}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        </>
      )}

      <AnimatePresence initial={false}>
        {editing && student && (
          <EditStudentForm
            key="student-edit"
            student={student}
            onClose={() => setEditing(false)}
            onSuccess={retryStudent}
          />
        )}

        {confirmDelete && student && (
          <m.div
            key="student-delete"
            {...overlayMotion}
            className="fixed inset-0 z-[60] grid place-items-center bg-slate-950/45 p-4 backdrop-blur-sm"
          >
          <m.section
            {...dialogMotion}
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="student-delete-title"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="grid h-11 w-11 place-items-center rounded-xl bg-rose-50 text-rose-700">
              <Trash2 size={20} />
            </div>
            <h2
              id="student-delete-title"
              className="mt-4 text-lg font-semibold text-slate-900"
            >
              Delete student?
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Permanently remove {student.firstName} {student.lastName}? This
              action cannot be undone.
            </p>
            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                disabled={deleting}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
              >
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
