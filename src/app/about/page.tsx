import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Compass,
  FileText,
  GraduationCap,
  Layers,
  MapPin,
  Sparkles,
} from "lucide-react";
import {
  getAdminPreviewState,
  getPortfolioSnapshot,
} from "@/lib/data/repository";
import { AboutStudyDeskClient } from "@/components/about/AboutStudyDeskClient";

export const metadata = {
  title: "About",
  description:
    "Who Akash Chaurasia is — background, working philosophy, technical stack, and direction toward a July 2027 PhD.",
};

export const dynamic = "force-dynamic";

export default async function AboutPage() {
  const { previewHidden } = await getAdminPreviewState();
  const snapshot = await getPortfolioSnapshot({ includeHidden: previewHidden });

  const stackGroups = [
    {
      title: "ML & Deep Learning",
      accent: "Core Modeling",
      items: ["PyTorch", "TensorFlow", "NumPy", "Google Colab"],
    },
    {
      title: "Scientometrics & Data",
      accent: "Science Mapping",
      items: [
        "Scopus",
        "VOSviewer",
        "CiteSpace",
        "Biblioshiny",
        "Cytoscape Web",
        "Flourish",
        "Excel (Power Query, PivotTables)",
      ],
    },
    {
      title: "Publishing & Engineering",
      accent: "Scholarly Systems",
      items: ["LaTeX / Overleaf", "Git / GitHub", "Draw.io XML Diagrams"],
    },
  ];

  const hotspots = [
    {
      id: "books",
      label: "Books",
      subtitle: "Intellectual Direction",
      icon: "books" as const,
      summary:
        "Guided by curiosity across mathematical foundations and intelligent systems — moving from undergraduate IT into postgraduate Computer Science research toward a full-time PhD starting July 2027.",
    },
    {
      id: "monitor",
      label: "Monitor",
      subtitle: "Engineering Craft",
      icon: "monitor" as const,
      summary:
        "I treat theory and implementation as one continuous workflow: turning mathematical formulations into reproducible PyTorch/TensorFlow code, visual diagrams, and open-source tools.",
    },
    {
      id: "chalkboard",
      label: "Chalkboard",
      subtitle: "Just-in-Time Pedagogy",
      icon: "chalkboard" as const,
      summary:
        "My learning and teaching philosophy is Just-in-Time clarity: introducing formal equations and derivations at the exact moment an algorithm or system demands them.",
    },
    {
      id: "globe",
      label: "Globe",
      subtitle: "Real-World Grounding",
      icon: "globe" as const,
      summary:
        "Focused on research that scales outside isolated benchmarks — from decentralized mobility and privacy-preserving learning to ecological land suitability and global knowledge mapping.",
    },
  ];

  const signposts = [
    {
      title: "Academic Timeline",
      desc: "Degrees, GATE score, coursework & July 2027 targets",
      href: "/education",
      icon: GraduationCap,
    },
    {
      title: "Research Areas",
      desc: "6 active domains & interactive paper constellation",
      href: "/research",
      icon: Compass,
    },
    {
      title: "Publications",
      desc: "Published work, drafts in preparation & BibTeX",
      href: "/publications",
      icon: FileText,
    },
    {
      title: "Teaching & Service",
      desc: "Deep Learning labs, mentoring & curriculum design",
      href: "/experience",
      icon: Layers,
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
      {/* Visual Identity & Direction Hero */}
      <section className="academic-card overflow-hidden p-6 sm:p-8">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center lg:col-span-6">
            {snapshot.profile.avatar_fallback_url && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={snapshot.profile.avatar_fallback_url}
                alt={snapshot.profile.name}
                className="h-28 w-28 shrink-0 rounded-2xl border border-border object-cover shadow-sm"
              />
            )}
            <div className="space-y-2">
              <p className="font-mono text-xs uppercase tracking-widest text-accent">
                Profile &amp; Direction
              </p>
              <h1 className="font-editorial text-3xl font-semibold text-ink sm:text-4xl">
                {snapshot.profile.name}
              </h1>
              <p className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted">
                <MapPin className="h-3.5 w-3.5 text-accent" />
                {snapshot.profile.location} · Originally from Uttar Pradesh, India
              </p>
              <p className="font-editorial text-sm italic text-ink-muted">
                &ldquo;{snapshot.profile.motto}&rdquo;
              </p>
            </div>
          </div>

          {/* Visual Origin -> Present -> Horizon Flow (No GPAs/Timeline Duplication) */}
          <div className="grid gap-3 sm:grid-cols-3 lg:col-span-6">
            <div className="rounded-xl border border-border bg-surface-elevated p-4">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-accent">
                01 · Origin
              </span>
              <p className="mt-1 font-editorial text-base font-semibold text-ink">
                IT Foundations
              </p>
              <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                Grounded in software engineering, systems, and applied ML fundamentals.
              </p>
            </div>

            <div className="rounded-xl border border-border bg-surface-elevated p-4">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-accent">
                02 · Present
              </span>
              <p className="mt-1 font-editorial text-base font-semibold text-ink">
                NIT Delhi CSE
              </p>
              <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                Postgraduate researcher, Deep Learning lab TA, and Ekta author.
              </p>
            </div>

            <div className="rounded-xl border border-accent/40 bg-accent-soft/40 p-4">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-accent">
                03 · Horizon
              </span>
              <p className="mt-1 font-editorial text-base font-semibold text-ink">
                July 2027 PhD
              </p>
              <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                Seeking full-time doctoral research in trustworthy AI &amp; ITS.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive 3D Study Desk — Philosophy & Lens */}
      <section className="mt-12 space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-accent">
              The Study Desk
            </p>
            <h2 className="font-editorial text-2xl font-semibold text-ink sm:text-3xl">
              How I Think, Build &amp; Teach
            </h2>
          </div>
          <span className="inline-flex items-center gap-1.5 font-mono text-xs text-ink-muted">
            <Sparkles className="h-3.5 w-3.5 text-accent" />
            Interactive 3D workspace
          </span>
        </div>

        <AboutStudyDeskClient hotspots={hotspots} />
      </section>

      {/* Visual Technical Stack Matrix (Unique to /about) */}
      <section className="mt-12">
        <div className="mb-5 flex items-center gap-2">
          <BookOpen className="h-5 w-5 text-accent" />
          <h2 className="font-editorial text-2xl font-semibold text-ink">
            Technical Stack &amp; Tooling
          </h2>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {stackGroups.map((group) => (
            <div key={group.title} className="academic-card p-6">
              <p className="font-mono text-[10px] uppercase tracking-wider text-accent">
                {group.accent}
              </p>
              <h3 className="mt-1 font-editorial text-lg font-semibold text-ink">
                {group.title}
              </h3>
              <div className="mt-4 flex flex-wrap gap-2">
                {group.items.map((item) => (
                  <span
                    key={item}
                    className="rounded-lg border border-border bg-surface-elevated px-2.5 py-1 font-mono text-xs text-ink"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Dedicated Page Signposts (Zero Cross-Page Duplication) */}
      <section className="mt-12">
        <p className="mb-4 font-mono text-xs uppercase tracking-widest text-accent">
          Explore Detailed Records
        </p>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {signposts.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="academic-card group flex flex-col justify-between p-5 transition-colors hover:border-accent"
              >
                <div>
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-accent-soft text-accent">
                    <Icon className="h-4 w-4" />
                  </span>
                  <h3 className="mt-3 font-editorial text-lg font-semibold text-ink group-hover:text-accent">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                    {item.desc}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 font-mono text-xs font-semibold text-accent">
                  Open <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
