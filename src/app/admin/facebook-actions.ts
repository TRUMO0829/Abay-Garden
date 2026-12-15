"use server";
// Фэйсбүүк постер: нуух/харуулах, гараар шинэчлэх.
import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import { FB_POSTS_TAG } from "@/lib/facebook-posts";
import { requireAdmin } from "@/server/admin-auth";
import { syncFacebookPosts } from "@/server/facebook/sync";

export type FacebookActionResult = { ok: true } | { ok: false; message: string };
export type FacebookSyncNowResult = { ok: boolean; message: string };

const hiddenInput = z.object({ id: z.string().uuid(), hidden: z.boolean() });

export async function setFacebookPostHidden(id: string, hidden: boolean): Promise<FacebookActionResult> {
  const { supabase } = await requireAdmin();
  const parsed = hiddenInput.safeParse({ id, hidden });
  if (!parsed.success) return { ok: false, message: "Утга буруу" };
  const { data, error } = await supabase
    .from("fb_posts")
    .update({ hidden: parsed.data.hidden })
    .eq("id", parsed.data.id)
    .select("id");
  if (error) return { ok: false, message: "Хадгалж чадсангүй" };
  if (!data?.length) return { ok: false, message: "Пост олдсонгүй" };
  revalidateTag(FB_POSTS_TAG);
  revalidatePath("/admin/facebook");
  return { ok: true };
}

const syncError = {
  not_configured: "Фэйсбүүкийн токен тохируулаагүй байна",
  graph_error: "Фэйсбүүкээс татаж чадсангүй. Токены эрх, хугацааг шалгана уу",
  storage_error: "Хадгалж чадсангүй",
  db_error: "Хадгалж чадсангүй",
} as const;

export async function syncFacebookNow(): Promise<FacebookSyncNowResult> {
  await requireAdmin();
  const res = await syncFacebookPosts();
  revalidatePath("/admin/facebook");
  if (!res.ok) return { ok: false, message: res.error ? syncError[res.error] : "Шинэчилж чадсангүй" };
  return { ok: true, message: `${res.added} шинэ, ${res.updated} шинэчлэгдсэн, ${res.skipped} алгассан` };
}
