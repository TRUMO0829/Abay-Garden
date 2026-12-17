/**
 * Бүх session-ий хуваалцах төрлүүд (гэрээ).
 * Эзэмшигч: abay-garden-45. Өөрчлөлт хэрэгтэй бол abay-garden-45 руу мессеж илгээнэ үү.
 */
import type { PaymentProviderId } from "@/lib/payments";

export type ServiceId = "spray" | "self" | "mow" | "lawn" | "tree" | "pest" | "haul";

/** Сар, өдөр (жил хамаарахгүй) */
export interface MonthDay {
  month: number;
  day: number;
}

/** Захиалга авах хугацаа (хоёр талдаа орно) */
export interface SeasonRange {
  start: MonthDay;
  end: MonthDay;
}

export interface Service {
  id: ServiceId;
  title: string;
  note: string;
  /** Жишиг үнэ (700 м²), төгрөгөөр. null = тохиролцоно */
  priceMnt: number | null;
  sort: number;
  active: boolean;
  /** Энэ үйлчилгээний захиалгын хугацаа. null/байхгүй = ерөнхий улирал (settings.season). */
  season?: SeasonRange | null;
}

export interface TimeSlot {
  id: string; // жишээ: "s0911"
  label: string; // "09:00 – 11:00"
  startTime: string; // "09:00"
  endTime: string; // "11:00"
  capacity: number;
  sort: number;
}

export type BookingStatus = "new" | "confirmed" | "done" | "cancelled";

/** Төлбөрийн төлөв. none = онлайн төлбөргүй (хуучин захиалга эсвэл төлбөр унтраалттай үед) */
export type PaymentStatus = "none" | "pending" | "paid" | "failed" | "expired" | "refunded";
export type { PaymentProviderId };

export interface Booking {
  id: string;
  serviceId: ServiceId;
  date: string; // YYYY-MM-DD
  slotId: string;
  name: string;
  phone: string;
  /** Дүүрэг / аймаг (dropdown). Хуучин захиалгад null. */
  region: string | null;
  /** Дэлгэрэнгүй хаяг (талбарын нэр түүхэн шалтгаанаар `district`) */
  district: string;
  areaM2: number | null;
  note: string | null;
  status: BookingStatus;
  createdAt: string; // ISO
  /** Хороо (UB дүүрэгт). Хуучин захиалгад null. */
  khoroo: number | null;
  /** Бүс (zones.list id) — сервер тооцно. null = бүсгүй, оператор шийднэ. */
  zone: number | null;
  /** Хариуцах баг (админ ононо) */
  crew: string | null;
  /** spray/self: 1|2, бусад null */
  sprays: number | null;
  /** tree, pest: модны тоо; м² үйлчилгээнд null (areaM2-г үз) */
  quantity: number | null;
  /** Сервер бодсон нийт дүн (₮). Хуучин захиалгад null. */
  amountMnt: number | null;
  paymentStatus: PaymentStatus;
  paymentProvider: PaymentProviderId | null;
  paidAt: string | null;
}

/** open = сул, few = цөөн зай (нийт үлдсэн ≤ 3), full = дүүрсэн, closed = улирлын гадна / хаасан */
export type DayStatus = "open" | "few" | "full" | "closed";

export interface SlotAvailability {
  id: string;
  label: string;
  remaining: number;
}

export interface DayAvailability {
  date: string; // YYYY-MM-DD
  status: DayStatus;
  slots: SlotAvailability[];
}

/** GET /api/availability хариу */
export interface AvailabilityResponse {
  days: DayAvailability[];
}

/** POST /api/bookings хариу */
export type CreateBookingResponse =
  /** payment байхгүй = онлайн төлбөр унтраалттай (хуучин урсгал) */
  | { id: string; amountMnt?: number; payment?: PaymentSession }
  | { error: "validation"; issues: Record<string, string[]> }
  | { error: "slot_full" | "day_closed" | "rate_limited" | "server" | "payment_unavailable" | "no_price" };

/** Төлбөрийн дэлгэцэд хэрэгтэй мэдээлэл (нууц юм агуулахгүй) */
export interface PaymentSession {
  provider: PaymentProviderId;
  invoiceId: string;
  amountMnt: number;
  qrText: string | null;
  qrImage: string | null;
  deeplink: string | null;
  redirectUrl: string | null;
  /** Цаг хадгалах хугацаа дуусах (ISO) */
  holdUntil: string;
}

/** POST /api/payments/{bookingId} body `{ phone }` хариу (client 4 сек тутам асууна). Утсыг URL-д бүү дамжуул — логт үлдэнэ. */
export type PaymentStatusResponse =
  | { status: PaymentStatus; paidAt: string | null; holdUntil: string | null }
  | { error: "not_found" | "rate_limited" | "server" };

/** GET /api/payments/providers хариу — .env-д тохируулсан нийлүүлэгчид. Хоосон = онлайн төлбөр унтраалттай. */
export interface PaymentProvidersResponse {
  providers: PaymentProviderId[];
}

/* ---- Медиа (галерей, лабораторийн тайлан) — cms_media + storage bucket `abay-media` ---- */
export type MediaKind = "photo" | "document";

export interface MediaItem {
  id: string;
  kind: MediaKind;
  title: string;
  caption: string | null;
  /** storage доторх зам */
  path: string;
  /** Нийтийн бүтэн URL (getMedia() бөглөнө) */
  url: string;
  sort: number;
  createdAt: string;
}

/* ---- Фэйсбүүкийн постер — fb_posts + bucket `abay-media` (fb/...) ---- */
export interface FacebookPost { id: string; fbPostId: string; message: string | null; permalinkUrl: string; imagePath: string; imageUrl: string; createdTime: string; hidden: boolean; }
export interface FacebookSyncResult { ok: boolean; fetched: number; added: number; updated: number; skipped: number; error?: "not_configured" | "graph_error" | "storage_error" | "db_error"; }

