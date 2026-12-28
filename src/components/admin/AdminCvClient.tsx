"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { CheckCircle2, Upload } from "lucide-react";
import type { CvDocType, CvVersion } from "@/types/portfolio";
import { adminMutate, adminUploadFile } from "@/lib/admin/api";

export function AdminCvClient({
  initialVersions,
}: {
  initialVersions: CvVersion[];
}) {
  const router = useRouter();
  const [versions, setVersions] = useState(initialVersions);
  const [docType, setDocType] = useState<CvDocType>("academic_cv");
  const [label, setLabel] = useState("Academic CV (July 2027 PhD)");
  const [versionTag, setVersionTag] = useState("v2027.1");
  const [msg, setMsg] = useState("");
  const [uploading, setUploading] = useState(false);

  const handleFileUpload = async (file: File) => {
    setUploading(true);
    setMsg("");
    const up = await adminUploadFile({
      file,
      bucket: "cv-pdfs",
      prefix: docType,
    });

    if (!up.ok || !up.publicUrl) {
      setMsg(up.error ?? "Upload failed.");
      setUploading(false);
      return;
    }

    const res = await adminMutate<CvVersion>({
      table: "cv_versions",
      action: "insert",
      payload: {
        doc_type: docType,
        label: label.trim(),
        file_url: up.publicUrl,
        version_tag: versionTag.trim(),
        is_active: true,
        download_count: 0,
      },
    });

    if (res.ok && res.data) {
      setVersions((prev) => [res.data!, ...prev]);
      setMsg("Uploaded new CV PDF version.");
      router.refresh();
    } else {
      setMsg(res.error ?? "Failed to record CV version.");
    }
    setUploading(false);
  };

  const setActiveVersion = async (cv: CvVersion) => {
    // Deactivate same doc_type, activate chosen
    const sameType = versions.filter((v) => v.doc_type === cv.doc_type);
    await Promise.all(
      sameType.map((item) =>
        adminMutate({
          table: "cv_versions",
          action: "update",
          idValue: item.id,
          payload: { is_active: item.id === cv.id },
        })
      )
    );
    setVersions((prev) =>
      prev.map((item) =>
        item.doc_type === cv.doc_type
          ? { ...item, is_active: item.id === cv.id }
          : item
      )
    );
    setMsg(`Set ${cv.version_tag} active.`);
    router.refresh();
  };

  const chartData = versions.map((v) => ({
    name: v.version_tag,
    downloads: v.download_count,
  }));

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-accent">
            Versioned Dossier
          </p>
          <h1 className="font-editorial text-3xl font-semibold text-ink">
            CV &amp; Resume Manager
          </h1>
        </div>
        {msg && (
          <span className="rounded-lg bg-accent-soft px-3 py-1 font-mono text-xs text-accent">
            {msg}
          </span>
        )}
      </header>

      {/* Drag and Drop Upload */}
      <div className="academic-card space-y-4 p-5">
        <h2 className="font-editorial text-lg font-semibold text-ink">
          Upload New PDF Version
        </h2>

        <div className="grid gap-3 sm:grid-cols-3">
          <select
            value={docType}
            onChange={(e) => setDocType(e.target.value as CvDocType)}
            className="rounded-lg border border-border bg-bg px-3 py-2 text-xs text-ink"
          >
            <option value="academic_cv">Academic CV</option>
            <option value="industry_resume">Industry / R&amp;D Resume</option>
          </select>
          <input
            type="text"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="Label"
            className="rounded-lg border border-border bg-bg px-3 py-2 text-xs text-ink"
          />
          <input
            type="text"
            value={versionTag}
            onChange={(e) => setVersionTag(e.target.value)}
            placeholder="Version tag (e.g. v2027.1)"
            className="rounded-lg border border-border bg-bg px-3 py-2 text-xs text-ink"
          />
        </div>

        <label
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const f = e.dataTransfer.files?.[0];
            if (f) handleFileUpload(f);
          }}
          className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-border bg-surface-elevated/60 p-8 text-center transition-colors hover:border-accent"
        >
          <Upload className="h-6 w-6 text-accent" />
          <p className="mt-2 text-xs font-semibold text-ink">
            {uploading
              ? "Uploading PDF..."
              : "Drag & drop PDF here or click to browse"}
          </p>
          <p className="mt-1 text-[11px] text-ink-muted">
            Stored in Supabase Storage bucket `cv-pdfs`
          </p>
          <input
            type="file"
            accept="application/pdf"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleFileUpload(f);
            }}
          />
        </label>
      </div>

      {/* Versions List */}
      <div className="academic-card divide-y divide-border">
        {versions.map((cv) => (
          <div
            key={cv.id}
            className="flex flex-wrap items-center justify-between gap-3 p-4 text-xs"
          >
            <div>
              <p className="font-semibold text-ink">
                {cv.label}{" "}
                <span className="font-mono text-accent">({cv.version_tag})</span>
              </p>
              <p className="text-ink-muted">
                {cv.doc_type} · Downloads: {cv.download_count}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {cv.is_active ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-1 font-mono text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Active
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => setActiveVersion(cv)}
                  className="rounded-lg border border-border px-3 py-1 font-medium text-ink hover:border-accent"
                >
                  Set Active
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Downloads Chart */}
      <div className="academic-card p-5">
        <h2 className="mb-4 font-editorial text-lg font-semibold text-ink">
          CV Downloads by Version
        </h2>
        <div className="h-52">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <XAxis dataKey="name" fontSize={11} />
              <YAxis fontSize={11} allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="downloads" fill="#1e4d6b" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
