// Cast and cards of "The Bounty That Bred Rats": the Official, the Catcher (+ recoloured crowd), the Inspector, Stump and the
// other rats, held props and 2D effects, drawn on a canvas. (Pen/face/body construction inherited from the golf short.)
// Construction v2 (characters.md, our own cast): superellipse heads (pointed crown 1.75 / full jaw 2.3, chin taper,
// seeded side bulge + tilt), bean torsos, single-stroke limbs with ink-dot hands, a thick-thin plum outline weighted
// away from the light, soft painted crescents, deadpan lidded eyes, no blush, no catchlights.
// Design space 600 x 1000 units (soles at y = 975); the canvas transform scales it.
export const INK = "#241726";
export const SKIN = "#ffe2c2";
const WHITE = "#ffffff";
const MOUTH = "#5a1e28";
const TONGUE = "#e86e78";
type C3 = [number, number, number];
const SH_SKIN: C3 = [0.96, 0.86, 0.84]; // measured shadow/lit ratio on skin heads
const SH_CLOTH: C3 = [0.64, 0.66, 0.74]; // torsos: lit side -> far side ~0.65
const SH_FELT: C3 = [0.62, 0.62, 0.7];

export type Build = "adult" | "stout" | "kid";
export type Outfit = {
  jacket: string; pants: string; boots: string; hat?: string | null; belt?: string | null; buttons?: string; rifle?: boolean;
  sash?: string; sword?: boolean; moustache?: string; skin?: string; head?: number; cap?: string; hair?: string; dress?: string;
  build?: Build; collar?: string; gloves?: string; tails?: boolean; bow?: string; strap?: string;
};
export type P2 = [number, number];

const rad = (d: number) => (d * Math.PI) / 180;
export const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
export const mul = (c: string, m: C3) => {
  const n = parseInt(c.slice(1), 16);
  const ch = (v: number, k: number) => Math.min(255, Math.round(v * k)).toString(16).padStart(2, "0");
  return `#${ch((n >> 16) & 255, m[0])}${ch((n >> 8) & 255, m[1])}${ch(n & 255, m[2])}`;
};
export const shade = (c: string, k: number) => mul(c, [k, k, k]);
export const mix = (a: string, b: string, t: number) => {
  const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16);
  const ch = (s: number) => Math.round(((A >> s) & 255) * (1 - t) + ((B >> s) & 255) * t).toString(16).padStart(2, "0");
  return `#${ch(16)}${ch(8)}${ch(0)}`;
};
/** deterministic per-character random in [0, 1) */
const rnd = (seed: number, k: number) => { const x = Math.sin(seed * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const rotPts = (pts: P2[], a: number, cx: number, cy: number): P2[] =>
  pts.map(([x, y]) => [cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a), cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a)]);
const rotAbout = (q: P2, a: number, c: P2): P2 => rotPts([q], a, c[0], c[1])[0];
const lerp2 = (a: P2, b: P2, t: number): P2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
/** smooth curve from a through (near) k to b, as a polyline */
export const curve = (a: P2, k: P2, b: P2, n = 10): P2[] => {
  const c: P2 = [2 * k[0] - (a[0] + b[0]) / 2, 2 * k[1] - (a[1] + b[1]) / 2], out: P2[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, s = 1 - t;
    out.push([s * s * a[0] + 2 * s * t * c[0] + t * t * b[0], s * s * a[1] + 2 * s * t * c[1] + t * t * b[1]]);
  }
  return out;
};

export const RIFLEMAN: Outfit = { jacket: "#357650", pants: "#3d4440", boots: INK, hat: "shako", belt: "#f1efe6", buttons: "#d9dde0", rifle: true };
export const OFFICER: Outfit = { ...RIFLEMAN, hat: "shako_tall", buttons: "#e8c45a", sash: "#c0353a", sword: true, moustache: "#4a3020", rifle: false, belt: null, build: "stout" };
export const KID: Outfit = { jacket: "#f08a2c", pants: "#3b5b9a", boots: "#f4f1ea", hat: "cap", cap: "#e2453c", build: "kid" };
export const PARENT: Outfit = { jacket: "#7b5ac9", pants: "#3b3f52", boots: "#5a3b2a", hat: "hair", hair: "#5a3b2a" };
export const SKINS = [SKIN, "#f5c9a0", "#ecd0b6", "#c99067"];
/** golf cast: the young golfer (bright red) and the champion (royal blue) */
export const GOLFER: Outfit = { jacket: "#d9342b", pants: "#8b909b", boots: "#7a4a2a", hat: "tufts", hair: "#7a4a26", collar: "#ffffff", build: "kid" };
export const CHAMPION: Outfit = { jacket: "#2a4bc2", pants: "#2b2d38", boots: INK, hat: "slick", hair: "#1c1a20", buttons: "#e8c45a", moustache: "#1a1416", gloves: "#ffffff", tails: true, collar: "#ffffff" };

export const soldier = (v = 0, extra: Partial<Outfit> = {}): Outfit => {
  const o: Outfit = { ...RIFLEMAN, skin: SKINS[v % 4] };
  if (v % 4 === 1) o.moustache = "#4a3426";
  if (v % 4 === 3) o.moustache = "#2a201a";
  return { ...o, ...extra };
};

export const townsfolk = (v = 0): Outfit => {
  const coats = ["#3f6fb5", "#8c3b4a", "#5d7a3a", "#b5653f", "#2f5f6a", "#7b5ac9"];
  const o: Outfit = { jacket: coats[v % 6], pants: "#3b3f52", boots: "#4a3426", skin: SKINS[v % 4] };
  return v % 2 ? { ...o, hat: "bonnet", dress: ["#d9a441", "#c25a7a", "#5a8fc2"][v % 3] } : { ...o, hat: "tophat" };
};

export class Pen {
  g: CanvasRenderingContext2D;
  ol = 12;
  /** [angle, cx, cy] rotation about (cx, cy), optional post-translation [.., dx, dy] */
  rot: number[] | null = null;
  constructor(g: CanvasRenderingContext2D) { this.g = g; }
  P(x: number, y: number): P2 {
    if (!this.rot) return [x, y];
    const r = this.rot, a = r[0], cx = r[1], cy = r[2], dx = r.length > 3 ? r[3] : 0, dy = r.length > 4 ? r[4] : 0, c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s + dx, cy + (x - cx) * s + (y - cy) * c + dy];
  }
  path(pts: P2[], close: boolean) {
    const g = this.g;
    g.beginPath();
    pts.forEach((p, i) => { const [x, y] = this.P(p[0], p[1]); if (i) g.lineTo(x, y); else g.moveTo(x, y); });
    if (close) g.closePath();
  }
  /** filled shape with an ink outline; fill=null draws the outline only */
  poly(pts: P2[], fill: string | null, ol?: number) {
    const g = this.g, w = ol ?? this.ol;
    this.path(pts, true);
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (w) { g.lineWidth = w; g.strokeStyle = INK; g.lineJoin = "round"; g.stroke(); }
  }
  ell(cx: number, cy: number, rx: number, ry: number, fill: string | null, ol?: number, a0 = 0, a1 = 360, rot = 0) {
    this.poly(ellPts(cx, cy, rx, ry, a0, a1, rot), fill, ol);
  }
  /** thick round-capped limb with an ink rim (effects, rope) */
  line(pts: P2[], fill: string, w: number, ink = true) {
    const g = this.g;
    g.lineCap = "round"; g.lineJoin = "round";
    if (ink) { this.path(pts, false); g.strokeStyle = INK; g.lineWidth = w + 2 * this.ol * 0.9; g.stroke(); }
    this.path(pts, false); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
  }
  stroke(pts: P2[], w: number, fill = INK) {
    const g = this.g;
    g.lineCap = "round"; g.lineJoin = "round";
    this.path(pts, false); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
  }
  arc(cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, w: number, fill = INK) {
    const pts: P2[] = [];
    for (let i = 0; i <= 24; i++) pts.push([cx + rx * Math.cos(rad(a0 + ((a1 - a0) * i) / 24)), cy + ry * Math.sin(rad(a0 + ((a1 - a0) * i) / 24))]);
    this.stroke(pts, w, fill);
  }
  dot(cx: number, cy: number, r: number, fill = INK) {
    const [x, y] = this.P(cx, cy);
    this.g.beginPath(); this.g.arc(x, y, r, 0, Math.PI * 2); this.g.fillStyle = fill; this.g.fill();
  }
  /** draw with a closed shape as clip */
  clip(pts: P2[], fn: () => void) { const g = this.g; g.save(); this.path(pts, true); g.clip(); fn(); g.restore(); }
  /** flat fill + soft crescent on the side away from the light (light = canvas angle the light comes FROM).
   *  Radial ramp centred `shift` R toward the light: flat out to ~0.6 R on the far side, full shadow by ~0.8 R. */
  shadedFill(pts: P2[], base: string, shadow: string, light: number, R: number, shift = 0.45, r0 = 1.05, r1 = 1.25) {
    const g = this.g, n = pts.length;
    let cx = 0, cy = 0;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; }
    const [gx, gy] = this.P(cx + Math.cos(light) * shift * R, cy + Math.sin(light) * shift * R);
    const gr = g.createRadialGradient(gx, gy, 0, gx, gy, r1 * R);
    gr.addColorStop(0, base); gr.addColorStop(r0 / r1, base); gr.addColorStop(1, shadow);
    this.path(pts, true); g.fillStyle = gr; g.fill();
  }
  /** broad gradient across a shape along the light: lit edge = base, far edge = shadow (torsos, coats) */
  gradFill(pts: P2[], base: string, shadow: string, light: number, flat = 0.22) {
    const g = this.g, dx = Math.cos(light), dy = Math.sin(light), n = pts.length;
    let cx = 0, cy = 0, lo = Infinity, hi = -Infinity;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; const d = x * dx + y * dy; lo = Math.min(lo, d); hi = Math.max(hi, d); }
    const dc = cx * dx + cy * dy;
    const [ax, ay] = this.P(cx + dx * (hi - dc), cy + dy * (hi - dc)), [bx, by] = this.P(cx + dx * (lo - dc), cy + dy * (lo - dc));
    const gr = g.createLinearGradient(ax, ay, bx, by);
    gr.addColorStop(0, base); gr.addColorStop(flat, base); gr.addColorStop(1, shadow);
    this.path(pts, true); g.fillStyle = gr; g.fill();
  }
  /** thick-thin ink ring: w(θ) = w0 (1 + k cos(θ − thick)), θ from the contour centroid (canvas angles) */
  inkRing(pts: P2[], w0: number, thick: number, k = 0.45, col = INK) {
    const n = pts.length;
    let cx = 0, cy = 0;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; }
    const out: P2[] = [], inn: P2[] = [];
    pts.forEach((q, i) => {
      const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n];
      let nx = b[1] - a[1], ny = a[0] - b[0]; // outward normal for clockwise-on-screen contours
      const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
      const h = 0.5 * w0 * (1 + k * Math.cos(Math.atan2(q[1] - cy, q[0] - cx) - thick));
      out.push([q[0] + nx * h, q[1] + ny * h]); inn.push([q[0] - nx * h, q[1] - ny * h]);
    });
    const g = this.g;
    const trace = (r: P2[]) => { r.forEach(([x0, y0], i) => { const [x, y] = this.P(x0, y0); if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.closePath(); };
    g.beginPath(); trace(out); trace(inn.reverse());
    g.fillStyle = col; g.fill("evenodd");
  }
  /** flat strap with a thin ink rim (cross belts, sash, rifle, handles) */
  band(pts: P2[], fill: string, w: number, rim: number, cap: CanvasLineCap = "butt") {
    const g = this.g; g.lineCap = cap; g.lineJoin = "round";
    this.path(pts, false); g.strokeStyle = INK; g.lineWidth = w + 2 * rim; g.stroke();
    this.path(pts, false); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
    g.lineCap = "round";
  }
}

export const ellPts = (cx: number, cy: number, rx: number, ry: number, a0 = 0, a1 = 360, rot = 0, n = 48): P2[] => {
  const r = rad(rot), pts: P2[] = [];
  for (let i = 0; i <= n; i++) {
    const a = rad(a0 + ((a1 - a0) * i) / n), x = rx * Math.cos(a), y = ry * Math.sin(a);
    pts.push([cx + x * Math.cos(r) - y * Math.sin(r), cy + x * Math.sin(r) + y * Math.cos(r)]);
  }
  return pts;
};

export const rrect = (x0: number, y0: number, x1: number, y1: number, r: number, n = 8): P2[] => {
  const pts: P2[] = [];
  for (const [cx, cy, a] of [[x1 - r, y0 + r, -90], [x1 - r, y1 - r, 0], [x0 + r, y1 - r, 90], [x0 + r, y0 + r, 180]])
    for (let i = 0; i <= n; i++) pts.push([cx + r * Math.cos(rad(a + (90 * i) / n)), cy + r * Math.sin(rad(a + (90 * i) / n))]);
  return pts;
};

/** tapered stroke, thick end at a: brows, moustache halves */
const taper = (p: Pen, a: P2, b: P2, wa: number, wb: number, col = INK) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
  p.poly([[a[0] + nx * wa / 2, a[1] + ny * wa / 2], [b[0] + nx * wb / 2, b[1] + ny * wb / 2],
    [b[0] - nx * wb / 2, b[1] - ny * wb / 2], [a[0] - nx * wa / 2, a[1] - ny * wa / 2]], col, 0);
  p.dot(a[0], a[1], wa / 2, col); p.dot(b[0], b[1], wb / 2, col);
};

// ---------------- contours ----------------
export type Blob = { a: number; b: number; nTop: number; nBot: number; egg: number; asym: number; rot: number; noise: number; seed: number };

/** superellipse "bean": separate crown / jaw exponents, egg taper (neg = narrower chin), one-side bulge, soft noise.
 *  Points run right -> down -> left -> up (clockwise on screen). */
export const blobPts = (cx: number, cy: number, B: Blob, n = 72): P2[] => {
  const ph = [rnd(B.seed, 11), rnd(B.seed, 12), rnd(B.seed, 13)].map((v) => v * Math.PI * 2);
  const pts: P2[] = [];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), e = 2 / (s < 0 ? B.nTop : B.nBot);
    let X = Math.sign(c) * Math.abs(c) ** e;
    const Y = Math.sign(s) * Math.abs(s) ** e;
    X *= (1 + B.egg * Y) * (1 + B.asym * Math.sign(X));
    const r = 1 + B.noise * (Math.cos(2 * t + ph[0]) + 0.7 * Math.cos(3 * t + ph[1]) + 0.5 * Math.cos(4 * t + ph[2]));
    const x = B.a * X * r, y = B.b * Y * r;
    pts.push([cx + x * Math.cos(B.rot) - y * Math.sin(B.rot), cy + x * Math.sin(B.rot) + y * Math.cos(B.rot)]);
  }
  return pts;
};

