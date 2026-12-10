// Cards for "He Found Lead in Everything": ROCK, dial board, readout, vial, scale, flask, banner, slab, ocean column, ice core,
// bar chart, pump sign, calendar + stamp, test tube, envelope, puffs. Each is drawn in canvas pixels (the Fx pool uses k = 1).
import { Pen, INK, ptext, ellPts, rrect, curve, P2, mix } from "./toon";

const TAU = Math.PI * 2;
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const BLACK = "'Arial Black', 'Segoe UI Black', sans-serif";
export const GREY = "#8a8c92", GREY_D = "#5e6066";

/** a grey lead blob (flat, inked). 100 x 80 */
export const greyBlob = (p: Pen) => { p.ol = 6; p.poly(ellPts(50, 42, 38, 28, 0, 360, 0, 14).map(([x, y], i) => [x + (i % 2 ? 4 : -3), y] as P2), GREY, 6); p.dot(40, 34, 6, "#b8bac0"); };
/** soft grey puff for exhaust / dust (soft card, no ink). 160 x 160 */
export const greyPuff = (p: Pen) => {
  const g = p.g, gr = g.createRadialGradient(80, 80, 4, 80, 80, 78);
  gr.addColorStop(0, "rgba(120,122,130,0.9)"); gr.addColorStop(0.6, "rgba(130,132,140,0.55)"); gr.addColorStop(1, "rgba(130,132,140,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 160, 160);
};
/** one grey dust speck. 40 x 40 */
export const speck = (p: Pen) => { p.ol = 0; p.dot(20, 20, 9, "#6a6c72"); p.dot(18, 18, 3.5, "#9a9ca4"); };
/** a falling grey drop. 80 x 100 */
export const greyDrop = (p: Pen) => p.poly([[40, 6], [62, 56], [54, 86], [40, 94], [26, 86], [18, 56]], GREY, 6);

/** ROCK, the meteorite: pitted dark lump with two small eyes. 300 x 260 */
export const rockCard = (p: Pen, blink = 0, mood: "calm" | "worried" = "calm") => {
  const pts: P2[] = [];
  for (let i = 0; i < 20; i++) { const a = (i / 20) * TAU, r = 1 + 0.12 * Math.sin(a * 3 + 1) + 0.06 * hh(i, 3); pts.push([150 + Math.cos(a) * 118 * r, 130 + Math.sin(a) * 96 * r]); }
  p.ol = 9;
  p.poly(pts, "#524b52", 9);
  p.ell(110, 80, 52, 30, "#6a636a", 0, 0, 360, -0.4);
  for (const [x, y, r] of [[80, 168, 11], [214, 168, 14], [190, 70, 9], [126, 190, 8], [232, 120, 9]] as const) p.ell(x, y, r, r * 0.7, "#3a343a", 0);
  for (const sx of [-1, 1]) {
    const x = 150 + sx * 38, y = 122;
    if (blink > 0.4) p.stroke([[x - 20, y], [x + 20, y]], 8, INK);
    else { p.ell(x, y, 21, 24, "#ffffff", 6); p.dot(x + sx * 2, y + 3, 8, INK); }
    if (mood === "worried") p.stroke([[x - 22, y - 36 + sx * 6], [x + 20, y - 28 - sx * 6]], 7, INK);
  }
  p.stroke([[128, 178], [172, 178]], 7, INK);
};

/** dial board: gauge with a LEAD zone, needle u 0 (zero) .. 1 (slammed past LEAD), grey blobs k 0..1. 640 x 480 */
export const dialBoard = (p: Pen, u: number, blobs = 0) => {
  p.ol = 10;
  p.poly(rrect(10, 10, 630, 470, 26), "#6a5a46", 10);
  p.poly(rrect(34, 34, 606, 446, 18), "#efe8d4", 7);
  const cx = 320, cy = 360, R = 220;
  const arcPts = (a0: number, a1: number, r: number): P2[] => { const o: P2[] = []; for (let i = 0; i <= 16; i++) { const a = ((a0 + (a1 - a0) * i / 16) * Math.PI) / 180; o.push([cx + Math.cos(a) * r, cy - Math.sin(a) * r]); } return o; };
  for (const [a0, a1, c] of [[170, 120, "#6cc060"], [120, 70, "#f0d048"], [70, 10, "#e04a3a"]] as const) p.poly(arcPts(a0, a1, R).concat(arcPts(a1, a0, R - 56)), c, 6);
  ptext(p, "0", 130, 392, 44, INK, BLACK);
  ptext(p, "LEAD", 470, 130, 46, "#ffffff", BLACK);
  const ang = ((172 - 188 * clamp(u)) * Math.PI) / 180 + (u > 0.05 && u < 0.95 ? 0.03 * Math.sin(u * 90) : 0);
  p.line([[cx, cy], [cx + Math.cos(ang) * (R - 20), cy - Math.sin(ang) * (R - 20)]], "#26262c", 10);
  p.ell(cx, cy, 24, 24, "#26262c", 6);
  for (let i = 0; i < blobs; i++) p.ell(130 + i * 90, 70 + (i % 2) * 20, 28, 20, GREY, 6);
};

/** readout screen: six bars, k 0 (normal) .. 1 (overshooting the top), steady = flat bars. 760 x 560 */
export const readout = (p: Pen, k: number, steady = false) => {
  p.ol = 10;
  p.poly(rrect(10, 10, 750, 550, 30), "#3a424c", 10);
  p.poly(rrect(40, 40, 720, 520, 16), "#10202a", 6);
  const base = [0.25, 0.4, 0.3, 0.5, 0.35, 0.45];
  p.g.save(); p.path(rrect(46, 46, 714, 514, 12), true); p.g.clip();
  for (let i = 0; i < 6; i++) {
    const hgt = (steady ? base[i] * 0.8 : base[i] + k * (0.5 + 0.35 * hh(i, 4)) * 1.6) * 400;
    p.poly([[80 + i * 105, 500], [80 + i * 105, 500 - hgt], [160 + i * 105, 500 - hgt], [160 + i * 105, 500]], i === 3 ? "#e8a030" : "#5ad0a0", 7);
  }
  p.g.restore();
  p.stroke([[60, 500], [700, 500]], 6, "#8aa0b0");
};

/** vial insert: glass tube with liquid (fill 0..1, grey 0..1), falling grey dots (u 0..1), a speck, a red cross behind. 360 x 640 */
export const vial = (p: Pen, o: { fill?: number; grey?: number; dots?: number; speck?: boolean; cross?: boolean }) => {
  p.ol = 9;
  if (o.cross) { p.stroke([[40, 60], [320, 400]], 26, "#d83a3a"); p.stroke([[320, 60], [40, 400]], 26, "#d83a3a"); }
  const fill = o.fill ?? 0.3;
  const tube = rrect(100, 40, 260 - 0, 600, 70).slice();
  const body: P2[] = [[110, 40], [250, 40], [250, 470]].concat(curve([250, 470], [250, 600], [180, 600], 8).slice(1), curve([180, 600], [110, 600], [110, 470], 8).slice(1)) as P2[];
  void tube;
  p.poly(body, "rgba(220,240,250,0.55)", 9);
  const top = 600 - 560 * clamp(fill) * 0.8;
  p.g.save(); p.path(body, true); p.g.clip();
  p.g.fillStyle = mix("#cfeaf4", GREY, clamp(o.grey ?? 0)); p.g.fillRect(100, top, 160, 640 - top);
  p.g.restore();
  p.poly(body, null, 9);
  p.poly(rrect(98, 28, 262, 56, 10), "#c8a878", 8);
  if (o.dots) for (let i = 0; i < 9; i++) {
    const e = clamp(o.dots * 1.4 - i * 0.1), y = 60 + e * (top - 80);
    if (e > 0 && e < 1) p.dot(130 + (i % 3) * 40 + hh(i, 2) * 16, y, 9, GREY);
  }
  if (o.speck) p.dot(180, 400, 11, "#4a4c52");
};

/** balance scale: feather on one pan, flour sacks on the other; tip -1..1 (positive = right pan down). 900 x 640 */
export const scaleCard = (p: Pen, tip: number) => {
  p.ol = 10;
  p.poly([[420, 250], [480, 250], [500, 600], [400, 600]], "#6a5a46", 9);
  p.poly(rrect(340, 590, 560, 630, 12), "#5a4a38", 9);
  const a = tip * 0.2, cx = 450, cy = 240;
  const rot = (x: number, y: number): P2 => [cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a), cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a)];
  p.line([rot(120, 240), rot(780, 240)], "#9a8a6a", 14);
  const pan = (x: number, load: (px: number, py: number) => void) => {
    const [px, py] = rot(x, 240), y = py + 170;
    p.stroke([[px, py], [px - 80, y]], 5, INK); p.stroke([[px, py], [px + 80, y]], 5, INK);
    load(px, y);
    p.poly(ellPts(px, y + 8, 100, 20), "#b8a070", 8);
  };
  pan(120, (px, y) => { p.poly([[px - 34, y - 6], [px, y - 26], [px + 38, y - 4], [px, y + 2]], "#f4f0e6", 5); p.stroke([[px - 40, y - 4], [px + 40, y - 8]], 5, INK); });
  pan(780, (px, y) => { for (const [dx, dy] of [[-40, 0], [30, 0], [-6, -52]] as const) { p.poly(rrect(px + dx - 36, y + dy - 58, px + dx + 36, y + dy + 4, 12), "#f6f2e6", 7); p.stroke([[px + dx - 14, y + dy - 36], [px + dx + 14, y + dy - 36]], 5, "#c8423a"); } });
  p.ell(cx, cy, 22, 22, "#6a5a46", 7);
};

