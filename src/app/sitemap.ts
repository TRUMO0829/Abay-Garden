import type { MetadataRoute } from "next";

import { getSiteUrl } from "@/lib/site-url";

const base = getSiteUrl();

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: `${base}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/zahialga`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${base}/uilchilgee`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/une`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/turshlaga`, lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    { url: `${base}/nuutslal`, lastModified: now, changeFrequency: "yearly", priority: 0.2 },
    { url: `${base}/ugugdul-ustgah`, lastModified: now, changeFrequency: "yearly", priority: 0.2 },
  ];
}
