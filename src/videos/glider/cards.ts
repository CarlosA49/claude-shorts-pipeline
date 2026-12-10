// Insert / macro / effect cards of "The Jet That Ran Out of Fuel". Every drawing is a Pen drawing on its own canvas
// (cast.ts asks for them by key and canvas size; the pool shares canvases between identical requests). u / t = 0..1 animation.
import { Pen, INK, curve, ptext, mix, P2, rrect, ellPts, clamp, fxBurst, fxPuff } from "./toon";

const WHITE = "#ffffff";
const RED = "#e0392f", ORANGE = "#f08a2c", YEL = "#ffd84a", STEEL = "#aeb8c4", STEEL_D = "#7d8794", PANEL = "#2a3142", PANEL_L = "#3a4258";
const TAU = Math.PI * 2;
const FONT = "'Arial Black', 'Segoe UI Black', sans-serif";
const rad = (d: number) => (d * Math.PI) / 180;

/** round dial centred (cx, cy), radius r; needle 0..1 sweeps -135..+135 deg */
export const dial = (p: Pen, cx: number, cy: number, r: number, needle: number, opt: { face?: string; ticks?: number; tickCol?: string; needleCol?: string; red?: boolean; label?: string; rim?: string } = {}) => {
  const { face = "#f4f1e6", ticks = 9, tickCol = INK, needleCol = RED, rim = STEEL_D } = opt;
  p.ell(cx, cy, r * 1.08, r * 1.08, rim, p.ol);
  p.ell(cx, cy, r, r, face, 0);
  for (let i = 0; i < ticks; i++) {
    const a = rad(-225 + (270 * i) / (ticks - 1));
    p.stroke([[cx + Math.cos(a) * r * 0.78, cy + Math.sin(a) * r * 0.78], [cx + Math.cos(a) * r * 0.93, cy + Math.sin(a) * r * 0.93]], r * 0.05, tickCol);
  }
  if (opt.label) ptext(p, opt.label, cx, cy + r * 0.42, r * 0.22, INK, FONT);
  const a = rad(-225 + 270 * clamp(needle, 0, 1));
  p.stroke([[cx - Math.cos(a) * r * 0.18, cy - Math.sin(a) * r * 0.18], [cx + Math.cos(a) * r * 0.82, cy + Math.sin(a) * r * 0.82]], r * 0.07, needleCol);
  p.dot(cx, cy, r * 0.1, INK);
};

/** S1 altimeter insert with the reading under it. 520 x 620 */
export const altimeter = (p: Pen) => {
  p.ol = 9;
  dial(p, 260, 270, 220, 0.78, { label: "ALT", ticks: 11 });
  p.poly(rrect(70, 500, 450, 600, 18), "#10151f", 8);
  ptext(p, "41,000 FT", 260, 551, 64, "#8bf0a8", FONT);
};

/** S2 fuel gauge macro: needle sinks to E, red lamp blinks. 760 x 760 */
export const fuelGauge = (p: Pen, u: number, blink: boolean) => {
  p.ol = 11;
  p.poly(rrect(30, 30, 730, 730, 60), PANEL, 12);
  p.poly(rrect(60, 60, 700, 700, 46), PANEL_L, 0);
  dial(p, 380, 400, 270, 1 - 0.95 * (1 - (1 - clamp(u, 0, 1)) ** 2), { label: "FUEL", ticks: 9 });
  ptext(p, "F", 560, 250, 70, INK, FONT); ptext(p, "E", 200, 250, 70, RED, FONT);
  p.ell(620, 140, 46, 46, blink ? "#ff3a2c" : "#6a2420", 9);
  if (blink) for (let i = 0; i < 8; i++) { const a = (i * TAU) / 8; p.stroke([[620 + Math.cos(a) * 66, 140 + Math.sin(a) * 66], [620 + Math.cos(a) * 96, 140 + Math.sin(a) * 96]], 9, "#ffb0a0"); }
};

