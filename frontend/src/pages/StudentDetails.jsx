import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, UserRound } from "lucide-react";
import toast from "react-hot-toast";
import { getStudentById } from "../services/studentService";

export default function StudentDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStudent = async () => {
      try {
        const response = await getStudentById(id);

        const record =
          response.data?.student ?? response.data ?? response.student;

        setStudent(record);
      } catch (error) {
        toast.error(error.response?.data?.message || "Failed to load student");
      } finally {
        setLoading(false);
      }
    };

    fetchStudent();
  }, [id]);

  const fields = [
    ["First Name", student?.firstName],
    ["Last Name", student?.lastName],
    ["Admission Number", student?.admissionNumber],
    ["Email", student?.email],
    ["Phone", student?.phone],
    [
      "Date of Birth",
      student?.dateOfBirth
        ? new Date(student.dateOfBirth).toLocaleDateString()
        : "",
    ],
    ["Gender", student?.gender],
    ["Class", student?.className || student?.class],
    ["Address", student?.address],
  ];

  if (loading) {
    return (
      <div className="rounded-xl bg-white p-10 text-center text-slate-500 shadow-sm">
        Loading student details...
      </div>
    );
  }

  if (!student) {
    return (
      <div className="rounded-xl bg-white p-10 text-center shadow-sm">
        <p className="text-slate-600">Student not found.</p>
        <button
          onClick={() => navigate("/students")}
          className="mt-4 text-indigo-600 hover:underline"
        >
          Back to Students
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <button
        onClick={() => navigate("/students")}
        className="flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-indigo-600"
      >
        <ArrowLeft size={18} />
        Back to Students
      </button>

      <div className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <div className="flex items-center gap-4 border-b border-slate-100 pb-6">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-indigo-100 text-indigo-600">
            <UserRound size={32} />
          </div>

          <div>
            <h2 className="text-2xl font-bold text-slate-800">
              {student.firstName} {student.lastName}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Admission No: {student.admissionNumber}
            </p>
          </div>
        </div>

        <h3 className="mb-5 mt-6 text-lg font-semibold text-slate-800">
          Student Information
        </h3>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {fields.map(([label, value]) => (
            <div key={label}>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                {label}
              </p>
              <p className="mt-2 break-words text-sm font-medium text-slate-700">
                {value || "Not provided"}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
