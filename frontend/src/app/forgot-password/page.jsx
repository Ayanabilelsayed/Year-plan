
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import api from "@/lib/axios";
import GradientWaves from "@/components/GradientWaves";
import Header from "@/components/Header";

export default function ForgotPasswordPage() {
  const router = useRouter();

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleSendCode = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await api.post("/api/password/forgot-password", {
        email,
      });

      toast.success(response.data.message);
      setStep(2);
    } catch (error) {
      toast.error(error.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyCode = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await api.post("/api/password/verify-code", {
        email,
        code,
      });

      setResetToken(response.data.resetToken);
      toast.success("Code verified successfully");
      setStep(3);
    } catch (error) {
      toast.error(error.response?.data?.message || "Invalid verification code");
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();

    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    setLoading(true);

    try {
      const response = await api.post("/api/password/reset-password", {
        resetToken,
        newPassword,
        confirmPassword,
      });

      toast.success(response.data.message);
      setTimeout(() => router.push("/login"), 1500);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to reset password");
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    backgroundColor: "var(--surface)",
    color: "var(--ink)",
    borderColor: "var(--line)",
  };

  const buttonStyle = {
    backgroundColor: "var(--accent-strong)",
    color: "#ffffff",
  };

  return (
    <main className="relative min-h-screen overflow-hidden">
      <div className="fixed inset-0 z-0">
        <GradientWaves />
      </div>

      <div className="relative z-10 min-h-screen">
        <Header />

        <div className="flex min-h-[calc(100vh-80px)] items-center justify-center px-5 py-8">
          <div
            className="w-full max-w-md rounded-2xl border p-7 shadow-2xl backdrop-blur-xl sm:p-9"
            style={{
              backgroundColor: "var(--surface)",
              borderColor: "var(--line)",
              color: "var(--ink)",
            }}
          >
            <Link
              href="/login"
              className="text-sm font-semibold transition-opacity hover:opacity-70"
              style={{ color: "var(--accent-strong)" }}
            >
              ← Back to Login
            </Link>

            <div className="mb-8 mt-8">
              <p
                className="mb-3 text-xs font-bold uppercase tracking-widest"
                style={{ color: "var(--accent-strong)" }}
              >
                Account Recovery
              </p>

              <h1 className="mb-3 text-3xl font-bold">
                {step === 1 && "Forgot Password?"}
                {step === 2 && "Verify Your Email"}
                {step === 3 && "Create New Password"}
              </h1>

              <p
                className="text-sm leading-relaxed"
                style={{ color: "var(--hero-muted)" }}
              >
                {step === 1 &&
                  "Enter your email address and we'll send you a verification code."}
                {step === 2 &&
                  `Enter the 6-digit code sent to ${email}.`}
                {step === 3 &&
                  "Choose a strong new password for your account."}
              </p>
            </div>

            <div className="mb-8 flex gap-2">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="h-1.5 flex-1 rounded-full transition-all"
                  style={{
                    backgroundColor:
                      step >= item ? "var(--accent-strong)" : "var(--line)",
                  }}
                />
              ))}
            </div>

            {step === 1 && (
              <form onSubmit={handleSendCode} className="space-y-5">
                <div>
                  <label
                    htmlFor="email"
                    className="mb-2 block text-sm font-semibold"
                    style={{ color: "var(--ink)" }}
                  >
                    Email Address
                  </label>

                  <input
                    id="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your registered email"
                    className="w-full rounded-lg border-2 px-4 py-3 text-sm outline-none transition-all focus:ring-2"
                    style={inputStyle}
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-lg py-3 text-sm font-semibold transition-all hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-50"
                  style={buttonStyle}
                >
                  {loading ? "Sending..." : "Send Verification Code"}
                </button>
              </form>
            )}

            {step === 2 && (
              <form onSubmit={handleVerifyCode} className="space-y-5">
                <div>
                  <label
                    htmlFor="code"
                    className="mb-2 block text-sm font-semibold"
                    style={{ color: "var(--ink)" }}
                  >
                    Verification Code
                  </label>

                  <input
                    id="code"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    value={code}
                    onChange={(e) =>
                      setCode(e.target.value.replace(/\D/g, ""))
                    }
                    placeholder="Enter 6-digit code"
                    className="w-full rounded-lg border-2 px-4 py-3 text-center text-xl tracking-[0.5em] outline-none transition-all focus:ring-2"
                    style={inputStyle}
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading || code.length !== 6}
                  className="w-full rounded-lg py-3 text-sm font-semibold transition-all hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-50"
                  style={buttonStyle}
                >
                  {loading ? "Verifying..." : "Verify Code"}
                </button>

                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="w-full text-sm font-semibold transition-opacity hover:opacity-70"
                  style={{ color: "var(--accent-strong)" }}
                >
                  Change Email Address
                </button>
              </form>
            )}

            {step === 3 && (
              <form onSubmit={handleResetPassword} className="space-y-5">
                <div>
                  <label
                    htmlFor="newPassword"
                    className="mb-2 block text-sm font-semibold"
                    style={{ color: "var(--ink)" }}
                  >
                    New Password
                  </label>

                  <input
                    id="newPassword"
                    type="password"
                    minLength={8}
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter new password"
                    className="w-full rounded-lg border-2 px-4 py-3 text-sm outline-none transition-all focus:ring-2"
                    style={inputStyle}
                  />
                </div>

                <div>
                  <label
                    htmlFor="confirmPassword"
                    className="mb-2 block text-sm font-semibold"
                    style={{ color: "var(--ink)" }}
                  >
                    Confirm New Password
                  </label>

                  <input
                    id="confirmPassword"
                    type="password"
                    minLength={8}
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm new password"
                    className="w-full rounded-lg border-2 px-4 py-3 text-sm outline-none transition-all focus:ring-2"
                    style={inputStyle}
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-lg py-3 text-sm font-semibold transition-all hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-50"
                  style={buttonStyle}
                >
                  {loading ? "Updating..." : "Reset Password"}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
