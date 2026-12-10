// Timeline of "They Painted the Tank Brown to Hide a Leak" (Track A, tracka-molasses): 37 shots timed to productions/tracka-molasses/voice/words.json
// (63.11 s of voice, 63.5 s of picture). Every cut sits on a word start. Same camera grammar as the Track A prototype (RatBounty): slow
// push-ins, smootherstep glides, hard cuts on word starts, drift on every shot. Sets far apart in one world: street x 0 (the tank yard and
// Commercial Street, also the flood and the rescue), dock x 300, room x 600 (hearing room and pantry), wall x 900 (summer wall).
// Insert cards (dials, calendar, candles ...) and the cast are placed in SCREEN space (cast.ts) so the framing rules hold exactly.
export const FPS = 30;
export const TOTAL = 1904;
export type V3 = [number, number, number];
import type { Light } from "./lights";
export type { Light };

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 3;
export const OX = { street: 0, dock: 300, room: 600, wall: 900 };
export const TANK_Z = -60, TANK_R = 13, WALL_Z = -47; // tank centre z, radius, z of its nearest wall

export type Loc = "street" | "dock" | "room" | "wall";
export type ShotDef = { id: number; a: number; b: number; loc: Loc; light: Light };
const cuts = [0, 39, 88, 144, 211, 240, 280, 349, 404, 475, 520, 567, 626, 652, 687, 741, 803, 866, 915, 978, 1029, 1094, 1130, 1181, 1232, 1267, 1328, 1374, 1448,
  1479, 1528, 1563, 1615, 1649, 1690, 1762, 1807, TOTAL];
const lightOf = (id: number): Light =>
  id <= 9 ? "street" : id <= 13 ? "mild" : id <= 21 ? "flood" : id <= 29 ? "dusk" : id <= 34 ? "room" : id === 35 ? "wall" : id === 36 ? "flood" : "wall";
const locOf = (id: number): Loc => (id === 12 ? "dock" : id >= 30 && id <= 35 ? "room" : id === 37 ? "wall" : "street");
export const SHOTS: ShotDef[] = cuts.slice(0, -1).map((a, i) => ({ id: i + 1, a, b: cuts[i + 1], loc: locOf(i + 1), light: lightOf(i + 1) }));
export const lightAt = (id: number, _f: number): Light => SHOTS[id - 1].light;
export const locAt = (id: number, _f: number): Loc => SHOTS[id - 1].loc;
/** 8-frame dissolves at location / time changes (shot id -> frames centred on its first frame) */
export const XFADE: Record<number, number> = { 9: 8, 22: 8, 30: 8, 35: 8, 37: 8 };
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
void fr;
// story beats (frames from words.json starts)
export const F_BURST = 668;       // "burst." at 22.26 s
export const F_RIVET = 583 + 46;  // rivet pop in the gap before "Around"

// ---------------- the wave: one brown slab sliding down the street ----------------
export type WaveState = { vis: boolean; front: number; rotY: number; px: number };
const WOFF: WaveState = { vis: false, front: 0, rotY: 0, px: 0 };
/** front of the slab (its +z face) per shot; the body trails 30 m behind. */
export const waveFront = (id: number, f: number): number => {
  switch (id) {
    case 14: return WALL_Z + Math.max(0, f - 664) * 0.7;
    case 15: return -34 + 0.6 * (f - 687);
    case 16: return -2 + 0.6 * (f - 741); // r2 B3r: match the camera's 0.6 m/f so the fleeing card is not cut by the slab
    case 17: return 20 + 0.5 * (f - 803);
    case 18: return 45 + 0.5 * (f - 866);
    case 19: return -34 + 0.6 * (f - 915);
    case 20: return -34 + 0.7 * (f - 978);
    default: return 0;
  }
};
export const waveState = (id: number, f: number): WaveState => {
  if ([14, 15, 16, 17, 18, 19, 20].includes(id)) return { ...WOFF, vis: true, front: waveFront(id, f) };
  if (id === 36) return { vis: true, front: 0, rotY: Math.PI / 2, px: -20 + 1.9 * (f - 1762) };
  return WOFF;
};
/** hero house (shot 19): sideways slide + tilt after the slab arrives; rail (shot 20): bow and sag */
export const houseSlide = (f: number) => { const u = clamp01((f - 948) / 24); return { dx: -7 * u * u, rot: 0.32 * smooth((f - 952) / 26) }; };
export const railBend = (f: number) => {
  const front = waveFront(20, f), z = [-20, -10, 0];
  return { pillar: z.map((zp) => 0.55 * smooth((front - zp) / 12)), sag: 0.5 * smooth((front + 12) / 26) };
};
/** steel panels (shot 21): position, spin; i = 0..2 */
export const panelPose = (i: number, f: number): { p: V3; r: V3; vis: boolean } => {
  const u = (f - 1029 - i * 9) / 30;
  if (u < 0) return { p: [0, 0, 0], r: [0, 0, 0], vis: false };
  const x = [-3, 2.6, 0.4][i] * (1 - 0.5 * u), y = [1.8, 3.4, 0.9][i] + 4 * u - 5 * u * u * 0.6;
  return { p: [x, Math.max(0.3, y), -32 + 40 * u], r: [u * 9, u * 7 + i, u * 11], vis: u < 1.05 };
};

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


