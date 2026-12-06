import "server-only";
import { unstable_cache } from "next/cache";
import { createAdminClient, isSupabaseConfigured } from "@/lib/supabase/admin";
import { contentDefaults, contentKeys, parseSection, type ContentKey, type SiteContent } from "./schema";

export const CMS_TAG = "cms";

async function loadContent(): Promise<SiteContent> {
  if (!isSupabaseConfigured()) return contentDefaults;
  try {
    const { data, error } = await createAdminClient().from("cms_content").select("key, data");
    if (error) throw error;
    const content = { ...contentDefaults } as Record<ContentKey, unknown>;
    for (const row of data ?? []) {
      const key = row.key as ContentKey;
      if (!contentKeys.includes(key)) continue;
      const parsed = parseSection(key, row.data);
      if (parsed) content[key] = parsed;
      else console.error(`[cms] "${key}" хэсэг буруу хэлбэртэй — анхдагч утга ашиглалаа`);
    }
    return content as SiteContent;
  } catch (e) {
    console.error("[cms] уншиж чадсангүй — анхдагч утга ашиглалаа:", e instanceof Error ? e.message : e);
    return contentDefaults;
  }
}

/**
 * Сайтын бүх текст (DB-ийн засвар + анхдагч утга). Server Component / route дотор дуудна.
 * Кэштэй: админ хадгалахад `revalidateTag(CMS_TAG)` дуудагдаж шууд шинэчлэгдэнэ.
 */
export const getSiteContent = unstable_cache(loadContent, ["cms-content-v1"], {
  tags: [CMS_TAG],
  revalidate: 3600,
});
