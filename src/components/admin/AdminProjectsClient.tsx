"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, Plus, Star, Trash2 } from "lucide-react";
import type { ProjectItem } from "@/types/portfolio";
import { adminMutate } from "@/lib/admin/api";

export function AdminProjectsClient({
  initialProjects,
}: {
  initialProjects: ProjectItem[];
}) {
  const router = useRouter();
  const [projects, setProjects] = useState(initialProjects);
  const [statusMsg, setStatusMsg] = useState("");
  const [newTitle, setNewTitle] = useState("");
  const [newProblem, setNewProblem] = useState("");
  const [newImpact, setNewImpact] = useState("");
  const [newStack, setNewStack] = useState("");

  const handleUpdate = async (
    proj: ProjectItem,
    patch: Partial<ProjectItem>
  ) => {
    const updated = { ...proj, ...patch };
    setProjects((prev) => prev.map((p) => (p.id === proj.id ? updated : p)));
    const res = await adminMutate({
      table: "projects",
      action: "update",
      idValue: proj.id,
      payload: patch as Record<string, unknown>,
    });
    setStatusMsg(res.ok ? "Saved project changes." : res.error ?? "Save failed.");
    router.refresh();
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const slug = newTitle
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

    const payload = {
      title: newTitle.trim(),
      slug: `${slug}-${Date.now()}`,
      status: "running",
      category: "running",
      progress_pct: 10,
      stage_label: "Initial Prototyping",
      problem: newProblem.trim() || "Research engineering problem statement.",
      stack_tags: newStack
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      result_impact: newImpact.trim() || "In active development.",
      github_url: null,
      demo_url: null,
      video_url: null,
      paper_url: null,
      featured_on_home: false,
      visible: true,
      sort_order: projects.length + 1,
    };

    const res = await adminMutate<ProjectItem>({
      table: "projects",
      action: "insert",
      payload,
    });
    if (res.ok && res.data) {
      setProjects((prev) => [...prev, res.data!]);
      setNewTitle("");
      setNewProblem("");
      setNewImpact("");
      setNewStack("");
      setStatusMsg("Created new project.");
      router.refresh();
    } else {
      setStatusMsg(res.error ?? "Error creating project.");
    }
  };

  const handleDelete = async (id: string) => {
    const res = await adminMutate({
      table: "projects",
      action: "delete",
      idValue: id,
    });
    if (res.ok) {
      setProjects((prev) => prev.filter((p) => p.id !== id));
      setStatusMsg("Deleted project.");
      router.refresh();
    }
  };

  const handleMove = async (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= projects.length) return;
    const a = projects[index]!;
    const b = projects[target]!;
    const reordered = [...projects];
    reordered[index] = { ...b, sort_order: index + 1 };
    reordered[target] = { ...a, sort_order: target + 1 };
    setProjects(reordered);

    await Promise.all([
      adminMutate({
        table: "projects",
        action: "update",
        idValue: a.id,
        payload: { sort_order: target + 1 },
      }),
      adminMutate({
        table: "projects",
        action: "update",
        idValue: b.id,
        payload: { sort_order: index + 1 },
      }),
    ]);
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-accent">
            Workshop CRUD
          </p>
          <h1 className="font-editorial text-3xl font-semibold text-ink">
            Manage Projects
          </h1>
        </div>
        {statusMsg && (
          <span className="rounded-lg bg-accent-soft px-3 py-1 font-mono text-xs text-accent">
            {statusMsg}
          </span>
        )}
      </header>

      {/* Add Project */}
      <form onSubmit={handleCreate} className="academic-card space-y-3 p-5">
        <h2 className="font-editorial text-lg font-semibold text-ink">
          Add Project
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <input
            type="text"
            required
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Project Title"
            className="rounded-xl border border-border bg-bg px-3 py-2 text-sm text-ink"
          />
          <input
            type="text"
            value={newStack}
            onChange={(e) => setNewStack(e.target.value)}
            placeholder="Stack tags (comma separated)"
            className="rounded-xl border border-border bg-bg px-3 py-2 text-sm text-ink"
          />
          <input
            type="text"
            value={newProblem}
            onChange={(e) => setNewProblem(e.target.value)}
            placeholder="Problem statement"
            className="rounded-xl border border-border bg-bg px-3 py-2 text-sm text-ink"
          />
          <input
            type="text"
            value={newImpact}
            onChange={(e) => setNewImpact(e.target.value)}
            placeholder="Result / Impact"
            className="rounded-xl border border-border bg-bg px-3 py-2 text-sm text-ink"
          />
        </div>
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-white dark:text-slate-950"
        >
          <Plus className="h-3.5 w-3.5" />
          Create Project
        </button>
      </form>

      {/* Existing Projects */}
      <div className="space-y-4">
        {projects.map((proj, idx) => (
          <div key={proj.id} className="academic-card space-y-4 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-editorial text-xl font-semibold text-ink">
                {proj.title}
              </h3>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleMove(idx, -1)}
                  className="rounded-lg border border-border p-1.5 text-ink-muted hover:text-ink"
                  title="Move up"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleMove(idx, 1)}
                  className="rounded-lg border border-border p-1.5 text-ink-muted hover:text-ink"
                  title="Move down"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleUpdate(proj, {
                      featured_on_home: !proj.featured_on_home,
                    })
                  }
                  className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium ${
                    proj.featured_on_home
                      ? "border-amber-500/40 bg-amber-500/10 text-amber-600 dark:text-amber-400"
                      : "border-border text-ink-muted"
                  }`}
                >
                  <Star className="h-3.5 w-3.5" />
                  Featured
                </button>
                <button
                  type="button"
                  onClick={() => handleUpdate(proj, { visible: !proj.visible })}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-medium ${
                    proj.visible
                      ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                      : "border-border text-ink-muted"
                  }`}
                >
                  {proj.visible ? "Visible" : "Archived"}
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(proj.id)}
                  className="rounded-lg border border-border p-1.5 text-red-500 hover:bg-red-500/10"
                  title="Delete"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="block font-mono text-[11px] text-ink-muted">
                  Status
                </label>
                <select
                  value={proj.status}
                  onChange={(e) =>
                    handleUpdate(proj, {
                      status: e.target.value as ProjectItem["status"],
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-border bg-bg px-2.5 py-1.5 text-xs text-ink"
                >
                  <option value="running">Running</option>
                  <option value="completed">Completed</option>
                </select>
              </div>

              <div>
                <label className="block font-mono text-[11px] text-ink-muted">
                  Stage Label
                </label>
                <input
                  type="text"
                  defaultValue={proj.stage_label}
                  onBlur={(e) => {
                    if (e.target.value !== proj.stage_label) {
                      handleUpdate(proj, { stage_label: e.target.value });
                    }
                  }}
                  className="mt-1 w-full rounded-lg border border-border bg-bg px-2.5 py-1.5 text-xs text-ink"
                />
              </div>

              <div>
                <label className="block font-mono text-[11px] text-ink-muted">
                  Progress ({proj.progress_pct}%)
                </label>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={proj.progress_pct}
                  onChange={(e) =>
                    handleUpdate(proj, {
                      progress_pct: Number(e.target.value),
                    })
                  }
                  className="mt-2 w-full accent-accent"
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
