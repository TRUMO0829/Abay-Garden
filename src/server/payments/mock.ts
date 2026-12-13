import "server-only";
import type { CreatedInvoice, InvoiceCheck, PaymentGateway, PaymentProviderId } from "@/lib/payments";

/**
 * Хөгжүүлэлтийн mock нийлүүлэгч — зөвхөн NODE_ENV !== "production" ба PAYMENT_MOCK=1.
 * Нэхэмжлэх үүсгэсний дараа 2 дахь checkInvoice-д "paid" буцаана. Бодит нийлүүлэгчийг орлохгүй.
 */
const g = globalThis as unknown as { __mockInvoices?: Map<string, { amountMnt: number; checks: number }> };
const invoices = (g.__mockInvoices ??= new Map());

export function isMockEnabled(): boolean {
  return process.env.NODE_ENV !== "production" && process.env.PAYMENT_MOCK === "1";
}

export function createMockGateway(id: PaymentProviderId): PaymentGateway {
  return {
    id,
    async createInvoice(input): Promise<CreatedInvoice> {
      const invoiceId = `mock-${crypto.randomUUID()}`;
      invoices.set(invoiceId, { amountMnt: input.amountMnt, checks: 0 });
      return {
        invoiceId,
        qrText: `MOCK:${invoiceId}`,
        qrImage: null,
        deeplink: null,
        redirectUrl: null,
        expiresAt: new Date(Date.now() + 30 * 60_000).toISOString(),
      };
    },
    async checkInvoice(invoiceId): Promise<InvoiceCheck> {
      const inv = invoices.get(invoiceId);
      if (!inv) return { state: "failed", paidAmountMnt: null };
      inv.checks += 1;
      return inv.checks >= 2 ? { state: "paid", paidAmountMnt: inv.amountMnt } : { state: "pending", paidAmountMnt: null };
    },
    async cancelInvoice(invoiceId) {
      invoices.delete(invoiceId);
    },
  };
}
