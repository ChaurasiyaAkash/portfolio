import React from "react";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { AdminLoginClient } from "@/components/admin/AdminLoginClient";

export const metadata = {
  title: "Admin Login",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default function AdminLoginPage() {
  return <AdminLoginClient supabaseConfigured={isSupabaseConfigured()} />;
}
