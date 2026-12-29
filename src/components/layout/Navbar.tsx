"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  Menu,
  Moon,
  Sun,
  X,
  Box,
  BookOpen,
} from "lucide-react";
import { usePortfolio } from "@/components/providers/PortfolioProvider";

export function Navbar({ name }: { name: string }) {
  const pathname = usePathname();
  const { viewMode, toggleViewMode, theme, toggleTheme, enable3DGlobal } =
    usePortfolio();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<"research" | "journey" | null>(
    null
  );
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    setMobileOpen(false);
    setOpenDropdown(null);
  }, [pathname]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setOpenDropdown(null);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname?.startsWith(href);

  const isResearchActive =
    isActive("/research") || isActive("/publications") || isActive("/writing");
  const isJourneyActive =
    isActive("/education") || isActive("/experience");

  return (
    <header
      ref={navRef}
      className="no-print sticky top-0 z-40 border-b border-border bg-bg/85 backdrop-blur-md"
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2.5 font-semibold tracking-tight text-ink"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/ac-logo.jpg"
            alt={`${name} monogram logo`}
            className="h-9 w-9 rounded-lg border border-border object-cover shadow-sm"
          />
          <span className="font-editorial text-lg">{name}</span>
        </Link>

        {/* Desktop 6-link Navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-1 md:flex"
        >
          <Link
            href="/"
            className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
              pathname === "/"
                ? "bg-accent-soft text-accent"
                : "text-ink-muted hover:text-ink"
            }`}
          >
            Home
          </Link>

          <Link
            href="/about"
            className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
              isActive("/about")
                ? "bg-accent-soft text-accent"
                : "text-ink-muted hover:text-ink"
            }`}
          >
            About
          </Link>

          {/* Research Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() =>
                setOpenDropdown(openDropdown === "research" ? null : "research")
              }
              aria-expanded={openDropdown === "research"}
              className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                isResearchActive
                  ? "bg-accent-soft text-accent"
                  : "text-ink-muted hover:text-ink"
              }`}
            >
              Research
              <ChevronDown className="h-3.5 w-3.5" />
            </button>
            {openDropdown === "research" && (
              <div className="absolute left-0 top-full mt-2 w-52 rounded-xl border border-border bg-surface p-1.5 shadow-editorial dark:shadow-editorial-dark">
                <Link
                  href="/research"
                  className="block rounded-lg px-3 py-2 text-sm text-ink hover:bg-surface-elevated"
                >
                  Research Areas
                </Link>
                <Link
                  href="/publications"
                  className="block rounded-lg px-3 py-2 text-sm text-ink hover:bg-surface-elevated"
                >
                  Publications
                </Link>
                <Link
                  href="/writing"
                  className="block rounded-lg px-3 py-2 text-sm text-ink hover:bg-surface-elevated"
                >
                  Writing &amp; Ekta
                </Link>
              </div>
            )}
          </div>

          {/* Journey Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() =>
                setOpenDropdown(openDropdown === "journey" ? null : "journey")
              }
              aria-expanded={openDropdown === "journey"}
              className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                isJourneyActive
                  ? "bg-accent-soft text-accent"
                  : "text-ink-muted hover:text-ink"
              }`}
            >
              Journey
              <ChevronDown className="h-3.5 w-3.5" />
            </button>
            {openDropdown === "journey" && (
              <div className="absolute left-0 top-full mt-2 w-56 rounded-xl border border-border bg-surface p-1.5 shadow-editorial dark:shadow-editorial-dark">
                <Link
                  href="/education"
                  className="block rounded-lg px-3 py-2 text-sm text-ink hover:bg-surface-elevated"
                >
                  Education Timeline
                </Link>
                <Link
                  href="/experience"
                  className="block rounded-lg px-3 py-2 text-sm text-ink hover:bg-surface-elevated"
                >
                  Experience &amp; Milestones
                </Link>
              </div>
            )}
          </div>

          <Link
            href="/projects"
            className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
              isActive("/projects")
                ? "bg-accent-soft text-accent"
                : "text-ink-muted hover:text-ink"
            }`}
          >
            Projects
          </Link>

          <Link
            href="/cv"
            className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
              isActive("/cv")
                ? "bg-accent-soft text-accent"
                : "text-ink-muted hover:text-ink"
            }`}
          >
            CV
          </Link>
        </nav>

        {/* Utilities */}
        <div className="flex items-center gap-2">
          {enable3DGlobal && (
            <button
              type="button"
              onClick={toggleViewMode}
              title={
                viewMode === "3d"
                  ? "Switch to Quick Academic View (zero-WebGL, text-first)"
                  : "Switch to 3D Experience"
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs font-medium text-ink transition-colors hover:border-accent"
            >
              {viewMode === "3d" ? (
                <>
                  <Box className="h-3.5 w-3.5 text-accent" />
                  <span className="hidden sm:inline">3D View</span>
                </>
              ) : (
                <>
                  <BookOpen className="h-3.5 w-3.5 text-accent" />
                  <span className="hidden sm:inline">Academic View</span>
                </>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle color theme"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface text-ink transition-colors hover:border-accent"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle menu"
            aria-expanded={mobileOpen}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface text-ink md:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Nav */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-border bg-bg px-4 py-3 md:hidden"
        >
          <div className="flex flex-col gap-1 text-sm">
            <Link href="/" className="rounded-lg px-3 py-2 font-medium text-ink hover:bg-surface">
              Home
            </Link>
            <Link href="/about" className="rounded-lg px-3 py-2 font-medium text-ink hover:bg-surface">
              About
            </Link>
            <Link href="/research" className="rounded-lg px-3 py-2 font-medium text-ink hover:bg-surface">
              Research Areas
            </Link>
            <Link href="/publications" className="rounded-lg px-3 py-2 font-medium text-ink hover:bg-surface">
              Publications
            </Link>
            <Link href="/writing" className="rounded-lg px-3 py-2 font-medium text-ink hover:bg-surface">
              Writing &amp; Ekta
            </Link>
            <Link href="/education" className="rounded-lg px-3 py-2 font-medium text-ink hover:bg-surface">
              Education Timeline
            </Link>
            <Link href="/experience" className="rounded-lg px-3 py-2 font-medium text-ink hover:bg-surface">
              Experience &amp; Milestones
            </Link>
            <Link href="/projects" className="rounded-lg px-3 py-2 font-medium text-ink hover:bg-surface">
              Projects
            </Link>
            <Link href="/cv" className="rounded-lg px-3 py-2 font-medium text-ink hover:bg-surface">
              CV
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
