"use client";
import { useState } from "react";
import { MapPinIcon, PhoneIcon } from "@/components/site/icons";
import { AIMAGS, MONGOLIA_VIEWBOX, parseRegions } from "@/lib/mongolia-map";
import { formatPhone } from "@/lib/format";
import type { SiteContent } from "@/lib/cms/schema";

type Props = { items: SiteContent["branches"]["items"]; mapHint: string; noPhoneLabel: string };

export function BranchesMap({ items, mapHint, noPhoneLabel }: Props) {
  const [selected, setSelected] = useState<number | null>(null);
  const [hover, setHover] = useState<number | null>(null);
  const regions = items.map((b) => parseRegions(b.regions));
  const active = hover ?? selected;
  const activeRegions = active === null ? [] : regions[active];
  const covered = new Set(regions.flat());
  const label = `Монгол улсын газрын зураг. Салбартай аймгууд: ${[...covered].join(", ")}.`;

  function pick(aimag: string) {
    const idx = regions.findIndex((r) => r.includes(aimag));
    if (idx >= 0) setSelected(idx);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[3fr_2fr] lg:items-start">
      <div className="grid gap-3 lg:sticky lg:top-24 lg:self-start">
        {mapHint ? (
          <p className="text-[17px] font-semibold text-muted">{mapHint}</p>
        ) : null}
        <svg
          viewBox={MONGOLIA_VIEWBOX}
          role="img"
          aria-label={label}
          className="h-auto w-full rounded-card border border-line bg-white p-1"
        >
          {AIMAGS.map((a) => {
            const isCovered = covered.has(a.name);
            const isActive = activeRegions.includes(a.name);
            const cls = isActive
              ? "fill-brand-text"
              : isCovered
                ? active !== null
                  ? "fill-mint"
                  : "fill-brand-light"
                : "fill-mint";
            return (
              <path
                key={a.id}
                d={a.d}
                onClick={isCovered ? () => pick(a.name) : undefined}
                className={`stroke-white transition-colors ${cls} ${isCovered ? "cursor-pointer" : ""}`}
                strokeWidth={1.5}
                strokeLinejoin="round"
              >
                <title>{a.name}</title>
              </path>
            );
          })}
        </svg>
        <div
          className="flex min-h-11 flex-wrap items-center gap-2"
          aria-live="polite"
        >
          {active !== null ? (
            <>
              <span className="font-bold text-forest">
                {items[active].name}:
              </span>
              {activeRegions.map((r) => (
                <span
                  key={r}
                  className="rounded-full bg-brand-text px-3 py-1 text-sm font-bold text-white"
                >
                  {r}
                </span>
              ))}
            </>
          ) : null}
        </div>
        <p className="text-xs text-muted">
          Хилийн мэдээлэл: ГеоБаундариз (CC BY 4.0)
        </p>
      </div>

      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
        {items.map((b, i) => {
          const on = active === i;
          return (
            <li
              key={i}
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
              className={`flex flex-col rounded-[20px] border-2 bg-white px-5 py-2 transition-colors sm:py-3 lg:flex-row lg:items-center lg:justify-between lg:gap-3 ${
                on ? "border-brand-text bg-mint" : "border-line"
              }`}
            >
              <button
                type="button"
                aria-pressed={selected === i}
                onClick={() => setSelected(selected === i ? null : i)}
                onFocus={() => setHover(i)}
                onBlur={() => setHover(null)}
                className="min-h-11 flex-1 text-left text-[17px] font-bold text-forest"
              >
                {b.name}
              </button>
              {b.phone ? (
                <a
                  href={`tel:${b.phone}`}
                  className="inline-flex min-h-11 items-center gap-2 self-start whitespace-nowrap text-lg lg:self-auto font-semibold text-brand-text hover:text-forest"
                >
                  <PhoneIcon size={18} />
                  {formatPhone(b.phone)}
                </a>
              ) : noPhoneLabel ? (
                <span className="inline-flex min-h-11 items-center gap-2 self-start whitespace-nowrap text-lg font-semibold text-muted lg:self-auto">
                  <MapPinIcon size={18} aria-hidden />
                  {noPhoneLabel}
                </span>
              ) : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