/** distilling flask with a clean drop falling into the beaker (u 0..1), ripples. 640 x 860 */
export const flask = (p: Pen, u: number) => {
  p.ol = 9;
  const bulb = ellPts(240, 250, 130, 130);
  p.poly(bulb, "rgba(225,242,250,0.6)", 9);
  p.g.save(); p.path(bulb, true); p.g.clip(); p.g.fillStyle = "#bfe6f4"; p.g.fillRect(100, 270, 300, 140); p.g.restore();
  p.poly([[205, 140], [275, 140], [270, 40], [210, 40]], "rgba(225,242,250,0.6)", 9);
  p.stroke(curve([240, 30], [330, 0], [450, 60], 10).concat(curve([450, 60], [500, 130], [490, 420], 10).slice(1)), 18, "#a8c8d8");
  p.stroke([[490, 420], [490, 480]], 12, "#a8c8d8");
  const bk = rrect(380, 560, 600, 820, 20);
  p.poly(bk, "rgba(225,242,250,0.55)", 9);
  p.g.save(); p.path(bk, true); p.g.clip(); p.g.fillStyle = "#bfe6f4"; p.g.fillRect(380, 720, 220, 120); p.g.restore();
  const dy = 480 + (700 - 480) * clamp(u * 1.6);
  if (u > 0 && u < 0.65) p.poly([[490, dy - 30], [504, dy + 4], [490, dy + 18], [476, dy + 4]], "#d8f4ff", 5);
  if (u > 0.6) for (const r of [30, 60]) p.arc(490, 725, r * (0.4 + u), r * 0.2, 0, 360, 5, "#ffffff");
};

