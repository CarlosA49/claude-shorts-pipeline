// Timeline of "He Found Lead in Everything" (Track A): 29 shots timed to productions/tracka-lead/voice/words.json (58.00 s of voice,
// 1752 frames = voice + 12 frame tail). Every cut sits on a word start. Camera grammar as in the RatBounty prototype.
// Five places far apart in one world: lab (x 0), clean room (x 100), outdoors (cool: ship at x 200, ice field at x 260),
// street (x 300), office (x 400).
export const FPS = 30;
export const TOTAL = 1752;
export type V3 = [number, number, number];
import type { Light } from "./lights";
export type { Light };

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 3;
export const lin = (pts: [number, number][], x: number) => {
  if (x <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
  }
  return pts[pts.length - 1][1];
};

// ---------------- places (metres) ----------------
export const XI2 = 274;
export const XL = 0, XC = 100, XO = 200, XI = 260, XS = 300, XF = 400;
export const BACK = -4.85;                       // back wall of the lab / clean room is at z -5
export const SCI_LAB: V3 = [0.9, 0, -3.4];       // the scientist in the lab
export const BOARD: V3 = [2.5, 2.0, BACK];       // dial board
export const READ: V3 = [-0.7, 1.95, BACK];      // spectrometer readout
export const VIAL: V3 = [-0.25, 1.3, -4.55];     // the vial on the bench
export const WIN_L: V3 = [-3.4, 2.0, -4.8];      // lab window (back wall, left)
export const WIN_C: V3 = [XC - 0.9, 2.0, -4.95]; // clean-room window centre
export const SILL_C: V3 = [XC - 0.9, 1.0, -4.8]; // ROCK on the sill
export const GLOBE: V3 = [XC, 2.05, -3.5];
export const PUMP: V3 = [XS - 0.8, 0, -8];       // petrol pump (front faces +z)
export const CAR: V3 = [XS + 1.8, 0, -8.2];
export const DESK: V3 = [XF, 0, -2.0];
export const SEAT: V3 = [XF, 0, -2.95];

// ---------------- shots ----------------
export type Loc = "lab" | "clean" | "cool" | "street" | "office";
export type ShotDef = { id: number; a: number; b: number; loc: Loc; light: Light };
const cuts = [0, 59, 120, 188, 243, 293, 365, 421, 484, 547, 572, 687, 735, 783, 836, 878, 914, 989, 1034, 1111, 1160, 1238, 1297, 1363, 1429, 1532, 1586, 1664, 1696, TOTAL];
const LOCS: Loc[] = ["lab", "lab", "lab", "lab", "lab", "lab", "lab", "clean", "clean", "clean", "clean", "clean", "clean", "clean", "street", "cool", "cool", "cool", "cool", "cool",
  "street", "office", "office", "street", "street", "street", "clean", "street", "clean"];
