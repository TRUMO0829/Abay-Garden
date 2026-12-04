import "server-only";

const ISO = /^\d{4}-\d{2}-\d{2}$/;

/** YYYY-MM-DD бөгөөд жинхэнэ огноо эсэх (2027-02-30 → false). */
export function isIsoDate(v: string | null | undefined): v is string {
  if (!v || !ISO.test(v)) return false;
  const d = new Date(`${v}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
}

export function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000);
}

/** Улаанбаатарын өнөөдрийн огноо (YYYY-MM-DD). */
export function todayUlaanbaatar(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ulaanbaatar" }).format(new Date());
}