/** measured head: H/W 0.94, slightly pointed crown (1.75), fuller jaw (2.3), chin taper -0.12, 8 % bulge to the facing side */
export const headBlob = (seed: number, a = 118, facing = 0): Blob => ({
  a, b: a * (0.94 + 0.08 * (rnd(seed, 1) - 0.5)),
  nTop: 1.75 + 0.3 * (rnd(seed, 2) - 0.5), nBot: 2.3 + 0.3 * (rnd(seed, 3) - 0.5),
  egg: -0.12 + 0.06 * (rnd(seed, 4) - 0.5),
  asym: (0.06 + 0.04 * rnd(seed, 5)) * (facing || (rnd(seed, 6) < 0.5 ? -1 : 1)),
  rot: rad(8 * (rnd(seed, 7) - 0.5)), noise: 0.008, seed,
});

/** thickest outline direction: away from the light, pulled toward the ground (64 deg measured for upper-left light) */
export const thickAngle = (light: number) => Math.atan2(-Math.sin(light) + 0.8, -Math.cos(light));
const DEF_LIGHT = rad(-120);

// ---------------- faces ----------------
export type Expr = "neutral" | "stern" | "grin" | "laugh" | "whistle" | "nervous" | "shock" | "relief" | "relief_open" | "dazed"
  | "pained" | "smile" | "smile_closed" | "lick" | "smug" | "sad" | "focus" | "shout" | "ring" | "think" | "squint" | "stare" | "raise";
type EyeK = "dot" | "small" | "lid" | "slit" | "happy" | "dash" | "squeeze" | "shock" | "shockHalf" | "spiral" | "ring";
type MouthK = "dash" | "frown" | "smirk" | "smile" | "smileWide" | "grin" | "laugh" | "o" | "O" | "wave" | "teeth" | "lick";
/** eyes [back, front], brows [inner, outer] offsets in u (+ = down), mouth kind */
const FACE: Record<Expr, { eye: [EyeK, EyeK]; brow: [number, number]; mouth: MouthK }> = {
  neutral: { eye: ["lid", "lid"], brow: [0, -1], mouth: "dash" },
  stern: { eye: ["lid", "lid"], brow: [3, -2], mouth: "frown" },
  grin: { eye: ["happy", "happy"], brow: [-3, -3], mouth: "grin" },
  laugh: { eye: ["squeeze", "squeeze"], brow: [-4, -4], mouth: "laugh" },
  whistle: { eye: ["dash", "dash"], brow: [-2, -4], mouth: "o" },
  nervous: { eye: ["small", "small"], brow: [-3, 2], mouth: "wave" },
  shock: { eye: ["shock", "shock"], brow: [-7, -6], mouth: "O" },
  relief: { eye: ["happy", "happy"], brow: [-2, 1], mouth: "smileWide" },
  relief_open: { eye: ["happy", "happy"], brow: [-2, 1], mouth: "grin" },
  dazed: { eye: ["spiral", "spiral"], brow: [-3, 2], mouth: "wave" },
  pained: { eye: ["squeeze", "lid"], brow: [-3, 2], mouth: "teeth" },
  smile: { eye: ["dot", "dot"], brow: [0, -1], mouth: "smirk" },
  smile_closed: { eye: ["happy", "happy"], brow: [0, -1], mouth: "smile" },
  lick: { eye: ["dot", "dot"], brow: [0, -1], mouth: "lick" },
  smug: { eye: ["lid", "lid"], brow: [1, -3], mouth: "smirk" },
  sad: { eye: ["lid", "lid"], brow: [-4, 3], mouth: "frown" },
  focus: { eye: ["dot", "dot"], brow: [3, 0], mouth: "dash" },
  shout: { eye: ["squeeze", "squeeze"], brow: [-5, -3], mouth: "O" },
  ring: { eye: ["ring", "ring"], brow: [-7, -6], mouth: "wave" },
  think: { eye: ["slit", "slit"], brow: [3, -1], mouth: "dash" },
  squint: { eye: ["slit", "slit"], brow: [2, -2], mouth: "dash" },
  stare: { eye: ["dot", "dot"], brow: [0, 0], mouth: "dash" },
  raise: { eye: ["lid", "lid"], brow: [0, -1], mouth: "dash" },
};
const halfLid = (k: EyeK): EyeK => (k === "dot" || k === "small" ? "lid" : k === "lid" ? "slit" : k === "shock" ? "shockHalf" : k);
const eyeKind = (k: EyeK, lid: number): EyeK =>
  lid >= 1 && k !== "happy" && k !== "squeeze" && k !== "spiral" && k !== "ring" ? "dash" : lid > 0 ? halfLid(k) : k;
const lidOf = (b: boolean | number | undefined) => (b === true ? 1 : Number(b) || 0);

const eye = (p: Pen, kind: EyeK, x: number, ey: number, u: number, side: number, look: number, skin: string) => {
  const lx = x + look * 3 * u, lw = 3.8 * u;
  switch (kind) {
    case "dot": p.ell(lx, ey, 3.8 * u, 5.5 * u, INK, 0); break;
    case "small": p.ell(lx, ey, 3 * u, 4.4 * u, INK, 0); break;
    case "lid": p.ell(lx, ey - u, 7 * u, 6 * u, INK, 0, 0, 180); p.stroke([[x - 9 * u, ey - u], [x + 9 * u, ey - u]], lw); break;
    case "slit": p.ell(lx, ey, 7 * u, 2.6 * u, INK, 0, 0, 180); p.stroke([[x - 9 * u, ey], [x + 9 * u, ey]], lw); break;
    case "happy": p.arc(x, ey + 3 * u, 8 * u, 6 * u, 200, 340, lw); break;
    case "dash": p.stroke([[x - 8.5 * u, ey], [x + 8.5 * u, ey]], lw); break;
    case "squeeze": p.stroke([[x + 6 * u * side, ey - 5 * u], [x - 6 * u * side, ey], [x + 6 * u * side, ey + 5 * u]], lw); break;
    case "shock": case "shockHalf":
      p.ell(x, ey, 11 * u, 11 * u, WHITE, 2.6 * u); p.dot(lx - side * 1.5 * u, ey + 1.5 * u, 3 * u);
      if (kind === "shockHalf") { p.ell(x, ey, 11 * u, 11 * u, skin, 0, 180, 360); p.stroke([[x - 11 * u, ey], [x + 11 * u, ey]], 2.6 * u); }
      break;
    case "ring":
      p.ell(x, ey, 11 * u, 11 * u, WHITE, 3.6 * u); p.dot(lx, ey, 2.4 * u);
      break;
    default: {
      const s: P2[] = [];
      for (let t = 1; t < 15; t++) s.push([x + Math.cos(t * 0.9) * t * 0.55 * u, ey + Math.sin(t * 0.9) * t * 0.55 * u]);
      p.stroke(s, 2.4 * u);
    }
  }
};

/** open "D" mouth with a white teeth band (+ tongue) */
const dmouth = (p: Pen, mx: number, y: number, rx: number, ry: number, u: number, tongue = false) => {
  p.ell(mx, y, rx, ry, MOUTH, 0, 0, 180);
  p.clip([[mx - rx, y], [mx + rx, y], [mx + rx, y + 3 * u], [mx - rx, y + 3 * u]], () => p.ell(mx, y, rx, ry, WHITE, 0, 0, 180));
  if (tongue) p.ell(mx + 2 * u, y + 0.62 * ry, 0.4 * rx, 0.28 * ry, TONGUE, 0);
  p.ell(mx, y, rx, ry, null, 3 * u, 0, 180);
};

const mouth = (p: Pen, kind: MouthK, mx: number, my: number, u: number, k = 1) => {
  const mw = 4 * u;
  switch (kind) {
    case "dash": p.stroke([[mx - 5.5 * u * k, my], [mx + 5.5 * u * k, my - 0.8 * u]], mw); break;
    case "frown": p.arc(mx, my + 3 * u, 6.5 * u * k, 3.5 * u, 200, 340, mw); break;
    case "smirk": p.arc(mx + u, my - 3 * u, 7 * u * k, 4 * u, 10, 150, mw); break;
    case "smile": p.arc(mx, my - 3 * u, 8 * u * k, 4.5 * u, 20, 160, mw); break;
    case "smileWide": p.arc(mx, my - 4 * u, 11 * u * k, 6 * u, 15, 165, mw); break;
    case "grin": dmouth(p, mx, my - u, 12 * u * k, 8 * u, u); break;
    case "laugh": dmouth(p, mx, my, 16 * u * k, 11 * u, u, true); break;
    case "o": p.ell(mx + 4 * u, my, 3.5 * u, 4 * u, MOUTH, 2.8 * u); break;
    case "O": p.ell(mx, my + 2 * u, 9 * u * k, 11 * u, MOUTH, 3.2 * u); break;
    case "wave": { const s: P2[] = []; for (let i = 0; i <= 12; i++) s.push([mx - 9 * u * k + i * 1.5 * u * k, my + 1.5 * u * Math.sin(i * 1.3)]); p.stroke(s, 3 * u); break; }
    case "teeth":
      p.poly([[mx - 12 * u * k, my - 4 * u], [mx + 12 * u * k, my - 4 * u], [mx + 11 * u * k, my + 4 * u], [mx - 11 * u * k, my + 4 * u]], WHITE, 3 * u);
      for (const j of [-1, 0, 1]) p.stroke([[mx + j * 6 * u * k, my - 4 * u], [mx + j * 6 * u * k, my + 4 * u]], 1.5 * u);
      break;
    case "lick": p.arc(mx, my - 3 * u, 8 * u * k, 4.5 * u, 20, 160, mw); p.ell(mx + 6 * u * k, my + 3 * u, 3.6 * u, 4.6 * u, TONGUE, 2.4 * u); break;
  }
};

/** face v2 (front / 3-4). u = 1 % of the head path width W. Eyes 26u apart on the centre line, brows 20u up, mouth 20u
 *  down, everything slid toward the facing side. No blush, no catchlights. */
const faceFront = (p: Pen, cx: number, cy: number, W: number, expr: Expr, facing: number, look: number, lid: number, brim: boolean,
  skin: string, moustache?: string, stout = false, raise = 0) => {
  const u = W / 100, F = FACE[expr], fx = cx + 7 * u * facing;
  const ex = (F.eye[0] === "ring" ? 14 : F.eye[0] === "shock" ? 12 : 13) * u, ey = cy;
  for (const side of [-1, 1]) {
    const x = fx + side * ex;
    const kind = eyeKind(F.eye[(facing ? side === facing : side > 0) ? 1 : 0], lid);
    eye(p, kind, x, ey, u, side, look, skin);
    const [dI, dO] = F.brow, by = ey - (brim ? 17 : 20) * u;
    const rz = side > 0 ? raise * u : 0; // raise: one eyebrow (screen right) lifted
    if (kind === "shock" || kind === "shockHalf" || kind === "ring") p.arc(x, by - 6 * u - rz, 9 * u, 3 * u, 200, 340, 4 * u);
    else taper(p, [x - side * 8.5 * u, by + dI * u - rz], [x + side * 8.5 * u, by + dO * u - rz * 1.4], 5 * u, 2.5 * u);
  }
  const mx = cx + 8 * u * facing, my = cy + 20 * u;
  mouth(p, F.mouth, mx, my, u);
  if (moustache) for (const s of [-1, 1])
    taper(p, [mx + s * 1.5 * u, cy + 12.5 * u], [mx + s * (stout ? 19 : 15) * u, cy + (stout ? 10.5 : 15) * u], stout ? 5.5 * u : 4.5 * u, 1.6 * u, moustache);
  if (expr === "nervous") p.ell(cx + 40 * u * (facing || 1), cy - 22 * u, 3 * u, 5 * u, "#9fd4ff", 2 * u);
};

/** profile face (facing screen-right): one eye, brow, nose tick, mouth near the front edge; no skin bump nose, no ear */
const faceSide = (p: Pen, hx: number, hy: number, W: number, expr: Expr, lid: number, brim: boolean, skin: string, moustache?: string, stout = false) => {
  const u = W / 100, F = FACE[expr], ex = hx + 27 * u, ey = hy;
  const kind = eyeKind(F.eye[1], lid);
  eye(p, kind, ex, ey, u, 1, 0.6, skin);
  const by = ey - (brim ? 17 : 20) * u, [dI, dO] = F.brow;
  if (kind === "shock" || kind === "shockHalf") p.arc(ex, by - 6 * u, 9 * u, 3 * u, 200, 340, 4 * u);
  else taper(p, [ex + 8 * u, by + dI * u], [ex - 7 * u, by - u + dO * u], 5 * u, 2.5 * u);
  p.stroke([[hx + 44 * u, hy + 4 * u], [hx + 47.5 * u, hy + 9 * u], [hx + 43 * u, hy + 10 * u]], 3 * u);
  mouth(p, F.mouth, hx + 33 * u, hy + 21 * u, u, 0.62);
  if (moustache) taper(p, [hx + 41 * u, hy + 13.5 * u], [hx + 25 * u, hy + (stout ? 11.5 : 16) * u], stout ? 5.5 * u : 4.5 * u, 1.6 * u, moustache);
  if (expr === "nervous") p.ell(hx - 30 * u, hy - 24 * u, 3 * u, 5 * u, "#9fd4ff", 2 * u);
};

// ---------------- hats ----------------
const BONNET = "#e9cf8f", BONNET_BRIM = "#d6b46a";
/** parts of a hat that sit behind the head (bonnet) */
const hatBehind = (p: Pen, o: Outfit, H: Blob, cx: number, hc: number, light: number, thick: number, ow: number, side: boolean) => {
  if (o.hat !== "bonnet") return;
  const bb = blobPts(cx - (side ? 12 : 0) * (H.a / 50), hc - 0.07 * 2 * H.b, { ...H, a: H.a * 1.17, b: H.b * 1.13, asym: 0, egg: 0.04, seed: H.seed + 3 });
  p.shadedFill(bb, BONNET, mul(BONNET, SH_CLOTH), light, H.a * 1.17);
  p.inkRing(bb, ow * 0.85, thick);
};

