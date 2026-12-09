import mongoose from "mongoose";

const studentSchema = new mongoose.Schema(
  {
    admissionNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
      maxlength: 30,
    },

    firstName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 50,
    },

    lastName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 50,
    },

    email: {
      type: String,
      lowercase: true,
      trim: true,
      maxlength: 254,
      default: undefined,
      sparse: true,
      unique: true,
    },

    phone: {
      type: String,
      trim: true,
      maxlength: 20,
    },

    dateOfBirth: {
      type: Date,
      validate: {
        validator: (value) => !value || value <= new Date(),
        message: "Date of birth cannot be in the future.",
      },
    },

    gender: {
      type: String,
      enum: ["male", "female", "other", "prefer_not_to_say"],
    },

    address: {
      type: String,
      trim: true,
      maxlength: 500,
    },

    guardianName: {
      type: String,
      trim: true,
      maxlength: 100,
    },

    guardianPhone: {
      type: String,
      trim: true,
      maxlength: 20,
    },

    grade: {
      type: String,
      trim: true,
      maxlength: 50,
    },

    status: {
      type: String,
      enum: ["active", "inactive", "graduated", "suspended"],
      default: "active",
    },

    // S3 file name (key) of the student's profile photo
    photoKey: {
      type: String,
      trim: true,
      maxlength: 200,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

const Student = mongoose.model("Student", studentSchema);

export default Student;
