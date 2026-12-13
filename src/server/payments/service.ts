import "server-only";
import { after } from "next/server";
import { getBookingConfig } from "@/lib/cms/booking-config";
import { notifyNewBooking, type BookingNotice } from "@/lib/notify";
import type { InvoiceCheck, PaymentGateway } from "@/lib/payments";
import { createAdminClient, isSupabaseConfigured } from "@/lib/supabase/admin";
import type { PaymentStatus } from "@/types";
import { getGateway } from "./index";

/** Төлбөрийн төлөв шалгахад хэрэгтэй хураангуй мөр (нууц юм агуулахгүй). */
export interface PayRecord {
  id: string;
  phone: string;
  amountMnt: number | null;
  status: PaymentStatus;
  provider: string | null;
  invoiceId: string | null;
  holdUntil: string | null;
  paidAt: string | null;
}

/** Supabase тохируулаагүй (mock) үед захиалгыг санах ойд хадгална — зөвхөн хөгжүүлэлтийн урсгал туршихад. */
type MemRow = PayRecord & { notice: BookingNotice };
const g = globalThis as unknown as { __payMem?: Map<string, MemRow> };
export const memStore = (g.__payMem ??= new Map<string, MemRow>());

/** Хариуг саатуулахгүй ажиллуулна (route-ийн гадна бол шууд). */
export function defer(fn: () => Promise<void>) {
  try {
    after(fn);
  } catch {
    void fn();
  }
}

const COLS =
  "id, phone, amount_mnt, payment_status, payment_provider, payment_invoice_id, hold_until, paid_at";
type Row = {
  id: string;
  phone: string;
  amount_mnt: number | null;
  payment_status: string;
  payment_provider: string | null;
  payment_invoice_id: string | null;
  hold_until: string | null;
  paid_at: string | null;
};
const fromRow = (r: Row): PayRecord => ({
  id: r.id,
  phone: r.phone,
  amountMnt: r.amount_mnt,
  status: r.payment_status as PaymentStatus,
  provider: r.payment_provider,
  invoiceId: r.payment_invoice_id,
  holdUntil: r.hold_until,
  paidAt: r.paid_at,
});

export async function loadRecord(id: string): Promise<PayRecord | null> {
  if (!isSupabaseConfigured()) {
    const m = memStore.get(id);
    if (!m) return null;
    return {
      id: m.id, phone: m.phone, amountMnt: m.amountMnt, status: m.status, provider: m.provider,
      invoiceId: m.invoiceId, holdUntil: m.holdUntil, paidAt: m.paidAt,
    };
  }
  const { data, error } = await createAdminClient().from("bookings").select(COLS).eq("id", id).maybeSingle();
  if (error || !data) return null;
  return fromRow(data as Row);
}

/** Төлөв шилжүүлэх: зөвхөн `from` төлөвт байвал (idempotent, race-аас хамгаална). true = өөрчлөгдсөн. */
export async function transition(
  id: string,
  from: PaymentStatus[],
  to: PaymentStatus,
  patch: { invoiceId?: string; paidAt?: string } = {},
): Promise<boolean> {
  if (!isSupabaseConfigured()) {
    const m = memStore.get(id);
    if (!m || !from.includes(m.status)) return false;
    m.status = to;
    if (patch.invoiceId) m.invoiceId = patch.invoiceId;
    if (patch.paidAt) m.paidAt = patch.paidAt;
    return true;
  }
  const upd: Record<string, unknown> = { payment_status: to };
  if (patch.invoiceId) upd.payment_invoice_id = patch.invoiceId;
  if (patch.paidAt) upd.paid_at = patch.paidAt;
  const { data, error } = await createAdminClient()
    .from("bookings")
    .update(upd)
    .eq("id", id)
    .in("payment_status", from)
    .select("id");
  if (error) {
    console.error("[payments] transition", error.code);
    return false;
  }
  return (data?.length ?? 0) > 0;
}

/** payments лог (зөвхөн Supabase үед; алдаа төлбөрийн урсгалыг зогсоохгүй). */
export async function logPayment(rec: { bookingId: string; provider: string; invoiceId: string; amountMnt: number }) {
  if (!isSupabaseConfigured()) return;
  const { error } = await createAdminClient().from("payments").insert({
    booking_id: rec.bookingId,
    provider: rec.provider,
    invoice_id: rec.invoiceId,
    amount_mnt: rec.amountMnt,
    status: "pending",
  });
  if (error) console.error("[payments] log", error.code);
}