const hatOn = (p: Pen, o: Outfit, hp: P2[], H: Blob, cx: number, hc: number, light: number, seed: number, facing: number, side: boolean) => {
  const W = 2 * H.a, HH = 2 * H.b, u = W / 100, crown = hc - H.b, ow = 0.85 * 5 * u;
  const a = H.rot + rad(4 * (rnd(seed, 20) - 0.5)); // tilt with the head, +-2 deg extra
  const R = (pts: P2[]) => rotPts(pts, a, cx, hc);
  const sag = (yb: number, wb: number): P2[] => {
    const base: P2[] = [];
    for (let i = 0; i <= 12; i++) { const t = i / 12; base.push([cx + wb * (2 * t - 1), yb + 3 * u * (1 - (2 * t - 1) ** 2)]); }
    return base;
  };
  if (o.hat === "shako" || o.hat === "shako_tall") {
    const tall = o.hat === "shako_tall", yb = crown + 0.25 * HH, ht = (tall ? 0.66 : 0.56) * HH, wb = 46 * u, wt = 52 * u;
    const body = R([...sag(yb, wb).reverse(), [cx - wt, yb - ht], [cx + wt, yb - ht]]);
    p.shadedFill(body, "#3a3d47", "#24262d", light, wt, 0.4);
    if (tall) p.clip(body, () => p.band(R([[cx - wt - 5 * u, yb - ht + 0.07 * HH], [cx + wt + 5 * u, yb - ht + 0.07 * HH]]), "#e8c45a", 0.06 * HH, 1.5 * u));
    p.poly(body, null, ow);
    const deg = (a * 180) / Math.PI;
    if (side) {
      p.poly(R([[cx + 36 * u, yb - 1 * u], [cx + 60 * u, yb + 8 * u], [cx + 34 * u, yb + 6 * u]]), "#16171b", 2.5 * u);
      const [tx, ty] = R([[cx + 24 * u, yb - ht - 6 * u]])[0];
      p.ell(tx, ty, 7 * u, 7 * u, "#2b7a4b", 2.5 * u);
    } else {
      const [px, py] = R([[cx + 3 * u * facing, yb + 3 * u]])[0];
      p.ell(px, py, 34 * u, 0.045 * HH, "#16171b", 2.5 * u, 0, 180, deg); // peak
      const [bx, by] = R([[cx, yb - 0.45 * ht]])[0];
      p.ell(bx, by, 7 * u, 6 * u, tall ? "#e8c45a" : "#c9ccd2", 2 * u, 0, 360, deg); // badge plate
      p.arc(bx, by, 3.5 * u, 2.8 * u, 200, 500, 1.6 * u);
      const [tx, ty] = R([[cx, yb - ht - 6 * u]])[0];
      p.ell(tx, ty, 7 * u, 7 * u, "#2b7a4b", 2.5 * u); // green tuft
    }
  } else if (o.hat === "cap" || o.hat === "hair" || o.hat === "tufts" || o.hat === "slick") {
    const isHair = o.hat !== "cap";
    const cut = crown + (o.hat === "cap" ? 0.3 : o.hat === "slick" ? 0.36 : 0.4) * HH;
    const keep = (x: number, y: number) => y < cut || (side && isHair && x < cx - 6 * u && y < hc + 0.42 * H.b);
    // start the arc at the first kept point after a dropped one, so the kept run is contiguous and the cut closes it
    const n = hp.length, startIdx = Math.max(0, hp.findIndex(([x, y], i) => keep(x, y) && !keep(hp[(i + n - 1) % n][0], hp[(i + n - 1) % n][1])));
    const arc = [...hp.slice(startIdx), ...hp.slice(0, startIdx)].filter(([x, y]) => keep(x, y))
      .map(([x, y]) => [cx + (x - cx) * 1.03, hc + (y - hc) * 1.03] as P2);
    if (arc.length < 3) return;
    if (o.hat === "hair" || o.hat === "tufts") { // scalloped lower edge
      const [x0, y0] = arc[arc.length - 1], [x1, y1] = arc[0];
      for (let i = 1; i < 6; i++) arc.push([x0 + ((x1 - x0) * i) / 6, y0 + ((y1 - y0) * i) / 6 + (i % 2 ? 4 * u : 0)]);
    }
    const col = o.hat === "cap" ? o.cap! : o.hair!;
    void isHair;
    p.shadedFill(arc, col, mul(col, SH_FELT), light, H.a, 0.35);
    p.poly(arc, null, ow);
    if (o.hat === "hair") {
      const s = side ? -1 : facing || 1;
      p.stroke([[cx + s * 10 * u, cut - 30 * u], [cx + s * 2 * u, cut - 12 * u]], 1.2 * u);
    }
    if (o.hat === "tufts") { // three messy tufts sticking up from the crown
      for (const [dx, h, lean] of [[-16, 30, -0.5], [2, 38, 0.1], [18, 28, 0.6]] as const) {
        const bx = cx + dx * u + (side ? -6 * u : 0), by = crown + 7 * u;
        const tip: P2 = [bx + lean * 16 * u, by - h * u];
        const tuft = R([[bx - 9 * u, by + 4 * u], [bx - 2 * u + lean * 5 * u, by - h * 0.55 * u], tip, [bx + 3 * u + lean * 6 * u, by - h * 0.45 * u], [bx + 9 * u, by + 4 * u]]);
        p.poly(tuft, col, ow * 0.8);
      }
    }
    if (o.hat === "slick") { // neat side parting + one gloss streak
      const s = side ? -1 : -(facing || 1);
      p.stroke(R([[cx + s * 14 * u, crown + 4 * u], [cx + s * 18 * u, cut - 8 * u]]), 2 * u, shade(col, 0.6));
      p.stroke(R([[cx - s * 4 * u, crown + 12 * u], [cx - s * 26 * u, crown + 20 * u]]), 3 * u, "#5d5a70");
    }
    if (o.hat === "cap") {
      const deg = (a * 180) / Math.PI;
      if (side) p.poly(R([[cx + 40 * u, cut - 2 * u], [cx + 74 * u, cut + 4 * u], [cx + 40 * u, cut + 6 * u]]), shade(col, 0.8), ow);
      else {
        const s = facing || (rnd(seed, 21) < 0.5 ? -1 : 1), [px, py] = R([[cx + s * 4 * u, cut + 1.5 * u]])[0];
        p.ell(px, py, 32 * u, 0.06 * HH, shade(col, 0.8), ow, 0, 180, deg);
      }
    }
  } else if (o.hat === "conical") { // straw conical hat (non la), woven rings, ribbon strap under the chin
    const yb = crown + 0.27 * HH, hw = 0.68 * W, apex: P2 = [cx + 2 * u * (facing || 0), crown - 0.3 * HH];
    const ed = (s: number): P2[] => curve([cx + s * hw, yb], [cx + s * hw * 0.52, (yb + apex[1]) / 2 + 0.04 * HH], apex, 10);
    const cone = R([...ed(-1), ...ed(1).reverse(), ...sag(yb, hw).reverse().map(([x, y]) => [x, y + 2 * u] as P2)]);
    const STRAW = "#e5c874", STRAW_D = "#b99556";
    p.shadedFill(cone, STRAW, mul(STRAW, SH_CLOTH), light, hw, 0.35);
    p.clip(cone, () => {
      for (let i = 1; i < 6; i++) { // weave rings: arcs parallel to the rim
        const y = yb - (i * (yb - apex[1])) / 6.4, w = hw * (1 - i / 6.4);
        p.stroke(R(sag(y, w).map(([x, yy]) => [x, yy] as P2)), 1.5 * u, STRAW_D);
      }
      for (const s of [-0.5, 0, 0.5]) p.stroke(R([apex, [cx + s * hw * 1.1, yb]]), 1.1 * u, STRAW_D);
    });
    p.poly(cone, null, ow);
    const [ax, ay] = R([[cx - hw * 0.94, yb + 2 * u]])[0], [bx, by] = R([[cx + hw * 0.94, yb + 2 * u]])[0];
    const sc = o.strap ?? "#8a2a3e";
    p.stroke(curve([ax, ay], [cx - 0.5 * hw, hc + H.b * 0.35], [cx - 0.2 * W, hc + H.b * 0.98]), 2.4 * u, sc);
    p.stroke(curve([bx, by], [cx + 0.5 * hw, hc + H.b * 0.35], [cx + 0.2 * W, hc + H.b * 0.98]), 2.4 * u, sc);
  } else if (o.hat === "pith") { // khaki pith helmet: dome, darker band, wide brim, top button
    const yb = crown + 0.26 * HH, hw = 0.6 * W, top = crown - 0.3 * HH, KH = "#d9c48a", KB = "#b59d63";
    const dome = R([[cx - hw, yb], ...Array.from({ length: 13 }, (_, i) => { const a = Math.PI + (Math.PI * i) / 12; return [cx + hw * Math.cos(a), yb + (yb - top) * Math.sin(a) * 1.0] as P2; }), [cx + hw, yb]]);
    p.shadedFill(dome, KH, mul(KH, SH_CLOTH), light, hw, 0.4);
    p.clip(dome, () => p.band(R([[cx - hw - 4 * u, yb - 0.1 * HH], [cx + hw + 4 * u, yb - 0.1 * HH]]), KB, 0.1 * HH, 0.8 * u));
    p.poly(dome, null, ow);
    const [px, py] = R([[cx, yb + 1 * u]])[0];
    p.ell(px, py, 0.8 * W, 0.075 * HH, KB, ow, 0, 360, (a * 180) / Math.PI);
    p.ell(px, py - 2 * u, 0.74 * W, 0.045 * HH, KH, 0, 180, 360, (a * 180) / Math.PI);
    const [tx, ty] = R([[cx, top - 3 * u]])[0];
    p.ell(tx, ty, 5 * u, 5 * u, KB, 2 * u);
  } else if (o.hat === "tophat") {
    const yb = crown + 0.22 * HH, ht = 0.8 * HH, wb = 0.31 * W, wt = 0.33 * W, col = "#2e2a36";
    const body = R([...sag(yb, wb).reverse(), [cx - wt, yb - ht], [cx + wt, yb - ht]]);
    p.shadedFill(body, col, mul(col, SH_FELT), light, wt, 0.4);
    p.clip(body, () => p.band(R([[cx - wt - 4 * u, yb - 0.13 * HH], [cx + wt + 4 * u, yb - 0.13 * HH]]), shade(o.jacket, 0.9), 0.14 * HH, 0.8 * u));
    p.poly(body, null, ow);
    const [bx, by] = R([[cx, yb + 1 * u]])[0];
    p.ell(bx, by, 0.45 * W, 0.05 * HH, "#1d1b22", ow, 0, 360, (a * 180) / Math.PI);
  } else if (o.hat === "bonnet") {
    const [bx, by] = R([[cx + (side ? 6 * u : 0), crown + 0.16 * HH]])[0];
    p.arc(bx, by, 0.5 * W, 0.2 * HH, 200, 340, 7 * u, BONNET_BRIM);
    p.arc(bx, by, 0.5 * W + 3.5 * u, 0.2 * HH + 3.5 * u, 200, 340, 1.2 * u);
    const cy = hc + H.b * 0.98;
    p.stroke([[cx - 14 * u, cy - 4 * u], [cx, cy + 2 * u], [cx + 14 * u, cy - 4 * u]], 2 * u, BONNET_BRIM);
  }
};

// ---------------- bodies ----------------
export type Arms = [P2[], P2[]];
/** held prop; for the hammer the number is the strike 0 (raised) .. 1 (struck) */
export type Prop = null | "icecream" | "shako" | ["hammer", number];
/** golf items held in a hand; positions in head-heights from the shoulder line centre (x right, y down) */
export type Item =
  | { k: "club" | "putter" | "hammer"; at: P2; ang: number; len?: number }
  | { k: "ball"; at: P2; dents: number; r?: number }
  | { k: "cup"; at: P2; s?: number }
  | { k: "cloth"; at: P2; rot?: number }
  // bounty props (held)
  | { k: "tail"; at: P2; len?: number; sway?: number }
  | { k: "lantern"; at: P2; s?: number }
  | { k: "stick"; at: P2; ang: number; len?: number }
  | { k: "coin"; at: P2; s?: number }
  | { k: "deadrat"; at: P2; s?: number }
  | { k: "clipboard"; at: P2; ang?: number; s?: number }
  | { k: "spyglass"; at: P2; ang: number; ext: number }
  | { k: "ledger"; at: P2; ang?: number; n?: number }
  | { k: "teacup"; at: P2 }
  | { k: "watch"; at: P2 }
  | { k: "sack"; at: P2; s?: number }
  | { k: "scoop"; at: P2; ang: number }
  | { k: "paper"; at: P2; ang?: number }
  // pump props
  | { k: "bucket"; at: P2; s?: number; empty?: boolean }
  | { k: "tin"; at: P2 }
  | { k: "mug"; at: P2; s?: number }
  | { k: "handle"; at: P2; ang?: number }
  | { k: "glass"; at: P2; s?: number };
/** arm targets (hand position, optional elbow bend sign, drawn in front of the torso?) in head-heights from the shoulder line centre */
export type ArmPose = { at: P2; bend?: number; front?: boolean };

const BUILD: Record<Build, { a: number; torso: number; legs: number; tw: number }> = {
  adult: { a: 118, torso: 1.1, legs: 1.4, tw: 0.8 },
  stout: { a: 118, torso: 1.15, legs: 1.32, tw: 0.92 },
  kid: { a: 112, torso: 0.85, legs: 1.0, tw: 0.72 },
};

export type FrontOpts = {
  phase?: number; expr?: Expr; mode?: "march" | "stroll" | "stand" | "sit" | "fall" | "crouch" | "feetup"; look?: number; blink?: boolean | number; lift?: number;
  prop?: Prop; tilt?: number; headTilt?: number; wave?: number;
  /** golf: explicit arm targets (l = screen-left arm), held items, back view, coat-tail flap (wind) */
  arms?: { l?: ArmPose; r?: ArmPose }; items?: Item[]; back?: boolean; flap?: number; shoulder?: number;
  /** canvas angle the key light comes FROM (painted crescent + thick outline side) */
  light?: number; facing?: -1 | 0 | 1; seed?: number;
  /** colour flood of the head from the chin up (k 0..1) and one raised eyebrow */
  flood?: { col: string; k: number }; raise?: number;
};

const footStroke = (p: Pen, a: P2, b: P2, w: number, col: string) => {
  if (col !== INK) p.stroke([a, b], w + 3, INK);
  p.stroke([a, b], w, col);
};

