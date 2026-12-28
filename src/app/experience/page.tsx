import React from "react";
import Link from "next/link";
import { ArrowRight, Briefcase, BookOpen, GraduationCap, Sparkles } from "lucide-react";
import {
  getAdminPreviewState,
  getPortfolioSnapshot,
} from "@/lib/data/repository";
import type { ExperienceCategory } from "@/types/portfolio";

export const metadata = {
  title: "Experience & Milestones",
  description:
    "Teaching assistantship, summer intern mentoring, Edge Computing curriculum design, and academic service at NIT Delhi.",
};

export const dynamic = "force-dynamic";

const CATEGORY_LABELS: Record<ExperienceCategory, string> = {
  teaching: "Teaching Assistantship",
  mentoring: "Research Mentoring",
  curriculum: "Curriculum & Syllabus Design",
  internship: "Industry Internship",
  research_internship: "Research Internship",
  predoc_ra: "Pre-Doc / JRF / RA",
  full_time: "Full-Time Role",
  fellowship: "Fellowship & Scholarship",
  overseas_visit: "Overseas Visiting Stay",
  award: "Award & Distinction",
  peer_review: "Peer-Review Service",
};

export default async function ExperiencePage() {
  const { previewHidden } = await getAdminPreviewState();
  const snapshot = await getPortfolioSnapshot({ includeHidden: previewHidden });

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
      <header className="max-w-3xl space-y-3">
        <p className="font-mono text-xs uppercase tracking-widest text-accent">
          The Stepping Stones
        </p>
        <h1 className="font-editorial text-4xl font-semibold text-ink">
          Experience, Teaching &amp; Academic Service
        </h1>
        <p className="text-sm leading-relaxed text-ink-muted sm:text-base">
          University laboratory instruction, summer intern mentorship, and
          standards-aligned CSE curriculum design at NIT Delhi.
        </p>
      </header>

      {/* Pinned Next Chapter Card */}
      <section className="mt-8">
        <div className="academic-card flex flex-col justify-between gap-4 border-accent/40 bg-accent-soft/30 p-6 sm:flex-row sm:items-center">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-accent">
              <Sparkles className="h-3.5 w-3.5" />
              Next Chapter · Open to Opportunities
            </div>
            <h2 className="font-editorial text-xl font-semibold text-ink">
              Seeking July 2027 Full-Time PhD Supervision &amp; Pre-Doctoral Collaborations
            </h2>
            <p className="text-sm text-ink-muted">
              Open to research collaborations, Pre-Doc / Project RA roles, and
              prospective PhD lab discussions.
            </p>
          </div>
          <Link
            href="/contact"
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-xs font-semibold text-white transition-opacity hover:opacity-90 dark:text-slate-950"
          >
            <span>Get in touch</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>

      {/* Live Vertical Milestone Track */}
      <section className="mt-10 space-y-5 border-l-2 border-border pl-6 sm:pl-8">
        {snapshot.experience.map((item) => (
          <article key={item.id} className="academic-card relative p-6">
            <span className="absolute -left-[33px] top-7 flex h-4 w-4 items-center justify-center rounded-full border-2 border-accent bg-bg sm:-left-[41px]" />

            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-accent">
                {item.category === "teaching" ? (
                  <GraduationCap className="h-3.5 w-3.5" />
                ) : item.category === "curriculum" ? (
                  <BookOpen className="h-3.5 w-3.5" />
                ) : (
                  <Briefcase className="h-3.5 w-3.5" />
                )}
                {CATEGORY_LABELS[item.category]}
              </span>
              <span className="rounded-md border border-border bg-surface-elevated px-2.5 py-0.5 font-mono text-xs text-ink-muted">
                {item.period_label}
              </span>
            </div>

            <h2 className="mt-2 font-editorial text-2xl font-semibold text-ink">
              {item.title}
            </h2>
            <p className="text-sm font-medium text-ink-muted">{item.org}</p>

            <ul className="mt-4 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-ink-muted">
              {item.description_bullets.map((bullet) => (
                <li key={bullet}>{bullet}</li>
              ))}
            </ul>
          </article>
        ))}
      </section>
    </div>
  );
}
