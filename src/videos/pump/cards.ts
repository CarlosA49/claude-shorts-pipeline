// Rats (Stump the tailless one and the tailed crowd) and the macro / insert / overlay cards of "The Bounty That Bred Rats".
// Every drawing is a Pen drawing on its own canvas (cast.ts asks for them by key; the pool shares canvases between
// identical requests). Rat design space: 480 x 260 units, ground at y = 245. Macro / effect canvases: their own pixel size.
import { Pen, INK, curve, blobPts, ptext, tailBand, mix, shade, P2, rrect, ellPts, clamp } from "./toon";

const RAT = "#8f8078", RAT_D = "#6f6258", BELLY = "#cdbdb0", EAR = "#f2a8b4", NOSE = "#f08c9c", PINK = "#eba3a8";
const OW = 6;
export const RAT_W = 480, RAT_H = 260, RAT_GY = 245;
const TAU = Math.PI * 2;
const bean = (cx: number, cy: number, a: number, b: number, seed = 3, asym = -0.05): P2[] =>
  blobPts(cx, cy, { a, b, nTop: 2.2, nBot: 2.6, egg: 0.05, asym, rot: 0, noise: 0.01, seed }, 40);

export type RatO = { phase?: number; tail?: 0 | 1 | 2; sway?: number; blink?: number; stride?: number; scratch?: number; tone?: number; stump?: boolean };
const col = (o: RatO) => (o.tone ? shade(RAT, 1 + o.tone) : RAT);

/** rat in profile facing screen RIGHT, walking / running / scratching its ear */
export const ratSide = (p: Pen, o: RatO = {}) => {
  const ph = o.phase ?? 0, st = o.stride ?? 1, body = col(o), sw = o.sway ?? 0;
  const lift = (k: number) => Math.max(0, Math.cos(TAU * (ph + k))) * 16 * st;
  const fx = (k: number) => 30 * st * Math.sin(TAU * (ph + k));
  // tail first (behind everything)
  if (o.tail) {
    const base: P2 = [118, 178];
    const pts: P2[] = o.tail === 2
      ? [base, ...curve(base, [64, 214 + sw * 6], [20, 190], 8).slice(1), ...curve([20, 190], [-4, 150 + sw * 14], [26, 126], 6).slice(1), [46, 130] as P2, [48, 148] as P2]
      : curve(base, [60, 208 + sw * 12], [8, 172 + sw * 26], 10);
    tailBand(p, pts, 11, 4.5);
  }
  // far legs
  for (const k of [0.5, 0]) {
    const hx = (k ? 140 : 262) + fx(k + 0.5) * 0.5, fy = RAT_GY - lift(k + 0.5);
    p.stroke([[k ? 150 : 250, 205], [hx, fy]], 15, mix(body, INK, 0.45));
    p.ell(hx + 8, fy, 17, 8, mix(PINK, INK, 0.3), 3.5);
  }
  const bd = bean(205, 178, 104, 58, 3);
  p.shadedFill(bd, body, mix(body, INK, 0.28), -2.2, 104, 0.4);
  p.clip(bd, () => p.ell(210, 224, 94, 34, BELLY, 0));
  p.poly(bd, null, OW);
  if (o.stump) p.ell(103, 176, 11, 12, PINK, 4.5);
  // head
  p.ell(300, 160, 56, 47, body, OW);
  p.poly([[330, 138], [388, 168], [330, 200]] as P2[], body, OW);
  p.ell(352, 172, 36, 24, body, 0);
  p.ell(384, 172, 11, 9.5, NOSE, 3.5);
  p.ell(278, 122, 29, 33, body, OW);
  p.ell(278, 125, 16, 20, EAR, 0);
  const bl = o.blink ?? 0;
  if (bl >= 0.9) p.stroke([[306, 152], [330, 150]], 5);
  else { p.ell(318, 151, 13, bl > 0 ? 6 : 13, "#ffffff", 3.6); if (!bl) p.dot(322, 153, 5.5); }
  for (const dy of [-10, 0, 10]) p.stroke([[366, 176 + dy * 0.3], [412, 170 + dy * 1.6]], 2.4);
  p.stroke([[352, 188], [370, 190]], 3.2);
  // near legs
  for (const k of [0.5, 0]) {
    const hx = (k ? 140 : 262) + fx(k) * 0.5, fy = RAT_GY - lift(k);
    if (o.scratch && !k) { // near hind leg up at the ear
      const t = Math.sin(TAU * (o.scratch * 3)) * 0.5 + 0.5;
      p.stroke(curve([160, 205], [214, 160], [262 + 8 * t, 135 + 6 * t]), 15, body);
      p.ell(266 + 8 * t, 136 + 6 * t, 17, 8, PINK, 3.5, 0, 360, -40);
      continue;
    }
    p.stroke([[k ? 150 : 250, 205], [hx, fy]], 15, body);
    p.ell(hx + 8, fy, 17, 8, PINK, 3.5);
  }
};


