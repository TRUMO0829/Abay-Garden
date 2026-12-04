/**
 * Захиалгын маягтын validation — client (захиалгын UI) ба server (API) хоёулаа үүнийг ашиглана.
 * Эзэмшигч: abay-garden-45.
 */
import { z } from "zod";

export const SERVICE_IDS = ["spray", "self", "mow", "tree"] as const;

export const bookingInputSchema = z.object({
  serviceId: z.enum(SERVICE_IDS, { message: "Үйлчилгээ сонгоно уу" }),
  date: z.string({ message: "Өдөр сонгоно уу" }).regex(/^\d{4}-\d{2}-\d{2}$/, "Өдөр сонгоно уу"),
  slotId: z.string({ message: "Цаг сонгоно уу" }).min(1, "Цаг сонгоно уу"),
  name: z.string({ message: "Нэрээ оруулна уу" }).trim().min(2, "Нэрээ оруулна уу").max(80, "Нэр хэт урт байна"),
  phone: z
    .string({ message: "Утасны дугаараа оруулна уу" })
    .transform((v) => v.replace(/[\s-]/g, ""))
    .pipe(z.string().regex(/^[5-9]\d{7}$/, "8 оронтой утасны дугаар оруулна уу")),
  district: z
    .string({ message: "Дүүрэг / аймгаа оруулна уу" })
    .trim()
    .min(2, "Дүүрэг / аймгаа оруулна уу")
    .max(80, "Хэт урт байна"),
  areaM2: z.coerce.number().int().positive().max(10_000_000).nullable().optional(),
  note: z.string().trim().max(1000).nullable().optional(),
});

export type BookingInput = z.infer<typeof bookingInputSchema>;
