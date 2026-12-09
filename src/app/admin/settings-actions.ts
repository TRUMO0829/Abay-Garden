"use server";
// Эзэмшигч: abay-garden-67. Үйлчилгээ, цагийн хуваарь, улирлын тохиргоо (RLS: зөвхөн админ).
import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import { BOOKING_CONFIG_TAG } from "@/lib/cms/booking-config";
import { SERVICE_IDS } from "@/lib/validation";
import { requireAdmin } from "@/server/admin-auth";

export type SettingsResult = { ok: true; message: string } | { ok: false; message: string };

function done(message: string): SettingsResult {
  revalidateTag(BOOKING_CONFIG_TAG);
  revalidatePath("/admin", "layout");
  revalidatePath("/zahialga");
  return { ok: true, message };
}

const firstIssue = (e: z.ZodError) => {
  const i = e.issues[0];
  return i ? i.message : "Утга буруу байна";
};

const DAYS_IN_MONTH = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const md = z
  .object({ month: z.number().int().min(1).max(12), day: z.number().int().min(1).max(31) })
  .refine((d) => d.day <= DAYS_IN_MONTH[d.month - 1], { message: "Тухайн сард ийм өдөр алга" });

// Үйлчилгээ --------------------------------------------------------------------
const serviceSchema = z.object({
  id: z.enum(SERVICE_IDS),
  title: z.string().trim().min(1, "Үйлчилгээний нэр хоосон байж болохгүй").max(100, "Нэр хэт урт"),
  note: z.string().trim().max(200, "Тайлбар хэт урт"),
  priceMnt: z.number().int().min(0, "Үнэ сөрөг байж болохгүй").max(1_000_000_000).nullable(),
  sort: z.number().int().min(0).max(1000),
  active: z.boolean(),
  /** null = ерөнхий улирлыг ашиглана */
  season: z.object({ start: md, end: md }).nullable(),
});

export async function saveServices(rows: unknown): Promise<SettingsResult> {
  const { supabase } = await requireAdmin();
  const parsed = z.array(serviceSchema).max(SERVICE_IDS.length).safeParse(rows);
  if (!parsed.success) return { ok: false, message: firstIssue(parsed.error) };
  if (!parsed.data.some((s) => s.active)) return { ok: false, message: "Дор хаяж нэг үйлчилгээ идэвхтэй байх ёстой" };

  for (const s of parsed.data) {
    if (s.season && s.season.end.month * 100 + s.season.end.day < s.season.start.month * 100 + s.season.start.day) {
      return { ok: false, message: `"${s.title}": дуусах өдөр эхлэх өдрөөс өмнө байж болохгүй` };
    }
  }

  for (const s of parsed.data) {
    const { error } = await supabase
      .from("services")
      .update({ title: s.title, note: s.note, price_mnt: s.priceMnt,
        sort: s.sort,
        active: s.active,
        season_start_md: s.season ? s.season.start.month * 100 + s.season.start.day : null,
        season_end_md: s.season ? s.season.end.month * 100 + s.season.end.day : null,
      })
      .eq("id", s.id);
    if (error) return { ok: false, message: "Хадгалж чадсангүй" };
  }
  return done("Үйлчилгээ хадгалагдлаа");
}

// Цагийн хуваарь -----------------------------------------------------------------
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const slotSchema = z
  .object({
    id: z.string().regex(/^s[0-9a-z]{2,12}$/).nullable(), // null = шинэ
    label: z.string().trim().max(40, "Шошго хэт урт"),
    startTime: z.string().regex(TIME, "Эхлэх цаг буруу"),
    endTime: z.string().regex(TIME, "Дуусах цаг буруу"),
    capacity: z.number().int().min(0, "Багтаамж сөрөг байж болохгүй").max(100, "Багтаамж хэт их"),
    sort: z.number().int().min(0).max(1000),
  })
  .refine((s) => s.endTime > s.startTime, { message: "Дуусах цаг эхлэх цагаас хойш байх ёстой" });

export async function saveTimeSlots(input: unknown): Promise<SettingsResult> {
  const { supabase } = await requireAdmin();
  const parsed = z
    .object({ slots: z.array(slotSchema).min(1, "Дор хаяж нэг цаг байх ёстой").max(12), deleted: z.array(z.string()).max(50) })
    .safeParse(input);
  if (!parsed.success) return { ok: false, message: firstIssue(parsed.error) };
  const { slots, deleted } = parsed.data;

  // Устгах: захиалгатай цагийг устгахгүй.
  if (deleted.length) {
    const { data: used, error } = await supabase.from("bookings").select("slot_id").in("slot_id", deleted).limit(1);
    if (error) return { ok: false, message: "Шалгаж чадсангүй" };
    if (used && used.length) {
      return {
        ok: false,
        message: "Захиалгатай цагийг устгах боломжгүй. Оронд нь багтаамжийг 0 болгож хаана уу.",
      };
    }
    const del = await supabase.from("time_slots").delete().in("id", deleted);
    if (del.error) {
      return {
        ok: false,
        message: del.error.code === "23503" ? "Захиалгатай цагийг устгах боломжгүй." : "Устгаж чадсангүй",
      };
    }
  }

  const { data: existing } = await supabase.from("time_slots").select("id");
  const taken = new Set((existing ?? []).map((r) => r.id as string));

  for (const s of slots) {
    const label = s.label || `${s.startTime} – ${s.endTime}`;
    const row = { label, start_time: s.startTime, end_time: s.endTime, capacity: s.capacity, sort: s.sort };
    if (s.id) {
      const { error } = await supabase.from("time_slots").update(row).eq("id", s.id);
      if (error) return { ok: false, message: "Хадгалж чадсангүй" };
    } else {
      const base = `s${s.startTime.slice(0, 2)}${s.endTime.slice(0, 2)}`;
      let id = base;
      for (let n = 2; taken.has(id); n++) id = `${base}${n}`;
      taken.add(id);
      const { error } = await supabase.from("time_slots").insert({ id, ...row });
      if (error) return { ok: false, message: "Шинэ цаг нэмж чадсангүй" };
    }
  }
  return done("Цагийн хуваарь хадгалагдлаа");
}

// Улирал -----------------------------------------------------------------------
export async function saveSeason(input: unknown): Promise<SettingsResult> {
  const { supabase } = await requireAdmin();
  const parsed = z.object({ start: md, end: md }).safeParse(input);
  if (!parsed.success) return { ok: false, message: firstIssue(parsed.error) };
  const start_md = parsed.data.start.month * 100 + parsed.data.start.day;
  const end_md = parsed.data.end.month * 100 + parsed.data.end.day;
  if (end_md <= start_md) return { ok: false, message: "Дуусах өдөр эхлэх өдрөөс хойш байх ёстой" };

  const { error } = await supabase.from("settings").upsert({ key: "season", value: { start_md, end_md } });
  if (error) return { ok: false, message: "Хадгалж чадсангүй" };
  return done("Улирал хадгалагдлаа");
}
