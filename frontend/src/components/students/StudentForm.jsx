import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { m } from "motion/react";
import toast from "react-hot-toast";
import StudentPhoto from "./StudentPhoto";
import {
  createStudent,
  getStudentPhotoViewUrl,
  uploadStudentPhoto,
  updateStudent,
} from "../../services/studentService";
import { dialogMotion, overlayMotion, springTransition } from "../../motion";

const emptyStudent = {
  admissionNumber: "",
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  dateOfBirth: "",
  gender: "",
  grade: "",
  address: "",
  guardianName: "",
  guardianPhone: "",
  status: "active",
};

const createFormData = (student) => {
  const formData = { ...emptyStudent };

  Object.keys(emptyStudent).forEach((field) => {
    if (student?.[field] !== undefined && student?.[field] !== null) {
      formData[field] = student[field];
    }
  });

  formData.dateOfBirth = student?.dateOfBirth
    ? new Date(student.dateOfBirth).toISOString().slice(0, 10)
    : "";
  formData.gender = student?.gender || "";
  formData.status = student?.status || "active";

  return formData;
};

const fields = [
  { name: "firstName", label: "First name", required: true, maxLength: 50 },
  { name: "lastName", label: "Last name", required: true, maxLength: 50 },
  {
    name: "admissionNumber",
    label: "Admission number",
    required: true,
    maxLength: 30,
  },
  { name: "email", label: "Email", type: "email", maxLength: 254 },
  { name: "phone", label: "Phone", type: "tel", maxLength: 20 },
  { name: "dateOfBirth", label: "Date of birth", type: "date" },
  { name: "grade", label: "Class / grade", maxLength: 50 },
  { name: "guardianName", label: "Guardian name", maxLength: 100 },
  { name: "guardianPhone", label: "Guardian phone", type: "tel", maxLength: 20 },
];

const inputClass =
  "mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10";

