import React from "react";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/supabase/admin-auth";
import { getAdminPreviewState } from "@/lib/data/repository";
import { AdminSidebarShell } from "@/components/admin/AdminSidebarShell";

export const dynamic = "force-dynamic";

export default async function AdminPortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const { previewHidden } = await getAdminPreviewState();

  return (
    <AdminSidebarShell
      userEmail={session.email ?? "Admin"}
      initialPreviewHidden={previewHidden}
    >
      {children}
    </AdminSidebarShell>
  );
}
