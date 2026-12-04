"use client";
import { createBrowserClient } from "@supabase/ssr";

/** Browser талын Supabase client (админ нэвтрэлтэд). Захиалга бичихэд ашиглахгүй — /api/bookings ашиглана. */
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );
}
