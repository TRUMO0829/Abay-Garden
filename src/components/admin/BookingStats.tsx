// Эзэмшигч: abay-garden-67 — /admin статистик (chart сангүй, энгийн карт/хүснэгт).
import type { SupabaseClient } from "@supabase/supabase-js";
import type { BookingConfig } from "@/lib/cms/booking-config";
import { formatDate } from "@/lib/format";
import { todayUlaanbaatar } from "@/server/dates";

const WEEKDAYS = ["Ня", "Да", "Мя", "Лх", "Пү", "Ба", "Бя"];

function addDays(iso: string, n: number) {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

function Card({ label, value, note }: { label: string; value: number; note?: string }) {
  return (
    <div className="rounded-tile border border-line bg-white p-5">
      <p className="text-sm font-semibold text-muted">{label}</p>
      <p className="mt-1 font-display text-3xl font-bold text-forest">{value.toLocaleString("en-US")}</p>
      {note && <p className="mt-1 text-xs text-muted">{note}</p>}
    </div>
  );
}

function Bars({ title, rows }: { title: string; rows: { label: string; value: number }[] }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <div className="rounded-tile border border-line bg-white p-5">
      <h3 className="text-sm font-bold text-forest">{title}</h3>
      {rows.length ? (
        <ul className="mt-3 grid gap-2">
          {rows.map((r) => (
            <li key={r.label} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 text-sm">
              <span className="truncate text-ink">{r.label}</span>
              <span className="font-bold text-ink">{r.value}</span>
              <span className="col-span-2 mt-1 h-2 rounded-full bg-mint-2">
                <span className="block h-2 rounded-full bg-brand-text" style={{ width: `${(r.value / max) * 100}%` }} />
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-sm text-muted">Өгөгдөл алга.</p>
      )}
    </div>
  );
}

export async function BookingStats({ supabase, config }: { supabase: SupabaseClient; config: BookingConfig }) {
  const today = todayUlaanbaatar();
  const monthStart = `${today.slice(0, 8)}01`;
  const weekEnd = addDays(today, 6);

  const [month, pending, active, all, week] = await Promise.all([
    supabase.from("bookings").select("id", { count: "exact", head: true }).gte("created_at", `${monthStart}T00:00:00+08:00`),
    supabase.from("bookings").select("id", { count: "exact", head: true }).eq("status", "new"),
    supabase.from("bookings").select("id", { count: "exact", head: true }).in("status", ["new", "confirmed"]),
    supabase.from("bookings").select("service_id, district").neq("status", "cancelled").limit(10000),
    supabase.from("bookings").select("date").neq("status", "cancelled").gte("date", today).lte("date", weekEnd),
  ]);

  const bySvc = new Map<string, number>();
  const byDistrict = new Map<string, number>();
  for (const r of all.data ?? []) {
    bySvc.set(r.service_id, (bySvc.get(r.service_id) ?? 0) + 1);
    const d = String(r.district).trim().replace(/\s+/g, " ");
    byDistrict.set(d, (byDistrict.get(d) ?? 0) + 1);
  }
  const svcRows = config.services
    .map((s) => ({ label: s.title, value: bySvc.get(s.id) ?? 0 }))
    .sort((a, b) => b.value - a.value);
  const districtRows = [...byDistrict]
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 5);

  const capacity = config.timeSlots.reduce((s, t) => s + t.capacity, 0);
  const perDay = new Map<string, number>();
  for (const r of week.data ?? []) perDay.set(r.date, (perDay.get(r.date) ?? 0) + 1);
  const days = Array.from({ length: 7 }, (_, i) => addDays(today, i));

  return (
    <section aria-label="Статистик" className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <Card label="Энэ сарын захиалга" value={month.count ?? 0} note="энэ сард ирсэн" />
        <Card label="Шинэ (хүлээгдэж буй)" value={pending.count ?? 0} note="баталгаажуулаагүй" />
        <Card label="Нийт идэвхтэй" value={active.count ?? 0} note="шинэ + баталгаажсан" />
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <Bars title="Үйлчилгээгээр" rows={svcRows} />
        <Bars title="Дүүрэг / аймаг — топ 5" rows={districtRows} />
        <div className="rounded-tile border border-line bg-white p-5">
          <h3 className="text-sm font-bold text-forest">Ирэх 7 хоногийн ачаалал</h3>
          <table className="mt-3 w-full text-sm">
            <thead className="sr-only">
              <tr>
                <th>Өдөр</th>
                <th>Захиалга / багтаамж</th>
              </tr>
            </thead>
            <tbody>
              {days.map((d) => {
                const n = perDay.get(d) ?? 0;
                const pct = capacity ? Math.min(100, (n / capacity) * 100) : 0;
                return (
                  <tr key={d} className="border-t border-line first:border-0">
                    <td className="py-1.5 pr-2 whitespace-nowrap text-ink">
                      {WEEKDAYS[new Date(`${d}T00:00:00Z`).getUTCDay()]} {formatDate(d).slice(5)}
                    </td>
                    <td className="w-full py-1.5">
                      <span className="block h-2 rounded-full bg-mint-2">
                        <span
                          className={`block h-2 rounded-full ${pct >= 100 ? "bg-forest" : "bg-brand-text"}`}
                          style={{ width: `${pct}%` }}
                        />
                      </span>
                    </td>
                    <td className="py-1.5 pl-2 text-right font-bold whitespace-nowrap text-ink">
                      {n}/{capacity}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