const LIGHT_OF: Record<Loc, Light> = { lab: "lab", clean: "clean", cool: "cool", street: "street", office: "office" };
const LIGHT_OVER: Record<number, Light> = { 26: "clear", 28: "clear" };
export const SHOTS: ShotDef[] = cuts.slice(0, -1).map((a, i) => ({ id: i + 1, a, b: cuts[i + 1], loc: LOCS[i], light: LIGHT_OVER[i + 1] ?? LIGHT_OF[LOCS[i]] }));
export const lightAt = (id: number, _f: number): Light => SHOTS[id - 1].light;
export const locAt = (id: number, _f: number): Loc => SHOTS[id - 1].loc;
/** 8-frame dissolves at location changes (shot id -> frames centred on its first frame) */
export const XFADE: Record<number, number> = { 8: 8, 15: 8, 16: 8, 21: 8, 22: 8, 24: 8, 27: 8, 28: 8 };

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- story beats (seconds, from words.json) ----------------
export const T = (f: number) => f / FPS;
export const NEEDLE2 = 2.3;          // needle slams past LEAD on "lead" (2.32)
export const DOTS5 = 8.3;            // grey dots start falling into the vial ("loaded" 8.11)
export const DUST6 = 10.0;           // dust specks leave the window ("lead was getting in" 10.07)
export const BANNER11 = 21.6;        // banner unfurls on "billion" (21.74)
export const SLAB12 = 22.9;          // slab lands on "a number" (22.90)
export const DIP16 = 29.6;           // bottle goes down the rope ("tested the ocean" 29.42)
export const SLAP22 = 42.0;          // suit slaps the desk on "pushed" (42.04)
export const SNATCH23 = 44.5;        // envelope snatched away ("money" 43.90 .. "paid" 44.25)
export const FLIP24 = 46.4;          // LEADED flips to UNLEADED ("petrol" 46.42)
export const STAMP25 = 48.6;         // BANNED stamp lands ("banned" 48.60)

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
/** exponential push-in factor: rate per frame, optional punch (faster for n frames on a key word) */
const pushK = (f: number, f0: number, rate: number, punch = 0, n = 35) => {
  const x = Math.max(0, f - f0);
  let s = rate * x;
  if (punch > rate) for (let i = 0; i < Math.min(x, n); i++) s += (punch - rate) * Math.max(0, Math.min(1, (i + 0.5) / 8, (n - i - 0.5) / 8));
  return Math.exp(-s);
};
const dolly = (pos: V3, look: V3, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k], look, ...rest });
const zoom = (pos: V3, look: V3, fov: number, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos, look, fov: (360 / Math.PI) * Math.atan(Math.tan((fov * Math.PI) / 360) * k), ...rest });
const lerp3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
/** straight move from a to b between frames f0 and f1 (eased), with the look target moving the same way */
const slide = (f: number, f0: number, f1: number, p0: V3, p1: V3, l0: V3, l1: V3, rest: Partial<Cam> = {}): Shot => {
  const k = smooth((f - f0) / (f1 - f0));
  return { pos: lerp3(p0, p1, k), look: lerp3(l0, l1, k), ...rest };
};
/** linear (constant speed) move, for tracking shots */
const track = (f: number, f0: number, f1: number, p0: V3, p1: V3, l0: V3, l1: V3, rest: Partial<Cam> = {}): Shot => {
  const k = clamp01((f - f0) / (f1 - f0));
  return { pos: lerp3(p0, p1, k), look: lerp3(l0, l1, k), ...rest };
};