/** rat running away from the lens: back of the head, ears, rump, tail trailing toward us */
export const ratRear = (p: Pen, o: RatO = {}) => {
  const ph = o.phase ?? 0, body = col(o), sw = o.sway ?? 0;
  for (const k of [0, 0.5]) {
    const up = Math.max(0, Math.sin(TAU * (ph + k))) * 14;
    p.ell(k ? 282 : 198, 232 - up, 20, 11, PINK, 4);
  }
  const bd = bean(240, 180, 84, 66, 5, 0);
  p.shadedFill(bd, body, mix(body, INK, 0.28), -2.2, 84, 0.4);
  p.poly(bd, null, OW);
  p.ell(190, 78, 28, 32, body, OW); p.ell(190, 80, 15, 19, EAR, 0);
  p.ell(290, 78, 28, 32, body, OW); p.ell(290, 80, 15, 19, EAR, 0);
  p.ell(240, 122, 60, 52, body, OW);
  if (o.tail) tailBand(p, curve([240, 196], [240 + sw * 30, 232], [236 + sw * 54, 256], 8), 11, 4.5);
  else if (o.stump) p.ell(240, 214, 11, 9.5, PINK, 4.5);
};

/** rat facing the lens, running / standing; no tail visible */
export const ratFront = (p: Pen, o: RatO = {}) => {
  const ph = o.phase ?? 0, body = col(o), bl = o.blink ?? 0;
  for (const k of [0, 0.5]) {
    const up = Math.max(0, Math.sin(TAU * (ph + k))) * 14;
    p.ell(k ? 282 : 198, 232 - up, 20, 11, PINK, 4);
  }
  const bd = bean(240, 180, 84, 66, 5, 0);
  p.shadedFill(bd, body, mix(body, INK, 0.28), -2.2, 84, 0.4);
  p.clip(bd, () => p.ell(240, 212, 60, 40, BELLY, 0));
  p.poly(bd, null, OW);
  p.ell(190, 78, 28, 32, body, OW); p.ell(190, 80, 15, 19, EAR, 0);
  p.ell(290, 78, 28, 32, body, OW); p.ell(290, 80, 15, 19, EAR, 0);
  p.ell(240, 122, 60, 52, body, OW);
  p.ell(240, 142, 24, 17, mix(body, "#ffffff", 0.18), 3);
  p.ell(240, 138, 8, 6.5, NOSE, 2.6);
  for (const sd of [-1, 1]) {
    if (bl >= 0.9) p.stroke([[240 + sd * 30 - 14, 112], [240 + sd * 30 + 14, 112]], 5);
    else { p.ell(240 + sd * 29, 112, 13, bl > 0 ? 6 : 13, "#ffffff", 3.6); if (!bl) p.dot(240 + sd * 29, 114, 5.5); }
    for (const dy of [-8, 2]) p.stroke([[240 + sd * 22, 146 + dy * 0.3], [240 + sd * 70, 144 + dy * 2]], 2.2);
  }
};

