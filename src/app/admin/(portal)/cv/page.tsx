import React from "react";
import { getPortfolioSnapshot } from "@/lib/data/repository";
import { AdminCvClient } from "@/components/admin/AdminCvClient";

export const dynamic = "force-dynamic";

export default async function AdminCvPage() {
  const snapshot = await getPortfolioSnapshot({ includeHidden: true });
  return <AdminCvClient initialVersions={snapshot.cvVersions} />;
}
