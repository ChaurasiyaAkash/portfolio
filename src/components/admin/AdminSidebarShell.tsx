"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  BookOpen,
  Compass,
  Eye,
  EyeOff,
  FileText,
  FolderKanban,
  Inbox,
  LogOut,
  Settings,
  ExternalLink,
} from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

const NAV_ITEMS = [
  { href: "/admin/overview", label: "Overview", icon: BarChart3 },
  { href: "/admin/projects", label: "Projects", icon: FolderKanban },
  { href: "/admin/publications", label: "Publications", icon: BookOpen },
  { href: "/admin/journey", label: "Journey & News", icon: Compass },
  { href: "/admin/cv", label: "CV & Resume", icon: FileText },
  { href: "/admin/inbox", label: "Inbox", icon: Inbox },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export function AdminSidebarShell({
  userEmail,
  initialPreviewHidden,
  children,
}: {
  userEmail: string;
  initialPreviewHidden: boolean;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [previewHidden, setPreviewHidden] = useState(initialPreviewHidden);

  const togglePreview = async () => {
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
  };

  const handleSignOut = async () => {
    const supabase = createSupabaseBrowserClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <div className="mx-auto flex min-h-screen max-w-7xl flex-col gap-6 px-4 py-6 lg:flex-row lg:px-6">
      <aside className="academic-card flex h-fit w-full shrink-0 flex-col justify-between p-4 lg:sticky lg:top-6 lg:w-64">
        <div className="space-y-4">
          <div className="border-b border-border pb-3">
            <p className="font-mono text-[11px] uppercase tracking-wider text-accent">
              Private Console
            </p>
            <p className="mt-0.5 truncate text-sm font-semibold text-ink">
              {userEmail}
            </p>
          </div>

          <button
            type="button"
            onClick={togglePreview}
            className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
              previewHidden
                ? "border-amber-500/40 bg-amber-500/10 text-amber-600 dark:text-amber-400"
                : "border-border bg-surface-elevated text-ink"
            }`}
          >
            <span className="inline-flex items-center gap-2">
              {previewHidden ? (
                <Eye className="h-3.5 w-3.5" />
              ) : (
                <EyeOff className="h-3.5 w-3.5" />
              )}
              Preview Hidden Slots
            </span>
            <span>{previewHidden ? "ON" : "OFF"}</span>
          </button>

          <nav aria-label="Admin navigation" className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
                    active
                      ? "bg-accent text-white dark:text-slate-950"
                      : "text-ink-muted hover:bg-surface-elevated hover:text-ink"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="mt-6 space-y-2 border-t border-border pt-4">
          <Link
            href="/"
            className="flex items-center justify-between rounded-xl border border-border px-3 py-2 text-xs font-medium text-ink hover:border-accent"
          >
            <span>View Public Site</span>
            <ExternalLink className="h-3.5 w-3.5 text-ink-muted" />
          </Link>
          <button
            type="button"
            onClick={handleSignOut}
            className="flex w-full items-center gap-2 rounded-xl border border-border px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-500/10 dark:text-red-400"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
