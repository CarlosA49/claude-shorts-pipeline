// Painted textures and 2D cards for "He Got the Handle Removed From One Pump" (canvas drawn, original art, flat colours + ink outlines).
import * as THREE from "three";
import { ctex } from "./paint";
import { Pen, INK, ptext } from "./toon";
import { STREETS, HOUSES, BARS, MAP_PUMP, MAP_W } from "./pmap";

const INKC = "#2a1c1a";
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const blotch = (g: CanvasRenderingContext2D, x: number, y: number, rad: number, rgb: string, a: number) => {
  const gr = g.createRadialGradient(x, y, 0, x, y, rad);
  gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
};

// ---------------- house facade (4 m x 7.6 m, 512 x 972) ----------------
export const FAC = { w: 4.0, h: 7.6, winW: 0.9, winH: 1.35, doorW: 1.0, doorH: 2.2, dz: 1.0, floorY: [0.9, 3.1, 5.3] };
export const facadeTex = (style: number) => ctex("pfac" + style, 512, 972, (g, r) => {
  const bricks = [["#b86a48", "#a85c3e", "#c47852"], ["#c2a070", "#b89264", "#ceb080"], ["#8a6a5a", "#7e5e50", "#96766a"]][style % 3];
  g.fillStyle = bricks[0]; g.fillRect(0, 0, 512, 972);
  for (let y = 0; y < 972; y += 16) for (let x = -(y / 16) % 2 * 24; x < 512; x += 48) { g.fillStyle = bricks[Math.floor(r() * 3)]; g.fillRect(x + 1, y + 1, 46, 14); }
  for (let i = 0; i < 24; i++) blotch(g, r() * 512, r() * 972, 40 + r() * 80, r() > 0.5 ? "60,30,20" : "255,240,220", 0.07);
  const px = (m: number) => (m / 4.0) * 512, py = (m: number) => 972 - (m / 7.6) * 972;
  const cols = [-1, 1]; // dz = +1 -> right side of the texture (u grows toward +dz)
  FAC.floorY.forEach((y0, fl) => {
    for (const s of cols) {
      if (fl === 0 && s === -1) continue;
      const cx = px(2 + s * FAC.dz), x0 = cx - px(FAC.winW) / 2 + 0 * 1, w = px(FAC.winW), y1 = py(y0 + FAC.winH), h = py(y0) - y1;
      g.fillStyle = "#e8dcc4"; g.fillRect(x0 - 10, y1 - 12, w + 20, 12); g.fillRect(x0 - 8, y1 + h, w + 16, 12); // lintel and sill
      g.fillStyle = "#2a2c3a"; g.fillRect(x0, y1, w, h);
      g.fillStyle = "rgba(255,210,120,0.55)"; g.fillRect(x0 + 6, y1 + 6, w - 12, h - 12); // lit glass
      g.strokeStyle = "#f2ead8"; g.lineWidth = 6; g.strokeRect(x0, y1, w, h);
      g.beginPath(); g.moveTo(x0 + w / 2, y1); g.lineTo(x0 + w / 2, y1 + h); g.moveTo(x0, y1 + h * 0.5); g.lineTo(x0 + w, y1 + h * 0.5); g.stroke();
    }
  });
  const dx0 = px(2 - FAC.dz) - px(FAC.doorW) / 2, dw = px(FAC.doorW), dy1 = py(FAC.doorH);
  g.fillStyle = "#e8dcc4"; g.fillRect(dx0 - 10, dy1 - 14, dw + 20, 14);
  g.fillStyle = ["#3a5a48", "#6a2a2e", "#2a3a5a"][style % 3]; g.fillRect(dx0, dy1, dw, py(0) - dy1);
  g.strokeStyle = "rgba(0,0,0,0.5)"; g.lineWidth = 4; g.strokeRect(dx0 + 8, dy1 + 10, dw - 16, (py(0) - dy1) * 0.42); g.strokeRect(dx0 + 8, dy1 + 30 + (py(0) - dy1) * 0.42, dw - 16, (py(0) - dy1) * 0.42);
  g.fillStyle = "#d9b24a"; g.beginPath(); g.arc(dx0 + dw - 14, py(1.05), 6, 0, 7); g.fill();
  g.fillStyle = "rgba(0,0,0,0.3)"; g.fillRect(0, py(0) - 20, 512, 20); g.fillStyle = "#d8cfb8"; g.fillRect(0, 0, 512, 22); // plinth + cornice
});
/** closed shutter leaves (brown slats) or a drawn curtain (cream), 0.9 x 1.35 m window, 128 x 192 */
export const shutterTex = (curtain: boolean) => ctex("pshut" + curtain, 128, 192, (g) => {
  if (curtain) {
    g.fillStyle = "#e8dcc0"; g.fillRect(0, 0, 128, 192);
    g.strokeStyle = "rgba(120,100,70,0.5)"; g.lineWidth = 3; for (let x = 8; x < 128; x += 16) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 3, 192); g.stroke(); }
    g.fillStyle = "#8a6a4a"; g.fillRect(0, 0, 128, 8);
  } else {
    g.fillStyle = "#4a6a52"; g.fillRect(0, 0, 128, 192);
    g.fillStyle = "rgba(0,0,0,0.35)"; for (let y = 6; y < 192; y += 12) g.fillRect(0, y, 128, 3);
    g.fillStyle = "rgba(0,0,0,0.6)"; g.fillRect(62, 0, 4, 192);
    g.strokeStyle = "#2a1c1a"; g.lineWidth = 5; g.strokeRect(0, 0, 128, 192);
  }
});
/** painted sign: BREWERY, 1024 x 256 */
export const breweryTex = () => ctex("pbrewery", 1024, 256, (g) => {
  g.fillStyle = "#f2e6c8"; g.fillRect(0, 0, 1024, 256);
  g.strokeStyle = "#6a3a1a"; g.lineWidth = 22; g.strokeRect(11, 11, 1002, 234);
  g.strokeStyle = "rgba(0,0,0,0.3)"; g.lineWidth = 4; g.strokeRect(30, 30, 964, 196);
  g.fillStyle = "#7a3a12"; g.font = "900 168px 'Arial Black', 'Segoe UI Black', sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("BREWERY", 512, 134, 900);
});
export const pumpPlateTex = () => ctex("pplate", 256, 96, (g) => {
  g.fillStyle = "#2a3a34"; g.fillRect(0, 0, 256, 96); g.fillStyle = "#e8dcc4"; g.font = "900 38px 'Arial Black', sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("BROAD ST", 128, 50);
});

