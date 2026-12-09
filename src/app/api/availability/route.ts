// Эзэмшигч: abay-garden-67. Supabase `get_availability` → DayAvailability[]. Supabase тохируулаагүй бол mock.
import { NextResponse, type NextRequest } from "next/server";
import { mockAvailability } from "@/lib/availability-mock";
import { getBookingConfig } from "@/lib/cms/booking-config";
import { effectiveSeason } from "@/lib/season";
import { SERVICE_IDS } from "@/lib/validation";
import { createAdminClient, isSupabaseConfigured } from "@/lib/supabase/admin";
import { toDayAvailability, type AvailabilityRow } from "@/server/availability";
import { daysBetween, isIsoDate } from "@/server/dates";
import { clientIp, rateLimit } from "@/server/rate-limit";
import type { AvailabilityResponse, ServiceId } from "@/types";

export const dynamic = "force-dynamic";

/** Нэг хүсэлтэд авах дээд хугацаа (хоног). */
const MAX_RANGE_DAYS = 120;

export async function GET(req: NextRequest) {
  const from = req.nextUrl.searchParams.get("from");
  const to = req.nextUrl.searchParams.get("to");
  if (!isIsoDate(from) || !isIsoDate(to) || from > to || daysBetween(from, to) > MAX_RANGE_DAYS) {
    return NextResponse.json(
      { error: `from, to (YYYY-MM-DD) шаардлагатай, хамгийн ихдээ ${MAX_RANGE_DAYS} хоног` },
      { status: 400 },
    );
  }

  const serviceParam = req.nextUrl.searchParams.get("service");
  if (serviceParam !== null && !(SERVICE_IDS as readonly string[]).includes(serviceParam)) {
    return NextResponse.json({ error: "service буруу байна" }, { status: 400 });
  }
  const service = serviceParam as ServiceId | null;

  const rl = rateLimit(`avail:${clientIp(req)}`, 120, 60_000);
  if (!rl.ok) {
    return NextResponse.json({ error: "rate_limited" }, { status: 429, headers: { "Retry-After": String(rl.retryAfter) } });
  }

  if (!isSupabaseConfigured()) {
    const cfg = await getBookingConfig();
    const range = service
      ? effectiveSeason(cfg.services.find((s) => s.id === service), cfg.season)
      : undefined;
    const body: AvailabilityResponse = { days: mockAvailability(from, to, range) };
    return NextResponse.json(body, { headers: { "X-Data-Source": "mock" } });
  }

  const { data, error } = await createAdminClient().rpc("get_availability", {
    p_from: from,
    p_to: to,
    ...(service ? { p_service_id: service } : {}),
  });
  if (error) {
    console.error("[api/availability]", error.message);
    return NextResponse.json({ error: "server" }, { status: 500 });
  }
  const body: AvailabilityResponse = { days: toDayAvailability((data ?? []) as AvailabilityRow[]) };
  return NextResponse.json(body, { headers: { "Cache-Control": "no-store" } });
}
