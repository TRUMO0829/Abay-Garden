import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

/**
 * Админ эрхийг шалгана: нэвтрээгүй бол /admin/login руу.
 * Буцаах: { supabase, user, isAdmin } — isAdmin=false бол `admins` хүснэгтэд байхгүй.
 */
export async function getAdminContext() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");

  const { data } = await supabase.from("admins").select("user_id").eq("user_id", user.id).maybeSingle();
  return { supabase, user, isAdmin: Boolean(data) };
}

/** Server action-д: админ биш бол алдаа шиднэ. */
export async function requireAdmin() {
  const ctx = await getAdminContext();
  if (!ctx.isAdmin) throw new Error("forbidden");
  return ctx;
}
