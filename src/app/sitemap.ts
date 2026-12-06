import type { MetadataRoute } from "next";

import { getSiteUrl } from "@/lib/site-url";

const base = getSiteUrl();

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: `${base}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/zahialga`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${base}/turees`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
  ];
}