/** S3 weight tray: LB and KG weights, a hand lifts the LB one (u 0..1). 1000 x 520 */
export const tray = (p: Pen, u: number) => {
  p.ol = 10;
  p.poly(rrect(40, 300, 960, 470, 30), STEEL, 12);
  p.poly(rrect(70, 320, 930, 350, 12), "#e4eaf0", 0);
  const weight = (cx: number, base: number, txt: string, col: string) => {
    p.poly([[cx - 90, base], [cx + 90, base], [cx + 66, base - 120], [cx - 66, base - 120]], col, 11);
    p.poly(rrect(cx - 36, base - 170, cx + 36, base - 114, 22), col, 11);
    ptext(p, txt, cx, base - 52, 56, WHITE, FONT);
  };
  weight(300, 320, "KG", "#3b6fb5");
  const lift = clamp((u - 0.35) / 0.4, 0, 1);
  weight(700, 320 - 150 * lift * lift * (3 - 2 * lift), "LB", "#c8473a");
  if (u > 0.3) { // the fueler's hand grips the LB weight
    const hy = 320 - 150 * lift * lift * (3 - 2 * lift) - 180;
    p.poly(rrect(690, hy - 150, 760, hy + 6, 26), "#f08a2c", 10);
    p.poly(rrect(660, hy, 790, hy + 70, 28), "#ffe2c2", 10);
  }
};

/** S4 METRIC poster. 620 x 860 */
export const poster = (p: Pen, flap: number) => {
  p.ol = 11;
  g(p, flap);
  p.poly([[40, 40 + flap * 10], [580, 30], [590, 820], [30, 830 - flap * 8]], "#f6f0dc", 12);
  p.poly([[70, 70], [550, 62], [550, 190], [70, 196]], "#2f5fb0", 9);
  ptext(p, "METRIC", 310, 130, 82, WHITE, FONT);
  ptext(p, "KG", 310, 420, 290, "#2a8a4a", FONT);
  ptext(p, "LB", 310, 700, 170, "#555a64", FONT);
  p.stroke([[110, 780], [510, 620]], 26, RED);
  p.stroke([[110, 620], [510, 780]], 26, RED);
};
const g = (_p: Pen, _f: number) => undefined;

/** S4 wall calendar. 360 x 440 */
export const calendar = (p: Pen) => {
  p.ol = 9;
  p.poly(rrect(20, 20, 340, 420, 20), WHITE, 10);
  p.poly(rrect(20, 20, 340, 130, 20), RED, 10);
  ptext(p, "1983", 180, 76, 74, WHITE, FONT);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) p.dot(66 + c * 57, 190 + r * 52, 9, "#9aa2b0");
};

/** S5 sticker on the fuel-tank port. 420 x 300 */
export const kgSticker = (p: Pen, shine: number) => {
  p.ol = 11;
  p.poly(rrect(30, 40, 390, 260, 28), "#ffe34a", 12);
  ptext(p, "KG", 210, 150, 150, INK, FONT);
  if (shine > 0) p.stroke([[60 + 280 * shine, 50], [20 + 280 * shine, 250]], 22, "rgba(255,255,255,0.8)");
};

/** S6 three fuel gauges, all blank grey. 1000 x 360 */
export const gauges3 = (p: Pen, tap: number) => {
  p.ol = 9;
  p.poly(rrect(20, 40, 980, 330, 40), PANEL, 11);
  for (let i = 0; i < 3; i++) {
    const cx = 190 + i * 310, cy = 185 + (i === 1 ? 3 * Math.sin(tap * 40) : 0);
    p.ell(cx, cy, 112, 112, STEEL_D, 9);
    p.ell(cx, cy, 98, 98, "#8a9098", 0);
    p.stroke([[cx - 60, cy + 4], [cx + 60, cy + 4]], 10, "#6a7078");
  }
};

