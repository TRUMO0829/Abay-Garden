import "server-only";
import { unstable_cache } from "next/cache";
import { mediaPublicUrl } from "@/lib/media";
import { createAdminClient, isSupabaseConfigured } from "@/lib/supabase/admin";
import type { FacebookPost } from "@/types";

/** Sync эсвэл админ пост өөрчлөхөд `revalidateTag(FB_POSTS_TAG)` дуудна. */
export const FB_POSTS_TAG = "fb-posts";
/** Bucket `abay-media` доторх постын зургийн хавтас */
export const FB_IMAGE_PREFIX = "fb/";

export function isFacebookConfigured(): boolean {
  return Boolean(process.env.META_PAGE_ACCESS_TOKEN);
}

/** Алдаа гарвал throw хийнэ — дуудагч нь барьж [] болгоно. */
async function queryPosts(limit: number, includeHidden: boolean): Promise<FacebookPost[]> {
  let query = createAdminClient()
    .from("fb_posts")
    .select("id, fb_post_id, message, permalink_url, image_path, created_time, hidden");
  if (!includeHidden) query = query.eq("hidden", false);
  const { data, error } = await query.order("created_time", { ascending: false }).limit(limit);
  if (error) throw error;
  return (data ?? []).map((r) => ({
    id: r.id,
    fbPostId: r.fb_post_id,
    message: r.message,
    permalinkUrl: r.permalink_url,
    imagePath: r.image_path,
    imageUrl: mediaPublicUrl(r.image_path),
    createdTime: r.created_time,
    hidden: r.hidden,
  }));
}

function logError(e: unknown): FacebookPost[] {
  const message = (e as { message?: string } | null)?.message;
  console.error("[facebook-posts] уншиж чадсангүй:", message ?? e);
  return [];
}

// Алдааны [] кэшлэгдэхгүйн тулд try/catch нь кэшийн гадна байна.
const loadVisiblePosts = unstable_cache(
  (limit: number) => queryPosts(limit, false),
  ["fb-posts-v1"],
  { tags: [FB_POSTS_TAG], revalidate: 3600 },
);

/** Нийтэд харуулах постууд (шинэ нь эхэндээ). Хоосон бол [] — хэсгийг нуух. */
export async function getFacebookPosts(limit = 12): Promise<FacebookPost[]> {
  if (!isSupabaseConfigured()) return [];
  const safeLimit = Math.min(48, Math.max(1, Math.trunc(limit) || 12));
  try {
    return await loadVisiblePosts(safeLimit);
  } catch (e) {
    return logError(e);
  }
}

/** Админд: кэшгүй, нуусан постыг оруулаад 100 хүртэл. */
export async function getAllFacebookPosts(): Promise<FacebookPost[]> {
  if (!isSupabaseConfigured()) return [];
  try {
    return await queryPosts(100, true);
  } catch (e) {
    return logError(e);
  }
}
