"use client";
import { useRef, useState, type PointerEvent } from "react";
import { parseDistrict } from "@/lib/ub-map";
import { UB_DISTRICT_OUTLINES, UB_KHOROOS, UB_KHOROO_VIEWBOX } from "@/lib/ub-khoroo-map";
import type { SiteContent } from "@/lib/cms/schema";
import { zoneFor } from "@/lib/zones";
import { boundsOf, fitView, makeView, MAX_SCALE, useMapView } from "./map-view";

type Props = {
  title: string;
  outlets: SiteContent["branches"]["outlets"];
  mapHint: string;
  zones: SiteContent["zones"];
  zoomText: Pick<SiteContent["branches"], "mapZoomIn" | "mapZoomOut" | "mapZoomCenter" | "mapZoomReset" | "mapPanHint">;
};

const [, , FULL_W, FULL_H] = UB_KHOROO_VIEWBOX.split(" ").map(Number);
const FULL_VIEW = { x: 0, y: 0, w: FULL_W, h: FULL_H };
/** «Хотын төв» бүсийн дугаар (CMS zones.list) */
const CENTER_ZONE = 12;
/** Энэ масштабаас эхлэн хорооны дугаар харагдана */
const NUMBER_SCALE = 3;

const controlClass =
  "flex min-h-11 min-w-11 items-center justify-center rounded-full border border-line bg-white px-3 text-sm font-bold text-forest shadow-sm hover:bg-mint disabled:opacity-50 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-brand";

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

