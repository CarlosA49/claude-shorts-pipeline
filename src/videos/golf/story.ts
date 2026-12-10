// Timeline of the golf short "Why Golf Balls Are Covered in Holes": one sentence = one shot, timed to
// productions/golf-ball-dents/voice/words.json (64.6 s). Camera grammar from the bridge short: slow push-ins on
// every hold, smootherstep glides, hard cuts on big reframes, flip-sign kicks on impacts.
export const FPS = 30;
export const TOTAL = 1938;
export const D0 = 0; // ground height of every play area (m)
export type V3 = [number, number, number];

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

// ---------------- places (world layout, metres; sea to the north = -z) ----------------
export const TEE1: V3 = [0, D0, 0];
export const BENCH: V3 = [-2.6, D0, 1.6];          // bench by the first tee (shot 1)
export const TABLE: V3 = [0, D0, -1.0];            // little table with the cup (shot 2)
export const G1: V3 = [6, D0, -60];                // putting green, hole at its centre (shots 5-6)
export const BOARD1: V3 = [2.4, D0, -56.5];        // scoreboard "3" (shot 5)
export const LAND: V3 = [0, D0, -95];              // fairway landing zone (shot 7)
export const T2: V3 = [-60, D0, -120];             // last tee (shots 8-12)
export const BOARD2: V3 = [-62.2, D0, -121.8];     // scoreboard "2" (shot 8)
export const SIGN180: V3 = [-56.4, D0, -125.2];    // "180" sign at the water's edge (shot 10)
export const POLE: V3 = [-53.5, D0, -123.5];       // flag pole on the last tee (wind, shot 9)
export const WATER_Z0 = -128, WATER_Z1 = -199;     // the inlet in front of the last tee
export const G2: V3 = [-60, D0, -211];             // far green (shots 12-13)
export const BOARD3: V3 = [-56.8, D0, -215.2];     // scoreboard "1" (shot 13)
export const CLUB: V3 = [-14, D0, 22];             // clubhouse centre, front facing -z (front wall at z = 18)
export const STEP_Z = 16.6;                        // champion sits on the landing edge (shot 15)
export const SKY: V3 = [0, 26, -330];              // over the open sea (shot 14)

// ---------------- shots ----------------
export type Light = "day" | "golden";
export type ShotDef = { id: number; a: number; b: number; light: Light };
const cuts = [0, 143, 286, 419, 543, 677, 783, 905, 1040, 1105, 1249, 1379, 1523, 1617, 1741, TOTAL];
export const SHOTS: ShotDef[] = cuts.slice(0, -1).map((a, i) => ({ id: i + 1, a, b: cuts[i + 1], light: "day" as Light }));
/** crossfades (frames) at place/time changes; a white 4-frame flash after the hook */
export const XFADE: Record<number, number> = { 5: 6, 8: 6, 13: 6, 14: 8, 15: 10 };
export const FLASH_AT = 143;

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- story beats (seconds) ----------------
export const T = (f: number) => f / FPS;
/** hammer blows in shot 1 (dents appear on each) and shot 15 */
export const BLOWS1 = Array.from({ length: 11 }, (_, k) => 0.55 + k * 0.36);
export const BLOWS15 = Array.from({ length: 9 }, (_, k) => 59.75 + k * 0.42);
/** putt (shot 5): contact, roll, drop into the hole */
export const PUTT = 19.75, PUTT_DROP = 21.1;
/** champion swing (11) and golfer swing (12): impact times (land on "swings" / "hard") */
export const SWING_C = 42.55, SWING_G = 46.85;
export const C_SPLASH = 44.35;                     // "dives" ... splash
export const G_LAND = 50.2;                        // lands on the far green
/** fairway balls (shot 7): smooth lands first, dented lands on "lands", rolls on past it */
export const FW_SMOOTH = 27.9, FW_DENT = 28.16;

