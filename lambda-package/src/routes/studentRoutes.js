import express from "express";

import authenticate from "../middleware/auth.js";
import validate from "../middleware/validate.js";

import {
  createStudent,
  getStudents,
  getStudentById,
  updateStudent,
  deleteStudent,
  getPhotoUploadUrl,
  savePhotoKey,
  getPhotoViewUrl,
} from "../controllers/studentController.js";

import {
  createStudentSchema,
  updateStudentSchema,
} from "../validators/studentValidator.js";

const router = express.Router();

// All student routes require admin authentication.
router.use(authenticate);

// Create a student
router.post("/", validate(createStudentSchema), createStudent);

// Get all students
router.get("/", getStudents);

// ---------- Student photo (S3) ----------

// Get a temporary link to upload a photo
router.post("/:id/photo/upload-url", getPhotoUploadUrl);

// Save the photo file name after the upload finished
router.patch("/:id/photo", savePhotoKey);

// Get a temporary link to view the photo
router.get("/:id/photo/view-url", getPhotoViewUrl);

// Get a single student
router.get("/:id", getStudentById);

// Update a student
router.patch("/:id", validate(updateStudentSchema), updateStudent);

// Delete a student
router.delete("/:id", deleteStudent);

export default router;
