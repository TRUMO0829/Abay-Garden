"use client";
import { useState } from "react";
import { parseDistrict } from "@/lib/ub-map";
import { UB_DISTRICT_OUTLINES, UB_KHOROOS, UB_KHOROO_VIEWBOX } from "@/lib/ub-khoroo-map";
import type { SiteContent } from "@/lib/cms/schema";
import { zoneFor } from "@/lib/zones";

type Props = {
  title: string;
  outlets: SiteContent["branches"]["outlets"];
  mapHint: string;
  zones: SiteContent["zones"];
};

// Tailwind бүтэн класс нэрээр нь л олдог тул динамикаар бүтээхгүй.
const ZONE_FILL: Record<number, string> = {
  1: "fill-zone-1", 2: "fill-zone-2", 3: "fill-zone-3", 4: "fill-zone-4", 5: "fill-zone-5",
  6: "fill-zone-6", 7: "fill-zone-7", 8: "fill-zone-8", 9: "fill-zone-9", 10: "fill-zone-10",
  11: "fill-zone-11", 12: "fill-zone-12", 13: "fill-zone-13", 14: "fill-zone-14", 15: "fill-zone-15",
};
const ZONE_BG: Record<number, string> = {
  1: "bg-zone-1", 2: "bg-zone-2", 3: "bg-zone-3", 4: "bg-zone-4", 5: "bg-zone-5",
  6: "bg-zone-6", 7: "bg-zone-7", 8: "bg-zone-8", 9: "bg-zone-9", 10: "bg-zone-10",
  11: "bg-zone-11", 12: "bg-zone-12", 13: "bg-zone-13", 14: "bg-zone-14", 15: "bg-zone-15",
};

/** Дүүргийн шошгоны байрлал: хороодын талбайн хүрээгээр жигнэсэн төв */
const DISTRICT_LABELS = [...new Set(UB_KHOROOS.map((k) => k.district))].map((name) => {
  let sum = 0;
  let x = 0;
  let y = 0;
  for (const k of UB_KHOROOS) {
    if (k.district !== name) continue;
    const v = k.d.match(/-?[\d.]+/g)!.map(Number);
    const xs = v.filter((_, i) => i % 2 === 0);
    const ys = v.filter((_, i) => i % 2 === 1);
    const w = (Math.max(...xs) - Math.min(...xs)) * (Math.max(...ys) - Math.min(...ys));
    sum += w;
    x += k.cx * w;
    y += k.cy * w;
  }
  return { name, x: x / sum, y: y / sum };
});

/** Төв хэсгийн жижиг хороод харагдахын тулд шошгыг зайлуулна (viewBox нэгжээр) */
const LABEL_OFFSET: Record<string, { dx: number; dy: number }> = {
  Баянгол: { dx: -150, dy: 15 },
  Чингэлтэй: { dx: -75, dy: -120 },
  Сүхбаатар: { dx: 15, dy: -130 },
};