// 1 hook: scientist holds ROCK up, dial board at the right edge; tilt levels in 4 frames, slow push
const S1a = (f: number) => dolly([XL + 1.55, 1.5, 1.2], [XL + 1.55, 1.3, -3.9], pushK(f, 0, 0.004), { fov: 50, roll: 0.1 * (1 - smooth(f / 4)) });
// 2 push to the dial: the needle slams over LEAD
const S2a = (f: number) => slide(f, 59, 108, [XL + 1.6, 1.5, 0.6], [XL + 2.2, 1.7, -0.9], [XL + 1.5, 1.4, -3.4], [XL + 2.2, 1.8, BACK], { fov: 48, roll: 0.02 });
// 3 rock in the clamp (macro), slow slide
const S3a = (f: number) => slide(f, 120, 188, [XL - 0.1, 1.5, -0.1], [XL + 0.6, 1.5, -0.3], [XL + 0.3, 1.4, -4.2], [XL + 0.3, 1.4, -4.2], { fov: 38 });
// 4 readout bars overshoot, scientist scratches his head
const S4a = (f: number) => dolly([XL - 0.4, 1.65, -0.2], [XL - 0.4, 1.6, BACK], pushK(f, 188, 0.003), { fov: 50, roll: 0.03 });
// 5 vial insert
const S5a = (f: number) => dolly([XL, 1.55, -1.3], [XL - 0.05, 1.5, -4.3], pushK(f, 243, 0.005), { fov: 36 });
// 6 slide from the window to the vial, dust follows
const S6a = (f: number) => track(f, 293, 365, [XL - 3.2, 1.7, -0.8], [XL - 0.5, 1.5, -1.4], [XL - 3.2, 1.9, BACK], [XL - 0.25, 1.35, -4.5], { fov: 46 });
// 7 scale with feather and flour
const S7a = (f: number) => slide(f, 365, 421, [XL + 0.2, 1.3, 0.7], [XL + 0.3, 1.7, 1.6], [XL + 0.2, 1.2, -4.0], [XL + 0.2, 1.6, -4.0], { fov: 46 });
// 8 clean room: the door, the gown walks in
const S8a = (f: number) => slide(f, 421, 484, [XC + 1.0, 1.5, 0.4], [XC + 1.6, 1.5, -0.6], [XC + 2.9, 1.2, -4.0], [XC + 2.0, 1.15, -3.3], { fov: 50 });
// 9 flask drip
const S9a = (f: number) => dolly([XC + 0.2, 1.5, -1.0], [XC + 0.2, 1.45, -4.2], pushK(f, 484, 0.004), { fov: 38 });
// 10 face, thumbs up
const S10a = (f: number) => dolly([XC + 0.2, 1.85, -0.9], [XC + 0.2, 1.75, -3.2], pushK(f, 547, 0.004), { fov: 36 });
// 11 globe orbit
const S11a = (f: number) => { const a = -0.4 + 0.8 * clamp01((f - 572) / 115); return { pos: [XC + Math.sin(a) * 5.0, 1.8, -3.5 + Math.cos(a) * 5.0] as V3, look: [XC, 1.55, -3.5] as V3, fov: 46 }; };
// 12 slab, low angle push
const S12a = (f: number) => dolly([XC - 0.3, 0.7, 0.8], [XC, 1.25, -3.5], pushK(f, 687, 0.004), { fov: 48 });
// 13 window haze, ROCK on the sill
const S13a = (f: number) => slide(f, 735, 783, [XC - 0.8, 1.5, 0.0], [XC - 0.8, 1.5, -1.2], [XC - 0.8, 1.85, BACK], [XC - 0.8, 1.85, BACK], { fov: 46 });
// 14 vial with a speck, question mark
const S14a = (f: number) => dolly([XC + 0.6, 1.7, 0.3], [XC + 0.6, 1.65, -3.4], pushK(f, 783, 0.003), { fov: 38 });
// 15 street from high above, down toward the road
const S15a = (f: number) => slide(f, 836, 878, [XS + 1, 24, 12], [XS + 1.5, 11, 4], [XS, 0, -30], [XS, 0, -20], { fov: 55 });
// 16 ship deck, then the ocean cutaway
const S16a = (f: number) => slide(f, 878, 914, [XO + 1.4, 2.6, 0.3], [XO + 1.0, 1.7, -0.6], [XO - 1.2, 1.5, -5.0], [XO - 1.2, 1.4, -5.0], { fov: 46 });
const S17a = (f: number) => dolly([XO + 20, 1.7, -1.2], [XO + 20, 1.7, -6.0], pushK(f, 914, 0.002), { fov: 42 });
// 18 ice drill, tilt up the core
const S18a = (f: number) => slide(f, 989, 1034, [XI + 1.0, 0.8, 1.6], [XI + 0.9, 1.0, 1.2], [XI + 0.4, 1.0, -5.0], [XI + 0.4, 1.9, -5.0], { fov: 54 });
// 19 ice core macro slide
const S19a = (f: number) => track(f, 1034, 1111, [XI2 - 1.4, 1.2, -1.6], [XI2 + 1.4, 1.2, -1.6], [XI2 - 1.4, 1.2, -4.5], [XI2 + 1.4, 1.2, -4.5], { fov: 40 });
// 20 bar chart in the snow
const S20a = (f: number) => dolly([XI2 + 0.2, 1.4, 0.7], [XI2, 1.4, -3.9], pushK(f, 1111, 0.003), { fov: 46 });
// 21 pump: crane down from the sign to the nozzle
const S21a = (f: number) => slide(f, 1160, 1238, [XS + 0.5, 2.3, -0.6], [XS + 0.3, 1.6, -1.8], [XS + 0.2, 2.2, -7.8], [XS + 0.2, 1.1, -7.8], { fov: 50 });
// 22 office, the suit
const S22a = (f: number) => dolly([XF + 0.35, 1.6, 1.0], [XF, 1.25, -2.6], pushK(f, 1238, 0.003), { fov: 42, roll: 0.03 });
// 23 envelope two-shot
const S23a = (f: number) => dolly([XF, 1.5, 1.7], [XF, 1.4, -2.2], pushK(f, 1297, 0.003), { fov: 44 });
// 24 sign flip: whip to the sign
const S24a = (f: number) => {
  const k = easeOut((f - 1363) / 9), look = lerp3([XS - 3.0, 1.5, -8], [XS - 0.8, 2.3, -8], k);
  return dolly([XS - 0.3, 1.9, -2.6], look, pushK(f, 1363, 0.003), { fov: 46 });
};
// 25 calendar + stamp, pull back to the row of pumps
const S25a = (f: number) => slide(f, 1429, 1532, [XS - 0.8, 1.9, -3.0], [XS - 0.2, 2.6, 2.0], [XS - 0.8, 1.9, -6.5], [XS - 0.5, 1.5, -8], { fov: 46 });
// 26 test tube and the kid
const S26a = (f: number) => dolly([XS + 0.55, 1.2, -1.4], [XS + 0.55, 1.15, -4.9], pushK(f, 1532, 0.003), { fov: 46, roll: -0.03 });
// 27 clean room bench, ROCK in the foreground
const S27a = (f: number) => slide(f, 1586, 1664, [XC + 0.4, 1.55, -0.1], [XC + 0.4, 2.0, 1.6], [XC + 0.4, 1.35, -4.4], [XC + 0.4, 1.45, -4.2], { fov: 42 });
// 28 clear street, no haze
const S28a = (f: number) => slide(f, 1664, 1696, [XS, 1.4, 8], [XS, 2.0, 9.5], [XS, 3.2, -40], [XS, 3.8, -40], { fov: 50 });
// 29 snap zoom on ROCK, hold
const S29a = (f: number) => {
  const k = easeOut((f - 1696) / 8);
  return dolly([XC - 0.9, 1.25, -2.4], [XC - 0.9, 1.15, -4.8], pushK(f, 1704, 0.002), { fov: 70 - 30 * k });
};

