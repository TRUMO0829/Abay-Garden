import "server-only";
import type { DayAvailability, DayStatus } from "@/types";

/** `get_availability` RPC-ийн нэг мөр (өдөр × цаг). */
export interface AvailabilityRow {
  date: string;
  slot_id: string;
  label: string;
  remaining: number;
  day_closed: boolean;
}

/** Нийт үлдсэн зай энэ тооноос бага/тэнцүү бол "few". */
export const FEW_THRESHOLD = 3;

/** Мөрүүдийг өдрөөр нэгтгэж DayAvailability[] болгоно (RPC аль хэдийн date, sort-оор эрэмбэлсэн). */
export function toDayAvailability(rows: AvailabilityRow[]): DayAvailability[] {
  const byDate = new Map<string, { closed: boolean; slots: DayAvailability["slots"] }>();
  for (const r of rows) {
    let day = byDate.get(r.date);
    if (!day) {
      day = { closed: false, slots: [] };
      byDate.set(r.date, day);
    }
    if (r.day_closed) day.closed = true;
    day.slots.push({ id: r.slot_id, label: r.label, remaining: Math.max(0, r.remaining) });
  }

  return [...byDate].map(([date, { closed, slots }]) => {
    const total = slots.reduce((sum, s) => sum + s.remaining, 0);
    let status: DayStatus;
    if (closed) status = "closed";
    else if (total === 0) status = "full";
    else if (total <= FEW_THRESHOLD) status = "few";
    else status = "open";
    return {
      date,
      status,
      // Хаалттай өдөр захиалга авахгүй тул цаг бүрийг 0 болгоно (UI буруу харуулахгүйн тулд).
      slots: closed ? slots.map((s) => ({ ...s, remaining: 0 })) : slots,
    };
  });
}