/** banner reading 4.55 BILLION, unrolling downward (u 0..1). 1200 x 320 */
export const banner = (p: Pen, u: number) => {
  p.ol = 10;
  p.poly(rrect(20, 14, 1180, 40, 10), "#7a5a3a", 9);
  const h = 40 + 250 * clamp(u);
  p.g.save(); p.g.beginPath(); p.g.rect(0, 0, 1200, 40 + h); p.g.clip();
  p.poly([[60, 40], [1140, 40], [1140, 280], [600, 250], [60, 280]], "#f2e6c8", 10);
  p.g.restore();
  if (u > 0.55) ptext(p, "4.55 BILLION", 600, 142, 118, "#c8423a", BLACK);
};

/** stone slab with 4.55 carved in it. 760 x 560 */
export const slab = (p: Pen) => {
  p.ol = 11;
  p.poly([[40, 120], [120, 40], [660, 36], [730, 110], [720, 500], [40, 520]], "#a8a8b0", 11);
  p.poly([[40, 120], [120, 40], [660, 36], [730, 110], [640, 130], [110, 134]], "#c8c8d0", 8);
  ptext(p, "4.55", 380, 320, 200, "#5a5a64", BLACK);
  p.stroke([[130, 210], [250, 190]], 6, "#8a8a92");
};

