// data/geo/ub-khoroos.json → src/lib/ub-khoroo-map.ts. Ажиллуулах: node scripts/build-ub-khoroo-map.mjs
import { readFileSync, writeFileSync } from "node:fs";

const SRC = new URL("../data/geo/ub-khoroos.json", import.meta.url);
const OUT = new URL("../src/lib/ub-khoroo-map.ts", import.meta.url);
const SKIP = new Set(["Багануур", "Багахангай"]);
const WIDTH = 1000;
const TOLERANCE = 0.6;
const K = Math.cos((47.92 * Math.PI) / 180);

const rows = JSON.parse(readFileSync(SRC, "utf8"))
  .filter((r) => !SKIP.has(r.district))
  .sort((a, b) => a.district.localeCompare(b.district, "mn") || a.khoroo_number - b.khoroo_number);

let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
for (const r of rows)
  for (const [lon, lat] of r.geometry.coordinates.flat(2)) {
    minX = Math.min(minX, lon * K);
    maxX = Math.max(maxX, lon * K);
    minY = Math.min(minY, -lat);
    maxY = Math.max(maxY, -lat);
  }
const scale = WIDTH / (maxX - minX);
const height = Math.ceil((maxY - minY) * scale);
const project = ([lon, lat]) => [(lon * K - minX) * scale, (-lat - minY) * scale];

function segmentDistance(p, a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const len = dx * dx + dy * dy;
  const t = len ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / len)) : 0;
  return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy);
}

/** Douglas–Peucker */
function simplify(points) {
  if (points.length < 3) return points;
  let index = 0, max = 0;
  for (let i = 1; i < points.length - 1; i++) {
    const d = segmentDistance(points[i], points[0], points.at(-1));
    if (d > max) [max, index] = [d, i];
  }
  if (max <= TOLERANCE) return [points[0], points.at(-1)];
  return [...simplify(points.slice(0, index + 1)).slice(0, -1), ...simplify(points.slice(index))];
}

const fmt = (n) => String(Math.round(n * 10) / 10);
/** Битүү цагираг → SVG зам; хялбарчлахад талбайгүй болвол "" */
function ringPath(ring) {
  const pts = simplify(ring).map((p) => `${fmt(p[0])} ${fmt(p[1])}`);
  const unique = pts.filter((p, i) => p !== pts[i - 1]);
  if (unique.at(-1) === unique[0]) unique.pop();
  return unique.length < 3 ? "" : `M${unique.join("L")}Z`;
}

/** [тэмдэгтэй талбай, cx, cy] */
function centroid(ring) {
  let area = 0, x = 0, y = 0;
  const [ox, oy] = ring[0];
  for (let i = 0; i < ring.length - 1; i++) {
    const ax = ring[i][0] - ox, ay = ring[i][1] - oy;
    const bx = ring[i + 1][0] - ox, by = ring[i + 1][1] - oy;
    const c = ax * by - bx * ay;
    area += c;
    x += (ax + bx) * c;
    y += (ay + by) * c;
  }
  return area ? [area / 2, ox + x / (3 * area), oy + y / (3 * area)] : [0, ox, oy];
}

const projected = rows.map((r) => ({
  district: r.district,
  n: r.khoroo_number,
  polygons: r.geometry.coordinates.map((poly) => poly.map((ring) => ring.map(project))),
}));

const khoroos = projected.map(({ district, n, polygons }) => {
  const d = polygons.flat().map(ringPath).join("");
  if (!d) throw new Error(`Хоосон зам: ${district} ${n}`);
  const [, cx, cy] = polygons.map((p) => centroid(p[0])).sort((a, b) => Math.abs(b[0]) - Math.abs(a[0]))[0];
  return { district, n, d, cx: Number(fmt(cx)), cy: Number(fmt(cy)) };
});

/** Дүүрэг дотор нэг л удаа тохиолдох ирмэгүүдийг цагираг болгон холбоно. Топологи таарахгүй бол null. */
function outline(list) {
  const key = (p) => `${p[0].toFixed(3)},${p[1].toFixed(3)}`;
  const edges = new Map();
  for (const ring of list.flatMap((k) => k.polygons.flat()))
    for (let i = 0; i < ring.length - 1; i++) {
      const a = key(ring[i]), b = key(ring[i + 1]);
      if (a === b) continue;
      const id = a < b ? `${a}|${b}` : `${b}|${a}`;
      if (edges.has(id)) edges.get(id).count++;
      else edges.set(id, { a, b, pa: ring[i], pb: ring[i + 1], count: 1 });
    }
  const nodes = new Map();
  const open = [...edges.values()].filter((e) => e.count === 1);
  for (const e of open)
    for (const k of [e.a, e.b]) nodes.set(k, [...(nodes.get(k) ?? []), e]);
  const used = new Set();
  const rings = [];
  for (const first of open) {
    if (used.has(first)) continue;
    used.add(first);
    const ring = [first.pa, first.pb];
    let at = first.b;
    while (at !== first.a) {
      const next = nodes.get(at).find((e) => !used.has(e));
      if (!next) return null;
      used.add(next);
      const forward = next.a === at;
      ring.push(forward ? next.pb : next.pa);
      at = forward ? next.b : next.a;
    }
    rings.push(ring);
  }
  // Жижиг цоорхой, зөрүүнээс үүссэн цагиргийг хаяна
  const big = rings.filter((r) => Math.abs(centroid(r)[0]) > 40);
  const perimeter = (rs) => rs.reduce((s, r) => s + r.slice(1).reduce((t, p, i) => t + Math.hypot(p[0] - r[i][0], p[1] - r[i][1]), 0), 0);
  console.log(`  хил: ${big.length} цагираг (${rings.length - big.length} жижгийг хаясан), урт ${Math.round(perimeter(big))}`);
  return big.map(ringPath).join("");
}

const outlines = [...new Set(projected.map((k) => k.district))].map((name) => {
  console.log(name);
  return { name, d: outline(projected.filter((k) => k.district === name)) };
});
const outlinesOk = outlines.every((o) => o.d);

const lines = (items) => items.map((i) => `  ${JSON.stringify(i)},`).join("\n");
writeFileSync(
  OUT,
  `// АВТОМАТААР ҮҮССЭН — гараар засахгүй. Дахин үүсгэх: node scripts/build-ub-khoroo-map.mjs
// Эх сурвалж: github.com/Tuvshin-Level/khoroo-map (0BSD лиценз, албан бус хил).
// Улаанбаатарын 7 төв дүүрэг; Багануур, Багахангай ороогүй.

export const UB_KHOROO_VIEWBOX = "0 0 ${WIDTH} ${height}";

export const UB_KHOROOS: { district: string; n: number; d: string; cx: number; cy: number }[] = [
${lines(khoroos)}
];

export const UB_DISTRICT_OUTLINES: { name: string; d: string }[] = [
${outlinesOk ? lines(outlines) : ""}
];
`,
);
console.log(`${khoroos.length} хороо, viewBox ${WIDTH}x${height}, outline: ${outlinesOk}, ${readFileSync(OUT).length} байт`);