/** STUMP: sitting up, the body in profile facing screen LEFT, the head turned to the lens, bare round rear with a tiny stump */
export const ratSit = (p: Pen, o: RatO = {}) => {
  const body = col(o), bl = o.blink ?? 0;
  const bd = bean(262, 172, 82, 82, 7, 0.06);
  p.ell(318, 205, 14, 13, PINK, 4); // the stump: a tiny bare nub, no tail
  p.ell(214, 238, 36, 11, PINK, 4.5); p.ell(300, 238, 36, 11, PINK, 4.5);
  p.shadedFill(bd, body, mix(body, INK, 0.28), -2.2, 84, 0.4);
  p.clip(bd, () => p.ell(236, 190, 46, 62, BELLY, 0));
  p.poly(bd, null, OW);
  p.ell(204, 176, 15, 12, PINK, 4); p.ell(238, 186, 15, 12, PINK, 4);
  p.ell(172, 70, 26, 29, body, OW); p.ell(172, 73, 14, 17, EAR, 0);
  p.ell(268, 74, 26, 29, body, OW); p.ell(268, 77, 14, 17, EAR, 0);
  p.ell(220, 112, 62, 52, body, OW);
  p.ell(220, 134, 22, 15, mix(body, "#ffffff", 0.18), 3);
  p.ell(220, 130, 8, 6.5, NOSE, 2.6);
  for (const sd of [-1, 1]) {
    if (bl >= 0.9) p.stroke([[220 + sd * 28 - 14, 106], [220 + sd * 28 + 14, 106]], 5);
    else { p.ell(220 + sd * 28, 106, 13, bl > 0 ? 6 : 13, "#ffffff", 3.6); if (!bl) p.dot(220 + sd * 28, 108, 5.5); }
    for (const dy of [-8, 2]) p.stroke([[220 + sd * 20, 138 + dy * 0.3], [220 + sd * 66, 136 + dy * 2]], 2.2);
  }
  p.stroke([[207, 150], [233, 150]], 3.4); // deadpan mouth
};

// ---------------- macro cards (canvas px = drawing units) ----------------
const SKINT = "#e6b88a", SKIN_D = "#c99668";
const hand = (p: Pen, x: number, y: number, curl: number, flip = 1) => {
  // open palm facing up, fingers toward the top of the card; curl 0 open .. 1 closed over the palm
  const pw = 250, ph = 210, L = (1 - 0.68 * curl);
  for (const [dx, h] of [[-96, 150], [-32, 176], [32, 170], [96, 138]] as const) {
    const fl = h * L;
    p.poly(rrect(x + dx * flip - 30, y - ph / 2 - fl + 24 + curl * 70, x + dx * flip + 30, y - ph / 2 + 40 + curl * 70, 28), SKINT, 9);
  }
  p.poly(rrect(x - pw / 2, y - ph / 2 + 20, x + pw / 2, y + ph / 2 + 30, 66), SKINT, 10);
  p.poly([[x + pw / 2 * flip - 4, y + 10], [x + (pw / 2 + 110) * flip, y - 30 - 60 * curl], [x + (pw / 2 + 120) * flip, y + 10 - 40 * curl], [x + (pw / 2 - 6) * flip, y + 100]], SKINT, 9);
  p.stroke([[x - 60, y + 20], [x - 10, y + 50], [x + 70, y + 30]], 6, SKIN_D);
  p.stroke([[x - 80, y + 70], [x, y + 90], [x + 80, y + 60]], 5, SKIN_D);
};
const coinBig = (p: Pen, x: number, y: number, r: number, rot = 0) => {
  p.ell(x, y, r, r * (0.55 + 0.45 * Math.abs(Math.cos(rot))), "#c8743a", 9);
  p.ell(x, y, r * 0.7, r * 0.7 * (0.55 + 0.45 * Math.abs(Math.cos(rot))), null, 5);
  p.stroke([[x - r * 0.25, y - r * 0.1], [x, y - r * 0.4], [x + r * 0.25, y - r * 0.1]], 6, "#8a4a22");
  p.stroke([[x - r * 0.5, y - r * 0.32], [x - r * 0.2, y - r * 0.62]], 6, "#f2c08a");
};
const clinkLines = (p: Pen, x: number, y: number, u: number, r = 140) => {
  if (u <= 0 || u > 1) return;
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI * (0.1 + (0.8 * i) / 6), r0 = r * (0.5 + 0.7 * u), r1 = r0 + 40 * (1 - u) + 14;
    p.stroke([[x + Math.cos(a) * r0, y + Math.sin(a) * r0], [x + Math.cos(a) * r1, y + Math.sin(a) * r1]], 9 * (1 - u) + 3, "#fff3b0");
  }
};

