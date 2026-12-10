// Emus, props, boards, stamps and effect cards of "The Army That Lost to Emus". Every drawing is a Pen drawing on its own canvas
// (cast.ts asks for them by key and canvas size; the pool shares canvases between identical requests). u / t = 0..1 animation.
import { Pen, INK, curve, ptext, mix, P2, rrect, clamp, fxBurst, fxPuff } from "./toon";

const WHITE = "#ffffff";
const RED = "#d83a2e", GOLD = "#e8b84a", BRASS = "#d8a838", STEEL = "#aeb8c4", STEEL_D = "#6a707c";
const TAU = Math.PI * 2;
const FONT = "'Arial Black', 'Segoe UI Black', sans-serif";
const EMU = "#7a6048", EMU_D = "#5a4634", EMU_L = "#9a7c5c", NECK = "#aab4c0", HEAD = "#fffaf0", BEAK = "#d8b080";
const rad = (d: number) => (d * Math.PI) / 180;

// ---------------- emus ----------------
export type EmuMode = "stand" | "run" | "sit" | "step";
const ringedEye = (p: Pen, x: number, y: number, r: number, blink: boolean, dir = 1) => {
  if (blink) { p.stroke([[x - r, y], [x + r, y + 2]], 8, INK); return; }
  p.ell(x, y, r * 1.25, r * 1.25, "#f0a030", 6);
  p.ell(x, y, r * 0.85, r * 0.85, WHITE, 0);
  p.dot(x + dir * r * 0.22, y, r * 0.42, INK);
};
const feathers = (p: Pen, cx: number, cy: number, rx: number, ry: number, n: number) => {
  for (let i = 0; i < n; i++) {
    const a = rad(20 + (140 * i) / (n - 1)), x = cx + rx * Math.cos(a) * 0.92, y = cy + ry * Math.sin(a) * 0.95;
    p.poly([[x - 26, y - 8], [x + 6, y + 36], [x + 28, y - 8]], EMU_D, 5);
  }
};

/** side view, facing right, 600 x 800 design (feet at y = 790). phase 0..3 (run cycle) */
export const emuSide = (p: Pen, o: { mode: EmuMode; phase: number; blink?: boolean; tilt?: number; scarf?: boolean }) => {
  p.ol = 9;
  const dy = o.mode === "sit" ? 170 : 0, tilt = o.tilt ?? 0;
  const hip: P2 = [250, 575 + dy * 0.2];
  if (o.mode !== "sit") {
    for (const [off, far] of [[0.5, true], [0, false]] as const) {
      let ang = 0.04 * (far ? 1 : -1), up = 0;
      if (o.mode === "run") { const a = (o.phase / 4 + off) * TAU; ang = Math.sin(a) * 0.8; up = Math.max(0, Math.cos(a)) * 55; }
      if (o.mode === "step") { ang = far ? 0.32 : -0.25; up = far ? 20 : 0; }
      const foot: P2 = [hip[0] + 215 * Math.sin(ang), hip[1] + 215 * Math.cos(ang) - up], knee: P2 = [hip[0] + 110 * Math.sin(ang) - 22, hip[1] + 105 * Math.cos(ang)];
      p.line([hip, knee, foot], far ? "#2a2a32" : "#17171c", 13);
      p.stroke([foot, [foot[0] + 46, foot[1] + 4]], 12, "#17171c");
    }
  } else {
    p.stroke([[190, 740], [330, 744]], 14, "#17171c");
  }
  feathers(p, 270, 470 + dy, 195, 140, 6);
  p.ell(95, 455 + dy, 75, 55, EMU, 9, 0, 360, 15);
  p.ell(270, 470 + dy, 195, 140, EMU, 9, 0, 360, 6);
  p.ell(300, 520 + dy, 130, 70, EMU_L, 0, 0, 360, 6);
  p.line(curve([385, 430 + dy], [425 + tilt * 0.5, 300 + dy * 0.5], [440 + tilt, 160]), NECK, 32);
  if (o.scarf) {
    p.line(curve([372, 405 + dy], [405, 440 + dy], [440, 410 + dy]), RED, 20);
    p.poly([[390, 425 + dy], [350, 520 + dy], [380, 525 + dy], [420, 435 + dy]], RED, 6);
  }
  p.ell(450 + tilt, 135, 52, 44, HEAD, 9);
  p.poly([[497 + tilt, 125], [562 + tilt, 142], [497 + tilt, 162]], BEAK, 7);
  ringedEye(p, 468 + tilt, 120, 17, !!o.blink);
};