export default function StudentForm({
  student,
  onClose,
  onSuccess,
}) {
  const isEditing = Boolean(student);
  const [formData, setFormData] = useState(() => createFormData(student));
  const [loading, setLoading] = useState(false);
  const [photoFile, setPhotoFile] = useState(null);
  const [photoUploading, setPhotoUploading] = useState(false);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !loading) onClose();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [loading, onClose]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((previous) => ({ ...previous, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);

    try {
      const payload = Object.fromEntries(
        Object.keys(emptyStudent).map((field) => [field, formData[field]]),
      );

      if (isEditing) {
        await updateStudent(student._id, payload);
        toast.success("Student updated.");
      } else {
        const response = await createStudent(payload);
        const createdStudent = response.data?.student;

        if (photoFile) {
          setPhotoUploading(true);
          let photoSaved = false;
          try {
            if (!createdStudent?._id) {
              throw new Error("The new student ID was not returned.");
            }

            const uploadResponse = await uploadStudentPhoto(
              createdStudent._id,
              photoFile,
            );
            photoSaved = true;
            const photoKey = uploadResponse.data?.student?.photoKey;
            if (typeof photoKey !== "string" || !photoKey.trim()) {
              throw new Error("The photo was saved, but its key was missing.");
            }

            const photoResponse = await getStudentPhotoViewUrl(
              createdStudent._id,
            );
            if (!photoResponse.data?.viewUrl) {
              throw new Error("The photo preview URL was missing.");
            }
            toast.success("Student added with profile photo.");
          } catch (photoError) {
            const message =
              photoError.response?.data?.message ||
              photoError.message ||
              "Please try again.";
            toast.error(
              `Student was added, but ${
                photoSaved
                  ? "its photo preview could not be refreshed"
                  : "its photo could not be uploaded"
              }. ${message} You can check or update it from Edit student.`,
            );
          } finally {
            setPhotoUploading(false);
          }
        } else {
          toast.success("Student added.");
        }
      }

      await onSuccess();
      onClose();
    } catch (error) {
      const validationErrors = error.response?.data?.errors;
      const validationMessage = Array.isArray(validationErrors)
        ? validationErrors
            .map(({ field, message }) =>
              field ? `${field}: ${message}` : message,
            )
            .join("; ")
        : "";

      toast.error(
        validationMessage ||
          error.response?.data?.message ||
          `Unable to ${isEditing ? "update" : "add"} this student.`,
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <m.div
      {...overlayMotion}
      className="fixed inset-0 z-50 grid place-items-center bg-slate-950/45 p-3 backdrop-blur-sm sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !loading) onClose();
      }}
    >
      <m.section
        {...dialogMotion}
        role="dialog"
        aria-modal="true"
        aria-labelledby="student-form-title"
        className="max-h-[min(90vh,850px)] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white/95 px-5 py-4 backdrop-blur sm:px-7">
          <div>
            <h2
              id="student-form-title"
              className="text-lg font-semibold text-slate-900"
            >
              {isEditing ? "Edit student" : "Add a student"}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {isEditing
                ? "Update the student record and save your changes."
                : "Enter the student and guardian details below."}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            aria-label="Close student form"
            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-blue-600"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 px-5 py-6 sm:px-7">
          {isEditing && (
            <section className="flex flex-col gap-4 rounded-xl border border-slate-100 bg-slate-50 p-4 sm:flex-row sm:items-center">
              <StudentPhoto key={student._id} student={student} />
              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  Profile photo
                </h3>
                <p className="mt-1 text-sm leading-6 text-slate-500">
                  Upload a JPEG, PNG or WebP image up to 2 MB.
                </p>
              </div>
            </section>
          )}

          {!isEditing && (
            <section className="flex flex-col gap-4 rounded-xl border border-slate-100 bg-slate-50 p-4 sm:flex-row sm:items-center">
              <StudentPhoto
                student={formData}
                onFileSelected={setPhotoFile}
                disabled={loading}
                uploadInProgress={photoUploading}
              />
              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  Profile photo <span className="font-normal text-slate-500">(optional)</span>
                </h3>
                <p className="mt-1 text-sm leading-6 text-slate-500">
                  Choose a JPEG, PNG or WebP image up to 2 MB. It will upload
                  when you add the student.
                </p>
              </div>
            </section>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            {fields.map((field) => (
              <label
                key={field.name}
                htmlFor={field.name}
                className="text-sm font-medium text-slate-700"
              >
                {field.label}
                {field.required && <span className="text-rose-600"> *</span>}
                <input
                  id={field.name}
                  name={field.name}
                  type={field.type || "text"}
                  value={formData[field.name] || ""}
                  onChange={handleChange}
                  required={field.required}
                  maxLength={field.maxLength}
                  max={field.type === "date" ? new Date().toISOString().slice(0, 10) : undefined}
                  autoComplete={
                    field.name === "email"
                      ? "email"
                      : field.name === "phone"
                        ? "tel"
                        : "off"
                  }
                  className={inputClass}
                />
              </label>
            ))}

            <label
              htmlFor="gender"
              className="text-sm font-medium text-slate-700"
            >
              Gender
              <select
                id="gender"
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                className={inputClass}
              >
                <option value="">Not specified</option>
                <option value="female">Female</option>
                <option value="male">Male</option>
                <option value="other">Other</option>
                <option value="prefer_not_to_say">Prefer not to say</option>
              </select>
            </label>

            <label
              htmlFor="status"
              className="text-sm font-medium text-slate-700"
            >
              Student status
              <select
                id="status"
                name="status"
                value={formData.status}
                onChange={handleChange}
                className={inputClass}
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="graduated">Graduated</option>
                <option value="suspended">Suspended</option>
              </select>
            </label>
          </div>

          <label
            htmlFor="address"
            className="block text-sm font-medium text-slate-700"
          >
            Address
            <textarea
              id="address"
              name="address"
              value={formData.address || ""}
              onChange={handleChange}
              rows={3}
              maxLength={500}
              className={`${inputClass} resize-y`}
            />
          </label>

          <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
            >
              Cancel
            </button>
            <m.button
              type="submit"
              disabled={loading}
              whileHover={loading ? undefined : { y: -1 }}
              whileTap={loading ? undefined : { scale: 0.98 }}
              transition={springTransition}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading && (
                <span
                  className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
                  aria-hidden="true"
                />
              )}
              {loading
                ? isEditing
                  ? "Saving changes…"
                  : "Adding student…"
                : isEditing
                  ? "Save changes"
                  : "Add student"}
            </m.button>
          </div>
        </form>
      </m.section>
    </m.div>
  );
}
