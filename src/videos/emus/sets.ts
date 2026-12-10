// Sets of "The Army That Lost to Emus". Four groups far apart in one three.js scene (x offsets in story.ts):
//   plain (ochre dust, scrub, far ridges, chalk line), farm (wheat rows, fence, WHEAT sign), camp (tents, crates, lantern),
//   office (warm room: desk / bounty counter, window, posters).
// Insert cards, the cast, emus and trucks are cards drawn in cast.ts / cards.ts.
import * as THREE from "three";
import { Batch, boxGeo, V, lam, quad } from "./build";
import { ctex } from "./paint";
import { NOINK } from "./ink";
import { OX } from "./story";

const flatQ = (x0: number, x1: number, z0: number, z1: number, y: number, u: number, v: number) =>
  quad(V(x0, y, z1), V(x1, y, z1), V(x1, y, z0), V(x0, y, z0), u, v);
const col = (c: string) => lam("c" + c, () => ({ color: c }));
const FLAT = new Map<string, THREE.MeshBasicMaterial>();
const flat = (c: string) => { let m = FLAT.get(c); if (!m) { m = new THREE.MeshBasicMaterial({ color: c }); FLAT.set(c, m); } return m; };
const tex = (key: string, make: () => THREE.Texture, extra: THREE.MeshLambertMaterialParameters = {}) => lam(key, () => ({ map: make(), ...extra }));
const noInk = (g: THREE.Object3D) => g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.layers.set(NOINK); m.castShadow = false; } });
const rnd = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const tileUV = (gg: THREE.PlaneGeometry, k: number) => { const u = gg.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * k, u.getY(i) * k); };
const groundTex = (key: string, a: string, c: string, d: string, e: string) => ctex(key, 512, 512, (g, r) => {
  g.fillStyle = a; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) { g.fillStyle = r() < 0.5 ? c : d; g.fillRect(r() * 512, r() * 512, 3 + r() * 9, 2 + r() * 5); }
  for (let i = 0; i < 40; i++) { g.fillStyle = e; g.fillRect(r() * 512, r() * 512, 3 + r() * 5, 6 + r() * 8); }
});

// ---------------- plain ----------------
export const buildPlain = (R: THREE.Group) => {
  const g = new THREE.Group(); R.add(g);
  const gn = new THREE.Group(); R.add(gn);
  const b = new Batch(), x0 = OX.plain, bn = new Batch();
  const gg = new THREE.PlaneGeometry(6000, 6000); gg.rotateX(-Math.PI / 2); gg.translate(x0, -0.05, -300); tileUV(gg, 900);
  bn.add(gg, tex("plainGround", () => groundTex("plainGroundT", "#c9a56a", "#b8935a", "#d6b47a", "#7a8a4a")));
  for (let i = 0; i < 12; i++) {
    const hx = x0 - 330 + i * 60 + rnd(i) * 30, hz = -150 - rnd(i, 2) * 90, hr = 70 + rnd(i, 3) * 60;
    bn.add(new THREE.SphereGeometry(hr, 18, 8).scale(1.6, 0.16, 1), flat(["#d2ac70", "#c8a066", "#d8b478"][i % 3]), new THREE.Matrix4().makeTranslation(hx, -hr * 0.02, hz));
  }
  for (let i = 0; i < 90; i++) {
    const r = 0.5 + rnd(i, 5) * 0.8, bx = x0 + (rnd(i, 6) - 0.5) * 150, bz = -4 - rnd(i, 7) * 130;
    bn.add(new THREE.SphereGeometry(r, 8, 6).scale(1.3, 0.7, 1), col(["#7a8a4a", "#6a7a42", "#8a8c52"][i % 3]), new THREE.Matrix4().makeTranslation(bx, r * 0.3, bz));
  }
  bn.build(gn, false);
  noInk(gn);
  // chalk line in the dust (shot 13) and a low mud dam
  b.add(flatQ(x0 - 40, x0 + 40, -10.4, -10.0, 0.012, 1, 1), col("#f4f0e4"));
  b.build(g, false);
  return g;
};

