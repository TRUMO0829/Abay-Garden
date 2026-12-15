import "server-only";
import { revalidateTag } from "next/cache";
import { FB_IMAGE_PREFIX, FB_POSTS_TAG, isFacebookConfigured } from "@/lib/facebook-posts";
import { MEDIA_BUCKET, MEDIA_MAX_BYTES } from "@/lib/media";
import { createAdminClient, isSupabaseConfigured } from "@/lib/supabase/admin";
import type { FacebookSyncResult } from "@/types";
import { fetchPagePhotoPosts, type PagePhotoPost } from "./graph";

const MESSAGE_MAX = 5000;
const EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

type Db = ReturnType<typeof createAdminClient>;
type Outcome = "added" | "updated" | "skipped" | "storage_error" | "db_error";

/** Зураг татна. Төрөл/хэмжээ тохирохгүй бол null. Хязгаараас хэтэрмэгц уншихаа зогсооно. */
async function downloadImage(url: string) {
  const res = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(15000) });
  const contentType = (res.headers.get("content-type") ?? "").split(";")[0].trim().toLowerCase();
  const ext = EXTENSIONS[contentType];
  if (!res.ok || !ext || !res.body || Number(res.headers.get("content-length")) > MEDIA_MAX_BYTES) {
    await res.body?.cancel();
    return null;
  }

  const chunks: Uint8Array[] = [];
  let size = 0;
  const reader = res.body.getReader();
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > MEDIA_MAX_BYTES) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
  return size ? { bytes: Buffer.concat(chunks), contentType, ext } : null;
}

async function savePost(db: Db, post: PagePhotoPost, exists: boolean): Promise<Outcome> {
  const fields = {
    // code point-оор тасална: emoji хагасаар таслагдвал DB татгалзана
    message: Array.from(post.message).slice(0, MESSAGE_MAX).join("") || null,
    permalink_url: post.permalinkUrl,
    synced_at: new Date().toISOString(),
  };

  // Байгаа пост: зургийг дахин татахгүй; `hidden`-д хүрэхгүй
  if (exists) {
    const { error } = await db.from("fb_posts").update(fields).eq("fb_post_id", post.fbPostId);
    return error ? "db_error" : "updated";
  }

  const name = post.fbPostId.replace(/[^A-Za-z0-9_]/g, "");
  if (!name) return "skipped";
  const image = await downloadImage(post.imageUrl);
  if (!image) return "skipped";

  const path = `${FB_IMAGE_PREFIX}${name}.${image.ext}`;
  const bucket = db.storage.from(MEDIA_BUCKET);
  const upload = await bucket.upload(path, image.bytes, { contentType: image.contentType, upsert: true });
  if (upload.error) return "storage_error";

  const { error } = await db.from("fb_posts").insert({
    ...fields,
    fb_post_id: post.fbPostId,
    image_path: path,
    created_time: post.createdTime,
  });
  if (!error) return "added";
  // 23505 = зэрэг ажилласан өөр sync аль хэдийн хадгалсан: тэр мөр энэ объектыг заадаг тул устгахгүй
  if (error.code !== "23505") await bucket.remove([path]);
  return "db_error";
}

export async function syncFacebookPosts(): Promise<FacebookSyncResult> {
  const result: FacebookSyncResult = { ok: true, fetched: 0, added: 0, updated: 0, skipped: 0 };
  if (!isFacebookConfigured() || !isSupabaseConfigured()) {
    return { ...result, ok: false, error: "not_configured" };
  }

  let posts: PagePhotoPost[];
  try {
    posts = await fetchPagePhotoPosts();
  } catch {
    return { ...result, ok: false, error: "graph_error" };
  }
  result.fetched = posts.length;
  if (!posts.length) return result;

  const failures: Outcome[] = [];
  try {
    const db = createAdminClient();
    const { data, error } = await db
      .from("fb_posts")
      .select("fb_post_id")
      .in("fb_post_id", posts.map((p) => p.fbPostId));
    if (error) throw new Error("select");
    const known = new Set((data ?? []).map((r) => r.fb_post_id as string));

    for (const post of posts) {
      let outcome: Outcome;
      try {
        outcome = await savePost(db, post, known.has(post.fbPostId));
      } catch {
        outcome = "skipped";
      }
      if (outcome === "added" || outcome === "updated") {
        result[outcome]++;
      } else {
        result.skipped++;
        if (outcome !== "skipped") failures.push(outcome);
      }
    }
  } catch {
    console.error("[facebook] sync: DB уншиж чадсангүй");
    return { ...result, ok: false, error: "db_error" };
  }

  if (failures.length) console.error(`[facebook] sync: хадгалах алдаа ${failures.length} (${failures[0]})`);
  if (result.added + result.updated > 0) revalidateTag(FB_POSTS_TAG);
  // Нэг ч пост хадгалагдаагүй бөгөөд storage/DB унасан бол cron-д алдаа гэж мэдэгдэнэ
  else if (failures.length) {
    return { ...result, ok: false, error: failures[0] === "storage_error" ? "storage_error" : "db_error" };
  }
  return result;
}
