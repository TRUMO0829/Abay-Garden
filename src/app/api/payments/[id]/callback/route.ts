import { NextResponse, type NextRequest } from "next/server";
import { getGateway } from "@/server/payments";
import { reconcile } from "@/server/payments/service";
import { clientIp, rateLimit } from "@/server/rate-limit";

export const dynamic = "force-dynamic";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Нийлүүлэгчийн callback. Биед ИТГЭХГҮЙ: зөвхөн `booking` id-г авч нийлүүлэгчээс дахин шалгана (reconcile).
 * Нийлүүлэгчийн баримт ирсний дараа хариуны хэлбэрийг шаардлагад нь тааруулна — одоогоор үргэлж 200.
 */
async function handle(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  // Зам: /api/payments/{provider}/callback — Next-д ижил түвшинд нэг slug нэр байх ёстой тул `id` нэртэй.
  const { id: provider } = await ctx.params;
  const rl = rateLimit(`paycb:${clientIp(req)}`, 120, 60_000);
  if (rl.ok && getGateway(provider)) {
    let booking = req.nextUrl.searchParams.get("booking");
    if (!booking) {
      const body: unknown = await req.json().catch(() => null);
      const v = body && typeof body === "object" ? (body as Record<string, unknown>).booking : null;
      booking = typeof v === "string" ? v : null;
    }
    if (booking && UUID.test(booking)) {
      try {
        await reconcile(booking);
      } catch (e) {
        console.error("[api/payments/callback]", e instanceof Error ? e.message : "error");
      }
    }
  }
  return NextResponse.json({ ok: true });
}

export const POST = handle;
export const GET = handle;
