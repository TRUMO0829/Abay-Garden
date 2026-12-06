"use client";
// Эзэмшигч: abay-garden-67. Нэвтэрсэн админы browser client-аар storage руу шууд upload (RLS) → server action мөр бичнэ.
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition, type FormEvent } from "react";
import { deleteMedia, recordMedia, updateMedia } from "@/app/admin/media-actions";
import { createClient } from "@/lib/supabase/client";
import type { MediaItem, MediaKind } from "@/types";
import { inputClass, Panel } from "./settings-ui";

const EXT: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "application/pdf": "pdf" };
const kindLabel: Record<MediaKind, string> = { photo: "Зураг", document: "Баримт бичиг (PDF)" };

function Msg({ s }: { s: { ok: boolean; text: string } | null }) {
  if (!s) return null;
  return (
    <p role="status" className={`text-sm font-semibold ${s.ok ? "text-brand-text" : "text-ink"}`}>
      {s.ok ? "" : "⚠ "}
      {s.text}
    </p>
  );
}

function UploadForm({ bucket, mime, maxBytes }: { bucket: string; mime: Record<MediaKind, string[]>; maxBytes: number }) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [kind, setKind] = useState<MediaKind>("photo");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const file = fd.get("file");
    const title = String(fd.get("title") ?? "").trim();
    if (!(file instanceof File) || file.size === 0) return setStatus({ ok: false, text: "Файл сонгоно уу" });
    if (!mime[kind].includes(file.type)) return setStatus({ ok: false, text: "Энэ төрлийн файл зөвшөөрөгдөхгүй" });
    if (file.size > maxBytes) return setStatus({ ok: false, text: `Файл ${maxBytes / 1024 / 1024}MB-аас их байна` });
    if (!title) return setStatus({ ok: false, text: "Гарчиг оруулна уу" });

    setBusy(true);
    setStatus({ ok: true, text: "Хуулж байна…" });
    const path = `${kind}/${crypto.randomUUID()}.${EXT[file.type]}`;
    const up = await createClient().storage.from(bucket).upload(path, file, { contentType: file.type, upsert: false });
    if (up.error) {
      setBusy(false);
      return setStatus({ ok: false, text: "Файл хуулж чадсангүй" });
    }
    const res = await recordMedia({
      kind,
      path,
      title,
      caption: String(fd.get("caption") ?? "").trim() || null,
      sort: Number(fd.get("sort")) || 0,
    });
    setBusy(false);
    if (!res.ok) return setStatus({ ok: false, text: res.message });
    formRef.current?.reset();
    setStatus({ ok: true, text: "Нэмэгдлээ" });
    router.refresh();
  }

  return (
    <Panel id="upload-h" title="Шинэ файл нэмэх" description="Зураг галерейд, PDF баримт бичгийн хэсэгт харагдана.">
      <form ref={formRef} onSubmit={onSubmit} noValidate className="grid gap-3 sm:grid-cols-2">
        <label className="text-xs font-semibold text-muted">
          Төрөл
          <select className={`${inputClass} mt-1`} value={kind} onChange={(e) => setKind(e.target.value as MediaKind)}>
            <option value="photo">{kindLabel.photo}</option>
            <option value="document">{kindLabel.document}</option>
          </select>
        </label>
        <label className="text-xs font-semibold text-muted">
          Файл
          <input
            name="file"
            type="file"
            accept={mime[kind].join(",")}
            className={`${inputClass} mt-1 py-2 file:mr-3 file:rounded-full file:border-0 file:bg-mint file:px-3 file:py-1 file:font-bold file:text-brand-text`}
          />
        </label>
        <label className="text-xs font-semibold text-muted">
          Гарчиг *
          <input name="title" maxLength={160} className={`${inputClass} mt-1`} />
        </label>
        <label className="text-xs font-semibold text-muted">
          Эрэмбэ
          <input name="sort" inputMode="numeric" defaultValue="0" className={`${inputClass} mt-1`} />
        </label>
        <label className="text-xs font-semibold text-muted sm:col-span-2">
          Тайлбар
          <input name="caption" maxLength={500} className={`${inputClass} mt-1`} />
        </label>
        <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
          <button
            type="submit"
            disabled={busy}
            className="min-h-11 rounded-full bg-brand-text px-6 text-sm font-bold text-white hover:bg-forest disabled:opacity-60"
          >
            {busy ? "Хуулж байна…" : "Нэмэх"}
          </button>
          <Msg s={status} />
        </div>
      </form>
    </Panel>
  );
}