/** S2: a copper coin drops into the Catcher's palm, which closes (u 0..1). 900 x 900 */
export const coinPalm = (p: Pen, u: number) => {
  const land = 0.5, hit = clamp((u - land) / 0.12, 0, 1), close = clamp((u - 0.7) / 0.28, 0, 1);
  const cx = 450, py = 560;
  hand(p, cx, py, close);
  if (u < land) { const k = u / land; coinBig(p, cx + 6, -60 + (py - 40 + 60) * k * k, 92, k * 9); }
  else if (close < 0.55) coinBig(p, cx, py - 10 + 12 * Math.sin(hit * Math.PI), 92, 0);
  clinkLines(p, cx, py - 70, clamp((u - land) / 0.3, 0, 1), 130);
};

/** S8: a hand drops a coin into a tin cup that already holds coins (u 0..1). 900 x 900 */
export const coinCup = (p: Pen, u: number) => {
  const mouth = 520, land = 0.52;
  // coins heaped in the cup
  const tin = "#aeb6c0", tinD = "#7d8794";
  p.poly([[250, mouth], [650, mouth], [610, 830], [290, 830]], tin, 10);
  p.clip([[250, mouth], [650, mouth], [610, 830], [290, 830]], () => p.poly([[250, mouth], [350, mouth], [330, 830], [290, 830]], tinD, 0));
  p.stroke([[330, 590], [320, 770]], 12, "#e8eef4");
  p.arc(662, 640, 70, 90, -80, 80, 22, tin); p.arc(662, 640, 70, 90, -80, 80, 8, INK);
  p.ell(450, mouth, 200, 46, "#4a5260", 9);
  for (const [dx, dy, r] of [[-110, -14, 62], [-30, -26, 64], [60, -14, 62], [128, -22, 52], [-60, -40, 58], [30, -46, 58]] as const) coinBig(p, 450 + dx, mouth + dy, r, 0.4);
  // the dropping hand (pinching), above the cup
  const k = clamp(u / land, 0, 1);
  const hx = 560, hy = 150 + 60 * Math.sin(u * 3);
  p.poly(rrect(hx - 60, -40, hx + 60, hy - 30, 30), "#2f4a8a", 9);
  p.poly(rrect(hx - 52, hy - 40, hx + 52, hy + 40, 30), SKINT, 9);
  p.poly(rrect(hx - 100, hy + 10, hx - 40, hy + 98, 26), SKINT, 9);
  p.poly(rrect(hx - 30, hy + 24, hx + 40, hy + 116, 26), SKINT, 9);
  if (u < land) coinBig(p, hx - 74 + (450 - hx + 74) * k, hy + 100 + (mouth - 60 - hy - 100) * k * k, 66, k * 7);
  else coinBig(p, 450, mouth - 56, 62, 0.2);
  clinkLines(p, 450, mouth - 60, clamp((u - land) / 0.3, 0, 1), 150);
};

