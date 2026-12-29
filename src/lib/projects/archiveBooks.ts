import type { ProjectItem, PublicationItem } from "@/types/portfolio";

export interface ArchiveBookItem {
  id: string;
  index: number;
  code: string;
  title: string;
  author: string;
  year: number;
  clothColor: string;
  inkColor: string;
  kind: string;
  statusLabel: string;
  thickness: number;
  tagline: string;
  shortDesc: string;
  longNote: string;
  sampleText: string;
  metrics: { label: string; value: string }[];
  tags: string[];
  links: { label: string; url: string }[];
  bibtex?: string;
  motifIndex: number;
}

const BOOK_PALETTES: { cloth: string; ink: string }[] = [
  { cloth: "#4c1d95", ink: "#f8fafc" },
  { cloth: "#0f4c4a", ink: "#e7c873" },
  { cloth: "#d9502b", ink: "#fff3e2" },
  { cloth: "#1e3a5f", ink: "#f4f1e8" },
  { cloth: "#c8415b", ink: "#fff1ec" },
  { cloth: "#e0a62a", ink: "#2a1840" },
  { cloth: "#2f5d3a", ink: "#f3ebd3" },
  { cloth: "#111111", ink: "#ff4fb0" },
  { cloth: "#e8e0d0", ink: "#2b2018" },
  { cloth: "#9a8bd0", ink: "#2c1b5a" },
  { cloth: "#0e1b2e", ink: "#f2d34b" },
  { cloth: "#b8d430", ink: "#111111" },
];

export function buildArchiveBooks(
  projects: ProjectItem[],
  publications: PublicationItem[]
): ArchiveBookItem[] {
  const books: ArchiveBookItem[] = [];

  projects.forEach((proj, idx) => {
    const pal = BOOK_PALETTES[idx % BOOK_PALETTES.length]!;
    const links: { label: string; url: string }[] = [];
    if (proj.github_url) links.push({ label: "GitHub Repo", url: proj.github_url });
    if (proj.demo_url) links.push({ label: "Live Demo", url: proj.demo_url });
    if (proj.paper_url) links.push({ label: "Related Paper", url: proj.paper_url });

    books.push({
      id: proj.id,
      index: books.length + 1,
      code: `PRJ-${String((books.length + 1) * 10).padStart(3, "0")}`,
      title: proj.title,
      author: "Akash Chaurasiya",
      year: proj.status === "running" ? 2026 : 2025,
      clothColor: pal.cloth,
      inkColor: pal.ink,
      kind: proj.category === "tools" ? "Pipeline" : "Project",
      statusLabel:
        proj.status === "running"
          ? `RUNNING · ${proj.progress_pct}%`
          : "COMPLETED",
      thickness: 0.14 + ((idx * 3) % 9) * 0.012,
      tagline: proj.stage_label.toLowerCase(),
      shortDesc: proj.problem,
      longNote: proj.result_impact,
      sampleText: `${proj.title}. Problem focus: ${proj.problem} Outcome and engineering impact: ${proj.result_impact} Core stack: ${proj.stack_tags.join(", ")}.`,
      metrics: [
        { label: "STAGE", value: proj.status === "running" ? `${proj.progress_pct}%` : "100%" },
        { label: "STACK TAGS", value: String(proj.stack_tags.length) },
        { label: "CATEGORY", value: proj.category.toUpperCase() },
      ],
      tags: proj.stack_tags,
      links,
      motifIndex: idx,
    });
  });

  publications.forEach((pub, idx) => {
    const palIdx = (projects.length + idx) % BOOK_PALETTES.length;
    const pal = BOOK_PALETTES[palIdx]!;
    const links: { label: string; url: string }[] = [];
    if (pub.pdf_url) links.push({ label: "Read PDF", url: pub.pdf_url });
    if (pub.code_url) links.push({ label: "Source Code", url: pub.code_url });
    if (pub.dataset_url) links.push({ label: "Dataset", url: pub.dataset_url });

    const statusText =
      pub.status === "published"
        ? "PUBLISHED"
        : pub.status === "under_review"
        ? "UNDER REVIEW"
        : pub.status === "preprint"
        ? "PREPRINT"
        : "IN PREPARATION";

    books.push({
      id: pub.id,
      index: books.length + 1,
      code: `PUB-${String((books.length + 1) * 10).padStart(3, "0")}`,
      title: pub.title,
      author: pub.authors_text,
      year: pub.year,
      clothColor: pal.cloth,
      inkColor: pal.ink,
      kind: pub.category === "paper" ? "Paper" : pub.category.toUpperCase(),
      statusLabel: statusText,
      thickness: 0.13 + (((projects.length + idx) * 5) % 11) * 0.011,
      tagline: pub.venue.toLowerCase(),
      shortDesc: pub.takeaway,
      longNote: `${pub.venue} (${pub.year}) — Current lifecycle status: ${statusText}. Domains: ${pub.domain_slugs.join(", ") || "AI & Systems"}.`,
      sampleText: `${pub.title}, authored by ${pub.authors_text}. Venue: ${pub.venue}, ${pub.year}. Key takeaway: ${pub.takeaway}`,
      metrics: [
        { label: "YEAR", value: String(pub.year) },
        { label: "DOMAINS", value: String(Math.max(pub.domain_slugs.length, 1)) },
        { label: "STATUS", value: pub.status === "published" ? "LIVE" : "PREP" },
      ],
      tags: pub.domain_slugs,
      links,
      bibtex: pub.bibtex,
      motifIndex: projects.length + idx,
    });
  });

  return books;
}
