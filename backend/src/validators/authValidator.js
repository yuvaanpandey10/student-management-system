import { z } from "zod";

// Admin registration validation
export const registerAdminSchema = z.strictObject({
  name: z
    .string()
    .trim()
    .min(2, "Name must contain at least 2 characters.")
    .max(80, "Name cannot exceed 80 characters."),

  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Please enter a valid email address.")
    .max(254, "Email cannot exceed 254 characters."),

  password: z
    .string()
    .min(12, "Password must contain at least 12 characters.")
    .refine(
      (value) => Buffer.byteLength(value, "utf8") <= 72,
      "Password cannot exceed 72 UTF-8 bytes.",
    ),
});

// Admin login validation
export const loginAdminSchema = z.strictObject({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Please enter a valid email address.")
    .max(254, "Email cannot exceed 254 characters."),

  password: z
    .string()
    .min(1, "Password is required.")
    .refine(
      (value) => Buffer.byteLength(value, "utf8") <= 72,
      "Invalid password.",
    ),
});