const wicker = (p: Pen, x: number, y: number, w: number, h: number) => {
  p.poly([[x - w / 2, y], [x + w / 2, y], [x + w * 0.4, y + h], [x - w * 0.4, y + h]], "#c99a5a", 9);
  p.clip([[x - w / 2, y], [x + w / 2, y], [x + w * 0.4, y + h], [x - w * 0.4, y + h]], () => {
    for (let i = 1; i < 5; i++) p.stroke([[x - w / 2, y + (h * i) / 5], [x + w / 2, y + (h * i) / 5]], 5, "#8a6a38");
    for (let i = -3; i <= 3; i++) p.stroke([[x + i * w * 0.14, y], [x + i * w * 0.11, y + h]], 4, "#a37a42");
  });
  p.ell(x, y, w / 2, 20, "#a37a42", 8);
};
/** S20: shears close on a rat's tail, the tail falls into a basket, the rat blinks (u 0..1). 900 x 900 */
export const shearsMacro = (p: Pen, u: number) => {
  const snip = 0.46, cut = u >= snip, open = cut ? 0 : 0.5 * (1 - clamp((u - 0.15) / (snip - 0.15), 0, 1)) + 0.04;
  wicker(p, 640, 700, 300, 170);
  // the rat held by a hand: profile, face left
  p.ell(300, 430, 200, 118, RAT, 10); p.ell(310, 482, 160, 60, BELLY, 0);
  p.ell(300, 430, 200, 118, null, 10);
  p.ell(120, 410, 104, 84, RAT, 10); p.ell(60, 440, 52, 36, RAT, 0); p.ell(18, 446, 20, 16, NOSE, 6);
  p.ell(150, 330, 42, 46, RAT, 10); p.ell(150, 336, 24, 28, EAR, 0);
  const blink = u > 0.58 && u < 0.7;
  if (blink) p.stroke([[88, 400], [136, 396]], 9); else { p.ell(110, 398, 25, 25, "#ffffff", 7); p.dot(104, 402, 10); }
  for (const dy of [-14, 0, 14]) p.stroke([[40, 452 + dy * 0.3], [-10, 440 + dy * 2]], 4);
  p.poly(rrect(220, 270, 470, 340, 34), SKINT, 9); p.poly(rrect(262, 300, 330, 380, 26), SKINT, 9); // the hand holding it
  // tail along the right, falls once cut
  const bx = 495, by = 470, cutX = 700;
  const tail = (x0: number, x1: number, dy: number, rot = 0): P2[] => {
    const pts: P2[] = [];
    for (let i = 0; i <= 14; i++) { const x = x0 + ((x1 - x0) * i) / 14; pts.push([x, by + 20 * Math.sin((x - bx) / 70) + dy + (x - x0) * Math.tan(rot) * 0.2]); }
    return pts;
  };
  tailBand(p, tail(bx, cutX, 0), 26, 8);
  if (!cut) tailBand(p, tail(cutX, 880, 0), 26, 8);
  else {
    const fall = clamp((u - snip) / 0.3, 0, 1), dy = fall * fall * 330, rt = fall * 0.9;
    const seg = tail(cutX + 6, 880, 0).map(([x, y]) => [x + 30 * fall, y + dy - (x - cutX) * Math.sin(rt) * 0.35] as P2);
    tailBand(p, seg, 26, 8);
  }
  // shears: pivot at the upper right, blades straddle the tail at cutX
  const piv: P2 = [820, 250], a0 = Math.atan2(by - piv[1] - 20, cutX - piv[0]);
  for (const sd of [-1, 1]) {
    const a = a0 + sd * open * 0.42, L = 330;
    const tip: P2 = [piv[0] + Math.cos(a) * L, piv[1] + Math.sin(a) * L], n: P2 = [-Math.sin(a), Math.cos(a)];
    p.poly([[piv[0], piv[1]], [tip[0], tip[1]], [piv[0] + Math.cos(a) * 50 + n[0] * 40 * sd * -1, piv[1] + Math.sin(a) * 50 + n[1] * 40 * sd * -1]], "#c4cbd4", 8);
    const hnd: P2 = [piv[0] - Math.cos(a) * 130 - sd * 40, piv[1] - Math.sin(a) * 130 - sd * 70 * sd * 0.2 - 40];
    p.stroke([[piv[0], piv[1]], hnd], 22, "#c4cbd4");
    p.ell(hnd[0] - 10, hnd[1] - 24, 40, 30, null, 12);
  }
  p.dot(piv[0], piv[1], 16, "#7d8794");
  if (cut && u < snip + 0.12) clinkLines(p, cutX, by - 20, clamp((u - snip) / 0.12, 0, 1), 70);
};