/** front view looking at the lens, 600 x 1000 design (soles at y = 975) */
export const emuFront = (p: Pen, o: { blink?: boolean; tilt?: number; scarf?: boolean; sit?: boolean }) => {
  p.ol = 10;
  const t = o.tilt ?? 0, by = o.sit ? 60 : 0;
  p.stroke([[250, 900 + by], [246, 972]], 16, "#17171c"); p.stroke([[350, 900 + by], [354, 972]], 16, "#17171c");
  p.stroke([[246, 972], [210, 976]], 12, "#17171c"); p.stroke([[354, 972], [390, 976]], 12, "#17171c");
  p.ell(300, 735 + by, 178, 230, EMU, 10);
  p.ell(300, 800 + by, 110, 140, EMU_L, 0);
  for (let i = 0; i < 5; i++) p.poly([[170 + i * 65, 905 + by], [195 + i * 65, 955 + by], [215 + i * 65, 905 + by]], EMU_D, 5);
  p.line([[300, 560 + by], [300 + t * 0.5, 400], [300 + t, 235]], NECK, 46);
  if (o.scarf) { p.line([[236, 560 + by], [300, 595 + by], [364, 560 + by]], RED, 28); p.poly([[318, 585 + by], [340, 690 + by], [372, 680 + by], [350, 575 + by]], RED, 7); }
  p.ell(300 + t, 180, 76, 68, HEAD, 11);
  ringedEye(p, 272 + t, 170, 22, !!o.blink, 0); ringedEye(p, 328 + t, 170, 22, !!o.blink, 0);
  p.poly([[284 + t, 205], [316 + t, 205], [300 + t, 244]], BEAK, 7);
};

/** top view for the burst shot, 200 x 120 canvas, pointing right */
export const emuTop = (p: Pen) => {
  p.ol = 5;
  p.line([[100, 60], [160, 58]], NECK, 14, false);
  p.ell(80, 60, 56, 36, EMU, 5);
  p.ell(170, 58, 15, 13, HEAD, 4);
};

// ---------------- guns, crate, truck ----------------
/** Lewis gun on a tripod, facing right. 800 x 520 */
export const gun = (p: Pen, spark = 0) => {
  p.ol = 9;
  for (const [x1, y1] of [[240, 500], [560, 500], [410, 508]] as const) p.line([[420, 310], [x1, y1]], "#4a4f58", 14);
  p.poly([[345, 270], [190, 300], [175, 345], [345, 305]], "#7a5a3a", 8);
  p.poly(rrect(330, 248, 690, 300, 16), STEEL_D, 9);
  for (let i = 0; i < 7; i++) p.stroke([[440 + i * 34, 252], [440 + i * 34, 296]], 8, STEEL);
  p.poly(rrect(690, 262, 785, 286, 8), "#2a2e36", 7);
  p.ell(470, 205, 84, 70, STEEL, 9);
  p.ell(470, 205, 52, 42, STEEL_D, 6); p.dot(470, 205, 10, INK);
  p.poly(rrect(395, 296, 430, 360, 6), "#2a2e36", 6);
  if (spark > 0) fxBurstAt(p, 740, 275, spark);
};
const fxBurstAt = (p: Pen, x: number, y: number, t: number) => {
  for (let i = 0; i < 8; i++) { const a = (i * TAU) / 8, r0 = 14, r1 = 14 + 70 * t; p.stroke([[x + r0 * Math.cos(a), y + r0 * Math.sin(a)], [x + r1 * Math.cos(a), y + r1 * Math.sin(a)]], 8, "#ffd84a"); }
};

