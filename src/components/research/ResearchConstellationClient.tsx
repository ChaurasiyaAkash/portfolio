"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Network } from "lucide-react";
import type { PublicationItem, ResearchDomain } from "@/types/portfolio";

export function ResearchConstellationClient({
  domains,
  publications,
}: {
  domains: ResearchDomain[];
  publications: PublicationItem[];
}) {
  const [selectedSlug, setSelectedSlug] = useState<string>(
    domains[0]?.slug ?? ""
  );

  const selectedDomain =
    domains.find((d) => d.slug === selectedSlug) ?? domains[0];

  const linkedPapers = publications.filter(
    (pub) =>
      pub.domain_slugs.includes(selectedSlug) ||
      selectedDomain?.related_paper_ids.includes(pub.id)
  );

  // Compute radial SVG coordinates for interactive domain-to-paper constellation
  const centerX = 320;
  const centerY = 170;
  const radius = 122;

  return (
    <div className="space-y-8">
      {/* Interactive SVG Constellation Map */}
      <div className="academic-card p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Network className="h-4 w-4 text-accent" />
            <h2 className="font-editorial text-xl font-semibold text-ink">
              Interactive Domain-to-Output Constellation
            </h2>
          </div>
          <span className="font-mono text-xs text-ink-muted">
            Click a node to filter linked manuscripts
          </span>
        </div>

        <div className="grid items-center gap-6 lg:grid-cols-12">
          <div className="overflow-hidden rounded-xl border border-border bg-surface-elevated p-2 lg:col-span-7">
            <svg
              viewBox="0 0 640 340"
              className="h-auto w-full"
              role="img"
              aria-label="Research domains constellation graph"
            >
              {/* Connecting edges */}
              {domains.map((dom, idx) => {
                const angle = (idx / Math.max(domains.length, 1)) * Math.PI * 2 - Math.PI / 2;
                const x = centerX + Math.cos(angle) * (radius + 65);
                const y = centerY + Math.sin(angle) * radius;
                const active = dom.slug === selectedSlug;

                return (
                  <line
                    key={`edge-${dom.id}`}
                    x1={centerX}
                    y1={centerY}
                    x2={x}
                    y2={y}
                    stroke={active ? "var(--accent)" : "var(--border)"}
                    strokeWidth={active ? 2.5 : 1.5}
                    strokeDasharray={active ? undefined : "4 4"}
                  />
                );
              })}

              {/* Center Core Node */}
              <g>
                <circle
                  cx={centerX}
                  cy={centerY}
                  r={42}
                  fill="var(--surface)"
                  stroke="var(--accent)"
                  strokeWidth={2}
                />
                <text
                  x={centerX}
                  y={centerY - 4}
                  textAnchor="middle"
                  fill="var(--ink)"
                  fontSize="11"
                  fontWeight="700"
                >
                  PhD 2027
                </text>
                <text
                  x={centerX}
                  y={centerY + 12}
                  textAnchor="middle"
                  fill="var(--ink-muted)"
                  fontSize="9"
                >
                  Research Core
                </text>
              </g>

              {/* Domain Nodes */}
              {domains.map((dom, idx) => {
                const angle = (idx / Math.max(domains.length, 1)) * Math.PI * 2 - Math.PI / 2;
                const x = centerX + Math.cos(angle) * (radius + 65);
                const y = centerY + Math.sin(angle) * radius;
                const active = dom.slug === selectedSlug;
                const shortLabel =
                  dom.title.length > 24
                    ? `${dom.title.slice(0, 22)}…`
                    : dom.title;

                return (
                  <g
                    key={dom.id}
                    onClick={() => setSelectedSlug(dom.slug)}
                    className="cursor-pointer"
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setSelectedSlug(dom.slug);
                      }
                    }}
                  >
                    <rect
                      x={x - 86}
                      y={y - 20}
                      width={172}
                      height={40}
                      rx={10}
                      fill={active ? "var(--accent)" : "var(--surface)"}
                      stroke={active ? "var(--accent)" : "var(--border)"}
                      strokeWidth={1.5}
                    />
                    <text
                      x={x}
                      y={y + 4}
                      textAnchor="middle"
                      fill={active ? "#ffffff" : "var(--ink)"}
                      fontSize="10.5"
                      fontWeight="600"
                    >
                      {shortLabel}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="space-y-4 lg:col-span-5">
            {selectedDomain && (
              <div className="rounded-xl border border-border bg-surface-elevated p-5">
                <p className="font-mono text-xs uppercase tracking-wider text-accent">
                  Selected Domain
                </p>
                <h3 className="mt-1 font-editorial text-xl font-semibold text-ink">
                  {selectedDomain.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                  {selectedDomain.summary}
                </p>

                <div className="mt-4 space-y-2 border-t border-border pt-4">
                  <p className="font-mono text-xs font-semibold text-ink">
                    Linked Outputs ({linkedPapers.length})
                  </p>
                  {linkedPapers.map((paper) => (
                    <Link
                      key={paper.id}
                      href="/publications"
                      className="flex items-center justify-between gap-2 rounded-lg border border-border bg-surface px-3 py-2 text-xs transition-colors hover:border-accent"
                    >
                      <span className="font-medium text-ink">{paper.title}</span>
                      <span className="shrink-0 font-mono text-[10px] text-accent">
                        {paper.status === "published"
                          ? "Published"
                          : "In Prep"}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 6 Active Domain Cards */}
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {domains.map((dom) => {
          const count = publications.filter(
            (p) =>
              p.domain_slugs.includes(dom.slug) ||
              dom.related_paper_ids.includes(p.id)
          ).length;
          const isSelected = dom.slug === selectedSlug;

          return (
            <button
              key={dom.id}
              type="button"
              onClick={() => setSelectedSlug(dom.slug)}
              className={`academic-card flex flex-col justify-between p-6 text-left transition-colors ${
                isSelected ? "border-accent" : "hover:border-accent"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] text-accent">
                    #{dom.slug}
                  </span>
                  <span className="font-mono text-[11px] text-ink-muted">
                    {count} {count === 1 ? "output" : "outputs"}
                  </span>
                </div>
                <h3 className="mt-2 font-editorial text-lg font-semibold text-ink">
                  {dom.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                  {dom.summary}
                </p>
              </div>
              <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-accent">
                <span>Inspect linked work</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
