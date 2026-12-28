"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import type {
  EducationMilestone,
  ExperienceCategory,
  ExperienceItem,
  NewsItem,
  SiteSectionConfig,
} from "@/types/portfolio";
import { adminMutate } from "@/lib/admin/api";

export function AdminJourneyClient({
  initialEducation,
  initialSections,
  initialExperience,
  initialNews,
}: {
  initialEducation: EducationMilestone[];
  initialSections: Record<string, SiteSectionConfig>;
  initialExperience: ExperienceItem[];
  initialNews: NewsItem[];
}) {
  const router = useRouter();
  const [education, setEducation] = useState(initialEducation);
  const [sections, setSections] = useState(initialSections);
  const [experience, setExperience] = useState(initialExperience);
  const [news, setNews] = useState(initialNews);
  const [msg, setMsg] = useState("");

  // New Experience Form
  const [expCat, setExpCat] = useState<ExperienceCategory>("internship");
  const [expTitle, setExpTitle] = useState("");
  const [expOrg, setExpOrg] = useState("");
  const [expPeriod, setExpPeriod] = useState("");

  // New News Form
  const [newsDate, setNewsDate] = useState("");
  const [newsText, setNewsText] = useState("");

  const toggleSection = async (key: string) => {
    const cur = sections[key];
    if (!cur) return;
    const nextVisible = !cur.visible;
    const nextStatus = nextVisible ? "live" : "empty";
    const updated = { ...cur, visible: nextVisible, status: nextStatus as "live" | "empty" };
    setSections((prev) => ({ ...prev, [key]: updated }));

    const res = await adminMutate({
      table: "site_sections",
      action: "upsert",
      payload: updated,
    });
    setMsg(res.ok ? `Updated section ${key}.` : res.error ?? "Failed.");
    router.refresh();
  };

  const updateEdu = async (
    edu: EducationMilestone,
    patch: Partial<EducationMilestone>
  ) => {
    setEducation((prev) =>
      prev.map((item) => (item.id === edu.id ? { ...item, ...patch } : item))
    );
    const res = await adminMutate({
      table: "education_milestones",
      action: "update",
      idValue: edu.id,
      payload: patch as Record<string, unknown>,
    });
    setMsg(res.ok ? "Saved milestone." : res.error ?? "Failed.");
    router.refresh();
  };

  const addExperience = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!expTitle.trim() || !expOrg.trim()) return;
    const res = await adminMutate<ExperienceItem>({
      table: "experience_items",
      action: "insert",
      payload: {
        category: expCat,
        title: expTitle.trim(),
        org: expOrg.trim(),
        period_label: expPeriod.trim() || "2027",
        description_bullets: [],
        visible: true,
        sort_order: experience.length + 1,
      },
    });
    if (res.ok && res.data) {
      setExperience((prev) => [...prev, res.data!]);
      setExpTitle("");
      setExpOrg("");
      setExpPeriod("");
      setMsg("Added experience entry.");
      router.refresh();
    }
  };

  const addNews = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsDate.trim() || !newsText.trim()) return;
    const res = await adminMutate<NewsItem>({
      table: "news_items",
      action: "insert",
      payload: {
        date_label: newsDate.trim(),
        text: newsText.trim(),
        link_url: null,
        visible: true,
        sort_order: 0,
      },
    });
    if (res.ok && res.data) {
      setNews((prev) => [res.data!, ...prev]);
      setNewsDate("");
      setNewsText("");
      setMsg("Added news item.");
      router.refresh();
    }
  };

  const deleteNews = async (id: string) => {
    const res = await adminMutate({
      table: "news_items",
      action: "delete",
      idValue: id,
    });
    if (res.ok) {
      setNews((prev) => prev.filter((n) => n.id !== id));
      router.refresh();
    }
  };

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-accent">
            Milestones &amp; Visibility
          </p>
          <h1 className="font-editorial text-3xl font-semibold text-ink">
            Journey, Education &amp; Recent News
          </h1>
        </div>
        {msg && (
          <span className="rounded-lg bg-accent-soft px-3 py-1 font-mono text-xs text-accent">
            {msg}
          </span>
        )}
      </header>

      {/* Education Milestones (including 10th / 12th) */}
      <section className="space-y-3">
        <h2 className="font-editorial text-xl font-semibold text-ink">
          Education Stops (Plug in 10th / 12th Marks &amp; Toggle Live)
        </h2>
        <div className="space-y-3">
          {education.map((edu) => (
            <div key={edu.id} className="academic-card space-y-3 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-mono text-[11px] text-accent">
                    {edu.key}
                  </span>
                  <h3 className="font-editorial text-lg font-semibold text-ink">
                    {edu.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => updateEdu(edu, { visible: !edu.visible })}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                    edu.visible
                      ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                      : "border-border text-ink-muted"
                  }`}
                >
                  {edu.visible ? "Visible" : "Hidden"}
                </button>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <input
                  type="text"
                  defaultValue={edu.institution}
                  onBlur={(e) =>
                    updateEdu(edu, { institution: e.target.value })
                  }
                  placeholder="Institution / School"
                  className="rounded-lg border border-border bg-bg px-3 py-1.5 text-xs text-ink"
                />
                <input
                  type="text"
                  defaultValue={edu.year_label}
                  onBlur={(e) => updateEdu(edu, { year_label: e.target.value })}
                  placeholder="Year"
                  className="rounded-lg border border-border bg-bg px-3 py-1.5 text-xs text-ink"
                />
                <input
                  type="text"
                  defaultValue={edu.score_label ?? ""}
                  onBlur={(e) =>
                    updateEdu(edu, { score_label: e.target.value || null })
                  }
                  placeholder="Score / GPA / Percentage"
                  className="rounded-lg border border-border bg-bg px-3 py-1.5 text-xs text-ink"
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Site Section Flags */}
      <section className="space-y-3">
        <h2 className="font-editorial text-xl font-semibold text-ink">
          Conditional Section Visibility Gates (`site_sections`)
        </h2>
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {Object.values(sections).map((sec) => (
            <button
              key={sec.key}
              type="button"
              onClick={() => toggleSection(sec.key)}
              className={`academic-card flex items-center justify-between gap-2 p-3 text-left text-xs ${
                sec.visible ? "border-emerald-500/40" : ""
              }`}
            >
              <div>
                <p className="font-mono font-semibold text-ink">{sec.key}</p>
                <p className="text-[11px] text-ink-muted">{sec.label}</p>
              </div>
              <span
                className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold ${
                  sec.visible
                    ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
                    : "bg-surface-elevated text-ink-muted"
                }`}
              >
                {sec.visible ? "LIVE" : "EMPTY"}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Add Future Experience / Internship / Fellowship / Award */}
      <section className="space-y-3">
        <h2 className="font-editorial text-xl font-semibold text-ink">
          Add Experience / Fellowship / Award / PhD Lab Entry
        </h2>
        <form onSubmit={addExperience} className="academic-card space-y-3 p-4">
          <div className="grid gap-3 sm:grid-cols-4">
            <select
              value={expCat}
              onChange={(e) => setExpCat(e.target.value as ExperienceCategory)}
              className="rounded-lg border border-border bg-bg px-3 py-2 text-xs text-ink"
            >
              <option value="internship">Industry Internship</option>
              <option value="research_internship">Research Internship</option>
              <option value="predoc_ra">Pre-Doc / JRF / RA</option>
              <option value="fellowship">Fellowship / Grant</option>
              <option value="overseas_visit">Overseas Visiting Stay</option>
              <option value="award">Award / Hackathon</option>
              <option value="peer_review">Peer-Review Service</option>
              <option value="teaching">Teaching</option>
              <option value="mentoring">Mentoring</option>
            </select>
            <input
              type="text"
              required
              value={expTitle}
              onChange={(e) => setExpTitle(e.target.value)}
              placeholder="Role / Title"
              className="rounded-lg border border-border bg-bg px-3 py-2 text-xs text-ink"
            />
            <input
              type="text"
              required
              value={expOrg}
              onChange={(e) => setExpOrg(e.target.value)}
              placeholder="Organization / Lab"
              className="rounded-lg border border-border bg-bg px-3 py-2 text-xs text-ink"
            />
            <input
              type="text"
              value={expPeriod}
              onChange={(e) => setExpPeriod(e.target.value)}
              placeholder="Period (e.g. Summer 2027)"
              className="rounded-lg border border-border bg-bg px-3 py-2 text-xs text-ink"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-white dark:text-slate-950"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Experience Item
          </button>
        </form>
      </section>

      {/* Home Recent News Ticker */}
      <section className="space-y-3">
        <h2 className="font-editorial text-xl font-semibold text-ink">
          Home Recent News Ticker
        </h2>
        <form onSubmit={addNews} className="academic-card flex flex-wrap gap-3 p-4">
          <input
            type="text"
            required
            value={newsDate}
            onChange={(e) => setNewsDate(e.target.value)}
            placeholder="Date label (e.g. Jan 2027)"
            className="w-40 rounded-lg border border-border bg-bg px-3 py-2 text-xs text-ink"
          />
          <input
            type="text"
            required
            value={newsText}
            onChange={(e) => setNewsText(e.target.value)}
            placeholder="Announcement text..."
            className="min-w-[240px] flex-1 rounded-lg border border-border bg-bg px-3 py-2 text-xs text-ink"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-white dark:text-slate-950"
          >
            <Plus className="h-3.5 w-3.5" />
            Post News
          </button>
        </form>

        <div className="academic-card divide-y divide-border">
          {news.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-3 px-4 py-2.5 text-xs"
            >
              <div>
                <span className="font-mono font-semibold text-accent">
                  {item.date_label}
                </span>{" "}
                — <span className="text-ink">{item.text}</span>
              </div>
              <button
                type="button"
                onClick={() => deleteNews(item.id)}
                className="rounded p-1 text-red-500 hover:bg-red-500/10"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
