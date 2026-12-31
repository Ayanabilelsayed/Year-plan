"use client";

import { useEffect, useRef, useState } from "react";
import Header from "@/components/Header";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Eye, EyeOff, X } from "lucide-react";
import GradientWaves from "@/components/GradientWaves";
import api from "@/lib/axios";

export default function SignInPage() {
  const router = useRouter();
  const toastTimerRef = useRef(null);

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState("");

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const showToast = (message) => {
    setToast(message);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(""), 4000);
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    try {
      setLoading(true);
      setToast("");

      const response = await api.post("/api/users/login", {
        email: formData.email.trim(),
        password: formData.password,
      });

      const loginData = response.data?.data;

      if (!loginData?.token) {
        throw new Error("Login response does not contain a token.");
      }

      const userData = {
        id: loginData.id,
        name: loginData.name,
        email: loginData.email,
      };

      localStorage.setItem("token", loginData.token);
      localStorage.setItem("user", JSON.stringify(userData));

      window.dispatchEvent(new Event("auth-changed"));

      router.push("/plan");
      router.refresh();
    } catch (error) {
      showToast(
        error.response?.data?.message ||
          error.message ||
          "Login failed. Please try again."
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
      {toast && (
        <div
          role="alert"
          className="fixed right-4 top-20 z-50 flex max-w-sm items-start gap-3 rounded-xl border border-red-500/40 bg-[var(--surface)] px-4 py-3 text-sm font-medium text-red-500 shadow-lg backdrop-blur-md"
        >
          <span className="flex-1">{toast}</span>
          <button
            type="button"
            onClick={() => setToast("")}
            aria-label="Close notification"
            className="shrink-0 opacity-70 transition hover:opacity-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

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
                href="/login"
                className="py-2.5 text-sm font-semibold text-center rounded-lg shadow-md text-white"
                style={{
                  backgroundColor: "var(--accent-strong)",
                }}
              >
                Sign in
              </Link>

              <Link
                href="/register"
                className="py-2.5 text-sm font-semibold text-center rounded-lg transition-colors hover:opacity-70"
                style={{ color: "var(--ink)" }}
              >
                Create account
              </Link>
            </div>

            <div className="mb-7 text-left">
              <h1
                className="text-2xl font-bold tracking-tight mb-2"
                style={{ color: "var(--ink)" }}
              >
                Welcome back
              </h1>

              <p
                className="text-sm leading-relaxed"
                style={{ color: "var(--hero-muted)" }}
              >
                Sign in to continue tracking your roadmap for the year.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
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
                    autoComplete="current-password"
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
                    className="absolute right-3 top-1/2 -translate-y-1/2 transition-colors hover:opacity-70"
                    style={{ color: "var(--accent-strong)" }}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex justify-end">
                <Link
                  href="/forgot-password"
                  className="text-xs font-semibold transition-colors hover:opacity-70"
                  style={{ color: "var(--accent-strong)" }}
                >
                  Forgot password?
                </Link>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-4 text-white font-semibold text-sm rounded-lg transition-all shadow-lg hover:-translate-y-0.5 hover:opacity-90 active:scale-95 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                style={{
                  backgroundColor: "var(--accent-strong)",
                }}
              >
                {loading ? "Signing in..." : "Sign in"}
              </button>
            </form>

            <div
              className="mt-6 pt-5 border-t text-center"
              style={{ borderColor: "var(--line)" }}
            >
              <p
                className="text-sm"
                style={{ color: "var(--hero-muted)" }}
              >
                Don&apos;t have an account?{" "}
                <Link
                  href="/register"
                  className="font-semibold transition-colors hover:opacity-70"
                  style={{ color: "var(--accent-strong)" }}
                >
                  Create a new account
                </Link>
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}