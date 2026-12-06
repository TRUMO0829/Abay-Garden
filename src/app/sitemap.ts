import type { MetadataRoute } from "next";

const base = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: `${base}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/zahialga`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${base}/turees`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
  ];
}
