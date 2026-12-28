export type SectionStatus = "live" | "empty";

export interface SiteSectionConfig {
  key: string;
  visible: boolean;
  status: SectionStatus;
  label?: string;
  description?: string;
}

export interface SocialLinks {
  github: string | null;
  google_scholar: string | null;
  orcid: string | null;
  dblp: string | null;
  semantic_scholar: string | null;
  linkedin: string | null;
  x_twitter: string | null;
  calendly: string | null;
}

export interface FeatureFlags {
  enable3D: boolean;
  showQuickAcademicDefault: boolean;
  showOpenBanner: boolean;
}

export interface SeoMeta {
  title_suffix: string;
  description: string;
  og_image_url: string | null;
  phd_banner_text: string | null;
  travel_banner_text: string | null;
}

export interface ProfileSettings {
  id: string;
  name: string;
  headline: string;
  motto: string;
  location: string;
  public_email: string | null;
  avatar_glb_url: string | null;
  avatar_fallback_url: string | null;
  social_links: SocialLinks;
  feature_flags: FeatureFlags;
  seo_meta: SeoMeta;
}

export interface NewsItem {
  id: string;
  date_label: string;
  text: string;
  link_url: string | null;
  visible: boolean;
  sort_order: number;
}

export interface EducationDetails {
  highlights?: string[];
  courses?: string[];
  semester_breakdown?: { term: string; sgpa: string }[];
  horizon_branches?: {
    id: string;
    title: string;
    subtitle: string;
    locked?: boolean;
    items: string[];
  }[];
}

export interface EducationMilestone {
  id: string;
  key: string;
  stage_label: string;
  title: string;
  institution: string;
  board_or_affiliation: string | null;
  year_label: string;
  score_label: string | null;
  details_json: EducationDetails;
  character_stage: "school" | "secondary" | "btech" | "gate" | "mtech" | "horizon";
  visible: boolean;
  sort_order: number;
}

export interface ResearchDomain {
  id: string;
  slug: string;
  title: string;
  summary: string;
  related_paper_ids: string[];
  visible: boolean;
  sort_order: number;
}

export type PublicationStatus =
  | "published"
  | "preprint"
  | "under_review"
  | "in_preparation";

export type PublicationCategory = "paper" | "patent" | "talk" | "dataset";

export interface PublicationItem {
  id: string;
  title: string;
  authors_text: string;
  self_name_bold_match: string;
  venue: string;
  year: number;
  status: PublicationStatus;
  takeaway: string;
  figure_url: string | null;
  pdf_url: string | null;
  code_url: string | null;
  dataset_url: string | null;
  slides_url: string | null;
  bibtex: string;
  category: PublicationCategory;
  domain_slugs: string[];
  visible: boolean;
  sort_order: number;
}

export type ProjectStatus = "running" | "completed";
export type ProjectCategory = "running" | "completed" | "tools";

export interface ProjectItem {
  id: string;
  title: string;
  slug: string;
  status: ProjectStatus;
  category: ProjectCategory;
  progress_pct: number;
  stage_label: string;
  problem: string;
  stack_tags: string[];
  result_impact: string;
  github_url: string | null;
  demo_url: string | null;
  video_url: string | null;
  paper_url: string | null;
  featured_on_home: boolean;
  visible: boolean;
  sort_order: number;
}

export type ExperienceCategory =
  | "teaching"
  | "mentoring"
  | "curriculum"
  | "internship"
  | "research_internship"
  | "predoc_ra"
  | "full_time"
  | "fellowship"
  | "overseas_visit"
  | "award"
  | "peer_review";

export interface ExperienceItem {
  id: string;
  category: ExperienceCategory;
  title: string;
  org: string;
  period_label: string;
  description_bullets: string[];
  visible: boolean;
  sort_order: number;
}

export type WritingShelf =
  | "ekta"
  | "lab_notebook"
  | "visual_explainer"
  | "blog"
  | "reading_list";

export interface WritingItem {
  id: string;
  shelf: WritingShelf;
  title: string;
  summary: string;
  url_or_slug: string;
  content_md: string | null;
  tags: string[];
  visible: boolean;
  sort_order: number;
}

export type CvDocType = "academic_cv" | "industry_resume";

export interface CvVersion {
  id: string;
  doc_type: CvDocType;
  label: string;
  file_url: string | null;
  version_tag: string;
  updated_at: string;
  is_active: boolean;
  download_count: number;
}

export type ContactStatus = "unread" | "read" | "replied";

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  purpose: "PhD Supervision" | "Research Collaboration" | "Teaching" | "General";
  message: string;
  status: ContactStatus;
  created_at: string;
}

export interface PortfolioSnapshot {
  profile: ProfileSettings;
  siteSections: Record<string, SiteSectionConfig>;
  news: NewsItem[];
  education: EducationMilestone[];
  researchDomains: ResearchDomain[];
  publications: PublicationItem[];
  projects: ProjectItem[];
  experience: ExperienceItem[];
  writing: WritingItem[];
  cvVersions: CvVersion[];
  messages: ContactMessage[];
}