/** S25: a hand slams a CANCELLED stamp on the bounty notice (u 0..1; the stamp lands at u = hit). 900 x 900 */
export const stampMacro = (p: Pen, u: number) => {
  const hit = 0.4, jump = u >= hit && u < hit + 0.1 ? -18 * Math.sin(((u - hit) / 0.1) * Math.PI) : 0;
  // notice: paper with a big coin and squiggle lines (the bounty), pinned flat
  const py = 120 + jump;
  p.poly(rrect(150, py, 750, py + 700, 14), "#efe6cc", 10);
  p.poly(rrect(176, py + 26, 724, py + 674, 8), null, 4);
  p.ell(450, py + 150, 82, 82, "#c8743a", 9); p.ell(450, py + 150, 56, 56, null, 5);
  p.stroke([[420, py + 140], [450, py + 108], [480, py + 140]], 7, "#8a4a22");
  for (let i = 0; i < 6; i++) p.stroke([[230, py + 290 + i * 54], [670 - (i % 3) * 90, py + 290 + i * 54]], 6, "#8a7a68");
  p.stroke([[300, py + 250], [600, py + 250]], 9);
  // red CANCELLED once the stamp has landed
  if (u >= hit) {
    const g = p.g;
    g.save(); g.translate(450, py + 440); g.rotate(-0.16);
    g.strokeStyle = "#c82a2a"; g.lineWidth = 12; g.strokeRect(-290, -84, 580, 168);
    g.lineWidth = 5; g.strokeRect(-276, -70, 552, 140);
    g.fillStyle = "#c82a2a"; g.font = "900 104px 'Arial Black', 'Segoe UI Black', sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText("CANCELLED", 0, 6);
    g.restore();
    const s = clamp((u - hit) / 0.25, 0, 1);
    for (let i = 0; i < 9; i++) { const a = i * 0.7 + 0.3, d = 330 + 60 * (i % 3) + 70 * s, r = 26 * (1 - s * 0.4) * (0.5 + (i % 3) * 0.25); p.dot(450 + Math.cos(a) * d, py + 440 + Math.sin(a) * d * 0.55, r, "#c82a2a"); }
  }
  // the stamp coming down (handle + block), lifting off again
  const down = u < hit ? (u / hit) ** 2 : u < hit + 0.12 ? 1 : 1 - clamp((u - hit - 0.12) / 0.3, 0, 1);
  const sy = -380 + (py + 330 + 380) * down;
  p.poly(rrect(380, sy - 360, 520, sy - 80, 36), "#a2663a", 10);
  p.poly(rrect(300, sy - 90, 600, sy + 36, 16), "#8a4a2a", 10);
  p.poly(rrect(320, sy + 30, 580, sy + 70, 8), "#c82a2a", 8);
  p.poly(rrect(414, sy - 560, 486, sy - 340, 28), SKINT, 9);
  p.poly(rrect(300, sy - 760, 600, sy - 520, 30), "#8a2a3e", 9); // sleeve of the hand
};

