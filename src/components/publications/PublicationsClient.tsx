"use client";

import React, { useMemo, useState } from "react";
import {
  Check,
  Code2,
  Copy,
  Database,
  FileText,
  Presentation,
  Quote,
  X,
} from "lucide-react";
import type { PublicationItem, PublicationStatus } from "@/types/portfolio";

const STATUS_BADGE: Record<
  PublicationStatus,
  { label: string; className: string }
> = {
  published: {
    label: "Published",
    className:
      "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20",
  },
  preprint: {
    label: "Preprint",
    className:
      "bg-sky-500/10 text-sky-700 dark:text-sky-400 border-sky-500/20",
  },
  under_review: {
    label: "Under Review",
    className:
      "bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 border-indigo-500/20",
  },
  in_preparation: {
    label: "Manuscript in Preparation",
    className:
      "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20",
  },
};

function renderAuthors(authorsText: string, match: string) {
  if (!match || !authorsText.includes(match)) {
    return <span>{authorsText}</span>;
  }
  const parts = authorsText.split(match);
  return (
    <span>
      {parts.map((part, i) => (
        <React.Fragment key={i}>
          {part}
          {i < parts.length - 1 && (
            <strong className="font-semibold text-ink underline decoration-accent/40 underline-offset-4">
              {match}
            </strong>
          )}
        </React.Fragment>
      ))}
    </span>
  );
}

export function PublicationsClient({
  publications,
}: {
  publications: PublicationItem[];
}) {
  const [activeTab, setActiveTab] = useState<string>("all");
  const [bibtexModal, setBibtexModal] = useState<PublicationItem | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Dynamically generate tabs ONLY for categories/statuses with >0 items
  const tabs = useMemo(() => {
    const list: { key: string; label: string }[] = [
      { key: "all", label: `All (${publications.length})` },
    ];
    const publishedCount = publications.filter(
      (p) => p.category === "paper" && p.status === "published"
    ).length;
    const pipelineCount = publications.filter(
      (p) =>
        p.category === "paper" &&
        (p.status === "in_preparation" || p.status === "under_review")
    ).length;
    const preprintCount = publications.filter(
      (p) => p.status === "preprint"
    ).length;
    const patentCount = publications.filter(
      (p) => p.category === "patent"
    ).length;
    const talkCount = publications.filter((p) => p.category === "talk").length;
    const datasetCount = publications.filter(
      (p) => p.category === "dataset"
    ).length;

    if (publishedCount > 0)
      list.push({ key: "published", label: `Published (${publishedCount})` });
    if (pipelineCount > 0)
      list.push({
        key: "pipeline",
        label: `Manuscripts in Preparation (${pipelineCount})`,
      });
    if (preprintCount > 0)
      list.push({ key: "preprint", label: `Preprints (${preprintCount})` });
    if (patentCount > 0)
      list.push({ key: "patent", label: `Patents (${patentCount})` });
    if (talkCount > 0)
      list.push({ key: "talk", label: `Invited Talks (${talkCount})` });
    if (datasetCount > 0)
      list.push({ key: "dataset", label: `Open Datasets (${datasetCount})` });

    return list;
  }, [publications]);

  const filtered = publications.filter((p) => {
    if (activeTab === "all") return true;
    if (activeTab === "published")
      return p.category === "paper" && p.status === "published";
    if (activeTab === "pipeline")
      return (
        p.category === "paper" &&
        (p.status === "in_preparation" || p.status === "under_review")
      );
    if (activeTab === "preprint") return p.status === "preprint";
    return p.category === activeTab;
  });

  const handleCopyBibtex = async (pub: PublicationItem) => {
    try {
      await navigator.clipboard.writeText(pub.bibtex);
      setCopiedId(pub.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Ignore
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Publication categories">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              activeTab === tab.key
                ? "border-accent bg-accent-soft text-accent"
                : "border-border bg-surface text-ink-muted hover:text-ink"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {filtered.map((pub) => {
          const badge = STATUS_BADGE[pub.status];
          return (
            <article key={pub.id} className="academic-card p-6">
              <div className="flex flex-col gap-5 sm:flex-row">
                {pub.figure_url && (
                  <div className="shrink-0 sm:w-44">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={pub.figure_url}
                      alt={`Figure for ${pub.title}`}
                      className="h-28 w-full rounded-lg border border-border object-cover"
                    />
                  </div>
                )}

                <div className="flex-1 space-y-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold ${badge.className}`}
                    >
                      {badge.label}
                    </span>
                    <span className="font-mono text-xs text-ink-muted">
                      {pub.venue} · {pub.year}
                    </span>
                  </div>

                  <h2 className="font-editorial text-xl font-semibold text-ink">
                    {pub.title}
                  </h2>

                  <p className="text-sm text-ink-muted">
                    {renderAuthors(pub.authors_text, pub.self_name_bold_match)}
                  </p>

                  <p className="text-sm leading-relaxed text-ink-muted">
                    {pub.takeaway}
                  </p>

                  <div className="flex flex-wrap items-center gap-2 pt-2">
                    {pub.pdf_url && (
                      <a
                        href={pub.pdf_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface-elevated px-3 py-1.5 text-xs font-medium text-ink hover:border-accent"
                      >
                        <FileText className="h-3.5 w-3.5 text-accent" />
                        PDF
                      </a>
                    )}
                    {pub.code_url && (
                      <a
                        href={pub.code_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface-elevated px-3 py-1.5 text-xs font-medium text-ink hover:border-accent"
                      >
                        <Code2 className="h-3.5 w-3.5 text-accent" />
                        Code
                      </a>
                    )}
                    {pub.dataset_url && (
                      <a
                        href={pub.dataset_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface-elevated px-3 py-1.5 text-xs font-medium text-ink hover:border-accent"
                      >
                        <Database className="h-3.5 w-3.5 text-accent" />
                        Dataset
                      </a>
                    )}
                    {pub.slides_url && (
                      <a
                        href={pub.slides_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface-elevated px-3 py-1.5 text-xs font-medium text-ink hover:border-accent"
                      >
                        <Presentation className="h-3.5 w-3.5 text-accent" />
                        Slides
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => setBibtexModal(pub)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface-elevated px-3 py-1.5 text-xs font-medium text-ink hover:border-accent"
                    >
                      <Quote className="h-3.5 w-3.5 text-accent" />
                      BibTeX
                    </button>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* BibTeX Modal */}
      {bibtexModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="BibTeX Citation"
        >
          <div className="academic-card w-full max-w-xl p-6 shadow-editorial-dark">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-xs text-accent">BibTeX Citation</p>
                <h3 className="mt-1 font-editorial text-lg font-semibold text-ink">
                  {bibtexModal.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setBibtexModal(null)}
                aria-label="Close BibTeX dialog"
                className="rounded-lg border border-border p-1.5 text-ink-muted hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <pre className="mt-4 overflow-x-auto rounded-xl border border-border bg-surface-elevated p-4 font-mono text-xs leading-relaxed text-ink">
              {bibtexModal.bibtex}
            </pre>

            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => handleCopyBibtex(bibtexModal)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-white dark:text-slate-950"
              >
                {copiedId === bibtexModal.id ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copy BibTeX
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