async function logStatus(rec: PayRecord, status: string) {
  if (!isSupabaseConfigured() || !rec.provider || !rec.invoiceId) return;
  const { error } = await createAdminClient()
    .from("payments")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("provider", rec.provider)
    .eq("invoice_id", rec.invoiceId);
  if (error) console.error("[payments] log status", error.code);
}

/** Төлбөр төлөгдсөн үед л админд мэдэгдэнэ. */
async function notifyPaid(id: string) {
  try {
    let notice: BookingNotice | null = null;
    if (!isSupabaseConfigured()) {
      notice = memStore.get(id)?.notice ?? null;
    } else {
      const { data } = await createAdminClient()
        .from("bookings")
        .select("service_id, date, slot_id, name, phone, region, district, area_m2, note")
        .eq("id", id)
        .maybeSingle();
      if (data) {
        const { services, timeSlots } = await getBookingConfig();
        notice = {
          id,
          serviceTitle: services.find((s) => s.id === data.service_id)?.title ?? data.service_id,
          date: data.date,
          slotLabel: timeSlots.find((t) => t.id === data.slot_id)?.label ?? data.slot_id,
          name: data.name,
          phone: data.phone,
          district: `${data.region ? `${data.region}, ` : ""}${data.district}`,
          areaM2: data.area_m2,
          note: data.note,
        };
      }
    }
    if (notice) await notifyNewBooking(notice);
  } catch (e) {
    console.error("[payments] notify", e instanceof Error ? e.message : "error");
  }
}

/**
 * Төлбөрийн төлөвийг нийлүүлэгчээс дахин шалгаж шинэчилнэ (status endpoint ба callback хоёулаа).
 * - Зөвхөн `pending` үед ажиллана.
 * - paid гэж тэмдэглэх: state === "paid" БА paidAmountMnt === amount_mnt (idempotent).
 * - Хугацаа (hold_until) өнгөрсөн ба төлөгдөөгүй бол expired + cancelInvoice.
 */
export async function reconcile(id: string): Promise<PayRecord | null> {
  const rec = await loadRecord(id);
  if (!rec || rec.status !== "pending") return rec;
  const gateway: PaymentGateway | null = rec.provider ? getGateway(rec.provider) : null;
  const expired = rec.holdUntil ? new Date(rec.holdUntil).getTime() <= Date.now() : false;

  let check: InvoiceCheck | null = null;
  if (gateway && rec.invoiceId) {
    try {
      check = await gateway.checkInvoice(rec.invoiceId);
    } catch (e) {
      console.error("[payments] checkInvoice", rec.provider, e instanceof Error ? e.message : "error");
    }
  }

  if (check?.state === "paid") {
    if (rec.amountMnt != null && check.paidAmountMnt === rec.amountMnt) {
      // Хугацаа дууссан ч мөнгө орсон бол paid гэж тэмдэглэнэ (оператор шийднэ).
      if (await transition(id, ["pending", "expired"], "paid", { paidAt: new Date().toISOString() })) {
        await logStatus(rec, "paid");
        defer(() => notifyPaid(id));
      }
      return loadRecord(id);
    }
    console.error("[payments] дүн таарахгүй", id);
    return rec;
  }

  if (check?.state === "failed" || check?.state === "expired" || expired) {
    const to: PaymentStatus = check?.state === "failed" ? "failed" : "expired";
    if (expired && gateway?.cancelInvoice && rec.invoiceId) {
      try {
        await gateway.cancelInvoice(rec.invoiceId);
      } catch (e) {
        console.error("[payments] cancelInvoice", e instanceof Error ? e.message : "error");
      }
    }
    if (await transition(id, ["pending"], to)) await logStatus(rec, to);
    return loadRecord(id);
  }
  return rec;
}

/**
 * Адаптерээс ирсэн холбоос/зургийг шалгана: зөвхөн `https:` ба `data:image/`.
 * Нийлүүлэгчийн апп схем (баримтад заасан) нэмэгдвэл ALLOWED_APP_SCHEMES-д оруулна. Бусад (javascript: г.м.) → null.
 */
const ALLOWED_APP_SCHEMES: string[] = [];
export function safeUrl(v: string | null | undefined): string | null {
  if (!v) return null;
  const s = v.trim();
  if (/^https:\/\/[^\s]+$/i.test(s) || /^data:image\/(png|jpeg|gif|webp);base64,[A-Za-z0-9+/=]+$/i.test(s)) return s;
  const scheme = /^([a-z][a-z0-9+.-]*):/i.exec(s)?.[1]?.toLowerCase();
  return scheme && ALLOWED_APP_SCHEMES.includes(scheme) ? s : null;
}
