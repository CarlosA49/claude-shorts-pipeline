// Insert / macro / effect cards of "They Painted the Tank Brown to Hide a Leak". Every drawing is a Pen drawing on its own canvas
// (cast.ts asks for them by key and canvas size; the pool shares canvases between identical requests). u / t = 0..1 animation.
import { Pen, INK, ptext, rrect, clamp, fxBurst, fxPuff } from "./toon";

const WHITE = "#ffffff", RED = "#e0392f", YEL = "#ffd84a", STEEL = "#aeb8c4", STEEL_D = "#7d8794", BROWN = "#6b3a1c", BROWN_L = "#9a5a2a";
const FONT = "'Arial Black', 'Segoe UI Black', sans-serif";
const rad = (d: number) => (d * Math.PI) / 180;

const dial = (p: Pen, cx: number, cy: number, r: number, needle: number, label?: string) => {
  p.ell(cx, cy, r * 1.08, r * 1.08, STEEL_D, p.ol);
  p.ell(cx, cy, r, r, "#f4f1e6", 0);
  for (let i = 0; i < 9; i++) { const a = rad(-225 + (270 * i) / 8); p.stroke([[cx + Math.cos(a) * r * 0.78, cy + Math.sin(a) * r * 0.78], [cx + Math.cos(a) * r * 0.93, cy + Math.sin(a) * r * 0.93]], r * 0.05, INK); }
  if (label) ptext(p, label, cx, cy + r * 0.45, r * 0.4, INK, FONT);
  const a = rad(-225 + 270 * clamp(needle, 0, 1));
  p.stroke([[cx - Math.cos(a) * r * 0.18, cy - Math.sin(a) * r * 0.18], [cx + Math.cos(a) * r * 0.82, cy + Math.sin(a) * r * 0.82]], r * 0.07, RED);
  p.dot(cx, cy, r * 0.1, INK);
};
const arc = (p: Pen, cx: number, cy: number, r: number, a0: number, a1: number, col: string, w: number) => {
  const pts: [number, number][] = []; for (let i = 0; i <= 14; i++) { const a = rad(a0 + ((a1 - a0) * i) / 14); pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
  p.stroke(pts, w, col);
};

/** macro: brown brush stroke laid over a rivet seam, a bead of syrup squeezes out (u 0..1). 800 x 800 */
export const brushSeam = (p: Pen, u: number) => {
  p.ol = 10;
  p.poly(rrect(30, 30, 770, 770, 40), BROWN, 12);
  p.stroke([[40, 400], [760, 400]], 26, "#3a1a08");
  for (let x = 70; x < 760; x += 60) p.dot(x, 400, 10, "#2a1204");
  const w = 160 + 520 * clamp(u * 1.4, 0, 1);
  p.stroke([[60, 300], [60 + w, 300]], 120, "#8a4a22"); p.stroke([[60, 285], [60 + w, 285]], 36, "#a8622e");
  p.poly([[60 + w - 20, 240], [60 + w + 70, 300], [60 + w - 20, 360]], "#c8c0b0", 8); // brush tip
  p.ell(400, 470 + 30 * u, 36, 52 + 14 * u, "#b8661e", 8); // bead
};
/** top-down water poured onto the tank floor (u 0..1). 800 x 800 */
export const waterPour = (p: Pen, u: number) => {
  p.ol = 10;
  p.poly(rrect(30, 30, 770, 770, 40), "#4a4a52", 12);
  p.ell(400, 430, 60 + 260 * u, 50 + 200 * u, "#6ab0e8", 10);
  p.ell(360, 400, 30 + 90 * u, 22 + 60 * u, "#a8d4f4", 0);
  p.poly([[560, 70], [700, 70], [680, 190], [580, 190]], STEEL, 10); // pail
  p.stroke([[580, 190], [470, 330 + 50 * u]], 14, "#6ab0e8");
};
/** macro: syrup bead sliding down a rivet seam (u 0..1). 700 x 900 */
export const beadMacro = (p: Pen, u: number) => {
  p.ol = 10;
  p.poly(rrect(30, 30, 670, 870, 40), BROWN, 12);
  p.stroke([[350, 40], [350, 860]], 30, "#3a1a08");
  for (let y = 80; y < 860; y += 70) p.dot(350, y, 12, "#2a1204");
  const y = 200 + 480 * u;
  p.stroke([[350, 120], [350, y]], 16, "#c8782a");
  p.ell(350, y + 20, 34, 52, "#d88a30", 8);
  p.ell(338, y + 6, 8, 14, "#ffd9a0", 0);
};
/** tin pail with a hanging drip (u 0..1 fill). 360 x 360 */
export const pail = (p: Pen, u: number) => {
  p.ol = 9;
  p.poly([[60, 120], [300, 120], [270, 320], [90, 320]], STEEL, 10);
  p.poly([[70, 120], [290, 120], [290 - 20 * (1 - u), 120 + 30 * (1 - u)], [70 + 20 * (1 - u), 120 + 30 * (1 - u)]], "#9a5a1e", 0);
  p.stroke([[60, 120], [180, 20], [300, 120]], 8, STEEL_D);
};
/** street thermometer dial: cold blue sector left, green sector right, no numerals (needle 0..1) + icicles. 520 x 600 */
export const thermo = (p: Pen, needle: number, ice: number) => {
  p.ol = 9;
  p.ell(260, 280, 238, 238, STEEL_D, 9); p.ell(260, 280, 220, 220, "#f4f1e6", 0);
  arc(p, 260, 280, 180, -225, -100, "#4a8ae0", 38); arc(p, 260, 280, 180, -90, 45, "#58b858", 38);
  const a = rad(-225 + 270 * clamp(needle, 0, 1));
  p.stroke([[260, 280], [260 + Math.cos(a) * 170, 280 + Math.sin(a) * 170]], 14, RED); p.dot(260, 280, 18, INK);
  for (let i = 0; i < 5; i++) { const x = 90 + i * 85, l = (40 + (i % 3) * 22) * (1 - 0.5 * ice); p.poly([[x - 16, 540], [x + 16, 540], [x, 540 + l]], "#cfe8f8", 6); }
  p.stroke([[60, 540], [460, 540]], 22, "#cfe8f8");
};
/** street clock past noon (t = hand wobble), post; 600 x 700 */
export const clock = (p: Pen, t: number) => {
  p.ol = 10;
  p.stroke([[300, 460], [300, 690]], 30, "#2a2e38");
  p.ell(300, 260, 220, 220, "#2a2e38", 10); p.ell(300, 260, 190, 190, "#f4f1e6", 0);
  for (let i = 0; i < 12; i++) { const a = rad(i * 30); p.stroke([[300 + Math.sin(a) * 150, 260 - Math.cos(a) * 150], [300 + Math.sin(a) * 175, 260 - Math.cos(a) * 175]], 10, INK); }
  const m = rad(18 + 8 * Math.sin(t * 20) * 0.2), h = rad(4);
  p.stroke([[300, 260], [300 + Math.sin(m) * 150, 260 - Math.cos(m) * 150]], 10, INK);
  p.stroke([[300, 260], [300 + Math.sin(h) * 100, 260 - Math.cos(h) * 100]], 16, INK); p.dot(300, 260, 14, RED);
};
/** speed dial with 35 painted on its face. 520 x 560 */
export const speedDial = (p: Pen, t: number) => { p.ol = 9; dial(p, 260, 250, 220, 0.12 + 0.7 * clamp(t, 0, 1), "35"); };
/** 21 candles on a window sill (t = flicker phase). 1000 x 500 */
export const candles = (p: Pen, t: number) => {
  p.ol = 7;
  p.poly(rrect(10, 40, 990, 470, 20), "#1a2038", 8); // dark window
  p.poly(rrect(0, 380, 1000, 470, 14), "#6a4a30", 9); // sill
  for (let i = 0; i < 21; i++) {
    const x = 60 + i * 44, h = 110 + (i % 3) * 14, fl = Math.sin(t * 9 + i * 1.7);
    p.poly(rrect(x - 11, 380 - h, x + 11, 380, 4), "#f0e6cc", 5);
    p.ell(x + fl * 2, 380 - h - 24, 11, 22 + fl * 3, "#ffb030", 4); p.ell(x + fl * 2, 380 - h - 18, 5, 12, "#fff0a0", 0);
  }
};
/** white bandage strip. 240 x 90 */
export const bandage = (p: Pen) => { p.ol = 6; p.poly(rrect(10, 15, 230, 75, 14), "#f4f4f4", 7); p.stroke([[110, 15], [110, 75]], 4, STEEL); p.stroke([[150, 15], [150, 75]], 4, STEEL); };
/** soft warm lantern glow. 400 x 400 */
export const glow = (p: Pen) => {
  const g = p.g.createRadialGradient(200, 200, 0, 200, 200, 200); g.addColorStop(0, "rgba(255,200,110,0.95)"); g.addColorStop(0.3, "rgba(255,170,70,0.5)"); g.addColorStop(1, "rgba(255,160,60,0)");
  p.g.fillStyle = g; p.g.fillRect(0, 0, 400, 400);
};
/** boot stuck in thick syrup with stretching strings (u 0..1 lift). 700 x 900 */
export const boot = (p: Pen, u: number) => {
  p.ol = 11;
  p.poly([[40, 640], [660, 640], [690, 880], [10, 880]], BROWN, 12);
  const y = 560 - 260 * u;
  for (const x of [250, 330, 410]) p.stroke([[x, y + 110], [x + (x - 330) * 0.1, 650]], 10, "#b8661e");
  p.poly([[250, y - 220], [430, y - 220], [440, y + 60], [520, y + 100], [520, y + 130], [220, y + 130], [230, y + 60]], "#3a2a22", 11);
  p.stroke([[250, y - 160], [430, y - 160]], 8, "#6a5a4a");
};
/** stretcher poles with a plain grey blanket. 700 x 260 */
export const stretcher = (p: Pen) => { p.ol = 9; p.stroke([[20, 150], [680, 150]], 16, "#7a5a3a"); p.poly(rrect(70, 90, 630, 150, 14), "#b8bcc4", 9); };
/** chalkboard with a round bomb with a fuse (u = chalk reveal 0..1). 900 x 700 */
export const chalkboard = (p: Pen, u: number) => {
  p.ol = 11;
  p.poly(rrect(20, 20, 880, 680, 30), "#7a5434", 12); p.poly(rrect(60, 60, 840, 640, 14), "#2c3a34", 0);
  const a = clamp(u * 1.6, 0, 1);
  p.ell(450, 400, 150 * a + 1, 150 * a + 1, "#0e1210", 6); p.ell(450, 400, 150 * a + 1, 150 * a + 1, null, 7);
  if (a > 0.6) { p.stroke([[470, 255], [520, 200], [580, 215]], 10, "#e8e8e0"); p.dot(588, 214, 16, YEL); }
  p.stroke([[110, 110], [300, 110]], 9, "#e8e8e0"); p.stroke([[110, 150], [220, 150]], 9, "#e8e8e0");
};
/** wall calendar page flipping to 1925 (u 0..1). 600 x 700 */
export const calendar = (p: Pen, u: number, still?: string) => {
  p.ol = 10;
  p.poly(rrect(40, 40, 560, 660, 24), "#f4f1e6", 11); p.poly(rrect(40, 40, 560, 150, 24), RED, 11);
  const fl = u < 0.5 ? 1 - u * 2 : 0;
  if (still) ptext(p, still, 300, 400, 130, INK, FONT); // B2: fixed year, no flip / shrink
  else if (u < 0.5) { ptext(p, "1919", 300, 400, 130 * (0.2 + 0.8 * fl), INK, FONT); } else ptext(p, "1925", 300, 400, 130 * clamp((u - 0.5) * 6, 0.2, 1), INK, FONT);
  for (const x of [140, 300, 460]) p.dot(x, 60, 14, STEEL_D);
};
/** toy model of the tank, cracked; a hand taps it (tap 0..1). 800 x 700 */
export const toyTank = (p: Pen, tap: number) => {
  p.ol = 11;
  p.poly(rrect(120, 440, 680, 640, 20), "#7a5434", 11);
  p.poly([[240, 160], [560, 160], [580, 440], [220, 440]], BROWN_L, 12); p.ell(400, 160, 160, 30, "#7a4a22", 10);
  p.stroke([[420, 170], [400, 260], [440, 330], [410, 430]], 8, "#1c0e06");
  p.stroke([[220, 300], [580, 300]], 6, "#3a1a08");
  const y = 40 + 60 * Math.abs(Math.sin(tap * 12));
  p.poly(rrect(620, y, 720, y + 120, 26), "#ffe2c2", 9); p.stroke([[670, y + 120], [760, y + 260]], 30, "#1d1d26");
};
/** LIABLE stamp pressing down onto a paper (u 0..1). 900 x 700 */
export const stamp = (p: Pen, u: number) => {
  p.ol = 11;
  p.poly(rrect(150, 380, 750, 660, 12), "#f4f1e6", 11);
  const d = u < 0.35 ? 1 - u / 0.35 : 0, y = 80 + 240 * (1 - d) * (1 - d) * 0 + 220 * (1 - d);
  p.poly(rrect(330, y - 120, 570, y + 40, 20), "#7a2a20", 11); p.poly(rrect(300, y + 40, 600, y + 90, 12), "#3a2a22", 11);
  if (u >= 0.35) { ptext(p, "LIABLE", 450, 520, 100 * Math.min(1, 1.5 - u * 0.5), RED, FONT); p.stroke([[190, 580], [710, 580]], 8, RED); }
};
/** sack with coins pouring in (u 0..1). 700 x 700 */
export const coins = (p: Pen, u: number) => {
  p.ol = 10;
  p.poly([[160, 300], [540, 300], [600, 640], [100, 640]], "#a88a5a", 11); p.poly([[200, 260], [500, 260], [540, 300], [160, 300]], "#8a6a3a", 10);
  for (let i = 0; i < 7; i++) { const t = (u * 3 + i * 0.37) % 1; p.ell(220 + i * 40, 40 + 260 * t, 26, 26, YEL, 7); }
};
/** jar of molasses, spoon above, a slow thread, and a snail behind (t = thread length 0..1). 800 x 1000 */
export const jar = (p: Pen, t: number) => {
  p.ol = 11;
  p.poly(rrect(200, 380, 600, 900, 60), "#c8d8c8", 12); p.poly(rrect(220, 470, 580, 880, 50), BROWN, 0);
  p.poly(rrect(230, 330, 570, 390, 14), "#b8661e", 10);
  p.stroke([[400, 40], [400, 200]], 22, STEEL); p.ell(400, 240, 44, 56, STEEL, 10);
  p.stroke([[400, 290], [400, 290 + 120 + 40 * t]], 12, "#c8782a"); p.ell(400, 420 + 40 * t, 14, 18, "#d88a30", 5);
  p.ell(110, 790, 56, 52, "#a8844a", 10); p.stroke([[40, 840], [200, 840]], 28, "#d8c4a0"); // snail
  p.stroke([[60, 820], [40, 770]], 6, INK); p.dot(40, 768, 8, INK);
};
/** slow brown wisp curling to a nose (t 0..1). 300 x 300 */
export const wisp = (p: Pen, t: number) => {
  const pts: [number, number][] = [];
  for (let i = 0; i <= 16; i++) { const k = i / 16 * clamp(t * 1.4, 0, 1); pts.push([40 + 220 * k, 250 - 190 * k + 30 * Math.sin(k * 14)]); }
  if (pts.length > 1) p.stroke(pts, 16, "#a8642a");
};
/** painter's bucket with a brush. 300 x 300 */
export const bucket = (p: Pen) => { p.ol = 8; p.poly([[60, 120], [240, 120], [220, 280], [80, 280]], STEEL, 9); p.ell(150, 120, 90, 18, BROWN, 8); p.stroke([[190, 110], [250, 20]], 12, "#7a5434"); };
/** a single drip line on a wall. 200 x 400 */
export const drip = (p: Pen, u: number) => { p.stroke([[100, 20], [100, 60 + 260 * u]], 16, "#6b3a1c"); p.ell(100, 70 + 260 * u, 20, 28, "#6b3a1c", 0); };
/** brown splat on the lens. 600 x 600 */
export const splat = (p: Pen, t: number) => {
  const k = Math.min(1, t * 3);
  for (let i = 0; i < 9; i++) { const a = rad(i * 40); p.ell(300 + Math.cos(a) * 120 * k, 300 + Math.sin(a) * 120 * k, 50 + 30 * (i % 3), 40 + 20 * (i % 2), "#5a2c10", 0); }
  p.ell(300, 300, 130 * k, 120 * k, "#5a2c10", 0);
};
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
/** white breath puff (t 0..1). 240 x 240 */
export const breath = (p: Pen, t: number) => { for (let i = 0; i < 3; i++) p.ell(60 + 120 * t + i * 20, 130 - 20 * t, 26 + 20 * t, 20 + 14 * t, `rgba(240,246,255,${(0.8 * (1 - t)).toFixed(3)})`, 0); };
/** stack of papers. 500 x 300 */
export const papers = (p: Pen) => { p.ol = 8; for (let i = 0; i < 4; i++) p.poly(rrect(20 + i * 6, 220 - i * 46, 480 - i * 4, 260 - i * 46, 8), i % 2 ? "#f4f1e6" : "#e6e0d0", 8); };
/** ring and exclaim not needed; thin ink "smile" for kids not needed */
/** screen-space dark brown molasses the rescuers wade in: wavy glossy top edge, strings. 1000 x 700 */
export const mass = (p: Pen, t: number) => {
  p.ol = 11;
  const top: [number, number][] = [[-10, 710], [-10, 60]];
  for (let i = 0; i <= 20; i++) top.push([i * 50, 50 + 22 * Math.sin(i * 1.3 + t * 3) + 10 * Math.sin(i * 2.9)]);
  top.push([1010, 710]);
  p.poly(top, "#3b1d0a", 12);
  p.clip(top, () => { p.stroke([[0, 78], [1000, 78]], 34, "#8a5224"); p.stroke([[0, 150], [1000, 150]], 14, "#5a2e12"); });
  for (let i = 0; i < 6; i++) p.stroke([[80 + i * 170, 220], [90 + i * 170, 330 + (i % 3) * 60]], 8, "#6a3a18");
};
