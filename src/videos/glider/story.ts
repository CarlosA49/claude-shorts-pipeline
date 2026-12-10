// Timeline of "The Jet That Ran Out of Fuel" (Track A, tracka-glider): 27 shots timed to productions/tracka-glider/voice/words.json
// (61.91 s of voice, 62.33 s of picture). Every cut sits on a word start. Same camera grammar as the Track A prototype
// (RatBounty): slow push-ins, smootherstep glides, hard cuts on word starts, drift on every shot. Five places far apart in one world:
//   sky (x 0), cockpit (x 300), apron (x 600), field = the old air base (x 900), pastel = the glider flashback (x 1200).
// Insert cards (gauges, posters, ...) and the crew are placed in SCREEN space (cast.ts) so the framing rules hold exactly.
export const FPS = 30;
export const TOTAL = 1870;
export type V3 = [number, number, number];
import type { Light } from "./lights";
export type { Light };

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 3;
export const OX = { sky: 0, cockpit: 300, apron: 600, field: 900, pastel: 1200 };
export const FIELD_Z = 0;

export type Loc = "sky" | "cockpit" | "apron" | "field" | "pastel";
export type ShotDef = { id: number; a: number; b: number; loc: Loc; light: Light };
const cuts = [0, 40, 96, 170, 251, 350, 409, 456, 508, 584, 624, 672, 774, 833, 876, 957, 1039, 1104, 1173, 1233, 1307, 1400, 1466, 1520, 1572, 1665, 1757, TOTAL];
const LOCS: Loc[] = ["sky", "cockpit", "apron", "apron", "apron", "cockpit", "apron", "apron", "apron", "cockpit", "sky", "cockpit", "sky", "cockpit", "pastel",
  "cockpit", "field", "field", "cockpit", "field", "field", "field", "field", "field", "field", "field", "field"];
export const SHOTS: ShotDef[] = cuts.slice(0, -1).map((a, i) => ({ id: i + 1, a, b: cuts[i + 1], loc: LOCS[i], light: LOCS[i] as Light }));
export const lightAt = (id: number, _f: number): Light => SHOTS[id - 1].light;
export const locAt = (id: number, _f: number): Loc => SHOTS[id - 1].loc;
/** 8-frame dissolves at location / time changes (shot id -> frames centred on its first frame) */
export const XFADE: Record<number, number> = { 15: 8, 16: 8 };
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

export const T = (f: number) => f / FPS;
const fr = (s: number) => Math.round(s * FPS);
// story beats (frames from words.json starts)
export const F_GAUGE_BLINK = 40;
export const F_POUNDS = fr(3.9);

// ---------------- camera ----------------
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Shot = Partial<Cam> & { pos: V3; look: V3 };
type Key = { f: number; dur?: number; cut?: boolean; s: (f: number) => Shot };
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
const mixCam = (a: Cam, b: Cam, k: number): Cam => ({
  pos: a.pos.map((v, i) => v + (b.pos[i] - v) * k) as V3, look: a.look.map((v, i) => v + (b.look[i] - v) * k) as V3,
  fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k,
});
const full = (c: Shot): Cam => ({ fov: 40, roll: 0, ...c });
const run = (keys: Key[], f: number) => {
  let cur = full(keys[0].s(f));
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (f < k.f) break;
    cur = k.cut ? full(k.s(f)) : mixCam(cur, full(k.s(f)), glide((f - k.f) / (k.dur ?? 24)));
  }
  return cur;
};
const pushK = (f: number, f0: number, rate: number) => Math.exp(-rate * Math.max(0, f - f0));
const dolly = (pos: V3, look: V3, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k], look, ...rest });
const lerp3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const slide = (f: number, f0: number, f1: number, p0: V3, p1: V3, l0: V3, l1: V3, rest: Partial<Cam> = {}): Shot => {
  const k = smooth((f - f0) / (f1 - f0));
  return { pos: lerp3(p0, p1, k), look: lerp3(l0, l1, k), ...rest };
};
const lin = (f: number, f0: number, f1: number, a: number, b: number) => a + (b - a) * clamp01((f - f0) / (f1 - f0));
const ease = (f: number, f0: number, f1: number, a: number, b: number) => a + (b - a) * smooth((f - f0) / (f1 - f0));

