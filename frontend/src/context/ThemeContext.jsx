
"use client";

import {
  createContext,
  useContext,
  useSyncExternalStore,
  useEffect,
} from "react";

const ThemeContext = createContext(null);

const listeners = new Set();

const subscribe = (callback) => {
  listeners.add(callback);

  const handleStorage = () => callback();

  window.addEventListener("storage", handleStorage);

  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", handleStorage);
  };
};

const getSnapshot = () => {
  return localStorage.getItem("theme") || "light";
};

const getServerSnapshot = () => "light";

function updateTheme(newTheme) {
  localStorage.setItem("theme", newTheme);

  listeners.forEach((listener) => listener());
}

export function ThemeProvider({ children }) {
  const theme = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);

    document.documentElement.classList.toggle(
      "dark",
      theme === "dark"
    );
  }, [theme]);

  const toggleTheme = () => {
    const currentTheme = getSnapshot();

    updateTheme(
      currentTheme === "light" ? "dark" : "light"
    );
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error(
      "useTheme must be used inside ThemeProvider"
    );
  }

  return context;
}
