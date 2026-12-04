"use client";
// Эзэмшигч: abay-garden-b5 — гар утасны цэс (Header-ийн цорын ганц client хэсэг).
import Link from "next/link";
import { useEffect, useId, useState } from "react";
import { buttonClass } from "@/components/ui/Button";
import { company, navLinks } from "@/lib/content";
import { CloseIcon, MenuIcon, PhoneIcon } from "./icons";

export function MobileMenu() {
  const [open, setOpen] = useState(false);
  const panelId = useId();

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
    <div className="lg:hidden">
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
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={close}
              className="flex min-h-12 items-center border-b border-line text-[17px] font-semibold text-forest hover:text-brand-text"
            >
              {link.label}
            </Link>
          ))}
          <div className="mt-4 flex flex-col gap-3">
            <a
              href={`tel:${company.phone}`}
              onClick={close}
              className="inline-flex min-h-12 items-center gap-2 text-[17px] font-bold text-forest"
            >
              <PhoneIcon size={20} className="text-brand-text" />
              {company.phoneDisplay}
            </a>
            <Link href="/zahialga" onClick={close} className={buttonClass("primary", "lg", "w-full")}>
              Захиалах
            </Link>
          </div>
        </nav>
      </div>
    </div>
  );
}