/** two gun barrels with a drum, brass glint. 1000 x 420 */
export const barrels = (p: Pen, glint: number) => {
  p.ol = 10;
  for (const y of [90, 250]) {
    p.poly(rrect(40, y, 800, y + 70, 24), STEEL_D, 10);
    for (let i = 0; i < 12; i++) p.stroke([[120 + i * 50, y + 6], [120 + i * 50, y + 64]], 10, STEEL);
    p.poly(rrect(800, y + 18, 960, y + 52, 12), "#2a2e36", 8);
    p.ell(300, y - 10, 90, 60, STEEL, 10); p.dot(300, y - 10, 12, INK);
  }
  const g = clamp(glint, 0, 1);
  if (g > 0) { for (let i = 0; i < 4; i++) { const a = (i * TAU) / 4 + 0.3; p.stroke([[560 + 10 * Math.cos(a), 150 + 10 * Math.sin(a)], [560 + 60 * g * Math.cos(a), 150 + 60 * g * Math.sin(a)]], 9, "#fff6c0"); } p.dot(560, 150, 16, WHITE); }
};

/** crate with a stencil and a spilling belt of bullets. 700 x 520 */
export const crate = (p: Pen, txt: string) => {
  p.ol = 10;
  p.poly(rrect(40, 100, 640, 480, 14), "#b08850", 11);
  for (const y of [220, 340]) p.stroke([[50, y], [630, y]], 8, "#8a6a3a");
  p.stroke([[160, 110], [160, 470]], 8, "#8a6a3a"); p.stroke([[520, 110], [520, 470]], 8, "#8a6a3a");
  p.poly(rrect(160, 150, 520, 330, 8), "#d8c090", 7);
  ptext(p, txt, 340, 240, txt.length > 5 ? 72 : 90, "#2a2420", FONT);
  for (let i = 0; i < 7; i++) { const x = 120 + i * 62, y = 100 - Math.sin(i * 0.7) * 22 + i * 4; p.poly(rrect(x, y - 26, x + 30, y + 40, 8), BRASS, 5); p.poly([[x, y - 26], [x + 15, y - 52], [x + 30, y - 26]], "#c06838", 5); }
};

/** army truck, side view facing right, with a gun on the bed. 1000 x 560 */
export const truck = (p: Pen, wob = 0) => {
  p.ol = 10;
  const KH = "#a8946a", KD = "#8a7850";
  p.poly(rrect(50, 220, 580, 350, 12), KH, 11);
  for (const x of [120, 250, 380, 510]) p.stroke([[x, 232], [x, 340]], 7, KD);
  p.poly(rrect(580, 160, 900, 350, 22), KH, 11);
  p.poly(rrect(650, 190, 860, 285, 12), "#bfe0f0", 8);
  p.poly(rrect(50, 340, 940, 420, 14), KD, 11);
  for (const x of [220, 700, 820]) { p.ell(x, 440 + wob, 78, 78, "#26262e", 10); p.ell(x, 440 + wob, 34, 34, STEEL, 6); }
  p.line([[220, 214], [300, 130]], "#4a4f58", 9, false); p.line([[360, 214], [300, 130]], "#4a4f58", 9, false);
  p.poly(rrect(250, 100, 520, 140, 12), STEEL_D, 9);
  p.ell(310, 80, 46, 36, STEEL, 8);
  p.poly(rrect(520, 108, 600, 130, 6), "#2a2e36", 6);
};

// ---------------- boards, paper, stamps ----------------
/** chalk board on a post. 900 x 520 */
export const board = (p: Pen, text: string, o: { arrow?: boolean; sub?: string; crooked?: number; size?: number } = {}) => {
  p.ol = 11;
  const g = p.g; g.save(); g.translate(450, 250); g.rotate(o.crooked ?? 0); g.translate(-450, -250);
  p.poly(rrect(60, 40, 840, 440, 22), "#2f4a3c", 12);
  p.poly(rrect(78, 58, 822, 422, 14), "#3a5a48", 0);
  if (o.sub) ptext(p, o.sub, 450, 120, 54, "#e8e8e0", FONT);
  ptext(p, text, 450, o.sub ? 270 : 240, o.size ?? (text.length > 6 ? 130 : 180), "#f4f4ec", FONT);
  if (o.arrow) { p.poly([[730, 200], [780, 200], [780, 330], [820, 330], [755, 400], [690, 330], [730, 330]], RED, 8); }
  g.restore();
  p.poly(rrect(420, 440, 480, 515, 6), "#8a6a3a", 9);
};

