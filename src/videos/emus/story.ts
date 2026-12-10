// Timeline of "The Army That Lost to Emus" (Track A, tracka-emus): 34 shots timed to productions/tracka-emus/voice/words.json
// (65.27 s of voice, 65.67 s of picture). Every cut sits on a word start. Same camera grammar as the Track A prototype
// (RatBounty / Glider): slow push-ins, smootherstep glides, hard cuts on word starts, drift on every shot. Four places far apart in one world:
//   plain (x 0), farm (x 400), camp (x 800), office (x 1200).
// Insert cards (boards, stamps, calendar, gun...) and the cast are placed in SCREEN space (cast.ts); emus and trucks are world cards.
export const FPS = 30;
export const TOTAL = 1970;
export type V3 = [number, number, number];
import type { Light } from "./lights";
export type { Light };

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 3;
export const OX = { plain: 0, farm: 400, camp: 800, office: 1200 };

export type Loc = "plain" | "farm" | "camp" | "office";
export type ShotDef = { id: number; a: number; b: number; loc: Loc; light: Light };
// cut seconds = word starts (words.json)
const CUT_S = [0, 1.95, 3.28, 5.03, 8.07, 9.40, 10.84, 12.21, 14.26, 15.14, 16.68, 18.97, 21.60, 23.24, 25.19, 27.24, 29.49, 31.54, 32.77, 34.75, 36.63, 37.93,
  39.36, 40.56, 42.51, 44.25, 48.83, 50.54, 51.63, 53.85, 55.87, 58.16, 61.10, 63.49];
export const cuts = [...CUT_S.map((s) => Math.round(s * 30)), TOTAL];
const LOCS: Loc[] = ["plain", "plain", "plain", "farm", "farm", "farm", "farm", "farm", "farm", "office", "camp", "camp", "plain", "plain", "plain", "plain", "plain",
  "office", "office", "plain", "plain", "office", "office", "plain", "camp", "camp", "plain", "office", "camp", "office", "farm", "office", "camp", "office"];
export const SHOTS: ShotDef[] = cuts.slice(0, -1).map((a, i) => ({ id: i + 1, a, b: cuts[i + 1], loc: LOCS[i], light: LOCS[i] as Light }));
export const lightAt = (id: number, _f: number): Light => SHOTS[id - 1].light;
export const locAt = (id: number, _f: number): Loc => SHOTS[id - 1].loc;
/** 8-frame dissolves at location changes (shot id -> frames centred on its first frame) */
export const XFADE: Record<number, number> = { 4: 8, 10: 8, 11: 8, 18: 8, 22: 8, 25: 8, 29: 8, 30: 8 };
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

export const T = (f: number) => f / FPS;
export const fr = (s: number) => Math.round(s * FPS);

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
export const lin = (f: number, f0: number, f1: number, a: number, b: number) => a + (b - a) * clamp01((f - f0) / (f1 - f0));
const ease = (f: number, f0: number, f1: number, a: number, b: number) => a + (b - a) * smooth((f - f0) / (f1 - f0));

const stageP = (loc: Loc): V3 => [OX[loc], 1.5, 6];
const stageL = (loc: Loc): V3 => [OX[loc], 1.5, -2];
const push = (id: number, a: number, rate = 0.003, roll = 0.02) => (f: number) => {
  const loc = SHOTS[id - 1].loc;
  return dolly(stageP(loc), stageL(loc), pushK(f, a, rate), { fov: 40, roll: roll * (id % 2 ? 1 : -1) });
};
const P = OX.plain, FA = OX.farm;