/** S7 dipstick with a wet line; hatch behind. 640 x 960 */
export const dipstick = (p: Pen, u: number) => {
  p.ol = 11;
  p.poly(rrect(60, 600, 580, 920, 40), STEEL, 12);
  p.ell(320, 640, 200, 52, "#2c3340", 10);
  const top = 40 + 480 * (1 - clamp(u, 0, 1) ** 0.8);
  p.poly(rrect(290, top, 350, 660, 14), "#e9edf2", 11);
  p.poly(rrect(270, top - 40, 370, top + 20, 18), "#3a4258", 10);
  p.clip(rrect(290, top, 350, 660, 14), () => { p.poly([[280, top + 280], [360, top + 280], [360, 700], [280, 700]], "#c98a2a", 0); });
  p.stroke([[290, top + 280], [350, top + 280]], 8, "#7a4a10");
  for (let i = 0; i < 8; i++) p.stroke([[350, top + 40 + i * 40], [336, top + 40 + i * 40]], 6, INK);
};

/** S8 clipboard form with two columns, pencil circles LB (u 0..1). 700 x 960 */
export const clipboard = (p: Pen, u: number) => {
  p.ol = 11;
  p.poly(rrect(40, 70, 660, 930, 36), "#9a6a3a", 12);
  p.poly(rrect(250, 30, 450, 120, 24), STEEL, 11);
  p.poly(rrect(80, 140, 620, 890, 14), "#f8f6ee", 10);
  ptext(p, "FUEL", 350, 210, 70, INK, FONT);
  p.stroke([[350, 280], [350, 840]], 8, INK);
  ptext(p, "LB", 215, 340, 100, "#444a58", FONT); ptext(p, "KG", 485, 340, 100, "#444a58", FONT);
  for (let i = 0; i < 4; i++) { p.stroke([[120, 450 + i * 90], [320, 450 + i * 90]], 7, "#b0b6c0"); p.stroke([[385, 450 + i * 90], [580, 450 + i * 90]], 7, "#b0b6c0"); }
  ptext(p, "9,100", 215, 500, 70, INK, FONT);
  // pencil circles the LB column
  const k = clamp(u, 0, 1), n = Math.round(48 * k);
  const pts: P2[] = [];
  for (let i = 0; i <= n; i++) { const a = (i / 48) * TAU * 1.12 - 1.2; pts.push([215 + 145 * Math.cos(a) + 3 * i / 10, 330 + 80 * Math.sin(a)]); }
  if (pts.length > 1) p.stroke(pts, 14, RED);
};

/** S9 wing tank cutaway: half full of orange fuel, dashed NEEDED line near the top. 800 x 760 */
export const tankCut = (p: Pen, u: number) => {
  p.ol = 11;
  p.poly(rrect(60, 70, 740, 700, 44), "#dff0fa", 12);
  const lvl = 700 - 280 * 1;
  p.clip(rrect(60, 70, 740, 700, 44), () => { p.poly([[40, lvl], [760, lvl], [760, 720], [40, 720]], ORANGE, 0); p.stroke([[60, lvl], [740, lvl]], 8, "#fff0c8"); });
  p.stroke([[70, 170], [730, 170]], 10, RED);
  for (let x = 90; x < 720; x += 60) p.stroke([[x, 170], [x + 22, 170]], 22, "#dff0fa");
  ptext(p, "NEEDED", 400, 125, 56, RED, FONT);
  // an arrow gap grows with u
  const a = clamp(u, 0, 1);
  p.stroke([[650, lvl - 12], [650, lvl - 12 - (lvl - 190) * a]], 12, INK);
  p.poly([[620, 190 + (lvl - 190) * (1 - a)], [680, 190 + (lvl - 190) * (1 - a)], [650, 150 + (lvl - 190) * (1 - a)]], INK, 6);
};

