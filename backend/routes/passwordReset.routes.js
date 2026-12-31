import express from "express";
import rateLimit from "express-rate-limit";
import {
  forgotPassword,
  verifyResetCode,
  resetPassword,
} from "../controllers/passwordReset.controller.js";

const router = express.Router();

const forgotPasswordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, 
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message: "Too many reset requests. Please try again after 15 minutes.",
  },
});

const verifyCodeLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, 
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message: "Too many verification attempts. Please try again after 15 minutes.",
  },
});

router.post("/forgot-password", forgotPasswordLimiter, forgotPassword);
router.post("/verify-code", verifyCodeLimiter, verifyResetCode);
router.post("/reset-password", resetPassword);

export default router;