const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1a }], 2: [{ f: 59, s: S2a }], 3: [{ f: 120, s: S3a }], 4: [{ f: 188, s: S4a }], 5: [{ f: 243, s: S5a }], 6: [{ f: 293, s: S6a }], 7: [{ f: 365, s: S7a }],
  8: [{ f: 421, s: S8a }], 9: [{ f: 484, s: S9a }], 10: [{ f: 547, s: S10a }], 11: [{ f: 572, s: S11a }], 12: [{ f: 687, s: S12a }], 13: [{ f: 735, s: S13a }], 14: [{ f: 783, s: S14a }],
  15: [{ f: 836, s: S15a }], 16: [{ f: 878, s: S16a }], 17: [{ f: 914, s: S17a }], 18: [{ f: 989, s: S18a }], 19: [{ f: 1034, s: S19a }], 20: [{ f: 1111, s: S20a }],
  21: [{ f: 1160, s: S21a }], 22: [{ f: 1238, s: S22a }], 23: [{ f: 1297, s: S23a }], 24: [{ f: 1363, s: S24a }], 25: [{ f: 1429, s: S25a }], 26: [{ f: 1532, s: S26a }],
  27: [{ f: 1586, s: S27a }], 28: [{ f: 1664, s: S28a }], 29: [{ f: 1696, s: S29a }],
};

