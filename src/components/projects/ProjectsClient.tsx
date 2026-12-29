"use client";

import React, { useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import {
  ExternalLink,
  FileText,
  Github,
  PlayCircle,
  Wrench,
  Hammer,
  CheckCircle2,
} from "lucide-react";
import type { ProjectItem, PublicationItem } from "@/types/portfolio";
import { usePortfolio } from "@/components/providers/PortfolioProvider";
import { buildArchiveBooks } from "@/lib/projects/archiveBooks";

const FolioProjectsArchive = dynamic(
  () =>
    import("@/components/projects/FolioProjectsArchive").then(
      (mod) => mod.FolioProjectsArchive
    ),
  { ssr: false }
);

type FilterKey = "all" | "running" | "completed" | "tools";

export function ProjectsClient({
  projects,
  publications = [],
}: {
  projects: ProjectItem[];
  publications?: PublicationItem[];
}) {
  const { viewMode, prefersReducedMotion } = usePortfolio();
  const show3D = viewMode === "3d" && !prefersReducedMotion;
  const [filter, setFilter] = useState<FilterKey>("all");

  if (show3D) {
    const books = buildArchiveBooks(projects, publications);
    return <FolioProjectsArchive books={books} />;
  }

  const filtered = projects.filter((p) => {
    if (filter === "all") return true;
    if (filter === "running") return p.status === "running";
    if (filter === "completed") return p.status === "completed";
    return p.category === "tools";
  });

  const running = filtered.filter((p) => p.status === "running");
  const shipped = filtered.filter((p) => p.status === "completed");

  const filters: { key: FilterKey; label: string }[] = [
    { key: "all", label: "All" },
    { key: "running", label: "Currently Building" },
    { key: "completed", label: "Completed" },
    { key: "tools", label: "Tools & Pipelines" },
  ];

  const renderCard = (proj: ProjectItem) => (
    <article key={proj.id} className="academic-card flex flex-col justify-between p-6">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-mono text-[11px] font-semibold ${
              proj.status === "running"
                ? "bg-accent-soft text-accent"
                : "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
            }`}
          >
            {proj.status === "running" ? (
              <Hammer className="h-3 w-3" />
            ) : (
              <CheckCircle2 className="h-3 w-3" />
            )}
            {proj.stage_label}
          </span>
          {proj.category === "tools" && (
            <span className="inline-flex items-center gap-1 font-mono text-[11px] text-ink-muted">
              <Wrench className="h-3 w-3" /> Pipeline
            </span>
          )}
        </div>

        <div>
          <h3 className="font-editorial text-xl font-semibold text-ink">
            {proj.title}
          </h3>
          <p className="mt-2 text-xs font-medium uppercase tracking-wider text-ink-muted">
            Problem
          </p>
          <p className="mt-1 text-sm text-ink-muted">{proj.problem}</p>
        </div>

        {proj.status === "running" && (
          <div className="space-y-1.5">
            <div className="flex justify-between font-mono text-xs">
              <span className="text-ink-muted">Build Progress</span>
              <span className="font-semibold text-accent">
                {proj.progress_pct}%
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-surface-elevated">
              <div
                className="h-full rounded-full bg-accent transition-all"
                style={{ width: `${proj.progress_pct}%` }}
              />
            </div>
          </div>
        )}

        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-ink-muted">
            Outcome &amp; Impact
          </p>
          <p className="mt-1 text-sm text-ink">{proj.result_impact}</p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {proj.stack_tags.map((tag) => (
            <span
              key={tag}
              className="rounded-md border border-border bg-surface-elevated px-2 py-0.5 font-mono text-[11px] text-ink-muted"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>

      {(proj.github_url || proj.demo_url || proj.video_url || proj.paper_url) && (
        <div className="mt-5 flex flex-wrap gap-2 border-t border-border pt-4">
          {proj.github_url && (
            <a
              href={proj.github_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface-elevated px-3 py-1.5 text-xs font-medium text-ink hover:border-accent"
            >
              <Github className="h-3.5 w-3.5 text-accent" />
              GitHub
            </a>
          )}
          {proj.demo_url && (
            <a
              href={proj.demo_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface-elevated px-3 py-1.5 text-xs font-medium text-ink hover:border-accent"
            >
              <ExternalLink className="h-3.5 w-3.5 text-accent" />
              Live Demo
            </a>
          )}
          {proj.video_url && (
            <a
              href={proj.video_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface-elevated px-3 py-1.5 text-xs font-medium text-ink hover:border-accent"
            >
              <PlayCircle className="h-3.5 w-3.5 text-accent" />
              Walkthrough
            </a>
          )}
          {proj.paper_url && (
            <Link
              href={proj.paper_url}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface-elevated px-3 py-1.5 text-xs font-medium text-ink hover:border-accent"
            >
              <FileText className="h-3.5 w-3.5 text-accent" />
              Related Paper
            </Link>
          )}
        </div>
      )}
    </article>
  );

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-12 sm:px-6 lg:py-16">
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

      <div className="flex flex-wrap gap-2">
        {filters.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setFilter(item.key)}
            className={`rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              filter === item.key
                ? "border-accent bg-accent-soft text-accent"
                : "border-border bg-surface text-ink-muted hover:text-ink"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {running.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <Hammer className="h-4 w-4 text-accent" />
            <h2 className="font-editorial text-2xl font-semibold text-ink">
              Active Build Bench
            </h2>
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            {running.map(renderCard)}
          </div>
        </section>
      )}

      {shipped.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
            <h2 className="font-editorial text-2xl font-semibold text-ink">
              Shipped Bench
            </h2>
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            {shipped.map(renderCard)}
          </div>
        </section>
      )}
    </div>
  );
}
