// Эзэмшигч: abay-garden-67 — хийсэн ажлын постер (/turshlaga), баримт бичиг (PDF).
import { MediaManager } from "@/components/admin/MediaManager";
import { MEDIA_BUCKET, MEDIA_MAX_BYTES, MEDIA_MIME, mediaPublicUrl } from "@/lib/media";
import { getAdminContext } from "@/server/admin-auth";
import type { MediaItem, MediaKind } from "@/types";

export default async function AdminMediaPage() {
  const { supabase, isAdmin } = await getAdminContext();
  if (!isAdmin) return null;
  const { data, error } = await supabase
    .from("cms_media")
    .select("id, kind, title, caption, path, sort, created_at")
    .order("kind")
    .order("sort")
    .order("created_at", { ascending: false });

  const items: MediaItem[] = (data ?? []).map((r) => ({
    id: r.id,
    kind: r.kind as MediaKind,
    title: r.title,
    caption: r.caption,
    path: r.path,
    url: mediaPublicUrl(r.path),
    sort: r.sort,
    createdAt: r.created_at,
  }));

  return (
    <>
      <h1 className="font-display text-2xl font-bold text-forest sm:text-3xl">Постер, файл</h1>
      <p className="mt-1 text-muted">«Туршлага» хуудасны хийсэн ажлын постер (JPG, PNG, WebP) ба баримт бичиг (PDF), {MEDIA_MAX_BYTES / 1024 / 1024}MB хүртэл.</p>
      {error ? (
        <p role="alert" className="mt-6 rounded-tile bg-sun-soft p-6 text-ink">Уншиж чадсангүй.</p>
      ) : (
        <MediaManager items={items} bucket={MEDIA_BUCKET} mime={MEDIA_MIME} maxBytes={MEDIA_MAX_BYTES} />
      )}
    </>
  );
}