/** ocean cutaway: water column, grey dots dense at the surface and thin below, two bottles; the sinking bottle at depth u. 600 x 900 */
export const oceanColumn = (p: Pen, u: number) => {
  p.ol = 9;
  const body = rrect(40, 70, 560, 880, 24);
  const g = p.g;
  g.save(); p.path(body, true); g.clip();
  const gr = g.createLinearGradient(0, 70, 0, 880); gr.addColorStop(0, "#7ad0e8"); gr.addColorStop(1, "#143c78");
  g.fillStyle = gr; g.fillRect(0, 70, 600, 820);
  for (let i = 0; i < 150; i++) {
    const d = Math.pow(hh(i, 1), 1.9), y = 100 + d * 760, x = 70 + hh(i, 2) * 460;
    p.dot(x, y, 7 + 4 * (1 - d), "rgba(206,208,214,0.95)");
  }
  g.restore();
  p.poly(body, null, 9);
  p.poly([[20, 66], [120, 40], [220, 70], [320, 40], [420, 70], [520, 42], [580, 66], [580, 90], [20, 90]], "#b8ecff", 7);
  const bottle = (x: number, y: number, grey: number) => {
    p.poly(rrect(x - 34, y - 52, x + 34, y + 58, 16), mix("#d8f0f8", GREY, grey), 8);
    p.poly(rrect(x - 14, y - 84, x + 14, y - 50, 6), "#c8a878", 7);
  };
  const by = 150 + 560 * clamp(u);
  p.stroke([[300, 0], [300, by - 84]], 6, "#d8c8a0");
  bottle(300, by, clamp(1 - u * 1.2));
  bottle(120, 170, 1); bottle(120, 800, 0);
};

/** bottle on a rope (ship side): rope from the top, bottle at depth u 0..1. 200 x 640 */
export const ropeBottle = (p: Pen, u: number, grey = 0) => {
  p.ol = 8;
  const y = 120 + 440 * clamp(u);
  p.stroke([[100, 0], [100, y - 70]], 7, "#d8c8a0");
  p.poly(rrect(66, y - 50, 134, y + 62, 16), mix("#d8f0f8", GREY, grey), 8);
  p.poly(rrect(86, y - 82, 114, y - 48, 6), "#c8a878", 7);
};

