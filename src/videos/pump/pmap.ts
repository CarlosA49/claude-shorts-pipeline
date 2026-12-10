// Street map of "Soho" (original, schematic): shared by the painted map texture and the bar decals (metres on a 1.8 x 1.8 m sheet,
// x right, y down = world +z). Streets are segments; houses are small blocks on both sides.
export const MAP_W = 1.8;
export type Seg = { a: [number, number]; b: [number, number]; name?: string };
export const STREETS: Seg[] = [
  { a: [-0.3, -0.85], b: [0.2, 0.85], name: "BROAD ST" },
  { a: [-0.85, -0.45], b: [0.85, -0.55] },
  { a: [-0.85, -0.05], b: [0.85, 0.02] },
  { a: [-0.85, 0.42], b: [0.85, 0.5] },
  { a: [-0.85, 0.75], b: [-0.2, -0.85] },
];
export const lerp2 = (s: Seg, t: number): [number, number] => [s.a[0] + (s.b[0] - s.a[0]) * t, s.a[1] + (s.b[1] - s.a[1]) * t];
/** crossing of Broad St with the second cross street: the pump */
export const MAP_PUMP: [number, number] = (() => {
  // intersect STREETS[0] with STREETS[2]
  const [p, r] = [STREETS[0].a, [STREETS[0].b[0] - STREETS[0].a[0], STREETS[0].b[1] - STREETS[0].a[1]]];
  const [q, s] = [STREETS[2].a, [STREETS[2].b[0] - STREETS[2].a[0], STREETS[2].b[1] - STREETS[2].a[1]]];
  const t = ((q[0] - p[0]) * s[1] - (q[1] - p[1]) * s[0]) / (r[0] * s[1] - r[1] * s[0]);
  return [p[0] + r[0] * t + 0.075, p[1] + r[1] * t - 0.02];
})();
export type MHouse = { x: number; y: number; w: number; h: number; d: number; n: number };
const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
export const HOUSES: MHouse[] = (() => {
  const out: MHouse[] = [];
  STREETS.forEach((sg, si) => {
    const L = Math.hypot(sg.b[0] - sg.a[0], sg.b[1] - sg.a[1]), n = Math.floor(L / 0.125);
    const nx = -(sg.b[1] - sg.a[1]) / L, ny = (sg.b[0] - sg.a[0]) / L;
    for (let i = 0; i < n; i++) for (const side of [-1, 1]) {
      const t = (i + 0.5) / n, [cx, cy] = lerp2(sg, t), off = 0.085 * side;
      const x = cx + nx * off, y = cy + ny * off;
      if (Math.hypot(x - MAP_PUMP[0], y - MAP_PUMP[1]) < 0.05) continue;
      const d = Math.hypot(x - MAP_PUMP[0], y - MAP_PUMP[1]);
      // bar count: dense around the pump, a few far away
      const n2 = Math.round(7 * Math.exp(-d / 0.28) + (hh(si * 50 + i * 2 + side, 3) < 0.15 ? 1 : 0));
      out.push({ x, y, w: 0.1, h: 0.085, d, n: n2 });
    }
  });
  return out;
})();
export type Bar = { x: number; y: number; r: number; t: number };
/** every bar of the map (final count ~70), t = reveal order 0..1 (random across houses so the cluster grows everywhere at once) */
export const BARS: Bar[] = (() => {
  const out: Bar[] = [];
  HOUSES.forEach((h, hi) => {
    for (let k = 0; k < h.n; k++) {
      const col = k % 4, row = Math.floor(k / 4);
      out.push({ x: h.x - 0.036 + col * 0.024, y: h.y - 0.03 + row * 0.03, r: 0, t: hh(hi * 13 + k, 5) });
    }
  });
  out.sort((a, b) => a.t - b.t);
  out.forEach((b, i) => { b.t = i / Math.max(1, out.length - 1); });
  return out;
})();
