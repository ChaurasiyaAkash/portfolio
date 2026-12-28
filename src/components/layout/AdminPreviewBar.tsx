"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, ShieldCheck } from "lucide-react";

export function AdminPreviewBar({
  initialPreviewHidden,
}: {
  initialPreviewHidden: boolean;
}) {
  const router = useRouter();
  const [previewHidden, setPreviewHidden] = useState(initialPreviewHidden);
  const [pending, setPending] = useState(false);

  const togglePreview = async () => {
    setPending(true);
    try {
      const next = !previewHidden;
      const res = await fetch("/api/admin/preview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enabled: next }),
      });
      if (res.ok) {
        setPreviewHidden(next);
        router.refresh();
      }
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="no-print border-b border-amber-500/30 bg-amber-500/10 px-4 py-2 text-xs text-ink">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-medium">
          <ShieldCheck className="h-4 w-4 text-amber-600 dark:text-amber-400" />
          <span>Authenticated Admin Session</span>
          <span className="text-ink-muted">·</span>
          <Link href="/admin/overview" className="underline hover:text-accent">
            Open Admin Portal
          </Link>
        </div>

        <button
          type="button"
          onClick={togglePreview}
          disabled={pending}
          className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface px-2.5 py-1 font-medium text-ink transition-colors hover:border-accent disabled:opacity-60"
        >
          {previewHidden ? (
            <>
              <Eye className="h-3.5 w-3.5 text-amber-500" />
              <span>Preview Hidden Slots: ON</span>
            </>
          ) : (
            <>
              <EyeOff className="h-3.5 w-3.5 text-ink-muted" />
              <span>Preview Hidden Slots: OFF</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
