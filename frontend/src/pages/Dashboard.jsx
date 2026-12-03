import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Users, UserPlus, ArrowRight, GraduationCap } from "lucide-react";
import toast from "react-hot-toast";
import { getStudents } from "../services/studentService";

export default function Dashboard() {
  const [students, setStudents] = useState([]);
  const [totalStudents, setTotalStudents] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const response = await getStudents({
          page: 1,
          limit: 5,
        });

        const records =
          response.data?.students ??
          response.data?.data ??
          response.data ??
          response.students ??
          [];

        const meta = response.pagination ?? response.data?.pagination ?? {};

        setStudents(Array.isArray(records) ? records : []);
        setTotalStudents(meta.total ?? meta.totalStudents ?? records.length);
      } catch (error) {
        toast.error(
          error.response?.data?.message || "Failed to load dashboard data",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  return (
    <div className="space-y-8">
      {/* Welcome */}
      <div>
        <h2 className="text-2xl font-bold text-slate-800">
          Dashboard Overview
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Welcome to your Student Management System.
        </p>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Total Students
              </p>

              <h3 className="mt-3 text-3xl font-bold text-slate-800">
                {loading ? "..." : totalStudents}
              </h3>
            </div>

            <div className="rounded-xl bg-indigo-100 p-4 text-indigo-600">
              <Users size={26} />
            </div>
          </div>

          <p className="mt-4 text-sm text-slate-500">
            Registered students in the system
          </p>
        </div>

        <div className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Recent Registrations
              </p>

              <h3 className="mt-3 text-3xl font-bold text-slate-800">
                {loading ? "..." : students.length}
              </h3>
            </div>

            <div className="rounded-xl bg-emerald-100 p-4 text-emerald-600">
              <UserPlus size={26} />
            </div>
          </div>

          <p className="mt-4 text-sm text-slate-500">
            Students displayed in the recent list
          </p>
        </div>

        <div className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Student Management
              </p>

              <h3 className="mt-3 text-xl font-bold text-slate-800">
                Manage Records
              </h3>
            </div>

            <div className="rounded-xl bg-amber-100 p-4 text-amber-600">
              <GraduationCap size={26} />
            </div>
          </div>

          <Link
            to="/students"
            className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-indigo-600 hover:text-indigo-800"
          >
            Open Students <ArrowRight size={16} />
          </Link>
        </div>
      </div>

      {/* Recent Students */}
      <div className="overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-slate-200">
        <div className="flex items-center justify-between border-b border-slate-100 p-6">
          <div>
            <h3 className="text-lg font-bold text-slate-800">
              Recent Students
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Recently registered students
            </p>
          </div>

          <Link
            to="/students"
            className="text-sm font-medium text-indigo-600 hover:underline"
          >
            View All
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-6 py-4">Student Name</th>
                <th className="px-6 py-4">Admission Number</th>
                <th className="px-6 py-4">Email</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td
                    colSpan="3"
                    className="px-6 py-10 text-center text-slate-500"
                  >
                    Loading students...
                  </td>
                </tr>
              ) : students.length === 0 ? (
                <tr>
                  <td
                    colSpan="3"
                    className="px-6 py-10 text-center text-slate-500"
                  >
                    No students registered yet.
                  </td>
                </tr>
              ) : (
                students.map((student) => (
                  <tr key={student._id} className="hover:bg-slate-50">
                    <td className="whitespace-nowrap px-6 py-4 font-medium text-slate-800">
                      {student.firstName} {student.lastName}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-slate-600">
                      {student.admissionNumber || "—"}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-slate-600">
                      {student.email || "—"}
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
