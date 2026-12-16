/**
 * Хорооны бүсчлэл — CMS `zones` (админаас засна). Client (хороо dropdown) ба server (бүс тооцох) хоёулаа ашиглана.
 * Эх сурвалж: horoo_buseer_davhardalgui.xlsx (2026-12-16).
 * Эзэмшигч: abay-garden-website-architecture.
 */
import { fillTemplate, type SiteContent } from "@/lib/cms/schema";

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

/** Тухайн дүүрэгт (`districts`) зөвхөн бүсчлэлд (`map`) бүртгэлтэй хороод, өсөх эрэмбээр. Аймаг, бүсчлэлгүй дүүрэг, хороо бүртгэлгүй бол null. */
export function khorooOptions(zones: Zones, region: string): number[] | null {
  if (!zones.districts.some((x) => x.region === region)) return null;
  const rows = zones.map.filter((row) => row.region === region);
  const list = parseKhoroos(rows.map((row) => row.khoroos).join(","));
  return list.length > 0 ? list : null;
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

/** Хороо dropdown-ын сонголтын шошго: бүсийн нэртэй, бүс олдохгүй бол зөвхөн хороо */
export function khorooOptionLabel(
  zones: Zones,
  region: string,
  khoroo: number,
  templates: { khorooOption: string; khorooOptionZone: string },
): string {
  const zone = zoneFor(zones, region, khoroo)?.name;
  return zone
    ? fillTemplate(templates.khorooOptionZone, { n: String(khoroo), zone })
    : fillTemplate(templates.khorooOption, { n: String(khoroo) });
}
