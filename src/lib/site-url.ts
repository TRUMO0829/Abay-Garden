/**
 * Сайтын бүтэн хаяг (төгсгөлийн "/"-гүй). Дараалал:
 * 1. NEXT_PUBLIC_SITE_URL (гараар тохируулсан, жишээ нь өөрийн домэйн)
 * 2. VERCEL_PROJECT_PRODUCTION_URL — Vercel-ийн production домэйн (автоматаар, протоколгүй)
 * 3. VERCEL_URL — тухайн deployment-ийн хаяг (preview)
 * 4. http://localhost:3000
 * Эзэмшигч: abay-garden-website-architecture.
 */
export function getSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return explicit.replace(/\/+$/, "");
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim() || process.env.VERCEL_URL?.trim();
  if (vercel) return `https://${vercel.replace(/^https?:\/\//, "").replace(/\/+$/, "")}`;
  return "http://localhost:3000";
}
