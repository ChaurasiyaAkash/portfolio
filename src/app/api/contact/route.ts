import { NextRequest, NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const RATE_WINDOW_MS = 60_000;
const RATE_MAX_REQUESTS = 5;
const rateLog = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const timestamps = (rateLog.get(ip) ?? []).filter(
    (ts) => now - ts < RATE_WINDOW_MS
  );
  if (timestamps.length >= RATE_MAX_REQUESTS) {
    rateLog.set(ip, timestamps);
    return true;
  }
  timestamps.push(now);
  rateLog.set(ip, timestamps);
  return false;
}

export async function POST(req: NextRequest) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";

  if (isRateLimited(ip)) {
    return NextResponse.json(
      { error: "Too many submissions. Please wait a minute before trying again." },
      { status: 429 }
    );
  }

  let body: {
    name?: string;
    email?: string;
    purpose?: string;
    message?: string;
    website?: string;
  };

  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  // Honeypot check
  if (body.website && body.website.trim().length > 0) {
    return NextResponse.json({ message: "Thank you — your message has been received." });
  }

  const name = body.name?.trim() ?? "";
  const email = body.email?.trim() ?? "";
  const purpose = body.purpose?.trim() ?? "General";
  const message = body.message?.trim() ?? "";

  if (name.length < 2 || !email.includes("@") || message.length < 10) {
    return NextResponse.json(
      { error: "Please provide a valid name, email, and message (at least 10 characters)." },
      { status: 400 }
    );
  }

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const { error } = await supabase.from("contact_messages").insert({
        name,
        email,
        purpose,
        message,
        status: "unread",
      });
      if (error) {
        return NextResponse.json(
          { error: "Failed to persist inquiry. Please try again later." },
          { status: 500 }
        );
      }
      return NextResponse.json({
        message: "Thank you — your message has been saved to Akash's inbox.",
      });
    }
  }

  return NextResponse.json({
    message:
      "Message validated (running in local seed preview mode; configure Supabase env vars to persist messages).",
  });
}