// ---------------- shots ----------------
const SQ = (f: number, f0: number, rate = 0.003) => pushK(f, f0, rate);
/** card shot: camera across the street at the houses (blurred brick backdrop) */
const bdL = (z0: number, f: number, f0: number, rate = 0.003, roll = 0.02): Shot =>
  dolly([3, 1.6, 2 + z0], [-9, 2.6, -3 + z0], SQ(f, f0, rate), { fov: 40, roll });
const bdR = (z0: number, f: number, f0: number, rate = 0.003, roll = -0.02): Shot =>
  dolly([-3, 1.6, 2 + z0], [9, 2.6, -3 + z0], SQ(f, f0, rate), { fov: 40, roll });
const OD = OX.dock, OR = OX.room, OW = OX.wall;
const rm = (f: number, f0: number, yaw: number, rate = 0.003, roll = 0.02): Shot =>
  dolly([OR + 1.5 * Math.sin(yaw), 1.5, 3], [OR - 1.5 * Math.sin(yaw), 1.7, -5], SQ(f, f0, rate), { fov: 40, roll });
const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: (f) => dolly([3, 1.8, -38], [-1, 3.2, -47], pushK(f, 0, 0.0045), { fov: 40, roll: 0.1 * (1 - smooth(f / 4)) }) }],
  2: [{ f: 39, s: (f) => dolly([1.5, 3, -43.5], [1.5, 3, -47], pushK(f, 39, 0.004), { fov: 30, roll: 0.02 }) }],
  3: [{ f: 88, s: (f) => slide(f, 88, 144, [7, 2.0, -28], [9, 3.5, -24], [0, 5, -47], [0, 7, -47], { fov: 44, roll: 0.02 }) }],
  4: [{ f: 144, s: (f) => slide(f, 144, 211, [7, 1.0, -30], [6, 10, -26], [0, 3, -50], [0, 12, -52], { fov: 46, roll: 0.03 }) }],
  5: [{ f: 211, s: (f) => dolly([2, 2, -41], [0, 2.6, -47], SQ(f, 211, 0.004), { fov: 40, roll: -0.02 }) }],
  6: [{ f: 240, s: (f) => dolly([-1, 2, -41], [1, 2.2, -47], SQ(f, 240, 0.004), { fov: 40, roll: 0.02 }) }],
  7: [{ f: 280, s: (f) => bdL(-20, f, 280, 0.004) }],
  8: [{ f: 349, s: (f) => bdR(-8, f, 349, 0.004) }],
  9: [{ f: 404, s: (f) => dolly([0, 2, -35], [0, 5, -47], SQ(f, 404, 0.004), { fov: 40, roll: 0.02 }) }],
  10: [{ f: 475, s: (f) => dolly([-2, 2.5, -38], [3, 6, -47], SQ(f, 475, 0.004), { fov: 40, roll: -0.02 }) }],
  11: [{ f: 520, s: (f) => bdL(-4, f, 520, 0.004) }],
  12: [{ f: 567, s: (f) => slide(f, 567, 626, [OD - 10, 2.5, 0], [OD + 2, 11, -4], [OD - 8, 5, -30], [OD + 6, 12, -22], { fov: 46, roll: 0.03 }) }],
  13: [{ f: 626, s: (f) => bdR(10, f, 626, 0.004) }],
  14: [{ f: 652, s: (f) => ({ ...slide(f, 652, 687, [0, 3, -30], [1, 4, -10], [0, 3.2, -47], [0, 4, -40]), fov: 40 + 18 * smooth((f - 664) / 20), roll: 0.03 }) }],
  15: [{ f: 687, s: (f) => { const F = waveFront(15, f); return { pos: [0, 1.5, -17 + 0.4 * (f - 687)] as V3, look: [0, 3.2, F] as V3, fov: 44, roll: 0.03 }; } }],
  16: [{ f: 741, s: (f) => { const F = waveFront(16, f); return { pos: [11, 2, 7 + 0.6 * (f - 741)] as V3, look: [0, 2.4, F - 4] as V3, fov: 44, roll: -0.03 }; } }],
  17: [{ f: 803, s: (f) => { const F = waveFront(17, f); return { pos: [0, 2, 42 + 0.3 * (f - 803)] as V3, look: [0, 2, F] as V3, fov: 36, roll: 0.02 }; } }],
  18: [{ f: 866, s: (f) => { const F = waveFront(18, f); return { pos: [0, 1.8, F + 16] as V3, look: [0, 2.2, F] as V3, fov: 34, roll: -0.03 }; } }],
  19: [{ f: 915, s: (f) => slide(f, 915, 978, [11, 6, 8], [11, 6, -24], [-17, 5, -12], [-17, 5, -12], { fov: 44, roll: 0.03 }) }],
  20: [{ f: 978, s: (f) => slide(f, 978, 1029, [7, 1.2, 12], [8, 5, 10], [-6, 6, -8], [-6, 7, -8], { fov: 46, roll: 0.04 }) }],
  21: [{ f: 1029, s: (f) => ({ pos: [0, 2, 3] as V3, look: [0, 2.4, -10] as V3, fov: 52, roll: 0.05 * Math.sin(f * 0.2) }) }],
  22: [{ f: 1094, s: (f) => dolly([4, 2, -32], [-11, 2.5, -32], SQ(f, 1094, 0.0025), { fov: 30, roll: 0 }) }],
  23: [{ f: 1130, s: (f) => slide(f, 1130, 1181, [0, 1.2, 0], [0, 4, -2], [-6, 1.8, -8], [-6, 3, -10], { fov: 44, roll: 0.02 }) }],
  24: [{ f: 1181, s: (f) => slide(f, 1181, 1232, [0, 3, 2], [0, 3, 0], [0, 2.2, -14], [0, 0.4, -16], { fov: 46, roll: 0.02 }) }],
  25: [{ f: 1232, s: (f) => dolly([0, 0.8, -4], [0, 1.4, -16], SQ(f, 1232, 0.004), { fov: 42, roll: -0.03 }) }],
  26: [{ f: 1267, s: (f) => slide(f, 1267, 1328, [1, 1.2, -2], [0, 1.5, -6], [0, 1.8, -14], [0, 2.0, -16], { fov: 42, roll: 0.02 }) }],
  27: [{ f: 1328, s: (f) => slide(f, 1328, 1374, [-2, 1.6, 0], [2, 1.6, 0], [-10, 2, -4], [-10, 2, -4], { fov: 42, roll: 0.02 }) }],
  28: [{ f: 1374, s: (f) => dolly([0, 1.1, -6], [0, 1.6, -16], SQ(f, 1374, 0.003), { fov: 42, roll: 0.02 }) }],
  29: [{ f: 1448, s: (f) => slide(f, 1448, 1479, [0, 1.6, 0], [0, 1.6, 0], [-8, 1.6, -12], [8, 1.8, -12], { fov: 44, roll: 0 }) }],
  30: [{ f: 1479, s: (f) => rm(f, 1479, 0.5, 0.004) }],
  31: [{ f: 1528, s: (f) => rm(f, 1528, -0.5, 0.004) }],
  32: [{ f: 1563, s: (f) => rm(f, 1563, 0.8, 0.004) }],
  33: [{ f: 1615, s: (f) => rm(f, 1615, -0.8, 0.004) }],
  34: [{ f: 1649, s: (f) => rm(f, 1649, 0.3, 0.004) }],
  35: [{ f: 1690, s: (f) => rm(f, 1690, -0.3, 0.003) }],
  36: [{ f: 1762, s: () => ({ pos: [0, 1.8, 2] as V3, look: [0, 2, -10] as V3, fov: 55, roll: 0.04 }) }],
  37: [{ f: 1807, s: (f) => slide(f, 1807, 1874, [OW + 2, 1.8, -2], [OW + 2, 2.2, 6], [OW + 2, 2, -6], [OW + 2, 2, -6], { fov: 42, roll: 0.02 }) },
    { f: 1874, cut: true, s: (f) => dolly([OW + 1, 1.8, 1.5], [OW + 1, 1.9, -3], SQ(f, 1874, 0.002), { fov: 28, roll: 0 }) }],
};

// impact kicks: image offset flips sign every frame, decays to 0 over 7 f
const KICKS: [number, number][] = [[22.26, 0.9], [26.78 - 0.0, 0.0], [20.9, 0.5], [54.98, 0.9]];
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
for (const id of [1, 2, 3, 5, 6, 7, 8, 9, 10, 11, 13, 17, 18, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 37]) HUD_D[id] = 3.6;
for (const id of [2, 9, 10, 13, 17, 22, 31, 33, 34, 35]) HUD_D[id] = 2.8;
HUD_D[36] = 3.6; HUD_D[4] = 18; HUD_D[12] = 18; HUD_D[15] = 5; HUD_D[16] = 5; // B3: cards well in front of the slab (they were clipped by its rolled lip)
export type Dof = { cInf: number; dist?: number };
export const dofAt = (id: number): Dof => (HUD_D[id] ? { cInf: 3, dist: HUD_D[id] } : { cInf: 4 });
void [lin, ease];