// ---------------- moving world cards ----------------
/** truck / emu paths are pure functions of (shot, frame): see cast.ts */
export const S1 = (f: number) => dolly([P, 1.7, 7.5], [P, 2.4, -40], pushK(f, 0, 0.004), { roll: 0.12 * (1 - smooth(f / 4)) });
const S2 = (f: number) => slide(f, 59, 98, [P, 2.0, 10], [P, 5, 24], [P, 3, -70], [P, 4, -70], { fov: 52 - 12 * smooth((f - 59) / 14), roll: 0.05 * (1 - smooth((f - 59) / 14)) });
const S4 = (f: number) => slide(f, 151, 242, [FA - 2.5, 1.5, 6], [FA + 2.5, 1.5, 6], [FA, 1.5, -2], [FA, 1.5, -2], { roll: 0.02 });
const S7 = (f: number) => ({ pos: [FA, 1.5, 8 + 0.05 * (f - 325)] as V3, look: [FA, 1.1, -28] as V3, fov: 50, roll: 0.02 });
const S8 = (f: number) => slide(f, 393, 405, [FA + 4, 1.3, 10], [FA + 2, 0.55, 8], [FA, 1.0, -6], [FA, 0.9, -6], { fov: 44, roll: 0.03 });
const S13 = (f: number) => slide(f, 648, 697, [P - 6, 1.6, 8], [P + 6, 1.6, 8], [P - 3, 1.6, -14], [P + 4, 1.6, -14], { fov: 44, roll: 0.02 });
const S14 = (f: number) => slide(f, 697, 756, [P, 50, 8], [P, 62, 8], [P, 0, 0], [P, 0, 0], { fov: 40, roll: 0 });
const S15 = (f: number) => dolly([P, 1.4, 9], [P, 2, -40], pushK(f, 756, 0.002), { roll: 0.02 });
const S17 = (f: number) => { const x = truckX17(f); return { pos: [x * 0.9, 1.6, 12] as V3, look: [x * 0.9 + 1.5, 1.6, -4] as V3, fov: 46, roll: 0.03 }; };
const S20 = (f: number) => slide(f, 1043, 1099, [P, 1.6, 12], [P, 7, 26], [P, 2, -50], [P, 5, -50], { fov: 42 });
const S21 = (f: number) => dolly([P - 6, 2.6, 24], [P + 4, 2.6, -40], pushK(f, 1099, 0.001), { fov: 36, roll: 0.0 });
const S24 = (f: number) => ({ pos: [P, 1.2, 8 - 0.02 * (f - 1217)] as V3, look: [P, 1.7, -40] as V3, fov: 44, roll: 0.02 + 0.1 * smooth((f - 1255) / 20) });
const S31 = (f: number) => slide(f, 1676, 1745, [FA, 1.5, 12], [FA, 3, 12], [FA, 3, -40], [FA, 9, -40], { fov: 44 });
export const truckX17 = (f: number) => lin(f, 885, 946, -6, 24);

const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1 }], 2: [{ f: 59, s: S2 }], 3: [{ f: 98, s: push(3, 98, 0.006) }], 4: [{ f: 151, s: S4 }], 5: [{ f: 242, s: push(5, 242, 0.008) }],
  6: [{ f: 282, s: push(6, 282, 0.008) }], 7: [{ f: 325, s: S7 }], 8: [{ f: 366, s: S8 }], 9: [{ f: 428, s: push(9, 428, 0.006) }],
  10: [{ f: 454, s: push(10, 454, 0.004) }], 11: [{ f: 500, s: push(11, 500, 0.003) }], 12: [{ f: 569, s: push(12, 569, 0.006) }],
  13: [{ f: 648, s: S13 }], 14: [{ f: 697, s: S14 }], 15: [{ f: 756, s: S15 }], 16: [{ f: 817, s: push(16, 817, 0.005) }],
  17: [{ f: 885, s: S17 }], 18: [{ f: 946, s: push(18, 946, 0.008) }], 19: [{ f: 983, s: push(19, 983, 0.004) }], 20: [{ f: 1043, s: S20 }],
  21: [{ f: 1099, s: S21 }], 22: [{ f: 1138, s: push(22, 1138, 0.004) }], 23: [{ f: 1181, s: push(23, 1181, 0.008) }], 24: [{ f: 1217, s: S24 }],
  25: [{ f: 1275, s: push(25, 1275, 0.003) }], 26: [{ f: 1328, s: push(26, 1328, 0.003) }], 27: [{ f: 1465, s: push(27, 1465, 0.005) }],
  28: [{ f: 1516, s: push(28, 1516, 0.006) }], 29: [{ f: 1549, s: push(29, 1549, 0.004) }], 30: [{ f: 1616, s: push(30, 1616, 0.004) }],
  31: [{ f: 1676, s: S31 }], 32: [{ f: 1745, s: push(32, 1745, 0.003) }], 33: [{ f: 1833, s: push(33, 1833, 0.004) }], 34: [{ f: 1905, s: push(34, 1905, 0.002) }],
};
void ease;

// impact kicks: image offset flips sign every frame, decays to 0 over 7 f
const KICKS: [number, number][] = [[16.10, 0.9], [27.61, 0.7], [54.81, 0.9]];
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
  const c0 = run(CAMS[id], f), a = kickAt(T(f)), w = drift(id, f);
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
for (const id of [1, 3, 4, 5, 6, 9, 10, 11, 12, 15, 16, 18, 19, 22, 23, 25, 26, 27, 28, 29, 30, 32, 33, 34]) HUD_D[id] = 3.6;
for (const id of [5, 6, 12, 18, 23, 26]) HUD_D[id] = 2.8;
export type Dof = { cInf: number; dist?: number };
export const dofAt = (id: number): Dof => (HUD_D[id] ? { cInf: 3, dist: HUD_D[id] } : { cInf: 4 });
