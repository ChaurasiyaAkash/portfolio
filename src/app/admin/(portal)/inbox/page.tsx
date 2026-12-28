import React from "react";
import { getPortfolioSnapshot } from "@/lib/data/repository";
import { AdminInboxClient } from "@/components/admin/AdminInboxClient";

export const dynamic = "force-dynamic";

export default async function AdminInboxPage() {
  const snapshot = await getPortfolioSnapshot({ includeHidden: true });
  return <AdminInboxClient initialMessages={snapshot.messages} />;
}
