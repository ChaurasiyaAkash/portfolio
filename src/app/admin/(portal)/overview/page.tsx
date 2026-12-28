import React from "react";
import { getPortfolioSnapshot } from "@/lib/data/repository";
import { getAnalyticsSummary } from "@/lib/analytics/adapter";
import { AdminOverviewClient } from "@/components/admin/AdminOverviewClient";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const [snapshot, analytics] = await Promise.all([
    getPortfolioSnapshot({ includeHidden: true }),
    getAnalyticsSummary(),
  ]);

  return (
    <AdminOverviewClient
      analytics={analytics}
      counts={{
        publications: snapshot.publications.length,
        projects: snapshot.projects.length,
        unreadMessages: snapshot.messages.filter((m) => m.status === "unread")
          .length,
        liveSections: Object.values(snapshot.siteSections).filter(
          (s) => s.visible && s.status === "live"
        ).length,
      }}
    />
  );
}
