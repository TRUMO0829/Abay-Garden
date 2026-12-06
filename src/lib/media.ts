import "server-only";
import { unstable_cache } from "next/cache";
import { createAdminClient, isSupabaseConfigured } from "@/lib/supabase/admin";
import type { MediaItem, MediaKind } from "@/types";

/** Админ медиа нэмэх/засах/устгахад `revalidateTag(MEDIA_TAG)` дуудна. */
export const MEDIA_TAG = "media";
export const MEDIA_BUCKET = "abay-media";
export const MEDIA_MAX_BYTES = 10 * 1024 * 1024;
export const MEDIA_MIME: Record<MediaKind, string[]> = {
  photo: ["image/jpeg", "image/png", "image/webp"],
  document: ["application/pdf"],
};

/** storage зам → нийтийн URL */
export function mediaPublicUrl(path: string): string {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  return `${base}/storage/v1/object/public/${MEDIA_BUCKET}/${path.split("/").map(encodeURIComponent).join("/")}`;
}

async function loadMedia(kind: MediaKind): Promise<MediaItem[]> {
  if (!isSupabaseConfigured()) return [];
  try {
    const { data, error } = await createAdminClient()
      .from("cms_media")
      .select("id, kind, title, caption, path, sort, created_at")
      .eq("kind", kind)
      .order("sort")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return (data ?? []).map((r) => ({
      id: r.id,
      kind: r.kind as MediaKind,
      title: r.title,
      caption: r.caption,
      path: r.path,
      url: mediaPublicUrl(r.path),
      sort: r.sort,
      createdAt: r.created_at,
    }));
  } catch (e) {
    console.error("[media] уншиж чадсангүй:", e instanceof Error ? e.message : e);
    return [];
  }
}

/** Галерейн зураг (`photo`) эсвэл баримт бичиг (`document`). Хоосон бол [] — хэсгийг нуух. */
export const getMedia = unstable_cache(loadMedia, ["media-v1"], { tags: [MEDIA_TAG], revalidate: 3600 });
