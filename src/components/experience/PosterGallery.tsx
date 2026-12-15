"use client";
// Эзэмшигч: abay-garden-41. Постерын сүлжээ + томруулж харах dialog (Esc хаана, сумаар шилжинэ, focus буцна).
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";

export interface Poster {
  id: string;
  title: string;
  caption: string | null;
  url: string;
  /** Эх постын холбоос (Фэйсбүүк) */
  href?: string;
}

const focusRing = "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-brand";

export function PosterGallery({ posters, linkLabel }: { posters: Poster[]; linkLabel?: string }) {
  const [index, setIndex] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const lastIndex = useRef(0);

  const open = (i: number) => {
    lastIndex.current = i;
    setIndex(i);
  };
  const close = useCallback(() => dialogRef.current?.close(), []);
  const step = useCallback(
    (d: number) => setIndex((i) => (i == null ? i : (i + d + posters.length) % posters.length)),
    [posters.length],
  );

  useEffect(() => {
    const dlg = dialogRef.current;
    if (index != null && dlg && !dlg.open) dlg.showModal();
    if (index != null) lastIndex.current = index;
  }, [index]);

  // Хаагдахад (Esc, товч, backdrop) state цэвэрлэж, нээсэн постер руу focus буцаана.
  function onClose() {
    setIndex(null);
    triggerRefs.current[lastIndex.current]?.focus();
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLDialogElement>) {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      step(1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      step(-1);
    }
  }

  const current = index != null ? posters[index] : null;

  return (
    <>
      <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {posters.map((p, i) => (
          <li
            key={p.id}
            className="group flex flex-col rounded-card border border-line bg-white transition-shadow hover:shadow-lg"
          >
            <button
              ref={(el) => {
                triggerRefs.current[i] = el;
              }}
              type="button"
              onClick={() => open(i)}
              aria-label={`${p.title} — томруулж харах`}
              className={`flex w-full flex-1 flex-col justify-start rounded-card text-left ${focusRing}`}
            >
              <div className="relative aspect-[3/4] w-full overflow-hidden rounded-t-card bg-mint-2">
                <Image
                  src={p.url}
                  alt={p.title}
                  fill
                  sizes="(min-width: 1280px) 25vw, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                />
              </div>
              <div className="p-5">
                <p className="font-display text-lg leading-snug font-bold text-forest">{p.title}</p>
                {p.caption ? <p className="mt-1 text-[15px] text-muted">{p.caption}</p> : null}
              </div>
            </button>
            {p.href && linkLabel ? (
              <a
                href={p.href}
                target="_blank"
                rel="noopener noreferrer"
                className={`mx-2 mb-2 inline-flex min-h-11 items-center self-start rounded-field px-3 text-[15px] font-bold text-brand-text underline hover:text-forest ${focusRing}`}
              >
                {linkLabel}
              </a>
            ) : null}
          </li>
        ))}
      </ul>

      <dialog
        ref={dialogRef}
        onClose={onClose}
        onKeyDown={onKeyDown}
        onClick={(e) => {
          if (e.target === dialogRef.current) close(); // backdrop дарахад хаана
        }}
        aria-labelledby="poster-dialog-title"
        className="m-auto h-dvh max-h-none w-screen max-w-none bg-transparent p-0 backdrop:bg-ink/85"
      >
        {current ? (
          <div className="flex h-full flex-col items-center justify-center gap-3 p-4 sm:p-8" onClick={(e) => e.target === e.currentTarget && close()}>
            <div
              className={`relative w-full ${
                current.href && linkLabel
                  ? "h-[calc(100dvh-212px)] max-w-[min(100%,calc((100dvh-212px)*0.75))]"
                  : "h-[calc(100dvh-160px)] max-w-[min(100%,calc((100dvh-160px)*0.75))]"
              }`}
            >
              <Image src={current.url} alt={current.title} fill sizes="100vw" className="rounded-tile object-contain" priority />
            </div>
            <div className="max-w-[640px] text-center text-cream">
              <p id="poster-dialog-title" className="font-display text-lg font-bold">
                {current.title}
              </p>
              {current.caption ? <p className="mt-1 text-[15px] text-on-forest">{current.caption}</p> : null}
              {current.href && linkLabel ? (
                <a
                  href={current.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex min-h-11 items-center rounded-field px-3 text-[15px] font-bold text-cream underline hover:text-white ${focusRing}`}
                >
                  {linkLabel}
                </a>
              ) : null}
              {posters.length > 1 ? (
                <p className="mt-1 text-sm text-on-forest-muted">
                  {index! + 1} / {posters.length}
                </p>
              ) : null}
            </div>

            <button
              type="button"
              onClick={close}
              aria-label="Хаах"
              autoFocus
              className={`absolute top-4 right-4 flex size-12 items-center justify-center rounded-full bg-cream text-forest hover:bg-white ${focusRing}`}
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
            {posters.length > 1 ? (
              <>
                <NavButton side="left" label="Өмнөх" onClick={() => step(-1)} />
                <NavButton side="right" label="Дараах" onClick={() => step(1)} />
              </>
            ) : null}
          </div>
        ) : null}
      </dialog>
    </>
  );
}

function NavButton({ side, label, onClick }: { side: "left" | "right"; label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={`absolute top-1/2 ${side === "left" ? "left-3 sm:left-6" : "right-3 sm:right-6"} flex size-12 -translate-y-1/2 items-center justify-center rounded-full bg-cream text-forest hover:bg-white ${focusRing}`}
    >
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={side === "left" ? "M15 18l-6-6 6-6" : "M9 18l6-6-6-6"} />
      </svg>
    </button>
  );
}
