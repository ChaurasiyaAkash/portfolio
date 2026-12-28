"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { trackAnalyticsEvent } from "@/lib/analytics/client";

export type ViewMode = "3d" | "academic";
export type ThemeMode = "light" | "dark";

interface PortfolioContextValue {
  viewMode: ViewMode;
  setViewMode: (mode: ViewMode) => void;
  toggleViewMode: () => void;
  theme: ThemeMode;
  toggleTheme: () => void;
  prefersReducedMotion: boolean;
  enable3DGlobal: boolean;
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

export function PortfolioProvider({
  children,
  enable3D = true,
  defaultAcademic = false,
}: {
  children: React.ReactNode;
  enable3D?: boolean;
  defaultAcademic?: boolean;
}) {
  const [viewMode, setViewModeState] = useState<ViewMode>(
    !enable3D || defaultAcademic ? "academic" : "3d"
  );
  const [theme, setTheme] = useState<ThemeMode>("light");
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(media.matches);

    const handleMediaChange = (e: MediaQueryListEvent) => {
      setPrefersReducedMotion(e.matches);
      if (e.matches) {
        setViewModeState("academic");
      }
    };
    media.addEventListener("change", handleMediaChange);

    // URL query param override: ?view=academic or ?view=3d
    const params = new URLSearchParams(window.location.search);
    const queryView = params.get("view");

    if (!enable3D) {
      setViewModeState("academic");
    } else if (queryView === "academic" || queryView === "3d") {
      setViewModeState(queryView);
      try {
        localStorage.setItem("ac_view_mode", queryView);
      } catch {
        // Ignore
      }
    } else {
      try {
        const savedView = localStorage.getItem("ac_view_mode");
        if (savedView === "academic" || savedView === "3d") {
          setViewModeState(savedView);
        } else if (media.matches || defaultAcademic) {
          setViewModeState("academic");
        }
      } catch {
        if (media.matches || defaultAcademic) {
          setViewModeState("academic");
        }
      }
    }

    // Theme hydration
    try {
      const savedTheme = localStorage.getItem("ac_theme");
      if (savedTheme === "dark" || savedTheme === "light") {
        setTheme(savedTheme);
        document.documentElement.classList.toggle("dark", savedTheme === "dark");
      } else {
        const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
        const initialTheme: ThemeMode = prefersDark ? "dark" : "light";
        setTheme(initialTheme);
        document.documentElement.classList.toggle("dark", initialTheme === "dark");
      }
    } catch {
      // Ignore
    }

    return () => {
      media.removeEventListener("change", handleMediaChange);
    };
  }, [enable3D, defaultAcademic]);

  const setViewMode = (mode: ViewMode) => {
    const resolved: ViewMode = !enable3D ? "academic" : mode;
    setViewModeState(resolved);
    try {
      localStorage.setItem("ac_view_mode", resolved);
    } catch {
      // Ignore
    }
    trackAnalyticsEvent("view_mode_change", { mode: resolved });
  };

  const toggleViewMode = () => {
    setViewMode(viewMode === "3d" ? "academic" : "3d");
  };

  const toggleTheme = () => {
    const next: ThemeMode = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.classList.toggle("dark", next === "dark");
    try {
      localStorage.setItem("ac_theme", next);
    } catch {
      // Ignore
    }
  };

  return (
    <PortfolioContext.Provider
      value={{
        viewMode,
        setViewMode,
        toggleViewMode,
        theme,
        toggleTheme,
        prefersReducedMotion,
        enable3DGlobal: enable3D,
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
}

export function usePortfolio() {
  const ctx = useContext(PortfolioContext);
  if (!ctx) {
    throw new Error("usePortfolio must be used inside PortfolioProvider");
  }
  return ctx;
}