function MediaRow({ item }: { item: MediaItem }) {
  const [title, setTitle] = useState(item.title);
  const [caption, setCaption] = useState(item.caption ?? "");
  const [sort, setSort] = useState(String(item.sort));
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();
  const dirty = title !== item.title || caption !== (item.caption ?? "") || sort !== String(item.sort);

  const save = () =>
    start(async () => {
      const res = await updateMedia(item.id, { title, caption: caption || null, sort: Number(sort) || 0 });
      setStatus(res.ok ? { ok: true, text: "Хадгалагдлаа" } : { ok: false, text: res.message });
    });
  const remove = () => {
    if (!window.confirm(`"${item.title}"-г устгах уу? Файл бүр мөсөн устна.`)) return;
    start(async () => {
      const res = await deleteMedia(item.id);
      if (!res.ok) setStatus({ ok: false, text: res.message });
    });
  };

  return (
    <li className="grid gap-4 rounded-tile border border-line bg-white p-4 sm:grid-cols-[120px_1fr]">
      <a href={item.url} target="_blank" rel="noreferrer" className="block">
        {item.kind === "photo" ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={item.url} alt={item.title} loading="lazy" className="aspect-square w-full rounded-field object-cover" />
        ) : (
          <span className="flex aspect-square w-full flex-col items-center justify-center gap-1 rounded-field bg-mint text-brand-text">
            <svg aria-hidden width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <path d="M14 2v6h6" />
            </svg>
            <span className="text-xs font-bold">PDF</span>
          </span>
        )}
      </a>
      <div className="grid gap-3 sm:grid-cols-[2fr_80px]">
        <label className="text-xs font-semibold text-muted">
          Гарчиг
          <input className={`${inputClass} mt-1`} value={title} maxLength={160} onChange={(e) => setTitle(e.target.value)} />
        </label>
        <label className="text-xs font-semibold text-muted">
          Эрэмбэ
          <input className={`${inputClass} mt-1`} inputMode="numeric" value={sort} onChange={(e) => setSort(e.target.value)} />
        </label>
        <label className="text-xs font-semibold text-muted sm:col-span-2">
          Тайлбар
          <input className={`${inputClass} mt-1`} value={caption} maxLength={500} onChange={(e) => setCaption(e.target.value)} />
        </label>
        <div className="flex flex-wrap items-center gap-2 sm:col-span-2">
          <button
            type="button"
            onClick={save}
            disabled={pending || !dirty}
            className="min-h-11 rounded-full bg-brand-text px-5 text-sm font-bold text-white hover:bg-forest disabled:opacity-50"
          >
            Хадгалах
          </button>
          <button
            type="button"
            onClick={remove}
            disabled={pending}
            className="min-h-11 rounded-full border border-line px-5 text-sm font-bold text-muted hover:bg-disabled disabled:opacity-50"
          >
            Устгах
          </button>
          <Msg s={status} />
        </div>
      </div>
    </li>
  );
}

export function MediaManager({
  items,
  bucket,
  mime,
  maxBytes,
}: {
  items: MediaItem[];
  bucket: string;
  mime: Record<MediaKind, string[]>;
  maxBytes: number;
}) {
  return (
    <div className="mt-6 grid gap-6">
      <UploadForm bucket={bucket} mime={mime} maxBytes={maxBytes} />
      {(["photo", "document"] as MediaKind[]).map((k) => {
        const list = items.filter((i) => i.kind === k);
        return (
          <section key={k} aria-labelledby={`media-${k}`}>
            <h2 id={`media-${k}`} className="font-display text-lg font-bold text-forest">
              {k === "photo" ? "Галерейн зураг" : "Баримт бичиг"} ({list.length})
            </h2>
            {list.length ? (
              <ul className="mt-3 grid gap-3 lg:grid-cols-2">
                {list.map((i) => (
                  <MediaRow key={`${i.id}-${i.title}-${i.caption}-${i.sort}`} item={i} />
                ))}
              </ul>
            ) : (
              <p className="mt-3 rounded-tile border border-dashed border-line bg-white p-6 text-center text-sm text-muted">
                Одоогоор алга — сайт дээр энэ хэсэг нуугдана.
              </p>
            )}
          </section>
        );
      })}
    </div>
  );
}
