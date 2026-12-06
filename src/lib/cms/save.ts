import "server-only";
import { revalidatePath, revalidateTag } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import { CMS_TAG } from "./get-content";
import { contentKeys, contentSchema, type ContentKey } from "./schema";

export type SaveSectionResult =
  | { ok: true }
  | { ok: false; error: "unknown_section" | "server" }
  | { ok: false; error: "validation"; issues: { path: string; message: string }[] };

/**
 * Нэг хэсгийг хадгална. ⚠️ Админ эрхийг ДУУДАГЧ шалгана (server action дотор requireAdmin() → дараа нь энэ).
 * `userId` — хэн засварласныг тэмдэглэнэ.
 */
export async function saveContentSection(
  key: string,
  data: unknown,
  userId: string | null,
): Promise<SaveSectionResult> {
  if (!contentKeys.includes(key as ContentKey)) return { ok: false, error: "unknown_section" };
  const parsed = contentSchema.shape[key as ContentKey].safeParse(data);
  if (!parsed.success) {
    return {
      ok: false,
      error: "validation",
      issues: parsed.error.issues.map((i) => ({ path: i.path.join("."), message: i.message })),
    };
  }
  const { error } = await createAdminClient()
    .from("cms_content")
    .upsert({ key, data: parsed.data, updated_at: new Date().toISOString(), updated_by: userId });
  if (error) {
    console.error("[cms] хадгалж чадсангүй:", error.message);
    return { ok: false, error: "server" };
  }
  revalidateTag(CMS_TAG);
  revalidatePath("/", "layout");
  return { ok: true };
}

/** Хэсгийг анхдагч утга руу буцаана (DB-ийн мөрийг устгана). Админ эрхийг дуудагч шалгана. */
export async function resetContentSection(key: string): Promise<SaveSectionResult> {
  if (!contentKeys.includes(key as ContentKey)) return { ok: false, error: "unknown_section" };
  const { error } = await createAdminClient().from("cms_content").delete().eq("key", key);
  if (error) return { ok: false, error: "server" };
  revalidateTag(CMS_TAG);
  revalidatePath("/", "layout");
  return { ok: true };
}
