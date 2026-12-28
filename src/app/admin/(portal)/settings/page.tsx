import React from "react";
import { getPortfolioSnapshot } from "@/lib/data/repository";
import { AdminSettingsClient } from "@/components/admin/AdminSettingsClient";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const snapshot = await getPortfolioSnapshot({ includeHidden: true });
  return <AdminSettingsClient initialProfile={snapshot.profile} />;
}
