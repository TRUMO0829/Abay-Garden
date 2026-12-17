/**
 * Захиалгын үнэ (100% урьдчилгаа). Client хураангуй ба server (төлбөрийн нэхэмжлэх) ИЖИЛ функцээр бодно.
 * Server нь client-ээс ирсэн дүнд ХЭЗЭЭ Ч итгэхгүй — үргэлж quoteBooking()-оор дахин бодно.
 * - spray: манай баг цацна (calculator, crew), self: бодис авна (calculator, self, багаж сонголттой)
 * - mow, lawn, tree, pest, haul: CMS booking.priceRules (blockPriceMnt 0 = үнэ ороогүй → no_price)
 * Хямдрал (calculator.discountMinAreaM2 / discountPercent) нь м²-аар бодогдох бүх үйлчилгээнд, багажийг оруулахгүй.
 * Эзэмшигч: abay-garden-website-architecture.
 */
import type { SiteContent } from "@/lib/cms/schema";
import type { ServiceId } from "@/types";
import { estimateCost } from "@/lib/calculator";

export type QuantityUnit = "m2" | "piece";

/** Үйлчилгээ бүрийн тоо хэмжээний нэгж: м² эсвэл ширхэг (мод) */
export const SERVICE_UNIT: Record<ServiceId, QuantityUnit> = {
  spray: "m2",
  self: "m2",
  mow: "m2",
  lawn: "m2",
  tree: "piece",
  /** Модны шавжны бодис цацалт — модны тоогоор */
  pest: "piece",
  /** Өвсний хаягдал зөөвөрлөх — талбайгаар (ачилтын тоо = ceil(м² / blockSize)) */
  haul: "m2",
};

export interface QuoteInput {
  serviceId: ServiceId;
  /** м² эсвэл ширхэг (SERVICE_UNIT) */
  quantity: number | null | undefined;
  /** spray/self: 1 эсвэл 2 цацалт */
  sprays?: 1 | 2;
  /** self: цацах багаж авах эсэх */
  includeTool?: boolean;
}

export type QuoteLineKey = "chemical" | "labor" | "tool" | "service";

export type Quote =
  | {
      ok: true;
      unit: QuantityUnit;
      quantity: number;
      lines: { key: QuoteLineKey; amountMnt: number }[];
      subtotalMnt: number;
      discountPercent: number;
      discountMnt: number;
      totalMnt: number;
    }
  | { ok: false; reason: "quantity_required" | "no_price" };

type PriceContent = Pick<SiteContent, "calculator" | "booking">;

export function quoteBooking(content: PriceContent, input: QuoteInput): Quote {
  const unit = SERVICE_UNIT[input.serviceId];
  const qty = Number.isFinite(input.quantity) && (input.quantity ?? 0) > 0 ? Math.floor(input.quantity as number) : 0;
  if (qty === 0) return { ok: false, reason: "quantity_required" };
  const c = content.calculator;

  if (input.serviceId === "spray" || input.serviceId === "self") {
    const e = estimateCost(c, {
      areaM2: qty,
      sprays: input.sprays === 2 ? 2 : 1,
      mode: input.serviceId === "spray" ? "crew" : "self",
      includeTool: input.serviceId === "self" && !!input.includeTool,
    });
    const lines: { key: QuoteLineKey; amountMnt: number }[] = [{ key: "chemical", amountMnt: e.chemicalMnt }];
    if (e.laborMnt > 0) lines.push({ key: "labor", amountMnt: e.laborMnt });
    if (e.toolMnt > 0) lines.push({ key: "tool", amountMnt: e.toolMnt });
    return { ok: true, unit, quantity: qty, lines, subtotalMnt: e.subtotalMnt, discountPercent: e.discountPercent, discountMnt: e.discountMnt, totalMnt: e.totalMnt };
  }

  const rule = content.booking.priceRules.find((r) => r.service === input.serviceId);
  if (!rule || rule.blockPriceMnt <= 0) return { ok: false, reason: "no_price" };
  const serviceMnt =
    rule.bulkFromQty > 0 && rule.bulkPerUnitMnt > 0 && qty >= rule.bulkFromQty
      ? qty * rule.bulkPerUnitMnt
      : Math.ceil(qty / Math.max(1, rule.blockSize)) * rule.blockPriceMnt;
  const pct =
    unit === "m2" && c.discountMinAreaM2 > 0 && qty >= c.discountMinAreaM2 ? Math.max(0, Math.min(90, c.discountPercent)) : 0;
  const discountMnt = Math.round((serviceMnt * pct) / 100);
  return {
    ok: true,
    unit,
    quantity: qty,
    lines: [{ key: "service", amountMnt: serviceMnt }],
    subtotalMnt: serviceMnt,
    discountPercent: pct,
    discountMnt,
    totalMnt: serviceMnt - discountMnt,
  };
}
