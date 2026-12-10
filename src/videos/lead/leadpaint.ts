// Painted textures for the sets of "He Found Lead in Everything" (canvas drawn, cached through ctex).
import * as THREE from "three";
import { ctex } from "./paint";

/** grey-green plaster with a darker dado, 512 px = 2 m wide */
export const labWallTex = () => ctex("labWallL", 512, 512, (g, r) => {
  g.fillStyle = "#a8b69a"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(${r() > 0.5 ? "70,80,50" : "230,235,210"},0.07)`; g.beginPath(); g.ellipse(r() * 512, r() * 340, 30 + r() * 70, 20 + r() * 50, 0, 0, 7); g.fill(); }
  g.fillStyle = "#6f8468"; g.fillRect(0, 340, 512, 172);
  g.fillStyle = "#4a5c46"; g.fillRect(0, 334, 512, 8);
  g.fillStyle = "rgba(0,0,0,0.25)"; g.fillRect(0, 342, 512, 5);
});
/** clean room wall: white-blue panels, 512 px = 2 m */
export const cleanWallTex = () => ctex("cleanWallL", 512, 512, (g) => {
  g.fillStyle = "#e9f0f8"; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = "rgba(120,150,190,0.55)"; g.lineWidth = 4;
  for (let x = 0; x <= 512; x += 128) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke(); }
  g.beginPath(); g.moveTo(0, 256); g.lineTo(512, 256); g.stroke();
  g.fillStyle = "rgba(255,255,255,0.5)"; for (let x = 0; x < 512; x += 128) g.fillRect(x + 6, 0, 8, 512);
});
export const cleanFloorTex = () => ctex("cleanFloorL", 512, 512, (g) => {
  g.fillStyle = "#dbe5f0"; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = "#a9bad0"; g.lineWidth = 5;
  for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, 512); g.moveTo(0, i * 128); g.lineTo(512, i * 128); g.stroke(); }
  g.fillStyle = "rgba(255,255,255,0.35)"; g.fillRect(10, 10, 108, 108); g.fillRect(266, 266, 108, 108);
});
/** window picture: city skyline; hazy = brown-grey smog over the roofs, otherwise clear blue sky. 1024 x 768 with a white frame */
export const skylineTex = (hazy: boolean) => ctex("skylineL" + hazy, 1024, 768, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 0, 768);
  if (hazy) { gr.addColorStop(0, "#b8b098"); gr.addColorStop(0.6, "#a89c86"); gr.addColorStop(1, "#8a8070"); }
  else { gr.addColorStop(0, "#4f94e0"); gr.addColorStop(0.6, "#9cc8f0"); gr.addColorStop(1, "#e4f1fb"); }
  g.fillStyle = gr; g.fillRect(0, 0, 1024, 768);
  if (!hazy) { g.fillStyle = "rgba(255,255,255,0.85)"; for (const [x, y, w] of [[180, 160, 120], [640, 110, 150], [860, 230, 100]]) { g.beginPath(); g.ellipse(x, y, w, w * 0.32, 0, 0, 7); g.ellipse(x + w * 0.5, y + 8, w * 0.7, w * 0.26, 0, 0, 7); g.fill(); } }
  let x = -10;
  while (x < 1034) {
    const w = 70 + r() * 90, h = 160 + r() * 280;
    g.fillStyle = hazy ? `rgb(${120 + r() * 20},${112 + r() * 20},${100 + r() * 16})` : `rgb(${170 + r() * 40},${180 + r() * 30},${200 + r() * 30})`;
    g.fillRect(x, 768 - h, w, h);
    g.fillStyle = hazy ? "rgba(90,80,64,0.5)" : "rgba(255,255,255,0.5)";
    for (let yy = 768 - h + 14; yy < 740; yy += 30) for (let xx = x + 10; xx < x + w - 14; xx += 24) g.fillRect(xx, yy, 10, 14);
    x += w + 4;
  }
  if (hazy) { g.fillStyle = "rgba(150,140,118,0.62)"; g.fillRect(0, 250, 1024, 518); g.fillStyle = "rgba(120,108,90,0.35)"; g.fillRect(0, 0, 1024, 768); }
  g.strokeStyle = "#f4f6fa"; g.lineWidth = 26; g.strokeRect(13, 13, 998, 742);
  g.lineWidth = 16; g.beginPath(); g.moveTo(512, 0); g.lineTo(512, 768); g.moveTo(0, 384); g.lineTo(1024, 384); g.stroke();
  g.strokeStyle = "rgba(40,50,70,0.5)"; g.lineWidth = 3; g.strokeRect(0, 0, 1024, 768);
});
/** globe surface (equirectangular) */
export const globeTex = () => ctex("globeL", 512, 256, (g, r) => {
  g.fillStyle = "#2f74cc"; g.fillRect(0, 0, 512, 256);
  g.fillStyle = "#5ab04e";
  for (const [x, y, w, h] of [[110, 100, 70, 50], [150, 170, 30, 50], [270, 90, 50, 40], [300, 150, 40, 50], [390, 90, 70, 38], [430, 190, 30, 20]]) {
    for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse(x + (r() - 0.5) * w * 0.8, y + (r() - 0.5) * h * 0.8, w * 0.5, h * 0.5, r() * 3, 0, 7); g.fill(); }
  }
  g.fillStyle = "#f4f8ff"; g.fillRect(0, 0, 512, 16); g.fillRect(0, 240, 512, 16);
});
export const snowTex = () => ctex("snowL", 512, 512, (g, r) => {
  g.fillStyle = "#eef4fb"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(${r() > 0.5 ? "170,195,230" : "255,255,255"},0.18)`; g.beginPath(); g.ellipse(r() * 512, r() * 512, 20 + r() * 50, 6 + r() * 14, 0, 0, 7); g.fill(); }
});
export const seaTex = () => ctex("seaL", 512, 512, (g, r) => {
  g.fillStyle = "#2a66b0"; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = "rgba(190,225,255,0.6)"; g.lineWidth = 3;
  for (let i = 0; i < 46; i++) { const x = r() * 512, y = r() * 512; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 14, y - 8, x + 30, y); g.stroke(); }
});
export const asphaltTex = () => ctex("asphaltL", 512, 512, (g, r) => {
  g.fillStyle = "#7a7c88"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(${r() > 0.5 ? "40,40,50" : "200,200,210"},0.12)`; g.fillRect(r() * 512, r() * 512, 3 + r() * 5, 3 + r() * 5); }
});
export const steelTex = () => ctex("steelL", 256, 256, (g) => {
  const gr = g.createLinearGradient(0, 0, 256, 0); gr.addColorStop(0, "#c8d2de"); gr.addColorStop(0.5, "#e4ebf3"); gr.addColorStop(1, "#b4c0ce");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});
export const NOWRAP = (t: THREE.Texture) => { t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; };
