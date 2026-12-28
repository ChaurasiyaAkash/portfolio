import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/supabase/admin-auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const ALLOWED_TABLES = new Set([
  "profile_settings",
  "site_sections",
  "news_items",
  "education_milestones",
  "research_domains",
  "publications",
  "projects",
  "experience_items",
  "writing_items",
  "cv_versions",
  "contact_messages",
]);

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Supabase is not configured" },
      { status: 503 }
    );
  }

  let body: {
    table?: string;
    action?: "upsert" | "insert" | "update" | "delete";
    payload?: Record<string, unknown>;
    idField?: string;
    idValue?: string;
  };

  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { table, action, payload, idField = "id", idValue } = body;
  if (!table || !ALLOWED_TABLES.has(table) || !action) {
    return NextResponse.json({ error: "Invalid table or action" }, { status: 400 });
  }

  if (action === "delete") {
    if (!idValue) {
      return NextResponse.json({ error: "Missing idValue" }, { status: 400 });
    }
    const { error } = await supabase.from(table).delete().eq(idField, idValue);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json({ ok: true });
  }

  if (!payload) {
    return NextResponse.json({ error: "Missing payload" }, { status: 400 });
  }

  if (action === "insert") {
    const { data, error } = await supabase.from(table).insert(payload).select().single();
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true, data });
  }

  if (action === "update") {
    if (!idValue) {
      return NextResponse.json({ error: "Missing idValue" }, { status: 400 });
    }
    const { data, error } = await supabase
      .from(table)
      .update(payload)
      .eq(idField, idValue)
      .select()
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true, data });
  }

  // upsert
  const { data, error } = await supabase.from(table).upsert(payload).select().single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true, data });
}
