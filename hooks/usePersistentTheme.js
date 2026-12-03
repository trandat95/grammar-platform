import { useState, useEffect, useCallback } from "react";

const STORAGE_KEY = "grammar_theme";

/**
 * M8.5: Shared Dark/Light theme hook synced with Homepage (`pages/index.js`) via localStorage("grammar_theme").
 * Eliminates harsh Light Mode flashes when navigating between `/` and `/toeic/*`.
 */
export default function usePersistentTheme(defaultLight = true) {
  const [isLight, setIsLight] = useState(defaultLight);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "light" || saved === "dark") {
        const nextLight = saved === "light";
        setIsLight(nextLight);
        document.documentElement.setAttribute("data-theme", saved);
        return;
      }
      const osLight = window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches;
      setIsLight(osLight);
      document.documentElement.setAttribute("data-theme", osLight ? "light" : "dark");
    } catch {}
  }, []);

  const toggleTheme = useCallback(() => {
    setIsLight((prev) => {
      const next = !prev;
      const mode = next ? "light" : "dark";
      try {
        window.localStorage.setItem(STORAGE_KEY, mode);
        document.documentElement.setAttribute("data-theme", mode);
      } catch {}
      return next;
    });
  }, []);

  return { isLight, toggleTheme };
}
