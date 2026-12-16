// Газрын зургийн zoom/pan: viewBox-ийн тооцоо (цэвэр функцууд) ба зөөлөн шилжилттэй hook.
import { useCallback, useEffect, useRef, useState } from "react";

export type View = { x: number; y: number; w: number; h: number };
export type Box = { x0: number; y0: number; x1: number; y1: number };

export const MAX_SCALE = 8;

const between = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/** Төв (cx, cy), өргөн w-ээр view: 1×–8× ба зургийн хилээс гарахгүй */
export function makeView(full: View, cx: number, cy: number, w: number): View {
  const width = between(w, full.w / MAX_SCALE, full.w);
  const height = (width * full.h) / full.w;
  return { x: between(cx - width / 2, 0, full.w - width), y: between(cy - height / 2, 0, full.h - height), w: width, h: height };
}

/** Хүрээг 20% зайтай багтаах view */
export function fitView(full: View, box: Box): View {
  const w = Math.max(box.x1 - box.x0, ((box.y1 - box.y0) * full.w) / full.h) * 1.2;
  return makeView(full, (box.x0 + box.x1) / 2, (box.y0 + box.y1) / 2, w);
}

/** SVG замуудыг (зөвхөн M/L/Z) хамарсан хүрээ; зам байхгүй бол null */
export function boundsOf(paths: string[]): Box | null {
  const box = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
  for (const d of paths) {
    const v = d.match(/-?[\d.]+/g)?.map(Number) ?? [];
    for (let i = 0; i + 1 < v.length; i += 2) {
      box.x0 = Math.min(box.x0, v[i]);
      box.x1 = Math.max(box.x1, v[i]);
      box.y0 = Math.min(box.y0, v[i + 1]);
      box.y1 = Math.max(box.y1, v[i + 1]);
    }
  }
  return box.x0 === Infinity ? null : box;
}

export function useMapView(full: View) {
  const [view, setView] = useState(full);
  const current = useRef(full);
  const target = useRef(full);
  const frame = useRef(0);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const move = useCallback((next: View, animate = true) => {
    cancelAnimationFrame(frame.current);
    target.current = next;
    const apply = (v: View) => {
      current.current = v;
      setView(v);
    };
    if (!animate || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return apply(next);
    const from = current.current;
    const start = performance.now();
    const step = (now: number) => {
      const t = between((now - start) / 200, 0, 1);
      const e = 1 - (1 - t) ** 3;
      const mix = (a: number, b: number) => a + (b - a) * e;
      apply(t === 1 ? next : { x: mix(from.x, next.x), y: mix(from.y, next.y), w: mix(from.w, next.w), h: mix(from.h, next.h) });
      if (t < 1) frame.current = requestAnimationFrame(step);
    };
    frame.current = requestAnimationFrame(step);
  }, []);

  return { view, target, current, move };
}