// ---------------- farm ----------------
const signTex = () => ctex("wheatSignG", 512, 256, (c) => {
  c.fillStyle = "#e8d8a8"; c.fillRect(0, 0, 512, 256); c.strokeStyle = "#5a3b2a"; c.lineWidth = 14; c.strokeRect(7, 7, 498, 242);
  c.fillStyle = "#3a2a1a"; c.font = "900 120px 'Arial Black', sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("WHEAT", 256, 138);
});
export const buildFarm = (R: THREE.Group, fallen: boolean) => {
  const g = new THREE.Group(); R.add(g);
  const gn = new THREE.Group(); R.add(gn);
  const b = new Batch(), bn = new Batch(), x0 = OX.farm;
  const gg = new THREE.PlaneGeometry(6000, 6000); gg.rotateX(-Math.PI / 2); gg.translate(x0, -0.05, -300); tileUV(gg, 700);
  bn.add(gg, tex("farmGround", () => groundTex("farmGroundT", "#d4ac58", "#c49a48", "#e0bc68", "#9a8a40")));
  for (let i = -16; i <= 16; i++) {
    const x = x0 + i * 2.1, h = 0.8 + rnd(i, 1) * 0.3;
    const trampled = fallen && Math.abs(i) < 5;
    bn.add(boxGeo(V(x - 0.62, 0, -160), V(x + 0.62, trampled ? 0.18 : h * 0.8, 60)), flat(i % 2 ? "#e6bc50" : "#d8ac40"));
  }
  for (let i = 0; i < 8; i++) {
    const hx = x0 - 380 + i * 110 + rnd(i) * 30, hz = -250 - rnd(i, 2) * 80, hr = 90 + rnd(i, 3) * 60;
    bn.add(new THREE.SphereGeometry(hr, 18, 8).scale(1.8, 0.2, 1), flat(["#d4bc70", "#cab066", "#dcc47a"][i % 3]), new THREE.Matrix4().makeTranslation(hx, -hr * 0.02, hz));
  }
  bn.build(gn, false); noInk(gn);
  // fence along z = -7: posts + rails; in the trampled variant the middle is flat
  for (let i = -6; i <= 6; i++) {
    const x = x0 + i * 2.4, down = fallen && i >= -2 && i <= 2;
    if (down) { b.add(boxGeo(V(x - 0.55, 0, -7.1), V(x + 0.55, 0.14, -6.9)), col("#8a6a48")); b.add(boxGeo(V(x - 1.2, 0, -7.5), V(x + 1.2, 0.07, -7.4)), col("#a88a5a")); continue; }
    b.add(boxGeo(V(x - 0.08, 0, -7.1), V(x + 0.08, 1.2, -6.9)), col("#8a6a48"));
    if (i < 6) for (const y of [0.45, 0.9]) b.add(boxGeo(V(x, y, -7.04), V(x + 2.4, y + 0.07, -6.96)), col("#a88a5a"));
  }
  // WHEAT sign (left), a barn far right
  b.add(boxGeo(V(x0 - 4.1, 0, -4.1), V(x0 - 3.95, 1.8, -3.95)), col("#6a4a30")); b.add(boxGeo(V(x0 - 2.7, 0, -4.1), V(x0 - 2.55, 1.8, -3.95)), col("#6a4a30"));
  b.add(quad(V(x0 - 4.3, 1.15, -3.9), V(x0 - 2.35, 1.15, -3.9), V(x0 - 2.35, 2.05, -3.9), V(x0 - 4.3, 2.05, -3.9)), tex("signMat", signTex, { side: THREE.DoubleSide }));
  b.add(boxGeo(V(x0 + 24, 0, -48), V(x0 + 40, 7, -34)), col("#b8483a")); b.add(boxGeo(V(x0 + 23, 7, -49), V(x0 + 41, 9, -33)), col("#7a2a24"));
  b.build(g, false);
  return g;
};

