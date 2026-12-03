import express from "express";

import { registerAdmin, loginAdmin } from "../controllers/authController.js";

import validate from "../middleware/validate.js";

import {
  registerAdminSchema,
  loginAdminSchema,
} from "../validators/authValidator.js";

const router = express.Router();

// Admin registration
router.post("/register", validate(registerAdminSchema), registerAdmin);

// Admin login
router.post("/login", validate(loginAdminSchema), loginAdmin);

export default router;
