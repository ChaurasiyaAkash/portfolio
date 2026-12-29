"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import { ArrowRight, BookOpen, FileDown, Pause, Play } from "lucide-react";
import { usePortfolio } from "@/components/providers/PortfolioProvider";
import type { PortfolioSnapshot } from "@/types/portfolio";
import type { CharacterChapter } from "@/components/three/ScholarCharacter3D";
import type { StudioAtmosphere } from "@/components/home/Home3DStage";
import { InteractivePixelBackdrop } from "@/components/home/InteractivePixelBackdrop";
import {
  MaskLineText,
  SpringCharsText,
  TypewriterText,
  WordRevealText,
} from "@/components/home/AnimatedSectionText";

const Home3DStage = dynamic(
  () =>
    import("@/components/home/Home3DStage").then((mod) => mod.Home3DStage),
  { ssr: false }
);

const CHAPTERS: { id: CharacterChapter; label: string }[] = [
  { id: "hero", label: "HERO" },
  { id: "about", label: "ABOUT" },
  { id: "crafts", label: "CRAFTS" },
  { id: "work", label: "WORK" },
  { id: "contact", label: "CONTACT" },
];

const CRAFTS = [
  {
    id: "ai",
    num: "01",
    title: "AI & Federated Systems",
    desc: "Trust-aware decentralized learning, agentic LLMs/VLMs, and fine-grained vision architectures.",
    href: "/research",
    cta: "Research Areas",
  },
  {
    id: "sciento",
    num: "02",
    title: "Scientometrics & Mapping",
    desc: "Large-corpus bibliometric disambiguation and structural science mapping.",
    href: "/publications",
    cta: "Publications",
  },
  {
    id: "pedagogy",
    num: "03",
    title: "Just-in-Time Pedagogy",
    desc: "Deep Learning lab instruction and Ekta — Theory → Mathematics → Code.",
    href: "/writing",
    cta: "Writing & Ekta",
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
  const [activeCraftIdx, setActiveCraftIdx] = useState(0);
  const [autoTour, setAutoTour] = useState(false);
  const [avatarReady, setAvatarReady] = useState(false);

  const handleAvatarReady = useCallback(() => {
    setAvatarReady(true);
  }, []);

  const sectionRefs = useRef<Record<string, HTMLElement | null>>({});

  // Automatically track chapter via scroll intersection (no manual buttons/selectors)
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

  const currentCraft = CRAFTS[activeCraftIdx] ?? CRAFTS[0]!;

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
                alt="Akash Chaurasiya"
                className="h-20 w-20 rounded-full border border-border object-cover shadow-sm"
              />
            )}
            <div>
              <p className="font-mono text-xs uppercase tracking-widest text-accent">
                Hi, I am
              </p>
              <h1 className="mt-1 font-editorial text-4xl font-semibold tracking-tight text-ink sm:text-5xl">
                Akash Chaurasiya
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
              href="/about"
              className="inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-white dark:text-slate-950"
            >
              <BookOpen className="h-4 w-4" />
              About Me
            </Link>
            <Link
              href="/projects"
              className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-5 py-2.5 text-sm font-semibold text-ink hover:border-accent"
            >
              Projects
            </Link>
            <Link
              href="/cv"
              className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-5 py-2.5 text-sm font-semibold text-ink hover:border-accent"
            >
              <FileDown className="h-4 w-4 text-accent" />
              Academic CV
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const atmosphere: StudioAtmosphere = theme === "dark" ? "night" : "day";
  const isNight = atmosphere === "night";
  const textTone = isNight ? "text-[#f8fafc]" : "text-[#0f172a]";
  const mutedTone = isNight ? "text-[#cbd5e1]" : "text-[#334155]";
  const eyebrowTone = isNight ? "text-[#7dd3fc]" : "text-[#0369a1]";
  const borderTone = isNight ? "border-[#334155]" : "border-[#cbd5e1]";
  const cardSurface = isNight
    ? "bg-[#0f141e]/92 border-[#334155] text-[#f8fafc] shadow-2xl"
    : "bg-white/94 border-[#cbd5e1] text-[#0f172a] shadow-xl";
  const primaryBtn = isNight
    ? "bg-[#38bdf8] text-[#090d16] hover:bg-[#7dd3fc]"
    : "bg-[#0f172a] text-white hover:bg-[#1e293b]";
  const secondaryBtn = isNight
    ? "border-[#475569] bg-[#1e293b] text-[#f8fafc] hover:border-[#7dd3fc]"
    : "border-[#cbd5e1] bg-white text-[#0f172a] hover:border-[#0369a1]";

  const activeChapterIdx = CHAPTERS.findIndex((c) => c.id === activeChapter);
  const progressPct =
    CHAPTERS.length > 1
      ? (activeChapterIdx / (CHAPTERS.length - 1)) * 100
      : 0;

  return (
    <div className={`relative ${textTone}`}>
      {/* Instant 0ms Interactive Pixel Backdrop (no wait for 3D bundle) */}
      <div className="fixed inset-0 top-16 z-0 overflow-hidden">
        <InteractivePixelBackdrop
          atmosphere={atmosphere}
          chapter={activeChapter}
        />
      </div>

      {/* Instant 0ms Holographic Crest & Portrait Gap-Filler while 3D Avatar loads */}
      <div
        aria-hidden={avatarReady}
        className={`pointer-events-none fixed inset-0 top-16 z-[1] flex items-start justify-center pt-[10vh] transition-opacity duration-500 lg:items-center lg:pt-0 lg:pb-[10vh] ${
          avatarReady ? "opacity-0" : "opacity-100"
        }`}
      >
        <div className="relative flex flex-col items-center">
          <div className="relative flex h-48 w-48 items-center justify-center sm:h-56 sm:w-56">
            <svg
              viewBox="0 0 220 220"
              className="absolute inset-0 h-full w-full animate-[spin_14s_linear_infinite]"
              fill="none"
            >
              <circle
                cx="110"
                cy="110"
                r="102"
                stroke={isNight ? "#34d399" : "#10b981"}
                strokeWidth="1.75"
                strokeDasharray="18 10 6 10"
                opacity="0.7"
              />
              <circle
                cx="110"
                cy="110"
                r="88"
                stroke={isNight ? "#38bdf8" : "#0284c7"}
                strokeWidth="1.5"
                strokeDasharray="36 14"
                opacity="0.6"
              />
            </svg>
            <div
              className={`relative h-32 w-32 overflow-hidden rounded-full border-2 shadow-2xl sm:h-36 sm:w-36 ${
                isNight
                  ? "border-[#34d399]/60 bg-[#0f172a]"
                  : "border-[#10b981]/60 bg-white"
              }`}
            >
              {snapshot.profile.avatar_fallback_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={snapshot.profile.avatar_fallback_url}
                  alt="Akash Chaurasiya"
                  className="h-full w-full object-cover"
                />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src="/images/ac-logo.jpg"
                  alt="Akash Chaurasiya"
                  className="h-full w-full object-cover"
                />
              )}
            </div>
          </div>
          <div
            className={`mt-3 inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono text-[11px] font-semibold backdrop-blur-md ${
              isNight
                ? "border-[#334155] bg-[#0f141e]/85 text-[#7dd3fc]"
                : "border-[#cbd5e1] bg-white/90 text-[#0369a1]"
            }`}
          >
            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
            <span>Summoning 3D Studio…</span>
          </div>
        </div>
      </div>

      {/* Fixed Full-Viewport 3D Stage */}
      <div className="fixed inset-0 top-16 z-[2]">
        <Home3DStage
          chapter={activeChapter}
          avatarGlbUrl={snapshot.profile.avatar_glb_url}
          avatarFallbackUrl={snapshot.profile.avatar_fallback_url}
          atmosphere={atmosphere}
          onAvatarReady={handleAvatarReady}
        />
      </div>

      {/* Scrollable Home Chapters */}
      <div className="relative z-10 pb-24">
        {/* 1. HERO — Typewriter Letter-by-Letter */}
        <section
          ref={(el) => {
            sectionRefs.current.hero = el;
          }}
          data-chapter="hero"
          className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-6xl flex-col justify-end px-4 pt-[46vh] pb-20 sm:px-6 lg:justify-end lg:pt-10 lg:pb-24"
        >
          <div className="grid items-end gap-6 lg:grid-cols-12">
            <div
              className={`space-y-2 rounded-2xl border p-6 backdrop-blur-md lg:col-span-6 ${cardSurface}`}
            >
              <p className={`font-mono text-xs font-bold uppercase tracking-widest ${eyebrowTone}`}>
                <TypewriterText text="Hi, I am" speedMs={55} showCursor={false} />
              </p>
              <h1 className="font-editorial text-4xl font-bold leading-[1.06] tracking-tight sm:text-5xl lg:text-6xl">
                <TypewriterText
                  text="Akash Chaurasiya"
                  speedMs={65}
                  delayMs={420}
                  showCursor
                />
              </h1>
              <p className={`pt-1 font-mono text-xs font-medium ${mutedTone}`}>
                AI Systems &amp; Computer Science Researcher · NIT Delhi
              </p>
            </div>

            <div
              className={`space-y-4 rounded-2xl border p-6 backdrop-blur-md lg:col-span-5 lg:col-start-8 ${cardSurface}`}
            >
              <p className={`text-sm font-medium leading-relaxed ${mutedTone}`}>
                I explore machine learning, intelligent transportation systems,
                federated learning, and LLMs — turning mathematical ideas into
                clean, deployable software.
              </p>
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => scrollToChapter("work")}
                  className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold transition-transform hover:-translate-y-0.5 ${primaryBtn}`}
                >
                  <span>Explore Work</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
                <Link
                  href="/about"
                  className={`inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-xs font-bold transition-colors ${secondaryBtn}`}
                >
                  <span>About Me</span>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* 2. ABOUT — Word-by-Word Editorial Blur Reveal */}
        <section
          ref={(el) => {
            sectionRefs.current.about = el;
          }}
          data-chapter="about"
          className="mx-auto flex min-h-[84vh] max-w-6xl flex-col justify-end px-4 pt-[46vh] pb-16 sm:px-6 lg:justify-center lg:pt-12"
        >
          <div className="w-full lg:ml-auto lg:w-[46%]">
            <div className={`rounded-2xl border p-6 backdrop-blur-md sm:p-7 ${cardSurface}`}>
              <p className={`font-mono text-xs font-bold uppercase tracking-widest ${eyebrowTone}`}>
                · About ·
              </p>
              <h2 className="mt-2 font-editorial text-2xl font-bold leading-tight sm:text-3xl">
                <WordRevealText text="From curiosity in theory to deployable code." />
              </h2>
              <p className={`mt-3 text-sm leading-relaxed ${mutedTone}`}>
                Originally from Uttar Pradesh and currently working out of New
                Delhi. I bridge formal mathematics, systems engineering, and
                Just-in-Time teaching.
              </p>
              <div className={`mt-4 border-t pt-4 ${borderTone}`}>
                <Link
                  href="/about"
                  className={`inline-flex items-center gap-1.5 text-xs font-bold hover:underline ${eyebrowTone}`}
                >
                  Read my full profile &amp; stack <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* 3. CRAFTS — Staggered Cascade Slide Reveal */}
        <section
          ref={(el) => {
            sectionRefs.current.crafts = el;
          }}
          data-chapter="crafts"
          className="relative mx-auto flex min-h-[84vh] max-w-6xl flex-col justify-end px-4 pt-[46vh] pb-16 sm:px-6 lg:justify-center lg:pt-12"
        >
          <div className="w-full space-y-3 lg:ml-auto lg:w-[46%]">
            <div className={`rounded-xl border px-4 py-2.5 backdrop-blur-md ${cardSurface}`}>
              <p className={`font-mono text-xs font-bold uppercase tracking-widest ${eyebrowTone}`}>
                · Three Crafts ·
              </p>
            </div>
            {CRAFTS.map((craft, idx) => {
              const active = idx === activeCraftIdx;
              return (
                <motion.button
                  key={craft.id}
                  type="button"
                  initial={{ opacity: 0, x: 24 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.4, delay: idx * 0.08 }}
                  onClick={() => setActiveCraftIdx(idx)}
                  className={`w-full rounded-2xl border p-4 text-left backdrop-blur-md transition-all ${cardSurface} ${
                    active ? "ring-2 ring-[#0284c7]" : "opacity-90 hover:opacity-100"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className={`rounded-lg px-2 py-0.5 font-mono text-xs font-bold ${isNight ? "bg-[#1e293b] text-[#7dd3fc]" : "bg-[#e0f2fe] text-[#0369a1]"}`}>
                      {craft.num}
                    </span>
                    <span className="font-editorial text-lg font-bold">
                      {craft.title}
                    </span>
                  </div>
                  {active && (
                    <div className="mt-2.5 space-y-2">
                      <p className={`text-xs leading-relaxed sm:text-sm ${mutedTone}`}>
                        {currentCraft.desc}
                      </p>
                      <Link
                        href={currentCraft.href}
                        className={`inline-flex items-center gap-1 font-mono text-xs font-bold hover:underline ${eyebrowTone}`}
                      >
                        {currentCraft.cta} →
                      </Link>
                    </div>
                  )}
                </motion.button>
              );
            })}
          </div>
        </section>

        {/* 4. WORK — Masked Editorial Headline + Pushed Wooden Bookshelf */}
        <section
          ref={(el) => {
            sectionRefs.current.work = el;
          }}
          data-chapter="work"
          className="mx-auto flex min-h-[84vh] max-w-6xl flex-col justify-end px-4 pt-[46vh] pb-16 sm:px-6 lg:justify-center lg:pt-12"
        >
          <div className="w-full lg:ml-auto lg:w-[46%]">
            <div className={`rounded-2xl border p-6 backdrop-blur-md sm:p-7 ${cardSurface}`}>
              <p className={`font-mono text-xs font-bold uppercase tracking-widest ${eyebrowTone}`}>
                · Workshop &amp; Bookshelf ·
              </p>
              <h2 className="mt-2 font-editorial text-2xl font-bold sm:text-3xl">
                <MaskLineText>Built from Computer Science &amp; Mathematics.</MaskLineText>
              </h2>
              <p className={`mt-3 text-sm leading-relaxed ${mutedTone}`}>
                From the <em>Ekta</em> AI encyclopedia and LaTeX-preserving
                tools to research in Intelligent Transportation Systems,
                Federated Learning, and Computer Vision.
              </p>
              <div className={`mt-5 flex flex-wrap gap-2.5 border-t pt-4 ${borderTone}`}>
                <Link
                  href="/projects"
                  className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold ${primaryBtn}`}
                >
                  <span>Projects 3D Archive</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href="/publications"
                  className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-bold ${secondaryBtn}`}
                >
                  <span>Publications</span>
                </Link>
                <Link
                  href="/research"
                  className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-bold ${secondaryBtn}`}
                >
                  <span>Research Areas</span>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* 5. CONTACT ("Say hi.") — Spring Character-by-Character Pop */}
        <section
          ref={(el) => {
            sectionRefs.current.contact = el;
          }}
          data-chapter="contact"
          className="mx-auto flex min-h-[82vh] max-w-6xl flex-col justify-end px-4 pt-[46vh] pb-20 sm:px-6 lg:justify-center lg:pt-12"
        >
          <div className={`max-w-md space-y-4 rounded-2xl border p-6 backdrop-blur-md sm:p-7 ${cardSurface}`}>
            <p className={`font-mono text-xs font-bold uppercase tracking-widest ${eyebrowTone}`}>
              · Let&apos;s Collaborate ·
            </p>
            <h2 className="font-editorial text-4xl font-bold tracking-tight sm:text-5xl">
              <SpringCharsText text="Say hi." />
            </h2>
            <p className={`text-sm leading-relaxed ${mutedTone}`}>
              Have a research idea, engineering collaboration, or project you&apos;d
              like to discuss? I&apos;d love to hear from you.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-full bg-[#a3e635] px-5 py-2.5 text-xs font-bold text-[#0f172a] transition-transform hover:-translate-y-0.5"
              >
                <span>Let&apos;s talk</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/cv"
                className={`inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-xs font-bold ${secondaryBtn}`}
              >
                <FileDown className="h-3.5 w-3.5" />
                <span>Download CV</span>
              </Link>
            </div>
          </div>
        </section>
      </div>

      {/* Minimal Bottom Chapter Progress Rail (Zero Extra Buttons) */}
      <div
        className={`fixed inset-x-0 bottom-0 z-30 border-t backdrop-blur-md ${
          isNight
            ? "border-[#334155] bg-[#0f141e]/92 text-[#f8fafc]"
            : "border-[#cbd5e1] bg-white/92 text-[#0f172a]"
        }`}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-2 sm:px-6">
          <button
            type="button"
            onClick={() => setAutoTour((v) => !v)}
            aria-label={autoTour ? "Pause chapter tour" : "Auto-play chapter tour"}
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border ${secondaryBtn}`}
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
                className={`shrink-0 rounded-full px-2.5 py-1 font-mono text-[9px] font-bold ${
                  chap.id === activeChapter ? primaryBtn : mutedTone
                }`}
              >
                {chap.label}
              </button>
            ))}
          </div>

          {/* Desktop interactive chapter rail */}
          <div className="relative hidden flex-1 items-center justify-between sm:flex">
            <div className={`absolute inset-x-2 top-1/2 h-[2px] -translate-y-1/2 ${isNight ? "bg-[#334155]" : "bg-[#cbd5e1]"}`} />
            <div
              className={`absolute left-2 top-1/2 h-[2px] -translate-y-1/2 transition-all duration-300 ${isNight ? "bg-[#38bdf8]" : "bg-[#0369a1]"}`}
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
                        ? isNight
                          ? "scale-125 border-[#38bdf8] bg-[#38bdf8]"
                          : "scale-125 border-[#0369a1] bg-[#0369a1]"
                        : isNight
                        ? "border-[#475569] bg-[#0f141e]"
                        : "border-[#94a3b8] bg-white"
                    }`}
                  />
                  <span
                    className={`font-mono text-[9px] tracking-wider ${
                      active ? `font-bold ${eyebrowTone}` : mutedTone
                    }`}
                  >
                    {chap.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
