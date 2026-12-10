// Timeline of "He Got the Handle Removed From One Pump" (Track A, 'tracka-pump'): 25 shots timed to productions/tracka-pump/voice/words.json
// (60.96 s of voice, 61.37 s of picture). Every cut sits on a word start. Same camera grammar as the RatBounty prototype.
// Places far apart in one world: street (x = 0; Broad Street, the pump, the brewery yard next door), study (x = 300), boardroom (x = 600), well card (x = 900).
export const FPS = 30;
export const TOTAL = 1841;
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
export const O1 = 300, O3 = 600, O4 = 900;               // x offsets of the study, the boardroom, the well card
export const XL = 3.8;                                    // half street width (house fronts at |x| = 3.8)
export const PUMP: V3 = [2.4, 0, -14];
export const HOUSE_K = 14;
export const houseZ = (k: number) => 10 - 4 * k;          // house centres (4 m wide terraced houses, both rows)
export const winZ = (side: -1 | 1, k: number, s: number) => (side < 0 ? houseZ(k) - s * 1.0 : houseZ(k) + s * 1.0); // s = +1 / -1: window / door slot
export const YARD = { x1: 18, z0: -28, z1: -12 };         // the brewery yard next door (x > XL)
export const GATE_Z = [-15.5, -12.5];
export const inYardZ = (zc: number) => zc <= YARD.z1 - 2 + 0.01 && zc >= YARD.z0 + 2 - 0.01;
export const STUDY_DESK: V3 = [O1, 0, -2];
export const MAP_Y = 0.83;
export const TABLE8: V3 = [O1 - 1.4, 0, 1.7];
export const GATE: V3 = [XL, 0, -14];
export const LAMPP: V3 = [0.9, 0, -11.4];

// ---------------- shots ----------------
export type Loc = "street" | "study" | "board" | "well";
export type ShotDef = { id: number; a: number; b: number; loc: Loc; light: Light };
const cuts = [0, 59, 131, 178, 304, 400, 473, 507, 567, 645, 704, 812, 860, 956, 1021, 1101, 1215, 1264, 1330, 1398, 1505, 1587, 1641, 1735, 1780, TOTAL];
const LOCS: Loc[] = ["street", "street", "street", "street", "street", "street", "street", "study", "study", "study", "study", "street", "board", "street", "street", "study", "board",
  "well", "street", "street", "street", "street", "street", "street", "street"];
/** grey dusk before the handle comes off (shots 1-12), warm morning after (14-15, 19-25), lamp light indoors */
const LIGHT_OF = (id: number, loc: Loc): Light => (loc === "study" || loc === "board" ? "office" : loc === "well" ? "sewer" : id <= 13 ? "grey" : "street");
export const SHOTS: ShotDef[] = cuts.slice(0, -1).map((a, i) => ({ id: i + 1, a, b: cuts[i + 1], loc: LOCS[i], light: LIGHT_OF(i + 1, LOCS[i]) }));
export const lightAt = (id: number, _f: number): Light => SHOTS[id - 1].light;
export const locAt = (id: number, _f: number): Loc => SHOTS[id - 1].loc;
/** 8-frame dissolves at location changes (shot id -> frames centred on its first frame) */
export const XFADE: Record<number, number> = { 9: 8, 13: 8, 16: 8, 17: 8, 19: 8, 20: 8 };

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
export const PAGE3 = 4.49;                         // calendar flips JULY -> AUG on "August"
export const TEN4 = 9.01;                          // ten shutters close on "ten"
export const TICK_GLASS6 = 14.85;                  // question pops on "different"
export const SNAP11 = 25.70, RING11 = 25.87;       // snap zoom on "water", red ring lands on "pump"
export const HANDLE14 = [32.95, 33.6];              // handle lifted off ("handle" 32.71 .. "off" 33.34)
export const OPEN15 = [34.5, 36.2];                // shutters open ("cases became very few")
export const WELL18 = [42.22, 44.3];
export const AVOID20 = 48.46;                      // neighbour turns away ("avoided")
export const TICK20 = 49.54;                       // green tick ("well")
export const SNAP25 = 60.27;                       // snap zoom on "drank"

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

