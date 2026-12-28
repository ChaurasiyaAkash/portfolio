import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = (
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://chaurasiyaakash.github.io"
  ).replace(/\/$/, "");

  const publicRoutes = [
    "",
    "/about",
    "/research",
    "/publications",
    "/projects",
    "/education",
    "/experience",
    "/writing",
    "/cv",
    "/contact",
  ];

  const now = new Date();
  return publicRoutes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: now,
    changeFrequency: route === "" || route === "/publications" ? "weekly" : "monthly",
    priority: route === "" ? 1.0 : route === "/cv" || route === "/publications" ? 0.9 : 0.8,
  }));
}
