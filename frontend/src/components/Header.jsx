"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Moon, Sun, Menu, X } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";

export default function Header() {
  const { theme, toggleTheme } = useTheme();

  const [user, setUser] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const loadUser = () => {
      const savedUser = localStorage.getItem("user");

      if (!savedUser || savedUser === "undefined" || savedUser === "null") {
        setUser(null);

        if (savedUser) {
          localStorage.removeItem("user");
        }

        return;
      }

      try {
        const parsedUser = JSON.parse(savedUser);

        if (
          parsedUser &&
          typeof parsedUser === "object" &&
          !Array.isArray(parsedUser)
        ) {
          setUser(parsedUser);
        } else {
          setUser(null);
          localStorage.removeItem("user");
        }
      } catch (error) {
        console.error("Invalid user data:", error);
        localStorage.removeItem("user");
        setUser(null);
      }
    };

    loadUser();

    window.addEventListener("storage", loadUser);
    window.addEventListener("auth-changed", loadUser);

    return () => {
      window.removeEventListener("storage", loadUser);
      window.removeEventListener("auth-changed", loadUser);
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setUser(null);
    setMenuOpen(false);

    window.dispatchEvent(new Event("auth-changed"));

    router.push("/login");
    router.refresh();
  };

  return (
    <header
      className="fixed top-0 left-0 z-50 w-full transition-all duration-300"
      style={{
        boxShadow:
          theme === "dark"
            ? "0 4px 30px rgba(174, 107, 255, 0.28), 0 0 15px rgba(174, 107, 255, 0.12)"
            : "0 4px 20px rgba(40, 20, 65, 0.05)",
      }}
    >
      <div
        className="flex h-[76px] w-full items-center justify-between px-4 shadow-[0_4px_25px_rgba(40,20,65,0.08)] backdrop-blur-xl transition-all duration-300 sm:px-6 md:px-12"
        style={{ backgroundColor: "var(--header-glass)" }}
      >
        <Link
          href="/"
          aria-label="Plan home"
          onClick={() => setMenuOpen(false)}
          className="group ml-2 flex items-center transition-transform duration-300 active:scale-95 sm:ml-10 md:ml-14"
        >
          <div className="relative flex items-center transition-all duration-300 group-hover:-translate-y-0.5 group-hover:scale-105 filter drop-shadow-[0_4px_10px_rgba(124,58,237,0.25)] dark:drop-shadow-[0_4px_14px_rgba(167,139,250,0.4)]">
            <Image
              src="/logo.png"
              alt="Plan Logo"
              width={130}
              height={44}
              unoptimized
              className="h-10 w-auto shrink-0 object-contain transition-transform duration-300 group-hover:rotate-1"
            />
          </div>
        </Link>

        <nav className="flex items-center gap-3 sm:gap-9">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
            title="Toggle theme"
            className="flex h-10 w-10 items-center justify-center rounded-full transition-all duration-300 hover:scale-110 active:scale-95 hover:rotate-12"
            style={{
              color: "var(--accent-strong)",
              backgroundColor: "var(--surface)",
              boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
            }}
          >
            {theme === "light" ? (
              <Moon size={21} strokeWidth={2} />
            ) : (
              <Sun
                size={21}
                strokeWidth={2}
                className="animate-pulse text-amber-500"
              />
            )}
          </button>

          <div className="hidden items-center gap-9 md:flex">
            {user ? (
              <div className="relative group">
                <Link
                  href="/plan"
                  className="text-base font-semibold transition-all duration-300 hover:text-violet-600"
                  style={{ color: "var(--ink)" }}
                >
                  {user.name || user.fullName || user.username || "My Account"}
                </Link>

                <div className="invisible absolute top-full right-0 pt-2 opacity-0 transition-all duration-200 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="whitespace-nowrap rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm font-semibold text-red-600 shadow-lg transition-all duration-200 hover:bg-red-100 dark:border-red-500/40 dark:bg-red-950/90 dark:text-red-300 dark:hover:bg-red-900"
                  >
                    Logout
                  </button>
                </div>
              </div>
            ) : (
              <>
                <Link
                  href="/login"
                  className="text-base font-semibold transition-all duration-300 hover:-translate-y-0.5 hover:text-violet-600"
                  style={{ color: "var(--ink)" }}
                >
                  Sign in
                </Link>

                <Link
                  href="/register"
                  className="rounded-full px-6 py-3 text-sm font-bold text-white shadow-md transition-all duration-300 hover:-translate-y-1 hover:bg-violet-700 hover:shadow-lg active:scale-95"
                  style={{ backgroundColor: "var(--accent-strong)" }}
                >
                  Create account
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
            className="flex h-10 w-10 items-center justify-center rounded-full transition-all duration-300 hover:scale-105 active:scale-95 md:hidden"
            style={{
              color: "var(--ink)",
              backgroundColor: "var(--surface)",
              boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
            }}
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </nav>
      </div>

      {menuOpen && (
        <div
          className="absolute top-[76px] left-0 w-full border-t border-black/5 px-6 py-5 shadow-xl backdrop-blur-xl dark:border-white/10 md:hidden"
          style={{ backgroundColor: "var(--header-glass)" }}
        >
          {user ? (
            <div className="flex flex-col gap-3">
              <Link
                href="/plan"
                onClick={() => setMenuOpen(false)}
                className="w-full rounded-xl px-4 py-3 text-center text-base font-semibold transition-colors hover:bg-violet-500/10"
                style={{ color: "var(--ink)" }}
              >
                {user.name || user.fullName || user.username || "My Account"}
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                className="w-full rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-600 transition-colors hover:bg-red-100 dark:border-red-500/40 dark:bg-red-950/90 dark:text-red-300 dark:hover:bg-red-900"
              >
                Logout
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              <Link
                href="/login"
                onClick={() => setMenuOpen(false)}
                className="w-full rounded-xl px-4 py-3 text-center text-base font-semibold transition-colors hover:bg-violet-500/10"
                style={{ color: "var(--ink)" }}
              >
                Sign in
              </Link>

              <Link
                href="/register"
                onClick={() => setMenuOpen(false)}
                className="w-full rounded-full px-6 py-3 text-center text-sm font-bold text-white shadow-md transition-all active:scale-95"
                style={{ backgroundColor: "var(--accent-strong)" }}
              >
                Create account
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}