import type { MetadataRoute } from "next";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://fitfolio.kr";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: `${SITE}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE}/welcome`, lastModified: now, priority: 0.6 },
    { url: `${SITE}/terms`, lastModified: now, priority: 0.3 },
  ];
}
