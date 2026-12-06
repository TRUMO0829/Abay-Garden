"use server";
// Эзэмшигч: abay-garden-67. Сайтын текст (CMS) хадгалах / анхдагч руу буцаах.
import { revalidatePath } from "next/cache";
import { isSupabaseConfigured } from "@/lib/supabase/admin";
import { resetContentSection, saveContentSection, type SaveSectionResult } from "@/lib/cms/save";
import { contentDefaults, contentKeys, type ContentKey } from "@/lib/cms/schema";
import { requireAdmin } from "@/server/admin-auth";

export type ContentActionResult =
  | SaveSectionResult
  | { ok: false; error: "not_configured" };

export async function saveSection(key: string, data: unknown): Promise<ContentActionResult> {
  const { user } = await requireAdmin();
  if (!isSupabaseConfigured()) return { ok: false, error: "not_configured" };
  const res = await saveContentSection(key, data, user.id);
  if (res.ok) revalidatePath("/admin/content", "layout");
  return res;
}

export async function resetSection(
  key: string,
): Promise<{ ok: true; data: unknown } | { ok: false; error: string }> {
  await requireAdmin();
  if (!isSupabaseConfigured()) return { ok: false, error: "not_configured" };
  if (!contentKeys.includes(key as ContentKey)) return { ok: false, error: "unknown_section" };
  const res = await resetContentSection(key);
  if (!res.ok) return { ok: false, error: res.error };
  revalidatePath("/admin/content", "layout");
  return { ok: true, data: contentDefaults[key as ContentKey] };
}