/** S10 red alarm lamp with rays (blink). 700 x 700 */
export const alarm = (p: Pen, on: boolean) => {
  p.ol = 11;
  p.poly(rrect(120, 440, 580, 620, 30), PANEL, 12);
  p.poly([[190, 440], [190, 290], [350, 200], [510, 290], [510, 440]], on ? "#ff3a2c" : "#7a2a26", 12);
  if (on) for (let i = 0; i < 9; i++) { const a = rad(-180 + i * 22.5); p.stroke([[350 + Math.cos(a) * 200, 330 + Math.sin(a) * 160], [350 + Math.cos(a) * 280, 330 + Math.sin(a) * 230]], 14, "#ffd0b0"); }
};

/** S11 engine nacelle, front three-quarter with fan blades spinning down (turn 0..1 of a full circle). 700 x 700 */
export const engine = (p: Pen, turn: number, blur: boolean) => {
  p.ol = 12;
  p.poly([[40, 250], [440, 150], [660, 220], [660, 480], [440, 560], [40, 450]], "#eef2f6", 13);
  p.poly([[40, 250], [140, 232], [140, 468], [40, 450]], STEEL, 0);
  p.stroke([[40, 350], [650, 350]], 14, "#8c939c");
  p.ell(440, 355, 160, 205, "#222a38", 13);
  p.ell(440, 355, 130, 170, "#3a4258", 0);
  p.ell(440, 355, 130, 170, null, 0);
  const n = 12;
  for (let i = 0; i < n; i++) {
    const a = turn * TAU + (i * TAU) / n;
    const x1 = 440 + Math.cos(a) * 118, y1 = 355 + Math.sin(a) * 156;
    p.stroke([[440, 355], [x1, y1]], blur ? 8 : 20, blur ? "rgba(220,230,240,0.45)" : "#d8dee6");
  }
  p.dot(440, 355, 34, STEEL); p.dot(440, 355, 12, INK);
};

/** S12 instrument panel: 4 screens go dark one by one (off = 0..4), 4 dials stay lit, small compass wobbles. 1000 x 760 */
export const panel = (p: Pen, off: number, wob: number) => {
  p.ol = 10;
  p.poly(rrect(20, 20, 980, 740, 50), PANEL, 12);
  for (let i = 0; i < 4; i++) {
    const x = 70 + i * 225, on = i >= off;
    p.poly(rrect(x, 70, x + 195, 270, 16), on ? "#17304a" : "#0a0d14", 9);
    if (on) { p.stroke([[x + 20, 200], [x + 60, 150], [x + 100, 175], [x + 140, 110], [x + 176, 130]], 9, "#7fe8c0"); p.stroke([[x + 20, 240], [x + 176, 240]], 5, "#3a6a8a"); }
  }
  for (let i = 0; i < 4; i++) dial(p, 160 + i * 230, 450, 90, 0.35 + 0.1 * i + 0.01 * Math.sin(wob * 20 + i), { ticks: 7 });
  p.ell(500, 640, 78, 78, STEEL_D, 9); p.ell(500, 640, 66, 66, "#f4f1e6", 0);
  const a = -Math.PI / 2 + 0.5 * Math.sin(wob * 22) * Math.exp(-wob * 1.2);
  p.stroke([[500 - Math.cos(a) * 20, 640 - Math.sin(a) * 20], [500 + Math.cos(a) * 52, 640 + Math.sin(a) * 52]], 9, RED);
  ptext(p, "N", 500, 598, 24, INK, FONT);
};

/** S14 yoke gripped by two hands (steady 0..1 = shake settles). 900 x 600 */
export const yoke = (p: Pen, shake: number) => {
  p.ol = 11;
  const s = 10 * Math.sin(shake * 60) * (1 - shake);
  p.poly([[410, 540], [490, 540], [480, 280], [420, 280]], STEEL_D, 11);
  p.poly(ellPts(450 + s, 210, 340, 110, 180, 360).concat([[110 + s, 210]]), "#2a3142", 12);
  p.poly(rrect(100 + s, 190, 280 + s, 250, 28), "#2a3142", 0);
  for (const hx of [130, 770]) { p.poly(rrect(hx - 70 + s, 120, hx + 70 + s, 270, 40), "#ffe2c2", 11); p.stroke([[hx - 40 + s, 180], [hx + 40 + s, 180]], 6, "#c99668"); }
};

