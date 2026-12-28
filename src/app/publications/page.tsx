import React from "react";
import {
  getAdminPreviewState,
  getPortfolioSnapshot,
} from "@/lib/data/repository";
import { PublicationsClient } from "@/components/publications/PublicationsClient";

export const metadata = {
  title: "Publications",
  description:
    "Published papers and manuscripts in preparation by Akash Chaurasia, with BibTeX citations.",
};

export const dynamic = "force-dynamic";

export default async function PublicationsPage() {
  const { previewHidden } = await getAdminPreviewState();
  const snapshot = await getPortfolioSnapshot({ includeHidden: previewHidden });

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
      <header className="max-w-3xl space-y-3">
        <p className="font-mono text-xs uppercase tracking-widest text-accent">
          The Archive Shelf
        </p>
        <h1 className="font-editorial text-4xl font-semibold text-ink">
          Publications &amp; Manuscripts
        </h1>
        <p className="text-sm leading-relaxed text-ink-muted sm:text-base">
          Published articles alongside active manuscripts in preparation. Drafts
          are strictly labeled with their current lifecycle status.
        </p>
      </header>

      <section className="mt-10">
        <PublicationsClient publications={snapshot.publications} />
      </section>
    </div>
  );
}
