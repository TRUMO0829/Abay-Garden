"use client";
import { useState } from "react";
import { UB_DISTRICTS, UB_VIEWBOX, parseDistrict } from "@/lib/ub-map";
import type { SiteContent } from "@/lib/cms/schema";

type Props = {
  title: string;
  outlets: SiteContent["branches"]["outlets"];
  mapHint: string;
};

/** Жижиг дүүргийн тоон тэмдэгийг полигоны гадна, leader line-тай байрлуулна */
const BADGE_OFFSET: Record<string, { dx: number; dy: number }> = {
  Баянгол: { dx: -85, dy: -45 },
  Чингэлтэй: { dx: -75, dy: 0 },
};

export function OutletsMap({ title, outlets, mapHint }: Props) {
  const [selected, setSelected] = useState<number | null>(null);
  const [hover, setHover] = useState<number | null>(null);
  const [selectedDistrict, setSelectedDistrict] = useState<string | null>(null);

  const districts = outlets.map((o) => parseDistrict(o.district));
  const counts = new Map<string, number>();
  for (const d of districts) if (d) counts.set(d, (counts.get(d) ?? 0) + 1);

  const activeOutlet = hover ?? selected;
  const activeDistrict =
    activeOutlet !== null ? districts[activeOutlet] : selectedDistrict;
  const label = `Улаанбаатарын газрын зураг. Салбартай дүүргүүд: ${[...counts.keys()].join(", ")}.`;

  function pickDistrict(name: string) {
    setSelected(null);
    setSelectedDistrict((cur) => (cur === name ? null : name));
  }
  function pickOutlet(i: number) {
    setSelectedDistrict(null);
    setSelected((cur) => (cur === i ? null : i));
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[3fr_2fr] lg:items-start">
      <div className="grid gap-3">
        {mapHint ? (
          <p className="text-[17px] font-semibold text-muted">{mapHint}</p>
        ) : null}
        <svg
          viewBox={UB_VIEWBOX}
          role="img"
          aria-label={label}
          className="h-auto w-full rounded-card border border-line bg-white p-1"
        >
          {UB_DISTRICTS.map((d) => {
            const has = counts.has(d.name);
            const on = activeDistrict === d.name;
            return (
              <path
                key={d.id}
                d={d.d}
                onClick={has ? () => pickDistrict(d.name) : undefined}
                className={`stroke-white transition-colors ${on ? "fill-brand-text" : has && !activeDistrict ? "fill-brand-light" : "fill-mint"} ${has ? "cursor-pointer" : ""}`}
                strokeWidth={2}
                strokeLinejoin="round"
              >
                <title>{d.name}</title>
              </path>
            );
          })}
          {UB_DISTRICTS.filter((d) => counts.has(d.name)).map((d) => {
            const off = BADGE_OFFSET[d.name];
            const bx = d.cx + (off?.dx ?? 0);
            const by = d.cy + (off?.dy ?? 0);
            return (
              <g key={d.id} className="pointer-events-none">
                {off ? (
                  <>
                    <line
                      x1={d.cx}
                      y1={d.cy}
                      x2={bx}
                      y2={by}
                      className="stroke-forest"
                      strokeWidth={2}
                    />
                    <circle cx={d.cx} cy={d.cy} r={4} className="fill-forest" />
                  </>
                ) : null}
                <circle
                  cx={bx}
                  cy={by}
                  r={15}
                  className="fill-white stroke-forest"
                  strokeWidth={2.5}
                />
                <text
                  x={bx}
                  y={by}
                  textAnchor="middle"
                  dominantBaseline="central"
                  className="fill-forest text-[19px] font-extrabold"
                >
                  {counts.get(d.name)}
                </text>
              </g>
            );
          })}
        </svg>
        <div
          className="flex min-h-11 flex-wrap items-center gap-2"
          aria-live="polite"
        >
          {activeOutlet !== null ? (
            <span className="rounded-full bg-brand-text px-3 py-1 text-sm font-bold text-white">
              {outlets[activeOutlet].name}: {outlets[activeOutlet].district}{" "}
              дүүрэг
            </span>
          ) : activeDistrict ? (
            outlets
              .filter((_, i) => districts[i] === activeDistrict)
              .map((o) => (
                <span
                  key={o.name}
                  className="rounded-full bg-brand-text px-3 py-1 text-sm font-bold text-white"
                >
                  {o.name}
                </span>
              ))
          ) : null}
        </div>
        <p className="text-xs text-muted">
          Хилийн мэдээлэл: ГеоБаундариз (CC BY 4.0)
        </p>
      </div>

      <div>
        <h3 className="mb-4 text-xl font-bold text-forest">{title}</h3>
        <ul className="grid gap-3 min-[420px]:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
          {outlets.map((o, i) => {
            const on = districts[i] !== null && districts[i] === activeDistrict;
            return (
              <li
                key={i}
                onMouseEnter={() => setHover(i)}
                onMouseLeave={() => setHover(null)}
                className={`rounded-[14px] border-2 transition-colors ${on ? "border-brand-text bg-mint" : "border-line bg-white"}`}
              >
                <button
                  type="button"
                  aria-pressed={selected === i}
                  onClick={() => pickOutlet(i)}
                  onFocus={() => setHover(i)}
                  onBlur={() => setHover(null)}
                  className="flex min-h-11 w-full items-center gap-2.5 px-4 py-2 text-left text-[15px] font-semibold text-forest"
                >
                  <svg
                    width={18}
                    height={18}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    className="shrink-0 text-brand-text"
                  >
                    <path d="M12 21s-7-5.6-7-11a7 7 0 0 1 14 0c0 5.4-7 11-7 11Z" />
                    <circle cx="12" cy="10" r="2.5" />
                  </svg>
                  {o.name}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
