// Painted textures for the four sets of "The Bounty That Bred Rats" (canvas drawn, cached through ctex).
import * as THREE from "three";
import { ctex, rng } from "./paint";

const rr = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => {
  g.beginPath(); g.moveTo(x + r, y); g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r); g.lineTo(x + w, y + h - r);
  g.quadraticCurveTo(x + w, y + h, x + w - r, y + h); g.lineTo(x + r, y + h); g.quadraticCurveTo(x, y + h, x, y + h - r); g.lineTo(x, y + r);
  g.quadraticCurveTo(x, y, x + r, y); g.closePath();
};
const U = (r: () => number, a: number, b: number) => a + (b - a) * r();
const INKC = "#2a1c1a";
const blotch = (g: CanvasRenderingContext2D, x: number, y: number, rad: number, col: string, a: number) => {
  const gr = g.createRadialGradient(x, y, 0, x, y, rad);
  const n = col.startsWith("#") ? parseInt(col.slice(1), 16) : 0, rgb = col.startsWith("#") ? `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}` : col;
  gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
};

/** ochre packed earth for the open ground (street verges, farm yard), 512 px = 6 m */
export const dirtTex = (key: string, base: string, a: string, b: string) => ctex("dirt" + key, 512, 512, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 40; i++) { const x = r() * 512, y = r() * 512, rad = 30 + r() * 80; for (const ox of [-512, 0, 512]) for (const oy of [-512, 0, 512]) blotch(g, x + ox, y + oy, rad, r() > 0.5 ? a : b, 0.18); }
  for (let i = 0; i < 700; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,240,210,0.22)" : "rgba(70,45,25,0.2)"; g.fillRect(r() * 512, r() * 512, 2 + r() * 3, 2 + r() * 2); }
});
/** straw: golden strands on warm brown, 512 px = 3 m */
export const strawTex = () => ctex("strawRB", 512, 512, (g, r) => {
  g.fillStyle = "#c79a4a"; g.fillRect(0, 0, 512, 512);
  g.lineCap = "round";
  for (let i = 0; i < 1500; i++) {
    const x = r() * 512, y = r() * 512, l = 20 + r() * 34, a = r() * Math.PI;
    g.strokeStyle = ["#e8c870", "#d6a850", "#f0d98c", "#b8863e", "#e2bd66"][Math.floor(r() * 5)]; g.lineWidth = 2 + r() * 2;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
  }
});
/** striped canvas awning, 256 px = 1 m (stripes run down the slope = v) */
export const awningTex = (a: string, b: string) => ctex("awn" + a + b, 256, 256, (g) => {
  for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? b : a; g.fillRect(i * 64, 0, 64, 256); }
  g.fillStyle = "rgba(0,0,0,0.07)"; for (let i = 0; i < 4; i++) g.fillRect(i * 64, 0, 3, 256);
  g.fillStyle = "rgba(255,255,255,0.08)"; g.fillRect(0, 0, 256, 6);
});
/** painted sign board, text centred; canvas w x h px */
export const signBoard = (key: string, w: number, h: number, bg: string, fg: string, lines: string[], font = "'Arial Black', 'Segoe UI Black', sans-serif", rim = "#3a2418", coin = false) =>
  ctex("sign" + key, w, h, (g) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.strokeStyle = rim; g.lineWidth = Math.round(h * 0.07); g.strokeRect(g.lineWidth / 2, g.lineWidth / 2, w - g.lineWidth, h - g.lineWidth);
    g.strokeStyle = "rgba(0,0,0,0.25)"; g.lineWidth = 3; g.strokeRect(h * 0.1, h * 0.1, w - h * 0.2, h - h * 0.2);
    g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle";
    const x0 = coin ? h * 0.35 : 0, cx = (w + x0) / 2, n = lines.length, fs = Math.min(h * (n === 1 ? 0.5 : 0.36), (w - x0 - h * 0.3) / (Math.max(...lines.map((l) => l.length)) * 0.62));
    g.font = `900 ${fs}px ${font}`;
    lines.forEach((l, i) => g.fillText(l, cx, h / 2 + (i - (n - 1) / 2) * fs * 1.08, w - x0 - h * 0.3));
    if (coin) { // copper coin icon at the left
      const cr = h * 0.27;
      g.fillStyle = "#c8743a"; g.beginPath(); g.arc(h * 0.5, h / 2, cr, 0, 7); g.fill();
      g.strokeStyle = INKC; g.lineWidth = h * 0.035; g.stroke();
      g.strokeStyle = "#8a4a22"; g.lineWidth = h * 0.03; g.beginPath(); g.arc(h * 0.5, h / 2, cr * 0.68, 0, 7); g.stroke();
      g.fillStyle = "#8a4a22"; g.font = `900 ${cr * 0.9}px Georgia, serif`; g.fillText("1", h * 0.5, h / 2 + 2);
    }
  });

