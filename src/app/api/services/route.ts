// Эзэмшигч: abay-garden-67. Идэвхтэй үйлчилгээ — getBookingConfig() (кэш tag: booking-config; DB-гүй бол content.ts).
import { NextResponse } from "next/server";
import { getBookingConfig } from "@/lib/cms/booking-config";
import { isSupabaseConfigured } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export async function GET() {
  const { services } = await getBookingConfig();
  return NextResponse.json(
    services.filter((s) => s.active),
    { headers: isSupabaseConfigured() ? { "Cache-Control": "no-store" } : { "X-Data-Source": "mock" } },
  );
}
