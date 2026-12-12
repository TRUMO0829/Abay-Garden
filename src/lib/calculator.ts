/**
 * Үнийн тооцоолуур (client + server). Параметр нь CMS `calculator` хэсгээс ирнэ.
 * 700 м² тутамд (unitAreaM2) жишиг үнээр, дээш нь бүхэлдэнэ.
 * Шалгалт: 700 м², 2 цацалт, манай баг → 132,000 + 88,000 = 220,000₮ (spray үйлчилгээтэй таарна).
 * Хямдрал: 5,000 м², 2 цацалт, манай баг → 8 нэгж → 1,760,000 − 10% (176,000) = 1,584,000₮.
 * Эзэмшигч: abay-garden-website-architecture.
 */
import type { SiteContent } from "@/lib/cms/schema";

export type CalculatorParams = Pick<
  SiteContent["calculator"],
  "unitAreaM2" | "chemicalPerUnitMnt" | "laborPerUnitMnt" | "toolPriceMnt"
> &
  /** Талбай ≥ discountMinAreaM2 бол бодис + ажлын хөлснөөс discountPercent% (багаж хамаарахгүй). Өгөөгүй бол хямдралгүй. */
  Partial<Pick<SiteContent["calculator"], "discountMinAreaM2" | "discountPercent">>;

export interface EstimateInput {
  areaM2: number;
  sprays: 1 | 2;
  /** crew = манай баг цацна, self = өөрөө цацна */
  mode: "crew" | "self";
  /** self үед цацах багаж худалдаж авах эсэх */
  includeTool?: boolean;
}

export interface Estimate {
  units: number;
  chemicalMnt: number;
  laborMnt: number;
  toolMnt: number;
  /** Хямдралаас өмнөх нийт */
  subtotalMnt: number;
  /** Хямдралын хувь (0 = хямдралгүй) */
  discountPercent: number;
  discountMnt: number;
  totalMnt: number;
}

export function estimateCost(p: CalculatorParams, input: EstimateInput): Estimate {
  const area = Number.isFinite(input.areaM2) && input.areaM2 > 0 ? input.areaM2 : 0;
  const units = area === 0 ? 0 : Math.max(1, Math.ceil(area / Math.max(1, p.unitAreaM2)));
  const chemicalMnt = units * p.chemicalPerUnitMnt * input.sprays;
  const laborMnt = input.mode === "crew" ? units * p.laborPerUnitMnt * input.sprays : 0;
  const toolMnt = input.mode === "self" && input.includeTool && units > 0 ? p.toolPriceMnt : 0;
  const minArea = p.discountMinAreaM2 ?? 0;
  const pct = minArea > 0 && area >= minArea ? Math.max(0, Math.min(90, p.discountPercent ?? 0)) : 0;
  const discountMnt = Math.round(((chemicalMnt + laborMnt) * pct) / 100);
  const subtotalMnt = chemicalMnt + laborMnt + toolMnt;
  return { units, chemicalMnt, laborMnt, toolMnt, subtotalMnt, discountPercent: pct, discountMnt, totalMnt: subtotalMnt - discountMnt };
}

/** "2026-06-01" + 42 → "2026-07-13" (UTC-ээр, цагийн бүсээс хамаарахгүй) */
export function addDaysIso(iso: string, days: number): string {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}
