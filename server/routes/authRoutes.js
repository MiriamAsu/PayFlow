import express from "express";

import {
  login,
  me,
  register,
  forgotPassword,
  resetPassword,
  verifyEmail,
  resendVerificationEmail,
} from "../controllers/authController.js";

import { protect } from "../middleware/authMiddleware.js";

import {
  forgotPasswordLimiter,
  resetPasswordLimiter,
  resendVerificationLimiter,
} from "../middleware/rateLimitMiddleware.js";

const router = express.Router();

// Authentication routes
router.post("/register", register);
router.post("/login", login);

// Password recovery routes with rate limiting
router.post(
  "/forgot-password",
  forgotPasswordLimiter,
  forgotPassword
);

router.post(
  "/reset-password",
  resetPasswordLimiter,
  resetPassword
);

// Email verification route
// Email verification route
router.post("/verify-email", verifyEmail);
router.post(
  "/resend-verification",
  resendVerificationLimiter,
  resendVerificationEmail
);
// Protected route
router.get("/me", protect, me);

export default router;