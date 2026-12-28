import React from "react";
import { getPortfolioSnapshot } from "@/lib/data/repository";
import { AdminPublicationsClient } from "@/components/admin/AdminPublicationsClient";

export const dynamic = "force-dynamic";

export default async function AdminPublicationsPage() {
  const snapshot = await getPortfolioSnapshot({ includeHidden: true });
  return <AdminPublicationsClient initialPublications={snapshot.publications} />;
}
