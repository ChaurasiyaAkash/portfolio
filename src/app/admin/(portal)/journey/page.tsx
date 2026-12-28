import React from "react";
import { getPortfolioSnapshot } from "@/lib/data/repository";
import { AdminJourneyClient } from "@/components/admin/AdminJourneyClient";

export const dynamic = "force-dynamic";

export default async function AdminJourneyPage() {
  const snapshot = await getPortfolioSnapshot({ includeHidden: true });
  return (
    <AdminJourneyClient
      initialEducation={snapshot.education}
      initialSections={snapshot.siteSections}
      initialExperience={snapshot.experience}
      initialNews={snapshot.news}
    />
  );
}
