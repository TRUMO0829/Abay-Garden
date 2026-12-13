import "server-only";
import type { PaymentGateway } from "@/lib/payments";

/**
 * PocketZero адаптер — STUB. Албан ёсны API баримт бичиг ирэх хүртэл endpoint, талбар, гарын үсгийг ЗОХИОХГҮЙ.
 * Env нэрсийг баримтаас хойш тогтооно. Одоогоор идэвхгүй (registry-д орохгүй).
 */
export const pocketzeroConfigured = false;

export const pocketzeroGateway: PaymentGateway = {
  id: "pocketzero",
  async createInvoice() {
    throw new Error("not configured");
  },
  async checkInvoice() {
    throw new Error("not configured");
  },
};
