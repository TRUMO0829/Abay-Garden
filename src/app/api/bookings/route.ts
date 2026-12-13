// Эзэмшигч: abay-garden-67. bookingInputSchema → Supabase `create_booking` (service role). Тохируулаагүй бол mock.
import { after, NextResponse } from "next/server";
import { getBookingConfig } from "@/lib/cms/booking-config";
import { getSiteContent } from "@/lib/cms/get-content";
import { notifyNewBooking } from "@/lib/notify";
import { createAdminClient, isSupabaseConfigured } from "@/lib/supabase/admin";
import { bookingInputSchema } from "@/lib/validation";
import { isIsoDate, todayUlaanbaatar } from "@/server/dates";
import { clientIp, rateLimit } from "@/server/rate-limit";
import { getSiteUrl } from "@/lib/site-url";
import { PAYMENT_HOLD_MINUTES, type PaymentGateway, type PaymentProviderId } from "@/lib/payments";
import { quoteBooking, SERVICE_UNIT } from "@/lib/pricing";
import { khorooOptions, zoneFor } from "@/lib/zones";
import { activeProviderIds, getGateway } from "@/server/payments";
import { logPayment, memStore, safeUrl, transition } from "@/server/payments/service";
import type { CreateBookingResponse, PaymentSession } from "@/types";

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

  // Дүүрэг/аймаг, хороо нь CMS-ийн жагсаалтад байх ёстой; бүсийг сервер тооцно.
  const content = await getSiteContent();
  if (!content.booking.regions.some((r) => r.name === input.region)) {
    return reply({ error: "validation", issues: { region: ["Дүүрэг / аймгаа сонгоно уу"] } }, 400);
  }
  const khorooChoices = khorooOptions(content.zones, input.region);
  let khoroo: number | null = null;
  if (khorooChoices) {
    if (!input.khoroo || !khorooChoices.includes(input.khoroo)) {
      return reply({ error: "validation", issues: { khoroo: ["Хороогоо сонгоно уу"] } }, 400);
    }
    khoroo = input.khoroo;
  }
  const zone = zoneFor(content.zones, input.region, khoroo)?.id ?? null;

  // Дүнг ҮРГЭЛЖ сервер бодно (client-ийн дүнд итгэхгүй).
  const unit = SERVICE_UNIT[input.serviceId];
  const quantity = unit === "piece" ? input.quantity : input.areaM2;
  const quote = quoteBooking(content, {
    serviceId: input.serviceId,
    quantity,
    sprays: input.sprays ?? 1,
    includeTool: input.includeTool,
  });
  const providers = activeProviderIds();
  const online = providers.length > 0;
  if (online) {
    if (!input.paymentProvider || !providers.includes(input.paymentProvider)) {
      return reply({ error: "validation", issues: { paymentProvider: ["Төлбөрийн хэлбэрээ сонгоно уу"] } }, 400);
    }
    if (!quote.ok) {
      return quote.reason === "no_price"
        ? reply({ error: "no_price" }, 422)
        : reply({ error: "validation", issues: { [unit === "piece" ? "quantity" : "areaM2"]: ["Тоо хэмжээгээ оруулна уу"] } }, 400);
    }
  }
  const amountMnt = quote.ok ? quote.totalMnt : null;
  const provider = online ? input.paymentProvider! : null;
  const gateway = provider ? getGateway(provider) : null;
  const holdUntil = online ? new Date(Date.now() + PAYMENT_HOLD_MINUTES * 60_000).toISOString() : null;

  // Нэг IP-ээс 10 минутад 5 захиалга.
  const rl = rateLimit(`booking:${clientIp(req)}`, 5, 10 * 60_000);
  if (!rl.ok) return reply({ error: "rate_limited" }, 429, { "Retry-After": String(rl.retryAfter) });

  const notice = {
    serviceTitle: "",
    date: input.date,
    slotLabel: "",
    name: input.name,
    phone: input.phone,
    district: `${input.region}, ${input.district}`,
    areaM2: input.areaM2 ?? null,
    note: input.note || null,
  };

  if (!isSupabaseConfigured()) {
    const id = crypto.randomUUID();
    const headers = { "X-Data-Source": "mock" };
    if (!online || !gateway || amountMnt == null || !holdUntil) return reply({ id }, 201, headers);
    memStore.set(id, {
      id, phone: input.phone, amountMnt, status: "pending", provider, invoiceId: null, holdUntil, paidAt: null,
      notice: { id, ...notice },
    });
    return openInvoice({ id, amountMnt, provider: provider!, gateway, holdUntil, phone: input.phone, headers });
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
    p_khoroo: khoroo,
    p_zone: zone,
    p_sprays: input.serviceId === "spray" || input.serviceId === "self" ? (input.sprays ?? 1) : null,
    p_quantity: unit === "piece" ? (input.quantity ?? null) : null,
    p_amount_mnt: amountMnt,
    p_payment_status: online ? "pending" : "none",
    p_payment_provider: provider,
    p_hold_until: holdUntil,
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
  // Онлайн төлбөртэй бол нэхэмжлэх үүсгэнэ; мэдэгдэл төлөгдсөний дараа л явна (payments/service).
  if (online && gateway && amountMnt != null && holdUntil) {
    return openInvoice({ id, amountMnt, provider: provider!, gateway, holdUntil, phone: input.phone });
  }
  // Мэдэгдэл хариуг саатуулахгүй — хариу илгээгдсэний дараа ажиллана.
  after(async () => {
    const { services, timeSlots } = await getBookingConfig();
    await notifyNewBooking({
      ...notice,
      id,
      serviceTitle: services.find((s) => s.id === input.serviceId)?.title ?? input.serviceId,
      slotLabel: timeSlots.find((t) => t.id === input.slotId)?.label ?? input.slotId,
    });
  });
  return reply({ id, ...(amountMnt != null ? { amountMnt } : {}) }, 201);

  async function openInvoice(a: {
    id: string; amountMnt: number; provider: PaymentProviderId; gateway: PaymentGateway;
    holdUntil: string; phone: string; headers?: HeadersInit;
  }) {
    try {
      const inv = await a.gateway.createInvoice({
        bookingId: a.id,
        amountMnt: a.amountMnt,
        description: `Абая Гарден — захиалга #${a.id.slice(0, 6)}`,
        callbackUrl: `${getSiteUrl()}/api/payments/${a.provider}/callback?booking=${a.id}`,
        customerPhone: a.phone,
      });
      await transition(a.id, ["pending"], "pending", { invoiceId: inv.invoiceId });
      await logPayment({ bookingId: a.id, provider: a.provider, invoiceId: inv.invoiceId, amountMnt: a.amountMnt });
      const payment: PaymentSession = {
        provider: a.provider,
        invoiceId: inv.invoiceId,
        amountMnt: a.amountMnt,
        qrText: inv.qrText,
        qrImage: safeUrl(inv.qrImage),
        deeplink: safeUrl(inv.deeplink),
        redirectUrl: safeUrl(inv.redirectUrl),
        holdUntil: a.holdUntil,
      };
      return reply({ id: a.id, amountMnt: a.amountMnt, payment }, 201, a.headers);
    } catch (e) {
      console.error("[api/bookings] createInvoice", a.provider, e instanceof Error ? e.message : "error");
      await transition(a.id, ["pending"], "failed");
      return reply({ error: "payment_unavailable" }, 503, a.headers);
    }
  }
}