// ---------------- the jet ----------------
export type JetPose = { pos: V3; yaw: number; pitch: number; roll: number; main: number; nose: number; hatch: number; turbine: number; spin: number; visible: boolean };
const NOJET: JetPose = { pos: [0, 0, 0], yaw: 0, pitch: 0, roll: 0, main: 0, nose: 0, hatch: 0, turbine: 0, spin: 0, visible: false };
const OF = OX.field, OA = OX.apron;
/** glide line to the runway: y = LINE(z); touchdown at z = -70 */
export const lineY = (z: number) => 3.75 + (z + 70) * 0.2;
const STOP_Z = -112;
const jetFlight = (f: number) => {
  if (f < 1573) { // 22-24: down the glide line, then low over the threshold
    const z = f < 1400 ? 330 : f < 1466 ? lin(f, 1400, 1466, 330, 60) : lin(f, 1466, 1572, 60, -70);
    return { z, y: lineY(z) + (f < 1466 ? 2 : 0) };
  }
  const u = clamp01((f - 1572) / 94), z = -70 + (STOP_Z + 70) * (1 - (1 - u) ** 2);
  return { z, y: 3.75 };
};
export const jetPose = (id: number, f: number): JetPose => {
  const t = f / FPS;
  switch (id) {
    case 1: return { ...NOJET, visible: true, pos: [0, 0.4 * Math.sin(t * 1.3), -0.05 * f], yaw: 0.1, roll: 0.03 * Math.sin(t * 1.1), pitch: -0.03 };
    case 5: return { ...NOJET, visible: true, pos: [OA + 16, 4.05, -26], yaw: Math.PI / 2, main: 1, nose: 1 };
    case 13: return { ...NOJET, visible: true, pos: [0, 0, 0], main: 0, nose: 0, hatch: ease(f, 784, 800, 0, 1), turbine: ease(f, 796, 812, 0, 1), spin: (f - 796) * 0.55 };
    case 17: { const k = clamp01((f - 1039) / 65); return { ...NOJET, visible: true, pos: [OF + 150 - 70 * k, 190 - 8 * k, 600 - 50 * k * 1.5], yaw: 0.65 * glide(k), roll: 0.38 * Math.sin(Math.PI * clamp01(k * 1.15)), pitch: -0.04 }; }
    case 18: return { ...NOJET, visible: true, pos: [OF, 130 - 0.04 * (f - 1104), 92 - 0.6 * (f - 1104)], pitch: -0.02 };
    case 21: return { ...NOJET, visible: true, pos: [OF, 100, 20 - 0.12 * (f - 1307)], yaw: ease(f, 1312, 1335, -1.5, -0.434) };
    case 22: { const j = jetFlight(f); return { ...NOJET, visible: true, pos: [OF, j.y, j.z], pitch: -0.2, main: 1, nose: 1 }; }
    case 23: case 24: {
      const j = jetFlight(f), nose = id === 23 ? 1 : 0.5 + 0 * f;
      return { ...NOJET, visible: true, pos: [OF, j.y, j.z], pitch: -0.1, main: id === 23 ? smooth((f - 1470) / 22) : 1, nose: id === 23 ? smooth((f - 1478) / 22) * nose : 0.5 };
    }
    case 25: {
      const j = jetFlight(f), d = smooth((f - 1572) / 8);
      return { ...NOJET, visible: true, pos: [OF, j.y, j.z], pitch: -0.225 * d, main: 1, nose: 0.5 * (1 - d) + 0.1 * d };
    }
    case 26: case 27: return { ...NOJET, visible: true, pos: [OF, 3.75, STOP_Z], pitch: -0.225, main: 1, nose: 0.1 };
    default: return NOJET;
  }
};

// ---------------- shots ----------------
const CK0: V3 = [OX.cockpit, 1.45, 4.5], CKL: V3 = [OX.cockpit, 1.45, -2];
const AP0: V3 = [OX.apron, 1.5, 6], APL: V3 = [OX.apron, 1.5, -2];
const ckPush = (id: number, a: number, rate = 0.003, roll = 0.02) => (f: number) => dolly(CK0, CKL, pushK(f, a, rate), { fov: 40, roll: roll * (id % 2 ? 1 : -1) });
const apPush = (id: number, a: number, rate = 0.003, roll = 0.02) => (f: number) => dolly(AP0, APL, pushK(f, a, rate), { fov: 40, roll: roll * (id % 2 ? 1 : -1) });

