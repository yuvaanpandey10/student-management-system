import { useEffect, useState } from "react";
import { m } from "motion/react";
import { Link } from "react-router-dom";
import {
  Users,
  UserPlus,
  ArrowRight,
  GraduationCap,
  RefreshCw,
} from "lucide-react";
import toast from "react-hot-toast";
import { getStudents } from "../services/studentService";
import { springTransition } from "../motion";

export default function Dashboard() {
  const [students, setStudents] = useState([]);
  const [totalStudents, setTotalStudents] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let active = true;

    getStudents({ page: 1, limit: 5 })
      .then((response) => {
        if (!active) return;
        setStudents(response.data.students);
        setTotalStudents(response.data.pagination.totalStudents);
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err.response?.data?.message || "Unable to load dashboard information.",
        );
        toast.error("Failed to load dashboard data");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [refreshKey]);

  const refreshDashboard = () => {
    setLoading(true);
    setError("");
    setRefreshKey((current) => current + 1);
  };

  const formatDate = (date) => {
    if (!date) return "—";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "—";

    return parsedDate.toLocaleDateString();
  };

  const stats = [
    {
      title: "Total Students",
      value: totalStudents,
      description: "Students registered in the system",
      icon: Users,
      color: "bg-blue-100 text-blue-600",
    },
    {
      title: "Recent students",
      value: students.length,
      description: "Latest records shown in this summary",
      icon: UserPlus,
      color: "bg-emerald-100 text-emerald-600",
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">At a glance</h1>
          <p className="mt-1 text-sm text-slate-500">
            A live view of student registrations and recent activity.
          </p>
        </div>

        <button
          onClick={refreshDashboard}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
          <button
            onClick={refreshDashboard}
            className="ml-2 font-semibold underline"
          >
            Try again
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <m.div
              key={stat.title}
              whileHover={{ y: -3 }}
              transition={springTransition}
              className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    {stat.title}
                  </p>

                  <p className="mt-2 text-3xl font-bold text-slate-800">
                    {loading ? "…" : error ? "—" : stat.value}
                  </p>
                </div>

                <div className={`rounded-xl p-3 ${stat.color}`}>
                  <Icon size={24} />
                </div>
              </div>

              <p className="mt-4 text-sm text-slate-500">{stat.description}</p>
            </m.div>
          );
        })}
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-200 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-800">
              Recent Students
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              The latest student registrations.
            </p>
          </div>

          <Link
            to="/students"
            className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-700"
          >
            View all students
            <ArrowRight size={16} />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[650px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-6 py-4 font-semibold">Student Name</th>
                <th className="px-6 py-4 font-semibold">Admission Number</th>
                <th className="px-6 py-4 font-semibold">Email</th>
                <th className="px-6 py-4 font-semibold">Registration Date</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td
                    colSpan="4"
                    className="px-6 py-10 text-center text-slate-500"
                  >
                    Loading students...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td
                    colSpan="4"
                    className="px-6 py-10 text-center text-sm text-slate-500"
                  >
                    Recent student data is unavailable. Use Refresh to try
                    again.
                  </td>
                </tr>
              ) : students.length === 0 ? (
                <tr>
                  <td
                    colSpan="4"
                    className="px-6 py-10 text-center text-slate-500"
                  >
                    <GraduationCap
                      size={32}
                      className="mx-auto mb-2 text-slate-300"
                    />
                    No students registered yet.
                    <div className="mt-3">
                      <Link
                        to="/students"
                        className="font-semibold text-blue-600 hover:underline"
                      >
                        Add your first student
                      </Link>
                    </div>
                  </td>
                </tr>
              ) : (
                students.map((student) => (
                  <tr
                    key={student._id}
                    className="transition hover:bg-slate-50"
                  >
                    <td className="whitespace-nowrap px-6 py-4 font-medium text-slate-800">
                      <Link
                        to={`/students/${student._id}`}
                        className="hover:text-blue-600"
                      >
                        {student.firstName} {student.lastName}
                      </Link>
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-slate-600">
                      {student.admissionNumber || "—"}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-slate-600">
                      {student.email || "—"}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-slate-600">
                      {formatDate(student.createdAt)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
