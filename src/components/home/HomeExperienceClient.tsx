"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import {
  ArrowRight,
  BookOpen,
  FileDown,
  Pause,
  Play,
  Sparkles,
} from "lucide-react";
import { usePortfolio } from "@/components/providers/PortfolioProvider";
import type { PortfolioSnapshot } from "@/types/portfolio";
import type {
  AvatarActionName,
  CharacterChapter,
} from "@/components/three/ScholarCharacter3D";
import type { StudioAtmosphere } from "@/components/home/Home3DStage";

const Home3DStage = dynamic(
  () =>
    import("@/components/home/Home3DStage").then((mod) => mod.Home3DStage),
  { ssr: false }
);

const CHAPTERS: { id: CharacterChapter; label: string }[] = [
  { id: "hero", label: "HERO" },
  { id: "about", label: "ABOUT" },
  { id: "crafts", label: "CRAFTS" },
  { id: "research", label: "RESEARCH" },
  { id: "work", label: "WORK" },
  { id: "path", label: "PATH" },
  { id: "contact", label: "CONTACT" },
];

const CRAFTS = [
  {
    id: "ai",
    num: "01",
    title: "AI & Federated Systems",
    desc: "Building trust-aware Federated Learning, LLM/VLM agents, and high-resolution vision pipelines.",
    tags: ["PyTorch", "TensorFlow", "Federated Learning", "LLMs"],
  },
  {
    id: "sciento",
    num: "02",
    title: "Scientometrics & Networks",
    desc: "Disambiguated bibliometric mapping and collaboration structure analysis across large research corpora.",
    tags: ["Scopus", "VOSviewer", "CiteSpace", "Biblioshiny"],
  },
  {
    id: "pedagogy",
    num: "03",
    title: "Just-in-Time Pedagogy",
    desc: "Teaching Deep Learning labs and authoring Ekta — introducing formal math at the exact moment code needs it.",
    tags: ["NIT Delhi TA", "Google Colab", "Ekta", "Curriculum"],
  },
];

