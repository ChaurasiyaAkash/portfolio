import React from "react";
import {
  getAdminPreviewState,
  getPortfolioSnapshot,
  isSectionLive,
} from "@/lib/data/repository";
import { ResearchConstellationClient } from "@/components/research/ResearchConstellationClient";

export const metadata = {
  title: "Research Areas",
  description:
    "Research constellation connecting Intelligent Transportation Systems, Federated Learning, LLMs/VLMs, YOLOv8-EMA-P2, Remote Sensing, and Scientometrics.",
};

export const dynamic = "force-dynamic";

export default async function ResearchPage() {
  const { previewHidden } = await getAdminPreviewState();
  const snapshot = await getPortfolioSnapshot({ includeHidden: previewHidden });

  const showLabSlot = isSectionLive(
    snapshot.siteSections,
    "phd_lab_affiliation",
    previewHidden
  );
  const showCollabMap = isSectionLive(
    snapshot.siteSections,
    "collaborators_map",
    previewHidden
  );
  const showGrants = isSectionLive(
    snapshot.siteSections,
    "fellowships_grants",
    previewHidden
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
      <header className="max-w-3xl space-y-4">
        <p className="font-mono text-xs uppercase tracking-widest text-accent">
          The Constellation Map
        </p>
        <h1 className="font-editorial text-4xl font-semibold text-ink">
          Research Statement &amp; Areas
        </h1>
        <div className="academic-card p-6">
          <p className="text-sm leading-relaxed text-ink sm:text-base">
            My research investigates reliable, interpretable, and
            resource-conscious machine intelligence across interconnected
            physical and knowledge domains. Specifically, I study how
            decentralized learning (trust-aware Federated Learning), agentic
            reasoning (LLMs and VLMs), and fine-grained perceptual models
            (high-resolution small-object detection and remote-sensing spatial
            analysis) can operate robustly in real-world environments such as
            Intelligent Transportation Systems. Complementing system-building, I
            conduct large-scale scientometric and bibliometric network analyses
            to map structural research frontiers and collaborative evolution.
          </p>
        </div>
      </header>

      <section className="mt-10">
        <ResearchConstellationClient
          domains={snapshot.researchDomains}
          publications={snapshot.publications}
        />
      </section>

      {(showLabSlot || showCollabMap || showGrants) && (
        <section className="mt-12 grid gap-5 md:grid-cols-3">
          {showLabSlot && (
            <div className="academic-card p-5">
              <p className="font-mono text-xs text-accent">Lab / Group</p>
              <h3 className="mt-1 font-editorial text-lg font-semibold text-ink">
                Current Lab Affiliation
              </h3>
              <p className="mt-2 text-xs text-ink-muted">
                {snapshot.profile.seo_meta.phd_banner_text ||
                  "Hidden slot ready in Admin Preview."}
              </p>
            </div>
          )}
          {showCollabMap && (
            <div className="academic-card p-5">
              <p className="font-mono text-xs text-accent">Network</p>
              <h3 className="mt-1 font-editorial text-lg font-semibold text-ink">
                Collaborators Map
              </h3>
              <p className="mt-2 text-xs text-ink-muted">
                Activated via site_sections.collaborators_map.
              </p>
            </div>
          )}
          {showGrants && (
            <div className="academic-card p-5">
              <p className="font-mono text-xs text-accent">Funding</p>
              <h3 className="mt-1 font-editorial text-lg font-semibold text-ink">
                Fellowships &amp; Grants Ledger
              </h3>
              <p className="mt-2 text-xs text-ink-muted">
                Activated via site_sections.fellowships_grants.
              </p>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
