// Timeline of "The Bounty That Bred Rats" (Track A prototype): 27 shots timed to productions/tracka-proto1/voice/words.json
// (58.74 s of voice, 59.17 s of picture). Every cut sits on a word start (storyboard times re-derived from the real words).
// Camera grammar from the golf / bridge shorts: slow push-ins on every hold, smootherstep glides, hard cuts on big reframes,
// flip-sign kicks on impacts, snap zooms on the key words. Four places far apart in one world:
//   street (Old Quarter, x = 0), office (x = 300), sewer (x = 600), farm (x = 900).
export const FPS = 30;
export const TOTAL = 1775;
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

// ---------------- places (world layout, metres) ----------------
export const O1 = 300, O2 = 600, O4 = 900;               // x offsets of office, sewer, farm
// street: runs along z, houses at |x| = 3.8; the tail counter faces +z (customers) with the Official behind it
export const CTR: V3 = [-1.4, 0, -10];                   // counter centre
export const CTR_TOP = 0.95;
export const OFF3: V3 = [-1.45, 0, -11.15];              // the Official behind the counter
export const STUMP3: V3 = [-0.95, CTR_TOP, -10.0];       // Stump on the counter
export const JAR3: V3 = [-2.15, CTR_TOP, -10.0];         // jar of tails
export const POSTER: V3 = [-3.78, 1.55, -3.85];           // "OPEN TO ALL" on the left row
export const BOX3: V3 = [-3.05, 0, -4.0];                // the box the Official stands on
export const TERR_Y = 5.8;                               // rooftop terrace floor
export const TERR: V3 = [-4.75, TERR_Y, -14.0];          // the Official with the spyglass
export const FRUIT: V3 = [2.4, 0, -27];                  // fruit stall
// office (local coordinates + O1)
export const DESK1: V3 = [O1, 0, -2.0];
export const SEAT1: V3 = [O1, 0, -2.95];                 // the Official's chair
export const DRAIN1: V3 = [O1 + 0.75, 0, -0.15];         // floor drain
export const STAND1: V3 = [O1 + 0.1, 0, -0.5];           // where he stands in shots 6 and 26
export const MAP1: V3 = [O1, 1.95, -3.78];               // wall map
// sewer (local + O2): tunnel along -z, ledges at |x| 1.3, ledge top y 0.45
export const SHAFT2: V3 = [O2, 0, -4];                   // grate shaft + ladder
export const BOARDP2: V3 = [O2 - 1.5, 0, -28];           // pillar with the tally board
export const PIPE2: V3 = [O2 - 1.9, 0.95, -52];          // big pipe mouth the rats run into (shot 5)
// farm
export const GATE4: V3 = [O4, 0, 0];
export const TABLE4: V3 = [O4, 0, -3.0];                   // trestle with the wire boxes
export const CAGE4: V3 = [O4 - 2.6, 0, -8.2];
export const STRAW4: V3 = [O4 + 2.8, 0, -8.6];
export const BUCKET4: V3 = [O4 - 0.2, 0, -8.0];
export const HUTCH_Z = [-12.5, -16, -19.5];

// ---------------- shots ----------------
export type Loc = "street" | "office" | "sewer" | "farm";
export type ShotDef = { id: number; a: number; b: number; loc: Loc; light: Light };
const cuts = [0, 70, 155, 198, 249, 321, 373, 427, 475, 532, 581, 652, 695, 734, 821, 898, 976, 1069, 1131, 1193, 1239, 1310, 1376, 1476, 1563, 1624, 1679, TOTAL];
const LOCS: Loc[] = ["street", "street", "office", "sewer", "sewer", "office", "sewer", "sewer", "sewer", "sewer", "office", "sewer", "street", "street", "street", "street", "street",
  "farm", "farm", "farm", "farm", "farm", "farm", "street", "office", "office", "street"];
