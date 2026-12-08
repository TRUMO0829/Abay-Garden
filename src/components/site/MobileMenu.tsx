"use client";
// Эзэмшигч: abay-garden-b5 — гар утасны цэс (Header-ийн цорын ганц client хэсэг). Текстийг props-оор авна.
import Link from "next/link";
import { useEffect, useId, useState } from "react";
import { buttonClass } from "@/components/ui/Button";
import { CloseIcon, MenuIcon, PhoneIcon } from "./icons";
import { useIsActive } from "./NavLinks";

type Props = {
  nav: { href: string; label: string }[];
  phone: string;
  phoneDisplay: string;
  ctaLabel: string;
};

export function MobileMenu({ nav, phone, phoneDisplay, ctaLabel }: Props) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const isActive = useIsActive();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const close = () => setOpen(false);

  return (
    <div className="xl:hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={open ? "Цэс хаах" : "Цэс нээх"}
        className="inline-flex size-11 items-center justify-center rounded-full border border-line text-forest transition-colors hover:bg-mint"
      >
        {open ? <CloseIcon /> : <MenuIcon />}
      </button>

      <div
        id={panelId}
        hidden={!open}
        className="absolute inset-x-0 top-full z-40 border-b border-line bg-cream shadow-lg"
      >
        <nav aria-label="Үндсэн цэс" className="mx-auto flex max-w-[1240px] flex-col px-5 py-4 sm:px-8">
          {nav.map((link) => (
            <Link
              key={link.href + link.label}
              href={link.href}
              onClick={close}
              aria-current={isActive(link.href) ? "page" : undefined}
              className={`flex min-h-12 items-center border-b border-line text-[17px] font-semibold hover:text-brand-text ${isActive(link.href) ? "text-brand-text underline underline-offset-4" : "text-forest"}`}
            >
              {link.label}
            </Link>
          ))}
          <div className="mt-4 flex flex-col gap-3">
            <a
              href={`tel:${phone}`}
              onClick={close}
              className="inline-flex min-h-12 items-center gap-2 text-[17px] font-bold text-forest"
            >
              <PhoneIcon size={20} className="text-brand-text" />
              {phoneDisplay}
            </a>
            <Link href="/zahialga" onClick={close} className={buttonClass("primary", "lg", "w-full")}>
              {ctaLabel}
            </Link>
          </div>
        </nav>
      </div>
    </div>
  );
}
