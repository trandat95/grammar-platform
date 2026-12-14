import { useState, useEffect, useLayoutEffect, useCallback } from "react";

const STORAGE_KEY = "grammar_theme";
const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

function resolveInitialThemeMode(defaultLight) {
  if (typeof window === "undefined") return defaultLight ? "light" : "dark";
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === "light" || saved === "dark") return saved;
    const domAttr = document.documentElement.getAttribute("data-theme");
    if (domAttr === "light" || domAttr === "dark") return domAttr;
    if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
      return "dark";
    }
  } catch {}
  return defaultLight ? "light" : "dark";
}

/**
 * M8.5 + Batch 10.5: Shared Dark/Light theme hook synced with Homepage (`pages/index.js`) via localStorage("grammar_theme").
 * Uses pre-paint layout effect to eliminate white-flash when navigating between `/` and `/toeic/*` in Dark Mode.
 */
export default function usePersistentTheme(defaultLight = true) {
  const [isLight, setIsLight] = useState(defaultLight);

  useIsomorphicLayoutEffect(() => {
    if (typeof window === "undefined") return;
    const mode = resolveInitialThemeMode(defaultLight);
    setIsLight(mode === "light");
    document.documentElement.setAttribute("data-theme", mode);
    document.documentElement.style.backgroundColor = mode === "dark" ? "#090d16" : "#f3f6fb";
  }, [defaultLight]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const onStorage = (e) => {
      if (e.key === STORAGE_KEY && (e.newValue === "light" || e.newValue === "dark")) {
        setIsLight(e.newValue === "light");
        document.documentElement.setAttribute("data-theme", e.newValue);
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const toggleTheme = useCallback(() => {
    setIsLight((prev) => {
      const next = !prev;
      const mode = next ? "light" : "dark";
      try {
        window.localStorage.setItem(STORAGE_KEY, mode);
        document.documentElement.setAttribute("data-theme", mode);
        document.documentElement.style.backgroundColor = mode === "dark" ? "#090d16" : "#f3f6fb";
      } catch {}
      return next;
    });
  }, []);

  return { isLight, toggleTheme };
}