// ---------------- the street map (1.8 m, 1536 px) ----------------
const M = 1536 / MAP_W;
const mx = (v: number) => 768 + v * M, my = (v: number) => 768 + v * M;
const drawBar = (g: CanvasRenderingContext2D, x: number, y: number) => { g.fillStyle = "#14101a"; g.fillRect(mx(x) - 9, my(y) - 33, 18, 66); };
export const mapTex = (withBars: boolean) => ctex("pmap" + withBars, 1536, 1536, (g, r) => {
  g.fillStyle = "#e9d9b0"; g.fillRect(0, 0, 1536, 1536);
  for (let i = 0; i < 40; i++) blotch(g, r() * 1536, r() * 1536, 60 + r() * 130, r() > 0.5 ? "120,80,40" : "255,250,230", 0.09);
  g.lineCap = "round";
  for (const s of STREETS) { // roads: dark edge, pale fill
    g.strokeStyle = "#a89870"; g.lineWidth = 46; g.beginPath(); g.moveTo(mx(s.a[0]), my(s.a[1])); g.lineTo(mx(s.b[0]), my(s.b[1])); g.stroke();
    g.strokeStyle = "#f4ecd2"; g.lineWidth = 36; g.stroke();
  }
  for (const h of HOUSES) { g.fillStyle = "#cfa974"; g.fillRect(mx(h.x) - h.w * M / 2, my(h.y) - h.h * M / 2, h.w * M, h.h * M); g.strokeStyle = "#6a4a34"; g.lineWidth = 3; g.strokeRect(mx(h.x) - h.w * M / 2, my(h.y) - h.h * M / 2, h.w * M, h.h * M); }
  g.strokeStyle = "#6a4a3a"; g.lineWidth = 22; g.strokeRect(10, 10, 1516, 1516); g.strokeStyle = "#c9a24e"; g.lineWidth = 5; g.strokeRect(32, 32, 1472, 1472);
  // street label along Broad St
  const s0 = STREETS[0];
  g.save(); g.translate(mx((s0.a[0] + s0.b[0]) / 2) + 8, my(-0.5)); g.rotate(Math.atan2(s0.b[1] - s0.a[1], s0.b[0] - s0.a[0]));
  g.fillStyle = "#2a1c1a"; g.font = "900 40px 'Arial Black', sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("BROAD ST", 0, 0); g.restore();
  // the pump: a blue dot with a white rim
  g.fillStyle = "#2a62b8"; g.beginPath(); g.arc(mx(MAP_PUMP[0]), my(MAP_PUMP[1]), 17, 0, 7); g.fill(); g.strokeStyle = "#fff"; g.lineWidth = 5; g.stroke(); g.strokeStyle = INKC; g.lineWidth = 3; g.beginPath(); g.arc(mx(MAP_PUMP[0]), my(MAP_PUMP[1]), 21, 0, 7); g.stroke();
  if (withBars) for (const b of BARS) drawBar(g, b.x, b.y);
});
/** one black bar (map decal), 36 x 96 */
export const barCard = (p: Pen) => { const g = p.g; g.fillStyle = "#14101a"; g.fillRect(8, 8, 20, 80); g.strokeStyle = "rgba(255,248,230,0.8)"; g.lineWidth = 2; g.strokeRect(8, 8, 20, 80); };
/** red ring around the pump, u 0..1 (shrinks in, then pulses), 512 */
export const ringCard = (p: Pen, u: number) => {
  const g = p.g, r = 230 - 120 * Math.min(1, u * 1.4);
  g.lineWidth = 20; g.strokeStyle = "#d02a24"; g.beginPath(); g.arc(256, 256, r, 0, 7); g.stroke();
  g.lineWidth = 6; g.strokeStyle = INKC; g.beginPath(); g.arc(256, 256, r + 12, 0, 7); g.stroke(); g.beginPath(); g.arc(256, 256, r - 12, 0, 7); g.stroke();
};
/** sleeve + hand holding an ink pen over the map, drawn pointing "up" the map (-z), 300 x 520; the nib is at (150, 40) */
export const penHand = (p: Pen) => {
  const g = p.g; void g;
  p.poly([[132, 40], [168, 40], [160, 70], [140, 70]], "#d9a640", 5);
  p.poly([[140, 70], [160, 70], [170, 300], [130, 300]], "#1c1c26", 6);
  p.poly([[110, 290], [190, 290], [210, 520], [90, 520]], "#2a2e3c", 8);
  p.ell(150, 300, 52, 62, "#ffe2c2", 6);
  p.stroke([[128, 262], [150, 280]], 4, "#c99668");
};

