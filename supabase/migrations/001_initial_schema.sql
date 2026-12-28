-- Akash Chaurasia Academic Portfolio Schema & RLS
-- Run in Supabase SQL Editor or via `supabase db push`

create extension if not exists "pgcrypto";

-- Helper: verify authenticated admin user
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
as $$
  select auth.role() = 'authenticated';
$$;

-- 1. Profile Settings
create table if not exists public.profile_settings (
  id text primary key default 'default',
  name text not null,
  headline text not null,
  motto text not null,
  location text not null,
  public_email text,
  avatar_glb_url text,
  avatar_fallback_url text,
  social_links jsonb not null default '{}'::jsonb,
  feature_flags jsonb not null default '{"enable3D": true, "showQuickAcademicDefault": false, "showOpenBanner": true}'::jsonb,
  seo_meta jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- 2. Site Sections Visibility Matrix
create table if not exists public.site_sections (
  key text primary key,
  visible boolean not null default false,
  status text not null default 'empty' check (status in ('live', 'empty')),
  label text,
  description text,
  updated_at timestamptz not null default now()
);

-- 3. News Items
create table if not exists public.news_items (
  id uuid primary key default gen_random_uuid(),
  date_label text not null,
  text text not null,
  link_url text,
  visible boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- 4. Education Milestones
create table if not exists public.education_milestones (
  id uuid primary key default gen_random_uuid(),
  key text unique not null,
  stage_label text not null,
  title text not null,
  institution text not null,
  board_or_affiliation text,
  year_label text not null,
  score_label text,
  details_json jsonb not null default '{}'::jsonb,
  character_stage text not null,
  visible boolean not null default true,
  sort_order integer not null default 0
);

-- 5. Research Domains
create table if not exists public.research_domains (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  summary text not null,
  related_paper_ids text[] not null default '{}',
  visible boolean not null default true,
  sort_order integer not null default 0
);

-- 6. Publications
create table if not exists public.publications (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  authors_text text not null,
  self_name_bold_match text not null default 'Akash Chaurasia',
  venue text not null,
  year integer not null,
  status text not null check (status in ('published', 'preprint', 'under_review', 'in_preparation')),
  takeaway text not null,
  figure_url text,
  pdf_url text,
  code_url text,
  dataset_url text,
  slides_url text,
  bibtex text not null,
  category text not null default 'paper' check (category in ('paper', 'patent', 'talk', 'dataset')),
  domain_slugs text[] not null default '{}',
  visible boolean not null default true,
  sort_order integer not null default 0
);

-- 7. Projects
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text unique not null,
  status text not null check (status in ('running', 'completed')),
  category text not null check (category in ('running', 'completed', 'tools')),
  progress_pct integer not null default 0 check (progress_pct >= 0 and progress_pct <= 100),
  stage_label text not null,
  problem text not null,
  stack_tags text[] not null default '{}',
  result_impact text not null,
  github_url text,
  demo_url text,
  video_url text,
  paper_url text,
  featured_on_home boolean not null default false,
  visible boolean not null default true,
  sort_order integer not null default 0
);

-- 8. Experience Items
create table if not exists public.experience_items (
  id uuid primary key default gen_random_uuid(),
  category text not null check (
    category in (
      'teaching', 'mentoring', 'curriculum', 'internship',
      'research_internship', 'predoc_ra', 'full_time',
      'fellowship', 'overseas_visit', 'award', 'peer_review'
    )
  ),
  title text not null,
  org text not null,
  period_label text not null,
  description_bullets text[] not null default '{}',
  visible boolean not null default true,
  sort_order integer not null default 0
);

-- 9. Writing & Knowledge Base Items
create table if not exists public.writing_items (
  id uuid primary key default gen_random_uuid(),
  shelf text not null check (shelf in ('ekta', 'lab_notebook', 'visual_explainer', 'blog', 'reading_list')),
  title text not null,
  summary text not null,
  url_or_slug text not null,
  content_md text,
  tags text[] not null default '{}',
  visible boolean not null default true,
  sort_order integer not null default 0
);

-- 10. CV Versions
create table if not exists public.cv_versions (
  id uuid primary key default gen_random_uuid(),
  doc_type text not null check (doc_type in ('academic_cv', 'industry_resume')),
  label text not null,
  file_url text,
  version_tag text not null,
  updated_at timestamptz not null default now(),
  is_active boolean not null default false,
  download_count integer not null default 0
);

-- 11. Contact Messages
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  purpose text not null,
  message text not null,
  status text not null default 'unread' check (status in ('unread', 'read', 'replied')),
  created_at timestamptz not null default now()
);

