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
 * Кэш түлхүүр: schema-д хэсэг/талбар нэмэх бүрт ахиулна (Vercel-ийн data cache deploy хооронд хадгалагддаг).
 */
const CACHE_KEY = "cms-content-v11";

const cachedContent = unstable_cache(loadContent, [CACHE_KEY], { tags: [CMS_TAG], revalidate: 3600 });

/**
 * Хуучин кэшийн утга шинэ schema-гийн хэсэг/талбаргүй байж болох тул анхдагч утгаар нөхнө
 * (хэсэг бүрийг shallow merge — DB-ийн утга давуу).
 */
function withDefaults(c: Partial<SiteContent> | null | undefined): SiteContent {
  const out = { ...contentDefaults } as Record<ContentKey, unknown>;
  for (const key of contentKeys) {
    const v = c?.[key];
    if (v && typeof v === "object") out[key] = { ...contentDefaults[key], ...v };
  }
  return out as SiteContent;
}

/**
 * Сайтын бүх текст (DB-ийн засвар + анхдагч утга). Server Component / route дотор дуудна.
 * Кэштэй: админ хадгалахад `revalidateTag(CMS_TAG)` дуудагдаж шууд шинэчлэгдэнэ.
 */
export async function getSiteContent(): Promise<SiteContent> {
  return withDefaults(await cachedContent());
}
