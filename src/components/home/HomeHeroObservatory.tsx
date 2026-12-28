"use client";

import React from "react";
import Link from "next/link";
import { Compass, GraduationCap, MapPin, Sparkles } from "lucide-react";
import { usePortfolio } from "@/components/providers/PortfolioProvider";
import dynamic from "next/dynamic";

const HeroObservatoryCanvas = dynamic(
  () =>
    import("@/components/three/HeroObservatoryCanvas").then(
      (mod) => mod.HeroObservatoryCanvas
    ),
  { ssr: false }
);

export function HomeHeroObservatory({
  name,
  location,
  avatarGlbUrl,
  avatarFallbackUrl,
}: {
  name: string;
  location: string;
  avatarGlbUrl: string | null;
  avatarFallbackUrl: string | null;
}) {
  const { viewMode, prefersReducedMotion } = usePortfolio();
  const show3D = viewMode === "3d" && !prefersReducedMotion;

  return (
    <div className="academic-card relative overflow-hidden p-5 sm:p-6">
      <div className="mb-3 flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-accent">
          <Compass className="h-3.5 w-3.5" />
          Observatory Viewport
        </span>
        <span className="font-mono text-[11px] text-ink-muted">
          {show3D ? "Interactive 3D" : "Quick Academic Card"}
        </span>
      </div>

      {show3D ? (
        <div className="h-72 w-full overflow-hidden rounded-xl border border-border bg-surface-elevated">
          <HeroObservatoryCanvas
            avatarGlbUrl={avatarGlbUrl}
            avatarFallbackUrl={avatarFallbackUrl}
            name={name}
          />
        </div>
      ) : (
        <div className="flex h-72 flex-col items-center justify-center rounded-xl border border-border bg-surface-elevated px-6 text-center">
          {avatarFallbackUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={avatarFallbackUrl}
              alt={name}
              className="mb-3 h-24 w-24 rounded-full border border-border object-cover"
            />
          ) : (
            <div className="mb-3 flex h-20 w-20 items-center justify-center rounded-full border border-accent/30 bg-accent-soft font-editorial text-2xl font-semibold text-accent">
              AC
            </div>
          )}
          <p className="font-editorial text-lg font-semibold text-ink">{name}</p>
          <p className="mt-1 inline-flex items-center gap-1 text-xs text-ink-muted">
            <MapPin className="h-3.5 w-3.5 text-accent" />
            {location}
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2 text-[11px] font-mono text-ink-muted">
            <span className="rounded-md border border-border bg-surface px-2.5 py-1">
              CGPA 9.15 · NIT Delhi
            </span>
            <span className="rounded-md border border-border bg-surface px-2.5 py-1">
              GATE CS 2025 · 605
            </span>
          </div>
        </div>
      )}

      <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
        <Link
          href="/education"
          className="flex items-center gap-2 rounded-lg border border-border bg-surface-elevated/60 px-3 py-2 text-ink transition-colors hover:border-accent"
        >
          <GraduationCap className="h-4 w-4 text-accent" />
          <span>Walking Timeline</span>
        </Link>
        <Link
          href="/about"
          className="flex items-center gap-2 rounded-lg border border-border bg-surface-elevated/60 px-3 py-2 text-ink transition-colors hover:border-accent"
        >
          <Sparkles className="h-4 w-4 text-accent" />
          <span>3D Study Desk</span>
        </Link>
      </div>
    </div>
  );
}
