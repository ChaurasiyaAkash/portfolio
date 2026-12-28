import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/supabase/admin-auth";

export const dynamic = "force-dynamic";

export default async function AdminRootPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }
  redirect("/admin/overview");
}
