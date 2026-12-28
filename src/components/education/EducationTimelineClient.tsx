"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Compass, GraduationCap, Lock } from "lucide-react";
import type { EducationMilestone } from "@/types/portfolio";
import { usePortfolio } from "@/components/providers/PortfolioProvider";
import { trackAnalyticsEvent } from "@/lib/analytics/client";
import { WalkingScholarSvg } from "@/components/education/WalkingScholarSvg";

gsap.registerPlugin(ScrollTrigger);

const TELEMETRY_EVENT_MAP: Record<string, string> = {
  education_btech: "edu_stop_btech",
  education_gate2025: "edu_stop_gate",
  education_mtech: "edu_stop_mtech",
  education_horizon: "edu_stop_horizon",
};

export function EducationTimelineClient({
  milestones,
}: {
  milestones: EducationMilestone[];
}) {
  const { viewMode, prefersReducedMotion } = usePortfolio();
  const showAnimatedPath = viewMode === "3d" && !prefersReducedMotion;

  const containerRef = useRef<HTMLDivElement>(null);
  const walkerRef = useRef<HTMLDivElement>(null);
  const loggedStopsRef = useRef<Set<string>>(new Set());

  const [activeIndex, setActiveIndex] = useState(0);
  const [stridePhase, setStridePhase] = useState(0);

  const horizon = milestones.find((m) => m.character_stage === "horizon");
  const branches = horizon?.details_json.horizon_branches ?? [];
  const [selectedBranchId, setSelectedBranchId] = useState<string>(
    branches[0]?.id ?? "phd-2027"
  );

  const selectedBranch =
    branches.find((b) => b.id === selectedBranchId) ?? branches[0];

  useEffect(() => {
    if (!showAnimatedPath || !containerRef.current || !walkerRef.current) {
      return;
    }

    const ctx = gsap.context(() => {
      const stopEls = gsap.utils.toArray<HTMLElement>("[data-edu-stop]");

      ScrollTrigger.create({
        trigger: containerRef.current,
        start: "top 30%",
        end: "bottom 75%",
        scrub: 0.35,
        onUpdate: (self) => {
          setStridePhase(self.progress);
          const pct = Math.min(Math.max(self.progress * 82, 0), 82);
          if (walkerRef.current) {
            gsap.set(walkerRef.current, { left: `${pct}%` });
          }
        },
      });

      stopEls.forEach((el, index) => {
        const stopKey = el.getAttribute("data-edu-key") ?? "";
        ScrollTrigger.create({
          trigger: el,
          start: "top 58%",
          end: "bottom 42%",
          onEnter: () => {
            setActiveIndex(index);
            const evName = TELEMETRY_EVENT_MAP[stopKey];
            if (evName && !loggedStopsRef.current.has(evName)) {
              loggedStopsRef.current.add(evName);
              trackAnalyticsEvent(evName, { key: stopKey });
            }
          },
          onEnterBack: () => {
            setActiveIndex(index);
          },
        });
      });
    }, containerRef);

    return () => ctx.revert();
  }, [showAnimatedPath, milestones.length]);

  const currentStage =
    milestones[activeIndex]?.character_stage ?? "btech";

  return (
    <div ref={containerRef} className="space-y-8">
      {/* Sticky GSAP Walking Path Diorama (3D Experience Mode only) */}
      {showAnimatedPath && milestones.length > 0 && (
        <div className="academic-card sticky top-20 z-20 overflow-hidden p-4 sm:p-5">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="font-mono uppercase tracking-wider text-accent">
              Scroll-Driven Scholar Path
            </span>
            <span className="font-mono text-ink-muted">
              {milestones[activeIndex]?.stage_label}
            </span>
          </div>

          <div className="relative h-28 w-full overflow-hidden rounded-xl border border-border bg-surface-elevated px-4">
            {/* Path line */}
            <div className="absolute inset-x-6 bottom-4 h-1 rounded-full bg-border" />

            {/* Milestone markers along the path */}
            <div className="absolute inset-x-8 bottom-2.5 flex justify-between">
              {milestones.map((m, idx) => (
                <div
                  key={m.id}
                  className="flex flex-col items-center gap-1"
                  title={m.title}
                >
                  <span
                    className={`h-3 w-3 rounded-full border-2 transition-colors ${
                      idx <= activeIndex
                        ? "border-accent bg-accent"
                        : "border-border bg-surface"
                    }`}
                  />
                </div>
              ))}
            </div>

            {/* Subtle shadowed future version at Stop 6 Horizon */}
            <div
              className="pointer-events-none absolute bottom-3 right-5 opacity-25"
              title="Future PhD Horizon"
            >
              <svg viewBox="0 0 60 80" className="h-16 w-12" aria-hidden="true">
                <circle cx="30" cy="18" r="8" fill="var(--accent)" />
                <rect x="21" y="28" width="18" height="28" rx="7" fill="var(--accent)" />
                <line x1="25" y1="56" x2="23" y2="76" stroke="var(--accent)" strokeWidth="4" strokeLinecap="round" />
                <line x1="35" y1="56" x2="37" y2="76" stroke="var(--accent)" strokeWidth="4" strokeLinecap="round" />
              </svg>
            </div>

            {/* Articulated Walking Character */}
            <div
              ref={walkerRef}
              className="pointer-events-none absolute bottom-2 left-0 -translate-x-1"
            >
              <WalkingScholarSvg
                stage={currentStage}
                stridePhase={stridePhase}
              />
            </div>
          </div>
        </div>
      )}

      {/* 100% Readable HTML Milestone Cards */}
      <div className="relative space-y-6 border-l-2 border-border pl-6 sm:pl-8">
        {milestones.map((stop, idx) => {
          const isHorizon = stop.character_stage === "horizon";
          const isHiddenSlot = !stop.visible;
          const isActive = showAnimatedPath && idx === activeIndex;

          return (
            <article
              key={stop.id}
              data-edu-stop
              data-edu-key={stop.key}
              className={`academic-card relative p-6 transition-colors ${
                isHiddenSlot
                  ? "border-dashed border-amber-500/50"
                  : isActive
                  ? "border-accent"
                  : ""
              }`}
            >
              <span
                className={`absolute -left-[33px] top-7 flex h-4 w-4 items-center justify-center rounded-full border-2 bg-bg sm:-left-[41px] ${
                  isActive ? "border-accent bg-accent" : "border-accent"
                }`}
              />

              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold uppercase tracking-wider text-accent">
                  {stop.stage_label}
                </span>
                <div className="flex items-center gap-2">
                  {isHiddenSlot && (
                    <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                      Hidden Slot (Admin Preview)
                    </span>
                  )}
                  <span className="rounded-md border border-border bg-surface-elevated px-2.5 py-0.5 font-mono text-xs text-ink-muted">
                    {stop.year_label}
                  </span>
                </div>
              </div>

              <div className="mt-3 flex flex-col justify-between gap-2 sm:flex-row sm:items-baseline">
                <div>
                  <h2 className="font-editorial text-2xl font-semibold text-ink">
                    {stop.title}
                  </h2>
                  <p className="text-sm font-medium text-ink-muted">
                    {stop.institution}
                    {stop.board_or_affiliation
                      ? ` · ${stop.board_or_affiliation}`
                      : ""}
                  </p>
                </div>
                {stop.score_label && (
                  <span className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-accent-soft px-3 py-1 font-mono text-xs font-semibold text-accent">
                    <GraduationCap className="h-3.5 w-3.5" />
                    {stop.score_label}
                  </span>
                )}
              </div>

              {stop.details_json.semester_breakdown &&
                stop.details_json.semester_breakdown.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {stop.details_json.semester_breakdown.map((sem) => (
                      <span
                        key={sem.term}
                        className="rounded-lg border border-border bg-surface-elevated px-3 py-1 font-mono text-xs text-ink"
                      >
                        {sem.term}: <strong>{sem.sgpa}</strong> SGPA
                      </span>
                    ))}
                  </div>
                )}

              {stop.details_json.courses &&
                stop.details_json.courses.length > 0 && (
                  <div className="mt-4 rounded-xl border border-border bg-surface-elevated p-3.5">
                    <p className="font-mono text-[11px] uppercase tracking-wider text-accent">
                      Completed Certification
                    </p>
                    <ul className="mt-1.5 space-y-1 text-sm text-ink">
                      {stop.details_json.courses.map((course) => (
                        <li key={course}>{course}</li>
                      ))}
                    </ul>
                  </div>
                )}

              {stop.details_json.highlights &&
                stop.details_json.highlights.length > 0 && (
                  <ul className="mt-4 list-disc space-y-1.5 pl-5 text-sm text-ink-muted">
                    {stop.details_json.highlights.map((bullet) => (
                      <li key={bullet}>{bullet}</li>
                    ))}
                  </ul>
                )}

              {/* Stop 6 Horizon Interactive Branch Selector */}
              {isHorizon && branches.length > 0 && (
                <div className="mt-6 space-y-4 border-t border-border pt-5">
                  <div className="flex items-center gap-2 font-mono text-xs text-accent">
                    <Compass className="h-4 w-4" />
                    <span>Explore 4 Horizon Trajectory Branches</span>
                  </div>

                  <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                    {branches.map((branch) => {
                      const active = branch.id === selectedBranchId;
                      return (
                        <button
                          key={branch.id}
                          type="button"
                          onClick={() => setSelectedBranchId(branch.id)}
                          className={`rounded-xl border p-3 text-left transition-colors ${
                            active
                              ? "border-accent bg-accent-soft"
                              : "border-border bg-surface-elevated hover:border-accent"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-xs font-semibold text-ink">
                              {branch.title}
                            </span>
                            {branch.locked && (
                              <Lock className="h-3.5 w-3.5 shrink-0 text-ink-muted" />
                            )}
                          </div>
                          <p className="mt-1 text-[11px] text-ink-muted">
                            {branch.subtitle}
                          </p>
                        </button>
                      );
                    })}
                  </div>

                  {selectedBranch && (
                    <div className="rounded-xl border border-border bg-surface-elevated p-4">
                      <p className="font-editorial text-lg font-semibold text-ink">
                        {selectedBranch.title}
                      </p>
                      <p className="text-xs text-ink-muted">
                        {selectedBranch.subtitle}
                      </p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {selectedBranch.items.map((item) => (
                          <span
                            key={item}
                            className="rounded-lg border border-border bg-surface px-3 py-1 text-xs font-medium text-ink"
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
