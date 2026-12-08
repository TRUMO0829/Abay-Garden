"use server";
// Эзэмшигч: abay-garden-67. Медиа: browser шууд storage руу upload хийсний дараа мөр бичих, засах, устгах.
import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import { MEDIA_BUCKET, MEDIA_MAX_BYTES, MEDIA_MIME, MEDIA_TAG } from "@/lib/media";
import { requireAdmin } from "@/server/admin-auth";

export type MediaResult = { ok: true } | { ok: false; message: string };

const UUID = "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}";
const PATH_RE = { photo: new RegExp(`^photo/${UUID}\\.(jpg|png|webp)$`), document: new RegExp(`^document/${UUID}\\.pdf$`) };

const meta = z.object({
  title: z.string().trim().min(1, "Гарчиг оруулна уу").max(160, "Гарчиг хэт урт"),
  caption: z.string().trim().max(500, "Тайлбар хэт урт").nullable(),
  sort: z.number().int().min(0).max(10000),
});

function changed() {
  revalidateTag(MEDIA_TAG);
  revalidatePath("/admin/media");
}

export async function recordMedia(input: unknown): Promise<MediaResult> {
  const { supabase } = await requireAdmin();
  const parsed = meta.extend({ kind: z.enum(["photo", "document"]), path: z.string() }).safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Утга буруу" };
  const { kind, path, title, caption, sort } = parsed.data;
  if (!PATH_RE[kind].test(path)) return { ok: false, message: "Файлын зам буруу" };

  const bucket = supabase.storage.from(MEDIA_BUCKET);
  // Server талд хэмжээ, төрлийг дахин шалгана; таарахгүй бол объектыг устгана.
  const { data: info, error: infoErr } = await bucket.info(path);
  const size = info?.size ?? Infinity;
  const type = info?.contentType ?? "";
  if (infoErr || size > MEDIA_MAX_BYTES || !MEDIA_MIME[kind].includes(type)) {
    await bucket.remove([path]);
    return { ok: false, message: infoErr ? "Файл олдсонгүй" : "Файлын төрөл эсвэл хэмжээ зөвшөөрөгдөхгүй" };
  }

  const { error } = await supabase.from("cms_media").insert({ kind, path, title, caption: caption || null, sort });
  if (error) {
    await bucket.remove([path]);
    return { ok: false, message: "Хадгалж чадсангүй" };
  }
  changed();
  return { ok: true };
}

export async function updateMedia(id: string, input: unknown): Promise<MediaResult> {
  const { supabase } = await requireAdmin();
  const parsed = meta.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Утга буруу" };
  const { error } = await supabase
    .from("cms_media")
    .update({ ...parsed.data, caption: parsed.data.caption || null })
    .eq("id", id);
  if (error) return { ok: false, message: "Хадгалж чадсангүй" };
  changed();
  return { ok: true };
}

export async function deleteMedia(id: string): Promise<MediaResult> {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("cms_media").select("path").eq("id", id).maybeSingle();
  if (!data) return { ok: false, message: "Олдсонгүй" };
  const rm = await supabase.storage.from(MEDIA_BUCKET).remove([data.path]);
  if (rm.error) return { ok: false, message: "Файлыг устгаж чадсангүй" };
  const { error } = await supabase.from("cms_media").delete().eq("id", id);
  if (error) return { ok: false, message: "Мөрийг устгаж чадсангүй" };
  changed();
  return { ok: true };
}

/** Дарааллыг нэг алхам зөөнө: тухайн төрлийн жагсаалтыг дахин дугаарлана (sort = 10, 20, …). */
export async function moveMedia(id: string, dir: -1 | 1): Promise<MediaResult> {
  const { supabase } = await requireAdmin();
  const { data: row } = await supabase.from("cms_media").select("kind").eq("id", id).maybeSingle();
  if (!row) return { ok: false, message: "Олдсонгүй" };
  const { data: list, error } = await supabase
    .from("cms_media")
    .select("id")
    .eq("kind", row.kind)
    .order("sort")
    .order("created_at", { ascending: false });
  if (error || !list) return { ok: false, message: "Уншиж чадсангүй" };
  const ids = list.map((r) => r.id as string);
  const i = ids.indexOf(id);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= ids.length) return { ok: true };
  [ids[i], ids[j]] = [ids[j], ids[i]];
  for (let k = 0; k < ids.length; k++) {
    const { error: e } = await supabase.from("cms_media").update({ sort: (k + 1) * 10 }).eq("id", ids[k]);
    if (e) return { ok: false, message: "Дараалал хадгалж чадсангүй" };
  }
  changed();
  return { ok: true };
}