/** swing pose 0 address .. 0.38 top .. 0.5 impact .. 1 finish, for an impact at ti */
export const swingK = (t: number, ti: number) => lin([[ti - 1.3, 0], [ti - 0.95, 0.04], [ti - 0.3, 0.38], [ti - 0.12, 0.42], [ti, 0.5], [ti + 0.18, 0.86], [ti + 0.35, 1]], t);

// ---------------- balls in the world ----------------
export type Ball = { kind: "smooth" | "dent"; pos: V3; spin?: number };
const arc = (a: V3, b: V3, h: number, u: number): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + 4 * h * u * (1 - u), a[2] + (b[2] - a[2]) * u];
/** golf balls that are free in the world (held balls are drawn on the character cards) */
export const ballsAt = (id: number, t: number): Ball[] => {
  const R = 0.07; // cartoon ball radius (m); the centre rides R over the grass
  switch (id) {
    case 4: return t > 17.0 ? [{ kind: "dent", pos: [-1.05, D0 + 0.05 + R, -0.6] }] : [];
    case 5: {
      // from the champion's putter (z -54.6) straight toward the lens behind the hole, drops in
      const u = smooth((t - PUTT) / (PUTT_DROP - PUTT)), z = -54.6 - 5.4 * (1 - (1 - u) ** 2);
      const drop = t > PUTT_DROP ? Math.min(0.2, (t - PUTT_DROP) * 3) : 0;
      return t < PUTT_DROP + 0.2 ? [{ kind: "smooth", pos: [G1[0], D0 + R - drop, z] }] : [];
    }
    case 6: {
      // the dented ball wobbles from screen left (+z) to right (-z), away from the hole, bumping
      const u = clamp01((t - 22.7) / 3.2), z = G1[2] + 4.2 - 9.5 * u;
      return [{ kind: "dent", pos: [G1[0] - 1.6 + 0.25 * Math.sin(u * 19), D0 + R + Math.abs(Math.sin(u * 23)) * 0.06, z], spin: u * 40 }];
    }
    case 7: {
      const out: Ball[] = [];
      for (const [k, t0, z1] of [["smooth", FW_SMOOTH, -94.0], ["dent", FW_DENT, -99.5]] as const) {
        const dt = t - t0;
        if (dt < -0.9) continue;
        // falls in from high (behind the lens's view of the tee), one big bounce, then rolls toward the lens
        if (dt < 0) { const u = (dt + 0.9) / 0.9; out.push({ kind: k, pos: [k === "smooth" ? 0.5 : -0.5, R + 9 * (1 - u * u), -89 - 1.5 * u] }); continue; }
        const b = clamp01(dt / 0.55), roll = clamp01((dt - 0.55) / 1.6);
        const z = -90.5 + (z1 + 90.5) * (0.45 * b + 0.55 * easeOut(roll));
        out.push({ kind: k, pos: [k === "smooth" ? 0.5 : -0.5, R + 1.1 * 4 * b * (1 - b), z], spin: dt * 30 });
      }
      return out;
    }
    case 11: {
      if (t < SWING_C) return [{ kind: "smooth", pos: [T2[0] + 0.15, D0 + R, T2[2] - 0.55] }];
      const u = clamp01((t - SWING_C) / (C_SPLASH - SWING_C));
      // flies off into the wind, wobbles, then ducks steeply into the middle of the water
      const p = arc([T2[0] + 0.15, R, T2[2] - 0.55], [T2[0] - 2, -0.8, -160], 13, u ** 0.8);
      p[0] += 0.8 * Math.sin(u * 14) * u;
      return u < 1 ? [{ kind: "smooth", pos: p }] : [];
    }
    case 12: {
      if (t < SWING_G) return [{ kind: "dent", pos: [T2[0] + 0.15, D0 + R, T2[2] - 0.55] }];
      const u = clamp01((t - SWING_G) / (G_LAND - SWING_G));
      return [{ kind: "dent", pos: arc([T2[0] + 0.15, R, T2[2] - 0.55], [G2[0] + 0.6, R, G2[2] + 1.2], 32, smooth(u) * 0.3 + u * 0.7) }];
    }
    case 14: {
      // slow motion past the lens, left to right: dented first, then the smooth one
      const c = camAt(14, Math.round(t * FPS));
      const out: Ball[] = [];
      for (const [k, t0] of [["dent", 54.05], ["smooth", 55.95]] as const) {
        const u = (t - t0) / 1.8;
        if (u < -0.05 || u > 1.05) continue;
        out.push({ kind: k, pos: [c.look[0] - 0.75 + 1.5 * u, c.look[1] - 0.02, c.look[2]], spin: u * 4 });
      }
      return out;
    }
    default: return [];
  }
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
const rolled = (s: (f: number) => Shot, roll: number) => (f: number): Shot => ({ ...s(f), roll });

const B = BENCH, Tb = TABLE;
// 1 hook: close on the hammering hands -> wider so the golfer and the "300" board read
const S1a = (f: number) => dolly([B[0] + 0.55, 1.75, B[2] + 1.55], [B[0] + 0.1, 0.78, B[2] - 0.05], pushK(f, 0, 0.0025), { fov: 36, roll: -0.03 });
const S1b = (f: number) => dolly([B[0] + 0.9, 1.45, B[2] + 2.9], [B[0] + 0.25, 0.85, B[2]], pushK(f, 70, 0.0028, 0.006, 30), { fov: 40, roll: 0.035 });
// 2: wide on the tee, the cup between them, the sea behind; push in toward the cup on "silver cup"
const S2a = (f: number) => dolly([0.3, 1.3, 7.6], [0, 1.0, Tb[2]], pushK(f, 143, 0.0015), { fov: 54 });
const S2b = (f: number) => dolly([0.1, 1.15, 3.6], [0, 0.95, Tb[2]], pushK(f, 250, 0.002, 0.006, 30), { fov: 40 });
// 3: champion medium close-up, low angle
const S3a = (f: number) => dolly([2.55, 1.35, 2.2], [1.6, 1.65, -1.0], pushK(f, 286, 0.0022), { fov: 38 });
const S3b = (f: number) => dolly([2.3, 1.3, 1.25], [1.6, 1.75, -1.0], pushK(f, 356, 0.002, 0.0055, 30), { fov: 36, roll: 0.04 });
// 4: medium from the right side of the tee
const S4a = (f: number) => dolly([1.9, 1.1, 2.4], [-1.25, 0.85, -0.8], pushK(f, 419, 0.0022), { fov: 40 });
const S4b = (f: number) => dolly([0.3, 0.75, 1.2], [-1.05, 0.45, -0.6], pushK(f, 500, 0.0025), { fov: 40, roll: -0.03 });
// 5: at ground level just behind the hole, looking back up the putt line
const S5a = (f: number) => dolly([G1[0] + 0.05, 0.32, G1[2] - 1.9], [G1[0], 0.85, G1[2] + 5.4], pushK(f, 543, 0.0018), { fov: 42 });
const S5b = (f: number) => dolly([G1[0] + 0.1, 0.3, G1[2] - 1.6], [G1[0], 0.95, G1[2] + 5.4], pushK(f, 640, 0.002, 0.005, 26), { fov: 40, roll: 0.035 });
// 6: wide from the side of the green (screen left = +z)
const S6a = (f: number) => dolly([G1[0] + 11.5, 1.35, G1[2] - 0.5], [G1[0], 0.75, G1[2] - 0.5], pushK(f, 677, 0.0018), { fov: 46 });
const S6b = (f: number) => dolly([G1[0] + 9, 1.3, G1[2] - 1.5], [G1[0] - 0.5, 0.8, G1[2] - 1.5], pushK(f, 735, 0.002, 0.005, 28), { fov: 44, roll: -0.035 });
// 7: low in the landing zone, looking back at the tee; the balls come in and roll toward the lens
const S7a = (f: number) => dolly([0.2, 1.05, -104.5], [0, 0.55, -90], pushK(f, 783, 0.0018), { fov: 46 });
const S7b = (f: number) => dolly([0.1, 0.75, -103], [-0.3, 0.35, -96], pushK(f, 860, 0.0022, 0.005, 26), { fov: 42, roll: 0.03 });
// 8: medium on the champion at the last tee, the board behind him
const S8a = (f: number) => dolly([T2[0] + 1.6, 1.45, T2[2] + 6.2], [T2[0] + 0.75, 1.3, T2[2] + 3.4], pushK(f, 905, 0.0022), { fov: 40 });
const S8b = (f: number) => dolly([T2[0] + 1.4, 1.4, T2[2] + 5.6], [T2[0] + 0.75, 1.35, T2[2] + 3.4], pushK(f, 995, 0.002, 0.005, 28), { fov: 38, roll: 0.04 });
// 9: wide from the dunes toward the sea (kicks as the gust hits)
const S9a = (f: number) => zoom([T2[0] + 9, 2.6, T2[2] + 12], [T2[0] - 1.5, 1.3, T2[2] - 14], 46, pushK(f, 1040, 0.0025, 0.006, 30));
// 10: high wide behind the two, over their shoulders, across the water
const S10a = (f: number) => zoom([T2[0], 2.9, T2[2] + 7.2], [T2[0], 0.6, T2[2] - 34], 50, pushK(f, 1105, 0.0018));
const S10b = (f: number) => zoom([T2[0], 2.7, T2[2] + 6.6], [T2[0], 0.8, T2[2] - 34], 46, pushK(f, 1180, 0.0018, 0.005, 30));
// 11-12: face-on 3/4 behind the hitter, the water beyond; the lens tilts after the ball
const swingCam = (f: number, f0: number): Shot => dolly([T2[0] + 4.6, 1.15, T2[2] + 3.4], [T2[0] - 1.4, 1.0, T2[2] - 1.0], pushK(f, f0, 0.002), { fov: 42 });
const S11a = (f: number) => swingCam(f, 1249);
// after the hit: cut behind the hitter (back view) and follow the ball out over the water
const S11b = (f: number) => zoom([T2[0] + 0.8, 1.9, T2[2] + 5.4], [T2[0] - 2, 1.6, -160], 44, pushK(f, Math.round(SWING_C * FPS) + 4, 0.0025), { roll: -0.03 });
const S12a = (f: number) => swingCam(f, 1379);
const S12b = (f: number) => zoom([T2[0] + 0.8, 1.9, T2[2] + 5.4], [G2[0] - 0.5, 4.5, -175], 44, pushK(f, Math.round(SWING_G * FPS) + 4, 0.0025), { roll: 0.03 });
const S12c = (f: number) => zoom([T2[0] - 0.6, 2.2, T2[2] + 3.2], [G2[0] + 0.4, 0.6, G2[2] + 1.0], 7.5, pushK(f, 1490, 0.002));
// 13: far green, eye level
const S13a = (f: number) => dolly([G2[0] + 0.4, 1.35, G2[2] + 6.8], [G2[0], 1.45, G2[2] - 0.5], pushK(f, 1523, 0.0025, 0.0055, 30), { fov: 42 });
// 14: over the sea, side-on, tracking with the balls (camera slides right slowly)
const S14a = (f: number) => { const x = SKY[0] + (f - 1617) * 0.004; return { pos: [x, SKY[1], SKY[2] + 2.2] as V3, look: [x, SKY[1], SKY[2]] as V3, fov: 40 }; };
// 15: clubhouse steps, morning; slow push in
const S15a = (f: number) => dolly([CLUB[0] + 0.4, 1.15, STEP_Z - 5.2], [CLUB[0] - 0.2, 0.95, STEP_Z + 0.3], pushK(f, 1741, 0.0016), { fov: 40 });
const S15b = (f: number) => dolly([CLUB[0] + 0.3, 1.0, STEP_Z - 3.6], [CLUB[0] - 0.15, 0.85, STEP_Z + 0.3], pushK(f, 1835, 0.0018, 0.005, 30), { fov: 38, roll: 0.03 });

const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1a }, { f: 70, dur: 34, s: S1b }],
  2: [{ f: 143, s: S2a }, { f: 250, dur: 30, s: S2b }],
  3: [{ f: 286, s: S3a }, { f: 356, cut: true, s: S3b }],
  4: [{ f: 419, s: S4a }, { f: 500, cut: true, s: S4b }],
  5: [{ f: 543, s: S5a }, { f: 640, dur: 26, s: S5b }],
  6: [{ f: 677, s: S6a }, { f: 735, cut: true, s: S6b }],
  7: [{ f: 783, s: S7a }, { f: 860, dur: 26, s: S7b }],
  8: [{ f: 905, s: S8a }, { f: 995, dur: 28, s: S8b }],
  9: [{ f: 1040, s: S9a }],
  10: [{ f: 1105, s: S10a }, { f: 1180, dur: 36, s: S10b }],
  11: [{ f: 1249, s: S11a }, { f: Math.round(SWING_C * FPS) + 4, cut: true, s: S11b }],
  12: [{ f: 1379, s: S12a }, { f: Math.round(SWING_G * FPS) + 4, cut: true, s: S12b }, { f: 1490, cut: true, s: S12c }],
  13: [{ f: 1523, s: S13a }],
  14: [{ f: 1617, s: S14a }],
  15: [{ f: 1741, s: S15a }, { f: 1835, cut: true, s: S15b }],
};
void rolled;

