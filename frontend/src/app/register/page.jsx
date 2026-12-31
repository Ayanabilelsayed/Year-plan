"use client";

import { useState } from "react";
import Header from "@/components/Header";
import Link from "next/link";
import { ArrowLeft, Eye, EyeOff } from "lucide-react";
import GradientWaves from "@/components/GradientWaves";
import { useRouter } from "next/navigation";
import api from "@/lib/axios";
import { toast } from "sonner";

export default function SignUpPage() {
  const router = useRouter();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    if (formData.password !== formData.confirmPassword) {
      toast.error("Passwords do not match!");
      return;
    }

    if (formData.password.length < 8) {
      toast.error("Password must be at least 8 characters!");
      return;
    }

    try {
      setLoading(true);

      await api.post("/api/users/register", {
        name: formData.name.trim(),
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
      });

      toast.success("Account created successfully!");

      setTimeout(() => {
        router.push("/login");
      }, 1500);

    } catch (error) {
      toast.error(
        error.response?.data?.message || "Something went wrong!"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      dir="ltr"
      className="min-h-screen flex flex-col font-sans relative isolate"
      style={{
        backgroundColor: "var(--page)",
        color: "var(--ink)",
      }}
    >
      <div
        className="fixed inset-0 -z-10 pointer-events-none"
        aria-hidden="true"
      >
        <GradientWaves />
      </div>

      <div className="relative z-20 shrink-0">
        <Header />
      </div>

      <main className="flex-1 flex items-center justify-center px-4 pt-20 pb-12 sm:pt-24 sm:pb-14 md:pt-28 md:pb-16">
        <div className="w-full max-w-[540px]">
          <div
            className="backdrop-blur-xl border rounded-2xl p-6 sm:p-8 shadow-[0_15px_60px_rgba(65,30,100,0.15)] transition-colors duration-300"
            style={{
              backgroundColor: "var(--surface)",
              borderColor: "var(--line)",
            }}
          >
            <div className="mb-5 flex items-center justify-between">
              <Link
                href="/"
                className="inline-flex items-center gap-2 text-sm font-semibold transition-opacity hover:opacity-70"
                style={{ color: "var(--accent-strong)" }}
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to home</span>
              </Link>
            </div>

            <div
              className="grid grid-cols-2 p-1.5 rounded-xl border mb-7"
              style={{
                backgroundColor: "var(--page)",
                borderColor: "var(--line)",
              }}
            >
              <Link
                href="/register"
                className="py-2.5 text-sm font-semibold text-center rounded-lg shadow-md text-white"
                style={{ backgroundColor: "var(--accent-strong)" }}
              >
                Create account
              </Link>

              <Link
                href="/login"
                className="py-2.5 text-sm font-semibold text-center rounded-lg transition-colors hover:opacity-70"
                style={{ color: "var(--ink)" }}
              >
                Sign in
              </Link>
            </div>

            <div className="mb-7 text-left">
              <h1
                className="text-2xl font-bold tracking-tight mb-2"
                style={{ color: "var(--ink)" }}
              >
                Create your account
              </h1>

              <p
                className="text-sm leading-relaxed"
                style={{ color: "var(--hero-muted)" }}
              >
                Start building your roadmap and tracking your progress.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label
                  htmlFor="name"
                  className="block text-sm font-semibold mb-2 text-left"
                  style={{ color: "var(--ink)" }}
                >
                  Full name
                </label>

                <input
                  id="name"
                  name="name"
                  type="text"
                  dir="ltr"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  autoComplete="name"
                  placeholder="Enter your full name"
                  className="w-full px-4 py-3 text-left border rounded-lg text-sm focus:outline-none focus:ring-2 transition-all placeholder:opacity-60"
                  style={{
                    backgroundColor: "var(--page)",
                    borderColor: "var(--line)",
                    color: "var(--ink)",
                    "--tw-ring-color": "var(--accent-strong)",
                  }}
                />
              </div>

              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-semibold mb-2 text-left"
                  style={{ color: "var(--ink)" }}
                >
                  Email address
                </label>

                <input
                  id="email"
                  name="email"
                  type="email"
                  dir="ltr"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  autoComplete="email"
                  placeholder="name@example.com"
                  className="w-full px-4 py-3 text-left border rounded-lg text-sm focus:outline-none focus:ring-2 transition-all placeholder:opacity-60"
                  style={{
                    backgroundColor: "var(--page)",
                    borderColor: "var(--line)",
                    color: "var(--ink)",
                    "--tw-ring-color": "var(--accent-strong)",
                  }}
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="block text-sm font-semibold mb-2 text-left"
                  style={{ color: "var(--ink)" }}
                >
                  Password
                </label>

                <div className="relative">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    dir="ltr"
                    value={formData.password}
                    onChange={handleChange}
                    required
                    minLength={8}
                    autoComplete="new-password"
                    placeholder="At least 8 characters"
                    className="w-full px-4 py-3 pr-11 text-left border rounded-lg text-sm focus:outline-none focus:ring-2 transition-all placeholder:opacity-60"
                    style={{
                      backgroundColor: "var(--page)",
                      borderColor: "var(--line)",
                      color: "var(--ink)",
                      "--tw-ring-color": "var(--accent-strong)",
                    }}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 transition-opacity hover:opacity-70"
                    style={{ color: "var(--accent-strong)" }}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="confirmPassword"
                  className="block text-sm font-semibold mb-2 text-left"
                  style={{ color: "var(--ink)" }}
                >
                  Confirm password
                </label>

                <div className="relative">
                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    dir="ltr"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    required
                    minLength={8}
                    autoComplete="new-password"
                    placeholder="Re-enter your password"
                    className="w-full px-4 py-3 pr-11 text-left border rounded-lg text-sm focus:outline-none focus:ring-2 transition-all placeholder:opacity-60"
                    style={{
                      backgroundColor: "var(--page)",
                      borderColor: "var(--line)",
                      color: "var(--ink)",
                      "--tw-ring-color": "var(--accent-strong)",
                    }}
                  />

                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 transition-opacity hover:opacity-70"
                    style={{ color: "var(--accent-strong)" }}
                    aria-label={
                      showConfirmPassword
                        ? "Hide password"
                        : "Show password"
                    }
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-4 text-white font-semibold text-sm rounded-lg transition-all shadow-lg hover:-translate-y-0.5 hover:opacity-90 active:scale-95 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:translate-y-0"
                style={{ backgroundColor: "var(--accent-strong)" }}
              >
                {loading ? "Creating account..." : "Create account"}
              </button>
            </form>

            <div
              className="mt-6 pt-5 border-t text-center"
              style={{ borderColor: "var(--line)" }}
            >
              <p className="text-sm" style={{ color: "var(--hero-muted)" }}>
                Already have an account?{" "}
                <Link
                  href="/login"
                  className="font-semibold transition-opacity hover:opacity-70"
                  style={{ color: "var(--accent-strong)" }}
                >
                  Sign in
                </Link>
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
