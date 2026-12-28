import React from "react";
import {
  getAdminPreviewState,
  getPortfolioSnapshot,
} from "@/lib/data/repository";
import { EducationTimelineClient } from "@/components/education/EducationTimelineClient";

export const metadata = {
  title: "Education Timeline",
  description:
    "Academic progression from B.Tech IT (8.75 GPA) and GATE 2025 (Score 605, AIR 3050) to M.Tech CSE at NIT Delhi (9.15 CGPA) and July 2027 PhD trajectory.",
};

export const dynamic = "force-dynamic";

export default async function EducationPage() {
  const { previewHidden } = await getAdminPreviewState();
  const snapshot = await getPortfolioSnapshot({ includeHidden: previewHidden });

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
      <header className="max-w-3xl space-y-3">
        <p className="font-mono text-xs uppercase tracking-widest text-accent">
          The Walking Path
        </p>
        <h1 className="font-editorial text-4xl font-semibold text-ink">
          Education &amp; Academic Trajectory
        </h1>
        <p className="text-sm leading-relaxed text-ink-muted sm:text-base">
          An interactive progression across foundational engineering, national
          benchmarking, postgraduate research at NIT Delhi, and the July 2027
          doctoral horizon.
        </p>
      </header>

      <section className="mt-10">
        <EducationTimelineClient milestones={snapshot.education} />
      </section>
    </div>
  );
}
