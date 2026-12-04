// Эзэмшигч: abay-garden-67. Supabase `services` хүснэгтээс. Тохируулаагүй бол content.ts.
import { NextResponse } from "next/server";
import { bookingServices } from "@/lib/content";
import { createAdminClient, isSupabaseConfigured } from "@/lib/supabase/admin";
import type { Service, ServiceId } from "@/types";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(bookingServices.filter((s) => s.active), { headers: { "X-Data-Source": "mock" } });
  }
  const { data, error } = await createAdminClient()
    .from("services")
    .select("id, title, note, price_mnt, sort, active")
    .eq("active", true)
    .order("sort");
  if (error) {
    console.error("[api/services]", error.message);
    return NextResponse.json({ error: "server" }, { status: 500 });
  }
  const services: Service[] = (data ?? []).map((r) => ({
    id: r.id as ServiceId,
    title: r.title,
    note: r.note,
    priceMnt: r.price_mnt,
    sort: r.sort,
    active: r.active,
  }));
  return NextResponse.json(services, { headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600" } });
}