export function OutletsMap({ title, outlets, mapHint, zones, zoomText }: Props) {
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
  const outletKhoroo = (i: number) => {
    const n = outlets[i].khoroo;
    const d = districts[i];
    return d && n ? shapes.find((s) => s.district === d && s.n === n) ?? null : null;
  };
  const activeKhoroo = activeOutlet !== null ? outletKhoroo(activeOutlet) : null;
  // Хороогүй салбар → дүүрэг онцлогдоно; хороотой салбар → түүний бүс
  const activeDistrict = activeOutlet !== null && !activeKhoroo ? districts[activeOutlet] : null;
  const shownZone = zone ?? (hover !== null ? (activeKhoroo?.zone ?? null) : null);
  const marked = shapes.find((s) => s.key === (pointed ?? picked)) ?? null;
  const zoneName = zone !== null ? (zones.list.find((z) => z.id === zone)?.name ?? "") : "";
  const label = `Улаанбаатарын хороодын газрын зураг, үйлчилгээний бүсээр будсан. Салбартай дүүргүүд: ${[...counts.keys()].join(", ")}.`;

  const { view, target, current, move } = useMapView(FULL_VIEW);
  const drag = useRef<{ id: number; x: number; y: number; view: typeof FULL_VIEW; moved: boolean } | null>(null);
  const scale = FULL_W / view.w;
  const zoomed = scale > 1.001;

  const boxOf = (match: (s: (typeof shapes)[number]) => boolean) => boundsOf(shapes.filter(match).map((s) => s.d));
  const centerBox = boxOf((s) => s.zone === CENTER_ZONE);

  function zoomTo(box: ReturnType<typeof boundsOf>) {
    if (box) move(fitView(FULL_VIEW, box));
  }
  function zoomBy(factor: number) {
    const v = target.current;
    move(makeView(FULL_VIEW, v.x + v.w / 2, v.y + v.h / 2, v.w / factor));
  }

  function onPointerDown(e: PointerEvent<SVGSVGElement>) {
    if (!e.isPrimary || e.button !== 0) return;
    drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, view: current.current, moved: false };
  }
  function onPointerMove(e: PointerEvent<SVGSVGElement>) {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    // Товч суллагдсаныг алдсан бол (зургийн гадна) чирэхээ болино
    if (e.buttons === 0) {
      drag.current = null;
      return;
    }
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (!d.moved) {
      if (Math.hypot(dx, dy) <= 4) return;
      d.moved = true;
      // Зөвхөн чирж эхлэхэд capture хийнэ — эртхэн хийвэл хороон дээрх click алдагдана
      if (zoomed) e.currentTarget.setPointerCapture(e.pointerId);
      d.view = current.current;
    }
    if (!zoomed) return;
    const unit = d.view.w / e.currentTarget.clientWidth;
    move(makeView(FULL_VIEW, d.view.x + d.view.w / 2 - dx * unit, d.view.y + d.view.h / 2 - dy * unit, d.view.w), false);
  }
  function onShapeClick(s: (typeof shapes)[number]) {
    if (drag.current?.moved) return;
    setSelected(null);
    // Бүсгүй хороо эсвэл сонгосон бүсээ дахин дарвал цуцлагдана
    if (s.zone === null || s.zone === zone) {
      setZone(null);
      setPicked(null);
      return;
    }
    setZone(s.zone);
    setPicked(s.key);
    zoomTo(boxOf((x) => x.zone === s.zone));
  }

  function pickOutlet(i: number) {
    setZone(null);
    setPicked(null);
    if (selected === i) return setSelected(null);
    setSelected(i);
    const k = outletKhoroo(i);
    if (k?.zone) {
      setZone(k.zone);
      setPicked(k.key);
      zoomTo(boxOf((s) => s.zone === k.zone));
    } else if (k) {
      setPicked(k.key);
      zoomTo(boxOf((s) => s.key === k.key));
    } else if (districts[i]) zoomTo(boxOf((s) => s.district === districts[i]));
  }
  function pickZone(id: number) {
    setSelected(null);
    setPicked(null);
    setZone((cur) => (cur === id ? null : id));
    if (zone !== id) zoomTo(boxOf((s) => s.zone === id));
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[3fr_2fr] lg:items-start">
      <div className="grid min-w-0 gap-3">
        {mapHint ? (
          <p className="text-[17px] font-semibold text-muted">{mapHint}</p>
        ) : null}
        <div className="relative">
        <svg
          viewBox={`${view.x} ${view.y} ${view.w} ${view.h}`}
          role="img"
          aria-label={label}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerCancel={() => (drag.current = null)}
          className={`block h-auto w-full rounded-card border border-line bg-white p-1 select-none ${zoomed ? "cursor-grab touch-none active:cursor-grabbing" : ""}`}
        >
          {shapes.map((s) => {
            const dim =
              (activeDistrict !== null && s.district !== activeDistrict) ||
              (activeDistrict === null && shownZone !== null && s.zone !== shownZone);
            return (
              <path
                key={s.key}
                d={s.d}
                onClick={() => onShapeClick(s)}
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
          {scale >= NUMBER_SCALE &&
            shapes
              .filter((s) => s.cx >= view.x && s.cx <= view.x + view.w && s.cy >= view.y && s.cy <= view.y + view.h)
              .map((s) => (
                <text
                  key={s.key}
                  transform={`translate(${s.cx} ${s.cy}) scale(${1 / scale})`}
                  textAnchor="middle"
                  dominantBaseline="central"
                  className="pointer-events-none fill-ink stroke-white text-[28px] font-semibold sm:text-[16px]"
                  strokeWidth={3}
                  strokeLinejoin="round"
                  paintOrder="stroke"
                >
                  {s.n}
                </text>
              ))}
          {DISTRICT_LABELS.map((d) => {
            // Бүлэг нь 1/scale-ээр жижигрэх тул доторх хэмжээ, зай дэлгэц дээр тогтмол
            const x = LABEL_OFFSET[d.name]?.dx ?? 0;
            const y = LABEL_OFFSET[d.name]?.dy ?? 0;
            const count = counts.get(d.name);
            return (
              <g key={d.name} transform={`translate(${d.x} ${d.y}) scale(${1 / scale})`} className="pointer-events-none">
                {d.name === "Баянгол" || d.name === "Чингэлтэй" ? (
                  <line x1={0} y1={0} x2={x} y2={y} className="stroke-forest" strokeWidth={2} />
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
                      className="fill-forest text-[22px] font-bold"
                    >
                      {count}
                    </text>
                  </>
                ) : null}
              </g>
            );
          })}
        </svg>
          <div className="absolute top-2 right-2 grid gap-2">
            <button type="button" aria-label={zoomText.mapZoomIn} onClick={() => zoomBy(1.6)} disabled={scale >= MAX_SCALE - 0.001} className={`${controlClass} text-xl`}>
              +
            </button>
            <button type="button" aria-label={zoomText.mapZoomOut} onClick={() => zoomBy(1 / 1.6)} disabled={!zoomed} className={`${controlClass} text-xl`}>
              −
            </button>
          </div>
          <div className="absolute bottom-2 left-2 flex flex-wrap gap-2">
            {centerBox ? (
              <button type="button" onClick={() => zoomTo(centerBox)} className={controlClass}>
                {zoomText.mapZoomCenter}
              </button>
            ) : null}
            <button type="button" onClick={() => move(FULL_VIEW)} disabled={!zoomed} className={controlClass}>
              {zoomText.mapZoomReset}
            </button>
          </div>
        </div>
        {zoomed && zoomText.mapPanHint ? <p className="text-sm text-muted">{zoomText.mapPanHint}</p> : null}
        <div className="flex min-h-11 flex-wrap items-center gap-2" aria-live="polite">
          {marked ? (
            <span className="rounded-tile bg-brand-text px-3 py-1 text-sm font-bold text-white">{marked.text}</span>
          ) : zone !== null ? (
            <span className="rounded-tile bg-brand-text px-3 py-1 text-sm font-bold text-white">
              {zone}-р бүс{zoneName ? `: ${zoneName}` : ""}
            </span>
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
            const on = selected === i || hover === i;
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
