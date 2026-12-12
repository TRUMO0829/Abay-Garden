import "server-only";
import type { Booking, BookingStatus, ServiceId } from "@/types";

export interface BookingRow {
  id: string;
  service_id: string;
  date: string;
  slot_id: string;
  name: string;
  phone: string;
  region: string | null;
  district: string;
  area_m2: number | null;
  note: string | null;
  status: string;
  created_at: string;
}

export const BOOKING_COLUMNS =
  "id, service_id, date, slot_id, name, phone, region, district, area_m2, note, status, created_at";

export function toBooking(r: BookingRow): Booking {
  return {
    id: r.id,
    serviceId: r.service_id as ServiceId,
    date: r.date,
    slotId: r.slot_id,
    name: r.name,
    phone: r.phone,
    region: r.region ?? null,
    district: r.district,
    areaM2: r.area_m2,
    note: r.note,
    status: r.status as BookingStatus,
    createdAt: r.created_at,
  };
}

export const BOOKING_STATUSES: BookingStatus[] = ["new", "confirmed", "done", "cancelled"];

export const statusLabels: Record<BookingStatus, string> = {
  new: "Шинэ",
  confirmed: "Баталгаажсан",
  done: "Дууссан",
  cancelled: "Цуцалсан",
};

/** Зөвшөөрөгдсөн төлөв шилжилт: new→confirmed→done, дуусаагүй бол → cancelled, цуцалснаа сэргээж болно. */
export const statusTransitions: Record<BookingStatus, BookingStatus[]> = {
  new: ["confirmed", "cancelled"],
  confirmed: ["done", "cancelled"],
  done: [],
  cancelled: ["new"],
};

export function isBookingStatus(v: unknown): v is BookingStatus {
  return typeof v === "string" && (BOOKING_STATUSES as string[]).includes(v);
}