/** tally board "20,000+" on a pillar (S10): numerals roll up (value 0..20000) and stop with a plus. 600 x 460 */
export const tallyBoard = (p: Pen, value: number, done: boolean) => {
  const g = p.g;
  p.poly(rrect(8, 8, 592, 452, 22), "#f3ead2", 0);
  p.poly(rrect(8, 8, 592, 452, 22), null, 18);
  p.poly(rrect(34, 34, 566, 118, 12), "#3a2a22", 0);
  ptext(p, "TAILS TODAY", 300, 78, 52, "#f3ead2", "'Arial Black', 'Segoe UI Black', sans-serif");
  const txt = Math.round(value).toLocaleString("en-US") + (done ? "+" : "");
  g.save(); g.fillStyle = "#1d1a20"; g.font = `900 ${txt.length > 6 ? 138 : 160}px Georgia, serif`; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText(txt, 300, 270, 520); g.restore();
  p.stroke([[60, 380], [540, 380]], 8, "#3a2a22");
  for (let i = 0; i < 12; i++) p.stroke([[80 + i * 40, 396], [80 + i * 40, 420]], 5, "#8a6a58");
};

/** glass jar full of rat tails (S2, S27). 400 x 600 */
export const tailJar = (p: Pen, n = 14) => {
  p.poly(rrect(62, 120, 338, 566, 60), "rgba(214,236,244,0.9)", 0);
  const clipJar = rrect(62, 120, 338, 566, 60);
  p.clip(clipJar, () => {
    for (let i = 0; i < n; i++) {
      const x = 96 + ((i * 53) % 210), y0 = 150 + ((i * 37) % 110), a = (i * 1.7) % 2 - 1;
      p.band(curve([x, y0], [x + 40 * a, y0 + 150], [x - 20 * a + 30, 530 - (i % 4) * 14], 8), PINK, 14, 4, "round");
    }
    p.stroke([[100, 160], [100, 500]], 14, "rgba(255,255,255,0.7)");
  });
  // tails poking out of the neck
  for (let i = 0; i < 5; i++) p.band(curve([130 + i * 34, 140], [120 + i * 40 + (i % 2 ? 24 : -26), 56], [110 + i * 44 + (i - 2) * 22, 6 + (i % 3) * 14], 8), PINK, 14, 4, "round");
  p.poly(clipJar, null, 12);
  p.poly(rrect(80, 100, 320, 144, 14), "#9a8a7a", 9);
  p.dot(0, 0, 0);
};

/** a heap of rat tails in baskets (S24). 1000 x 700 */
export const tailPile = (p: Pen, k: number) => {
  const n = 70 + Math.round(120 * k);
  wicker(p, 300, 440, 440, 220); wicker(p, 700, 460, 400, 200);
  p.clip(rrect(0, 0, 1000, 700, 4), () => {
    for (let i = 0; i < n; i++) {
      const a = (i * 2.399) % TAU, d = Math.sqrt(i / n), x = 500 + Math.cos(a) * 380 * d, y = 480 - Math.abs(Math.sin(a)) * 260 * (1 - d * d * 0.6) * (0.4 + k * 0.6) - 40 * (1 - d);
      const l = 90 + (i % 5) * 18, rot = (i * 1.37) % TAU;
      p.band(curve([x, y], [x + Math.cos(rot) * l * 0.5, y + Math.sin(rot) * l * 0.3 - 14], [x + Math.cos(rot) * l, y + Math.sin(rot) * l * 0.5 + 6], 6), PINK, 12, 3.4, "round");
    }
  });
  wicker(p, 300, 440, 440, 220); wicker(p, 700, 460, 400, 200);
  for (let i = 0; i < 24; i++) { const x = 130 + ((i * 71) % 380), y = 420 - ((i * 29) % 30); p.band(curve([x, y], [x + 24, y - 36], [x + 54, y - 8], 6), PINK, 12, 3.4, "round"); }
  for (let i = 0; i < 20; i++) { const x = 560 + ((i * 53) % 300), y = 440 - ((i * 31) % 30); p.band(curve([x, y], [x - 20, y - 36], [x - 50, y - 6], 6), PINK, 12, 3.4, "round"); }
};

