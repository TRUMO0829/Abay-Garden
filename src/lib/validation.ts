/**
 * Захиалгын маягтын validation — client (захиалгын UI) ба server (API) хоёулаа үүнийг ашиглана.
 * Эзэмшигч: abay-garden-45.
 */
import { z } from "zod";
import { PAYMENT_PROVIDER_IDS } from "@/lib/payments";

export const SERVICE_IDS = ["spray", "self", "mow", "lawn", "tree", "pest", "haul"] as const;

export const bookingInputSchema = z.object({
  serviceId: z.enum(SERVICE_IDS, { message: "Үйлчилгээ сонгоно уу" }),
  date: z.string({ message: "Өдөр сонгоно уу" }).regex(/^\d{4}-\d{2}-\d{2}$/, "Өдөр сонгоно уу"),
  slotId: z.string({ message: "Цаг сонгоно уу" }).min(1, "Цаг сонгоно уу"),
  name: z.string({ message: "Нэрээ оруулна уу" }).trim().min(2, "Нэрээ оруулна уу").max(80, "Нэр хэт урт байна"),
  phone: z
    .string({ message: "Утасны дугаараа оруулна уу" })
    .transform((v) => v.replace(/[\s-]/g, ""))
    .pipe(z.string().regex(/^[5-9]\d{7}$/, "8 оронтой утасны дугаар оруулна уу")),
  /** Дүүрэг / аймаг — dropdown (CMS `booking.regions`-ийн `name`). DB багана `region`, RPC `p_region`. */
  region: z
    .string({ message: "Дүүрэг, аймгаа сонгоно уу" })
    .trim()
    .min(2, "Дүүрэг, аймгаа сонгоно уу")
    .max(80, "Дүүрэг, аймгаа сонгоно уу"),
  /**
   * Дэлгэрэнгүй хаяг (хороо/сум, гудамж, байр, хашааны дугаар).
   * Түүхэн шалтгаанаар талбарын нэр `district` (DB багана, create_booking RPC-ийн p_district) хэвээр.
   */
  district: z
    .string({ message: "Хаягаа дэлгэрэнгүй оруулна уу" })
    .trim()
    .min(5, "Хаягаа дэлгэрэнгүй оруулна уу")
    .max(300, "Хаяг хэт урт байна"),
  /** Хороо — CMS zones.districts-д байгаа дүүрэгт заавал (API шалгана), бусад үед null */
  khoroo: z.coerce.number().int().min(1).max(99).nullable().optional(),
  /** м² (spray, self, mow, lawn). Онлайн төлбөртэй үед API заавал шаардана (lib/pricing). */
  areaM2: z.coerce.number().int().positive().max(10_000_000).nullable().optional(),
  /** tree, pest үйлчилгээ: модны тоо */
  quantity: z.coerce.number().int().positive().max(100_000).nullable().optional(),
  /** spray/self: цацалтын тоо */
  sprays: z.union([z.literal(1), z.literal(2)]).nullable().optional(),
  /** self: цацах багаж авах эсэх */
  includeTool: z.boolean().optional(),
  /** Онлайн төлбөрийн нийлүүлэгч (төлбөр асаалттай үед заавал) */
  paymentProvider: z.enum(PAYMENT_PROVIDER_IDS).nullable().optional(),
  /** Нэмэлт тайлбар (заавал биш) */
  note: z.string().trim().max(1000, "Тайлбар хэт урт байна").nullable().optional(),
});

export type BookingInput = z.infer<typeof bookingInputSchema>;
