import React from "react";
import {
  getAdminPreviewState,
  getPortfolioSnapshot,
} from "@/lib/data/repository";
import { ProjectsClient } from "@/components/projects/ProjectsClient";

export const metadata = {
  title: "Projects",
  description:
    "Public build log of active research engineering systems and completed pipelines by Akash Chaurasia.",
};

export const dynamic = "force-dynamic";

export default async function ProjectsPage() {
  const { previewHidden } = await getAdminPreviewState();
  const snapshot = await getPortfolioSnapshot({ includeHidden: previewHidden });

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
      <header className="max-w-3xl space-y-3">
        <p className="font-mono text-xs uppercase tracking-widest text-accent">
          The Workshop
        </p>
        <h1 className="font-editorial text-4xl font-semibold text-ink">
          Public Build Log
        </h1>
        <p className="text-sm leading-relaxed text-ink-muted sm:text-base">
          Active tools on the build bench alongside shipped research workflows
          and public repositories.
        </p>
      </header>

      <section className="mt-10">
        <ProjectsClient projects={snapshot.projects} />
      </section>
    </div>
  );
}
