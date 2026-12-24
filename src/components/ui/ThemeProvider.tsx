"use client";

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";

type Theme = "light" | "dark";

export interface ThemeToggleOrigin {
  x: number;
  y: number;
}

interface ThemeContextValue {
  theme: Theme;
  toggleTheme: (origin?: ThemeToggleOrigin) => void;
  setTheme: (theme: Theme, origin?: ThemeToggleOrigin) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: "light",
  toggleTheme: () => {},
  setTheme: () => {},
});

type ViewTransitionDoc = Document & {
  startViewTransition?: (cb: () => void) => {
    ready: Promise<void>;
    finished: Promise<void>;
  };
};

function applyDomTheme(next: Theme) {
  document.documentElement.dataset.theme = next;
  document.documentElement.style.colorScheme = next;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute("content", next === "dark" ? "#110f0d" : "#f8f5f0");
  }
  try {
    localStorage.setItem("cardhub-theme", next);
  } catch {
    // ignore storage errors
  }
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<Theme>("light");
  const fallbackTimerRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("cardhub-theme");
      const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      const initial: Theme =
        saved === "dark" || saved === "light" ? saved : prefersDark ? "dark" : "light";
      setThemeState(initial);
      applyDomTheme(initial);
    } catch {
      applyDomTheme("light");
    }

    return () => {
      if (fallbackTimerRef.current) window.clearTimeout(fallbackTimerRef.current);
    };
  }, []);

  const setTheme = useCallback((next: Theme, origin?: ThemeToggleOrigin) => {
    if (typeof window === "undefined") return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const root = document.documentElement;
    const doc = document as ViewTransitionDoc;

    // Zero-jank GPU View Transitions reveal (no conflicting global * CSS transition!)
    if (!prefersReduced && typeof doc.startViewTransition === "function" && origin) {
      const x = Math.max(0, Math.min(window.innerWidth, origin.x));
      const y = Math.max(0, Math.min(window.innerHeight, origin.y));
      const maxRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );

      root.style.setProperty("--theme-reveal-x", `${x}px`);
      root.style.setProperty("--theme-reveal-y", `${y}px`);
      root.style.setProperty("--theme-reveal-r", `${Math.ceil(maxRadius)}px`);

      try {
        doc.startViewTransition(() => {
          applyDomTheme(next);
          setThemeState(next);
        });
        return;
      } catch {
        // fall through to lightweight CSS fallback
      }
    }

    root.classList.add("theme-transitioning-fallback");
    applyDomTheme(next);
    setThemeState(next);
    if (fallbackTimerRef.current) window.clearTimeout(fallbackTimerRef.current);
    fallbackTimerRef.current = window.setTimeout(() => {
      root.classList.remove("theme-transitioning-fallback");
    }, 520);
  }, []);

  const toggleTheme = useCallback(
    (origin?: ThemeToggleOrigin) => {
      setTheme(theme === "light" ? "dark" : "light", origin);
    },
    [theme, setTheme]
  );

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
