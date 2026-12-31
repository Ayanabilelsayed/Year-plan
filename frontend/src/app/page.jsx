"use client";

import { useRef } from "react";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import GradientWaves from "@/components/GradientWaves";
import Header from "@/components/Header";

function isAuthenticated() {
  if (typeof window === "undefined") return false;

  const raw = localStorage.getItem("user");
  if (!raw || raw === "null" || raw === "undefined") return false;

  try {
    const parsed = JSON.parse(raw);
    return Boolean(parsed && (parsed.id || parsed.token || parsed.email));
  } catch {
    return raw.trim().length > 0;
  }
}

export default function Home() {
  const router = useRouter();
  const isRedirectingRef = useRef(false);

  const handleStartPlanClick = (e) => {
    if (isAuthenticated()) {
      return;
    }

    e.preventDefault();
    if (isRedirectingRef.current) return;

    isRedirectingRef.current = true;
    toast.error("Please log in first to start your plan.");

    setTimeout(() => {
      router.push("/login"); // أو "/register" حسب مسار صفحة التسجيل عندك
      isRedirectingRef.current = false;
    }, 1500);
  };

  return (
    <main
      className="min-h-screen w-full overflow-hidden"
      style={{
        backgroundColor: "var(--page)",
        color: "var(--ink)",
      }}
      dir="ltr"
    >
      <Header />

      <section
        className="relative flex min-h-screen items-center justify-center overflow-hidden px-6 pb-10 pt-28"
        id="home"
      >
        <div className="absolute inset-0 z-0" aria-hidden="true">
          <GradientWaves />
        </div>

        <div
          className="pointer-events-none absolute inset-0 z-[1]"
          style={{
            backgroundColor: "color-mix(in srgb, var(--page) 25%, transparent)",
          }}
        />

        <div className="relative z-10 mx-auto flex w-full max-w-4xl flex-col items-center text-center">
          <h1
            className="mb-7 text-5xl font-extrabold leading-[1.15] tracking-tight sm:text-6xl md:text-7xl animate-[fadeUp_0.9s_ease-out_0.1s_both]"
            style={{ color: "var(--hero-ink)" }}
          >
            Design your year with
            <br />
            <span style={{ color: "var(--accent-strong)" }}>
              clarity, not chaos
            </span>
          </h1>

          <p
            className="mb-10 max-w-2xl text-base font-medium leading-8 sm:text-lg md:text-xl animate-[fadeUp_0.9s_ease-out_0.2s_both]"
            style={{ color: "var(--hero-muted)" }}
          >
            Turn your boldest ambitions into calm, actionable steps and stay
            aligned through every season of the year.
          </p>

          <Link
            href="/plan"
            onClick={handleStartPlanClick}
            className="group inline-flex items-center gap-3 rounded-full px-9 py-4 text-base font-bold !text-white shadow-[0_10px_30px_rgba(84,37,138,0.35)] transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_15px_35px_rgba(84,37,138,0.45)] active:scale-95 animate-[fadeUp_0.9s_ease-out_0.3s_both]"
            style={{ backgroundColor: "var(--accent-strong)" }}
          >
            <span>Start your plan</span>
            <ArrowRight
              size={20}
              strokeWidth={2}
              className="transition-transform duration-300 group-hover:translate-x-1"
            />
          </Link>
        </div>
      </section>
    </main>
  );
}