/** horizontal ice core: old pale layers at the left, newer grey layers at the right, a thumb on the dark end. 2000 x 400 */
export const iceCore = (p: Pen) => {
  p.ol = 11;
  const body = rrect(20, 80, 1980, 320, 120);
  const g = p.g;
  g.save(); p.path(body, true); g.clip();
  g.fillStyle = "#e4f2fb"; g.fillRect(0, 60, 2000, 280);
  let x = 20;
  for (let i = 0; i < 26; i++) {
    const w = 30 + hh(i, 1) * 50, k = clamp((x - 700) / 1200);
    g.fillStyle = k < 0.04 ? "#b4d2ea" : mix("#a8c8e4", i > 20 ? "#4a4c52" : "#7a7c82", clamp(0.3 + k * (0.5 + 0.5 * hh(i, 3))));
    g.fillRect(x, 60, w * (i % 3 ? 0.7 : 1.0), 280);
    x += w + 20 + 40 * hh(i, 5);
    if (x > 2000) break;
  }
  g.fillStyle = "#3e4046"; g.fillRect(1640, 60, 360, 280);
  g.fillStyle = "rgba(255,255,255,0.45)"; g.fillRect(40, 100, 1920, 24);
  g.restore();
  p.poly(body, null, 11);
  p.ell(1790, 270, 120, 58, "#f0c8a0", 9, 0, 360, 0.1);
};
/** tall clear ice core (vertical, being lifted). 200 x 760 */
export const coreTall = (p: Pen) => {
  p.ol = 10;
  const body = rrect(40, 20, 160, 740, 56);
  p.poly(body, "#dff0fa", 10);
  for (const [y, c] of [[680, "#c8dff0"], [560, "#b8d4e8"], [420, "#9aa8b4"], [260, "#7e848c"], [100, "#5e6066"]] as const) p.g.fillStyle = c, p.g.fillRect(48, y, 104, 40);
  p.poly(body, null, 10);
};

/** bar chart in the snow: five bars growing one after another (u 0..1), the last tall and grey. 640 x 560 */
export const barChart = (p: Pen, u: number) => {
  p.ol = 10;
  p.poly(rrect(10, 10, 630, 550, 26), "#f4f6f8", 10);
  p.stroke([[60, 490], [590, 490]], 8, INK); p.stroke([[60, 80], [60, 490]], 8, INK);
  const hs = [0.14, 0.2, 0.34, 0.55, 1.0];
  for (let i = 0; i < 5; i++) {
    const k = clamp(u * 5.4 - i * 0.9) , h = hs[i] * 360 * k;
    if (h > 2) p.poly([[100 + i * 100, 484], [100 + i * 100, 484 - h], [170 + i * 100, 484 - h], [170 + i * 100, 484]], mix("#8ab4d8", "#4e5056", i / 4), 8);
  }
};

/** pump sign, flip 0..1: LEADED turns round into UNLEADED. 760 x 320 */
export const pumpSign = (p: Pen, flip: number) => {
  p.ol = 11;
  const a = clamp(flip) < 0.5 ? Math.cos(Math.PI * flip) : Math.cos(Math.PI * (1 - flip)), second = flip >= 0.5;
  const g = p.g;
  g.save(); g.translate(380, 160); g.scale(1, Math.max(0.05, a)); g.translate(-380, -160);
  p.poly(rrect(20, 30, 740, 290, 28), second ? "#f4f6f0" : "#f2d03a", 11);
  ptext(p, second ? "UNLEADED" : "LEADED", 380, 164, second ? 96 : 120, second ? "#2f9a4a" : "#c8322a", BLACK);
  g.restore();
};

/** calendar page 1996 with a red BANNED stamp landing (s 0..1, 0 = not yet). 640 x 760 */
export const calendar = (p: Pen, s: number) => {
  p.ol = 10;
  p.poly(rrect(20, 20, 620, 740, 22), "#f8f4ea", 10);
  p.poly([[20, 20], [620, 20], [620, 190], [20, 190]], "#c8423a", 10);
  ptext(p, "1996", 320, 108, 130, "#ffffff", BLACK);
  p.g.fillStyle = "#c8c4b8";
  for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) p.g.fillRect(70 + c * 86, 250 + r * 110, 54, 62);
  if (s > 0) {
    const e = clamp(s * 3), k = 1 + 1.2 * (1 - e) * (1 - e), a = -0.2;
    p.g.save(); p.g.translate(320, 520); p.g.rotate(a); p.g.scale(k, k);
    p.g.globalAlpha = 0.55 + 0.45 * e;
    p.poly(rrect(-250, -90, 250, 90, 14), null, 14);
    p.g.lineWidth = 14; p.g.strokeStyle = "#d02a2a"; p.g.strokeRect(-250, -90, 500, 180);
    ptext(p, "BANNED", 0, 4, 120, "#d02a2a", BLACK);
    p.g.restore();
  }
};