export function OutletsMap({ title, outlets, mapHint, zones }: Props) {
  const [selected, setSelected] = useState<number | null>(null);
  const [hover, setHover] = useState<number | null>(null);
  const [zone, setZone] = useState<number | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const [pointed, setPointed] = useState<string | null>(null);

  const districts = outlets.map((o) => parseDistrict(o.district));
  const counts = new Map<string, number>();
  for (const d of districts) if (d) counts.set(d, (counts.get(d) ?? 0) + 1);

  const shapes = UB_KHOROOS.map((k) => {
    const z = zoneFor(zones, `${k.district} дүүрэг`, k.n);
    const place = `${k.district} дүүрэг, ${k.n}-р хороо`;
    return {
      ...k,
      key: `${k.district}-${k.n}`,
      zone: z?.id ?? null,
      text: z ? `${place} · ${z.id}-р бүс: ${z.name}` : place,
    };
  });
  const legend = [...new Set(shapes.flatMap((s) => (s.zone !== null && ZONE_FILL[s.zone] ? [s.zone] : [])))]
    .sort((a, b) => a - b)
    .map((id) => ({ id, name: zones.list.find((z) => z.id === id)?.name ?? "" }));

  const activeOutlet = hover ?? selected;
  const activeDistrict = activeOutlet !== null ? districts[activeOutlet] : null;
  const marked = shapes.find((s) => s.key === (pointed ?? picked)) ?? null;
  const label = `Улаанбаатарын хороодын газрын зураг, үйлчилгээний бүсээр будсан. Салбартай дүүргүүд: ${[...counts.keys()].join(", ")}.`;

  function pickOutlet(i: number) {
    setZone(null);
    setPicked(null);
    setSelected((cur) => (cur === i ? null : i));
  }
  function pickZone(id: number) {
    setSelected(null);
    setPicked(null);
    setZone((cur) => (cur === id ? null : id));
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[3fr_2fr] lg:items-start">
      <div className="grid min-w-0 gap-3">
        {mapHint ? (
          <p className="text-[17px] font-semibold text-muted">{mapHint}</p>
        ) : null}
        <svg
          viewBox={UB_KHOROO_VIEWBOX}
          role="img"
          aria-label={label}
          className="h-auto w-full rounded-card border border-line bg-white p-1"
        >
          {shapes.map((s) => {
            const dim =
              (activeDistrict !== null && s.district !== activeDistrict) ||
              (activeDistrict === null && zone !== null && s.zone !== zone);
            return (
              <path
                key={s.key}
                d={s.d}
                onClick={() => setPicked((cur) => (cur === s.key ? null : s.key))}
                onPointerEnter={(e) => e.pointerType === "mouse" && setPointed(s.key)}
                onPointerLeave={() => setPointed(null)}
                className={`cursor-pointer stroke-white transition-opacity ${(s.zone !== null && ZONE_FILL[s.zone]) || "fill-disabled"} ${dim ? "opacity-25" : ""}`}
                strokeWidth={1}
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              >
                <title>{s.text}</title>
              </path>
            );
          })}
          {UB_DISTRICT_OUTLINES.map((o) => (
            <path
              key={o.name}
              d={o.d}
              className="pointer-events-none fill-none stroke-forest"
              strokeWidth={o.name === activeDistrict ? 2.5 : 1.25}
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
          ))}
          {marked ? (
            <path
              d={marked.d}
              className="pointer-events-none fill-none stroke-ink"
              strokeWidth={3}
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
          ) : null}
          {DISTRICT_LABELS.map((d) => {
            const x = d.x + (LABEL_OFFSET[d.name]?.dx ?? 0);
            const y = d.y + (LABEL_OFFSET[d.name]?.dy ?? 0);
            const count = counts.get(d.name);
            return (
              <g key={d.name} className="pointer-events-none">
                {d.name === "Баянгол" || d.name === "Чингэлтэй" ? (
                  <line x1={d.x} y1={d.y} x2={x} y2={y} className="stroke-forest" strokeWidth={2} />
                ) : null}
                <text
                  x={x}
                  y={y}
                  textAnchor="middle"
                  dominantBaseline="central"
                  className="fill-forest stroke-white text-[28px] font-bold sm:text-[20px]"
                  strokeWidth={5}
                  strokeLinejoin="round"
                  paintOrder="stroke"
                >
                  {d.name}
                </text>
                {count ? (
                  <>
                    <circle cx={x} cy={y + 34} r={18} className="fill-white stroke-forest" strokeWidth={2.5} />
                    <text
                      x={x}
                      y={y + 34}
                      textAnchor="middle"
                      dominantBaseline="central"
                      className="fill-forest text-[22px] font-extrabold"
                    >
                      {count}
                    </text>
                  </>
                ) : null}
              </g>
            );
          })}
        </svg>
        <div className="flex min-h-11 flex-wrap items-center gap-2" aria-live="polite">
          {marked ? (
            <span className="rounded-tile bg-brand-text px-3 py-1 text-sm font-bold text-white">{marked.text}</span>
          ) : activeOutlet !== null ? (
            <span className="rounded-full bg-brand-text px-3 py-1 text-sm font-bold text-white">
              {outlets[activeOutlet].name}: {outlets[activeOutlet].district} дүүрэг
            </span>
          ) : null}
        </div>
        <ul className="grid gap-2 sm:grid-cols-2">
          {legend.map((z) => (
            <li key={z.id}>
              <button
                type="button"
                aria-pressed={zone === z.id}
                onClick={() => pickZone(z.id)}
                className={`flex min-h-11 w-full items-center gap-2.5 rounded-field border-2 px-3 py-1.5 text-left text-sm font-semibold text-forest ${zone === z.id ? "border-brand-text bg-mint" : "border-line bg-white"}`}
              >
                <span aria-hidden="true" className={`size-4 shrink-0 rounded-full ${ZONE_BG[z.id]}`} />
                {z.id} · {z.name}
              </button>
            </li>
          ))}
        </ul>
        <p className="text-xs text-muted">Хорооны хил: Khoroo Map (0BSD), албан бус</p>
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