/** S15 glider side view, captain in the open cockpit with a scarf, grin and thumbs up. 1000 x 640 */
export const glider = (p: Pen, t: number) => {
  p.ol = 10;
  const bob = 8 * Math.sin(t * 2.2);
  // wings
  p.poly([[40, 300 + bob], [500, 270 + bob], [960, 300 + bob], [500, 330 + bob]], "#f4f6f8", 11);
  // fuselage
  p.poly(curve([240, 380 + bob], [560, 300 + bob], [900, 360 + bob], 16).concat(curve([900, 360 + bob], [560, 470 + bob], [240, 380 + bob], 16).slice(1)), "#f4f6f8", 12);
  p.poly([[880, 360 + bob], [960, 250 + bob], [990, 260 + bob], [940, 380 + bob]], "#f4f6f8", 10);
  p.poly([[880, 360 + bob], [990, 350 + bob], [990, 372 + bob], [900, 380 + bob]], "#f4f6f8", 8);
  p.poly([[330, 340 + bob], [450, 320 + bob], [470, 350 + bob], [340, 360 + bob]], "#9fd4ee", 9);
  // captain
  const hx = 410, hy = 220 + bob;
  p.poly(rrect(hx - 62, hy + 60, hx + 62, hy + 160, 24), "#243a66", 10);
  p.ell(hx, hy, 80, 82, "#ffe9d2", 11);
  p.poly([[hx - 82, hy - 10], [hx - 30, hy - 78], [hx + 40, hy - 80], [hx + 82, hy - 12], [hx + 40, hy - 40], [hx - 30, hy - 40]], "#f4f4f4", 9);
  p.dot(hx - 26, hy + 8, 6); p.dot(hx + 28, hy + 8, 6);
  p.arc(hx + 2, hy + 18, 30, 24, 10, 170, 7);
  p.poly([[hx - 70, hy + 62], [hx + 70, hy + 62], [hx + 80, hy + 96], [hx - 60, hy + 100]], "#e0392f", 9);
  p.poly([[hx - 66, hy + 90], [hx - 150 - 20 * Math.sin(t * 5), hy + 130], [hx - 150, hy + 160], [hx - 56, hy + 118]], "#e0392f", 9);
  // thumbs up arm
  p.stroke([[hx + 62, hy + 100], [hx + 150, hy + 70], [hx + 170, hy + 10]], 14, "#1c2438");
  p.poly(rrect(hx + 146, hy - 22, hx + 196, hy + 22, 14), "#ffe9d2", 9);
  p.poly(rrect(hx + 158, hy - 54, hx + 178, hy - 16, 8), "#ffe9d2", 8);
};

/** S16 thought bubble with an old airfield: hangar, windsock, runway. 760 x 700 */
export const thought = (p: Pen, u: number) => {
  p.ol = 10;
  const k = clamp(u, 0, 1), e = 1 - (1 - k) ** 3;
  const cx = 380, cy = 320, r = 280 * (0.3 + 0.7 * e);
  p.ell(cx, cy, r * 1.2, r, WHITE, 11);
  p.ell(120 * e + 60, 640 - 30 * e, 40, 36, WHITE, 9); p.ell(70 * e + 40, 690 - 10 * e, 22, 20, WHITE, 8);
  if (k < 0.45) return;
  p.clip(ellPts(cx, cy, r * 1.2 - 14, r - 14), () => {
    p.poly([[0, 0], [800, 0], [800, 700], [0, 700]], "#a8d4f4", 0);
    p.poly([[0, 400], [800, 400], [800, 700], [0, 700]], "#78b858", 0);
    p.poly([[250, 410], [510, 410], [700, 700], [60, 700]], "#6a6e78", 0);
    p.stroke([[380, 420], [380, 700]], 8, WHITE);
    p.poly(rrect(110, 300, 260, 410, 8), "#c9c4b4", 9);
    p.poly([[110, 300], [185, 250], [260, 300]], "#8a4a3a", 9);
    p.stroke([[560, 410], [560, 270]], 8, INK);
    p.poly([[560, 270], [640, 285], [560, 310]], "#ff7a30", 7);
  });
};