export const bodyFront = (p: Pen, o: Outfit, opts: FrontOpts) => {
  const { phase = 0, expr = "neutral", mode = "march", look = 0, blink = false, lift = 60, prop = null, tilt = 0, headTilt = 0, wave,
    light = DEF_LIGHT, facing = 0, seed = 1, back = false, flap = 0, shoulder = 0, items = [], flood, raise = 0 } = opts;
  const Bd = BUILD[o.build ?? "adult"], skin = o.skin ?? SKIN, two = Math.PI * 2, lid = lidOf(blink);
  const H = headBlob(seed, Bd.a, facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
  const tall = (1 + Bd.torso + Bd.legs) * HH, sole = 975;
  // body bob 5 % (march) / 3 % (stroll) of the height, lowest at contact (phase 0 and 0.5)
  const bob = mode === "march" ? 0.025 * tall * Math.cos(2 * two * phase) : mode === "stroll" ? 0.015 * tall * Math.cos(2 * two * phase) : 0;
  const torsoBot = mode === "sit" || mode === "feetup" ? sole - 0.2 * HH : mode === "crouch" ? sole - 0.74 * Bd.legs * HH : sole - Bd.legs * HH + bob;
  const chin = torsoBot - Bd.torso * HH, hc = chin - H.b, crown = hc - H.b, hipY = torsoBot - 0.12 * HH;
  const thick = thickAngle(light), ow = 5 * u;
  const legCol = mix(o.pants, INK, 0.55), armCol = mix(o.jacket, INK, 0.5), footCol = o.boots;
  const legW = 5.8 * u, footW = 7.5 * u;
  // ---- legs + feet (not rotated) ----
  p.rot = null;
  if (o.tails && mode !== "sit") { // tailcoat tails hang behind the legs (flap: wind lifts them to the sides)
    for (const side of [-1, 1]) {
      const top: P2 = [300 + side * 6 * u, hipY - 0.2 * HH], f = flap * (0.6 + 0.4 * Math.sin(seed + side));
      const bot: P2 = [300 + side * (30 * u + f * 46 * u), hipY + (0.62 - 0.25 * f) * HH], out: P2 = [300 + side * (44 * u + f * 30 * u), hipY + 0.1 * HH];
      const pts: P2[] = [top, out, bot, [bot[0] - side * 18 * u, bot[1] - 6 * u], [300 + side * 4 * u, hipY + 0.2 * HH]];
      p.poly(pts, shade(o.jacket, 0.82), 4 * u);
    }
  }
  if (mode === "crouch") {
    for (const side of [-1, 1]) {
      const h: P2 = [300 + side * 15 * u, hipY], k: P2 = [300 + side * 40 * u, hipY + 0.3 * HH], f: P2 = [300 + side * 25 * u, sole - 4 * u];
      p.stroke([h, k, f], legW, legCol);
      footStroke(p, [f[0] - side * 3 * u, f[1]], [f[0] + side * 13 * u, f[1] + 0.5 * u], footW, footCol);
    }
  } else if (mode === "feetup") { // leaning back, boots up on the desk in front of the belly (boots drawn over the torso later)
    for (const side of [-1, 1]) {
      const h: P2 = [300 + side * 15 * u, hipY], k: P2 = [300 + side * 40 * u, hipY + 0.1 * HH], f: P2 = [300 + side * 28 * u, hipY - 0.12 * HH];
      p.stroke(curve(h, k, f), legW, legCol);
    }
  } else if (mode === "sit") {
    for (const side of [-1, 1]) {
      const h: P2 = [300 + side * 15 * u, hipY], k: P2 = [300 + side * 36 * u, hipY + 0.2 * HH], f: P2 = [300 + side * 44 * u, sole - 8 * u];
      p.stroke(curve(h, k, f), legW, legCol);
      footStroke(p, [f[0] - side * 2 * u, f[1]], [f[0] + side * 12 * u, f[1] - 5 * u], footW, footCol);
    }
  } else if (mode === "fall") {
    const legs: [P2, P2, P2][] = [
      [[300 - 15 * u, hipY], [300 - 46 * u, hipY + 0.5 * HH], [300 - 70 * u, hipY + 0.72 * HH]],
      [[300 + 15 * u, hipY], [300 + 50 * u, hipY + 0.45 * HH], [300 + 76 * u, hipY + 0.22 * HH]],
    ];
    legs.forEach(([h, k, f], i) => {
      p.stroke(curve(h, k, f), legW, legCol);
      footStroke(p, f, [f[0] + (i ? 14 : -14) * u, f[1] + (i ? -6 : 4) * u], footW, footCol);
    });
  } else if (o.dress) {
    for (const side of [-1, 1]) {
      const fx = 300 + side * 12 * u, fy = sole - 4 * u;
      p.stroke([[fx, sole - 0.4 * HH], [fx + side * u, fy]], legW, legCol);
      footStroke(p, [fx - side * 3 * u, fy], [fx + side * 12 * u, fy + u], footW, footCol);
    }
  } else {
    const L = mode === "march" ? lift * 1.25 : mode === "stroll" ? lift * 0.55 : 0;
    for (const [side, ph] of [[-1, 0], [1, 0.5]] as const) {
      const up = Math.max(0, Math.sin(two * (phase + ph))) * L;
      const hx = 300 + side * 15 * u, fx = 300 + side * 22 * u, fy = sole - 4 * u - up;
      const k: P2 = [(hx + fx) / 2 + side * (1.5 * u + up * 0.16), (hipY + fy) / 2 - up * 0.08];
      p.stroke(curve([hx, hipY], k, [fx, fy]), legW, legCol);
      footStroke(p, [fx - side * 3 * u, fy], [fx + side * 13 * u, fy + 0.5 * u], footW, footCol);
    }
  }
  // ---- upper body: rotates about the hips (tilt + a small weight-shift sway on every step) ----
  const sway = mode === "march" ? 1.6 * Math.sin(two * phase) : mode === "stroll" ? 1.0 * Math.sin(two * phase) : 0;
  const A = tilt + sway;
  p.rot = A ? [rad(A), 300, hipY] : null;
  const dress = !!o.dress && mode !== "sit" && mode !== "fall";
  const T: Blob = { a: ((Bd.tw / 2) * W) / 1.06, b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.6, egg: o.build === "stout" ? 0.17 : 0.12,
    asym: 0.04 * facing, rot: 0, noise: 0.006, seed: seed + 7 };
  const tcx = 300 + 3 * u * facing, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const sh = (side: number): P2 => [tcx + side * 0.85 * T.a, chin + (0.12 - 0.13 * shoulder) * HH];
  const hang = (side: number, fwd: number): [P2, P2, P2] => {
    const S = sh(side), ex = tcx + side * (1.12 * T.a + 4 * u);
    const hx = ex + side * 3 * u - side * 6 * u * Math.max(0, fwd) + side * 4 * u * Math.max(0, -fwd);
    return [S, [ex, S[1] + 0.48 * HH], [hx, chin + 1.04 * HH - Math.abs(fwd) * 9 * u]];
  };
  const sw = mode === "march" || mode === "stroll" ? Math.sin(two * phase) : 0;
  // rifle at the order: butt by the right hip, held by the hanging right hand, muzzle past the crown
  const R0: P2 = [300 + 47 * u, torsoBot + 0.12 * HH], R1: P2 = [300 + 64 * u, crown - 0.32 * HH];
  const rifle = !!o.rifle && (mode === "march" || mode === "stand" || mode === "stroll");
  type Arm = { pts: [P2, P2, P2]; front: boolean };
  const arms: Arm[] = [];
  if (mode === "sit" || mode === "feetup") for (const side of [-1, 1]) arms.push({ pts: [sh(side), [tcx + side * (1.1 * T.a + 6 * u), sh(side)[1] + 0.4 * HH], [tcx + side * (1.2 * T.a + 10 * u), torsoBot + 0.04 * HH]], front: false });
  else if (mode === "fall") for (const side of [-1, 1]) arms.push({ pts: [sh(side), [tcx + side * (1.15 * T.a + 12 * u), sh(side)[1] - 0.25 * HH], [tcx + side * (1.3 * T.a + 24 * u), sh(side)[1] - 0.68 * HH]], front: false });
  else {
    arms.push({ pts: prop === "shako" ? hang(-1, 0) : hang(-1, -sw), front: false });
    if (rifle) {
      const G = lerp2(R0, R1, 0.1);
      arms.push({ pts: [sh(1), [tcx + 1.12 * T.a + 5 * u, sh(1)[1] + 0.45 * HH], G], front: false });
    } else if (wave !== undefined) {
      const S = sh(1);
      arms.push({ pts: [S, [tcx + 1.1 * T.a + 10 * u + 3 * u * wave, S[1] - 0.22 * HH], [tcx + 1.18 * T.a + 16 * u + 12 * u * wave, S[1] - 0.6 * HH]], front: false });
    } else if (prop === "icecream") {
      const S = sh(1);
      arms.push({ pts: [S, [tcx + 1.05 * T.a + 4 * u, S[1] + 0.45 * HH], [tcx + 0.5 * T.a, S[1] + 0.4 * HH]], front: true });
    } else if (Array.isArray(prop)) {
      const S = sh(1), k = clamp(prop[1], 0, 1);
      const E = lerp2([tcx + 1.1 * T.a + 10 * u, S[1] - 0.15 * HH], [tcx + 1.2 * T.a + 10 * u, S[1] + 0.3 * HH], k);
      const Hd = lerp2([tcx + 1.15 * T.a + 14 * u, S[1] - 0.55 * HH], [tcx + 1.45 * T.a + 22 * u, S[1] + 0.35 * HH], k);
      arms.push({ pts: [S, E, Hd], front: true });
    } else arms.push({ pts: hang(1, sw), front: false });
  }
  if (opts.arms && mode !== "fall") { // explicit golf poses: elbow bends outward from the body by the arm's slack
    ([[0, -1, opts.arms.l], [1, 1, opts.arms.r]] as const).forEach(([i, side, spec]) => {
      if (!spec) return;
      const S = sh(side), Hd: P2 = [tcx + spec.at[0] * HH, chin + spec.at[1] * HH];
      const dx = Hd[0] - S[0], dy = Hd[1] - S[1], L = Math.hypot(dx, dy) || 1, reach = 0.98 * HH;
      const slack = Math.sqrt(Math.max(0, (reach / 2) ** 2 - (Math.min(L, reach) / 2) ** 2)) * (spec.bend ?? 1);
      let nx = -dy / L, ny = dx / L;
      if (nx * side < 0 || (Math.abs(nx) < 0.15 && ny < 0)) { nx = -nx; ny = -ny; }
      arms[i] = { pts: [S, [(S[0] + Hd[0]) / 2 + nx * slack, (S[1] + Hd[1]) / 2 + ny * slack], Hd], front: back ? false : spec.front ?? true };
    });
  }
  const drawArm = (a: Arm) => {
    p.stroke(curve(a.pts[0], a.pts[1], a.pts[2]), 5.2 * u, armCol); p.dot(a.pts[2][0], a.pts[2][1], (o.gloves ? 7 : 5.5) * u);
    if (o.gloves) p.dot(a.pts[2][0], a.pts[2][1], 5.2 * u, o.gloves);
  };
  const itemAt = (q: P2): P2 => [tcx + q[0] * HH, chin + q[1] * HH];
  const drawItems = () => { for (const it of items) drawItem(p, it, itemAt(it.at), u, HH, light); };
  if (back) drawItems();
  // behind the body: rifle, sword, arms
  if (rifle) {
    p.band([R0, R1], "#7a4b2a", 5 * u, 1.5 * u, "round");
    p.band([lerp2(R0, R1, 0.6), R1], "#8d949c", 2.4 * u, 1.2 * u, "round");
  }
  if (o.sword && mode !== "sit") {
    const s0: P2 = [tcx - 0.75 * T.a, torsoBot - 0.2 * HH];
    p.band([s0, [s0[0] - Math.sin(rad(25)) * 0.8 * HH, s0[1] + Math.cos(rad(25)) * 0.8 * HH]], "#c9ccd2", 3 * u, 1.2 * u, "round");
  }
  for (const a of arms) if (!a.front) drawArm(a);
  // torso / dress: shaded fill -> clothing clipped to it -> thick-thin ink ring
  if (dress) {
    const D: Blob = { a: 0.5 * W * 0.98, b: 0.5 * ((sole - 0.35 * HH) - (chin - 0.2 * HH)), nTop: 2.0, nBot: 3.0, egg: 0.35, asym: 0.03 * facing, rot: 0, noise: 0.006, seed: seed + 9 };
    const dp = blobPts(300, sole - 0.35 * HH - D.b, D);
    p.gradFill(dp, o.dress!, mul(o.dress!, SH_CLOTH), light);
    p.inkRing(dp, ow, thick);
    const Sw: Blob = { a: 0.37 * W, b: 0.3 * HH, nTop: 2.2, nBot: 2.4, egg: 0.1, asym: 0, rot: 0, noise: 0.006, seed: seed + 8 };
    const sp = blobPts(300, chin + 0.12 * HH, Sw);
    p.gradFill(sp, o.jacket, mul(o.jacket, SH_CLOTH), light);
    p.inkRing(sp, ow * 0.9, thick);
  } else {
    p.gradFill(tp, o.jacket, mul(o.jacket, SH_CLOTH), light);
    if (!back) p.clip(tp, () => {
      if (o.collar && (o.tails || o.bow)) { // white shirt front + bow tie under the coat
        p.poly([[tcx - 13 * u, chin - 0.05 * HH], [tcx + 13 * u, chin - 0.05 * HH], [tcx + 4 * u, chin + 0.42 * HH], [tcx - 4 * u, chin + 0.42 * HH]], o.collar, 1.6 * u);
        p.poly([[tcx - 10 * u, chin + 0.0 * HH], [tcx, chin + 0.05 * HH], [tcx + 10 * u, chin + 0.0 * HH], [tcx + 10 * u, chin + 0.13 * HH], [tcx, chin + 0.08 * HH], [tcx - 10 * u, chin + 0.13 * HH]], o.bow ?? INK, o.bow ? 1.4 * u : 0);
        if (o.bow) p.dot(tcx, chin + 0.065 * HH, 2.6 * u, shade(o.bow, 0.7));
      } else if (o.collar) { // V-neck sweater over a white collar
        p.poly([[tcx - 15 * u, chin - 0.06 * HH], [tcx, chin + 0.2 * HH], [tcx + 15 * u, chin - 0.06 * HH]], shade(o.jacket, 0.7), 0);
        p.poly([[tcx - 12 * u, chin - 0.06 * HH], [tcx, chin + 0.15 * HH], [tcx + 12 * u, chin - 0.06 * HH]], o.collar, 0);
        for (const sd of [-1, 1]) p.poly([[tcx, chin + 0.05 * HH], [tcx + sd * 13 * u, chin - 0.04 * HH], [tcx + sd * 9 * u, chin + 0.07 * HH]], o.collar, 1.6 * u);
      }
      if (o.belt) {
        for (const s of [-1, 1]) p.band([[tcx - s * 0.75 * T.a, chin - 0.05 * HH], [tcx + s * 0.8 * T.a, torsoBot - 0.1 * HH]], o.belt!, 5.5 * u, 1.8 * u);
        const xc = tcx + 0.025 * T.a, yc = chin - 0.05 * HH + (torsoBot - 0.1 * HH - (chin - 0.05 * HH)) * (0.75 / 1.55);
        p.poly([[xc - 3.5 * u, yc - 3.5 * u], [xc + 3.5 * u, yc - 3.5 * u], [xc + 3.5 * u, yc + 3.5 * u], [xc - 3.5 * u, yc + 3.5 * u]], "#d9dde0", 1.5 * u);
      }
      if (o.sash) p.band([[tcx - 1.3 * T.a, torsoBot - 0.32 * HH], [tcx + 1.3 * T.a, torsoBot - 0.32 * HH]], o.sash, 0.13 * HH, 1.8 * u);
      for (let i = 0; i < (o.buttons || !o.collar ? 4 : 0); i++) {
        const y = chin + 0.12 * HH + i * 0.2 * HH;
        if (o.sash && Math.abs(y - (torsoBot - 0.32 * HH)) < 0.08 * HH) continue;
        p.dot(tcx + 2 * u * facing, y, 2.2 * u + 0.8 * u, INK); p.dot(tcx + 2 * u * facing, y, 2.2 * u, o.buttons ?? shade(o.jacket, 0.7));
      }
    });
    if (o.sash) { const s = facing || 1; p.poly([[tcx + s * 0.55 * T.a, torsoBot - 0.3 * HH], [tcx + s * 0.75 * T.a, torsoBot + 0.05 * HH], [tcx + s * 0.45 * T.a, torsoBot + 0.02 * HH]], o.sash, 1.6 * u); }
    p.inkRing(tp, ow, thick);
  }
  // in front of the body: hands holding props
  if (mode === "feetup") for (const side of [-1, 1]) { // polished boots up on the desk, toes toward the lens
    const bx = tcx + side * 28 * u, by = torsoBot - 0.2 * HH;
    p.ell(bx, by, 22 * u, 14 * u, o.boots, 2.6 * u);
    p.ell(bx - 5 * u, by - 5 * u, 7 * u, 3 * u, "#ffffff", 0);
    p.stroke([[bx - 19 * u, by + 12 * u], [bx + 19 * u, by + 12 * u]], 3 * u, "#6a4a2a");
  }
  if (!back) drawItems();
  for (const a of arms) if (a.front) {
    drawArm(a);
    const [hx, hy] = a.pts[2];
    if (prop === "icecream") {
      p.poly([[hx - 8 * u, hy - 12 * u], [hx + 8 * u, hy - 12 * u], [hx, hy + 7 * u]], "#e0a35a", 1.8 * u);
      p.ell(hx, hy - 19 * u, 11 * u, 10 * u, "#f7c6d9", 2.2 * u);
      p.dot(hx, hy, 5.5 * u);
    } else if (Array.isArray(prop)) {
      const ang = rad(-70 + 105 * clamp(prop[1], 0, 1));
      const Rh = (pts: P2[]) => rotPts(pts, ang, hx, hy);
      p.band(Rh([[hx, hy + 12 * u], [hx, hy - 44 * u]]), "#8a5a34", 5 * u, 1.5 * u, "round");
      p.poly(Rh([[hx - 12 * u, hy - 58 * u], [hx + 20 * u, hy - 58 * u], [hx + 20 * u, hy - 42 * u], [hx - 12 * u, hy - 42 * u]]), "#7d848c", 2.2 * u);
      p.dot(hx, hy, 5.5 * u);
    }
  }
  if (prop === "shako") { // carried by the left hand
    const [hx, hy] = arms[0].pts[2];
    p.poly([[hx - 14 * u, hy + 3 * u], [hx + 14 * u, hy + 3 * u], [hx + 16 * u, hy + 30 * u], [hx - 16 * u, hy + 30 * u]], "#3a3d47", 2.2 * u);
    p.ell(hx, hy + 31 * u, 3.5 * u, 3.5 * u, "#2b7a4b", 1.5 * u);
    p.dot(hx, hy, 5.5 * u);
  }
  // ---- head: rotates with the body, plus its own tilt about the chin ----
  const Ah = A + headTilt, [cpx, cpy] = rotAbout([300, chin], rad(A), [300, hipY]);
  p.rot = Ah ? [rad(Ah), 300, chin, cpx - 300, cpy - chin] : null;
  hatBehind(p, o, H, 300, hc, light, thick, ow, false);
  const hp = blobPts(300, hc, H);
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  if (flood && flood.k > 0) { // colour flood rising from the chin (wavy surface)
    const y0 = hc + H.b * 1.02 - flood.k * 2.06 * H.b, wv: P2[] = [];
    for (let i = 0; i <= 16; i++) wv.push([300 - H.a * 1.3 + (2.6 * H.a * i) / 16, y0 + 5 * u * Math.sin(i * 1.7 + flood.k * 9)]);
    p.clip(hp, () => p.poly([...wv, [300 + H.a * 1.3, hc + H.b * 1.3], [300 - H.a * 1.3, hc + H.b * 1.3]], flood.col, 0));
  }
  if (back && o.hair) p.clip(hp, () => { // back of the head: hair over the top two thirds
    const cut = hc + 0.3 * H.b, hair = hp.filter(([, y]) => y < cut);
    p.shadedFill([...hair, [300 + H.a * 1.2, cut], [300 - H.a * 1.2, cut]], o.hair!, mul(o.hair!, SH_FELT), light, H.a, 0.35);
  });
  p.inkRing(hp, ow, thick);
  if (!back) {
    hatOn(p, o, hp, H, 300, hc, light, seed, facing, false);
    const brim = !!o.hat && o.hat !== "hair" && o.hat !== "bonnet" && o.hat !== "cap" && o.hat !== "tufts" && o.hat !== "slick";
    faceFront(p, 300, hc, W, expr, facing, look, lid, brim, skin, o.moustache, o.build === "stout", raise);
  } else if (o.hat === "tufts") hatOn(p, { ...o }, hp.filter(([, y]) => y < crown + 0.25 * HH), H, 300, hc, light, seed, 0, false);
  else if (o.hat === "conical" || o.hat === "pith" || o.hat === "tophat" || o.hat === "bonnet") hatOn(p, o, hp, H, 300, hc, light, seed, 0, false);
  p.rot = null;
};

export type SideOpts = {
  phase?: number; expr?: Expr; mode?: "march" | "stand" | "swing" | "push"; blink?: boolean | number; stomp?: number; pose?: number;
  /** step length as a multiple of 0.8 m (370 units): matches 1.6 m/s at 2 steps/s; scale by the view's foreshortening */
  stride?: number; light?: number; seed?: number;
  /** golf: carry the trophy cup in front of the chest */
  carry?: "cup";
  /** push mode: where the hands land at pose 1, in final canvas units (e.g. the swing kid's back) */
  hand?: [number, number];
};

/** two-bone leg, knee bending forward (+x) */
const ik = (hip: P2, ank: P2, l1: number, l2: number): P2 => {
  const dx = ank[0] - hip[0], dy = ank[1] - hip[1], d = clamp(Math.hypot(dx, dy), 1, l1 + l2 - 0.01);
  const A = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), k = Math.atan2(dy, dx) - A;
  return [hip[0] + l1 * Math.cos(k), hip[1] + l1 * Math.sin(k)];
};

