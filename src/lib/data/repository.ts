import { cookies } from "next/headers";
import { SEED_PORTFOLIO } from "@/data/seed";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getAdminSession } from "@/lib/supabase/admin-auth";
import type {
  ContactMessage,
  CvVersion,
  EducationMilestone,
  ExperienceItem,
  NewsItem,
  PortfolioSnapshot,
  ProfileSettings,
  PublicationItem,
  ProjectItem,
  ResearchDomain,
  SiteSectionConfig,
  WritingItem,
} from "@/types/portfolio";

export const ADMIN_PREVIEW_COOKIE = "ac_admin_preview_hidden";

export function isSectionLive(
  sections: Record<string, SiteSectionConfig>,
  key: string,
  previewHidden = false
): boolean {
  if (previewHidden) return true;
  const sec = sections[key];
  if (!sec) return false;
  return sec.visible && sec.status === "live";
}

export function filterVisibleItems<T extends { visible: boolean }>(
  items: T[],
  previewHidden = false
): T[] {
  if (previewHidden) return items;
  return items.filter((item) => item.visible);
}

export async function getAdminPreviewState(): Promise<{
  isAdmin: boolean;
  previewHidden: boolean;
}> {
  const admin = await getAdminSession();
  if (!admin) {
    return { isAdmin: false, previewHidden: false };
  }
  const cookieStore = await cookies();
  const previewHidden = cookieStore.get(ADMIN_PREVIEW_COOKIE)?.value === "1";
  return { isAdmin: true, previewHidden };
}

export async function getPortfolioSnapshot(options?: {
  includeHidden?: boolean;
}): Promise<PortfolioSnapshot> {
  const includeHidden = options?.includeHidden ?? false;

  if (!isSupabaseConfigured()) {
    return buildSnapshotFromSeed(includeHidden);
  }

  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return buildSnapshotFromSeed(includeHidden);

    const [
      profileRes,
      sectionsRes,
      newsRes,
      eduRes,
      domainsRes,
      pubsRes,
      projsRes,
      expRes,
      writingRes,
      cvRes,
      msgRes,
    ] = await Promise.all([
      supabase.from("profile_settings").select("*").eq("id", "default").maybeSingle(),
      supabase.from("site_sections").select("*"),
      supabase.from("news_items").select("*").order("sort_order", { ascending: true }),
      supabase.from("education_milestones").select("*").order("sort_order", { ascending: true }),
      supabase.from("research_domains").select("*").order("sort_order", { ascending: true }),
      supabase.from("publications").select("*").order("sort_order", { ascending: true }),
      supabase.from("projects").select("*").order("sort_order", { ascending: true }),
      supabase.from("experience_items").select("*").order("sort_order", { ascending: true }),
      supabase.from("writing_items").select("*").order("sort_order", { ascending: true }),
      supabase.from("cv_versions").select("*").order("updated_at", { ascending: false }),
      includeHidden
        ? supabase.from("contact_messages").select("*").order("created_at", { ascending: false })
        : Promise.resolve({ data: [] as ContactMessage[], error: null }),
    ]);

    const siteSections: Record<string, SiteSectionConfig> = {
      ...SEED_PORTFOLIO.siteSections,
    };
    if (sectionsRes.data && sectionsRes.data.length > 0) {
      for (const row of sectionsRes.data as SiteSectionConfig[]) {
        siteSections[row.key] = row;
      }
    }

    const profile: ProfileSettings =
      (profileRes.data as ProfileSettings | null) ?? SEED_PORTFOLIO.profile;

    const rawNews =
      newsRes.data && newsRes.data.length > 0
        ? (newsRes.data as NewsItem[])
        : SEED_PORTFOLIO.news;
    const rawEdu =
      eduRes.data && eduRes.data.length > 0
        ? (eduRes.data as EducationMilestone[])
        : SEED_PORTFOLIO.education;
    const rawDomains =
      domainsRes.data && domainsRes.data.length > 0
        ? (domainsRes.data as ResearchDomain[])
        : SEED_PORTFOLIO.researchDomains;
    const rawPubs =
      pubsRes.data && pubsRes.data.length > 0
        ? (pubsRes.data as PublicationItem[])
        : SEED_PORTFOLIO.publications;
    const rawProjs =
      projsRes.data && projsRes.data.length > 0
        ? (projsRes.data as ProjectItem[])
        : SEED_PORTFOLIO.projects;
    const rawExp =
      expRes.data && expRes.data.length > 0
        ? (expRes.data as ExperienceItem[])
        : SEED_PORTFOLIO.experience;
    const rawWriting =
      writingRes.data && writingRes.data.length > 0
        ? (writingRes.data as WritingItem[])
        : SEED_PORTFOLIO.writing;
    const rawCv =
      cvRes.data && cvRes.data.length > 0
        ? (cvRes.data as CvVersion[])
        : SEED_PORTFOLIO.cvVersions;

    return {
      profile,
      siteSections,
      news: filterVisibleItems(rawNews, includeHidden),
      education: filterVisibleItems(rawEdu, includeHidden).filter((m) => {
        if (includeHidden) return true;
        if (m.key === "education_horizon") return true;
        return isSectionLive(siteSections, m.key, includeHidden);
      }),
      researchDomains: filterVisibleItems(rawDomains, includeHidden),
      publications: filterVisibleItems(rawPubs, includeHidden),
      projects: filterVisibleItems(rawProjs, includeHidden),
      experience: filterVisibleItems(rawExp, includeHidden),
      writing: filterVisibleItems(rawWriting, includeHidden),
      cvVersions: includeHidden ? rawCv : rawCv.filter((c) => c.is_active),
      messages: (msgRes.data as ContactMessage[] | null) ?? [],
    };
  } catch {
    return buildSnapshotFromSeed(includeHidden);
  }
}

function buildSnapshotFromSeed(includeHidden: boolean): PortfolioSnapshot {
  const clone = structuredClone(SEED_PORTFOLIO);
  if (includeHidden) return clone;

  return {
    ...clone,
    news: filterVisibleItems(clone.news, false),
    education: clone.education.filter(
      (m) => m.visible && (m.key === "education_horizon" || isSectionLive(clone.siteSections, m.key, false))
    ),
    researchDomains: filterVisibleItems(clone.researchDomains, false),
    publications: filterVisibleItems(clone.publications, false),
    projects: filterVisibleItems(clone.projects, false),
    experience: filterVisibleItems(clone.experience, false),
    writing: filterVisibleItems(clone.writing, false),
    cvVersions: clone.cvVersions.filter((c) => c.is_active),
    messages: [],
  };
}
