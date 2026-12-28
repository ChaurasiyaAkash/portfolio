"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Download, Inbox } from "lucide-react";
import type { ContactMessage, ContactStatus } from "@/types/portfolio";
import { adminMutate } from "@/lib/admin/api";

export function AdminInboxClient({
  initialMessages,
}: {
  initialMessages: ContactMessage[];
}) {
  const router = useRouter();
  const [messages, setMessages] = useState(initialMessages);
  const [purposeFilter, setPurposeFilter] = useState("all");

  const filtered = messages.filter((m) =>
    purposeFilter === "all" ? true : m.purpose === purposeFilter
  );

  const updateStatus = async (id: string, status: ContactStatus) => {
    setMessages((prev) =>
      prev.map((m) => (m.id === id ? { ...m, status } : m))
    );
    await adminMutate({
      table: "contact_messages",
      action: "update",
      idValue: id,
      payload: { status },
    });
    router.refresh();
  };

  const exportCsv = () => {
    const header = ["id", "name", "email", "purpose", "status", "created_at", "message"];
    const rows = filtered.map((m) =>
      [m.id, m.name, m.email, m.purpose, m.status, m.created_at, m.message]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(",")
    );
    const csv = [header.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `portfolio-inbox-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-accent">
            Submissions
          </p>
          <h1 className="font-editorial text-3xl font-semibold text-ink">
            Contact Inbox
          </h1>
        </div>
        <button
          type="button"
          onClick={exportCsv}
          className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface px-4 py-2 text-xs font-semibold text-ink hover:border-accent"
        >
          <Download className="h-3.5 w-3.5 text-accent" />
          Export CSV
        </button>
      </header>

      <div className="flex flex-wrap gap-2">
        {[
          "all",
          "PhD Supervision",
          "Research Collaboration",
          "Teaching",
          "General",
        ].map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => setPurposeFilter(p)}
            className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${
              purposeFilter === p
                ? "border-accent bg-accent-soft text-accent"
                : "border-border bg-surface text-ink-muted"
            }`}
          >
            {p === "all" ? "All Inquiries" : p}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="academic-card flex flex-col items-center justify-center p-12 text-center">
          <Inbox className="h-8 w-8 text-ink-muted" />
          <p className="mt-3 text-sm font-medium text-ink">
            No messages in this filter
          </p>
          <p className="mt-1 text-xs text-ink-muted">
            Submissions from /contact appear here once saved to Supabase.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((msg) => (
            <div key={msg.id} className="academic-card space-y-2 p-5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-sm font-semibold text-ink">
                    {msg.name}
                  </span>{" "}
                  <span className="font-mono text-ink-muted">
                    ({msg.email})
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-md bg-accent-soft px-2 py-0.5 font-mono text-[11px] text-accent">
                    {msg.purpose}
                  </span>
                  <select
                    value={msg.status}
                    onChange={(e) =>
                      updateStatus(msg.id, e.target.value as ContactStatus)
                    }
                    className="rounded-lg border border-border bg-bg px-2 py-1 font-mono text-[11px] text-ink"
                  >
                    <option value="unread">unread</option>
                    <option value="read">read</option>
                    <option value="replied">replied</option>
                  </select>
                </div>
              </div>
              <p className="text-sm leading-relaxed text-ink">{msg.message}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
