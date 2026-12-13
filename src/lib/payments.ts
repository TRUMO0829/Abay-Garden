/**
 * Онлайн төлбөрийн гэрээ (Moni, PocketZero — зээлийн апп). Адаптерууд: src/server/payments/* (abay-garden-67).
 *
 * Аюулгүй байдлын дүрэм:
 * 1. Дүнг үргэлж server дээр lib/pricing quoteBooking()-оор бодно, client-ийн дүнд итгэхгүй.
 * 2. Webhook/callback-ийн биед итгэхгүй — зөвхөн «шалгах» дохио. Төлөгдсөн гэж тэмдэглэхийн өмнө
 *    checkInvoice()-оор нийлүүлэгчээс дахин асууж, state === "paid" ба paidAmountMnt === amountMnt байх ёстой.
 * 3. Төлөгдсөн гэж тэмдэглэх нь idempotent (давхар callback ирж болно).
 * 4. Түлхүүрүүд зөвхөн .env.local / Vercel env-д. Лог, хариу, алдааны мессежид түлхүүр, токен гаргахгүй.
 * 5. deeplink/redirectUrl/qrImage-ийг адаптер шалгана: зөвхөн https:, data:image/ эсвэл нийлүүлэгчийн баримтад заасан апп схем (javascript: г.м. хориглоно).
 * 6. Нийлүүлэгчийн API-ийн хаяг, талбар, гарын үсгийн аргыг ЗӨВХӨН албан ёсны баримт бичгээс авна — таамаглахгүй.
 * Эзэмшигч: abay-garden-website-architecture.
 */
export const PAYMENT_PROVIDER_IDS = ["moni", "pocketzero"] as const;
export type PaymentProviderId = (typeof PAYMENT_PROVIDER_IDS)[number];

/** Төлбөр хүлээх хугацаанд цагийг хадгална (зээлийн шийдвэр гарах хугацаа) */
export const PAYMENT_HOLD_MINUTES = 30;

export interface CreateInvoiceInput {
  bookingId: string;
  amountMnt: number;
  /** Нэхэмжлэхийн тайлбар, жишээ: "Абая Гарден — захиалга #ab12cd" */
  description: string;
  /** https://…/api/payments/{provider}/callback?booking={id} */
  callbackUrl: string;
  customerPhone: string;
}

export interface CreatedInvoice {
  invoiceId: string;
  /** QR-д хувиргах текст (байвал) */
  qrText: string | null;
  /** Бэлэн QR зураг (data: эсвэл https:) */
  qrImage: string | null;
  /** Утсан дээр аппыг шууд нээх холбоос */
  deeplink: string | null;
  /** Нийлүүлэгчийн вэб төлбөрийн хуудас */
  redirectUrl: string | null;
  /** ISO */
  expiresAt: string | null;
}

export type InvoiceState = "pending" | "paid" | "failed" | "expired";

export interface InvoiceCheck {
  state: InvoiceState;
  /** Нийлүүлэгчийн мэдээлсэн төлөгдсөн дүн; мэдэхгүй бол null (тэгвэл paid гэж тэмдэглэхгүй) */
  paidAmountMnt: number | null;
}

export interface PaymentGateway {
  id: PaymentProviderId;
  createInvoice(input: CreateInvoiceInput): Promise<CreatedInvoice>;
  checkInvoice(invoiceId: string): Promise<InvoiceCheck>;
  cancelInvoice?(invoiceId: string): Promise<void>;
}
