import crypto from "crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import { User } from "../models/user.models.js";
import PasswordReset from "../models/passwordReset.models.js";
import sendEmail from "../utils/sendEmail.js";

const GENERIC_FORGOT_MESSAGE =
  "If an account exists with this email, a verification code has been sent";

export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email is required",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const user = await User.findOne({
      email: normalizedEmail,
    });

    if (!user) {
      return res.status(200).json({
        success: true,
        message: GENERIC_FORGOT_MESSAGE,
      });
    }

    const code = crypto.randomInt(100000, 1000000).toString();

    const hashedCode = await bcrypt.hash(code, 10);

    await PasswordReset.deleteMany({
      email: normalizedEmail,
    });

    await PasswordReset.create({
      email: normalizedEmail,
      code: hashedCode,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000),
    });

    await sendEmail({
      to: normalizedEmail,
      subject: "Password Reset Code",
      html: `
        <div style="font-family: Arial, sans-serif;">
          <h2>Password Reset</h2>
          <p>Your verification code is:</p>
          <h1 style="letter-spacing: 8px;">${code}</h1>
          <p>This code expires in 10 minutes.</p>
        </div>
      `,
    });

    return res.status(200).json({
      success: true,
      message: GENERIC_FORGOT_MESSAGE,
    });
  } catch (error) {
    console.error("Forgot password error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to send verification code",
    });
  }
};

export const verifyResetCode = async (req, res) => {
  try {
    const { email, code } = req.body;

    if (!email || !code) {
      return res.status(400).json({
        success: false,
        message: "Email and code are required",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const resetRequest = await PasswordReset.findOne({
      email: normalizedEmail,
      used: false,
      expiresAt: { $gt: new Date() },
    });

    if (!resetRequest) {
      return res.status(400).json({
        success: false,
        message: "Code is invalid or expired",
      });
    }

    const isCodeValid = await bcrypt.compare(
      code.toString(),
      resetRequest.code
    );

    if (!isCodeValid) {
      return res.status(400).json({
        success: false,
        message: "Incorrect verification code",
      });
    }

    const resetToken = jwt.sign(
      {
        email: normalizedEmail,
        purpose: "password-reset",
        resetRequestId: resetRequest._id.toString(),
      },
      process.env.JWT_SECRET,
      { expiresIn: "10m" }
    );

    return res.status(200).json({
      success: true,
      message: "Code verified successfully",
      resetToken,
    });
  } catch (error) {
    console.error("Verify code error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to verify code",
    });
  }
};

export const resetPassword = async (req, res) => {
  try {
    const { resetToken, newPassword, confirmPassword } = req.body;

    if (!resetToken || !newPassword || !confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Passwords do not match",
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters",
      });
    }

    const decoded = jwt.verify(
      resetToken,
      process.env.JWT_SECRET
    );

    if (decoded.purpose !== "password-reset") {
      return res.status(401).json({
        success: false,
        message: "Invalid reset token",
      });
    }

    const resetRequest = await PasswordReset.findOne({
      _id: decoded.resetRequestId,
      email: decoded.email,
      used: false,
      expiresAt: { $gt: new Date() },
    });

    if (!resetRequest) {
      return res.status(400).json({
        success: false,
        message: "Reset request is invalid or expired",
      });
    }

    const user = await User.findOne({
      email: decoded.email,
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    user.password = newPassword;
    await user.save();

    resetRequest.used = true;
    await resetRequest.save();

    return res.status(200).json({
      success: true,
      message: "Password reset successfully",
    });
  } catch (error) {
    console.error("Reset password error:", error);

    return res.status(400).json({
      success: false,
      message: "Invalid or expired reset token",
    });
  }
};