const LIGHT_OF: Record<Loc, Light> = { street: "street", office: "office", sewer: "sewer", farm: "dusk" };
export const SHOTS: ShotDef[] = cuts.slice(0, -1).map((a, i) => ({ id: i + 1, a, b: cuts[i + 1], loc: LOCS[i], light: LIGHT_OF[LOCS[i]] }));
/** shot 5 runs through a pipe from the tunnel into the office floor drain */
export const CUT5 = 289;
export const lightAt = (id: number, f: number): Light => (id === 5 && f >= CUT5 ? "office" : SHOTS[id - 1].light);
export const locAt = (id: number, f: number): Loc => (id === 5 && f >= CUT5 ? "office" : SHOTS[id - 1].loc);
/** 8-frame dissolves at location / time changes (shot id -> frames centred on its first frame) */
export const XFADE: Record<number, number> = { 3: 8, 7: 8, 11: 8, 18: 8, 22: 8, 24: 8, 25: 8 };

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
/** hook: the tail lifts, coin drops into the palm on "cent" */
export const COIN2 = 2.89;
export const FLOOD6 = 11.62, ZOOM6 = 11.67;           // green flood + snap zoom (word "plague" starts 11.722)
export const COIN8 = 14.95;                            // clink into the cup ("paid" 15.01)
export const BOARD10 = [17.75, 18.5];                  // whip lands, numerals roll up and stop ("thousand" 18.49)
export const STAMP14 = 26.28;                          // stamp lands on "tail" (26.35)
export const SPY15 = [27.8, 28.7];                     // spyglass slides out ("officials spotted")
export const MACRO16 = 31.4;                           // dive into the macro on "no" (31.46)
export const COIN17 = 34.6;                            // coin pops over the dead rat on "pays" (34.69)
export const POP18 = 36.8;                             // six tiny rats pop out on "more rats"
export const SNIP20 = 40.3;                            // shears close on "snipped" (40.39)
export const STAMP25 = 53.2;                           // CANCELLED lands on "cancelled" (53.28)
export const FLOOD26 = 54.1, STEAM26 = 55.15;          // purple flood ("making"), steam ("worse" 55.2)
export const SNAP27 = 58.05;                           // snap zoom on "make" (58.12)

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

