import mongoose from "mongoose";
import Student from "../models/Student.js";
import { createUploadUrl, createViewUrl } from "../utils/s3.js";

// Create a student
export const createStudent = async (req, res, next) => {
  try {
    const student = await Student.create(req.body);

    return res.status(201).json({
      success: true,
      message: "Student created successfully.",
      data: { student },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Admission number or email already exists.",
      });
    }

    next(error);
  }
};

// Get all students

export const getStudents = async (req, res, next) => {
  try {
    const rawPage = req.query.page ?? "1";
    const rawLimit = req.query.limit ?? "10";
    const rawSearch = req.query.search ?? "";

    if (
      typeof rawPage !== "string" ||
      typeof rawLimit !== "string" ||
      typeof rawSearch !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid query parameters.",
      });
    }

    const page = Number(rawPage);
    const limit = Number(rawLimit);
    const search = rawSearch.trim();

    // Validate pagination parameters
    if (
      !Number.isInteger(page) ||
      !Number.isInteger(limit) ||
      !Number.isSafeInteger(page) ||
      page < 1 ||
      limit < 1 ||
      limit > 100 ||
      !Number.isSafeInteger((page - 1) * limit)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid pagination parameters.",
      });
    }

    if (search.length > 100) {
      return res.status(400).json({
        success: false,
        message: "Search query cannot exceed 100 characters.",
      });
    }

    // Escape special regex characters
    const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    // Build search filter
    const filter = search
      ? {
          $or: [
            { firstName: { $regex: escapedSearch, $options: "i" } },
            { lastName: { $regex: escapedSearch, $options: "i" } },
            { email: { $regex: escapedSearch, $options: "i" } },
            {
              admissionNumber: {
                $regex: escapedSearch,
                $options: "i",
              },
            },
          ],
        }
      : {};

    const skip = (page - 1) * limit;

    // Fetch students and total count
    const [students, totalStudents] = await Promise.all([
      Student.find(filter)
        .sort({ createdAt: -1, _id: -1 })
        .skip(skip)
        .limit(limit),

      Student.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        students,
        pagination: {
          totalStudents,
          currentPage: page,
          totalPages: Math.ceil(totalStudents / limit),
          pageSize: limit,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// Get a single student
export const getStudentById = async (req, res, next) => {
  try {
    if (!mongoose.isObjectIdOrHexString(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid student ID.",
      });
    }

    const student = await Student.findById(req.params.id);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: { student },
    });
  } catch (error) {
    next(error);
  }
};

// Update a student
export const updateStudent = async (req, res, next) => {
  try {
    if (!mongoose.isObjectIdOrHexString(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid student ID.",
      });
    }

    const student = await Student.findById(req.params.id);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found.",
      });
    }

    Object.assign(student, req.body);

    await student.save();

    return res.status(200).json({
      success: true,
      message: "Student updated successfully.",
      data: { student },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Admission number or email already exists.",
      });
    }

    next(error);
  }
};

// Delete a student
export const deleteStudent = async (req, res, next) => {
  try {
    if (!mongoose.isObjectIdOrHexString(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid student ID.",
      });
    }

    const student = await Student.findByIdAndDelete(req.params.id);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Student deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
};

// ---------- Student photo (S3) ----------

const ALLOWED_PHOTO_TYPES = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

// Step 1: get a temporary link to upload a photo
export const getPhotoUploadUrl = async (req, res, next) => {
  try {
    if (!mongoose.isObjectIdOrHexString(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid student ID.",
      });
    }

    const contentType = req.body?.contentType;
    const extension = ALLOWED_PHOTO_TYPES[contentType];

    if (!extension) {
      return res.status(400).json({
        success: false,
        message: "Only JPEG, PNG or WebP images are allowed.",
      });
    }

    const student = await Student.findById(req.params.id).select("_id");

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found.",
      });
    }

    // The server chooses the file name, never the browser.
    const key = `students/${student._id}/photo-${Date.now()}.${extension}`;
    const uploadUrl = await createUploadUrl(key, contentType);

    return res.status(200).json({
      success: true,
      data: { uploadUrl, key },
    });
  } catch (error) {
    next(error);
  }
};

// Step 2: after the browser finished uploading, save the file name
export const savePhotoKey = async (req, res, next) => {
  try {
    if (!mongoose.isObjectIdOrHexString(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid student ID.",
      });
    }

    const key = req.body?.key;

    // The key must belong to this student's own folder.
    if (
      typeof key !== "string" ||
      !key.startsWith(`students/${req.params.id}/`) ||
      key.includes("..")
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid photo key.",
      });
    }

    const student = await Student.findByIdAndUpdate(
      req.params.id,
      { photoKey: key },
      { new: true },
    );

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Photo saved successfully.",
      data: { student },
    });
  } catch (error) {
    next(error);
  }
};

// Step 3: get a temporary link to show the photo
export const getPhotoViewUrl = async (req, res, next) => {
  try {
    if (!mongoose.isObjectIdOrHexString(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid student ID.",
      });
    }

    const student = await Student.findById(req.params.id).select("photoKey");

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found.",
      });
    }

    if (!student.photoKey) {
      return res.status(404).json({
        success: false,
        message: "This student has no photo.",
      });
    }

    const viewUrl = await createViewUrl(student.photoKey);

    return res.status(200).json({
      success: true,
      data: { viewUrl },
    });
  } catch (error) {
    next(error);
  }
};
