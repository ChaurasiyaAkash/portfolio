"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { usePortfolio } from "@/components/providers/PortfolioProvider";
import { InteractivePixelBackdrop } from "@/components/home/InteractivePixelBackdrop";

/**
 * Renders the subtle interactive pixel theme across public pages whose page
 * canvas background would otherwise be empty solid white/black.
 * Pages with bespoke full backdrops (Home stage, About ink hero, Projects
 * WebGL stage in 3D mode, and Admin) are left untouched.
 */
export function GlobalPixelBackground() {
  const pathname = usePathname() ?? "/";
  const { theme, viewMode } = usePortfolio();

  // Skip Home (renders its own stage), About (custom ink hero), and Admin
  if (
    pathname === "/" ||
    pathname.startsWith("/about") ||
    pathname.startsWith("/admin")
  ) {
    return null;
  }

  // Projects in 3D mode renders its own InteractivePixelBackdrop behind the WebGL stage
  if (pathname.startsWith("/projects") && viewMode === "3d") {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="no-print pointer-events-none fixed inset-0 top-16 -z-10"
    >
      <InteractivePixelBackdrop
        atmosphere={theme === "dark" ? "night" : "day"}
        chapter="work"
      />
    </div>
  );
}
