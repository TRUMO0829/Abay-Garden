import { NextResponse } from "next/server";
import { activeProviderIds } from "@/server/payments";
import type { PaymentProvidersResponse } from "@/types";

export const dynamic = "force-dynamic";

/** Тохируулсан (env-д түлхүүртэй) төлбөрийн нийлүүлэгчид. Хоосон = онлайн төлбөр унтраалттай. */
export async function GET() {
  const body: PaymentProvidersResponse = { providers: activeProviderIds() };
  return NextResponse.json(body, { headers: { "Cache-Control": "no-store" } });
}