const MPW: V3 = [O1 + 0.0, MAP_Y, -2.0];
// 1 hook: the Doctor with the handle (dutch tilt levels in 4 frames), push toward him; the pump and the queue behind, the brewer at the right edge
const S1 = (f: number) => dolly([0.5, 1.5, -5.2], [1.3, 1.15, -10.4], pushK(f, 0, 0.0042), { fov: 44, roll: 0.1 * (1 - smooth(f / 4)) });
// 2 crane: from behind the pump back and up over the whole street
const S2 = (f: number) => slide(f, 59, 131, [3.6, 1.5, -15.6], [-1.0, 8.5, 2.0], [2.0, 1.2, -9.0], [2.2, 0.6, -12.0], { fov: 54 });
// 3 calendar insert (the card is camera-attached; the street behind is out of focus)
const S3 = (f: number) => dolly([0.6, 1.5, -6.0], [2.0, 1.3, -12.0], pushK(f, 131, 0.003), { fov: 40 });
// 4 track down the street between the house rows (shutters close), neighbour with two empty buckets walks to the pump
const S4 = (f: number) => track(f, 178, 304, [0.2, 1.55, 3.0], [0.3, 1.55, -3.5], [-0.3, 1.9, -16], [0.2, 1.9, -22], { fov: 52, roll: 0.02 });
// 5 two doctors fan the haze, Snow at the right edge
const S5 = (f: number) => dolly([1.5, 1.5, -5.3], [1.55, 1.15, -9.7], pushK(f, 304, 0.0035), { fov: 50, roll: 0.04 });
// 6 Snow holds a glass of water up to the lantern, push in on "different"
const S6a = (f: number) => dolly([1.5, 1.5, -5.7], [1.65, 1.1, -9.6], pushK(f, 400, 0.003), { fov: 42 });
const S6b = (f: number) => dolly([1.5, 1.5, -5.7], [1.65, 1.1, -9.6], 0.8 * pushK(f, 445, 0.004), { fov: 42 });
// 7 doorstep: Snow tips his hat, a woman in a shawl opens the door
const S7 = (f: number) => dolly([-0.3, 1.5, -5.3], [-3.0, 1.2, -9.1], pushK(f, 473, 0.004), { fov: 46, roll: 0.03 });
// 8 kitchen table: cup of water, the pencil taps it
const S8 = (f: number) => dolly([TABLE8[0], 1.15, 0.1], [TABLE8[0], 0.97, 1.7], pushK(f, 507, 0.004), { fov: 34 });
// 9 top-down on the map, slow rotate and push
const S9 = (f: number) => slide(f, 567, 645, [O1, 2.9, -1.7], [O1, 2.3, -1.8], [O1, MAP_Y, -2.0], [O1, MAP_Y, -2.0], { fov: 40, roll: 0.15 * smooth((f - 567) / 78) });
// 10 macro along Broad Street
const S10 = (f: number) => slide(f, 645, 704, [O1 - 0.22, 1.65, -2.45], [O1 - 0.05, 1.65, -2.1], [O1 - 0.28, MAP_Y, -2.85], [O1 - 0.1, MAP_Y, -2.3], { fov: 30, roll: 0.05 });
// 11 pull back from the macro to the whole map, snap zoom on the pump dot
const S11a = (f: number) => slide(f, 704, 762, [O1 - 0.05, 1.2, -2.1], [O1, 2.9, -1.7], [O1 - 0.1, MAP_Y, -2.3], [O1, MAP_Y, -2.0], { fov: 34 + 6 * smooth((f - 704) / 58) });
const S11b = (f: number) => dolly([O1 - 0.06, 1.6, -2.05], [O1 - 0.04, MAP_Y, -2.12], pushK(f, 768, 0.004), { fov: 30 });
// 12 neighbours fill their cups at the pump
const S12 = (f: number) => slide(f, 812, 860, [0.6, 1.5, -6.0], [1.2, 1.45, -7.4], [2.0, 1.15, -13.6], [2.2, 1.15, -13.0], { fov: 46 });
// 13 boardroom: calendar page, tilt down to the table
const S13a = (f: number) => slide(f, 860, 890, [O3, 1.4, 2.2], [O3, 1.4, 2.0], [O3, 3.4, -3], [O3, 1.15, -2.8], { fov: 46 });
const S13b = (f: number) => dolly([O3, 1.4, 2.0], [O3, 1.15, -2.8], pushK(f, 890, 0.004), { fov: 46 });
// 14 low push at the pump, handle comes off
const S14 = (f: number) => dolly([0.2, 1.4, -9.4], [2.0, 1.3, -13.6], pushK(f, 956, 0.004), { fov: 46, roll: 0.04 });
// 15 morning: crane up and drift
const S15 = (f: number) => slide(f, 1021, 1101, [-0.8, 1.8, -4.0], [-0.4, 5.0, -1.5], [1.8, 1.3, -11], [1.8, 1.0, -13], { fov: 52 });
// 16 the Doctor at his desk (chart behind), drop to the letter on "himself"
const S16a = (f: number) => dolly([O1, 1.4, 0.5], [O1, 1.3, -3.2], pushK(f, 1101, 0.003), { fov: 46 });
const S16b = (f: number) => dolly([O1 + 0.2, 1.3, -0.8], [O1 + 0.2, MAP_Y, -1.7], pushK(f, 1193, 0.004), { fov: 30 });
// 17 boardmen nod at the pinned map (gentle orbit)
const S17 = (f: number) => slide(f, 1215, 1264, [O3 - 0.4, 1.4, 1.7], [O3 + 0.5, 1.4, 1.5], [O3, 1.45, -3], [O3, 1.45, -3], { fov: 46, roll: 0.03 });
// 18 well diorama: dive down the shaft, then settle on the crack
const S18 = (f: number) => slide(f, 1264, 1330, [O4 + 1.0, 5.4, 7.0], [O4 + 0.8, 3.5, 4.6], [O4 + 1.0, 5.4, 0], [O4 + 0.8, 3.5, 0], { fov: 50 - 8 * smooth((f - 1264) / 66) });
// 19 the Doctor at the brewery gate
const S19 = (f: number) => dolly([1.0, 1.5, -11.2], [4.3, 1.15, -14.3], pushK(f, 1330, 0.003), { fov: 50, roll: 0.03 });
// 20 the Doctor holds up the glass, whip to the neighbour who turns away
const S20a = (f: number) => slide(f, 1398, 1450, [-0.6, 1.5, -5.0], [0.6, 1.5, -4.8], [1.2, 1.15, -9.2], [1.3, 1.15, -9.2], { fov: 44 });
const S20b = (f: number) => dolly([1.6, 1.5, -5.0], [2.3, 1.1, -9.3], pushK(f, 1454, 0.004), { fov: 42 });
// 21 crane up from the pump over the fence into the brewery yard
const S21 = (f: number) => slide(f, 1505, 1587, [1.2, 1.4, -10.8], [1.0, 6.0, -10.0], [2.4, 1.5, -14], [8.0, 0.5, -18.5], { fov: 56 });
// 22 eight brewers with folded arms, the Doctor ticks his notebook
const S22 = (f: number) => dolly([7.9, 1.5, -12.0], [7.9, 1.1, -18.8], pushK(f, 1587, 0.003), { fov: 46 });
// 23 beer tap macro, then pull back: the brewer turns his back on the pump
const S23a = (f: number) => dolly([9.0, 1.5, -14.0], [6.5, 1.2, -14.2], pushK(f, 1641, 0.004), { fov: 34 });
const S23b = (f: number) => slide(f, 1693, 1722, [9.0, 1.5, -14.0], [9.8, 1.5, -14.0], [6.5, 1.2, -14.2], [4.0, 1.2, -14.2], { fov: 38 + 8 * smooth((f - 1693) / 29) });
// 24 the queue at the pump, a few glance toward the brewery
const S24 = (f: number) => dolly([0.1, 1.5, -6.8], [2.2, 1.2, -12.5], pushK(f, 1735, 0.004), { fov: 46, roll: 0.02 });
// 25 whip over the fence, tight on the brewer; snap zoom on "drank"
const S25a = (f: number) => slide(f, 1780, 1796, [1.0, 1.5, -12.0], [7.3, 1.45, -13.2], [6.0, 1.4, -14], [7.4, 1.35, -17.0], { fov: 42 });
const S25b = (f: number) => dolly([7.3, 1.45, -13.2], [7.4, 1.35, -17.0], Math.exp(-0.002 * Math.max(0, f - 1796) - 0.1 * smooth((f - 1808) / 8)), { fov: 40 });