// 1 hook: the tail counter, tilted, levels in 4 frames, then pushes toward the Official (tail at the right edge, Stump on the counter)
const S1_P: V3 = [-0.55, 1.8, -8.15], S1_L: V3 = [-1.3, 1.12, -11.3];
const S1a = (f: number) => dolly(S1_P, S1_L, pushK(f, 0, 0.0042), { fov: 44, roll: 0.1 * (1 - smooth(f / 4)) });
// 2 coin macro (behind the counter, looking down the queue), then a long pull-back and rise down the queue
const PALM2: V3 = [0.42, 1.12, -9.25];
const S2a = (f: number) => dolly([0.38, 1.18, -10.95], PALM2, pushK(f, 70, 0.004), { fov: 38 });
const S2b = (f: number) => {
  // pull straight back first (between the counter's posts at x -3.7 / 0.9, clear of the awning edge at z -10.9), rise last:
  // rising early swept the lens through the counter awning and its posts (read as a render bug)
  const c = slide(f, 90, 150, [0.38, 1.18, -10.95], [-0.4, 4.4, -13.4], PALM2, [0.0, 1.0, -3.0], { fov: 50 });
  const z = -10.95 + (-13.4 + 10.95) * smooth((f - 90) / 30);
  const y = 1.18 + (4.4 - 1.18) * smooth((f - 124) / 26);
  return { ...c, pos: [c.pos[0], y, z] as V3 };
};
// 3 office: the Official stares at the map, sweat pops
const S3a = (f: number) => dolly([O1 + 0.55, 1.5, 0.5], [O1 - 0.05, 1.25, -3.0], pushK(f, 155, 0.0034), { fov: 42, roll: 0.045 });
// 4 grate: top-down over the street slab, then a dive through the grate into the tunnel
const SX4 = O2 - 1.07;
const S4a = (f: number) => ({ pos: [SX4, 8.6 - 0.02 * (f - 198), SHAFT2[2] + 0.2] as V3, look: [SX4, 4.0, SHAFT2[2] + 0.05] as V3, fov: 62 });
const S4b = (f: number) => slide(f, 211, 244, [SX4, 7.0, SHAFT2[2] + 0.2], [SX4 + 0.3, 1.5, SHAFT2[2] + 1.6], [SX4, 4.0, SHAFT2[2] + 0.05], [O2, 1.35, -14], { fov: 78 });
const S4c = (f: number) => dolly([SX4 + 0.3, 1.5, SHAFT2[2] + 1.6], [O2, 1.35, -14], pushK(f, 244, 0.004), { fov: 62 });
// 5 rats on the ledge highway (side track, ends in a pipe mouth) -> out of the office floor drain
const S5a = (f: number) => track(f, 249, CUT5, [O2 - 0.3, 0.75, -33], [O2 - 0.35, 0.8, -43], [O2 - 1.3, 0.55, -39], [O2 - 1.5, 0.65, -49], { fov: 64 });
const S5b = (f: number) => slide(f, CUT5, 321, [DRAIN1[0] + 0.2, 0.35, 1.5], [DRAIN1[0] + 0.7, 0.7, 2.7], [DRAIN1[0], 0.02, -0.12], [STAND1[0] + 0.05, 0.55, -0.4], { fov: 62 });
// 6 the Official's face floods green on "plague": wide-ish, then a snap zoom
const S6_P: V3 = [O1 + 0.45, 1.72, 3.3], S6_L: V3 = [O1 + 0.35, 0.95, -0.4];
const S6a = (f: number) => dolly(S6_P, S6_L, pushK(f, 321, 0.003), { fov: 48 });
const S6b = (f: number) => ({ pos: [O1 + 0.2, 1.62, 2.0] as V3, look: [STAND1[0] + 0.12, 1.3, -0.4] as V3, fov: 28 * pushK(f, 350, 0.0025), roll: 0.05 });
// 7 the Catcher goes down the ladder and into the tunnel
const S7a = (f: number) => slide(f, 373, 405, [O2 + 0.9, 1.25, -1.8], [O2 + 0.7, 1.0, -2.5], [O2 - 1.22, 3.2, -4.5], [O2 - 1.22, 1.0, -4.6], { fov: 52, roll: 0.03 });
const S7b = (f: number) => dolly([O2 + 0.75, 0.85, -10.6], [O2 - 1.3, 1.1, -8.4], pushK(f, 405, 0.003), { fov: 46, roll: -0.04 });
// 8 coin into the tin cup (macro)
const CUP8: V3 = [O2 - 0.9, 1.1, -12.6];
const S8a = (f: number) => dolly([O2 + 0.25, 1.15, -10.9], CUP8, pushK(f, 427, 0.006), { fov: 34 });
// 9 the row of ten catchers (slide along the ledge)
const S9a = (f: number) => track(f, 475, 532, [O2 + 0.95, 1.25, -12.6], [O2 + 0.95, 1.25, -21.0], [O2 - 1.3, 1.25, -15.4], [O2 - 1.3, 1.25, -23.8], { fov: 52, roll: 0.03 });
// 10 whip to the tally board on the pillar
const S10a = (f: number) => ({ pos: [O2 + 0.55, 1.42, -24.6] as V3, look: lerp3([O2 - 1.3, 1.25, -23.4], [BOARDP2[0], 1.45, BOARDP2[2]], easeOut((f - 532) / 6)), fov: 40 });
const S10b = (f: number) => dolly([O2 + 0.55, 1.42, -24.6], [BOARDP2[0], 1.45, BOARDP2[2]], pushK(f, 538, 0.004), { fov: 40, roll: -0.03 });
// 11 office: the Official reclines, feet up, ledger in hand
const S11a = (f: number) => {
  const a = -0.35 + 0.0016 * (f - 581);
  return dolly([O1 + 0.4 + Math.sin(a) * 1.4, 1.3, 0.6 - 0.1 * Math.cos(a)], [O1 + 0.05, 1.0, -2.95], pushK(f, 581, 0.002), { fov: 42, roll: 0.03 });
};
// 12 the swarm rolls toward the lens; the lens whips away along the tunnel
const S12a = (f: number) => track(f, 652, 695, [O2 + 0.2, 0.95, -49], [O2 + 0.1, 1.15, -63], [O2, 0.9, -33], [O2, 1.0, -36], { fov: 40 + 16 * smooth((f - 652) / 40) });
// 13 poster "OPEN TO ALL": push in on the poster, tilt up
const S13a = (f: number) => slide(f, 695, 734, [-0.35, 1.45, -1.2], [-0.9, 1.5, -2.3], [POSTER[0], 1.3, POSTER[2] - 0.45], [POSTER[0], 1.7, POSTER[2] - 0.55], { fov: 48, roll: 0.035 });
// 14 low run behind the crowd toward the counter, then a tight push on the counter (stamp lands on "tail")
const S14a = (f: number) => track(f, 734, 782, [0.2, 0.7, 3.4], [-0.9, 0.9, -5.2], [-0.8, 1.05, -9.0], [-1.3, 1.1, -9.9], { fov: 50 });
const S14b = (f: number) => dolly([-1.25, 1.55, -7.6], [-1.3, 0.95, -10.0], pushK(f, 782, 0.004, 0.008, 20), { fov: 36, roll: 0.03 });
// 15 the Official on the rooftop terrace raises a spyglass
const S15a = (f: number) => dolly([-1.9, TERR_Y + 1.55, -12.0], [TERR[0] + 0.2, TERR_Y + 1.35, TERR[2]], pushK(f, 821, 0.003), { fov: 42, roll: 0.02 });
// 16 spyglass view down the street, crane down, dive into the macro on Stump
const S16a = (f: number) => slide(f, 898, 940, [-3.5, TERR_Y + 1.4, -13.0], [-0.7, 0.75, -23.2], [0.6, 0.5, -26.0], [0.9, 0.12, -25.6], { fov: 30 });
export const RAT16: V3 = [0.6, 0.46, -25.5];  // the rump of Stump in the macro
const S16b = (f: number) => dolly([0.0, 0.6, -24.3], RAT16, pushK(f, 944, 0.004), { fov: 34 });
// 17 the Catcher thinks, close; the dead rat and one coin
const S17a = (f: number) => dolly([4.5, 1.5, -15.6], [4.0, 1.45, -18.3], pushK(f, 976, 0.0028), { fov: 36, roll: 0.025 + 0.012 * Math.sin(f * 0.17) });
// 18 farm: the cage opens, Stump runs free, six tiny rats pop out of the straw
const S18a = (f: number) => {
  const k = smooth((f - 1069) / 62), d = smooth((f - 1075) / 40), m = smooth((f - 1075) / 40);
  // the look target drops and slides toward the mound so the baby rats pop out at y 0.30-0.52 of the frame (above the caption band)
  const look: V3 = [lerp3([CAGE4[0] + 0.5, 0.65, CAGE4[2]], [STRAW4[0] - 0.2, 0.5, STRAW4[2]], k)[0] - 0.3 * m, 0.65 + (0.5 - 0.65) * k - 0.95 * d, lerp3([CAGE4[0] + 0.5, 0.65, CAGE4[2]], [STRAW4[0] - 0.2, 0.5, STRAW4[2]], k)[2]];
  return { pos: lerp3([O4 - 1.2, 1.1, -4.8], [O4 + 1.6, 1.25, -5.2], k), look, fov: 52, roll: 0.03 };
};
// 19 the row of wire boxes (slide), snap macro on one tail with a coin
const S19a = (f: number) => track(f, 1131, 1163, [O4 - 4.6, 0.95, -0.9], [O4 - 0.5, 1.0, -0.9], [O4 - 4.0, 0.8, TABLE4[2]], [O4 + 1.0, 0.8, TABLE4[2]], { fov: 58 });
export const TAIL19: V3 = [O4 + 0.9, 1.05, -1.95];
const S19b = (f: number) => dolly([O4 + 0.9, 1.0, -0.5], TAIL19, pushK(f, 1164, 0.004), { fov: 32 });
// 20 shears snip a tail (macro)
const SHEAR20: V3 = [O4 + 0.3, 1.05, -8.0];
const S20a = (f: number) => dolly([O4 + 0.3, 1.05, -6.25], SHEAR20, pushK(f, 1193, 0.004), { fov: 36 });
// 21 the Catcher lets the rat go and waits on a bucket
const S21a = (f: number) => slide(f, 1239, 1285, [O4 - 1.6, 0.8, -5.6], [O4 + 0.9, 1.1, -6.0], [CAGE4[0] + 0.3, 0.7, CAGE4[2]], [BUCKET4[0] + 0.2, 0.85, BUCKET4[2]], { fov: 46 });
const S21b = (f: number) => dolly([O4 + 0.9, 1.1, -6.0], [BUCKET4[0] + 0.2, 0.85, BUCKET4[2]], pushK(f, 1285, 0.002), { fov: 46, roll: 0.02 });
// 22 the Inspector at the farm gate
const S22a = (f: number) => dolly([O4 - 0.4, 1.4, 5.8], [O4 + 0.25, 1.35, 1.1], pushK(f, 1310, 0.003), { fov: 40, roll: 0.03 + 0.012 * Math.sin(f * 0.21) });
// 23 rise over the wall to the hutches, then drop to the rats
const S23a = (f: number) => slide(f, 1376, 1425, [O4 - 0.4, 1.4, 2.8], [O4 - 3.2, 6.4, -2.0], [O4 + 0.4, 0.9, -9.0], [O4 + 0.6, 0.8, -15.0], { fov: 54 });
const S23b = (f: number) => dolly([O4 + 2.9, 0.95, HUTCH_Z[0] + 2.7], [O4 + 3.25, 0.5, HUTCH_Z[0] + 0.1], pushK(f, 1425, 0.003), { fov: 36, roll: -0.03 });
// 24 the counter buried under a mountain of tails, crane up to a street full of tailless rats
const S24a = (f: number) => slide(f, 1476, 1550, [-1.0, 1.15, -7.4], [-0.2, 9.0, 3.0], [-1.4, 1.15, -10.2], [0.0, 0.5, -16.0], { fov: 46 });
// 25 CANCELLED stamp insert
const STAMP_C: V3 = [O1 + 0.05, 1.1, -1.2];
const S25a = (f: number) => dolly([O1 + 0.05, 1.12, 1.2], STAMP_C, pushK(f, 1563, 0.004), { fov: 38 });
// 26 the Official floods purple; the Inspector hands a report
const S26a = (f: number) => dolly([O1 + 0.55, 1.45, 2.3], [O1 + 0.55, 1.3, -0.6], pushK(f, 1624, 0.004), { fov: 42, roll: 0.04 - 0.045 * smooth((f - 1630) / 8) });
// 27 pull back from the jar, snap zoom on Stump (the opening frame again)
const S27a = (f: number) => slide(f, 1679, 1738, [-1.95, 1.3, -8.95], [-0.8, 1.72, -7.7], [JAR3[0], 1.3, JAR3[2]], [-1.2, 1.0, -10.9], { fov: 36 });
const S27b = (f: number) => {
  const k = easeOut((f - 1741) / 8), c = pushK(f, 1742, 0.0016);
  const P0: V3 = [-0.55, 1.6, -8.5], L0: V3 = [-1.0, 0.98, -10.4], P1: V3 = [-0.93, 1.16, -9.25], L1: V3 = [-0.93, 1.07, -10.0];
  const p = lerp3(dolly(P0, L0, c).pos, P1, k);
  return { pos: p, look: lerp3(L0, L1, k), fov: 34 - 4 * k };
};

