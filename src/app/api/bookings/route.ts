// Эзэмшигч: abay-garden-67. bookingInputSchema → Supabase `create_booking` (service role). Тохируулаагүй бол mock.
import { after, NextResponse } from "next/server";
import { getBookingConfig } from "@/lib/cms/booking-config";
import { getSiteContent } from "@/lib/cms/get-content";
import { notifyNewBooking } from "@/lib/notify";
import { createAdminClient, isSupabaseConfigured } from "@/lib/supabase/admin";
import { bookingInputSchema } from "@/lib/validation";
import { isIsoDate, todayUlaanbaatar } from "@/server/dates";
import { clientIp, rateLimit } from "@/server/rate-limit";
import type { CreateBookingResponse } from "@/types";

export const dynamic = "force-dynamic";

/** Spam хамгаалалтын нууц талбар: маягтад харагдахгүй `website` input. Бөглөгдсөн бол бот гэж үзнэ. */
const HONEYPOT_FIELD = "website";

function reply(body: CreateBookingResponse, status: number, headers?: HeadersInit) {
  return NextResponse.json(body, { status, headers });
}

export async function POST(req: Request) {
  const json: unknown = await req.json().catch(() => null);

  // Honeypot: ботод амжилттай мэт хариулж, юу ч хадгалахгүй.
  if (json && typeof json === "object" && HONEYPOT_FIELD in json) {
    const hp = (json as Record<string, unknown>)[HONEYPOT_FIELD];
    if (typeof hp === "string" && hp.trim() !== "") return reply({ id: crypto.randomUUID() }, 201);
  }

  const parsed = bookingInputSchema.safeParse(json);
  if (!parsed.success) {
    return reply(
      { error: "validation", issues: parsed.error.flatten().fieldErrors as Record<string, string[]> },
      400,
    );
  }
  const input = parsed.data;
  if (!isIsoDate(input.date)) {
    return reply({ error: "validation", issues: { date: ["Өдөр сонгоно уу"] } }, 400);
  }
  if (input.date < todayUlaanbaatar()) return reply({ error: "day_closed" }, 409);

  // Дүүрэг/аймаг нь CMS-ийн жагсаалтад байх ёстой.
  const { booking } = await getSiteContent();
  if (!booking.regions.some((r) => r.name === input.region)) {
    return reply({ error: "validation", issues: { region: ["Дүүрэг / аймгаа сонгоно уу"] } }, 400);
  }

  // Нэг IP-ээс 10 минутад 5 захиалга.
  const rl = rateLimit(`booking:${clientIp(req)}`, 5, 10 * 60_000);
  if (!rl.ok) return reply({ error: "rate_limited" }, 429, { "Retry-After": String(rl.retryAfter) });

  if (!isSupabaseConfigured()) {
    return reply({ id: crypto.randomUUID() }, 201, { "X-Data-Source": "mock" });
  }

  const { data, error } = await createAdminClient().rpc("create_booking", {
    p_service_id: input.serviceId,
    p_date: input.date,
    p_slot_id: input.slotId,
    p_name: input.name,
    p_phone: input.phone,
    p_district: input.district,
    p_area_m2: input.areaM2 ?? null,
    p_note: input.note ? input.note : null,
    p_region: input.region,
  });

  if (error) {
    if (error.message === "slot_full") return reply({ error: "slot_full" }, 409);
    if (error.message === "day_closed") return reply({ error: "day_closed" }, 409);
    if (error.message === "slot_not_found") {
      return reply({ error: "validation", issues: { slotId: ["Цаг сонгоно уу"] } }, 400);
    }
    console.error("[api/bookings]", error.code, error.message);
    return reply({ error: "server" }, 500);
  }
  const id = data as string;
  // Мэдэгдэл хариуг саатуулахгүй — хариу илгээгдсэний дараа ажиллана.
  after(async () => {
    const { services, timeSlots } = await getBookingConfig();
    await notifyNewBooking({
      id,
      serviceTitle: services.find((s) => s.id === input.serviceId)?.title ?? input.serviceId,
      date: input.date,
      slotLabel: timeSlots.find((t) => t.id === input.slotId)?.label ?? input.slotId,
      name: input.name,
      phone: input.phone,
      district: `${input.region}, ${input.district}`,
      areaM2: input.areaM2 ?? null,
      note: input.note || null,
    });
  });
  return reply({ id }, 201);
}
