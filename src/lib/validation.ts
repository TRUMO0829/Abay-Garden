/**
 * Захиалгын маягтын validation — client (захиалгын UI) ба server (API) хоёулаа үүнийг ашиглана.
 * Эзэмшигч: abay-garden-45.
 */
import { z } from "zod";

export const SERVICE_IDS = ["spray", "self", "mow", "lawn", "tree"] as const;

export const bookingInputSchema = z.object({
  serviceId: z.enum(SERVICE_IDS, { message: "Үйлчилгээ сонгоно уу" }),
  date: z.string({ message: "Өдөр сонгоно уу" }).regex(/^\d{4}-\d{2}-\d{2}$/, "Өдөр сонгоно уу"),
  slotId: z.string({ message: "Цаг сонгоно уу" }).min(1, "Цаг сонгоно уу"),
  name: z.string({ message: "Нэрээ оруулна уу" }).trim().min(2, "Нэрээ оруулна уу").max(80, "Нэр хэт урт байна"),
  phone: z
    .string({ message: "Утасны дугаараа оруулна уу" })
    .transform((v) => v.replace(/[\s-]/g, ""))
    .pipe(z.string().regex(/^[5-9]\d{7}$/, "8 оронтой утасны дугаар оруулна уу")),
  /**
   * Дэлгэрэнгүй хаяг (дүүрэг/аймаг, хороо, гудамж, байр, хашааны дугаар).
   * Түүхэн шалтгаанаар талбарын нэр `district` (DB багана, create_booking RPC-ийн p_district) хэвээр.
   */
  district: z
    .string({ message: "Хаягаа дэлгэрэнгүй оруулна уу" })
    .trim()
    .min(5, "Хаягаа дэлгэрэнгүй оруулна уу")
    .max(300, "Хаяг хэт урт байна"),
  areaM2: z.coerce.number().int().positive().max(10_000_000).nullable().optional(),
  /** Нэмэлт тайлбар (заавал биш) */
  note: z.string().trim().max(1000, "Тайлбар хэт урт байна").nullable().optional(),
});

export type BookingInput = z.infer<typeof bookingInputSchema>;

/** Түрээсийн хүсэлт — /turees маягт (client) ба POST /api/rentals (server). `item` нь pricing.rentals-ийн label-тай таарах ёстой (server шалгана). */
export const rentalInputSchema = z.object({
  item: z.string({ message: "Төхөөрөмж сонгоно уу" }).trim().min(1, "Төхөөрөмж сонгоно уу").max(100),
  date: z.string({ message: "Өдөр сонгоно уу" }).regex(/^\d{4}-\d{2}-\d{2}$/, "Өдөр сонгоно уу"),
  days: z.coerce.number({ message: "Хоног оруулна уу" }).int("Бүхэл тоо").min(1, "Дор хаяж 1 хоног").max(30, "30 хоногоос ихгүй"),
  name: bookingInputSchema.shape.name,
  phone: bookingInputSchema.shape.phone,
  note: z.string().trim().max(1000).nullable().optional(),
});

export type RentalInput = z.infer<typeof rentalInputSchema>;