const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1a }],
  2: [{ f: 70, s: S2a }, { f: 90, dur: 60, s: S2b }],
  3: [{ f: 155, s: S3a }],
  4: [{ f: 198, s: S4a }, { f: 211, cut: true, s: S4b }, { f: 244, cut: true, s: S4c }],
  5: [{ f: 249, s: S5a }, { f: CUT5, cut: true, s: S5b }],
  6: [{ f: 321, s: S6a }, { f: 350, dur: 4, s: S6b }],
  7: [{ f: 373, s: S7a }, { f: 405, cut: true, s: S7b }],
  8: [{ f: 427, s: S8a }],
  9: [{ f: 475, s: S9a }],
  10: [{ f: 532, s: S10a }, { f: 538, cut: true, s: S10b }],
  11: [{ f: 581, s: S11a }],
  12: [{ f: 652, s: S12a }],
  13: [{ f: 695, s: S13a }],
  14: [{ f: 734, s: S14a }, { f: 782, cut: true, s: S14b }],
  15: [{ f: 821, s: S15a }],
  16: [{ f: 898, s: S16a }, { f: 944, cut: true, s: S16b }],
  17: [{ f: 976, s: S17a }],
  18: [{ f: 1069, s: S18a }],
  19: [{ f: 1131, s: S19a }, { f: 1164, cut: true, s: S19b }],
  20: [{ f: 1193, s: S20a }],
  21: [{ f: 1239, s: S21a }, { f: 1285, cut: true, s: S21b }],
  22: [{ f: 1310, s: S22a }],
  23: [{ f: 1376, s: S23a }, { f: 1425, cut: true, s: S23b }],
  24: [{ f: 1476, s: S24a }],
  25: [{ f: 1563, s: S25a }],
  26: [{ f: 1624, s: S26a }],
  27: [{ f: 1679, s: S27a }, { f: 1738, cut: true, s: S27b }],
};
void [S6_P, S6_L, S1_P, S1_L, PALM2, RAT16, TAIL19, SHEAR20, STAMP_C, CUP8];

