"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2, Upload } from "lucide-react";
import type {
  PublicationCategory,
  PublicationItem,
  PublicationStatus,
} from "@/types/portfolio";
import { adminMutate, adminUploadFile } from "@/lib/admin/api";

const STATUS_STEPS: PublicationStatus[] = [
  "in_preparation",
  "under_review",
  "preprint",
  "published",
];

export function AdminPublicationsClient({
  initialPublications,
}: {
  initialPublications: PublicationItem[];
}) {
  const router = useRouter();
  const [pubs, setPubs] = useState(initialPublications);
  const [msg, setMsg] = useState("");
  const [newTitle, setNewTitle] = useState("");
  const [newVenue, setNewVenue] = useState("");
  const [newCategory, setNewCategory] = useState<PublicationCategory>("paper");

  const handleUpdate = async (
    pub: PublicationItem,
    patch: Partial<PublicationItem>
  ) => {
    setPubs((prev) =>
      prev.map((p) => (p.id === pub.id ? { ...p, ...patch } : p))
    );
    const res = await adminMutate({
      table: "publications",
      action: "update",
      idValue: pub.id,
      payload: patch as Record<string, unknown>,
    });
    setMsg(res.ok ? "Updated publication." : res.error ?? "Update failed.");
    router.refresh();
  };

  const handleUpload = async (
    pub: PublicationItem,
    field: "pdf_url" | "figure_url",
    file: File
  ) => {
    const up = await adminUploadFile({
      file,
      bucket: "publications",
      prefix: pub.id,
    });
    if (up.ok && up.publicUrl) {
      await handleUpdate(pub, { [field]: up.publicUrl });
    } else {
      setMsg(up.error ?? "Upload failed.");
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const res = await adminMutate<PublicationItem>({
      table: "publications",
      action: "insert",
      payload: {
        title: newTitle.trim(),
        authors_text: "Akash Chaurasia",
        self_name_bold_match: "Akash Chaurasia",
        venue: newVenue.trim() || "Manuscript Draft",
        year: 2026,
        status: "in_preparation",
        takeaway: "Key contribution summary.",
        bibtex: `@unpublished{chaurasia2026draft,\n  author = {Chaurasia, Akash},\n  title = {${newTitle.trim()}},\n  year = {2026}\n}`,
        category: newCategory,
        domain_slugs: [],
        visible: true,
        sort_order: pubs.length + 1,
      },
    });
    if (res.ok && res.data) {
      setPubs((prev) => [...prev, res.data!]);
      setNewTitle("");
      setNewVenue("");
      setMsg("Added publication entry.");
      router.refresh();
    } else {
      setMsg(res.error ?? "Error adding publication.");
    }
  };

  const handleDelete = async (id: string) => {
    const res = await adminMutate({
      table: "publications",
      action: "delete",
      idValue: id,
    });
    if (res.ok) {
      setPubs((prev) => prev.filter((p) => p.id !== id));
      setMsg("Deleted publication.");
      router.refresh();
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-accent">
            Archive Shelf CRUD
          </p>
          <h1 className="font-editorial text-3xl font-semibold text-ink">
            Manage Publications &amp; Outputs
          </h1>
        </div>
        {msg && (
          <span className="rounded-lg bg-accent-soft px-3 py-1 font-mono text-xs text-accent">
            {msg}
          </span>
        )}
      </header>

      <form onSubmit={handleCreate} className="academic-card space-y-3 p-5">
        <h2 className="font-editorial text-lg font-semibold text-ink">
          Add Publication / Patent / Talk / Dataset
        </h2>
        <div className="grid gap-3 sm:grid-cols-3">
          <input
            type="text"
            required
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Title"
            className="rounded-xl border border-border bg-bg px-3 py-2 text-sm text-ink"
          />
          <input
            type="text"
            value={newVenue}
            onChange={(e) => setNewVenue(e.target.value)}
            placeholder="Venue / Journal / Conference"
            className="rounded-xl border border-border bg-bg px-3 py-2 text-sm text-ink"
          />
          <select
            value={newCategory}
            onChange={(e) =>
              setNewCategory(e.target.value as PublicationCategory)
            }
            className="rounded-xl border border-border bg-bg px-3 py-2 text-sm text-ink"
          >
            <option value="paper">Paper</option>
            <option value="patent">Patent</option>
            <option value="talk">Invited Talk</option>
            <option value="dataset">Open Dataset</option>
          </select>
        </div>
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-white dark:text-slate-950"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Entry
        </button>
      </form>

      <div className="space-y-4">
        {pubs.map((pub) => (
          <div key={pub.id} className="academic-card space-y-4 p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="font-editorial text-xl font-semibold text-ink">
                  {pub.title}
                </h3>
                <p className="text-xs text-ink-muted">
                  {pub.venue} · {pub.year} · Category: {pub.category}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleUpdate(pub, { visible: !pub.visible })}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-medium ${
                    pub.visible
                      ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                      : "border-border text-ink-muted"
                  }`}
                >
                  {pub.visible ? "Visible" : "Hidden"}
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(pub.id)}
                  className="rounded-lg border border-border p-1.5 text-red-500 hover:bg-red-500/10"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Lifecycle Stepper */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[11px] text-ink-muted">
                Lifecycle:
              </span>
              {STATUS_STEPS.map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => handleUpdate(pub, { status: st })}
                  className={`rounded-lg border px-2.5 py-1 font-mono text-[11px] ${
                    pub.status === st
                      ? "border-accent bg-accent text-white dark:text-slate-950"
                      : "border-border bg-surface-elevated text-ink-muted"
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>

            {/* Authors & BibTeX Editor */}
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block font-mono text-[11px] text-ink-muted">
                  Authors
                </label>
                <input
                  type="text"
                  defaultValue={pub.authors_text}
                  onBlur={(e) => {
                    if (e.target.value !== pub.authors_text) {
                      handleUpdate(pub, { authors_text: e.target.value });
                    }
                  }}
                  className="mt-1 w-full rounded-lg border border-border bg-bg px-3 py-1.5 text-xs text-ink"
                />
              </div>

              <div className="flex flex-wrap items-end gap-2">
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-surface-elevated px-3 py-1.5 text-xs font-medium text-ink hover:border-accent">
                  <Upload className="h-3.5 w-3.5 text-accent" />
                  <span>{pub.pdf_url ? "Replace PDF" : "Upload PDF"}</span>
                  <input
                    type="file"
                    accept="application/pdf"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleUpload(pub, "pdf_url", f);
                    }}
                  />
                </label>

                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-surface-elevated px-3 py-1.5 text-xs font-medium text-ink hover:border-accent">
                  <Upload className="h-3.5 w-3.5 text-accent" />
                  <span>
                    {pub.figure_url ? "Replace Figure" : "Upload Figure"}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleUpload(pub, "figure_url", f);
                    }}
                  />
                </label>
              </div>
            </div>

            <div>
              <label className="block font-mono text-[11px] text-ink-muted">
                BibTeX
              </label>
              <textarea
                rows={3}
                defaultValue={pub.bibtex}
                onBlur={(e) => {
                  if (e.target.value !== pub.bibtex) {
                    handleUpdate(pub, { bibtex: e.target.value });
                  }
                }}
                className="mt-1 w-full rounded-lg border border-border bg-bg p-2.5 font-mono text-xs text-ink"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