/** city map for the wall of the office: Hanoi's lake and river, a street grid, red (or green) pins; dropped droppings on request */
export const mapTex = (mode: "red" | "green", droppings: boolean) => ctex(`mapRB_${mode}_${droppings}`, 1024, 720, (g, r) => {
  g.fillStyle = "#ead9b0"; g.fillRect(0, 0, 1024, 720);
  for (let i = 0; i < 30; i++) blotch(g, r() * 1024, r() * 720, 40 + r() * 90, r() > 0.5 ? "120,80,40" : "255,250,230", 0.1);
  g.fillStyle = "#9cc3d8"; g.beginPath(); g.moveTo(1024, 90); g.bezierCurveTo(820, 150, 760, 300, 790, 460); g.bezierCurveTo(820, 600, 700, 690, 640, 720); g.lineTo(1024, 720); g.closePath(); g.fill(); // river
  g.strokeStyle = "#5f90aa"; g.lineWidth = 6; g.stroke();
  g.fillStyle = "#9cc3d8"; g.beginPath(); g.ellipse(380, 250, 110, 70, 0.4, 0, 7); g.fill(); g.strokeStyle = "#5f90aa"; g.stroke(); // lake
  g.strokeStyle = "#8a7050"; g.lineWidth = 4;
  for (let i = 0; i < 14; i++) { const y = 60 + i * 48 + (i % 3) * 6; g.beginPath(); g.moveTo(40, y); g.lineTo(700 - (i % 4) * 40, y + (i % 2 ? 14 : -10)); g.stroke(); }
  for (let i = 0; i < 16; i++) { const x = 60 + i * 42; g.beginPath(); g.moveTo(x, 40 + (i % 3) * 14); g.lineTo(x + (i % 2 ? 16 : -14), 680 - (i % 4) * 20); g.stroke(); }
  g.fillStyle = "rgba(200,130,80,0.5)"; g.fillRect(150, 380, 220, 150); g.strokeStyle = "#a06a40"; g.lineWidth = 5; g.strokeRect(150, 380, 220, 150); // the French quarter
  g.strokeStyle = "#6a4a3a"; g.lineWidth = 16; g.strokeRect(8, 8, 1008, 704);
  g.strokeStyle = "#c9a24e"; g.lineWidth = 4; g.strokeRect(24, 24, 976, 672);
  const pin = mode === "red" ? "#d03a30" : "#3aa04a";
  const n = mode === "red" ? 10 : 22;
  for (let i = 0; i < n; i++) {
    const x = 120 + ((i * 97 + 31) % 560) + (i % 3) * 18, y = 110 + ((i * 61 + 17) % 470);
    g.fillStyle = "rgba(0,0,0,0.25)"; g.beginPath(); g.arc(x + 4, y + 5, 15, 0, 7); g.fill();
    g.fillStyle = pin; g.beginPath(); g.arc(x, y, 15, 0, 7); g.fill(); g.strokeStyle = INKC; g.lineWidth = 4; g.stroke();
    g.fillStyle = "rgba(255,255,255,0.55)"; g.beginPath(); g.arc(x - 5, y - 5, 4.5, 0, 7); g.fill();
  }
  if (droppings) for (let i = 0; i < 26; i++) {
    const x = 90 + ((i * 131 + 7) % 760), y = 70 + ((i * 89 + 11) % 560);
    g.fillStyle = "#3a2c26"; g.beginPath(); g.ellipse(x, y, 8, 3.8, (i * 1.3) % 3, 0, 7); g.fill();
  }
});
/** "OPEN TO ALL" poster, 512 x 720 */
export const posterTex = () => ctex("posterRB", 512, 720, (g) => {
  g.fillStyle = "#f2e6c4"; g.fillRect(0, 0, 512, 720);
  g.strokeStyle = "#7a2a2a"; g.lineWidth = 14; g.strokeRect(10, 10, 492, 700);
  g.strokeStyle = "#7a2a2a"; g.lineWidth = 3; g.strokeRect(30, 30, 452, 660);
  g.fillStyle = "#7a2a2a"; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = "900 120px 'Arial Black', 'Segoe UI Black', sans-serif";
  g.fillText("OPEN", 256, 150); g.fillText("TO", 256, 270); g.fillText("ALL", 256, 390);
  g.fillStyle = "#c8743a"; g.beginPath(); g.arc(256, 540, 70, 0, 7); g.fill(); g.strokeStyle = INKC; g.lineWidth = 8; g.stroke();
  g.strokeStyle = "#8a4a22"; g.lineWidth = 5; g.beginPath(); g.arc(256, 540, 48, 0, 7); g.stroke();
  g.fillStyle = "#8a4a22"; g.font = "900 70px Georgia, serif"; g.fillText("1", 256, 544);
  g.strokeStyle = "#6a5a4a"; g.lineWidth = 5; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(90, 630 + i * 20); g.lineTo(420 - i * 40, 630 + i * 20); g.stroke(); }
});
/** office wall: cream wallpaper with olive stripes above a dark wainscot; the tile is 2 m wide x 4 m tall */
export const officeWallTex = () => ctex("officeWallRB", 512, 1024, (g, r) => {
  g.fillStyle = "#e6d6a8"; g.fillRect(0, 0, 512, 1024);
  for (let x = 0; x < 512; x += 64) { g.fillStyle = "rgba(120,130,70,0.22)"; g.fillRect(x + 22, 0, 18, 760); g.fillStyle = "rgba(255,248,220,0.35)"; g.fillRect(x + 28, 0, 4, 760); }
  for (let i = 0; i < 18; i++) blotch(g, r() * 512, r() * 760, 40 + r() * 80, r() > 0.5 ? "120,90,50" : "255,252,235", 0.07);
  g.fillStyle = "#5c3a28"; g.fillRect(0, 760, 512, 264); // wainscot
  for (let x = 0; x < 512; x += 128) { g.strokeStyle = "rgba(20,8,0,0.5)"; g.lineWidth = 5; g.strokeRect(x + 12, 790, 104, 200); g.strokeStyle = "rgba(255,210,160,0.18)"; g.lineWidth = 3; g.strokeRect(x + 18, 796, 92, 188); }
  g.fillStyle = "#7a5238"; g.fillRect(0, 752, 512, 16); g.fillStyle = "rgba(0,0,0,0.35)"; g.fillRect(0, 768, 512, 6);
  g.fillStyle = "#c9a24e"; g.fillRect(0, 0, 512, 6);
});
/** red patterned rug, 512 px = 2 m */
export const rugTex = () => ctex("rugRB", 512, 512, (g) => {
  g.fillStyle = "#7a2a30"; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = "#d8b25a"; g.lineWidth = 10; g.strokeRect(24, 24, 464, 464);
  g.strokeStyle = "#2a2a4a"; g.lineWidth = 6; g.strokeRect(46, 46, 420, 420);
  g.fillStyle = "#d8b25a"; g.beginPath(); g.moveTo(256, 110); g.lineTo(400, 256); g.lineTo(256, 402); g.lineTo(112, 256); g.closePath(); g.fill();
  g.fillStyle = "#2a2a4a"; g.beginPath(); g.moveTo(256, 170); g.lineTo(340, 256); g.lineTo(256, 342); g.lineTo(172, 256); g.closePath(); g.fill();
});
/** French tricolour (blue, white, red), 192 x 128 */
export const frenchFlagTex = () => ctex("tricolourRB", 192, 128, (g) => {
  g.fillStyle = "#2a4aa0"; g.fillRect(0, 0, 64, 128); g.fillStyle = "#f4f0e6"; g.fillRect(64, 0, 64, 128); g.fillStyle = "#c8323a"; g.fillRect(128, 0, 64, 128);
  g.fillStyle = "rgba(0,0,0,0.08)"; g.fillRect(0, 118, 192, 10);
});
/** sewer brick: dark teal, wet, mossy low down. 1024 px = 2 m wide x 2 m tall (tile) */
export const sewerBrickTex = () => ctex("sewerBrickRB", 1024, 1024, (g, r) => {
  g.fillStyle = "#1c3030"; g.fillRect(0, 0, 1024, 1024);
  const cols = ["#4a6860", "#3f5e58", "#55736a", "#365450", "#4d6a5e", "#5a7a68"];
  const bw = 128, bh = 52;
  for (let row = 0; row * bh < 1024; row++) for (let i = -1; i < 9; i++) {
    const x = i * bw + (row % 2) * bw / 2 + 3, y = row * bh + 3;
    g.fillStyle = cols[Math.floor(r() * cols.length)]; g.fillRect(x, y, bw - 6, bh - 6);
    g.fillStyle = "rgba(190,255,230,0.10)"; g.fillRect(x + 3, y, bw - 12, 4);
    g.fillStyle = "rgba(0,20,20,0.20)"; g.fillRect(x + 3, y + bh - 12, bw - 12, 6);
  }
  for (let i = 0; i < 26; i++) blotch(g, r() * 1024, r() * 1024, 60 + r() * 130, r() > 0.4 ? "30,60,40" : "100,160,130", 0.2);
  for (let i = 0; i < 14; i++) { const x = U(r, 0, 1024), y = U(r, 0, 800), l = U(r, 120, 380); const gr = g.createLinearGradient(0, y, 0, y + l); gr.addColorStop(0, "rgba(170,230,200,0.18)"); gr.addColorStop(1, "rgba(170,230,200,0)"); g.fillStyle = gr; g.fillRect(x, y, U(r, 6, 14), l); }
  const gm = g.createLinearGradient(0, 700, 0, 1024); gm.addColorStop(0, "rgba(70,120,50,0)"); gm.addColorStop(1, "rgba(70,130,50,0.45)"); g.fillStyle = gm; g.fillRect(0, 700, 1024, 324);
});
/** sewer ledge: wet flagstone with a dashed yellow centre line ("highway"), 512 px = 2 m along z (v), 1.2 m across (u) */
export const ledgeTex = () => ctex("ledgeRB", 512, 512, (g, r) => {
  g.fillStyle = "#4a6258"; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 128) for (let x = 0; x < 512; x += 170) { g.fillStyle = ["#5a7468", "#506a60", "#62806f"][Math.floor(r() * 3)]; g.fillRect(x + 4, y + 4, 162, 120); }
  for (let i = 0; i < 16; i++) blotch(g, r() * 512, r() * 512, 40 + r() * 70, r() > 0.5 ? "20,50,40" : "140,200,170", 0.18);
  g.fillStyle = "#e0c04a"; for (let y = 24; y < 512; y += 128) g.fillRect(244, y, 24, 64); // dashed line
});
export const sewerWaterTex = () => ctex("sewerWaterRB", 512, 512, (g, r) => {
  g.fillStyle = "#1d4a46"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 90; i++) { const x = r() * 512, y = r() * 512, w = 30 + r() * 80; g.strokeStyle = r() > 0.5 ? "rgba(150,230,210,0.35)" : "rgba(10,40,36,0.4)"; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w / 2, y - 6, x + w, y); g.stroke(); }
  for (let i = 0; i < 20; i++) blotch(g, r() * 512, r() * 512, 40 + r() * 60, "90,150,70", 0.18);
});
/** small weathered planks (hutches, fences, crates, counters), 512 px = 1 m; boards run vertically */
export const woodTex = (key: string, base: string, grain = "rgba(60,35,15,0.35)") => ctex("wood" + key, 512, 512, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  const n = 5, w = 512 / n;
  for (let i = 0; i < n; i++) {
    g.fillStyle = `rgba(${r() > 0.5 ? "255,235,200" : "40,20,5"},${0.05 + r() * 0.08})`; g.fillRect(i * w, 0, w, 512);
    g.fillStyle = "rgba(20,8,0,0.65)"; g.fillRect(i * w - 3, 0, 6, 512);
    for (let k = 0; k < 6; k++) { g.strokeStyle = grain; g.lineWidth = 2 + r() * 2; const x = i * w + 10 + r() * (w - 20); g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 8, 170, x - 8, 340, x + 4, 512); g.stroke(); }
    for (const ny of [30, 480]) { g.fillStyle = "#2a1a10"; g.beginPath(); g.arc(i * w + w / 2, ny, 5, 0, 7); g.fill(); }
  }
});
/** wire mesh with transparent holes (alphaTest), 256 px = 0.5 m */
export const wireTex = () => ctex("wireRB", 256, 256, (g) => {
  g.clearRect(0, 0, 256, 256);
  g.strokeStyle = "#6a7078"; g.lineWidth = 12;
  for (let i = 0; i <= 256; i += 64) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(256, i); g.stroke(); }
  g.strokeStyle = "#a8aeb6"; g.lineWidth = 4;
  for (let i = 0; i <= 256; i += 64) { g.beginPath(); g.moveTo(i - 2, 0); g.lineTo(i - 2, 256); g.stroke(); g.beginPath(); g.moveTo(0, i - 2); g.lineTo(256, i - 2); g.stroke(); }
});
/** fruit heap texture-free: colours only (used by sets.ts) */
export const FRUIT_COLS = ["#e8a030", "#d8422a", "#8ab43a", "#f0cc48"];
/** soft additive light pool (lantern / lamp) 256 */
export const glowTex = (key: string, col: string) => {
  const t = ctex("glow" + key, 256, 256, (g) => {
    const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    gr.addColorStop(0, col); gr.addColorStop(0.35, col.replace(/[\d.]+\)$/, "0.45)")); gr.addColorStop(1, col.replace(/[\d.]+\)$/, "0)"));
    g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  });
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  return t;
};
/** light shaft (window, hatch): bright at the top, fading down. 128 x 256 */
export const shaftTex = (key: string, col: string) => {
  const t = ctex("shaft" + key, 128, 256, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, col.replace(/[\d.]+\)$/, "0.55)")); gr.addColorStop(1, col.replace(/[\d.]+\)$/, "0)"));
    g.fillStyle = gr; g.fillRect(0, 0, 128, 256);
    const gx = g.createLinearGradient(0, 0, 128, 0);
    gx.addColorStop(0, "rgba(0,0,0,0)"); gx.addColorStop(0.5, "rgba(0,0,0,1)"); gx.addColorStop(1, "rgba(0,0,0,0)");
    g.globalCompositeOperation = "destination-in"; g.fillStyle = gx; g.fillRect(0, 0, 128, 256); g.globalCompositeOperation = "source-over";
  });
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  return t;
};
void [rng, rr];
/** bookshelf front: four shelves of coloured spines, 512 x 512 */
export const shelfTex = () => ctex("shelfRB", 512, 512, (g, r) => {
  g.fillStyle = "#4a2c1e"; g.fillRect(0, 0, 512, 512);
  const cols = ["#8a2a30", "#2a4a7a", "#3a6a4a", "#c9a24e", "#6a3a6a", "#d8cfae", "#a8643a"];
  for (let s = 0; s < 4; s++) {
    const y0 = 14 + s * 124;
    g.fillStyle = "#2a160e"; g.fillRect(8, y0, 496, 106);
    let x = 14;
    while (x < 490) { const w = 14 + r() * 20, h = 70 + r() * 30; g.fillStyle = cols[Math.floor(r() * cols.length)]; g.fillRect(x, y0 + 106 - h, w, h); g.fillStyle = "rgba(255,230,160,0.45)"; g.fillRect(x + 3, y0 + 106 - h + 10, w - 6, 3); g.fillStyle = "rgba(0,0,0,0.3)"; g.fillRect(x + w - 3, y0 + 106 - h, 3, h); x += w + 1; }
    g.fillStyle = "#6a4028"; g.fillRect(0, y0 + 106, 512, 18);
  }
});
/** window pane with a pale sky and white mullions, 256 x 512 */
export const windowTex = () => ctex("windowRB", 256, 512, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#8fc4ee"); gr.addColorStop(1, "#e8f3fb");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 512);
  g.fillStyle = "rgba(255,255,255,0.7)"; g.beginPath(); g.ellipse(80, 130, 60, 22, 0, 0, 7); g.ellipse(150, 150, 54, 20, 0, 0, 7); g.fill();
  g.strokeStyle = "#f4f0e6"; g.lineWidth = 12; g.strokeRect(6, 6, 244, 500);
  g.lineWidth = 9; g.beginPath(); g.moveTo(128, 0); g.lineTo(128, 512); g.moveTo(0, 170); g.lineTo(256, 170); g.moveTo(0, 340); g.lineTo(256, 340); g.stroke();
  g.strokeStyle = "rgba(40,30,30,0.5)"; g.lineWidth = 2; g.strokeRect(0, 0, 256, 512);
});
/** coloured shop sign (hanging, no readable text): coloured panels and a gold border, 128 x 384 */
export const hangSignTex = (a: string, b: string) => ctex("hang" + a + b, 128, 384, (g) => {
  g.fillStyle = a; g.fillRect(0, 0, 128, 384);
  g.fillStyle = b; g.fillRect(14, 20, 100, 344);
  g.strokeStyle = "#e8c050"; g.lineWidth = 8; g.strokeRect(6, 6, 116, 372);
  g.fillStyle = "#e8c050"; for (let i = 0; i < 4; i++) { g.fillRect(34, 50 + i * 78, 60, 44); g.fillStyle = i % 2 ? "#e8c050" : a; }
});
