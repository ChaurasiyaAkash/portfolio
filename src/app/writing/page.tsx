import React from "react";
import {
  getAdminPreviewState,
  getPortfolioSnapshot,
} from "@/lib/data/repository";
import { WritingClient } from "@/components/writing/WritingClient";

export const metadata = {
  title: "Writing & Ekta",
  description:
    "Ekta chronological AI encyclopedia chapters, Deep Learning Google Colab notebooks, and Draw.io visual architecture explainers.",
};

export const dynamic = "force-dynamic";

export default async function WritingPage() {
  const { previewHidden } = await getAdminPreviewState();
  const snapshot = await getPortfolioSnapshot({ includeHidden: previewHidden });

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
      <header className="max-w-3xl space-y-3">
        <p className="font-mono text-xs uppercase tracking-widest text-accent">
          The Living Library
        </p>
        <h1 className="font-editorial text-4xl font-semibold text-ink">
          Knowledge Base, Notebooks &amp; Ekta
        </h1>
        <p className="text-sm leading-relaxed text-ink-muted sm:text-base">
          Structured shelves spanning the <em>Ekta</em> encyclopedia
          (Theory → Mathematics → Code), university Deep Learning Colab
          notebooks, and architectural visual explainers.
        </p>
      </header>

      <section className="mt-10">
        <WritingClient items={snapshot.writing} />
      </section>
    </div>
  );
}
