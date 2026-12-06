// Эзэмшигч: abay-garden-67. Түрээсийн хүсэлт → rental_requests (service role). Тохируулаагүй бол mock.
import { after, NextResponse } from "next/server";
import { getSiteContent } from "@/lib/cms/get-content";
import { notifyRentalRequest } from "@/lib/notify";
import { createAdminClient, isSupabaseConfigured } from "@/lib/supabase/admin";
import { rentalInputSchema } from "@/lib/validation";
import { isIsoDate, todayUlaanbaatar } from "@/server/dates";
import { clientIp, rateLimit } from "@/server/rate-limit";
import type { CreateRentalResponse } from "@/types";

export const dynamic = "force-dynamic";

function reply(body: CreateRentalResponse, status: number, headers?: HeadersInit) {
  return NextResponse.json(body, { status, headers });
}

export async function POST(req: Request) {
  const json: unknown = await req.json().catch(() => null);

  if (json && typeof json === "object" && "website" in json) {
    const hp = (json as Record<string, unknown>).website;
    if (typeof hp === "string" && hp.trim() !== "") return reply({ id: crypto.randomUUID() }, 201);
  }

  const parsed = rentalInputSchema.safeParse(json);
  if (!parsed.success) {
    return reply({ error: "validation", issues: parsed.error.flatten().fieldErrors as Record<string, string[]> }, 400);
  }
  const input = parsed.data;
  if (!isIsoDate(input.date) || input.date < todayUlaanbaatar()) {
    return reply({ error: "validation", issues: { date: ["Өнөөдрөөс хойшхи өдөр сонгоно уу"] } }, 400);
  }

  const { pricing } = await getSiteContent();
  if (!pricing.rentals.some((r) => r.label === input.item)) return reply({ error: "unknown_item" }, 400);

  const rl = rateLimit(`rental:${clientIp(req)}`, 5, 10 * 60_000);
  if (!rl.ok) return reply({ error: "rate_limited" }, 429, { "Retry-After": String(rl.retryAfter) });

  if (!isSupabaseConfigured()) return reply({ id: crypto.randomUUID() }, 201, { "X-Data-Source": "mock" });

  const { data, error } = await createAdminClient()
    .from("rental_requests")
    .insert({
      item: input.item,
      date: input.date,
      days: input.days,
      name: input.name,
      phone: input.phone,
      note: input.note || null,
    })
    .select("id")
    .single();
  if (error || !data) {
    console.error("[api/rentals]", error?.code, error?.message);
    return reply({ error: "server" }, 500);
  }

  const id = data.id as string;
  after(() => notifyRentalRequest({ id, ...input, note: input.note || null }));
  return reply({ id }, 201);
}
