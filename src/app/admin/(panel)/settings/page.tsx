// Эзэмшигч: abay-garden-67 — үйлчилгээ, цагийн хуваарь, улирлын тохиргоо.
import { SeasonForm } from "@/components/admin/SeasonForm";
import { ServicesForm } from "@/components/admin/ServicesForm";
import { TimeSlotsForm } from "@/components/admin/TimeSlotsForm";
import type { Season } from "@/lib/cms/booking-config";
import { season as defaultSeason } from "@/lib/content";
import { getAdminContext } from "@/server/admin-auth";
import type { Service, ServiceId, TimeSlot } from "@/types";

const mdToDate = (md: number) => ({ month: Math.floor(md / 100), day: md % 100 });

export default async function AdminSettingsPage() {
  const { supabase, isAdmin } = await getAdminContext();
  if (!isAdmin) return null;

  // Кэшгүй, шууд DB-ээс (нэвтэрсэн админы эрхээр, RLS).
  const [svc, slots, settings] = await Promise.all([
    supabase.from("services").select("id, title, note, price_mnt, sort, active, season_start_md, season_end_md").order("sort"),
    supabase.from("time_slots").select("id, label, start_time, end_time, capacity, sort").order("sort"),
    supabase.from("settings").select("value").eq("key", "season").maybeSingle(),
  ]);
  if (svc.error || slots.error || settings.error) {
    return (
      <p role="alert" className="rounded-tile bg-sun-soft p-6 text-ink">
        Тохиргоог уншиж чадсангүй. Хуудсаа дахин ачаална уу.
      </p>
    );
  }

  const services: Service[] = (svc.data ?? []).map((r) => ({
    id: r.id as ServiceId,
    title: r.title,
    note: r.note,
    priceMnt: r.price_mnt,
    sort: r.sort,
    active: r.active,
    season:
      r.season_start_md && r.season_end_md
        ? { start: mdToDate(r.season_start_md), end: mdToDate(r.season_end_md) }
        : null,
  }));
  const timeSlots: TimeSlot[] = (slots.data ?? []).map((r) => ({
    id: r.id,
    label: r.label,
    startTime: String(r.start_time).slice(0, 5),
    endTime: String(r.end_time).slice(0, 5),
    capacity: r.capacity,
    sort: r.sort,
  }));
  const s = settings.data?.value as { start_md?: number; end_md?: number } | undefined;
  const season: Season =
    s?.start_md && s?.end_md ? { start: mdToDate(s.start_md), end: mdToDate(s.end_md) } : { ...defaultSeason };

  // Цаг бүрийн захиалгын тоо (устгах боломжийг шийднэ).
  const counts = await Promise.all(
    timeSlots.map((t) =>
      supabase.from("bookings").select("id", { count: "exact", head: true }).eq("slot_id", t.id),
    ),
  );
  const bookingCounts = Object.fromEntries(timeSlots.map((t, i) => [t.id, counts[i].count ?? 0]));

  // key: хадгалсны дараа серверээс шинэ өгөгдөл ирэхэд маягтыг дахин эхлүүлнэ (шинэ slot id г.м).
  const slotsKey = timeSlots.map((t) => t.id).join(",");

  return (
    <>
      <h1 className="font-display text-2xl font-bold text-forest sm:text-3xl">Тохиргоо</h1>
      <p className="mt-1 text-muted">Хадгалмагц захиалгын хуудсанд шууд шинэчлэгдэнэ.</p>
      <div className="mt-6 grid gap-6">
        <ServicesForm services={services} />
        <TimeSlotsForm key={slotsKey} slots={timeSlots} bookingCounts={bookingCounts} />
        <SeasonForm season={season} />
      </div>
    </>
  );
}
