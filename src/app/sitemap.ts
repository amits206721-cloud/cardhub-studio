import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://cardhub.studio";
  const now = new Date();
  const routes = [
    { path: "", priority: 1.0 },
    { path: "/studio", priority: 0.9 },
    { path: "/occasions", priority: 0.85 },
    { path: "/showcase", priority: 0.9 },
    { path: "/pricing", priority: 0.8 },
    { path: "/about", priority: 0.75 },
    { path: "/auth/login", priority: 0.5 },
    { path: "/auth/register", priority: 0.6 },
  ];

  return routes.map((r) => ({
    url: `${baseUrl}${r.path}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: r.priority,
  }));
}
