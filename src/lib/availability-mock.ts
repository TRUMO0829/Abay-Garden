/**
 * Supabase холбогдохоос өмнөх mock availability. API stub ба захиалгын UI хөгжүүлэлтэд ашиглана.
 * Дүрэм: улирлын гадна = closed; 2027-05-26 = full; 2027-05-25 = few (зөвхөн сүүлийн цаг үлдсэн).
 */
import type { DayAvailability, SeasonRange } from "@/types";
import { season as defaultSeason, timeSlots } from "@/lib/content";
import { isInSeason } from "@/lib/season";

/** `range` = тухайн үйлчилгээний хугацаа (байхгүй бол ерөнхий улирал). */
export function mockAvailability(from: string, to: string, range: SeasonRange = defaultSeason): DayAvailability[] {
  const days: DayAvailability[] = [];
  const end = new Date(`${to}T00:00:00Z`);
  for (let d = new Date(`${from}T00:00:00Z`); d <= end; d.setUTCDate(d.getUTCDate() + 1)) {
    const date = d.toISOString().slice(0, 10);
    const closed = !isInSeason(date, range);
    const full = date === "2027-05-26";
    const few = date === "2027-05-25";
    const slots = timeSlots.map((s, i) => ({
      id: s.id,
      label: s.label,
      remaining: closed || full ? 0 : few ? (i === timeSlots.length - 1 ? 1 : 0) : s.capacity,
    }));
    days.push({ date, status: closed ? "closed" : full ? "full" : few ? "few" : "open", slots });
  }
  return days;
}
