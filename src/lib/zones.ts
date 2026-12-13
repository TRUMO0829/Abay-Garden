/**
 * Хорооны бүсчлэл — CMS `zones` (админаас засна). Client (хороо dropdown) ба server (бүс тооцох) хоёулаа ашиглана.
 * Эх сурвалж: horoonii011111.xlsx (2026-12-13), бүсийн багануудаар. БЗД-ийн 14-р хороо → 5-р бүс.
 * Эзэмшигч: abay-garden-website-architecture.
 */
import type { SiteContent } from "@/lib/cms/schema";

type Zones = SiteContent["zones"];

/** "15, 16 17-20" → [15,16,17,18,19,20] (давхардалгүй, эрэмбэлсэн) */
export function parseKhoroos(text: string): number[] {
  const out = new Set<number>();
  for (const part of text.split(/[,\s]+/).filter(Boolean)) {
    const m = part.match(/^(\d{1,2})(?:-(\d{1,2}))?$/);
    if (!m) continue;
    const a = Number(m[1]);
    const b = m[2] ? Number(m[2]) : a;
    for (let k = Math.min(a, b); k <= Math.max(a, b) && k - a < 100; k++) if (k > 0) out.add(k);
  }
  return [...out].sort((x, y) => x - y);
}

/** Тухайн дүүрэгт хороо сонгуулах бол [1..khorooCount], үгүй бол null (аймаг, бүсчлэлгүй дүүрэг) */
export function khorooOptions(zones: Zones, region: string): number[] | null {
  const d = zones.districts.find((x) => x.region === region);
  return d ? Array.from({ length: d.khorooCount }, (_, i) => i + 1) : null;
}

/** Дүүрэг + хороо (эсвэл аймаг) → бүс. Бүсгүй бол null (оператор шийднэ). Эхэнд тааралдсан бүс ялна. */
export function zoneFor(zones: Zones, region: string, khoroo: number | null | undefined): { id: number; name: string } | null {
  for (const row of zones.map) {
    if (row.region !== region) continue;
    const list = parseKhoroos(row.khoroos);
    // Хоосон khoroos = дүүрэг/аймаг бүхэлдээ (жишээ: Орхон аймаг → «Эрдэнэт, Булган»)
    if (list.length > 0 && (!khoroo || !list.includes(khoroo))) continue;
    const z = zones.list.find((x) => x.id === row.zone);
    return { id: row.zone, name: z?.name ?? "" };
  }
  return null;
}