/** S16 signpost GIMLI (lower left). 520 x 460 */
export const signpost = (p: Pen, wob: number) => {
  p.ol = 11;
  p.poly(rrect(235, 150, 285, 440, 8), "#8a5a3a", 11);
  const a = 0.04 * Math.sin(wob * 12);
  p.g.save(); p.g.translate(260, 130); p.g.rotate(a); p.g.translate(-260, -130);
  p.poly(rrect(30, 40, 490, 210, 24), "#f6f0dc", 12);
  ptext(p, "GIMLI", 260, 125, 100, "#243a66", FONT);
  p.g.restore();
};

/** S18 worried captain face in a circle insert. 440 x 440 */
export const faceInsert = (p: Pen, t: number) => {
  p.ol = 11;
  p.ell(220, 220, 200, 200, "#cfe6f8", 14);
  p.clip(ellPts(220, 220, 190, 190), () => {
    p.ell(220, 250, 120, 124, "#ffe9d2", 11);
    p.poly([[96, 220], [140, 120], [220, 100], [300, 120], [344, 220], [300, 170], [140, 170]], "#f4f4f4", 9);
    p.poly([[110, 360], [330, 360], [350, 440], [90, 440]], "#243a66", 10);
  });
  p.dot(180, 250, 8); p.dot(262, 250, 8);
  p.stroke([[150, 222], [196, 232]], 7); p.stroke([[290, 222], [244, 232]], 7);
  p.stroke([[190, 310], [220, 298], [250, 310]], 7);
  const y = 160 + 30 * (t % 1);
  p.poly([[330, y - 30], [346, y], [338, y + 20], [322, y + 20], [314, y]], "#9fd4ff", 5);
};

/** S19 crossed controls: boot pushes the right pedal, hands turn the yoke the other way. 900 x 700 */
export const crossed = (p: Pen, t: number) => {
  p.ol = 11;
  const sw = 0.2 * Math.sin(t * 6);
  p.g.save(); p.g.translate(300, 260); p.g.rotate(-0.55 + sw * 0.2); p.g.translate(-300, -260);
  p.poly(ellPts(300, 260, 190, 130), "#2a3142", 13);
  p.poly(ellPts(300, 260, 120, 76), "#7a8494", 0);
  p.stroke([[300, 130], [300, 390]], 26, "#2a3142");
  p.poly(rrect(100, 210, 180, 330, 36), "#ffe2c2", 10); p.poly(rrect(420, 210, 500, 330, 36), "#ffe2c2", 10);
  p.g.restore();
  p.poly(rrect(620, 450, 840, 640, 20), STEEL_D, 12);
  p.poly([[560, 500 + 14 * Math.sin(t * 5)], [740, 470], [780, 560], [570, 600]], "#6a4a2c", 12);
  p.poly(rrect(640, 330, 760, 480, 30), "#243a66", 10);
  // arrows for the opposite directions
  p.poly([[40, 100], [140, 40], [140, 80], [220, 80], [220, 120], [140, 120], [140, 160]], YEL, 8);
  p.poly([[860, 150], [760, 90], [760, 130], [680, 130], [680, 170], [760, 170], [760, 210]], YEL, 8);
};

