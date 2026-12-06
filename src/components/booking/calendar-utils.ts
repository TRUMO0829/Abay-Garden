// Эзэмшигч: abay-garden-41. Хуанлийн огнооны туслах функцууд (UTC-ээр тооцож, цагийн бүсийн алдаанаас сэргийлнэ).
import type { DayStatus } from "@/types";

/** Цацалтын улирал (сар, өдөр) — `getBookingConfig().season`-тэй ижил хэлбэр */
export interface Season {
  start: { month: number; day: number };
  end: { month: number; day: number };
}

export interface YearMonth {
  year: number;
  month: number; // 1–12
}

const pad = (n: number) => String(n).padStart(2, "0");

export function toIso(year: number, month: number, day: number): string {
  return `${year}-${pad(month)}-${pad(day)}`;
}

export function parseIso(iso: string): { year: number; month: number; day: number } {
  const [year, month, day] = iso.split("-").map(Number);
  return { year, month, day };
}

export function daysInMonth({ year, month }: YearMonth): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

/** Сарын 1-ний өмнөх хоосон нүдний тоо (Даваа гарагаас эхэлнэ) */
export function leadingBlanks({ year, month }: YearMonth): number {
  return (new Date(Date.UTC(year, month - 1, 1)).getUTCDay() + 6) % 7;
}

export function addMonths({ year, month }: YearMonth, delta: number): YearMonth {
  const index = year * 12 + (month - 1) + delta;
  return { year: Math.floor(index / 12), month: (index % 12) + 1 };
}

export function compareMonths(a: YearMonth, b: YearMonth): number {
  return a.year * 12 + a.month - (b.year * 12 + b.month);
}

export function monthRange(ym: YearMonth): { from: string; to: string } {
  return { from: toIso(ym.year, ym.month, 1), to: toIso(ym.year, ym.month, daysInMonth(ym)) };
}

export function monthLabel({ year, month }: YearMonth): string {
  return `${year} оны ${month}-р сар`;
}

/** "2027-05-27" → "2027 оны 5-р сарын 27" */
export function longDateLabel(iso: string): string {
  const { year, month, day } = parseIso(iso);
  return `${year} оны ${month}-р сарын ${day}`;
}

/** Өнөөдрийн огноо Улаанбаатарын цагаар (YYYY-MM-DD) */
export function todayInUlaanbaatar(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ulaanbaatar" }).format(now);
}

/** Анх харуулах сар: улирал дотор бол энэ сар, улирлын өмнө бол энэ жилийн эхлэх сар, дараа бол дараа жилийнх. */
export function initialMonth(todayIso: string, season: Season): YearMonth {
  const { year, month, day } = parseIso(todayIso);
  const md = month * 100 + day;
  const start = season.start.month * 100 + season.start.day;
  const end = season.end.month * 100 + season.end.day;
  if (md < start) return { year, month: season.start.month };
  if (md <= end) return { year, month };
  return { year: year + 1, month: season.start.month };
}

export const weekdays = [
  { short: "Да", long: "Даваа" },
  { short: "Мя", long: "Мягмар" },
  { short: "Лх", long: "Лхагва" },
  { short: "Пү", long: "Пүрэв" },
  { short: "Ба", long: "Баасан" },
  { short: "Бя", long: "Бямба" },
  { short: "Ня", long: "Ням" },
] as const;

export const statusWord: Record<DayStatus, string> = {
  open: "сул",
  few: "цөөн зай",
  full: "дүүрсэн",
  closed: "боломжгүй",
};