// impact kicks: image offset flips sign every frame, decays to 0 over 7 f
const KICKS: [number, number][] = [
  ...BLOWS1.filter((_, k) => k % 3 === 0).map((t) => [t, 0.35] as [number, number]),
  [35.95, 1.2], [36.3, 0.8], [SWING_C, 0.6], [C_SPLASH, 0.9], [SWING_G, 0.6], [51.96, 0.5],
  ...BLOWS15.filter((_, k) => k % 3 === 2).map((t) => [t, 0.35] as [number, number]),
];
export const kickAt = (t: number) => {
  let a = 0;
  for (const [t0, g] of KICKS) {
    const n = Math.floor((t - t0) * FPS + 1e-6);
    if (n >= 0 && n < 7) a += g * (n % 2 ? -1 : 1) * (1 - n / 7) ** 1.5;
  }
  return a;
};
export const camAt = (id: number, f: number): Cam => {
  const c = run(CAMS[id], f), a = kickAt(T(f));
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
  { f: 0, cInf: 15 },                                   // hook close-up: hands + ball sharp
  { f: 70, dur: 34, cInf: 12 },
  { f: 143, cInf: 0 },                                  // tee wide
  { f: 286, cInf: 13, focus: () => [1.6, 1.7, -1.0] },  // champion MCU
  { f: 419, cInf: 10, focus: () => [-1.25, 1.1, -0.8] },
  { f: 500, cInf: 12, focus: () => [-1.05, 0.5, -0.6] },
  { f: 543, cInf: 10, focus: () => [G1[0], 1.2, G1[2] + 5.4] }, // putt: champion sharp
  { f: 677, cInf: 0 },                                  // green wide, fairway
  { f: 905, cInf: 12, focus: () => [T2[0] + 0.75, 1.5, T2[2] + 3.4] },
  { f: 1040, cInf: 0 },                                 // wind wide, water wide, swings, far green
  { f: 1523, cInf: 8, focus: () => [G2[0], 1.4, G2[2] - 0.5] },
  { f: 1617, cInf: 16 },                                // sky insert: balls sharp, sea soft
  { f: 1741, cInf: 9, focus: () => [CLUB[0], 0.9, STEP_Z] },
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
export const FOREGROUND: Fg[] = [
  { a: 1741, b: 1938, kit: "plant_bushDetailed", pos: [CLUB[0] + 2.6, D0, STEP_Z - 2.4], s: 0.9, yaw: 0.4 },
];
