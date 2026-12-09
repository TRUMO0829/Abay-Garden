/**
 * Бүх session-ий хуваалцах төрлүүд (гэрээ).
 * Эзэмшигч: abay-garden-45. Өөрчлөлт хэрэгтэй бол abay-garden-45 руу мессеж илгээнэ үү.
 */

export type ServiceId = "spray" | "self" | "mow" | "lawn" | "tree";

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

export interface Booking {
  id: string;
  serviceId: ServiceId;
  date: string; // YYYY-MM-DD
  slotId: string;
  name: string;
  phone: string;
  /** Дэлгэрэнгүй хаяг (талбарын нэр түүхэн шалтгаанаар `district`) */
  district: string;
  areaM2: number | null;
  note: string | null;
  status: BookingStatus;
  createdAt: string; // ISO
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
  | { id: string }
  | { error: "validation"; issues: Record<string, string[]> }
  | { error: "slot_full" | "day_closed" | "rate_limited" | "server" };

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

/* ---- Түрээсийн хүсэлт — rental_requests ---- */
export type RentalStatus = BookingStatus;

export interface RentalRequest {
  id: string;
  item: string;
  date: string; // YYYY-MM-DD
  days: number;
  name: string;
  phone: string;
  note: string | null;
  status: RentalStatus;
  createdAt: string;
}

/** POST /api/rentals хариу */
export type CreateRentalResponse =
  | { id: string }
  | { error: "validation"; issues: Record<string, string[]> }
  | { error: "unknown_item" | "rate_limited" | "server" };