/** hip height of the seated kid in `swing` mode (design units); swingKid seats the torso bottom on the plank */
const SWING_HIP = 733;

/** side view facing screen-right; march footfalls land at phase 0 (near foot) and 0.5 (far foot), like the front view.
 *  The stance foot is planted: it slides back at exactly the walking speed while the hip rises and falls over it. */
export const bodySide = (p: Pen, o: Outfit, opts: SideOpts) => {
  const { phase = 0, expr = "neutral", mode = "march", blink = false, stomp = 1, pose = 0, stride = 1, light = DEF_LIGHT, seed = 1 } = opts;
  const Bd = BUILD[o.build ?? "adult"], skin = o.skin ?? SKIN, two = Math.PI * 2, lid = lidOf(blink);
  const H: Blob = { ...headBlob(seed, Bd.a, 1), asym: 0.12, rot: rad(3 + 3 * (rnd(seed, 7) - 0.5)) };
  const W = 2 * H.a, HH = 2 * H.b, u = W / 100, sole = 975, ankY = sole - 4 * u;
  const thick = thickAngle(light), ow = 5 * u;
  const legLen = (Bd.legs + 0.12) * HH - 4 * u, l1 = legLen / 2, l2 = legLen / 2;
  const nearCol = mix(o.pants, INK, 0.55), farCol = mix(o.pants, INK, 0.75), footCol = o.boots;
  type LegS = { ank: P2; pitch: number; near: boolean };
  const legs: LegS[] = [];
  let hipY = ankY - legLen * 0.995, lean = 0, nearFwd = 0;
  if (mode === "march") {
    const S = 370 * stride, liftH = Math.max(22, 40 + 70 * (stomp - 1));
    const st = (ph: number) => {
      const c = (((phase + ph) % 1) + 1) % 1;
      if (c < 0.5) { const s = c / 0.5; return { x: S / 2 - S * s, h: 0, stance: true, s }; }
      const s = (c - 0.5) / 0.5; // swing: cycloid in world space, so the foot leaves and lands at zero ground speed
      return { x: -S / 2 + S * s - (S / Math.PI) * Math.sin(2 * Math.PI * s), h: liftH * Math.sin(Math.PI * s), stance: false, s };
    };
    const nL = st(0), fL = st(0.5), stance = nL.stance ? nL : fL;
    const Leff = legLen * (1 - 0.035 * Math.sin(Math.PI * stance.s));
    hipY = ankY - Math.sqrt(Math.max(1, Leff * Leff - stance.x * stance.x));
    for (const [L, near] of [[fL, false], [nL, true]] as const)
      legs.push({ ank: [300 + L.x, ankY - L.h], pitch: L.stance ? 0 : rad(35 * Math.sin(Math.PI * L.s) * (1 - 1.6 * L.s)), near });
    lean = 4 + 3 * Math.cos(2 * two * phase); // 7 deg at contact, 1 deg at passing
    nearFwd = nL.x / (S / 2);
  } else if (mode === "push") {
    hipY = ankY - 0.87 * legLen;
    legs.push({ ank: [300 - 0.5 * legLen, ankY], pitch: rad(-8), near: false }, { ank: [300 + 0.32 * legLen, ankY], pitch: 0, near: true });
    lean = 14 * pose;
  } else if (mode === "swing") {
    hipY = SWING_HIP;
    const a = rad(60 * pose);
    for (const [dx, near] of [[-6, false], [0, true]] as const) {
      const knee: P2 = [300 + l1 * 0.98 + dx * u, hipY + 6 * u];
      legs.push({ ank: [knee[0] + l2 * Math.sin(a), knee[1] + l2 * Math.cos(a)], pitch: -a * 0.5, near });
    }
  } else {
    legs.push({ ank: [300 - 4 * u, ankY], pitch: 0, near: false }, { ank: [300 + 4 * u, ankY], pitch: 0, near: true });
  }
  const torsoBot = hipY + 0.12 * HH, chin = torsoBot - Bd.torso * HH, hc = chin - H.b, crown = hc - H.b, hip: P2 = [300, hipY];
  p.rot = null;
  for (const L of legs) {
    const knee = mode === "swing" ? ([300 + l1 * 0.98 + (L.near ? 0 : -6 * u), hipY + 6 * u] as P2) : ik(hip, L.ank, l1, l2);
    const hp0: P2 = [300 + (L.near ? 0 : -5 * u), hipY];
    p.stroke([hp0, knee, L.ank], 5.8 * u, L.near ? nearCol : farCol);
    const c = Math.cos(L.pitch), s = Math.sin(L.pitch);
    footStroke(p, [L.ank[0] - 3 * u * c, L.ank[1] - 3 * u * s], [L.ank[0] + 13 * u * c, L.ank[1] + 13 * u * s + 0.5 * u],
      7.5 * u, L.near ? footCol : footCol === INK ? INK : shade(footCol, 0.82));
  }
  // ---- upper body leans about the hip ----
  p.rot = lean ? [rad(lean), 300, hipY] : null;
  const T: Blob = { a: (o.build === "stout" ? 0.36 : 0.31) * W, b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.5, egg: 0.1, asym: 0.06,
    rot: 0, noise: 0.006, seed: seed + 7 };
  const tcx = 300 + 2 * u, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const armCol = mix(o.jacket, INK, 0.5), farArm = mix(o.jacket, INK, 0.68);
  const S: P2 = [tcx + 0.05 * T.a, chin + 0.14 * HH], aLen = 0.95 * HH;
  const swingArm = (ang: number): [P2, P2, P2] => {
    const e: P2 = [S[0] + Math.sin(ang) * aLen * 0.5, S[1] + Math.cos(ang) * aLen * 0.5], a2 = ang + rad(16) * Math.sign(ang || 1);
    return [S, e, [e[0] + Math.sin(a2) * aLen * 0.5, e[1] + Math.cos(a2) * aLen * 0.5]];
  };
  const rifle = !!o.rifle && (mode === "march" || mode === "stand");
  const B0: P2 = [tcx + 0.72 * T.a, chin + 0.58 * HH], B1: P2 = [tcx - 0.95 * T.a - 22 * u, crown - 0.4 * HH];
  let near: [P2, P2, P2], far: [P2, P2, P2] | null;
  if (mode === "swing") { near = [S, [S[0] + 12 * u, S[1] - 0.16 * HH], [300 + 6 * u, chin - 0.3 * HH]]; far = [S, [S[0] + 8 * u, S[1] - 0.18 * HH], [300 + 2 * u, chin - 0.36 * HH]]; }
  else if (mode === "push") {
    const reach = 0.55 * HH + 0.45 * HH * pose;
    let hN: P2 = [S[0] + reach, S[1] + 0.06 * HH];
    if (opts.hand) {
      // target is in final canvas units; the arm is drawn inside the lean rotation, so undo it
      const th = -rad(lean), dx = opts.hand[0] - 300, dy = opts.hand[1] - hipY;
      const tg: P2 = [300 + dx * Math.cos(th) - dy * Math.sin(th), hipY + dx * Math.sin(th) + dy * Math.cos(th)];
      hN = [hN[0] + (tg[0] - hN[0]) * pose, hN[1] + (tg[1] - hN[1]) * pose];
    }
    near = [S, [(S[0] + hN[0]) / 2, (S[1] + hN[1]) / 2 + 0.06 * HH], hN];
    far = [S, [(S[0] + hN[0]) / 2 - 4 * u, (S[1] + hN[1]) / 2 - 0.02 * HH], [hN[0] - 6 * u, hN[1] - 0.08 * HH]];
  } else if (rifle) { near = [S, [S[0] - 4 * u, S[1] + 0.42 * HH], B0]; far = mode === "march" ? swingArm(rad(30) * nearFwd) : swingArm(0); }
  else { near = swingArm(rad(-30) * nearFwd); far = mode === "march" ? swingArm(rad(30) * nearFwd) : null; }
  if (opts.carry) { near = [S, [S[0] + 0.22 * HH, S[1] + 0.42 * HH], [S[0] + 0.42 * HH, S[1] + 0.2 * HH]]; far = [S, [S[0] + 0.2 * HH, S[1] + 0.4 * HH], [S[0] + 0.38 * HH, S[1] + 0.14 * HH]]; }
  if (far) { p.stroke(curve(far[0], far[1], far[2]), 5.2 * u, farArm); p.dot(far[2][0], far[2][1], 5.5 * u); }
  p.gradFill(tp, o.jacket, mul(o.jacket, SH_CLOTH), light);
  p.clip(tp, () => {
    if (o.belt) p.band([[tcx - 0.65 * T.a, chin - 0.05 * HH], [tcx + 0.75 * T.a, torsoBot - 0.1 * HH]], o.belt!, 5.5 * u, 1.8 * u);
    if (o.sash) p.band([[tcx - 1.3 * T.a, torsoBot - 0.32 * HH], [tcx + 1.3 * T.a, torsoBot - 0.32 * HH]], o.sash, 0.13 * HH, 1.8 * u);
    if (!o.dress) for (let i = 0; i < 3; i++) { const y = chin + 0.16 * HH + i * 0.24 * HH; p.dot(tcx + 0.8 * T.a, y, 3 * u, INK); p.dot(tcx + 0.8 * T.a, y, 2.2 * u, o.buttons ?? shade(o.jacket, 0.7)); }
  });
  p.inkRing(tp, ow, thick);
  if (rifle) {
    p.band([B0, B1], "#7a4b2a", 5 * u, 1.5 * u, "round");
    p.band([lerp2(B0, B1, 0.6), B1], "#8d949c", 2.4 * u, 1.2 * u, "round");
  }
  if (opts.carry === "cup") drawItem(p, { k: "cup", at: [0, 0], s: 0.9 }, [near[2][0] + 0.02 * HH, near[2][1] - 0.02 * HH], u, HH, light);
  p.stroke(curve(near[0], near[1], near[2]), 5.2 * u, armCol); p.dot(near[2][0], near[2][1], (o.gloves ? 7 : 5.5) * u);
  if (o.gloves) p.dot(near[2][0], near[2][1], 5.2 * u, o.gloves);
  // ---- head ----
  const hx = 300 + 4 * u;
  hatBehind(p, o, H, hx, hc, light, thick, ow, true);
  const hp = blobPts(hx, hc, H);
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  p.inkRing(hp, ow, thick);
  hatOn(p, o, hp, H, hx, hc, light, seed, 1, true);
  const brim = !!o.hat && o.hat !== "hair" && o.hat !== "bonnet" && o.hat !== "cap" && o.hat !== "tufts" && o.hat !== "slick";
  faceSide(p, hx, hc, W, expr, lid, brim, skin, o.moustache, o.build === "stout");
  p.rot = null;
};

