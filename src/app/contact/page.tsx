import React from "react";
import {
  getAdminPreviewState,
  getPortfolioSnapshot,
} from "@/lib/data/repository";
import { ContactFormClient } from "@/components/contact/ContactFormClient";

export const metadata = {
  title: "Contact",
  description:
    "Contact Akash Chaurasia for July 2027 PhD supervision, research collaborations, or teaching inquiries.",
};

export const dynamic = "force-dynamic";

export default async function ContactPage() {
  const { previewHidden } = await getAdminPreviewState();
  const snapshot = await getPortfolioSnapshot({ includeHidden: previewHidden });

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:py-16">
      <header className="max-w-2xl space-y-3">
        <p className="font-mono text-xs uppercase tracking-widest text-accent">
          Reach Out
        </p>
        <h1 className="font-editorial text-4xl font-semibold text-ink">
          Contact &amp; Academic Identity
        </h1>
        <p className="text-sm leading-relaxed text-ink-muted sm:text-base">
          Available for discussions regarding July 2027 PhD supervision,
          joint research manuscripts, and technical collaborations.
        </p>
      </header>

      <section className="mt-10">
        <ContactFormClient profile={snapshot.profile} />
      </section>
    </div>
  );
}
