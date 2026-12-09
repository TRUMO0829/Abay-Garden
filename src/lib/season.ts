/**
 * Захиалгын хугацааны туслах функцууд (client + server).
 * Эзэмшигч: abay-garden-website-architecture.
 */
import type { MonthDay, SeasonRange, Service } from "@/types";

/** {month:5, day:25} → 525 */
export const mdNumber = (m: MonthDay) => m.month * 100 + m.day;

/** 525 → {month:5, day:25} */
export const mdFromNumber = (n: number): MonthDay => ({ month: Math.floor(n / 100), day: n % 100 });

/** Үйлчилгээний өөрийн хугацаа, байхгүй бол ерөнхий улирал */
export function effectiveSeason(service: Pick<Service, "season"> | null | undefined, fallback: SeasonRange): SeasonRange {
  return service?.season ?? fallback;
}

/** "2027-05-25" тухайн хугацаанд багтах эсэх (жил хамаарахгүй, хоёр тал орно) */
export function isInSeason(iso: string, s: SeasonRange): boolean {
  const md = Number(iso.slice(5, 7)) * 100 + Number(iso.slice(8, 10));
  return md >= mdNumber(s.start) && md <= mdNumber(s.end);
}

/** {5/25 – 9/10} → "5/25 – 9/10" */
export function seasonLabel(s: SeasonRange): string {
  return `${s.start.month}/${s.start.day} – ${s.end.month}/${s.end.day}`;
}

/** Тухайн жилийн хугацааны эхний ба сүүлийн өдөр, ISO-оор */
export function seasonBounds(year: number, s: SeasonRange): { start: string; end: string } {
  const p = (n: number) => String(n).padStart(2, "0");
  return {
    start: `${year}-${p(s.start.month)}-${p(s.start.day)}`,
    end: `${year}-${p(s.end.month)}-${p(s.end.day)}`,
  };
}