// ---------------- camp ----------------
export const buildCamp = (R: THREE.Group) => {
  const g = new THREE.Group(); R.add(g);
  const gn = new THREE.Group(); R.add(gn);
  const b = new Batch(), bn = new Batch(), x0 = OX.camp;
  const gg = new THREE.PlaneGeometry(6000, 6000); gg.rotateX(-Math.PI / 2); gg.translate(x0, -0.05, -300); tileUV(gg, 900);
  bn.add(gg, tex("campGround", () => groundTex("campGroundT", "#9a7a62", "#8a6a54", "#aa8a70", "#6a5a50")));
  for (let i = 0; i < 8; i++) { const hr = 80 + rnd(i, 3) * 60; bn.add(new THREE.SphereGeometry(hr, 18, 8).scale(1.8, 0.2, 1), flat(["#8a7090", "#7e6486", "#947a9a"][i % 3]), new THREE.Matrix4().makeTranslation(x0 - 360 + i * 100, -hr * 0.02, -200 - rnd(i, 2) * 70)); }
  bn.build(gn, false); noInk(gn);
  const tent = (x: number, z: number, w: number) => {
    b.add(boxGeo(V(x - w / 2, 0, z - w / 2), V(x + w / 2, 1.8, z + w / 2)), col("#b8a070"));
    b.add(new THREE.ConeGeometry(w * 0.78, 1.7, 4).rotateY(Math.PI / 4).translate(0, 2.65, 0), col("#a89060"), new THREE.Matrix4().makeTranslation(x, 0, z));
    b.add(boxGeo(V(x - 0.5, 0, z + w / 2), V(x + 0.5, 1.5, z + w / 2 + 0.05)), col("#4a3a2a"));
  };
  tent(x0 - 6, -12, 5); tent(x0 + 7, -16, 5); tent(x0 - 15, -26, 5); tent(x0 + 17, -30, 5); tent(x0 + 3, -6, 4.2);
  for (const [cx, cz, s] of [[-4, -4, 1], [-3.2, -4, 0.9], [-3.6, -4, 0.9], [8, -8, 1], [9, -8, 1]] as const) b.add(boxGeo(V(x0 + cx, 0, cz), V(x0 + cx + 0.9 * s, 0.8 * s, cz + 0.9 * s)), col("#8a6a3a"));
  b.add(boxGeo(V(x0 + 11.9, 0, -3.1), V(x0 + 12.0, 6, -3.0)), col("#c4cad2"));
  b.add(quad(V(x0 + 12, 6, -3.05), V(x0 + 14, 5.9, -3.05), V(x0 + 14, 4.9, -3.05), V(x0 + 12, 5, -3.05)), col("#c8473a"));
  b.build(g, false);
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 1.9, 0.6), toneMapped: false }));
  lamp.position.set(x0 + 1.6, 0.6, -3); lamp.layers.set(NOINK); g.add(lamp);
  return g;
};

