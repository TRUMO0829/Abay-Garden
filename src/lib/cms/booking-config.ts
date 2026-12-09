import "server-only";
import { unstable_cache } from "next/cache";
import { bookingServices, season as defaultSeason, timeSlots as defaultSlots } from "@/lib/content";
import { createAdminClient, isSupabaseConfigured } from "@/lib/supabase/admin";
import { mdFromNumber } from "@/lib/season";
import type { SeasonRange, Service, ServiceId, TimeSlot } from "@/types";

export const BOOKING_CONFIG_TAG = "booking-config";

/** Ерөнхий улирал (settings.season) — үйлчилгээ өөрийн хугацаагүй үед. */
export type Season = SeasonRange;

export interface BookingConfig {
  /** Бүх үйлчилгээ (идэвхгүй нь ч орно — UI `active`-аар шүүнэ), sort-оор эрэмбэлсэн */
  services: Service[];
  timeSlots: TimeSlot[];
  season: Season;
}

const fallback: BookingConfig = { services: bookingServices, timeSlots: defaultSlots, season: defaultSeason };

const mdToDate = (md: number) => ({ month: Math.floor(md / 100), day: md % 100 });

async function loadBookingConfig(): Promise<BookingConfig> {
  if (!isSupabaseConfigured()) return fallback;
  try {
    const db = createAdminClient();
    const [svc, slots, settings] = await Promise.all([
      db.from("services").select("id, title, note, price_mnt, sort, active, season_start_md, season_end_md").order("sort"),
      db.from("time_slots").select("id, label, start_time, end_time, capacity, sort").order("sort"),
      db.from("settings").select("value").eq("key", "season").maybeSingle(),
    ]);
    if (svc.error || slots.error || settings.error) throw svc.error ?? slots.error ?? settings.error;
    const s = settings.data?.value as { start_md?: number; end_md?: number } | undefined;
    return {
      services: (svc.data ?? []).map((r) => ({
        id: r.id as ServiceId,
        title: r.title,
        note: r.note,
        priceMnt: r.price_mnt,
        sort: r.sort,
        active: r.active,
        season:
          r.season_start_md && r.season_end_md
            ? { start: mdFromNumber(r.season_start_md), end: mdFromNumber(r.season_end_md) }
            : null,
      })),
      timeSlots: (slots.data ?? []).map((r) => ({
        id: r.id,
        label: r.label,
        startTime: String(r.start_time).slice(0, 5),
        endTime: String(r.end_time).slice(0, 5),
        capacity: r.capacity,
        sort: r.sort,
      })),
      season:
        s?.start_md && s?.end_md ? { start: mdToDate(s.start_md), end: mdToDate(s.end_md) } : defaultSeason,
    };
  } catch (e) {
    console.error("[booking-config] уншиж чадсангүй — анхдагч утга:", e instanceof Error ? e.message : e);
    return fallback;
  }
}

/**
 * Үйлчилгээ, цагийн хуваарь, улирал — DB-ээс (админ засна). Кэштэй;
 * админ services / time_slots / settings өөрчлөхөд `revalidateTag(BOOKING_CONFIG_TAG)` дуудна.
 */
export const getBookingConfig = unstable_cache(loadBookingConfig, ["booking-config-v3"], {
  tags: [BOOKING_CONFIG_TAG],
  revalidate: 3600,
});