export function HomeExperienceClient({
  snapshot,
}: {
  snapshot: PortfolioSnapshot;
}) {
  const { viewMode, prefersReducedMotion, theme } = usePortfolio();
  const show3D = viewMode === "3d" && !prefersReducedMotion;

  const [activeChapter, setActiveChapter] = useState<CharacterChapter>("hero");
  const [atmosphere, setAtmosphere] = useState<StudioAtmosphere>(
    theme === "dark" ? "night" : "day"
  );
  const [activeCraftIdx, setActiveCraftIdx] = useState(0);
  const [activeDomainIdx, setActiveDomainIdx] = useState(0);
  const [activeWorkIdx, setActiveWorkIdx] = useState(0);
  const [activePathIdx, setActivePathIdx] = useState(0);
  const [autoTour, setAutoTour] = useState(false);
  const [actionOverride, setActionOverride] = useState<AvatarActionName | null>(
    null
  );
  const [isScrolling, setIsScrolling] = useState(false);

  const sectionRefs = useRef<Record<string, HTMLElement | null>>({});

  useEffect(() => {
    setAtmosphere(theme === "dark" ? "night" : "day");
  }, [theme]);

  useEffect(() => {
    if (!show3D) return;
    let timeoutId: ReturnType<typeof setTimeout> | null = null;
    const onScroll = () => {
      setIsScrolling(true);
      if (timeoutId) clearTimeout(timeoutId);
      timeoutId = setTimeout(() => setIsScrolling(false), 320);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [show3D]);

  useEffect(() => {
    if (!show3D) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute(
              "data-chapter"
            ) as CharacterChapter | null;
            if (id) setActiveChapter(id);
          }
        }
      },
      { threshold: 0.42 }
    );

    CHAPTERS.forEach((c) => {
      const el = sectionRefs.current[c.id];
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [show3D]);

  useEffect(() => {
    if (!autoTour || !show3D) return;
    const timer = setInterval(() => {
      const idx = CHAPTERS.findIndex((c) => c.id === activeChapter);
      const next = CHAPTERS[(idx + 1) % CHAPTERS.length]!;
      scrollToChapter(next.id);
    }, 5200);
    return () => clearInterval(timer);
  }, [autoTour, activeChapter, show3D]);

  const scrollToChapter = (id: CharacterChapter) => {
    const el = sectionRefs.current[id];
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const workSlides = [
    ...snapshot.projects.map((p) => ({
      id: p.id,
      badge: p.status === "running" ? `RUNNING · ${p.progress_pct}%` : "SHIPPED",
      title: p.title,
      subtitle: p.stage_label,
      desc: p.result_impact,
      tags: p.stack_tags.slice(0, 4),
      href: "/projects",
      cta: "View in Workshop",
    })),
    ...snapshot.publications.slice(0, 2).map((pub) => ({
      id: pub.id,
      badge:
        pub.status === "published"
          ? `PUBLISHED · ${pub.year}`
          : "MANUSCRIPT IN PREPARATION",
      title: pub.title,
      subtitle: pub.venue,
      desc: pub.takeaway,
      tags: pub.domain_slugs.slice(0, 4),
      href: "/publications",
      cta: "Read Citation",
    })),
  ];

  const currentWork = workSlides[activeWorkIdx % Math.max(workSlides.length, 1)];
  const currentCraft = CRAFTS[activeCraftIdx] ?? CRAFTS[0]!;
  const currentDomain =
    snapshot.researchDomains[activeDomainIdx] ?? snapshot.researchDomains[0];
  const pathStops = snapshot.education;
  const currentPath = pathStops[activePathIdx] ?? pathStops[0];

  // Quick Academic View
  if (!show3D) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:py-20">
        <div className="space-y-6">
          <div className="flex items-center gap-4">
            {snapshot.profile.avatar_fallback_url && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={snapshot.profile.avatar_fallback_url}
                alt={snapshot.profile.name}
                className="h-20 w-20 rounded-full border border-border object-cover shadow-sm"
              />
            )}
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3.5 py-1 text-xs font-medium text-accent">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Quick Academic View · July 2027 PhD Applicant</span>
              </div>
              <h1 className="mt-2 font-editorial text-4xl font-semibold tracking-tight text-ink sm:text-5xl">
                {snapshot.profile.name}
              </h1>
            </div>
          </div>
          <p className="max-w-3xl text-lg font-medium text-ink-muted">
            {snapshot.profile.headline}
          </p>
          <blockquote className="border-l-2 border-accent pl-4 font-editorial text-base italic text-ink-muted">
            &ldquo;{snapshot.profile.motto}&rdquo;
          </blockquote>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/publications"
              className="inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-white dark:text-slate-950"
            >
              <BookOpen className="h-4 w-4" />
              View Research &amp; Publications
            </Link>
            <Link
              href="/cv"
              className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-5 py-2.5 text-sm font-semibold text-ink hover:border-accent"
            >
              <FileDown className="h-4 w-4 text-accent" />
              Academic CV
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-5 py-2.5 text-sm font-semibold text-ink hover:border-accent"
            >
              Contact
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const isNight = atmosphere === "night";
  const textTone = isNight ? "text-[#edf0f5]" : "text-[#14161b]";
  const mutedTone = isNight ? "text-[#9aa3b2]" : "text-[#575d69]";
  const cardSurface = isNight
    ? "bg-[#131720]/82 border-[#262e3d] text-[#edf0f5]"
    : "bg-white/82 border-[#dfd9ce] text-[#14161b]";

  const activeChapterIdx = CHAPTERS.findIndex((c) => c.id === activeChapter);
  const progressPct =
    CHAPTERS.length > 1
      ? (activeChapterIdx / (CHAPTERS.length - 1)) * 100
      : 0;

  return (
    <div className={`relative ${textTone}`}>
      {/* Fixed Full-Viewport 3D Stage */}
      <div className="fixed inset-0 top-16 z-0">
        <Home3DStage
          chapter={activeChapter}
          avatarGlbUrl={snapshot.profile.avatar_glb_url}
          avatarFallbackUrl={snapshot.profile.avatar_fallback_url}
          actionOverride={actionOverride}
          isScrolling={isScrolling}
          atmosphere={atmosphere}
        />
      </div>

      {/* Scrollable Chapters: on mobile pushed below upper 3D character zone (pt-[46vh]); on desktop tight left/right split */}
      <div className="relative z-10 pb-24">
        {/* 1. HERO */}
        <section
          ref={(el) => {
            sectionRefs.current.hero = el;
          }}
          data-chapter="hero"
          className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-6xl flex-col justify-end px-4 pt-[46vh] pb-20 sm:px-6 lg:justify-end lg:pt-10 lg:pb-24"
        >
          <div className="grid items-end gap-6 lg:grid-cols-12">
            <div className="space-y-2.5 lg:col-span-5">
              <p className="font-mono text-xs font-semibold uppercase tracking-widest text-accent">
                {snapshot.profile.name} · July 2027 PhD
              </p>
              <h1 className="font-editorial text-3xl font-semibold leading-[1.06] tracking-tight sm:text-5xl">
                I research &amp; build the whole system.
              </h1>
            </div>

            <div
              className={`space-y-4 rounded-2xl border p-5 backdrop-blur-md lg:col-span-5 lg:col-start-8 ${cardSurface}`}
            >
              <p className={`text-xs leading-relaxed sm:text-sm ${mutedTone}`}>
                M.Tech CSE researcher at NIT Delhi bridging Intelligent
                Transportation Systems, Federated Learning, LLMs/VLMs, and
                reproducible engineering.
              </p>
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => scrollToChapter("work")}
                  className="inline-flex items-center gap-2 rounded-full bg-[#14161b] px-4 py-2 text-xs font-semibold text-white transition-transform hover:-translate-y-0.5 dark:bg-accent dark:text-slate-950"
                >
                  <span>Explore Work</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
                <Link
                  href="/cv"
                  className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-xs font-semibold transition-colors hover:border-accent"
                >
                  <FileDown className="h-3.5 w-3.5 text-accent" />
                  <span>Academic CV</span>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* 2. ABOUT (Short Personal Context Only — Full Details on /about) */}
        <section
          ref={(el) => {
            sectionRefs.current.about = el;
          }}
          data-chapter="about"
          className="mx-auto flex min-h-[86vh] max-w-6xl flex-col justify-end px-4 pt-[46vh] pb-16 sm:px-6 lg:justify-center lg:pt-12"
        >
          <div className="w-full lg:ml-auto lg:w-[46%]">
            <div className={`rounded-2xl border p-6 backdrop-blur-md ${cardSurface}`}>
              <p className="font-mono text-[11px] uppercase tracking-widest text-accent">
                · About ·
              </p>
              <h2 className="mt-2 font-editorial text-2xl font-semibold leading-tight sm:text-3xl">
                From mathematical theory to the last line of code.
              </h2>
              <p className={`mt-3 text-xs leading-relaxed sm:text-sm ${mutedTone}`}>
                Originally from Uttar Pradesh and now conducting postgraduate CSE
                research at NIT Delhi. I combine analytical clarity with systems
                engineering, preparing for a full-time PhD starting July 2027.
              </p>
              <div className="mt-4 flex flex-wrap gap-4 border-t border-border/50 pt-4 text-xs font-semibold text-accent">
                <Link href="/about" className="inline-flex items-center gap-1 hover:underline">
                  Full Profile &amp; Stack <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link href="/education" className="inline-flex items-center gap-1 hover:underline">
                  Academic Timeline <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* 3. CRAFTS */}
        <section
          ref={(el) => {
            sectionRefs.current.crafts = el;
          }}
          data-chapter="crafts"
          className="relative mx-auto flex min-h-[86vh] max-w-6xl flex-col justify-end px-4 pt-[46vh] pb-16 sm:px-6 lg:justify-center lg:pt-12"
        >
          <div className="w-full space-y-2.5 lg:ml-auto lg:w-[44%]">
            <p className="font-mono text-[11px] uppercase tracking-widest text-accent">
              · Three Crafts, One Workflow ·
            </p>
            {CRAFTS.map((craft, idx) => {
              const active = idx === activeCraftIdx;
              return (
                <button
                  key={craft.id}
                  type="button"
                  onClick={() => setActiveCraftIdx(idx)}
                  className={`w-full rounded-2xl border p-3.5 text-left backdrop-blur-md transition-all ${cardSurface} ${
                    active ? "ring-2 ring-accent" : "opacity-85 hover:opacity-100"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="rounded-lg bg-accent-soft px-2 py-0.5 font-mono text-[11px] font-bold text-accent">
                      {craft.num}
                    </span>
                    <span className="font-editorial text-base font-semibold">
                      {craft.title}
                    </span>
                  </div>
                  {active && (
                    <div className="mt-2.5 space-y-2">
                      <p className={`text-xs leading-relaxed ${mutedTone}`}>
                        {currentCraft.desc}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {currentCraft.tags.map((t) => (
                          <span
                            key={t}
                            className="rounded-md border border-border/60 px-2 py-0.5 font-mono text-[10px]"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </section>

        {/* 4. RESEARCH */}
        <section
          ref={(el) => {
            sectionRefs.current.research = el;
          }}
          data-chapter="research"
          className="relative mx-auto flex min-h-[86vh] max-w-6xl flex-col justify-end px-4 pt-[46vh] pb-16 sm:px-6 lg:justify-center lg:pt-12"
        >
          <div className="w-full space-y-2 lg:ml-auto lg:w-[44%]">
            <p className="font-mono text-[11px] uppercase tracking-widest text-accent">
              · Six Research Fronts ·
            </p>
            {snapshot.researchDomains.map((dom, idx) => {
              const active = idx === activeDomainIdx;
              return (
                <button
                  key={dom.id}
                  type="button"
                  onClick={() => setActiveDomainIdx(idx)}
                  className={`w-full rounded-2xl border p-3 text-left backdrop-blur-md transition-all ${cardSurface} ${
                    active ? "ring-2 ring-accent" : "opacity-85 hover:opacity-100"
                  }`}
                >
                  <p className="font-editorial text-sm font-semibold sm:text-base">
                    {dom.title}
                  </p>
                  {active && currentDomain && (
                    <div className="mt-1.5 space-y-1.5">
                      <p className={`text-xs leading-relaxed ${mutedTone}`}>
                        {currentDomain.summary}
                      </p>
                      <Link
                        href="/research"
                        className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-accent hover:underline"
                      >
                        Constellation Map →
                      </Link>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </section>

        {/* 5. SELECTED WORK (Pushed Wooden CS & Math Bookshelf + Clean Right Showcase) */}
        <section
          ref={(el) => {
            sectionRefs.current.work = el;
          }}
          data-chapter="work"
          className="mx-auto flex min-h-[86vh] max-w-6xl flex-col justify-end px-4 pt-[46vh] pb-16 sm:px-6 lg:justify-center lg:pt-12"
        >
          {currentWork && (
            <div className="w-full lg:ml-auto lg:w-[46%]">
              <div className={`rounded-3xl border p-6 backdrop-blur-md ${cardSurface}`}>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-accent-soft px-3 py-1 font-mono text-[10px] font-semibold text-accent">
                    {currentWork.badge}
                  </span>
                  <span className={`font-mono text-xs ${mutedTone}`}>
                    {String(activeWorkIdx + 1).padStart(2, "0")} /{" "}
                    {String(workSlides.length).padStart(2, "0")}
                  </span>
                </div>

                <h2 className="mt-3 font-editorial text-2xl font-semibold">
                  {currentWork.title}
                </h2>
                <p className="mt-1 font-mono text-xs text-accent">
                  {currentWork.subtitle}
                </p>
                <p className={`mt-3 text-xs leading-relaxed sm:text-sm ${mutedTone}`}>
                  {currentWork.desc}
                </p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {currentWork.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-lg border border-border/60 px-2 py-0.5 font-mono text-[10px]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border/50 pt-4">
                  <Link
                    href={currentWork.href}
                    className="inline-flex items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-xs font-semibold text-white dark:text-slate-950"
                  >
                    <span>{currentWork.cta}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>

                  <div className="flex items-center gap-1.5">
                    {workSlides.map((slide, idx) => (
                      <button
                        key={slide.id}
                        type="button"
                        aria-label={`Show ${slide.title}`}
                        onClick={() => setActiveWorkIdx(idx)}
                        className={`h-2 rounded-full transition-all ${
                          idx === activeWorkIdx
                            ? "w-6 bg-accent"
                            : "w-2 bg-border hover:bg-accent/50"
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* 6. THE PATH */}
        <section
          ref={(el) => {
            sectionRefs.current.path = el;
          }}
          data-chapter="path"
          className="mx-auto flex min-h-[86vh] max-w-6xl flex-col justify-end px-4 pt-[46vh] pb-16 sm:px-6 lg:justify-center lg:pt-12"
        >
          {currentPath && (
            <div className="w-full lg:ml-auto lg:w-[46%]">
              <div className={`rounded-2xl border p-6 backdrop-blur-md ${cardSurface}`}>
                <p className="font-mono text-[11px] uppercase tracking-widest text-accent">
                  · Where I&apos;ve Been ·
                </p>
                <div className="mt-2 flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold text-accent">
                    {currentPath.year_label}
                  </span>
                  {currentPath.score_label && (
                    <span className="rounded-md bg-accent-soft px-2.5 py-0.5 font-mono text-xs font-semibold text-accent">
                      {currentPath.score_label}
                    </span>
                  )}
                </div>
                <h2 className="mt-2 font-editorial text-2xl font-semibold">
                  {currentPath.title}
                </h2>
                <p className={`mt-1 text-xs font-medium ${mutedTone}`}>
                  {currentPath.institution}
                </p>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border/50 pt-4">
                  <div className="flex gap-1.5">
                    {pathStops.map((stop, idx) => (
                      <button
                        key={stop.id}
                        type="button"
                        onClick={() => setActivePathIdx(idx)}
                        className={`rounded-md px-2 py-1 font-mono text-[10px] font-semibold ${
                          idx === activePathIdx
                            ? "bg-accent text-white dark:text-slate-950"
                            : "border border-border/60"
                        }`}
                      >
                        0{idx + 1}
                      </button>
                    ))}
                  </div>
                  <Link
                    href="/education"
                    className="font-mono text-xs font-semibold text-accent hover:underline"
                  >
                    Full Timeline →
                  </Link>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* 7. CONTACT ("Say hi.") */}
        <section
          ref={(el) => {
            sectionRefs.current.contact = el;
          }}
          data-chapter="contact"
          className="mx-auto flex min-h-[82vh] max-w-6xl flex-col justify-end px-4 pt-[46vh] pb-20 sm:px-6 lg:justify-center lg:pt-12"
        >
          <div
            className={`max-w-md space-y-4 rounded-2xl border p-6 backdrop-blur-md lg:border-transparent lg:bg-transparent lg:p-0 lg:backdrop-blur-none ${cardSurface}`}
          >
            <p className="font-mono text-[11px] uppercase tracking-widest text-accent">
              · Let&apos;s Collaborate ·
            </p>
            <h2 className="font-editorial text-4xl font-semibold tracking-tight sm:text-6xl">
              Say hi.
            </h2>
            <p className={`text-xs leading-relaxed sm:text-base ${mutedTone}`}>
              Open to July 2027 full-time PhD supervision, Pre-Doc / RA
              discussions, and research collaborations.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-full bg-[#a3e635] px-5 py-2.5 text-xs font-bold text-[#14161b] transition-transform hover:-translate-y-0.5"
              >
                <span>Let&apos;s talk</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/cv"
                className={`inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-xs font-semibold backdrop-blur-md ${cardSurface}`}
              >
                <FileDown className="h-3.5 w-3.5 text-accent" />
                <span>Download CV</span>
              </Link>
            </div>
          </div>
        </section>
      </div>

      {/* Persistent Bottom Chapter Scrubber */}
      <div
        className={`fixed inset-x-0 bottom-0 z-30 border-t backdrop-blur-md ${
          isNight
            ? "border-[#262e3d] bg-[#0c0f14]/88 text-[#edf0f5]"
            : "border-[#dfd9ce] bg-[#faf8f5]/88 text-[#14161b]"
        }`}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2 sm:px-6">
          <button
            type="button"
            onClick={() => setAutoTour((v) => !v)}
            aria-label={autoTour ? "Pause chapter tour" : "Auto-play chapter tour"}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border bg-surface text-ink hover:border-accent"
          >
            {autoTour ? (
              <Pause className="h-3.5 w-3.5" />
            ) : (
              <Play className="h-3.5 w-3.5" />
            )}
          </button>

          {/* Mobile compact chapter pills */}
          <div className="flex flex-1 gap-1 overflow-x-auto sm:hidden">
            {CHAPTERS.map((chap) => (
              <button
                key={chap.id}
                type="button"
                onClick={() => scrollToChapter(chap.id)}
                className={`shrink-0 rounded-full px-2.5 py-1 font-mono text-[9px] font-semibold ${
                  chap.id === activeChapter
                    ? "bg-accent text-white dark:text-slate-950"
                    : "text-ink-muted"
                }`}
              >
                {chap.label}
              </button>
            ))}
          </div>

          {/* Desktop interactive chapter rail */}
          <div className="relative hidden flex-1 items-center justify-between sm:flex">
            <div className="absolute inset-x-2 top-1/2 h-[2px] -translate-y-1/2 bg-border" />
            <div
              className="absolute left-2 top-1/2 h-[2px] -translate-y-1/2 bg-accent transition-all duration-300"
              style={{ width: `calc(${progressPct}% - 8px)` }}
            />
            {CHAPTERS.map((chap) => {
              const active = chap.id === activeChapter;
              return (
                <button
                  key={chap.id}
                  type="button"
                  onClick={() => scrollToChapter(chap.id)}
                  className="relative z-10 flex flex-col items-center gap-1 px-2"
                >
                  <span
                    className={`h-2.5 w-2.5 rounded-full border transition-all ${
                      active
                        ? "scale-125 border-accent bg-accent"
                        : "border-border bg-surface"
                    }`}
                  />
                  <span
                    className={`font-mono text-[9px] tracking-wider ${
                      active ? "font-bold text-accent" : mutedTone
                    }`}
                  >
                    {chap.label}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Pose + Day/Dusk/Night Switcher */}
          <div className="flex shrink-0 items-center gap-2">
            <select
              aria-label="Avatar action"
              value={actionOverride ?? ""}
              onChange={(e) =>
                setActionOverride(
                  (e.target.value || null) as AvatarActionName | null
                )
              }
              className="hidden rounded-full border border-border bg-surface px-2.5 py-1 font-mono text-[10px] text-ink md:block"
            >
              <option value="">Auto Pose</option>
              <option value="landing">Landing (Hero)</option>
              <option value="explaining">Explaining (About/Research)</option>
              <option value="presenting">Presenting (Crafts)</option>
              <option value="push">Push Bookshelf (Work)</option>
              <option value="running">Running (Path)</option>
              <option value="communicate">Say Hi (Contact)</option>
              <option value="pushups">Pushups</option>
            </select>

            <div className="flex items-center gap-1 rounded-full border border-border bg-surface p-0.5 font-mono text-[10px]">
              {(["day", "dusk", "night"] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setAtmosphere(mode)}
                  className={`rounded-full px-2 py-1 uppercase transition-colors ${
                    atmosphere === mode
                      ? "bg-accent font-semibold text-white dark:text-slate-950"
                      : "text-ink-muted hover:text-ink"
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