/** rope + seat + seated kid on a 700 x 2300 canvas; the pivot is design (350, 20); kid drawn at 0.92 scale */
export const swingKid = (p: Pen, o: Outfit, kick: number, expr: Expr, light = DEF_LIGHT, blink: number = 0) => {
  const rope = 1830, k = 1.1, HH = 2 * headBlob(5, BUILD[o.build ?? "adult"].a, 1).b;
  // two ropes from the pivot to the ends of a wide plank, the kid framed between them: a single rope behind the kid
  // ended at the cap and read as a hanging. Far rope behind the kid, near rope drawn over (clear of the face).
  const seat = rope + 18, x0 = 150, x1 = 550;
  p.line([[350, 20], [x0 + 16, seat + 4]], "#a07a4c", 10);
  p.poly(rrect(x0, seat, x1, seat + 36, 10), "#b5653f", 9);
  const g = p.g;
  g.save();
  g.translate(350 - 300 * k, rope + 18 - (SWING_HIP + 0.12 * HH) * k);
  g.scale(k, k);
  bodySide(new Pen(g), o, { expr, mode: "swing", pose: kick, light, seed: 5, blink });
  g.restore();
  p.line([[350, 20], [x1 - 16, seat + 4]], "#a07a4c", 10);
};

// ---------------- golf items ----------------
const SILVER = "#dfe4ec", SILVER_SH = "#97a1b2";
const PINK = "#eba3a8", BRASS = "#d9a640", PAPER = "#f4efe0", COPPER = "#c8743a";
/** canvas text through the pen's rotation (fillText ignores Pen.P) */
export const ptext = (p: Pen, str: string, x: number, y: number, size: number, fill = INK, font = "'Comic Sans MS', 'Segoe Print', cursive", align: CanvasTextAlign = "center", rot = 0) => {
  const g = p.g, [px, py] = p.P(x, y);
  g.save(); g.translate(px, py); g.rotate(rot + (p.rot ? p.rot[0] : 0));
  g.font = `bold ${size}px ${font}`; g.textAlign = align; g.textBaseline = "middle"; g.fillStyle = fill; g.fillText(str, 0, 0);
  g.restore();
};
/** rat tail as a tapered pink band along pts */
export const tailBand = (p: Pen, pts: P2[], w: number, rim: number) => {
  p.band(pts, PINK, w, rim, "round");
  p.stroke(pts.slice(Math.floor(pts.length * 0.5)), w * 0.55, "#f3b7ba");
};
const rotP = (c: P2, ang: number, v: P2): P2 => [c[0] + v[0] * Math.cos(ang) - v[1] * Math.sin(ang), c[1] + v[0] * Math.sin(ang) + v[1] * Math.cos(ang)];
/** the held bounty props; returns false for the golf items handled by drawItem itself */
const drawProp = (p: Pen, it: Item, q: P2, u: number, HH: number, light: number): boolean => {
  const [x, y] = q;
  switch (it.k) {
    case "bucket": {
      const k = it.s ?? 1, w = 0.34 * HH * k, h = 0.34 * HH * k, cy = y + 0.34 * HH * k;
      p.stroke(curve([x - w * 0.55, cy - h * 0.1], [x, cy - h * 1.1], [x + w * 0.55, cy - h * 0.1], 10), 2.2 * u, INK);
      p.poly([[x - w * 0.6, cy - h * 0.5], [x + w * 0.6, cy - h * 0.5], [x + w * 0.44, cy + h * 0.5], [x - w * 0.44, cy + h * 0.5]], "#8a8f98", 2.6 * u);
      p.stroke([[x - w * 0.55, cy - h * 0.15], [x + w * 0.52, cy - h * 0.15]], 2 * u, "#5e636c");
      p.ell(x, cy - h * 0.5, w * 0.6, h * 0.12, it.empty ? "#3a3a44" : "#7ab4d4", 2 * u);
      p.dot(x, y, 5.5 * u);
      return true;
    }
    case "tin": {
      const r = 0.08 * HH;
      p.poly([[x - r, y - r * 0.9], [x + r, y - r * 0.9], [x + r * 0.7, y + r * 0.8], [x - r * 0.7, y + r * 0.8]], "#b8bcc4", 2.2 * u);
      p.ell(x, y - r * 0.9, r, r * 0.2, "#7ab4d4", 1.6 * u);
      p.dot(x - 0.05 * HH, y + 0.04 * HH, 5.5 * u);
      return true;
    }
    case "mug": {
      const k = it.s ?? 1, w = 0.17 * HH * k, h = 0.22 * HH * k;
      p.arc(x + w * 0.62, y, w * 0.34, h * 0.28, -90, 90, 3 * u, INK);
      p.poly([[x - w * 0.5, y - h * 0.5], [x + w * 0.5, y - h * 0.5], [x + w * 0.45, y + h * 0.5], [x - w * 0.45, y + h * 0.5]], "#e8b43a", 2.4 * u);
      p.stroke([[x - w * 0.18, y - h * 0.3], [x - w * 0.14, y + h * 0.3]], 2.4 * u, "#fff3b8");
      p.ell(x - w * 0.25, y - h * 0.55, w * 0.3, h * 0.2, "#ffffff", 2 * u);
      p.ell(x + w * 0.2, y - h * 0.6, w * 0.3, h * 0.22, "#ffffff", 2 * u);
      p.ell(x, y - h * 0.5, w * 0.5, h * 0.14, "#ffffff", 2 * u);
      p.dot(x - w * 0.6, y + h * 0.1, 5.5 * u);
      return true;
    }
    case "handle": {
      const a = it.ang ?? -1.1, c = Math.cos(a), s = Math.sin(a), len = 1.5 * HH;
      p.band([[x - c * 0.18 * HH, y - s * 0.18 * HH], [x + c * len, y + s * len]], "#2e3238", 9 * u, 2.2 * u, "round");
      p.ell(x + c * len, y + s * len, 0.1 * HH, 0.1 * HH, "#2e3238", 2.4 * u);
      p.dot(x, y, 5.5 * u);
      return true;
    }
    case "glass": {
      const k = it.s ?? 1, w = 0.14 * HH * k, h = 0.26 * HH * k;
      p.poly([[x - w * 0.5, y - h * 0.5], [x + w * 0.5, y - h * 0.5], [x + w * 0.4, y + h * 0.5], [x - w * 0.4, y + h * 0.5]], "#dff2f8", 2.2 * u);
      p.poly([[x - w * 0.48, y - h * 0.1], [x + w * 0.48, y - h * 0.1], [x + w * 0.4, y + h * 0.5], [x - w * 0.4, y + h * 0.5]], "#8ec8a0", 0);
      p.ell(x, y - h * 0.5, w * 0.5, h * 0.1, "#ffffff", 2 * u);
      p.stroke([[x - w * 0.3, y - h * 0.4], [x - w * 0.22, y + h * 0.3]], 2 * u, "#ffffff");
      p.dot(x, y + h * 0.1, 5.5 * u);
      return true;
    }
    case "tail": {
      const L = (it.len ?? 1.0) * HH, sw = it.sway ?? 0;
      const pts = curve([x, y - 2 * u], [x + (sw * 0.12 + 0.05) * L, y + 0.5 * L], [x - 0.04 * L + sw * 0.1 * L, y + L], 12);
      const e = pts[pts.length - 1];
      pts.push([e[0] - 0.05 * L, e[1] - 0.02 * L], [e[0] - 0.07 * L, e[1] - 0.07 * L]);
      tailBand(p, pts, 3.4 * u, 1.5 * u);
      p.dot(x, y, 5.5 * u);
      return true;
    }
    case "lantern": {
      const k = it.s ?? 1, w = 0.26 * HH * k, h = 0.32 * HH * k, cy = y + 0.2 * HH * k;
      p.stroke([[x, y], [x, cy - h / 2 - 3 * u]], 1.8 * u);
      p.poly([[x - w * 0.28, cy - h / 2 - 3 * u], [x + w * 0.28, cy - h / 2 - 3 * u], [x + w * 0.4, cy - h / 2 + 1 * u], [x - w * 0.4, cy - h / 2 + 1 * u]], "#3a2a22", 1.8 * u);
      p.ell(x, cy, w / 2, h / 2, "#f6a640", 2.4 * u);
      p.ell(x, cy, w / 2 * 0.55, h / 2 * 0.62, "#fff0a8", 0);
      p.poly([[x - w * 0.3, cy + h / 2 - 1 * u], [x + w * 0.3, cy + h / 2 - 1 * u], [x + w * 0.22, cy + h / 2 + 5 * u], [x - w * 0.22, cy + h / 2 + 5 * u]], "#3a2a22", 1.8 * u);
      p.dot(x, y, 5.5 * u);
      return true;
    }
    case "stick": {
      const len = (it.len ?? 1.5) * HH, c = Math.cos(it.ang), s = Math.sin(it.ang);
      p.band([[x - c * 0.2 * HH, y - s * 0.2 * HH], [x + c * len, y + s * len]], "#8a5a34", 4.6 * u, 1.5 * u, "round");
      p.stroke([[x + c * len * 0.3, y + s * len * 0.3], [x + c * len * 0.8, y + s * len * 0.8]], 1.2 * u, "#b88454");
      p.dot(x, y, 5.5 * u);
      return true;
    }
    case "coin": {
      const r = 0.1 * HH * (it.s ?? 1);
      p.ell(x, y, r, r, COPPER, 2.4 * u);
      p.ell(x, y, r * 0.66, r * 0.66, null, 1.3 * u);
      p.stroke([[x - r * 0.28, y - r * 0.1], [x, y - r * 0.38], [x + r * 0.28, y - r * 0.1]], 1.5 * u, "#8a4a22");
      p.stroke([[x - r * 0.4, y - r * 0.5], [x - r * 0.1, y - r * 0.8]], 1.6 * u, "#f0b878");
      return true;
    }
    case "deadrat": { // hanging limp by the tail from the fist
      const k = it.s ?? 1, tl = 0.34 * HH * k, bx = x - 0.02 * HH, by = y + tl + 0.14 * HH * k;
      tailBand(p, curve([x, y], [x + 0.04 * HH, y + tl * 0.5], [bx, by - 0.14 * HH * k], 8), 3.2 * u, 1.4 * u);
      p.ell(bx, by, 0.15 * HH * k, 0.2 * HH * k, "#8d7f77", 2.6 * u);
      p.ell(bx, by + 0.03 * HH * k, 0.08 * HH * k, 0.13 * HH * k, "#c4b3a6", 0);
      p.ell(bx - 0.12 * HH * k, by + 0.02 * HH * k, 0.05 * HH * k, 0.05 * HH * k, PINK, 1.8 * u);
      p.ell(bx + 0.12 * HH * k, by + 0.02 * HH * k, 0.05 * HH * k, 0.05 * HH * k, PINK, 1.8 * u);
      for (const sd of [-1, 1]) { const ex = bx + sd * 0.06 * HH * k, ey = by + 0.1 * HH * k, e = 0.03 * HH * k; p.stroke([[ex - e, ey - e], [ex + e, ey + e]], 1.8 * u); p.stroke([[ex + e, ey - e], [ex - e, ey + e]], 1.8 * u); }
      p.dot(bx, by + 0.2 * HH * k, 0.025 * HH * k, "#f08a9a");
      p.dot(x, y, 5.5 * u);
      return true;
    }
    case "clipboard": {
      const k = it.s ?? 1, a = it.ang ?? 0, c: P2 = [x + 0.17 * HH * k, y], w = 0.42 * HH * k, h = 0.58 * HH * k;
      const R = (px: number, py: number) => rotP(c, a, [px, py]);
      p.poly([R(-w / 2, -h / 2), R(w / 2, -h / 2), R(w / 2, h / 2), R(-w / 2, h / 2)], "#8a6a44", 2.4 * u);
      p.poly([R(-w * 0.4, -h * 0.4), R(w * 0.4, -h * 0.4), R(w * 0.4, h * 0.45), R(-w * 0.4, h * 0.45)], PAPER, 1.2 * u);
      for (let i = 0; i < 5; i++) p.stroke([R(-w * 0.3, -h * 0.28 + i * h * 0.15), R(w * 0.3 - (i % 2) * w * 0.12, -h * 0.28 + i * h * 0.15)], 1.3 * u, "#6a5a4a");
      p.poly([R(-w * 0.16, -h * 0.58), R(w * 0.16, -h * 0.58), R(w * 0.16, -h * 0.42), R(-w * 0.16, -h * 0.42)], "#9aa0a8", 1.6 * u);
      p.dot(x, y, 5.5 * u);
      return true;
    }
    case "spyglass": { // three brass tubes that slide out of each other (ext 0 closed .. 1 fully extended)
      const c = Math.cos(it.ang), s = Math.sin(it.ang), e = clamp(it.ext, 0, 1), nx = -s, ny = c, off = (0.17 + 0.33 * e) * HH, wds = [8, 6.6, 5.4], len = 0.58 * HH;
      let tip: P2 = [x, y];
      for (let i = 0; i < 3; i++) {
        const a0 = -0.12 * HH + i * off, a1 = a0 + len, w = wds[i] * u;
        const A: P2 = [x + c * a0, y + s * a0], B: P2 = [x + c * a1, y + s * a1];
        p.poly([[A[0] + nx * w / 2, A[1] + ny * w / 2], [B[0] + nx * w / 2, B[1] + ny * w / 2], [B[0] - nx * w / 2, B[1] - ny * w / 2], [A[0] - nx * w / 2, A[1] - ny * w / 2]], i === 1 ? "#c9923a" : BRASS, 2 * u);
        p.stroke([[A[0] + nx * w * 0.2 + c * 4 * u, A[1] + ny * w * 0.2 + s * 4 * u], [B[0] + nx * w * 0.2 - c * 4 * u, B[1] + ny * w * 0.2 - s * 4 * u]], 1.2 * u, "#f6dc8a");
        tip = B;
      }
      const w = wds[2] * u;
      p.poly([[tip[0] + nx * w * 0.62, tip[1] + ny * w * 0.62], [tip[0] + c * 5 * u + nx * w * 0.62, tip[1] + s * 5 * u + ny * w * 0.62], [tip[0] + c * 5 * u - nx * w * 0.62, tip[1] + s * 5 * u - ny * w * 0.62], [tip[0] - nx * w * 0.62, tip[1] - ny * w * 0.62]], "#7a5a2a", 1.8 * u);
      p.dot(x, y, 5.5 * u);
      return true;
    }
    case "ledger": {
      const a = it.ang ?? 0, w = 0.7 * HH, h = 0.5 * HH, c = [x + 0.22 * HH, y - 0.06 * HH] as P2;
      const R = (px: number, py: number) => rotP(c, a, [px, py]);
      p.poly([R(-w / 2 - 3 * u, -h / 2 - 3 * u), R(w / 2 + 3 * u, -h / 2 - 3 * u), R(w / 2 + 3 * u, h / 2 + 3 * u), R(-w / 2 - 3 * u, h / 2 + 3 * u)], "#6e3a2a", 2.4 * u);
      p.poly([R(-w / 2, -h / 2), R(0, -h / 2 + 2 * u), R(0, h / 2), R(-w / 2, h / 2 - 2 * u)], PAPER, 1.2 * u);
      p.poly([R(0, -h / 2 + 2 * u), R(w / 2, -h / 2), R(w / 2, h / 2 - 2 * u), R(0, h / 2)], "#efe8d4", 1.2 * u);
      const n = it.n ?? 3;
      for (let i = 0; i < 6; i++) for (const sd of [-1, 1]) {
        const yy = -h * 0.36 + i * h * 0.14, on = i < n;
        p.stroke([R(sd * w * 0.04 + (sd < 0 ? -w * 0.4 : 0), yy), R(sd * w * 0.04 + (sd < 0 ? -w * 0.08 : w * 0.4), yy)], 1.4 * u, on ? "#4a3a30" : "#cbbfae");
      }
      p.dot(x, y, 5.5 * u);
      return true;
    }
    case "teacup": {
      const r = 0.1 * HH;
      p.ell(x, y + r * 0.9, r * 1.5, r * 0.32, "#f6f2e8", 2 * u);
      p.poly([[x - r, y - r * 0.5], [x + r, y - r * 0.5], [x + r * 0.7, y + r * 0.8], [x - r * 0.7, y + r * 0.8]], "#f6f2e8", 2.2 * u);
      p.ell(x, y - r * 0.5, r, r * 0.22, "#9a5a2c", 1.8 * u);
      p.arc(x + r * 1.05, y + r * 0.05, r * 0.4, r * 0.4, -90, 90, 2.4 * u);
      p.dot(x - 0.08 * HH, y + 0.04 * HH, 5.5 * u);
      return true;
    }
    case "watch": {
      const r = 0.15 * HH;
      p.stroke(curve([x, y - 0.1 * HH], [x + 0.14 * HH, y + 0.0 * HH], [x + 0.06 * HH, y + 0.2 * HH], 8), 1.6 * u, "#7a5a2a");
      p.ell(x + 0.04 * HH, y + 0.1 * HH, r, r, "#f6f0dc", 2.6 * u);
      p.ell(x + 0.04 * HH, y + 0.1 * HH, r * 1.15, r * 1.15, null, 3 * u, 0, 360);
      p.stroke([[x + 0.04 * HH, y + 0.1 * HH], [x + 0.04 * HH, y + 0.1 * HH - r * 0.7]], 1.8 * u);
      p.stroke([[x + 0.04 * HH, y + 0.1 * HH], [x + 0.04 * HH + r * 0.5, y + 0.1 * HH + r * 0.15]], 2.2 * u);
      p.dot(x, y, 5.5 * u);
      return true;
    }
    case "sack": {
      const k = it.s ?? 1, w = 0.34 * HH * k, h = 0.44 * HH * k;
      p.poly(blobPts(x, y + h * 0.78, { a: w, b: h * 0.62, nTop: 2.2, nBot: 2.4, egg: 0.25, asym: 0.04, rot: 0, noise: 0.02, seed: 4 }, 28), "#b59a62", 2.6 * u);
      p.stroke([[x - w * 0.5, y + h * 0.28], [x, y + h * 0.18], [x + w * 0.5, y + h * 0.28]], 2.4 * u, "#7a5a32");
      p.dot(x, y, 5.5 * u);
      return true;
    }
    case "scoop": {
      const c = Math.cos(it.ang), s = Math.sin(it.ang), len = 1.15 * HH, tip: P2 = [x + c * len, y + s * len];
      p.band([[x - c * 0.1 * HH, y - s * 0.1 * HH], tip], "#8a5a34", 3.8 * u, 1.4 * u, "round");
      p.ell(tip[0] + c * 0.06 * HH, tip[1] + s * 0.06 * HH, 0.13 * HH, 0.11 * HH, "#9aa0a8", 2.2 * u);
      p.dot(x, y, 5.5 * u);
      return true;
    }
    case "paper": {
      const a = it.ang ?? 0, c: P2 = [x + 0.12 * HH, y - 0.08 * HH], w = 0.34 * HH, h = 0.44 * HH;
      const R = (px: number, py: number) => rotP(c, a, [px, py]);
      p.poly([R(-w / 2, -h / 2), R(w / 2, -h / 2), R(w / 2, h / 2), R(-w / 2, h / 2)], PAPER, 1.8 * u);
      for (let i = 0; i < 4; i++) p.stroke([R(-w * 0.34, -h * 0.3 + i * h * 0.19), R(w * 0.34 - (i % 2) * w * 0.14, -h * 0.3 + i * h * 0.19)], 1.3 * u, "#6a5a4a");
      p.dot(x, y, 5.5 * u);
      return true;
    }
  }
  void light;
  return false;
};