/** S20 car in side view, arm out of the window with a flat hand that tilts and is pushed back (u 0..1). 1000 x 700 */
export const carHand = (p: Pen, u: number) => {
  p.ol = 11;
  const k = clamp((u - 0.35) / 0.4, 0, 1);
  p.poly([[40, 470], [40, 380], [200, 350], [300, 250], [620, 250], [720, 350], [940, 380], [960, 470], [900, 520], [100, 520]], "#d8402e", 13);
  p.poly([[330, 275], [610, 275], [690, 350], [260, 350]], "#bfe4f6", 10);
  p.poly(rrect(180, 520, 300, 560, 6), INK, 0);
  p.ell(240, 520, 78, 78, "#2a2d36", 12); p.ell(240, 520, 34, 34, STEEL, 8);
  p.ell(740, 520, 78, 78, "#2a2d36", 12); p.ell(740, 520, 34, 34, STEEL, 8);
  // arm and hand out of the window on the right
  const ang = -0.05 + 0.6 * k;
  p.stroke([[560, 330], [700, 300 - 20 * k]], 40, "#243a66");
  p.g.save(); p.g.translate(710, 300 - 20 * k); p.g.rotate(ang);
  p.poly(rrect(0, -24, 170, 24, 22), "#ffe2c2", 11);
  p.stroke([[40, -10], [150, -10]], 5, "#c99668");
  p.g.restore();
  for (let i = 0; i < 5; i++) {
    const y = 180 + i * 50, off = ((u * 600 + i * 90) % 400);
    p.stroke([[900 - off, y], [980 - off, y]], 8, "#cfe6f8");
  }
  void mix;
};

/** wind arrow pushing from the left (flat card, points right). 460 x 200 */
export const windArrow = (p: Pen) => {
  p.ol = 10;
  p.poly([[20, 70], [300, 70], [300, 20], [440, 100], [300, 180], [300, 130], [20, 130]], "#bfe4ff", 11);
  p.stroke([[60, 100], [260, 100]], 6, "#ffffff");
};
/** small arrow along the flight path. 360 x 140 */
export const pathArrow = (p: Pen) => {
  p.ol = 9;
  p.poly([[20, 55], [220, 55], [220, 20], [340, 70], [220, 120], [220, 85], [20, 85]], YEL, 9);
};

/** S22 airspeed dial that holds steady. 520 x 560 */
export const speedDial = (p: Pen, t: number) => {
  p.ol = 9;
  dial(p, 260, 250, 220, 0.5 + 0.01 * Math.sin(t * 30), { label: "SPEED", ticks: 11 });
  ptext(p, "STEADY", 260, 520, 56, "#2a8a4a", FONT);
};

/** S25 spark burst (fxBurst) and S25 dust (fxPuff) re-exported with the canvas sizes cast.ts uses: 500 x 500, 300 x 300 */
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

/** S28 checkered flag on a pole, fluttering. 500 x 640 */
export const flag = (p: Pen, t: number) => {
  p.ol = 10;
  p.poly(rrect(60, 40, 90, 620, 10), STEEL_D, 10);
  const cols = 6, rows = 4, cw = 60, ch = 56;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const x0 = 95 + c * cw, y0 = 60 + r * ch, w = (cc: number) => 12 * Math.sin(t * 7 + cc * 0.9) * (cc / cols);
    p.poly([[x0, y0 + w(c)], [x0 + cw, y0 + w(c + 1)], [x0 + cw, y0 + ch + w(c + 1)], [x0, y0 + ch + w(c)]], (r + c) % 2 ? INK : WHITE, 3);
  }
};

/** hand holding a sandwich (parent). 300 x 300 */
export const sandwich = (p: Pen) => {
  p.ol = 8;
  p.poly([[40, 190], [260, 190], [250, 250], [50, 250]], "#e8c070", 9);
  p.poly([[40, 190], [260, 190], [250, 150], [50, 150]], "#8ac04a", 8);
  p.poly([[50, 150], [250, 150], [240, 100], [60, 100]], "#e8c070", 9);
};
