import "server-only";
import { PAYMENT_PROVIDER_IDS, type PaymentGateway, type PaymentProviderId } from "@/lib/payments";
import { createMockGateway, isMockEnabled } from "./mock";
import { moniConfigured, moniGateway } from "./moni";
import { pocketzeroConfigured, pocketzeroGateway } from "./pocketzero";

/** Идэвхтэй нийлүүлэгчид. Бодит адаптер тохируулагдаагүй бол зөвхөн dev mock (PAYMENT_MOCK=1). */
export function activeGateways(): PaymentGateway[] {
  const out: PaymentGateway[] = [];
  if (moniConfigured) out.push(moniGateway);
  if (pocketzeroConfigured) out.push(pocketzeroGateway);
  if (out.length === 0 && isMockEnabled()) out.push(...PAYMENT_PROVIDER_IDS.map((id) => createMockGateway(id)));
  return out;
}

export function getGateway(id: string): PaymentGateway | null {
  return activeGateways().find((g) => g.id === id) ?? null;
}

export const activeProviderIds = (): PaymentProviderId[] => activeGateways().map((g) => g.id);
