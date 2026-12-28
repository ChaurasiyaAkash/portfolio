"use client";

import React, { useState } from "react";
import { FileDown, Printer } from "lucide-react";
import type { CvVersion, PortfolioSnapshot } from "@/types/portfolio";

export function CvViewerClient({
  snapshot,
  academicCv,
  industryResume,
  showDualToggle,
}: {
  snapshot: PortfolioSnapshot;
  academicCv: CvVersion | null;
  industryResume: CvVersion | null;
  showDualToggle: boolean;
}) {
  const [docMode, setDocMode] = useState<"academic_cv" | "industry_resume">(
    "academic_cv"
  );

  const activeDoc =
    docMode === "industry_resume" && industryResume ? industryResume : academicCv;

  const hasPdf = Boolean(activeDoc?.file_url);

  return (
    <div className="space-y-8">
      <header className="no-print flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end">
        <div className="space-y-2">
          <p className="font-mono text-xs uppercase tracking-widest text-accent">
            The Official Dossier
          </p>
          <h1 className="font-editorial text-4xl font-semibold text-ink">
            Curriculum Vitae
          </h1>
          <p className="text-sm text-ink-muted">
            {activeDoc
              ? `Version ${activeDoc.version_tag} · Updated ${new Date(
                  activeDoc.updated_at
                ).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                })}`
              : "Live structured HTML Academic CV synced from portfolio records."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {showDualToggle && (
            <div className="inline-flex rounded-xl border border-border bg-surface p-1">
              <button
                type="button"
                onClick={() => setDocMode("academic_cv")}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                  docMode === "academic_cv"
                    ? "bg-accent text-white dark:text-slate-950"
                    : "text-ink-muted"
                }`}
              >
                Academic CV
              </button>
              <button
                type="button"
                onClick={() => setDocMode("industry_resume")}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                  docMode === "industry_resume"
                    ? "bg-accent text-white dark:text-slate-950"
                    : "text-ink-muted"
                }`}
              >
                Industry Resume
              </button>
            </div>
          )}

          {hasPdf && activeDoc?.file_url ? (
            <a
              href={activeDoc.file_url}
              download
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-xs font-semibold text-white transition-opacity hover:opacity-90 dark:text-slate-950"
            >
              <FileDown className="h-4 w-4" />
              Download PDF
            </a>
          ) : (
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-xs font-semibold text-white transition-opacity hover:opacity-90 dark:text-slate-950"
            >
              <Printer className="h-4 w-4" />
              Export / Print PDF
            </button>
          )}
        </div>
      </header>

      {/* Embedded PDF viewer ONLY when a real PDF URL exists */}
      {hasPdf && activeDoc?.file_url && (
        <section className="no-print academic-card overflow-hidden p-3">
          <iframe
            src={activeDoc.file_url}
            title={activeDoc.label}
            className="h-[720px] w-full rounded-lg border border-border bg-white"
          />
        </section>
      )}

      {/* Always-available Live Printable HTML Academic CV */}
      <article className="academic-card space-y-8 p-6 sm:p-10">
        <div className="border-b border-border pb-6">
          <h2 className="font-editorial text-3xl font-semibold text-ink">
            {snapshot.profile.name}
          </h2>
          <p className="mt-1 text-sm font-medium text-ink-muted">
            {snapshot.profile.headline}
          </p>
          <p className="mt-2 font-mono text-xs text-ink-muted">
            {snapshot.profile.location} · GitHub:{" "}
            {snapshot.profile.social_links.github}
            {snapshot.profile.public_email
              ? ` · ${snapshot.profile.public_email}`
              : ""}
          </p>
        </div>

        {/* Education */}
        <section className="space-y-3">
          <h3 className="font-mono text-xs font-semibold uppercase tracking-widest text-accent">
            Education &amp; Academic Milestones
          </h3>
          <div className="space-y-3">
            {snapshot.education.map((edu) => (
              <div
                key={edu.id}
                className="flex flex-col justify-between gap-1 border-b border-border/60 pb-2.5 last:border-b-0 sm:flex-row"
              >
                <div>
                  <p className="text-sm font-semibold text-ink">{edu.title}</p>
                  <p className="text-xs text-ink-muted">
                    {edu.institution}
                    {edu.board_or_affiliation
                      ? ` (${edu.board_or_affiliation})`
                      : ""}
                  </p>
                </div>
                <div className="text-left font-mono text-xs text-ink-muted sm:text-right">
                  <p>{edu.year_label}</p>
                  {edu.score_label && (
                    <p className="font-semibold text-accent">
                      {edu.score_label}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Research Areas */}
        <section className="space-y-3">
          <h3 className="font-mono text-xs font-semibold uppercase tracking-widest text-accent">
            Research Interests
          </h3>
          <div className="flex flex-wrap gap-2">
            {snapshot.researchDomains.map((dom) => (
              <span
                key={dom.id}
                className="rounded-lg border border-border bg-surface-elevated px-3 py-1 text-xs font-medium text-ink"
              >
                {dom.title}
              </span>
            ))}
          </div>
        </section>

        {/* Publications */}
        <section className="space-y-3">
          <h3 className="font-mono text-xs font-semibold uppercase tracking-widest text-accent">
            Publications &amp; Manuscripts
          </h3>
          <ul className="space-y-2.5 text-sm">
            {snapshot.publications.map((pub) => (
              <li key={pub.id} className="leading-relaxed text-ink">
                <span className="font-semibold">{pub.title}</span> —{" "}
                <span className="text-ink-muted">{pub.authors_text}</span> (
                {pub.venue}, {pub.year}){" "}
                <span className="font-mono text-[11px] text-accent">
                  [
                  {pub.status === "published"
                    ? "Published"
                    : pub.status === "in_preparation"
                    ? "Manuscript in Preparation"
                    : pub.status === "under_review"
                    ? "Under Review"
                    : "Preprint"}
                  ]
                </span>
              </li>
            ))}
          </ul>
        </section>

        {/* Teaching & Experience */}
        <section className="space-y-3">
          <h3 className="font-mono text-xs font-semibold uppercase tracking-widest text-accent">
            Teaching, Mentoring &amp; Academic Service
          </h3>
          <div className="space-y-4">
            {snapshot.experience.map((exp) => (
              <div key={exp.id}>
                <div className="flex flex-wrap justify-between gap-2">
                  <p className="text-sm font-semibold text-ink">
                    {exp.title} — {exp.org}
                  </p>
                  <span className="font-mono text-xs text-ink-muted">
                    {exp.period_label}
                  </span>
                </div>
                <ul className="mt-1 list-disc space-y-1 pl-5 text-xs text-ink-muted">
                  {exp.description_bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* Projects */}
        <section className="space-y-3">
          <h3 className="font-mono text-xs font-semibold uppercase tracking-widest text-accent">
            Selected Technical Projects
          </h3>
          <ul className="space-y-2 text-sm">
            {snapshot.projects.map((proj) => (
              <li key={proj.id} className="text-ink-muted">
                <strong className="text-ink">{proj.title}:</strong>{" "}
                {proj.result_impact}
              </li>
            ))}
          </ul>
        </section>
      </article>
    </div>
  );
}