// impact kicks: image offset flips sign every frame, decays to 0 over 7 f
const KICKS: [number, number][] = [
  [COIN2, 0.5], [FLOOD6, 0.5], [COIN8, 0.3], [STAMP14, 1.3], [STAMP25, 1.3], [SNIP20, 0.5], [23.9, 0.8], [BOARD10[0], 0.9], [SNAP27, 0.7],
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
  { f: 0, cInf: 12, focus: () => [OFF3[0], 1.4, OFF3[2]] },        // hook: the Official sharp, tail + Stump soft-ish
  { f: 70, cInf: 15, focus: () => PALM2 },                          // coin macro
  { f: 100, dur: 24, cInf: 6 },
  { f: 155, cInf: 10, focus: () => [SEAT1[0], 1.3, SEAT1[2]] },
  { f: 198, cInf: 5 },
  { f: 249, cInf: 5, focus: (f) => { const c = camAt(5, f); const d = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]]; const L = Math.hypot(d[0], d[1], d[2]); return [c.pos[0] + (d[0] / L) * 5, c.pos[1] + (d[1] / L) * 5, c.pos[2] + (d[2] / L) * 5] as V3; } },
  { f: 321, cInf: 11, focus: () => [STAND1[0], 1.35, STAND1[2]] },
  { f: 373, cInf: 8 },
  { f: 427, cInf: 15, focus: () => CUP8 },
  { f: 475, cInf: 8 },
  { f: 532, cInf: 12, focus: () => [BOARDP2[0], 1.45, BOARDP2[2]] },
  { f: 581, cInf: 10, focus: () => [SEAT1[0], 1.25, SEAT1[2]] },
  { f: 652, cInf: 6 },
  { f: 695, cInf: 10, focus: () => [POSTER[0] + 0.5, 1.6, POSTER[2]] },
  { f: 734, cInf: 6 },
  { f: 782, cInf: 12, focus: () => [-1.3, 1.0, -10.0] },
  { f: 821, cInf: 10, focus: () => [TERR[0], TERR_Y + 1.4, TERR[2]] },
  { f: 898, cInf: 6 },
  { f: 944, cInf: 16, focus: () => RAT16 },
  { f: 976, cInf: 13, focus: () => [4.0, 1.45, -18.3] },
  { f: 1069, cInf: 7 },
  { f: 1131, cInf: 6 },
  { f: 1164, cInf: 16, focus: () => TAIL19 },
  { f: 1193, cInf: 15, focus: () => SHEAR20 },
  { f: 1239, cInf: 8 },
  { f: 1310, cInf: 10, focus: () => [O4 + 0.25, 1.35, 1.1] },
  { f: 1376, cInf: 0 },
  { f: 1425, cInf: 9 },
  { f: 1476, cInf: 7 },
  { f: 1563, cInf: 15, focus: () => STAMP_C },
  { f: 1624, cInf: 10, focus: () => [O1 + 0.2, 1.4, -1.0] },
  { f: 1679, cInf: 12, focus: () => JAR3 },
  { f: 1738, cInf: 10, focus: () => [STUMP3[0], 1.0, STUMP3[2]] },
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

/** near framing objects (kit names accepted by build.ts kitClone): visible while a <= f < b */
export type Fg = { a: number; b: number; kit: string; pos: V3; s?: number; yaw?: number };
export const FOREGROUND: Fg[] = [];
