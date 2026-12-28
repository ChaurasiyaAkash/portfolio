import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Calendar,
  FileDown,
  FlaskConical,
  Sparkles,
} from "lucide-react";
import {
  getAdminPreviewState,
  getPortfolioSnapshot,
  isSectionLive,
} from "@/lib/data/repository";
import { HomeHeroObservatory } from "@/components/home/HomeHeroObservatory";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { previewHidden } = await getAdminPreviewState();
  const snapshot = await getPortfolioSnapshot({ includeHidden: previewHidden });
  const { profile, news, projects, publications, siteSections } = snapshot;

  const showPhdBanner =
    isSectionLive(siteSections, "phd_lab_affiliation", previewHidden) &&
    Boolean(profile.seo_meta.phd_banner_text);

  const showTravelBanner = Boolean(profile.seo_meta.travel_banner_text);

  const ektaProject = projects.find((p) => p.slug === "ekta");
  const llmPaper = publications.find((p) => p.id === "pub-llm-agents") ?? publications[0];
  const itsPaper = publications.find((p) => p.id === "pub-its-sciento");

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
      {/* Conditional Announcements (strictly omitted when empty) */}
      {(showPhdBanner || showTravelBanner) && (
        <div className="mb-8 space-y-2">
          {showPhdBanner && (
            <div className="rounded-xl border border-accent/30 bg-accent-soft px-4 py-2.5 text-sm font-medium text-accent">
              {profile.seo_meta.phd_banner_text ||
                "PhD / Lab Affiliation Banner (Admin Preview Placeholder)"}
            </div>
          )}
          {showTravelBanner && (
            <div className="rounded-xl border border-border bg-surface px-4 py-2.5 text-sm text-ink-muted">
              {profile.seo_meta.travel_banner_text}
            </div>
          )}
        </div>
      )}

      {/* HTML-First Hero */}
      <section className="grid items-center gap-10 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3.5 py-1 text-xs font-medium text-accent">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Targeting July 2027 Full-Time PhD Admissions</span>
          </div>

          <div className="space-y-3">
            <h1 className="font-editorial text-4xl font-semibold tracking-tight text-ink sm:text-5xl lg:text-6xl">
              {profile.name}
            </h1>
            <p className="text-lg font-medium leading-relaxed text-ink sm:text-xl">
              {profile.headline}
            </p>
          </div>

          <blockquote className="border-l-2 border-accent pl-4 font-editorial text-base italic text-ink-muted sm:text-lg">
            &ldquo;{profile.motto}&rdquo;
          </blockquote>

          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/publications"
              className="inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 dark:text-slate-950"
            >
              <BookOpen className="h-4 w-4" />
              <span>View Research &amp; Publications</span>
            </Link>
            <Link
              href="/projects"
              className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-accent"
            >
              <FlaskConical className="h-4 w-4 text-accent" />
              <span>Explore Projects</span>
            </Link>
            <Link
              href="/cv"
              className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-accent"
            >
              <FileDown className="h-4 w-4 text-accent" />
              <span>Download CV</span>
            </Link>
          </div>
        </div>

        {/* Interactive 3D Avatar / Observatory Viewport */}
        <div className="lg:col-span-5">
          <HomeHeroObservatory
            name={profile.name}
            location={profile.location}
            avatarGlbUrl={profile.avatar_glb_url}
            avatarFallbackUrl={profile.avatar_fallback_url}
          />
        </div>
      </section>

      {/* Recent News Feed */}
      {news.length > 0 && (
        <section className="mt-16">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="font-editorial text-2xl font-semibold text-ink">
              Recent Academic Updates
            </h2>
            <Link
              href="/experience"
              className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline"
            >
              <span>Full timeline</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="academic-card divide-y divide-border">
            {news.slice(0, 6).map((item) => (
              <div
                key={item.id}
                className="flex flex-col gap-2 px-5 py-3.5 sm:flex-row sm:items-baseline sm:gap-6"
              >
                <span className="inline-flex shrink-0 items-center gap-1.5 font-mono text-xs font-semibold text-accent sm:w-28">
                  <Calendar className="h-3.5 w-3.5" />
                  {item.date_label}
                </span>
                <p className="flex-1 text-sm text-ink">{item.text}</p>
                {item.link_url && (
                  <Link
                    href={item.link_url}
                    className="shrink-0 text-xs font-medium text-ink-muted hover:text-accent"
                  >
                    Details →
                  </Link>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Featured Work Trio */}
      <section className="mt-16">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-accent">
              Selected Highlights
            </p>
            <h2 className="mt-1 font-editorial text-2xl font-semibold text-ink">
              Featured Work
            </h2>
          </div>
          <Link
            href="/projects"
            className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline"
          >
            <span>All projects</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {/* Card 1: Ekta */}
          {ektaProject && (
            <article className="academic-card flex flex-col justify-between p-6 transition-colors hover:border-accent">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-accent-soft px-2.5 py-0.5 font-mono text-[11px] font-semibold text-accent">
                    Running · {ektaProject.progress_pct}%
                  </span>
                  <span className="font-mono text-xs text-ink-muted">Knowledge Base</span>
                </div>
                <h3 className="font-editorial text-xl font-semibold text-ink">
                  {ektaProject.title}
                </h3>
                <p className="text-sm leading-relaxed text-ink-muted">
                  {ektaProject.result_impact}
                </p>
              </div>
              <div className="mt-5 pt-4 border-t border-border">
                <Link
                  href="/writing"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline"
                >
                  <span>Browse Ekta shelf</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </article>
          )}

          {/* Card 2: LLM as Agents */}
          {llmPaper && (
            <article className="academic-card flex flex-col justify-between p-6 transition-colors hover:border-accent">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                    Published · {llmPaper.year}
                  </span>
                  <span className="font-mono text-xs text-ink-muted">IJSREM</span>
                </div>
                <h3 className="font-editorial text-xl font-semibold text-ink">
                  {llmPaper.title}
                </h3>
                <p className="text-sm leading-relaxed text-ink-muted">
                  {llmPaper.takeaway}
                </p>
              </div>
              <div className="mt-5 pt-4 border-t border-border">
                <Link
                  href="/publications"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline"
                >
                  <span>Read citation &amp; BibTeX</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </article>
          )}

          {/* Card 3: ITS Scientometric Study */}
          {itsPaper && (
            <article className="academic-card flex flex-col justify-between p-6 transition-colors hover:border-accent">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-amber-500/10 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-amber-700 dark:text-amber-400">
                    Manuscript in Preparation
                  </span>
                  <span className="font-mono text-xs text-ink-muted">1,199 Papers</span>
                </div>
                <h3 className="font-editorial text-xl font-semibold text-ink">
                  {itsPaper.title}
                </h3>
                <p className="text-sm leading-relaxed text-ink-muted">
                  {itsPaper.takeaway}
                </p>
              </div>
              <div className="mt-5 pt-4 border-t border-border">
                <Link
                  href="/research"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline"
                >
                  <span>Explore research constellation</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </article>
          )}
        </div>
      </section>
    </div>
  );
}
