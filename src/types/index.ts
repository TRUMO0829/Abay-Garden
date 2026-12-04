/**
 * Бүх session-ий хуваалцах төрлүүд (гэрээ).
 * Эзэмшигч: abay-garden-45. Өөрчлөлт хэрэгтэй бол abay-garden-45 руу мессеж илгээнэ үү.
 */

export type ServiceId = "spray" | "self" | "mow" | "tree";

export interface Service {
  id: ServiceId;
  title: string;
  note: string;
  /** Жишиг үнэ (700 м²), төгрөгөөр. null = тохиролцоно */
  priceMnt: number | null;
  sort: number;
  active: boolean;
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