/** test tube with a grey level sinking (level 1..0). 280 x 760 */
export const testTube = (p: Pen, level: number) => {
  p.ol = 9;
  const body: P2[] = [[70, 30], [210, 30], [210, 600]].concat(curve([210, 600], [210, 740], [140, 740], 8).slice(1), curve([140, 740], [70, 740], [70, 600], 8).slice(1)) as P2[];
  p.poly(body, "rgba(220,240,250,0.55)", 9);
  const top = 740 - 600 * clamp(level) * 0.95;
  p.g.save(); p.path(body, true); p.g.clip(); p.g.fillStyle = mix("#e4f2fa", GREY, clamp(level) * 0.9 + 0.1); p.g.fillRect(60, top, 160, 760 - top); p.g.restore();
  p.poly(body, null, 9);
  p.poly(rrect(62, 20, 218, 48, 8), "#c8a878", 7);
  for (let i = 0; i < 5; i++) p.stroke([[70, 150 + i * 100], [100, 150 + i * 100]], 5, INK);
};

/** thick envelope with a seal. 520 x 360 */
export const envelope = (p: Pen) => {
  p.ol = 10;
  p.poly(rrect(20, 40, 500, 330, 16), "#f4ecd4", 10);
  p.poly([[20, 40], [260, 210], [500, 40]], "#e8dcb8", 9);
  p.ell(260, 210, 38, 38, "#c8423a", 8);
  p.poly(rrect(40, 300, 480, 352, 8), "#e0d4ac", 8);
};

/** soft white puff (flour, stone dust). 160 x 160 */
export const whitePuff = (p: Pen) => {
  const g = p.g, gr = g.createRadialGradient(80, 80, 4, 80, 80, 78);
  gr.addColorStop(0, "rgba(250,248,240,0.95)"); gr.addColorStop(0.6, "rgba(245,243,235,0.6)"); gr.addColorStop(1, "rgba(245,243,235,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 160, 160);
};
/** ROCK in a metal clamp with a clock tag whose hand ticks (u 0..1 = turns). 720 x 640 */
export const rockClamp = (p: Pen, u: number, blink = 0) => {
  p.ol = 10;
  p.poly(rrect(300, 520, 420, 620, 12), "#6a6e78", 10);
  p.poly([[330, 420], [390, 420], [400, 530], [320, 530]], "#8a8e98", 10);
  p.poly([[110, 330], [350, 300], [350, 360], [110, 380]], "#8a8e98", 10);
  p.poly([[610, 330], [370, 300], [370, 360], [610, 380]], "#8a8e98", 10);
  p.g.save(); p.g.translate(210, 90); p.g.scale(1.0, 1.0); rockCard(p, blink); p.g.restore();
  // tag with a clock face on a string
  p.stroke([[560, 250], [610, 330]], 5, INK);
  p.ell(600, 450, 92, 92, "#f8f4ea", 10);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; p.stroke([[600 + Math.sin(a) * 74, 450 - Math.cos(a) * 74], [600 + Math.sin(a) * 84, 450 - Math.cos(a) * 84]], 5, INK); }
  const a = u * TAU * 4;
  p.stroke([[600, 450], [600 + Math.sin(a) * 66, 450 - Math.cos(a) * 66]], 7, INK);
  p.stroke([[600, 450], [600 + Math.sin(a / 12) * 42, 450 - Math.cos(a / 12) * 42]], 9, INK);
  p.ell(600, 450, 9, 9, "#c8423a", 0);
};