-- Enable RLS across all tables
alter table public.profile_settings enable row level security;
alter table public.site_sections enable row level security;
alter table public.news_items enable row level security;
alter table public.education_milestones enable row level security;
alter table public.research_domains enable row level security;
alter table public.publications enable row level security;
alter table public.projects enable row level security;
alter table public.experience_items enable row level security;
alter table public.writing_items enable row level security;
alter table public.cv_versions enable row level security;
alter table public.contact_messages enable row level security;

-- Public Read Policies (only visible / active rows)
create policy "Public can read profile_settings" on public.profile_settings
  for select using (true);

create policy "Public can read site_sections" on public.site_sections
  for select using (true);

create policy "Public can read visible news_items" on public.news_items
  for select using (visible = true);

create policy "Public can read visible education_milestones" on public.education_milestones
  for select using (visible = true);

create policy "Public can read visible research_domains" on public.research_domains
  for select using (visible = true);

create policy "Public can read visible publications" on public.publications
  for select using (visible = true);

create policy "Public can read visible projects" on public.projects
  for select using (visible = true);

create policy "Public can read visible experience_items" on public.experience_items
  for select using (visible = true);

create policy "Public can read visible writing_items" on public.writing_items
  for select using (visible = true);

create policy "Public can read active cv_versions" on public.cv_versions
  for select using (is_active = true);

-- Contact form public insert only
create policy "Public can submit contact_messages" on public.contact_messages
  for insert with check (char_length(name) > 0 and char_length(email) > 2 and char_length(message) > 5);

-- Admin Full Access Policies
create policy "Admin full access profile_settings" on public.profile_settings
  for all using (public.is_admin()) with check (public.is_admin());

create policy "Admin full access site_sections" on public.site_sections
  for all using (public.is_admin()) with check (public.is_admin());

create policy "Admin full access news_items" on public.news_items
  for all using (public.is_admin()) with check (public.is_admin());

create policy "Admin full access education_milestones" on public.education_milestones
  for all using (public.is_admin()) with check (public.is_admin());

create policy "Admin full access research_domains" on public.research_domains
  for all using (public.is_admin()) with check (public.is_admin());

create policy "Admin full access publications" on public.publications
  for all using (public.is_admin()) with check (public.is_admin());

create policy "Admin full access projects" on public.projects
  for all using (public.is_admin()) with check (public.is_admin());

create policy "Admin full access experience_items" on public.experience_items
  for all using (public.is_admin()) with check (public.is_admin());

create policy "Admin full access writing_items" on public.writing_items
  for all using (public.is_admin()) with check (public.is_admin());

create policy "Admin full access cv_versions" on public.cv_versions
  for all using (public.is_admin()) with check (public.is_admin());

create policy "Admin full access contact_messages" on public.contact_messages
  for all using (public.is_admin()) with check (public.is_admin());

-- Storage Buckets (CV PDFs, Publications, 3D/Visual Assets)
insert into storage.buckets (id, name, public)
values
  ('cv-pdfs', 'cv-pdfs', true),
  ('publications', 'publications', true),
  ('assets', 'assets', true)
on conflict (id) do nothing;

create policy "Public read cv-pdfs" on storage.objects
  for select using (bucket_id = 'cv-pdfs');
create policy "Admin write cv-pdfs" on storage.objects
  for all using (bucket_id = 'cv-pdfs' and public.is_admin()) with check (bucket_id = 'cv-pdfs' and public.is_admin());

create policy "Public read publications" on storage.objects
  for select using (bucket_id = 'publications');
create policy "Admin write publications" on storage.objects
  for all using (bucket_id = 'publications' and public.is_admin()) with check (bucket_id = 'publications' and public.is_admin());

create policy "Public read assets" on storage.objects
  for select using (bucket_id = 'assets');
create policy "Admin write assets" on storage.objects
  for all using (bucket_id = 'assets' and public.is_admin()) with check (bucket_id = 'assets' and public.is_admin());