const J5: V3 = [OA + 16, 4, -26];
const S1 = (f: number) => {
  const j = jetPose(1, f).pos;
  return dolly([-62, -34, -118 + 0.05 * f], [j[0] - 2, j[1] - 14, j[2]], pushK(f, 0, 0.0045), { fov: 40, roll: 0.1 * (1 - smooth(f / 4)) });
};
const S5 = (f: number) => {
  const a = lin(f, 251, 350, -1.0, 0.45);
  return { pos: [J5[0] + Math.sin(a) * 75, 2.4, J5[2] + Math.cos(a) * 75] as V3, look: [J5[0], 5.4, J5[2]] as V3, fov: 46, roll: 0.02 };
};
const S11 = (f: number) => ({ pos: [0, -2, 0] as V3, look: [0, -3, -40] as V3, fov: 40 - 3 * smooth((f - 624) / 24), roll: 0.03 });
const S13a = (f: number) => dolly([12.3, -5.9, -10.4], [0, -5.9, 4.3], pushK(f, 774, 0.003), { fov: 40, roll: 0.02 });
const S15 = (f: number) => dolly([OX.pastel, 0, 6], [OX.pastel, 0, 0], pushK(f, 876, 0.002), { fov: 40, roll: 0.02 * Math.sin(f * 0.05) });
const S17 = (f: number) => {
  const j = jetPose(17, f), yaw = j.yaw, fx = -Math.sin(yaw), fz = -Math.cos(yaw);
  const pos: V3 = [j.pos[0] - fx * 36, j.pos[1] + 7, j.pos[2] - fz * 36];
  return { pos, look: [j.pos[0] + fx * 120, j.pos[1] - 38, j.pos[2] + fz * 120] as V3, fov: 50, roll: -0.06 * Math.sin(Math.PI * clamp01((f - 1039) / 65)) };
};
const S18 = (f: number) => ({ pos: [OF + ease(f, 1104, 1173, 260, 340), 62, 60] as V3, look: [OF, 62, 58] as V3, fov: 34, roll: 0 });
const S20 = (f: number) => dolly([OF + 22, 3, 80], [OF, 4, -10], pushK(f, 1233, 0.002), { fov: 42, roll: 0.02 });
const S21 = (f: number) => { const s = 0.12 * (f - 1307), k = (f - 1307) / 92; return { pos: [OF, 185 - 2.5 * k, 35 - s] as V3, look: [OF, 100, 33 - s] as V3, fov: 42, roll: 0 }; };
const S22 = (f: number) => {
  const j = jetFlight(f);
  return { pos: [OF + 270, Math.max(14, j.y * 0.7), j.z + 20] as V3, look: [OF, j.y - 3, j.z] as V3, fov: 40, roll: 0 };
};
const S23 = (f: number) => {
  const j = jetFlight(f);
  return { pos: [OF + 7, 2.0, -135] as V3, look: [OF, j.y - 1, j.z] as V3, fov: 42, roll: 0.02 };
};
const S24 = (f: number) => {
  const j = jetFlight(f), k = smooth((f - 1520) / 40);
  const nose: V3 = [OF, jetPose(24, f).pos[1] - 3.2, j.z - 9.2];
  return { pos: [OF + 7 - 2 * k, 2.4, j.z - 34 + 14 * k] as V3, look: nose, fov: 38 - 12 * smooth((f - 1549) / 8), roll: 0.03 };
};
const S25 = (f: number) => {
  const j = jetFlight(f);
  return { pos: [OF + 46, 2.8, j.z + 6] as V3, look: [OF, 2.4, j.z - 2] as V3, fov: 44, roll: 0 };
};
const S26a = (f: number) => dolly([OF + 15, 3.2, STOP_Z - 4], [OF, 3.2, STOP_Z - 4], pushK(f, 1665, 0.002), { fov: 40, roll: 0.02 });
const S26b = (f: number) => slide(f, 1734, 1757, [OF + 2, 3.3, STOP_Z - 20], [OF + 18, 5.5, STOP_Z - 5], [OF + 14, 2.5, STOP_Z - 40], [OF + 12, 2.6, STOP_Z - 40], { fov: 46 });
const S27a = (f: number) => slide(f, 1757, 1832, [OF + 24, 3.4, STOP_Z - 46], [OF + 14, 7, STOP_Z + 20], [OF + 28, 2.6, STOP_Z - 28], [OF + 26, 1.6, STOP_Z - 24], { fov: 46 });
const S27b = (f: number) => dolly([OF + 26, 1.7, STOP_Z + 8], [OF + 27.5, 1.4, STOP_Z - 24], pushK(f, 1832, 0.003), { fov: 38, roll: 0 });

