import { NextResponse, type NextRequest } from "next/server";
import { clientIp, rateLimit } from "@/server/rate-limit";
import { reconcile } from "@/server/payments/service";
import type { PaymentStatusResponse } from "@/types";

export const dynamic = "force-dynamic";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const reply = (b: PaymentStatusResponse, status = 200) =>
  NextResponse.json(b, { status, headers: { "Cache-Control": "no-store" } });

/** Захиалгын төлбөрийн төлөв. Утас body `{phone}`-оор (URL-д лог үлдэхгүй). Таарахгүй бол not_found. */
export async function POST(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id: bookingId } = await ctx.params;
  const body: unknown = await req.json().catch(() => null);
  const rawPhone = body && typeof body === "object" ? (body as Record<string, unknown>).phone : null;
  const phone = typeof rawPhone === "string" ? rawPhone.replace(/[\s-]/g, "") : "";

  // Client 4 сек тутам асуудаг: IP-ээр минутад 60.
  const rl = rateLimit(`paystatus:${clientIp(req)}`, 60, 60_000);
  if (!rl.ok) return reply({ error: "rate_limited" }, 429);

  if (!UUID.test(bookingId) || !/^[5-9]\d{7}$/.test(phone)) return reply({ error: "not_found" }, 404);
  try {
    const rec = await reconcile(bookingId);
    if (!rec || rec.phone !== phone) return reply({ error: "not_found" }, 404);
    return reply({ status: rec.status, paidAt: rec.paidAt, holdUntil: rec.holdUntil });
  } catch (e) {
    console.error("[api/payments]", e instanceof Error ? e.message : "error");
    return reply({ error: "server" }, 500);
  }
}
