import React from "react";
import { getPortfolioSnapshot } from "@/lib/data/repository";
import { AdminProjectsClient } from "@/components/admin/AdminProjectsClient";

export const dynamic = "force-dynamic";

export default async function AdminProjectsPage() {
  const snapshot = await getPortfolioSnapshot({ includeHidden: true });
  return <AdminProjectsClient initialProjects={snapshot.projects} />;
}
