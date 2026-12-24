import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://cardhub.studio";
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/studio", "/occasions", "/showcase", "/pricing", "/about", "/auth/login", "/auth/register"],
        disallow: ["/api/", "/dashboard", "/templates", "/brand-kit", "/shares", "/settings", "/editor"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
