"use client";
import Image from "next/image";
import { useState, useTransition } from "react";
import { setFacebookPostHidden, syncFacebookNow } from "@/app/admin/facebook-actions";
import { formatDate } from "@/lib/format";
import type { FacebookPost } from "@/types";

type Status = { ok: boolean; text: string } | null;

// Улаанбаатарын цагаар YYYY-MM-DD (сервер, browser дээр ижил гарна).
const ubDate = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ulaanbaatar" });

function Msg({ s }: { s: Status }) {
  return (
    <p role="status" className={`text-sm font-semibold ${s?.ok ? "text-brand-text" : "text-ink"}`}>
      {s ? `${s.ok ? "" : "⚠ "}${s.text}` : ""}
    </p>
  );
}

function PostCard({ post }: { post: FacebookPost }) {
  const [status, setStatus] = useState<Status>(null);
  const [pending, start] = useTransition();

  const toggle = () =>
    start(async () => {
      setStatus(null);
      try {
        const res = await setFacebookPostHidden(post.id, !post.hidden);
        if (!res.ok) setStatus({ ok: false, text: res.message });
      } catch {
        setStatus({ ok: false, text: "Хадгалж чадсангүй" });
      }
    });

  return (
    <li className="flex flex-col overflow-hidden rounded-tile border border-line bg-white">
      <div className={`relative aspect-square bg-mint-2 ${post.hidden ? "opacity-40" : ""}`}>
        <Image
          src={post.imageUrl}
          alt={post.message?.slice(0, 120) || "Фэйсбүүк постын зураг"}
          fill
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="aspect-square object-cover"
        />
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <time dateTime={post.createdTime} className="text-xs font-semibold text-muted">
            {formatDate(ubDate.format(new Date(post.createdTime)))}
          </time>
          {post.hidden && <span className="rounded-full bg-disabled px-3 py-1 text-xs font-bold text-ink">Нуугдсан</span>}
        </div>
        {post.message && <p className="line-clamp-2 break-words text-sm text-ink">{post.message}</p>}
        <div className="mt-auto flex flex-wrap items-center gap-2 pt-2">
          <a
            href={post.permalinkUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center text-sm font-bold text-brand-text underline"
          >
            Фэйсбүүкт нээх
          </a>
          <button
            type="button"
            onClick={toggle}
            disabled={pending}
            className="ml-auto min-h-11 rounded-full border border-line px-5 text-sm font-bold text-ink hover:bg-mint-2 disabled:opacity-50"
          >
            {post.hidden ? "Харуулах" : "Нуух"}
          </button>
        </div>
        <Msg s={status} />
      </div>
    </li>
  );
}

export function FacebookPostsManager({ posts, configured }: { posts: FacebookPost[]; configured: boolean }) {
  const [status, setStatus] = useState<Status>(null);
  const [pending, start] = useTransition();

  const sync = () =>
    start(async () => {
      setStatus(null);
      try {
        const res = await syncFacebookNow();
        setStatus({ ok: res.ok, text: res.message });
      } catch {
        setStatus({ ok: false, text: "Шинэчилж чадсангүй" });
      }
    });

  return (
    <div className="mt-6 grid gap-6">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={sync}
          disabled={pending || !configured}
          aria-busy={pending}
          className="min-h-11 rounded-full bg-brand-text px-6 text-sm font-bold text-white hover:bg-forest disabled:opacity-60"
        >
          {pending ? "Шинэчилж байна…" : "Одоо шинэчлэх"}
        </button>
        <Msg s={status} />
      </div>
      {posts.length ? (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((p) => (
            <PostCard key={p.id} post={p} />
          ))}
        </ul>
      ) : (
        <p className="rounded-tile border border-dashed border-line bg-white p-6 text-center text-sm text-muted">
          Пост алга — Одоо шинэчлэх дарна уу
        </p>
      )}
    </div>
  );
}
