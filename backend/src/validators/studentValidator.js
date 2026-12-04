import { z } from "zod";

const optionalEmail = z.preprocess(
  (value) => (value === "" ? undefined : value),
  z
    .string()
    .trim()
    .toLowerCase()
    .email("Invalid email address.")
    .max(254)
    .optional(),
);

const optionalDate = z.preprocess(
  (value) => (value === "" || value === null ? undefined : value),
  z.coerce
    .date()
    .refine((value) => value <= new Date(), "Date of birth cannot be in the future.")
    .optional(),
);

const optionalGender = z.preprocess(
  (value) => (value === "" ? undefined : value),
  z.enum(["male", "female", "other", "prefer_not_to_say"]).optional(),
);

export const createStudentSchema = z.strictObject({
  admissionNumber: z
    .string()
    .trim()
    .min(1, "Admission number is required.")
    .max(30)
    .transform((value) => value.toUpperCase()),

  firstName: z.string().trim().min(1, "First name is required.").max(50),

  lastName: z.string().trim().min(1, "Last name is required.").max(50),

  email: optionalEmail,

  phone: z.string().trim().max(20).optional(),

  dateOfBirth: optionalDate,

  gender: optionalGender,

  address: z.string().trim().max(500).optional(),

  guardianName: z.string().trim().max(100).optional(),

  guardianPhone: z.string().trim().max(20).optional(),

  grade: z.string().trim().max(50).optional(),

  status: z.enum(["active", "inactive", "graduated", "suspended"]).optional(),
});

export const updateStudentSchema = createStudentSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided for update.",
  });