// impact kicks: image offset flips sign every frame, decays to 0 over 7 f
const KICKS: [number, number][] = [
  [NEEDLE2, 0.9], [SLAB12, 1.1], [SLAP22, 1.0], [STAMP25, 1.3], [BANNER11, 0.4],
];
export const kickAt = (t: number) => {
  let a = 0;
  for (const [t0, g] of KICKS) {
    const n = Math.floor((t - t0) * FPS + 1e-6);
    if (n >= 0 && n < 7) a += g * (n % 2 ? -1 : 1) * (1 - n / 7) ** 1.5;
  }
  return a;
};
/** gentle handheld drift on every shot (angular, so it is the same fraction of the frame at any distance): no hold is ever fully
 *  still. About 0.7 % of the frame height sideways and 0.5 % up, plus 0.2 degrees of roll, with periods of 3-5 s. */
const drift = (id: number, f: number) => {
  const t = f / FPS, p = id * 1.7;
  return { x: Math.sin(t * 1.35 + p) + 0.5 * Math.sin(t * 2.3 + 2 * p), y: Math.sin(t * 1.05 + 1.3 * p) + 0.4 * Math.sin(t * 1.9 + p), r: Math.sin(t * 0.9 + 0.7 * p) };
};
export const camAt = (id: number, f: number): Cam => {
  const c0 = run(CAMS[id], f), a = kickAt(T(f)), w = drift(id, f);
  let c: Cam = c0;
  {
    const d: V3 = [c0.look[0] - c0.pos[0], c0.look[1] - c0.pos[1], c0.look[2] - c0.pos[2]];
    const L = Math.hypot(...d), h = Math.hypot(d[0], d[2]) || 1;
    const m = Math.tan((c0.fov * Math.PI) / 360) * L;
    c = { ...c0, look: [c0.look[0] - (d[2] / h) * m * 0.007 * w.x, c0.look[1] + m * 0.005 * w.y, c0.look[2] + (d[0] / h) * m * 0.007 * w.x], roll: c0.roll + 0.0035 * w.r };
  }
  if (!a) return c;
  const d: V3 = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]];
  const L = Math.hypot(...d), h = Math.hypot(d[0], d[2]) || 1;
  const m = (3 / 640) * Math.tan((c.fov * Math.PI) / 360) * L * a;
  return { ...c, look: [c.look[0] - (d[2] / h) * m, c.look[1] + 0.6 * m, c.look[2] + (d[0] / h) * m], roll: c.roll + a * 0.004 };
};
export const keyEnd = (id: number, f: number) => {
  let e = 0;
  for (const k of CAMS[id]) if (f >= k.f) e = k.f + (k.cut ? 0 : k.dur ?? 24);
  return Math.max(f, e);
};

// ---------------- lens ----------------
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const DOF: Dof[] = [
  { f: 0, cInf: 8 }, { f: 59, cInf: 8 }, { f: 120, cInf: 14 }, { f: 188, cInf: 8 }, { f: 243, cInf: 14 }, { f: 293, cInf: 8 }, { f: 365, cInf: 10 }, { f: 421, cInf: 8 },
  { f: 484, cInf: 14 }, { f: 547, cInf: 10 }, { f: 572, cInf: 6 }, { f: 687, cInf: 8 }, { f: 735, cInf: 8 }, { f: 783, cInf: 12 }, { f: 836, cInf: 3 }, { f: 878, cInf: 6 },
  { f: 914, cInf: 6 }, { f: 989, cInf: 6 }, { f: 1034, cInf: 12 }, { f: 1111, cInf: 8 }, { f: 1160, cInf: 8 }, { f: 1238, cInf: 8 }, { f: 1297, cInf: 8 }, { f: 1363, cInf: 8 },
  { f: 1429, cInf: 8 }, { f: 1532, cInf: 10 }, { f: 1586, cInf: 8 }, { f: 1664, cInf: 4 }, { f: 1696, cInf: 12 },
];
export const dofAt = (f: number) => {
  let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  const d = DOF[i], p = DOF[Math.max(0, i - 1)];
  const k = d.dur ? Math.min(1, (f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};
export const focusAt = (id: number, f: number): V3 => {
  const d = dofAt(f);
  return d.focus ? d.focus(f) : camAt(id, f).look;
};
