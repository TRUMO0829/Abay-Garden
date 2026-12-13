"use server";
// Эзэмшигч: abay-garden-67. Админ server action-ууд (RLS + requireAdmin хоёулаа хамгаална).
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/server/admin-auth";
import { isBookingStatus, statusTransitions } from "@/server/bookings";
import { isIsoDate } from "@/server/dates";
import type { BookingStatus } from "@/types";

export interface ActionResult {
  ok: boolean;
  message?: string;
}

export async function updateBookingStatus(id: string, next: BookingStatus): Promise<ActionResult> {
  if (!isBookingStatus(next)) return { ok: false, message: "Буруу төлөв" };
  const { supabase } = await requireAdmin();

  const { data: current, error: readErr } = await supabase.from("bookings").select("status").eq("id", id).maybeSingle();
  if (readErr || !current) return { ok: false, message: "Захиалга олдсонгүй" };
  if (!isBookingStatus(current.status) || !statusTransitions[current.status].includes(next)) {
    return { ok: false, message: "Энэ төлөв рүү шилжүүлэх боломжгүй" };
  }

  const { error } = await supabase.from("bookings").update({ status: next }).eq("id", id).eq("status", current.status);
  if (error) return { ok: false, message: "Хадгалж чадсангүй" };
  revalidatePath("/admin");
  return { ok: true };
}

export async function blockDate(_prev: ActionResult | null, formData: FormData): Promise<ActionResult> {
  const date = String(formData.get("date") ?? "");
  const reason = String(formData.get("reason") ?? "").trim().slice(0, 200) || null;
  if (!isIsoDate(date)) return { ok: false, message: "Өдөр сонгоно уу" };
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("blocked_dates").upsert({ date, reason });
  if (error) return { ok: false, message: "Хадгалж чадсангүй" };
  revalidatePath("/admin");
  return { ok: true, message: `${date.replaceAll("-", ".")} хаагдлаа` };
}

export async function unblockDate(date: string): Promise<ActionResult> {
  if (!isIsoDate(date)) return { ok: false, message: "Буруу огноо" };
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("blocked_dates").delete().eq("date", date);
  if (error) return { ok: false, message: "Нээж чадсангүй" };
  revalidatePath("/admin");
  return { ok: true };
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

/** Багт оноох: нэг буюу олон захиалга (`ids`). Хоосон нэр = багийг цэвэрлэнэ. */
export async function assignCrew(_prev: ActionResult | null, formData: FormData): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const ids = formData.getAll("ids").map(String).filter((v) => /^[0-9a-f-]{36}$/i.test(v));
  if (ids.length === 0) return { ok: false, message: "Захиалга сонгоно уу" };
  if (ids.length > 200) return { ok: false, message: "Нэг дор хамгийн ихдээ 200 захиалга" };
  const crew = String(formData.get("crew") ?? "").trim().slice(0, 60) || null;
  const { error } = await supabase.from("bookings").update({ crew }).in("id", ids);
  if (error) return { ok: false, message: "Хадгалж чадсангүй" };
  revalidatePath("/admin");
  return { ok: true, message: crew ? `${ids.length} захиалгыг «${crew}» багт оноолоо` : "Баг цэвэрлэгдлээ" };
}
