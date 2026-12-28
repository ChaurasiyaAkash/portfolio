import { createSupabaseServerClient } from "./server";
import { isSupabaseConfigured } from "./config";

export interface AdminUserSession {
  id: string;
  email: string | null;
}

export async function getAdminSession(): Promise<AdminUserSession | null> {
  if (!isSupabaseConfigured()) {
    return null;
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) return null;

  const allowedEmail = process.env.ADMIN_ALLOWED_EMAIL?.trim().toLowerCase();
  if (allowedEmail && user.email?.toLowerCase() !== allowedEmail) {
    return null;
  }

  return {
    id: user.id,
    email: user.email ?? null,
  };
}

export async function requireAdmin(): Promise<AdminUserSession> {
  const session = await getAdminSession();
  if (!session) {
    throw new Error("Unauthorized: Valid authenticated admin session required.");
  }
  return session;
}