// ---------------- office ----------------
const windowTex = () => ctex("officeWindowG", 512, 384, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 384); gr.addColorStop(0, "#5a98e0"); gr.addColorStop(0.7, "#bcd8f4"); gr.addColorStop(1, "#e8d8b0");
  g.fillStyle = gr; g.fillRect(0, 0, 512, 384);
  g.fillStyle = "#cfa860"; g.fillRect(0, 300, 512, 84);
  for (let i = 0; i < 4; i++) { g.fillStyle = "rgba(255,255,255,0.9)"; g.beginPath(); g.ellipse(70 + i * 130, 100 + (i % 2) * 40, 54, 16, 0, 0, Math.PI * 2); g.fill(); }
  g.strokeStyle = "#4a3a2a"; g.lineWidth = 12; g.strokeRect(6, 6, 500, 372); g.beginPath(); g.moveTo(256, 0); g.lineTo(256, 384); g.moveTo(0, 190); g.lineTo(512, 190); g.stroke();
});
const wallTex = () => ctex("officeWallG", 256, 256, (g, r) => {
  g.fillStyle = "#d8c4a0"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 40; i++) { g.fillStyle = r() < 0.5 ? "#d0bb96" : "#e0cca8"; g.fillRect(r() * 256, r() * 256, 4, 40 + r() * 60); }
});
export const buildOffice = (R: THREE.Group) => {
  const g = new THREE.Group(); R.add(g);
  const b = new Batch(), x0 = OX.office;
  const wall = tex("officeWall", wallTex), wood = col("#7a5238"), dark = col("#4a3224");
  b.add(boxGeo(V(x0 - 3.3, -0.2, -4.6), V(x0 + 3.3, 0, 9)), tex("officeFloor", () => groundTex("officeFloorT", "#8a5e40", "#7a5238", "#9a6c4a", "#6a4630")));
  b.add(boxGeo(V(x0 - 3.4, -0.2, -4.6), V(x0 - 3.2, 3.6, 9)), wall);
  b.add(boxGeo(V(x0 + 3.2, -0.2, -4.6), V(x0 + 3.4, 3.6, 9)), wall);
  b.add(boxGeo(V(x0 - 3.4, 3.4, -4.6), V(x0 + 3.4, 3.6, 9)), col("#5a4030"));
  // back wall with a window opening on the right
  b.add(boxGeo(V(x0 - 3.4, -0.2, -4.8), V(x0 + 0.5, 3.6, -4.5)), wall);
  b.add(boxGeo(V(x0 + 2.4, -0.2, -4.8), V(x0 + 3.4, 3.6, -4.5)), wall);
  b.add(boxGeo(V(x0 + 0.5, -0.2, -4.8), V(x0 + 2.4, 1.0, -4.5)), wall);
  b.add(boxGeo(V(x0 + 0.5, 2.9, -4.8), V(x0 + 2.4, 3.6, -4.5)), wall);
  // desk / bounty counter with a brass rail, a stool and papers
  b.add(boxGeo(V(x0 - 2.6, 0, -2.6), V(x0 + 2.6, 0.95, -1.6)), wood);
  b.add(boxGeo(V(x0 - 2.7, 0.95, -2.7), V(x0 + 2.7, 1.02, -1.5)), dark);
  b.add(boxGeo(V(x0 - 2.7, 1.1, -1.55), V(x0 + 2.7, 1.14, -1.5)), col("#d8b050"));
  b.add(boxGeo(V(x0 - 1.0, 1.02, -2.4), V(x0 - 0.3, 1.04, -1.9)), col("#f4efe0"));
  // posters on the wall
  for (const [px, py, pc] of [[-2.6, 2.1, "#c8473a"], [-1.6, 1.8, "#f4efe0"], [-0.5, 2.3, "#e8d070"], [-2.0, 1.2, "#f4efe0"]] as const)
    b.add(boxGeo(V(x0 + px - 0.4, py - 0.5, -4.46), V(x0 + px + 0.4, py + 0.5, -4.42)), col(pc));
  b.build(g);
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.9), new THREE.MeshBasicMaterial({ map: windowTex(), toneMapped: false, fog: false }));
  win.position.set(x0 + 1.45, 1.95, -4.52); win.layers.set(NOINK); g.add(win);
  const lamp = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.4), new THREE.MeshBasicMaterial({ map: ctex("lampPool", 128, 128, (c) => { const gr = c.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,196,120,0.9)"); gr.addColorStop(1, "rgba(255,196,120,0)"); c.fillStyle = gr; c.fillRect(0, 0, 128, 128); }), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  lamp.position.set(x0 - 0.8, 3.2, 0.5); lamp.rotation.x = Math.PI / 2; lamp.layers.set(NOINK); g.add(lamp);
  return g;
};
