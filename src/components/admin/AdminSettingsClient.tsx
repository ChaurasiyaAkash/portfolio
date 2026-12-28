"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Save, Upload } from "lucide-react";
import type { ProfileSettings } from "@/types/portfolio";
import { adminMutate, adminUploadFile } from "@/lib/admin/api";

export function AdminSettingsClient({
  initialProfile,
}: {
  initialProfile: ProfileSettings;
}) {
  const router = useRouter();
  const [profile, setProfile] = useState(initialProfile);
  const [msg, setMsg] = useState("");
  const [saving, setSaving] = useState(false);

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const res = await adminMutate({
      table: "profile_settings",
      action: "upsert",
      payload: profile as unknown as Record<string, unknown>,
    });
    setMsg(res.ok ? "Saved profile & SEO settings." : res.error ?? "Save failed.");
    setSaving(false);
    router.refresh();
  };

  const handleAssetUpload = async (
    field: "avatar_glb_url" | "avatar_fallback_url",
    file: File
  ) => {
    const up = await adminUploadFile({
      file,
      bucket: "assets",
      prefix: "avatar",
    });
    if (up.ok && up.publicUrl) {
      const next = { ...profile, [field]: up.publicUrl };
      setProfile(next);
      await adminMutate({
        table: "profile_settings",
        action: "upsert",
        payload: next as unknown as Record<string, unknown>,
      });
      setMsg(`Uploaded ${field}.`);
      router.refresh();
    } else {
      setMsg(up.error ?? "Upload failed.");
    }
  };

  return (
    <form onSubmit={saveProfile} className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-accent">
            Global Configuration
          </p>
          <h1 className="font-editorial text-3xl font-semibold text-ink">
            Feature Flags, Links &amp; 3D Assets
          </h1>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-white dark:text-slate-950"
        >
          <Save className="h-3.5 w-3.5" />
          {saving ? "Saving..." : "Save Settings"}
        </button>
      </header>

      {msg && (
        <div className="rounded-xl bg-accent-soft px-4 py-2 font-mono text-xs text-accent">
          {msg}
        </div>
      )}

      {/* Feature Flags */}
      <section className="academic-card space-y-3 p-5">
        <h2 className="font-editorial text-lg font-semibold text-ink">
          Feature Flags
        </h2>
        <div className="grid gap-3 sm:grid-cols-3 text-xs">
          {(
            [
              ["enable3D", "Enable 3D Experience"],
              ["showQuickAcademicDefault", "Default to Quick Academic View"],
              ["showOpenBanner", "Show July 2027 PhD Open Banner"],
            ] as const
          ).map(([key, label]) => (
            <label
              key={key}
              className="flex cursor-pointer items-center justify-between rounded-xl border border-border bg-surface-elevated px-3.5 py-2.5"
            >
              <span className="font-medium text-ink">{label}</span>
              <input
                type="checkbox"
                checked={profile.feature_flags[key]}
                onChange={(e) =>
                  setProfile((prev) => ({
                    ...prev,
                    feature_flags: {
                      ...prev.feature_flags,
                      [key]: e.target.checked,
                    },
                  }))
                }
              />
            </label>
          ))}
        </div>
      </section>

      {/* Public Email & Social Links */}
      <section className="academic-card space-y-4 p-5">
        <h2 className="font-editorial text-lg font-semibold text-ink">
          Identity, Email &amp; Academic Profiles
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 text-xs">
          <div>
            <label className="block font-mono text-[11px] text-ink-muted">
              Public Contact Email (shown in Footer/Contact when set)
            </label>
            <input
              type="email"
              value={profile.public_email ?? ""}
              onChange={(e) =>
                setProfile((prev) => ({
                  ...prev,
                  public_email: e.target.value || null,
                }))
              }
              className="mt-1 w-full rounded-lg border border-border bg-bg px-3 py-2 text-ink"
            />
          </div>

          {(
            [
              ["github", "GitHub URL"],
              ["google_scholar", "Google Scholar URL"],
              ["orcid", "ORCID URL"],
              ["dblp", "DBLP URL"],
              ["semantic_scholar", "Semantic Scholar URL"],
              ["linkedin", "LinkedIn URL"],
              ["x_twitter", "X / Twitter URL"],
              ["calendly", "Calendly URL"],
            ] as const
          ).map(([key, label]) => (
            <div key={key}>
              <label className="block font-mono text-[11px] text-ink-muted">
                {label}
              </label>
              <input
                type="url"
                value={profile.social_links[key] ?? ""}
                onChange={(e) =>
                  setProfile((prev) => ({
                    ...prev,
                    social_links: {
                      ...prev.social_links,
                      [key]: e.target.value || null,
                    },
                  }))
                }
                className="mt-1 w-full rounded-lg border border-border bg-bg px-3 py-2 text-ink"
              />
            </div>
          ))}
        </div>
      </section>

      {/* 3D Draco GLB & Fallback Portrait */}
      <section className="academic-card space-y-4 p-5">
        <h2 className="font-editorial text-lg font-semibold text-ink">
          3D Avatar (.glb) &amp; Fallback Portrait
        </h2>
        <div className="flex flex-wrap gap-3 text-xs">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-border bg-surface-elevated px-4 py-2.5 font-medium text-ink hover:border-accent">
            <Upload className="h-4 w-4 text-accent" />
            <span>Upload Draco .GLB Avatar</span>
            <input
              type="file"
              accept=".glb,.gltf"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleAssetUpload("avatar_glb_url", f);
              }}
            />
          </label>

          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-border bg-surface-elevated px-4 py-2.5 font-medium text-ink hover:border-accent">
            <Upload className="h-4 w-4 text-accent" />
            <span>Upload 2D Fallback Image</span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleAssetUpload("avatar_fallback_url", f);
              }}
            />
          </label>
        </div>
      </section>

      {/* SEO & OpenGraph */}
      <section className="academic-card space-y-3 p-5 text-xs">
        <h2 className="font-editorial text-lg font-semibold text-ink">
          SEO &amp; Announcement Banners
        </h2>
        <div>
          <label className="block font-mono text-[11px] text-ink-muted">
            SEO Title
          </label>
          <input
            type="text"
            value={profile.seo_meta.title_suffix}
            onChange={(e) =>
              setProfile((prev) => ({
                ...prev,
                seo_meta: { ...prev.seo_meta, title_suffix: e.target.value },
              }))
            }
            className="mt-1 w-full rounded-lg border border-border bg-bg px-3 py-2 text-ink"
          />
        </div>
        <div>
          <label className="block font-mono text-[11px] text-ink-muted">
            Meta Description
          </label>
          <textarea
            rows={2}
            value={profile.seo_meta.description}
            onChange={(e) =>
              setProfile((prev) => ({
                ...prev,
                seo_meta: { ...prev.seo_meta, description: e.target.value },
              }))
            }
            className="mt-1 w-full rounded-lg border border-border bg-bg px-3 py-2 text-ink"
          />
        </div>
      </section>
    </form>
  );
}