const PRICES = ["5/-", "4/6", "3/9", "2/-", "1/3"];
/** falling wheat price board: step 0..4 + frac u */
export const priceBoard = (p: Pen, step: number, u: number, crooked: number) => {
  board(p, PRICES[Math.min(4, step)], { arrow: true, sub: "WHEAT", crooked });
  const g = p.g; void g;
  if (u > 0 && step > 0) { const y = 240 + 300 * u * u; p.g.save(); p.g.beginPath(); p.g.rect(78, 58, 744, 364); p.g.clip(); ptext(p, PRICES[step - 1], 450, y, 160, "#f4f4ec", FONT); p.g.restore(); }
};

/** petition / form with a stamp that lands at u 0..1 (u < 0: none). 800 x 700 */
export const paperStamp = (p: Pen, kind: "ARMY" | "PAID", u: number, head: string) => {
  p.ol = 10;
  p.poly([[60, 70], [740, 56], [752, 640], [48, 652]], "#f6f0dc", 11);
  ptext(p, head, 400, 128, 60, "#3a3a44", FONT);
  for (let i = 0; i < 6; i++) p.stroke([[110, 200 + i * 52], [690 - (i % 3) * 70, 196 + i * 52]], 9, "#8a8a96");
  p.stroke([[110, 560], [300, 556]], 8, "#2a3a6a");
  if (u >= 0) {
    const col = kind === "ARMY" ? "#2a7a4a" : RED, s = 1 + 0.5 * (1 - clamp(u * 3, 0, 1)) ** 2, g = p.g;
    g.save(); g.translate(430, 400); g.rotate(-0.16); g.scale(s, s);
    g.lineWidth = 16; g.strokeStyle = col; g.strokeRect(-250, -90, 500, 180);
    g.lineWidth = 6; g.strokeRect(-232, -72, 464, 144);
    g.font = `900 130px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = col; g.fillText(kind, 0, 6);
    g.restore();
    if (kind === "PAID" && u > 0.1) for (let i = 0; i < 3; i++) { const t = clamp((u - 0.1) * 1.4 - i * 0.12, 0, 1), y = 560 - 380 * Math.sin(t * Math.PI) * (0.8 + 0.15 * i); if (t > 0 && t < 1) { p.ell(180 + i * 220, y, 34, 34, GOLD, 8); ptext(p, "$", 180 + i * 220, y, 34, "#8a6a1a", FONT); } }
  }
};

/** page of a wall calendar, the old page folds up (flip 0..1). 700 x 800 */
export const calendar = (p: Pen, day: string, prev: string | null, flip: number, month = "NOV") => {
  p.ol = 11;
  const page = (d: string, y0: number) => {
    p.poly(rrect(60, y0 + 90, 640, y0 + 720, 24), "#f8f4e8", 11);
    p.poly([[60, y0 + 90], [640, y0 + 90], [640, y0 + 210], [60, y0 + 210]], RED, 11);
    ptext(p, month + " 1932", 350, y0 + 150, 66, WHITE, FONT);
    ptext(p, d, 350, y0 + 450, d.length > 1 ? 300 : 380, "#2a2a34", FONT);
  };
  page(day, 0);
  if (prev && flip < 1) { const g = p.g, k = 1 - flip; g.save(); g.translate(0, 90); g.scale(1, Math.max(0.02, k)); g.translate(0, -90); page(prev, 0); g.restore(); }
  p.ell(350, 90, 26, 26, STEEL_D, 8);
};

/** the major's report. lines revealed by ink0, ink1 (0..1). 800 x 900 */
export const report = (p: Pen, l1: string, l2: string, ink0: number, ink1: number) => {
  p.ol = 11;
  p.poly([[60, 60], [740, 48], [752, 840], [48, 852]], "#f6f0dc", 12);
  ptext(p, "REPORT", 400, 130, 70, "#3a3a44", FONT);
  p.stroke([[100, 190], [700, 186]], 8, "#8a8a96");
  const line = (txt: string, y: number, sz: number, k: number) => { if (k <= 0) return; p.g.save(); p.g.beginPath(); p.g.rect(60, y - 90, 680 * clamp(k, 0, 1) + 20, 180); p.g.clip(); ptext(p, txt, 400, y, sz, "#2a2a6a", FONT); p.g.restore(); };
  line(l1, 380, l1.length > 5 ? 118 : 170, ink0);
  line(l2, 640, 70, ink1);
};

/** ten brass bullets in a row pointing right, numbers pop 1..n. 1100 x 320 */
export const bullets = (p: Pen, n: number) => {
  p.ol = 7;
  for (let i = 0; i < 10; i++) {
    const x = 40 + i * 104;
    p.poly(rrect(x, 150, x + 60, 280, 8), BRASS, 7);
    p.poly([[x, 150], [x + 30, 70], [x + 60, 150]], "#c06838", 7);
    p.stroke([[x + 8, 255], [x + 52, 255]], 7, "#a07a20");
    if (i < n) ptext(p, String(i + 1), x + 30, 30, 62, WHITE, FONT);
  }
};
/** telegram. 800 x 520 */
export const telegram = (p: Pen) => {
  p.ol = 10;
  p.poly([[50, 60], [750, 44], [760, 470], [40, 484]], "#f4e8a8", 11);
  ptext(p, "TELEGRAM", 400, 120, 54, "#4a4a54", FONT);
  ptext(p, "RECALL", 400, 290, 170, RED, FONT);
  p.stroke([[110, 410], [680, 404]], 8, "#8a8a70");
};
/** BOUNTY poster. 620 x 860 */
export const poster = (p: Pen) => {
  p.ol = 11;
  p.poly([[40, 40], [580, 30], [590, 820], [30, 830]], "#f6f0dc", 12);
  p.poly([[70, 70], [550, 62], [550, 210], [70, 216]], RED, 9);
  ptext(p, "BOUNTY", 310, 140, 110, WHITE, FONT);
  p.line([[310, 640], [330, 520], [350, 400]], NECK, 40);
  p.ell(350, 360, 82, 72, HEAD, 10);
  p.dot(335, 345, 12, INK); p.dot(375, 345, 12, INK);
  p.poly([[330, 385], [370, 385], [350, 430]], BEAK, 6);
  p.poly(rrect(110, 700, 510, 790, 12), "#2a7a4a", 9);
  ptext(p, "PAID", 310, 746, 70, WHITE, FONT);
};
/** wheat ears macro. 800 x 1000 */
export const wheat = (p: Pen, wob: number) => {
  p.ol = 9;
  for (const [x, lean, hh] of [[210, -0.12, 760], [400, 0.02, 880], [590, 0.14, 800]] as const) {
    const sw = Math.sin(wob * TAU + x * 0.01) * 0.07, a = lean + sw, tx = x + Math.sin(a) * hh, ty = 1000 - Math.cos(a) * hh;
    p.line([[x - 30, 1000], [(x + tx) / 2, 1000 - hh * 0.5], [tx, ty]], "#b8a040", 14);
    for (let i = 0; i < 7; i++) {
      const k = i / 6, ex = tx - Math.sin(a) * i * 52, ey = ty + Math.cos(a) * i * 52 + 70;
      for (const s of [-1, 1]) {
        p.ell(ex + s * 26, ey - 30, 20, 38, GOLD, 7, 0, 360, s * 25 + a * 57);
        p.stroke([[ex + s * 36, ey - 60], [ex + s * 62 + s * k * 12, ey - 150]], 5, "#b8903a");
      }
    }
    p.ell(tx, ty - 40, 22, 44, GOLD, 7, 0, 360, a * 57);
  }
};
/** small pile of feather puffs and dust marks. 1000 x 300 */
export const pile = (p: Pen) => {
  p.ol = 6;
  for (let i = 0; i < 5; i++) p.ell(130 + i * 70, 220 - (i % 2) * 20, 50, 36, i % 2 ? EMU_L : "#e8e0d0", 6);
  for (let i = 0; i < 6; i++) p.ell(560 + i * 70, 250, 44, 10, "#a08860", 0);
  p.ell(300, 260, 140, 14, "#a08860", 0);
};
/** foreground mud dam wall. 1200 x 400 */
export const dam = (p: Pen) => {
  p.ol = 12;
  p.poly([[0, 120], [160, 60], [420, 90], [700, 50], [980, 90], [1200, 70], [1200, 400], [0, 400]], "#8a6a48", 13);
  for (let i = 0; i < 9; i++) p.stroke([[40 + i * 130, 160 + (i % 3) * 50], [110 + i * 130, 170 + (i % 3) * 50]], 8, "#6a4e34");
};
/** sun or moon disc. 300 x 300 */
export const disc = (p: Pen, moon: boolean) => {
  p.ol = 9;
  if (!moon) { for (let i = 0; i < 12; i++) { const a = (i * TAU) / 12; p.stroke([[150 + 100 * Math.cos(a), 150 + 100 * Math.sin(a)], [150 + 140 * Math.cos(a), 150 + 140 * Math.sin(a)]], 14, "#ffc040"); } p.ell(150, 150, 84, 84, "#ffd84a", 9); }
  else { p.ell(150, 150, 84, 84, "#e8ecf8", 9); p.ell(190, 130, 66, 66, "#cfd6ee", 0); p.dot(110, 170, 12, "#b8c0dc"); }
};
/** spring + broken part. 300 x 300 */
export const gunPart = (p: Pen, t: number) => {
  p.ol = 8;
  const g = p.g; g.save(); g.translate(150, 150); g.rotate(t * 9); g.translate(-150, -150);
  const pts: P2[] = []; for (let i = 0; i <= 40; i++) pts.push([70 + i * 4.2, 150 + 36 * Math.sin(i * 1.1) * (i % 2 ? 1 : -0.4)]);
  p.stroke(pts, 10, STEEL_D);
  p.poly(rrect(110, 100, 190, 130, 8), STEEL, 8); p.ell(150, 200, 28, 28, STEEL, 7);
  g.restore();
};
export const feather = (p: Pen, t: number) => {
  for (let i = 0; i < 5; i++) {
    const a = rad(200 + i * 35), d = 30 + 90 * t, x = 150 + d * Math.cos(a) + 20 * Math.sin(t * 6 + i), y = 190 + d * 0.8 * Math.sin(a) + 90 * t * t;
    p.ell(x, y, 24 * (1 - 0.4 * t), 9, i % 2 ? EMU_L : "#efe6d6", 4, 0, 360, i * 40 + t * 120);
  }
};
export const ten = (p: Pen) => { p.ol = 10; p.poly(rrect(20, 20, 280, 220, 50), WHITE, 11); p.poly([[90, 215], [70, 290], [150, 215]], WHITE, 11); p.poly([[93, 200], [88, 214], [140, 214]], WHITE, 0); ptext(p, "10", 150, 125, 130, RED, FONT); };

// ---------------- effects ----------------
export const spark = (p: Pen, t: number) => { fxBurst(p, t, "#ffd84a", 12, 40, 230); };
export const dust = (p: Pen, t: number) => { fxPuff(p, t); };
/** sweat drops (t 0..1). 240 x 240 */
export const sweat = (p: Pen, t: number) => {
  const g = p.g;
  for (const [x0, y0, vx, s] of [[100, 120, 60, 1], [100, 100, -62, 0.8], [100, 90, 4, 0.9]] as const) {
    const x = x0 + vx * t * 1.2, y = y0 - 70 * t + 110 * t * t, r = 17 * s * (1 - 0.3 * t);
    g.save(); g.translate(x, y); g.rotate(vx / 140);
    p.poly([[0, -r * 1.9], [r, 0], [r * 0.7, r * 0.8], [0, r], [-r * 0.7, r * 0.8], [-r, 0]], "#9fd4ff", 5);
    g.restore();
  }
};
/** question mark popping (t 0..1). 240 x 300 */
export const question = (p: Pen, t: number) => {
  const s = 0.4 + 0.6 * Math.min(1, t * 4), g = p.g;
  g.save(); g.translate(120, 160); g.scale(s, s); g.rotate(-0.12 + 0.1 * Math.sin(t * 9));
  g.font = "900 220px 'Arial Black', sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 22; g.strokeStyle = INK; g.lineJoin = "round"; g.strokeText("?", 0, 0);
  g.fillStyle = "#ffd84a"; g.fillText("?", 0, 0);
  g.restore();
};
void mix;