const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1 }], 2: [{ f: 59, s: S2 }], 3: [{ f: 131, s: S3 }], 4: [{ f: 178, s: S4 }], 5: [{ f: 304, s: S5 }],
  6: [{ f: 400, s: S6a }, { f: 440, dur: 8, s: S6b }], 7: [{ f: 473, s: S7 }], 8: [{ f: 507, s: S8 }], 9: [{ f: 567, s: S9 }], 10: [{ f: 645, s: S10 }],
  11: [{ f: 704, s: S11a }, { f: 764, dur: 8, s: S11b }], 12: [{ f: 812, s: S12 }], 13: [{ f: 860, s: S13a }, { f: 890, dur: 12, s: S13b }], 14: [{ f: 956, s: S14 }],
  15: [{ f: 1021, s: S15 }], 16: [{ f: 1101, s: S16a }, { f: 1193, cut: true, s: S16b }], 17: [{ f: 1215, s: S17 }], 18: [{ f: 1264, s: S18 }], 19: [{ f: 1330, s: S19 }],
  20: [{ f: 1398, s: S20a }, { f: 1450, dur: 8, s: S20b }], 21: [{ f: 1505, s: S21 }], 22: [{ f: 1587, s: S22 }],
  23: [{ f: 1641, s: S23a }, { f: 1693, dur: 26, s: S23b }], 24: [{ f: 1735, s: S24 }], 25: [{ f: 1780, s: S25a }, { f: 1796, cut: true, s: S25b }],
};
void MPW;

// impact kicks: image offset flips sign every frame, decays to 0 over 7 f
const KICKS: [number, number][] = [[RING11, 1.0], [HANDLE14[0] + 0.07, 1.2], [SNAP25, 0.7], [TICK20, 0.3]];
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
/** circle-of-confusion at infinity per shot: inserts / macros soft behind, streets crisp */
export const DOF: Dof[] = cuts.slice(0, -1).map((f, i) => ({ f, cInf: [8, 5, 15, 6, 9, 10, 9, 15, 10, 15, 14, 8, 12, 9, 5, 10, 10, 9, 9, 9, 5, 9, 15, 8, 10][i] }));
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
