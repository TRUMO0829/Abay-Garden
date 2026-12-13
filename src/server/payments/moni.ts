import "server-only";
import type { PaymentGateway } from "@/lib/payments";

/**
 * Moni адаптер — STUB. Албан ёсны API баримт бичиг ирэх хүртэл endpoint, талбар, гарын үсгийг ЗОХИОХГҮЙ.
 * Env нэрсийг баримтаас хойш тогтооно. Одоогоор идэвхгүй (registry-д орохгүй).
 */
export const moniConfigured = false;

export const moniGateway: PaymentGateway = {
  id: "moni",
  async createInvoice() {
    throw new Error("not configured");
  },
  async checkInvoice() {
    throw new Error("not configured");
  },
};
