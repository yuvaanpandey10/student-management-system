import { useEffect, useRef, useState } from "react";
import { Upload } from "lucide-react";
import toast from "react-hot-toast";
import {
  getStudentPhotoViewUrl,
  uploadStudentPhoto,
} from "../../services/studentService";

const acceptedImageTypes = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);
const maxPhotoSize = 2 * 1024 * 1024;

export default function StudentPhoto({
  student,
  variant = "default",
  size = "profile",
  displayOnly = false,
  onFileSelected,
  disabled = false,
  uploadInProgress = false,
}) {
  const studentId = student?._id;
  const photoKey =
    typeof student?.photoKey === "string" ? student.photoKey.trim() : "";
  const isHero = variant === "hero";
  const isSmall = size === "small";
  const fileInputRef = useRef(null);
  const mountedRef = useRef(false);
  const previewUrlRef = useRef(null);
  const viewRequestRef = useRef(0);
  const [photoUrl, setPhotoUrl] = useState("");
  const photoSource = `${studentId || ""}:${photoKey}`;
  const [photoUrlSource, setPhotoUrlSource] = useState("");
  const [previewUrl, setPreviewUrl] = useState("");
  const [failedUrl, setFailedUrl] = useState("");
  const [photoError, setPhotoError] = useState("");
  const [photoErrorSource, setPhotoErrorSource] = useState("");
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
        previewUrlRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!studentId || !photoKey) return undefined;

    let active = true;
    const requestId = ++viewRequestRef.current;

    getStudentPhotoViewUrl(studentId)
      .then((response) => {
        if (!active || requestId !== viewRequestRef.current) return;

        const viewUrl = response.data?.viewUrl;
        if (!viewUrl) {
          throw new Error("The photo preview URL was missing.");
        }

        setPhotoUrl(viewUrl);
        setPhotoUrlSource(photoSource);
        setPhotoErrorSource("");
      })
      .catch((error) => {
        if (!active || requestId !== viewRequestRef.current) return;

        setPhotoUrl("");
        setPhotoUrlSource("");
        if (error.response?.status === 404) {
          setPhotoErrorSource(photoSource);
          setPhotoError("");
          return;
        }

        setPhotoErrorSource(photoSource);
        setPhotoError(
          error.response?.data?.message ||
            error.message ||
            "Unable to load this student's photo.",
        );
      });

    return () => {
      active = false;
      if (viewRequestRef.current === requestId) {
        viewRequestRef.current += 1;
      }
    };
  }, [studentId, photoKey, photoSource]);

  const clearPreview = () => {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }

    if (mountedRef.current) setPreviewUrl("");
  };

  const handleFileChange = async (event) => {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file) return;

    let validationError = "";
    if (!acceptedImageTypes.has(file.type)) {
      validationError = "Choose a JPEG, PNG or WebP image.";
    } else if (file.size > maxPhotoSize) {
      validationError = "The photo must be 2 MB or smaller.";
    }

    if (validationError) {
      setPhotoError(validationError);
      toast.error(validationError);
      return;
    }

    clearPreview();
    const localUrl = URL.createObjectURL(file);
    previewUrlRef.current = localUrl;
    setPreviewUrl(localUrl);
    setPhotoError("");

    if (!studentId && onFileSelected) {
      onFileSelected(file);
      return;
    }

    setUploading(true);

    try {
      const uploadResponse = await uploadStudentPhoto(studentId, file);
      const savedPhotoKey = uploadResponse.data?.student?.photoKey;
      if (typeof savedPhotoKey !== "string" || !savedPhotoKey.trim()) {
        throw new Error("The photo was saved, but its key was missing.");
      }

      viewRequestRef.current += 1;
      setPhotoUrl("");
      setPhotoUrlSource("");
      const viewResponse = await getStudentPhotoViewUrl(studentId);
      const viewUrl = viewResponse.data?.viewUrl;
      if (!viewUrl) {
        throw new Error("The photo was saved, but its preview could not load.");
      }

      if (mountedRef.current) {
        setPhotoUrl(viewUrl);
        setPhotoUrlSource(`${studentId}:${savedPhotoKey}`);
        setFailedUrl("");
        setPhotoErrorSource("");
        setPhotoError("");
        toast.success("Student photo updated.");
      }
    } catch (error) {
      if (mountedRef.current) {
        const message =
          error.response?.data?.message ||
          error.message ||
          "Unable to upload this student's photo.";
        setPhotoErrorSource(photoSource);
        setPhotoError(message);
        toast.error(message);
      }
    } finally {
      clearPreview();
      if (mountedRef.current) setUploading(false);
    }
  };

  const sourcePhotoUrl = photoUrlSource === photoSource ? photoUrl : "";
  const displayedUrl = previewUrl || sourcePhotoUrl;
  const sourcePhotoError =
    photoErrorSource === photoSource ? photoError : "";
  const showImage = displayedUrl && failedUrl !== displayedUrl;
  const initials = [student?.firstName, student?.lastName]
    .map((name) => name?.trim()?.[0] || "")
    .join("")
    .toUpperCase() || "?";

  return (
    <div
      className="flex w-fit flex-col items-center gap-3"
      aria-hidden={displayOnly || undefined}
    >
      <div
        className={`grid ${
          isSmall ? "h-9 w-9 ring-0 shadow-none" : "h-28 w-28 ring-4 shadow-md"
        } shrink-0 place-items-center overflow-hidden rounded-full ${
          isHero
            ? "bg-white/15 text-white ring-white/30"
            : "bg-blue-50 text-blue-700 ring-white"
        }`}
        aria-busy={uploading}
      >
        {showImage ? (
          <img
            src={displayedUrl}
            alt={`${student?.firstName || "Student"} ${student?.lastName || ""} profile`}
            className="h-full w-full object-cover"
            onError={() => setFailedUrl(displayedUrl)}
          />
        ) : (
          <span
            aria-label={`${student?.firstName || "Student"} ${student?.lastName || ""} initials`}
            className={`${isSmall ? "text-xs" : "text-2xl"} font-bold tracking-wide`}
          >
            {initials}
          </span>
        )}
      </div>

      {!displayOnly && (
        <>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            aria-label="Choose a student profile photo"
            onChange={handleFileChange}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={
              uploading ||
              uploadInProgress ||
              disabled ||
              (!studentId && !onFileSelected)
            }
            className={`inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${
              isHero
                ? "border border-white/30 bg-white/10 text-white hover:bg-white/20"
                : "border border-slate-200 bg-white text-slate-700 hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
            }`}
          >
            {uploading || uploadInProgress ? (
              <span
                className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current/30 border-t-current"
                aria-hidden="true"
              />
            ) : (
              <Upload size={14} aria-hidden="true" />
            )}
            {uploading || uploadInProgress
              ? "Uploading..."
              : sourcePhotoUrl || previewUrl
                ? "Change photo"
                : "Upload photo"}
          </button>
        </>
      )}

      {sourcePhotoError && !displayOnly && (
        <p
          role="status"
          aria-live="polite"
          className={`max-w-48 text-center text-xs ${
            isHero ? "text-rose-100" : "text-rose-600"
          }`}
        >
          {sourcePhotoError}
        </p>
      )}
    </div>
  );
}
