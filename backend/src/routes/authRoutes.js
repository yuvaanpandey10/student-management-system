import express from "express";
import rateLimit from "express-rate-limit";

import { registerAdmin, loginAdmin } from "../controllers/authController.js";

import validate from "../middleware/validate.js";

import {
  registerAdminSchema,
  loginAdminSchema,
} from "../validators/authValidator.js";

const router = express.Router();

const createAuthRateLimit = () =>
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      message: "Too many authentication attempts. Please try again later.",
    },
  });

// Admin registration
router.post(
  "/register",
  createAuthRateLimit(),
  validate(registerAdminSchema),
  registerAdmin,
);

// Admin login
router.post("/login", createAuthRateLimit(), validate(loginAdminSchema), loginAdmin);

export default router;