const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1 }],
  2: [{ f: 40, s: ckPush(2, 40, 0.006) }],
  3: [{ f: 96, s: apPush(3, 96) }],
  4: [{ f: 170, s: apPush(4, 170) }],
  5: [{ f: 251, s: S5 }],
  6: [{ f: 350, s: ckPush(6, 350, 0.004) }],
  7: [{ f: 409, s: apPush(7, 409, 0.004) }],
  8: [{ f: 456, s: apPush(8, 456, 0.004) }],
  9: [{ f: 508, s: apPush(9, 508, 0.003) }],
  10: [{ f: 584, s: ckPush(10, 584, 0.004) }],
  11: [{ f: 624, s: S11 }],
  12: [{ f: 672, s: ckPush(12, 672, 0.003) }],
  13: [{ f: 774, s: S13a }],
  14: [{ f: 833, s: ckPush(14, 833, 0.004) }],
  15: [{ f: 876, s: S15 }],
  16: [{ f: 957, s: ckPush(16, 957, 0.003) }],
  17: [{ f: 1039, s: S17 }],
  18: [{ f: 1104, s: S18 }],
  19: [{ f: 1173, s: ckPush(19, 1173, 0.004) }],
  20: [{ f: 1233, s: S20 }],
  21: [{ f: 1307, s: S21 }],
  22: [{ f: 1400, s: S22 }],
  23: [{ f: 1466, s: S23 }],
  24: [{ f: 1520, s: S24 }],
  25: [{ f: 1572, s: S25 }],
  26: [{ f: 1665, s: S26a }, { f: 1734, cut: true, s: S26b }],
  27: [{ f: 1757, s: S27a }, { f: 1832, cut: true, s: S27b }],
};

// impact kicks: image offset flips sign every frame, decays to 0 over 7 f
const KICKS: [number, number][] = [[3.9, 0.7], [10.8, 0.5], [49.6, 0.9], [52.76, 0.9], [20.0, 0.6]];
export const kickAt = (t: number) => {
  let a = 0;
  for (const [t0, g] of KICKS) {
    const n = Math.floor((t - t0) * FPS + 1e-6);
    if (n >= 0 && n < 7) a += g * (n % 2 ? -1 : 1) * (1 - n / 7) ** 1.5;
  }
  return a;
};
const drift = (id: number, f: number) => {
  const t = f / FPS, p = id * 1.7;
  return { x: Math.sin(t * 1.35 + p) + 0.5 * Math.sin(t * 2.3 + 2 * p), y: Math.sin(t * 1.05 + 1.3 * p) + 0.4 * Math.sin(t * 1.9 + p), r: Math.sin(t * 0.9 + 0.7 * p) };
};
export const camAt = (id: number, f: number): Cam => {
  const c0 = run(CAMS[id], f), a = kickAt(T(f)), w = id === 21 ? { x: 0, y: 0, r: 0 } : drift(id, f);
  const d: V3 = [c0.look[0] - c0.pos[0], c0.look[1] - c0.pos[1], c0.look[2] - c0.pos[2]];
  const L = Math.hypot(...d), h = Math.hypot(d[0], d[2]) || 1;
  const m = Math.tan((c0.fov * Math.PI) / 360) * L;
  const c: Cam = { ...c0, look: [c0.look[0] - (d[2] / h) * m * 0.007 * w.x, c0.look[1] + m * 0.005 * w.y, c0.look[2] + (d[0] / h) * m * 0.007 * w.x], roll: c0.roll + 0.0035 * w.r };
  if (!a) return c;
  const m2 = (3 / 640) * Math.tan((c.fov * Math.PI) / 360) * L * a;
  return { ...c, look: [c.look[0] - (d[2] / h) * m2, c.look[1] + 0.6 * m2, c.look[2] + (d[0] / h) * m2], roll: c.roll + a * 0.004 };
};

// ---------------- lens ----------------
/** HUD / crew distance from the lens per shot (focus plane for the cards); other shots focus on the look target */
export const HUD_D: Record<number, number> = {};
HUD_D[17] = 75;
const hudShots = [2, 3, 4, 6, 7, 8, 9, 10, 11, 12, 14, 15, 16, 19, 20, 26, 27];
for (const id of hudShots) HUD_D[id] = 3.6;
for (const id of [2, 7, 8, 11, 12, 20]) HUD_D[id] = 2.8;
export type Dof = { cInf: number; dist?: number };
export const dofAt = (id: number): Dof => (HUD_D[id] ? { cInf: 3, dist: HUD_D[id] } : { cInf: 4 });