/** a held item at canvas point q (grip / centre); u = 1 % head width, HH = head height */
export const drawItem = (p: Pen, it: Item, q: P2, u: number, HH: number, light = DEF_LIGHT) => {
  const [x, y] = q;
  if (drawProp(p, it, q, u, HH, light)) return;
  if (it.k === "club" || it.k === "putter" || it.k === "hammer") {
    const len = (it.len ?? (it.k === "club" ? 2.05 : it.k === "putter" ? 1.6 : 0.62)) * HH, c = Math.cos(it.ang), s = Math.sin(it.ang);
    const tip: P2 = [x + c * len, y + s * len], grip: P2 = [x - c * 6 * u, y - s * 6 * u];
    if (it.k === "hammer") {
      p.band([grip, tip], "#8a5a34", 5 * u, 1.5 * u, "round");
      const nx = -s, ny = c;
      p.poly([[tip[0] + nx * 14 * u - c * 7 * u, tip[1] + ny * 14 * u - s * 7 * u], [tip[0] + nx * 14 * u + c * 6 * u, tip[1] + ny * 14 * u + s * 6 * u],
        [tip[0] - nx * 18 * u + c * 6 * u, tip[1] - ny * 18 * u + s * 6 * u], [tip[0] - nx * 18 * u - c * 7 * u, tip[1] - ny * 18 * u - s * 7 * u]], "#7d848c", 2.2 * u);
      return;
    }
    p.band([grip, tip], it.k === "club" ? "#c08a50" : "#a9b0ba", 3 * u, 1.3 * u, "round");
    p.band([grip, [x + c * 0.3 * HH, y + s * 0.3 * HH]], "#3a2a22", 4.4 * u, 1.3 * u, "round"); // leather grip
    const side = c >= 0 ? 1 : -1;
    if (it.k === "club") { // persimmon wood head, toe pointing outward
      p.ell(tip[0] + side * 8 * u, tip[1] + 2 * u, 14 * u, 7.5 * u, "#6b3f22", 2.4 * u, 0, 360, (it.ang * 180) / Math.PI - 90);
      p.ell(tip[0] + side * 6 * u, tip[1], 4 * u, 2 * u, "#9a6a42", 0, 0, 360, (it.ang * 180) / Math.PI - 90);
    } else p.poly([[tip[0] - 4 * u, tip[1] - 3 * u], [tip[0] + side * 18 * u, tip[1] - 3 * u], [tip[0] + side * 18 * u, tip[1] + 5 * u], [tip[0] - 4 * u, tip[1] + 5 * u]], "#9aa2ad", 2.2 * u);
  } else if (it.k === "ball") {
    const r = (it.r ?? 1) * 10 * u;
    p.shadedFill(ellPtsX(x, y, r, r), "#ffffff", "#c9ced8", light, r, 0.4);
    for (let i = 0; i < it.dents; i++) { // dents spiral out over the visible face
      const a = i * 2.4, rr = r * 0.78 * Math.sqrt((i + 0.5) / Math.max(12, it.dents));
      p.ell(x + Math.cos(a) * rr, y + Math.sin(a) * rr, 1.6 * u, 1.4 * u, "#8f96a3", 0);
    }
    p.ell(x, y, r, r, null, 2.2 * u);
  } else if (it.k === "cup") {
    const k = (it.s ?? 1) * 0.55 * HH; // height of the cup
    const bowl: P2[] = [[x - 0.32 * k, y - 0.62 * k], [x + 0.32 * k, y - 0.62 * k], [x + 0.26 * k, y - 0.3 * k], [x + 0.08 * k, y - 0.12 * k], [x - 0.08 * k, y - 0.12 * k], [x - 0.26 * k, y - 0.3 * k]];
    for (const sd of [-1, 1]) p.arc(x + sd * 0.33 * k, y - 0.44 * k, 0.13 * k, 0.12 * k, sd > 0 ? -90 : 90, sd > 0 ? 90 : 270, 3.2 * u, SILVER);
    p.poly([[x - 0.05 * k, y - 0.14 * k], [x + 0.05 * k, y - 0.14 * k], [x + 0.06 * k, y + 0.12 * k], [x - 0.06 * k, y + 0.12 * k]], SILVER_SH, 2 * u);
    p.poly([[x - 0.2 * k, y + 0.12 * k], [x + 0.2 * k, y + 0.12 * k], [x + 0.22 * k, y + 0.2 * k], [x - 0.22 * k, y + 0.2 * k]], SILVER_SH, 2 * u);
    p.gradFill(bowl, SILVER, SILVER_SH, light, 0.3);
    p.stroke([[x - 0.18 * k, y - 0.56 * k], [x - 0.12 * k, y - 0.24 * k]], 2.6 * u, "#ffffff");
    p.poly(bowl, null, 2.4 * u);
  } else if (it.k === "cloth") {
    const r = 12 * u, a = it.rot ?? 0;
    p.poly(Array.from({ length: 9 }, (_, i) => { const t = (i / 9) * Math.PI * 2 + a; const rr = r * (0.75 + 0.3 * Math.sin(i * 2.3)); return [x + Math.cos(t) * rr, y + Math.sin(t) * rr * 0.8] as P2; }), "#f4f1ea", 2 * u);
  }
};
const ellPtsX = (cx: number, cy: number, rx: number, ry: number) => ellPts(cx, cy, rx, ry);

/** golf swing as arm targets + club, front view facing the lens (right-handed: backswing to screen left).
 *  k: 0 address .. 0.38 top .. 0.5 impact .. 1 finish. Hands ride a circle round the upper chest. */
export const swingPose = (k: number, putter = false, len = 1.6): { arms: { l: ArmPose; r: ArmPose }; items: Item[]; tilt: number; headTilt: number } => {
  const ph = putter
    ? rad(28) * Math.sin(Math.PI * clamp(k / 0.5, 0, 1)) * (k < 0.5 ? 1 : 0) - rad(22) * clamp((k - 0.5) / 0.2, 0, 1)
    : k < 0.38 ? rad(158) * (k / 0.38) ** 1.2 : k < 0.5 ? rad(158) * (1 - (k - 0.38) / 0.12) ** 1.6 : -rad(170) * Math.min(1, (k - 0.5) / 0.4) ** 0.8;
  const R = putter ? 0.78 : 0.82, cx = 0, cy = putter ? 0.12 : 0.05;
  const h: P2 = [cx - Math.sin(ph) * R, cy + Math.cos(ph) * R];
  const ang = Math.atan2(h[1] - cy, h[0] - cx) + (putter ? 0 : -0.08 * Math.sin(ph));
  const grip: P2 = h;
  return {
    arms: { l: { at: [h[0] - 0.035, h[1] - 0.02], bend: 0.35 }, r: { at: [h[0] + 0.035, h[1] + 0.02], bend: 0.35 } },
    items: [{ k: putter ? "putter" : "club", at: grip, ang, len: putter ? len * 0.92 : len }],
    tilt: putter ? 0 : -6 * Math.sin(ph * 0.5), headTilt: putter ? 4 : 3 * Math.sin(ph * 0.5),
  };
};

