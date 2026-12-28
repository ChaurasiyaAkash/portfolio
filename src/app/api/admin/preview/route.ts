import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/supabase/admin-auth";
import { ADMIN_PREVIEW_COOKIE } from "@/lib/data/repository";

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: { enabled?: boolean };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const res = NextResponse.json({ previewHidden: Boolean(body.enabled) });
  res.cookies.set(ADMIN_PREVIEW_COOKIE, body.enabled ? "1" : "0", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 12,
  });
  return res;
}