// ---------------- 2D overlays ----------------
/** sweat drops flying off the head (t 0..1). 200 x 240 */
export const fxSweat = (p: Pen, t: number) => {
  const g = p.g;
  for (const [x0, y0, vx, s] of [[100, 120, 60, 1], [100, 100, -62, 0.8], [100, 90, 4, 0.9]] as const) {
    const x = x0 + vx * t * 1.2, y = y0 - 70 * t + 110 * t * t, r = 17 * s * (1 - 0.3 * t);
    g.save(); g.translate(x, y); g.rotate(vx / 140);
    p.poly([[0, -r * 1.9], [r, 0], [r * 0.7, r * 0.8], [0, r], [-r * 0.7, r * 0.8], [-r, 0]], "#9fd4ff", 5);
    p.stroke([[-r * 0.35, -r * 0.1], [-r * 0.35, r * 0.5]], 3.2, "#ffffff");
    g.restore();
  }
};
/** question mark popping (t 0..1). 240 x 300 */
export const fxQuestion = (p: Pen, t: number) => {
  const s = 0.4 + 0.6 * Math.min(1, t * 4), g = p.g;
  g.save(); g.translate(120, 160); g.scale(s, s); g.rotate(-0.12 + 0.1 * Math.sin(t * 9));
  g.font = "900 220px 'Arial Black', sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 22; g.strokeStyle = INK; g.lineJoin = "round"; g.strokeText("?", 0, 0);
  g.fillStyle = "#ffd84a"; g.fillText("?", 0, 0);
  g.restore();
};
/** steam puffs shooting out of the ears (t 0..1). 520 x 300 */
export const fxSteam = (p: Pen, t: number) => {
  for (const sd of [-1, 1]) for (let i = 0; i < 4; i++) {
    const u = clamp(t * 1.2 - i * 0.12, 0, 1);
    if (u <= 0) continue;
    const x = 260 + sd * (110 + 110 * u + i * 10), y = 190 - 150 * u - i * 12, r = 24 + 30 * u + i * 4;
    p.ell(x, y, r, r * 0.86, `rgba(255,255,255,${(0.95 - 0.5 * u).toFixed(2)})`, 6 * (1 - u * 0.5));
  }
};
/** one coin popping up over something (t 0..1). 300 x 400 */
export const fxCoinPop = (p: Pen, t: number) => {
  const e = 1 - (1 - clamp(t * 1.6, 0, 1)) ** 3, y = 330 - 210 * e + (t > 0.7 ? 18 * (t - 0.7) : 0);
  coinBig(p, 150, y, 74, t * 10);
  for (let i = 0; i < 6; i++) { const a = -Math.PI * (0.15 + (0.7 * i) / 5), r0 = 100 + 30 * e, r1 = r0 + 28; p.stroke([[150 + Math.cos(a) * r0, y + Math.sin(a) * r0], [150 + Math.cos(a) * r1, y + Math.sin(a) * r1]], 8, "#fff3b0"); }
};
/** a loose coin for coin showers / pops (small). 160 x 160 */
export const fxCoin = (p: Pen, rot: number) => coinBig(p, 80, 80, 56, rot);
/** dust / grain / straw fleck. 80 x 80 */
export const fxFleck = (p: Pen, c: string) => { p.ell(40, 40, 22, 9, c, 4, 0, 360, 30); };
/** drip of water */
export const fxDrip = (p: Pen) => p.poly([[40, 4], [64, 56], [56, 82], [40, 90], [24, 82], [16, 56]], "#a8e0e8", 5);
/** a flat top-down pair of boots walking past (S4). 300 x 400 */
export const fxBootsTop = (p: Pen, ph: number) => {
  for (const sd of [-1, 1]) {
    const y = 200 + sd * 70 * Math.sin(ph * TAU) - 10;
    p.poly(rrect(150 + sd * 52 - 38, y - 90, 150 + sd * 52 + 38, y + 90, 36), "#3a2a22", 10);
    p.stroke([[150 + sd * 52 - 20, y + 62], [150 + sd * 52 + 20, y + 62]], 7, "#1d1520");
  }
};
/** grain grains / rat droppings texture helper (unused marker so tree-shaking keeps the export list obvious) */
export const _unused = [ellPts];