// ---------------- effects ----------------
export const fxNote = (p: Pen, kind: number, col = "#1f2a44") => {
  p.ell(70, 200, 46, 34, col, 8, 0, 360, -20);
  p.stroke([[110, 190], [110, 40]], 14);
  if (kind === 0) p.poly([[110, 40], [170, 70], [170, 110], [110, 82]], col, 8);
  else {
    p.ell(150, 170, 40, 30, col, 8, 0, 360, -20);
    p.stroke([[186, 160], [186, 20]], 14);
    p.poly([[110, 40], [186, 20], [186, 50], [110, 70]], col, 8);
  }
};

/** spark / impact star on a 500 x 500 canvas; t in 0..1 */
export const fxBurst = (p: Pen, t: number, col = "#fff3b0", rays = 10, r0 = 40, r1 = 230) => {
  const c = 250, e = 1 - (1 - t) ** 3;
  for (let i = 0; i < rays; i++) {
    const a = rad((i * 360) / rays + 7 * (i % 2)), ra = r0 + (r1 - r0) * e * (0.75 + 0.25 * (i % 2));
    p.poly([[c + r0 * 0.5 * Math.cos(a + 0.18), c + r0 * 0.5 * Math.sin(a + 0.18)], [c + ra * Math.cos(a), c + ra * Math.sin(a)],
      [c + r0 * 0.5 * Math.cos(a - 0.18), c + r0 * 0.5 * Math.sin(a - 0.18)]], col, Math.max(3, 8 * (1 - t)));
  }
  if (t < 0.5) p.ell(c, c, r0 * (1.4 - t), r0 * (1.4 - t), WHITE, 8);
};

/** water splash crown on an 800 x 800 canvas; t in 0..1 */
export const fxSplash = (p: Pen, t: number) => {
  const c = 400, size = 800, rise = Math.sin(Math.min(1, t * 1.3) * Math.PI);
  const blue = "#bfe8ff", deep = "#6cc0f0";
  if (rise > 0.02) {
    const pts: P2[] = [];
    for (let i = 0; i < 19; i++) {
      const h = (i % 2 ? 260 : 130) * rise * (0.7 + 0.3 * Math.sin(i * 1.7));
      pts.push([c - 330 + (660 * i) / 18, size - 120 - h]);
    }
    p.poly([...pts, [c + 330, size - 90], [c - 330, size - 90]], blue, 10);
    p.ell(c, size - 100, 360, 46, deep, 10);
  }
  for (let i = 0; i < 8; i++) {
    const a = rad(200 + i * 18), d = 120 + 380 * t, y = size - 160 + d * Math.sin(a) + 520 * t * t, r = 26 * (1 - t) + 6;
    if (t > 0.08 && y < size - 40) p.ell(c + d * Math.cos(a), y, r, r * 1.25, blue, 7);
  }
};

/** dust puff on a 300 x 300 canvas; t in 0..1 */
export const fxPuff = (p: Pen, t: number) => {
  for (let i = 0; i < 5; i++) {
    const a = rad(160 + i * 55), d = 40 + 70 * t, r = (34 + 20 * (i % 2)) * (1 - 0.6 * t);
    p.ell(150 + d * Math.cos(a), 180 + d * 0.45 * Math.sin(a), r, r * 0.8, `rgba(238,225,205,${(1 - t).toFixed(3)})`, 0);
  }
};

/** circling stars on a 420 x 210 canvas */
export const fxStars = (p: Pen, t: number) => {
  for (let i = 0; i < 4; i++) {
    const a = t * Math.PI * 2 + (i * Math.PI) / 2, x = 210 + 150 * Math.cos(a), y = 110 + 40 * Math.sin(a), pts: P2[] = [];
    for (let k = 0; k < 10; k++) { const r = k % 2 ? 14 : 34, b = rad(k * 36 - 90); pts.push([x + r * Math.cos(b), y + r * Math.sin(b)]); }
    p.poly(pts, "#ffd84a", 6);
  }
};

/** three jittering strain ticks on a 300 x 300 canvas */
export const fxCreak = (p: Pen, t: number) => {
  const j = 6 * Math.sin(t * 40);
  for (const a of [-30, 0, 30]) {
    const b = rad(a - 90);
    p.stroke([[150 + 70 * Math.cos(b) + j, 230 + 70 * Math.sin(b)], [150 + 100 * Math.cos(b) + 10 + j, 230 + 100 * Math.sin(b)],
      [150 + 130 * Math.cos(b) + j, 230 + 130 * Math.sin(b)]], 10);
  }
};

/** flat water ring (drawn top-down) on a 600 x 600 canvas; t in 0..1 */
export const fxRing = (p: Pen, t: number) => {
  // thin light water rings (white crest, pale blue trailing rings), thinning as they spread
  const g = p.g;
  for (let k = 0; k < 3; k++) {
    const u = t - k * 0.22;
    if (u <= 0 || u >= 1) continue;
    g.beginPath(); g.ellipse(300, 300, 60 + 230 * u, 60 + 230 * u, 0, 0, Math.PI * 2);
    g.strokeStyle = k === 0 ? "#f6fcff" : "#cfe8fa"; g.lineWidth = 9 * (1 - u) + 3; g.stroke();
  }
};

/** text-free sign on a 700 x 520 canvas: "no marching in step on the bridge". A bridge (deck + arch + piers), four
 *  identical pairs of marching legs in the same stride (in step), a bold red X over all of it. */
export const fxSign = (p: Pen) => {
  const g = p.g, RED = "#d42f2f";
  p.poly(rrect(14, 14, 686, 506, 40), "#f6ecd2", 0);
  p.poly(rrect(14, 14, 686, 506, 40), null, 14);
  // bridge: deck, stone arch underneath, two piers
  p.poly(rrect(70, 352, 630, 384, 8), "#8a5a3a", 9);
  g.beginPath(); g.moveTo(112, 470); g.quadraticCurveTo(350, 300, 588, 470);
  g.strokeStyle = INK; g.lineWidth = 16; g.lineCap = "round"; g.stroke();
  for (const x of [88, 612]) p.poly(rrect(x - 16, 384, x + 16, 470, 4), "#8a5a3a", 9);
  // four identical soldiers' legs mid-stride: same leg forward on every one = in step
  for (const x of [150, 278, 406, 534]) {
    p.poly(rrect(x - 30, 150, x + 30, 214, 14), "#357650", 9);                  // coat hem
    p.stroke([[x - 8, 210], [x + 34, 262], [x + 46, 338]], 15, INK);           // front leg
    p.stroke([[x + 6, 210], [x - 12, 274], [x - 36, 336]], 15, INK);           // back leg
    p.poly(rrect(x + 30, 330, x + 74, 350, 9), INK, 0);                          // boots point forward
    p.poly(rrect(x - 52, 328, x - 8, 348, 9), INK, 0);
  }
  // big red X
  for (const [a, b] of [[[96, 70], [604, 452]], [[604, 70], [96, 452]]] as [[number, number], [number, number]][]) {
    p.stroke([a, b], 58, "#ffffff");
    p.stroke([a, b], 42, RED);
  }
};

/** soft cartoon cloud on a 600 x 300 canvas */
export const fxCloud = (p: Pen, seed: number) => {
  const blobs: [number, number, number][] = [[150, 190, 80], [250, 150, 105], [360, 160, 95], [450, 195, 70], [300, 210, 90]];
  for (const [x, y, r] of blobs) p.ell(x + ((seed * 37) % 20) - 10, y, r, r * 0.8, "#ffffff", 0);
  p.ell(300, 235, 230, 40, "#ffffff", 0);
};

/** cast shadow on a 128 x 256 canvas: dark soft contact pool at the feet (y 205) and a softer tail that runs up the
 *  canvas = away from the sun, fading with distance; multiply colour (sRGB-encoded linear ratio), white = no change */
export const fxShadow = (p: Pen, col: string) => {
  const g = p.g;
  g.fillStyle = WHITE; g.fillRect(0, 0, 128, 256);
  g.save(); g.filter = "blur(9px)";
  const lg = g.createLinearGradient(0, 205, 0, 22);
  lg.addColorStop(0, mix(col, WHITE, 0.08)); lg.addColorStop(0.55, mix(col, WHITE, 0.3)); lg.addColorStop(1, mix(col, WHITE, 0.85));
  g.fillStyle = lg;
  g.beginPath(); g.moveTo(40, 205); g.bezierCurveTo(36, 120, 46, 50, 64, 30); g.bezierCurveTo(82, 50, 92, 120, 88, 205); g.closePath(); g.fill();
  g.fillStyle = col; g.beginPath(); g.ellipse(64, 205, 30, 17, 0, 0, Math.PI * 2); g.fill();
  g.restore();
};

/** tight contact shadow right under the feet on a 128 x 128 canvas: dark core, short fall-off (multiply colour) */
export const fxContact = (p: Pen, col: string) => {
  const g = p.g;
  g.fillStyle = WHITE; g.fillRect(0, 0, 128, 128);
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [r, k] of [[0, 0], [0.32, 0.02], [0.5, 0.22], [0.66, 0.58], [0.82, 0.88], [1, 1]] as const) gr.addColorStop(r, mix(col, WHITE, k));
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
};

/** floating wooden plank, side-on, on a 320 x 110 canvas */
export const fxPlank = (p: Pen) => {
  p.poly(rrect(14, 30, 306, 78, 10), "#a8744a", 9);
  p.line([[40, 46], [150, 44], [270, 50]], "#7d5234", 4);
  p.line([[60, 62], [200, 64], [284, 60]], "#7d5234", 4);
  p.dot(36, 54, 5, INK); p.dot(284, 54, 5, INK);
};

/** floating marching drum (no text) on a 260 x 240 canvas: white shell, red hoops, ink zig-zag cord */
export const fxDrum = (p: Pen) => {
  p.poly(rrect(40, 70, 220, 190, 16), "#f1ece0", 9);
  p.poly(rrect(32, 58, 228, 86, 12), "#c9373a", 8);
  p.poly(rrect(32, 176, 228, 204, 12), "#c9373a", 8);
  p.line([[52, 88], [82, 172], [112, 88], [142, 172], [172, 88], [202, 172]], INK, 6);
  p.ell(130, 58, 98, 18, "#f7f3ea", 8);
};

/** soft ground contact blob on a 128 x 128 canvas, multiply colour (sRGB-encoded linear ratio) in the centre */
export const fxBlob = (p: Pen, col: string) => {
  const g = p.g;
  g.fillStyle = WHITE; g.fillRect(0, 0, 128, 128);
  // soft contact shadow: flat core, then a long smooth (roughly gaussian) fall-off to white = no change
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [r, k] of [[0, 0], [0.5, 0.04], [0.64, 0.18], [0.76, 0.42], [0.87, 0.72], [0.95, 0.92], [1, 1]] as const) gr.addColorStop(r, mix(col, WHITE, k));
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
};

// ---------------- the cast of "The Bounty That Bred Rats" (all original; ordinary working people, the Official is the butt) ----------------
/** the French Official: cream suit, burgundy bow tie, ink moustache, slicked hair; stout */
export const OFFICIAL: Outfit = { jacket: "#efe2c0", pants: "#8a7a60", boots: INK, hat: "slick", hair: "#2a2024", buttons: "#c9a24e", moustache: "#2a1c18", collar: "#ffffff", bow: "#8a2a3e", build: "stout" };
/** the Catcher: indigo work shirt, conical straw hat, sandals */
export const CATCHER: Outfit = { jacket: "#2f4a8a", pants: "#2a2c3a", boots: "#8a6a48", hat: "conical", skin: "#e9bc8c", strap: "#7a5a3a" };
/** the Inspector: khaki, pith helmet, belts, clipboard */
export const INSPECTOR: Outfit = { jacket: "#c9b27a", pants: "#b09c68", boots: "#5a3b2a", hat: "pith", belt: "#6b4a2a", buttons: "#d9c48a", moustache: "#6a4a2a" };
const CROWD_COATS = ["#2f4a8a", "#7a5a3a", "#3a5a48", "#4a6a7a", "#8a4a32", "#5a4a7a"];
const CROWD_SKIN = ["#e9bc8c", "#dcae80", "#f0c79c", "#d9a678"];
/** recoloured catchers / townspeople for the crowds (every third one wears a long tunic) */
export const catcherVar = (v: number): Outfit => {
  const o: Outfit = { ...CATCHER, jacket: CROWD_COATS[v % 6], skin: CROWD_SKIN[(v * 3 + 1) % 4], strap: ["#7a5a3a", "#8a2a3e", "#2f4a8a"][v % 3], pants: ["#2a2c3a", "#3a3028", "#2a3a38"][v % 3] };
  return v % 3 === 2 ? { ...o, dress: ["#c7956a", "#8a6a9a", "#6a9a8a", "#b86a5a"][v % 4], jacket: CROWD_COATS[(v + 2) % 6] } : o;
};

// ---------------- the cast of "He Got the Handle Removed From One Pump" (original stand-ins) ----------------
export const DOCTOR: Outfit = { jacket: "#2a2e3c", pants: "#23252e", boots: INK, hat: "tophat", buttons: "#c9b27a", collar: "#ffffff", moustache: "#5a3b2a", build: "adult" };
export const BOARDMAN = (v: number): Outfit => ({ jacket: ["#5a4a3a", "#3a4a58", "#6a3a3a"][v % 3], pants: "#2a2a32", boots: INK, hat: "tophat", buttons: "#c9b27a", collar: "#ffffff", moustache: ["#7a6a5a", "#3a2a22", "#9a9a9a"][v % 3], bow: "#8a2a3e", build: "stout" });
export const BREWER = (v: number): Outfit => ({ jacket: ["#e8dcc0", "#d8cba8", "#efe2c8"][v % 3], pants: ["#6a4a30", "#5a4a3a", "#7a5a3a"][v % 3], boots: "#4a3220", hat: "cap", cap: ["#8a5a30", "#6a4a2a", "#a07040", "#7a3a2a"][v % 4], moustache: v % 2 ? "#7a4a2a" : undefined, strap: "#6a4a2a", build: "stout", skin: SKINS[v % 4] });
const NB_COATS = ["#6a4a7a", "#7a5a3a", "#3a5a48", "#4a6a7a", "#8a4a32", "#5a4a7a", "#8a6a4a", "#3a4a6a"];
export const NEIGHBOUR = (v: number): Outfit => {
  const o: Outfit = { jacket: NB_COATS[v % 8], pants: ["#3a3028", "#2a2c3a", "#2a3a38"][v % 3], boots: "#4a3220", hat: ["cap", "hair", "cap"][v % 3], cap: ["#7a5a3a", "#5a4a3a", "#3a4a58"][v % 3], hair: ["#5a3b2a", "#2a2024", "#8a6a3a"][v % 3], skin: SKINS[(v * 3 + 1) % 4] };
  return v % 2 ? { ...o, hat: "bonnet", dress: ["#c25a7a", "#d9a441", "#5a8fc2", "#8a6a9a"][v % 4] } : o;
};
