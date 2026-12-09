import Admin from "../models/Admin.js";
import jwt from "jsonwebtoken";
import { recordLoginEvent } from "../utils/loginHistory.js";
import { sendLoginAlert } from "../utils/loginAlert.js";

const generateToken = (adminId) => {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not configured.");
  }

  return jwt.sign({ sub: adminId.toString() }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "15m",
  });
};

// Admin registration
export const registerAdmin = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    // Disable public admin registration unless explicitly enabled.
    if (process.env.ADMIN_REGISTRATION_ENABLED !== "true") {
      return res.status(403).json({
        success: false,
        message: "Admin registration is currently disabled.",
      });
    }

    const existingAdmin = await Admin.findOne({ email });

    if (existingAdmin) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    const admin = await Admin.create({
      name,
      email,
      password,
    });

    const token = generateToken(admin._id);

    return res.status(201).json({
      success: true,
      message: "Admin registered successfully.",
      data: {
        admin: {
          id: admin._id,
          name: admin.name,
          email: admin.email,
        },
        token,
      },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    next(error);
  }
};

// Admin login
export const loginAdmin = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const userAgent = req.get("user-agent");

    const admin = await Admin.findOne({ email }).select("+password");

    if (!admin || !(await admin.comparePassword(password))) {
      await recordLoginEvent({ email, result: "FAILURE", userAgent });

      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const token = generateToken(admin._id);

    await Promise.all([
      recordLoginEvent({ email: admin.email, result: "SUCCESS", userAgent }),
      sendLoginAlert({ userAgent }),
    ]);

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      data: {
        admin: {
          id: admin._id,
          name: admin.name,
          email: admin.email,
        },
        token,
      },
    });
  } catch (error) {
    next(error);
  }
};
