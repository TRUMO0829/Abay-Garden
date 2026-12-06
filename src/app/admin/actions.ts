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

export async function updateRentalStatus(id: string, next: BookingStatus): Promise<ActionResult> {
  if (!isBookingStatus(next)) return { ok: false, message: "Буруу төлөв" };
  const { supabase } = await requireAdmin();
  const { data: current } = await supabase.from("rental_requests").select("status").eq("id", id).maybeSingle();
  if (!current) return { ok: false, message: "Хүсэлт олдсонгүй" };
  if (!isBookingStatus(current.status) || !statusTransitions[current.status].includes(next)) {
    return { ok: false, message: "Энэ төлөв рүү шилжүүлэх боломжгүй" };
  }
  const { error } = await supabase
    .from("rental_requests")
    .update({ status: next })
    .eq("id", id)
    .eq("status", current.status);
  if (error) return { ok: false, message: "Хадгалж чадсангүй" };
  revalidatePath("/admin/rentals");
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