// ---------------- calendar pages, 400 x 520 ----------------
export const calendarCard = (p: Pen, page: string, sub: string, flip: number, ribbon: boolean) => {
  const g = p.g;
  g.save(); g.translate(200, 40);
  const sy = flip > 0 && flip < 1 ? Math.abs(Math.cos(flip * Math.PI)) : 1; // page turns about its top edge
  p.poly([[-170, -30], [170, -30], [170, 460], [-170, 460]], "#8a5a34", 8);
  g.save(); g.scale(1, sy);
  p.poly([[-150, 0], [150, 0], [150, 420], [-150, 420]], "#f6f0e0", 7);
  g.fillStyle = "#c8323a"; g.fillRect(-150, 0, 300, 110); p.poly([[-150, 0], [150, 0], [150, 110], [-150, 110]], null, 5);
  g.fillStyle = "#fff"; g.font = `900 ${page.length > 5 ? 62 : 84}px 'Arial Black', sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(page, 0, 56, 270);
  if (sub) { g.fillStyle = INK; g.font = "900 150px 'Arial Black', sans-serif"; g.fillText(sub, 0, 270, 270); }
  g.restore();
  p.ell(0, -20, 14, 14, "#ddd", 4);
  if (ribbon) p.poly([[110, -20], [175, -20], [175, 60], [160, 40], [142, 62], [128, 40]], "#14101a", 4);
  g.restore();
};
export const calendarSep = (p: Pen) => calendarCard(p, "SEPT", "7", 0, false);

// ---------------- other insert cards ----------------
/** green miasma haze cloud, soft alpha, 800 x 500 */
export const hazeCard = (p: Pen, seed: number) => {
  const g = p.g;
  for (let i = 0; i < 10; i++) {
    const x = 120 + ((i * 97 + seed * 31) % 560), y = 120 + ((i * 61 + seed * 17) % 260), rd = 110 + ((i * 37 + seed) % 90);
    const gr = g.createRadialGradient(x, y, 0, x, y, rd); gr.addColorStop(0, "rgba(120,200,90,0.22)"); gr.addColorStop(1, "rgba(120,200,90,0)");
    g.fillStyle = gr; g.fillRect(x - rd, y - rd, rd * 2, rd * 2);
  }
};
/** green tick popping, 260 x 260 */
export const tickCard = (p: Pen, u: number) => {
  const s = 0.4 + 0.6 * Math.min(1, u * 4), g = p.g;
  g.save(); g.translate(130, 130); g.scale(s, s);
  g.lineCap = "round"; g.lineJoin = "round"; g.strokeStyle = INK; g.lineWidth = 62; g.beginPath(); g.moveTo(-80, 0); g.lineTo(-25, 62); g.lineTo(85, -70); g.stroke();
  g.strokeStyle = "#3ec25a"; g.lineWidth = 38; g.stroke();
  g.restore();
};
/** well cross-section diorama, 900 x 1600: ground layers, the well shaft (blue -> murky green), a cracked drain pipe, drips; ph 0..1 drip phase, murk 0..1 */
export const wellCard = (p: Pen, ph: number, murk: number) => {
  const g = p.g;
  g.fillStyle = "#cfe3f2"; g.fillRect(0, 0, 900, 330);
  g.fillStyle = "#7a9a50"; g.fillRect(0, 300, 900, 40);
  const layers = ["#8a6a48", "#7a5a3c", "#6a4c34", "#5c4030", "#4e382a"];
  layers.forEach((c, i) => { g.fillStyle = c; g.fillRect(0, 335 + i * 250, 900, 252); });
  for (let i = 0; i < 90; i++) { g.fillStyle = "rgba(255,230,190,0.12)"; g.fillRect(((i * 211) % 880), 360 + ((i * 97) % 1200), 22 + (i % 5) * 8, 12); }
  // shaft (x 560..760), water from y 1000
  p.poly([[560, 300], [760, 300], [760, 1500], [560, 1500]], "#8a7462", 8);
  for (let y = 320; y < 1500; y += 46) { g.fillStyle = "rgba(60,40,30,0.25)"; g.fillRect(566, y, 188, 5); }
  const mix = (a: number[], b: number[], t: number) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(",")})`;
  g.fillStyle = mix([70, 150, 220], [100, 120, 50], murk); g.fillRect(568, 1000, 184, 492);
  g.fillStyle = "rgba(255,255,255,0.25)"; g.fillRect(578, 1010, 40, 470);
  // wellhead
  p.poly([[530, 300], [790, 300], [790, 250], [530, 250]], "#9a8a78", 7);
  // drain pipe from the left with a crack above the shaft
  p.poly([[0, 800], [540, 800], [540, 900], [0, 900]], "#8a8f98", 8);
  p.poly([[500, 800], [560, 800], [560, 900], [500, 900]], "#6a6f78", 6);
  p.stroke([[520, 880], [540, 905], [528, 925], [548, 950]], 8, INK);
  p.stroke([[520, 880], [540, 905], [528, 925], [548, 950]], 3, "#a8e0a0");
  for (let i = 0; i < 4; i++) {
    const t = (ph + i / 4) % 1, y = 935 + t * 85, a = 1 - Math.max(0, (t - 0.8) / 0.2);
    p.poly([[538, y - 22], [551, y + 4], [546, y + 14], [538, y + 16], [530, y + 14], [525, y + 4]], `rgba(130,160,60,${a.toFixed(2)})`, 4);
  }
  for (let i = 0; i < 3; i++) { const t = (ph * 2 + i / 3) % 1; g.strokeStyle = `rgba(255,255,255,${(0.6 * (1 - t)).toFixed(2)})`; g.lineWidth = 3; g.beginPath(); g.ellipse(660, 1006, 12 + t * 70, 4 + t * 12, 0, 0, 7); g.stroke(); }
  // magnifier lens round the crack
  g.lineWidth = 14; g.strokeStyle = INK; g.beginPath(); g.arc(380, 640, 118, 0, 7); g.stroke();
  g.lineWidth = 7; g.strokeStyle = "#d9a640"; g.beginPath(); g.arc(380, 640, 118, 0, 7); g.stroke();
  g.strokeStyle = INK; g.lineWidth = 22; g.beginPath(); g.moveTo(296, 724); g.lineTo(230, 800); g.stroke();
};
/** beer tap filling a mug (u 0..1), 600 x 800 */
export const tapMugCard = (p: Pen, u: number) => {
  const g = p.g, fill = clamp(u * 1.6), lift = clamp((u - 0.7) / 0.3);
  p.poly([[60, 60], [540, 60], [540, 140], [60, 140]], "#6a3a1a", 8); // bar rail
  p.poly([[240, 140], [360, 140], [360, 200], [330, 230], [270, 230], [240, 200]], "#b8bcc4", 7);
  p.poly([[280, 230], [320, 230], [320, 330], [280, 330]], "#9aa0a8", 6);
  p.poly([[250, 100], [350, 100], [350, 150], [250, 150]], "#d9a640", 6);
  p.ell(300, 40, 38, 38, "#7a3a12", 6);
  if (fill > 0 && fill < 1) p.poly([[296, 330], [304, 330], [304, 560], [296, 560]], "#f0b030", 2);
  const my0 = 520 - 150 * lift;
  p.poly([[190, my0], [410, my0], [394, my0 + 220], [206, my0 + 220]], "rgba(255,255,255,0.35)", 8);
  g.fillStyle = "#f0b030"; g.fillRect(200, my0 + 220 - 205 * fill, 200, 205 * fill - 6);
  p.arc(430, my0 + 110, 40, 60, -80, 80, 14, INK); p.arc(430, my0 + 110, 40, 60, -80, 80, 7, "#e8d8b0");
  if (fill > 0.6) { const f = clamp((fill - 0.6) / 0.4); for (const [dx, r] of [[-70, 38], [-20, 46], [40, 44], [85, 34]] as const) p.ell(300 + dx, my0 + 220 - 205 * fill - 6 * f, r, r * 0.8 * f, "#fff", 6); }
  p.poly([[190, my0], [410, my0], [394, my0 + 220], [206, my0 + 220]], null, 8);
};
/** kitchen table cup of water with a pencil tip tapping it (u 0..1), ripple, 700 x 560 */
export const tableCupCard = (p: Pen, u: number) => {
  const g = p.g, tap = u < 0.6 ? clamp(u / 0.3) : 0.4 * clamp((0.9 - u) / 0.3);
  p.poly([[20, 360], [680, 360], [660, 420], [40, 420]], "#a8794a", 8);
  p.poly([[60, 420], [90, 420], [90, 560], [60, 560]], "#7a5a3a", 6); p.poly([[610, 420], [640, 420], [640, 560], [610, 560]], "#7a5a3a", 6);
  p.poly([[260, 120], [440, 120], [418, 360], [282, 360]], "#dff2f8", 8);
  p.poly([[266, 190], [434, 190], [418, 360], [282, 360]], "#8ec8a0", 0);
  p.stroke([[290, 150], [296, 330]], 8, "#fff");
  p.ell(350, 190, 84, 18, "#b8e0c8", 5);
  const rr = 10 + 70 * clamp((u - 0.25) / 0.6);
  if (u > 0.25) { g.strokeStyle = `rgba(255,255,255,${(0.9 * (1 - clamp((u - 0.25) / 0.7))).toFixed(2)})`; g.lineWidth = 5; g.beginPath(); g.ellipse(350, 190, rr, rr * 0.22, 0, 0, 7); g.stroke(); }
  const py = 20 + 130 * tap; // pencil from above
  p.poly([[400, py - 260], [430, py - 260], [418, py], [404, py]], "#e8b43a", 7);
  p.poly([[404, py], [418, py], [411, py + 38]], "#f0d8a8", 5);
  p.poly([[404, py - 260], [430, py - 260], [430, py - 290], [404, py - 290]], "#d06a6a", 6);
};
/** letter page with handwriting appearing (u 0..1) and a quill, 500 x 700 */
export const letterCard = (p: Pen, u: number) => {
  const g = p.g;
  p.poly([[40, 40], [460, 40], [460, 660], [40, 660]], "#f6f0dc", 8);
  const n = Math.floor(clamp(u) * 11);
  for (let i = 0; i < n + 1 && i < 11; i++) {
    const w = i === n ? 300 * ((clamp(u) * 11) % 1) : 300 - ((i * 37) % 90);
    g.strokeStyle = "#2a2a4a"; g.lineWidth = 6; g.lineCap = "round"; g.beginPath(); g.moveTo(90, 120 + i * 48);
    for (let x = 0; x < w; x += 18) g.lineTo(90 + x, 120 + i * 48 + (((x / 18) | 0) % 2 ? -8 : 7));
    g.stroke();
  }
  const qx = 90 + (n < 11 ? 300 * ((clamp(u) * 11) % 1) : 200), qy = 100 + Math.min(n, 10) * 48;
  p.poly([[qx, qy], [qx + 190, qy - 150], [qx + 215, qy - 130], [qx + 18, qy + 18]], "#f4f0e6", 5);
  p.poly([[qx, qy], [qx + 18, qy + 18], [qx + 4, qy + 24]], "#2a2a4a", 3);
};
/** wall bar chart (no numbers) with shrinking bars and a pump marker, 600 x 440 */
export const chartTex = () => ctex("pchart", 600, 440, (g) => {
  g.fillStyle = "#f4ecd2"; g.fillRect(0, 0, 600, 440);
  g.strokeStyle = "#6a4a34"; g.lineWidth = 16; g.strokeRect(8, 8, 584, 424);
  g.strokeStyle = "#2a1c1a"; g.lineWidth = 6; g.beginPath(); g.moveTo(60, 60); g.lineTo(60, 380); g.lineTo(550, 380); g.stroke();
  const hs = [300, 260, 170, 90, 60, 40, 30];
  hs.forEach((h, i) => { g.fillStyle = i < 3 ? "#2a2a34" : "#4a4a58"; g.fillRect(84 + i * 66, 380 - h, 46, h); g.strokeStyle = INKC; g.lineWidth = 3; g.strokeRect(84 + i * 66, 380 - h, 46, h); });
  g.fillStyle = "#2a62b8"; g.beginPath(); g.arc(84 + 3 * 66 + 23, 380 - 90 - 30, 20, 0, 7); g.fill(); g.strokeStyle = "#fff"; g.lineWidth = 5; g.stroke();
});
export const mugsUnused = [ptext, THREE];
