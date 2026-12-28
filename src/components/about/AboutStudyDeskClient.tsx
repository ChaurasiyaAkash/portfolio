"use client";

import React, { useState } from "react";
import { BookOpen, Globe2, Monitor, Presentation } from "lucide-react";
import { usePortfolio } from "@/components/providers/PortfolioProvider";
import dynamic from "next/dynamic";

const StudyDeskCanvas = dynamic(
  () =>
    import("@/components/three/StudyDeskCanvas").then(
      (mod) => mod.StudyDeskCanvas
    ),
  { ssr: false }
);

export interface StudyDeskHotspot {
  id: string;
  label: string;
  subtitle: string;
  icon: "books" | "monitor" | "chalkboard" | "globe";
  summary: string;
}

const ICONS = {
  books: BookOpen,
  monitor: Monitor,
  chalkboard: Presentation,
  globe: Globe2,
};

export function AboutStudyDeskClient({
  hotspots,
}: {
  hotspots: StudyDeskHotspot[];
}) {
  const { viewMode, prefersReducedMotion } = usePortfolio();
  const [selectedId, setSelectedId] = useState<string>(
    hotspots[0]?.id ?? "books"
  );
  const [showTextAlways, setShowTextAlways] = useState(true);

  const show3D = viewMode === "3d" && !prefersReducedMotion;
  const active = hotspots.find((h) => h.id === selectedId) ?? hotspots[0];

  return (
    <div className="space-y-6">
      {show3D && (
        <div className="academic-card overflow-hidden p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <p className="font-mono text-xs text-ink-muted">
              Click any object on the 3D Study Desk (Books, Monitor, Chalkboard,
              Globe) to inspect that dimension.
            </p>
            <button
              type="button"
              onClick={() => setShowTextAlways((v) => !v)}
              className="rounded-lg border border-border bg-surface-elevated px-2.5 py-1 text-xs font-medium text-ink hover:border-accent"
            >
              {showTextAlways ? "Hide detail cards" : "Show detail cards"}
            </button>
          </div>
          <div className="h-80 w-full overflow-hidden rounded-xl border border-border bg-surface-elevated">
            <StudyDeskCanvas
              selectedId={selectedId}
              onSelect={setSelectedId}
            />
          </div>
        </div>
      )}

      {(showTextAlways || !show3D) && (
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {hotspots.map((spot) => {
              const Icon = ICONS[spot.icon];
              const isSelected = spot.id === selectedId;
              return (
                <button
                  key={spot.id}
                  type="button"
                  onClick={() => setSelectedId(spot.id)}
                  className={`academic-card flex flex-col items-start gap-2 p-4 text-left transition-colors ${
                    isSelected
                      ? "border-accent bg-accent-soft/40"
                      : "hover:border-accent"
                  }`}
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent-soft text-accent">
                    <Icon className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="font-editorial text-base font-semibold text-ink">
                      {spot.label}
                    </p>
                    <p className="text-xs text-ink-muted">{spot.subtitle}</p>
                  </div>
                </button>
              );
            })}
          </div>

          {active && (
            <div className="academic-card p-6">
              <p className="font-mono text-xs uppercase tracking-wider text-accent">
                {active.label} — {active.subtitle}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-ink">
                {active.summary}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
