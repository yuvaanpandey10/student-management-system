import express from "express";
import authenticate from "../middleware/auth.js";
import { getAdminProfile } from "../controllers/adminController.js";

const router = express.Router();

// Protected admin profile route
router.get("/profile", authenticate, getAdminProfile);

export default router;
