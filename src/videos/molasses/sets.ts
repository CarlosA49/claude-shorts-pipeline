// Sets of "They Painted the Tank Brown to Hide a Leak". Four groups far apart in one three.js scene (x offsets in story.ts):
//   street (the tank yard, Commercial Street, flood, rescue: brick row houses, an elevated railway on one side, the brown tank at the
//   end), dock (ship, hose, tank), room (hearing room and pantry), wall (summer wall with old brown paint and ivy).
// The wave is ONE brown slab (a box with a rolled front edge) that slides along the street; houses, girders and panels are boxes.
// Insert cards (dials, calendar, candles ...) and the cast are cards drawn in cast.ts / cards.ts.
import * as THREE from "three";
import { Batch, boxGeo, V, lam, quad } from "./build";
import { ctex, brick, cobble } from "./paint";
import { NOINK } from "./ink";
import { OX, TANK_Z, TANK_R, WALL_Z, waveState, houseSlide, railBend, panelPose, F_BURST, clamp01, smooth } from "./story";

const col = (c: string) => lam("c" + c, () => ({ color: c }));
const tex = (key: string, make: () => THREE.Texture, extra: THREE.MeshLambertMaterialParameters = {}) => lam(key, () => ({ map: make(), ...extra }));
const cyl = (b: Batch, mat: THREE.Material, x: number, y0: number, y1: number, z: number, r: number, seg = 16) =>
  b.add(new THREE.CylinderGeometry(r, r, y1 - y0, seg).translate(0, (y1 - y0) / 2, 0), mat, new THREE.Matrix4().makeTranslation(x, y0, z));
const scaleUV = (g: THREE.BufferGeometry, u: number, v: number) => { const a = g.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < a.count; i++) a.setXY(i, a.getX(i) * u, a.getY(i) * v); return g; };
const noInk = (g: THREE.Object3D) => g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.layers.set(NOINK); m.castShadow = false; } });

const BROWN = "#8a4a1c";
const TANK_WARM: [number, number, number] = [1.3, 3.0, 0.0];
const bas = (c: string) => new THREE.MeshBasicMaterial({ color: c, fog: false });
const tankTex = () => ctex("tankBrownG", 1024, 512, (g, r) => {
  g.fillStyle = BROWN; g.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 40; i++) { g.fillStyle = r() < 0.5 ? "rgba(255,200,140,0.08)" : "rgba(40,15,5,0.10)"; g.fillRect(r() * 1024, r() * 512, 60 + r() * 140, 20 + r() * 50); }
  for (let y = 0; y <= 512; y += 64) { g.fillStyle = "rgba(30,12,4,0.55)"; g.fillRect(0, y - 3, 1024, 6); }
  for (let x = 0; x < 1024; x += 256) { g.fillStyle = "rgba(30,12,4,0.5)"; g.fillRect(x - 3, 0, 6, 512); }
  for (let y = 0; y < 512; y += 64) for (let x = 6; x < 1024; x += 22) { g.fillStyle = "#3a1a08"; g.beginPath(); g.arc(x, y + 14, 4, 0, 7); g.fill(); g.fillStyle = "rgba(255,210,160,0.4)"; g.beginPath(); g.arc(x - 1, y + 13, 1.6, 0, 7); g.fill(); }
  for (let i = 0; i < 9; i++) { const x = r() * 1024, y = r() * 300, l = 80 + r() * 160; g.fillStyle = "rgba(150,90,40,0.5)"; g.fillRect(x, y, 7, l); g.beginPath(); g.arc(x + 3.5, y + l, 5, 0, 7); g.fill(); }
});
const windowQuad = (b: Batch, mat: THREE.Material, x: number, y0: number, y1: number, z0: number, z1: number, face: 1 | -1) =>
  b.add(face > 0 ? quad(V(x, y0, z1), V(x, y0, z0), V(x, y1, z0), V(x, y1, z1)) : quad(V(x, y0, z0), V(x, y0, z1), V(x, y1, z1), V(x, y1, z0)), mat);
/** brick row house with windows on its street face; local to its own box (x0..x1, z0..z1) */
const rowHouse = (b: Batch, x0: number, x1: number, z0: number, z1: number, h: number, face: 1 | -1, ci: number) => {
  const tints = ["#e6d3b3", "#d9b79a", "#cfa88a", "#e0c8a8"];
  b.add(boxGeo(V(x0, 0, z0), V(x1, h, z1), 4), tex("brickM" + (ci % 4), () => brick(), { color: tints[ci % 4] }));
  const roof = col("#5a3a34");
  b.add(boxGeo(V(x0 - 0.1, h, z0 - 0.1), V(x1 + 0.1, h + 0.5, z1 + 0.1)), roof);
  const xs = face > 0 ? x1 : x0, xf = xs + face * 0.04, win = col("#2a3448"), sill = col("#cdbfa6");
  const nz = Math.max(2, Math.round((z1 - z0) / 2.4)), dz = (z1 - z0) / nz;
  for (let k = 0; k < nz; k++) for (let y = 1.4; y < h - 1.6; y += 3.2) {
    const zc = z0 + (k + 0.5) * dz;
    windowQuad(b, win, xf, y, y + 1.9, zc - 0.55, zc + 0.55, face);
    b.add(boxGeo(V(xs + (face > 0 ? 0 : -0.25), y - 0.15, zc - 0.7), V(xs + (face > 0 ? 0.25 : 0), y, zc + 0.7)), sill);
  }
  if (ci % 3 === 0) b.add(boxGeo(V(xs + (face > 0 ? 0 : -0.3), 0, z0 + 0.8), V(xs + (face > 0 ? 0.3 : 0), 2.4, z0 + 2.0)), col("#4a3328"));
};

export type StreetRig = { group: THREE.Group; update: (id: number, f: number, light: string) => void };
export const buildStreet = (R: THREE.Group): StreetRig => {
  const g = new THREE.Group(); R.add(g);
  const b = new Batch();
  const gg = new THREE.PlaneGeometry(500, 500); gg.rotateX(-Math.PI / 2); gg.translate(0, -0.03, -80);
  scaleUV(gg, 110, 110);
  b.add(gg, tex("streetGround", () => cobble(), { color: "#8c92a0" }));
  // sidewalks
  for (const s of [-1, 1]) b.add(boxGeo(V(s > 0 ? 11 : -13, 0, -140), V(s > 0 ? 13 : -11, 0.25, 140)), col("#b3b0aa"));
  // row houses (the left chunk at z -15.5..-8 is the hero house)
  let ci = 0;
  for (let z0 = 112; z0 > -46; z0 -= 8) {
    const h = 9 + ((ci * 7) % 4) * 1.2, za = z0 - 7.5;
    if (Math.abs(z0 - -8) > 0.1) rowHouse(b, -25, -13, za, z0, h, 1, ci);
    rowHouse(b, 13, 25, za, z0, h + 0.8, -1, ci + 2);
    ci++;
  }
  // foundation of the hero house
  b.add(boxGeo(V(-25, 0, -15.6), V(-12.9, 0.9, -7.4)), col("#8a8678"));
  // elevated railway (static parts): pillars every 10 m, deck, rails; the section z -25..5 is the hero rail
  const steel = col("#4a5260"), rail = col("#2a2e38");
  for (const [za, zb] of [[5, 112]] as const) {
    b.add(boxGeo(V(-8, 7, zb), V(-4, 7.7, za)), steel);
    b.add(boxGeo(V(-7.6, 7.7, zb), V(-7.4, 7.9, za)), rail); b.add(boxGeo(V(-4.6, 7.7, zb), V(-4.4, 7.9, za)), rail);
    for (let z = Math.max(za, zb) - 5; z > Math.min(za, zb); z -= 10) for (const x of [-7.5, -4.5]) b.add(boxGeo(V(x - 0.4, 0, z - 0.4), V(x + 0.4, 7, z + 0.4)), steel);
  }
  // the tank (cylinder with seams and rivets) and its roof
  const tm = tex("tankMat", () => tankTex());
  b.add(scaleUV(new THREE.CylinderGeometry(TANK_R, TANK_R, 15, 40, 1, true).translate(0, 7.5, 0), 8, 1.4), tm, new THREE.Matrix4().makeTranslation(0, 0, TANK_Z));
  b.add(new THREE.CircleGeometry(TANK_R, 40).rotateX(-Math.PI / 2).translate(0, 15, 0), col("#5a3016"), new THREE.Matrix4().makeTranslation(0, 0, TANK_Z));
  b.build(g);
  const frozen = new THREE.Group(); // the dried slab at dusk (z -30..-8) with frost patches
  {
    const fb = new Batch();
    fb.add(boxGeo(V(-12.5, 0, -30), V(12.5, 0.8, -12)), bas("#3b1d0a"));
    for (let i = 0; i < 40; i++) { const x = -12 + ((i * 37) % 24), z = -29 + ((i * 53) % 21); fb.add(boxGeo(V(x, 0.8, z), V(x + 1.2 + (i % 3) * 0.6, 0.86, z + 1.0 + (i % 2))), bas("#b8c8dc")); }
    fb.build(frozen, false); frozen.visible = false; g.add(frozen);
  }
  // wave: one brown slab, rolled front edge, lighter lip; front (+z face) at local z = 0, body trails to z = -30
  const wave = new THREE.Group();
  {
    const dark = bas("#3b1d0a"), lip = bas("#8a5224"), WH = 6.5, W = 12.5;
    const body = new THREE.Mesh(new THREE.BoxGeometry(2 * W, WH, 30 - WH / 2).translate(0, WH / 2, -(30 + WH / 2) / 2), dark);
    const roll = new THREE.Mesh(new THREE.CylinderGeometry(WH / 2, WH / 2, 2 * W, 20).rotateZ(Math.PI / 2).translate(0, WH / 2, -WH / 2), dark);
    const top = new THREE.Mesh(new THREE.BoxGeometry(2 * W, 0.25, 30 - WH).translate(0, WH + 0.05, -(30 + WH) / 2), lip);
    const rim = new THREE.Mesh(new THREE.BoxGeometry(2 * W - 0.4, 0.5, 0.12).translate(0, WH * 0.72, 0.02 + 0), bas("#6a3a18")); rim.position.z = 0.0;
    for (const m of [body, roll, top, rim]) { m.receiveShadow = true; wave.add(m); }
    for (let i = 0; i < 6; i++) { // a few syrup noodles on top
      const n = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 2.2 + (i % 3), 4, 8).rotateZ(Math.PI / 2 + i * 0.4), dark);
      n.position.set(-9 + i * 3.6, WH + 0.35, -3 - (i % 3) * 5); wave.add(n);
    }
    wave.visible = false; g.add(wave);
  }
  // hero house (left, z -15.5..-7.5) pivoting at its base centre
  const house = new THREE.Group(); house.position.set(-19, 0.9, -11.5);
  {
    const hb = new Batch();
    rowHouse(hb, -6, 6, -4, 4, 10, 1, 1);
    hb.build(house); g.add(house);
  }
  // hero rail section z -25..5
  const pillars: THREE.Mesh[] = [];
  for (const zp of [-20, -10, 0]) for (const x of [-7.5, -4.5]) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.8, 7, 0.8).translate(0, 3.5, 0), steel);
    m.position.set(x, 0, zp); m.userData.zp = zp; m.castShadow = true; pillars.push(m); g.add(m);
  }
  const deckA = new THREE.Group(), deckB = new THREE.Group();
  deckA.position.set(-6, 7, -25); deckB.position.set(-6, 7, 5);
  deckA.add(new THREE.Mesh(new THREE.BoxGeometry(4, 0.7, 15).translate(0, 0.35, 7.5), steel));
  deckB.add(new THREE.Mesh(new THREE.BoxGeometry(4, 0.7, 15).translate(0, 0.35, -7.5), steel));
  for (const [d, z0] of [[deckA, 0], [deckB, -15]] as const) for (const x of [-1.6, 1.6]) d.add(new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 15).translate(x, 0.8, z0 + 7.5), rail));
  g.add(deckA, deckB);
  // flying steel panels (shot 21)
  const panels: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.2, 0.18), tm); m.visible = false; m.castShadow = false; panels.push(m); g.add(m);
  }
  // crack on the tank wall (shot 14)
  const crack = new THREE.Mesh(new THREE.BoxGeometry(3.4, 7, 0.3).translate(0, 3.5, 0), bas("#1c0e06")); crack.position.set(0, 0, WALL_Z + 0.3); crack.visible = false; g.add(crack);
  const flaps: THREE.Group[] = [];
  for (const sx of [-1, 1]) { const fg = new THREE.Group(); fg.position.set(sx * 3.4, 0, WALL_Z + 0.45); const m = new THREE.Mesh(new THREE.BoxGeometry(1.8, 7.2, 0.25).translate(-sx * 0.9, 3.6, 0), tm); fg.add(m); fg.visible = false; flaps.push(fg); g.add(fg); }
  const update = (id: number, f: number, light: string) => {
    const w = waveState(id, f);
    // B1: the cool street / mild grade turned the tank mauve; warm the material there so it reads brown (hue 10-30)
    (tm as THREE.MeshLambertMaterial).color.setRGB(...((light === "street" ? TANK_WARM : [1, 1, 1]) as [number, number, number]));
    wave.visible = w.vis; wave.position.set(w.px, 0, w.front); wave.rotation.y = w.rotY; wave.scale.x = id === 14 ? 0.2 + 0.8 * smooth((f - 664) / 24) : 1;
    frozen.visible = light === "dusk";
    const hs = id === 19 ? houseSlide(f) : { dx: 0, rot: 0 };
    house.position.x = -19 + hs.dx; house.rotation.set(0, 0.08 * hs.rot, hs.rot);
    const rb = id === 20 ? railBend(f) : { pillar: [0, 0, 0], sag: 0 };
    for (const p of pillars) p.rotation.x = rb.pillar[[-20, -10, 0].indexOf(p.userData.zp)];
    deckA.rotation.x = rb.sag; deckB.rotation.x = -rb.sag;
    for (let i = 0; i < 3; i++) { const q = id === 21 ? panelPose(i, f) : { vis: false, p: [0, 0, 0], r: [0, 0, 0] }; panels[i].visible = q.vis; panels[i].position.set(q.p[0], q.p[1], q.p[2]); panels[i].rotation.set(q.r[0], q.r[1], q.r[2]); }
    const cu = id === 14 ? clamp01((f - F_BURST + 6) / 10) : 0, op = id === 14 ? smooth((f - F_BURST) / 14) : 0;
    crack.visible = id === 14 && cu > 0; crack.scale.x = 0.15 + 0.85 * smooth(cu);
    flaps.forEach((fg, i) => { fg.visible = id === 14; fg.rotation.y = (i ? -1 : 1) * 1.3 * op; });
  };
  return { group: g, update };
};

// ---------------- dock ----------------
export const buildDock = (R: THREE.Group) => {
  const g = new THREE.Group(); R.add(g);
  const b = new Batch(), x0 = OX.dock;
  const q = new THREE.PlaneGeometry(400, 70); q.rotateX(-Math.PI / 2); q.translate(x0, -0.02, -5); scaleUV(q, 100, 18);
  b.add(q, tex("quadStone", () => cobble(), { color: "#9aa0ac" }));
  const w = new THREE.PlaneGeometry(600, 300); w.rotateX(-Math.PI / 2); w.translate(x0, -1.2, -215);
  b.add(w, col("#3c5a6c"));
  // ship: hull, bridge, funnel, mast
  b.add(boxGeo(V(x0 - 56, -1.0, -44), V(x0 - 6, 5, -31)), col("#2a3040"));
  b.add(boxGeo(V(x0 - 56, 1.0, -44.05), V(x0 - 6, 1.6, -30.95)), col("#b8403a"));
  b.add(boxGeo(V(x0 - 40, 5, -40), V(x0 - 26, 9.5, -34)), col("#e8e4da"));
  b.add(boxGeo(V(x0 - 38, 9.5, -39), V(x0 - 28, 10.2, -35)), col("#6a6a72"));
  cyl(b, col("#c8a030"), x0 - 22, 5, 12, -37, 1.6);
  cyl(b, col("#8a8a92"), x0 - 48, 5, 20, -37.5, 0.25);
  // the tank on the quay and the hose
  (tex("tankMat", () => tankTex()) as THREE.MeshLambertMaterial).color.setRGB(1, 1, 1); // dock shot is "mild" light (warm shade in lights.ts)
  cyl(b, tex("tankMat", () => tankTex()), x0 + 14, 0, 12, -18, 9, 28);
  b.add(new THREE.CircleGeometry(9, 28).rotateX(-Math.PI / 2).translate(0, 12, 0), col("#5a3016"), new THREE.Matrix4().makeTranslation(x0 + 14, 0, -18));
  const pts = [V(x0 - 14, 5.1, -33), V(x0 - 10, 9, -29), V(x0 - 4, 14, -25), V(x0 + 4, 14.4, -21), V(x0 + 10, 12.4, -19.5)];
  b.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.42, 8), col("#26262e"));
  for (let i = 0; i < 6; i++) b.add(boxGeo(V(x0 - 30 + i * 12, 0, -12.6), V(x0 - 29.4 + i * 12, 1, -12)), col("#6a4a30"));
  b.build(g);
  return g;
};

// ---------------- room (hearing room, pantry) ----------------
export const buildRoom = (R: THREE.Group) => {
  const g = new THREE.Group(); R.add(g);
  const b = new Batch(), x0 = OX.room;
  const fl = new THREE.PlaneGeometry(30, 30); fl.rotateX(-Math.PI / 2); fl.translate(x0, 0, 0); scaleUV(fl, 6, 6);
  b.add(fl, col("#6a4a32"));
  b.add(boxGeo(V(x0 - 9, 0, -9), V(x0 + 9, 5, -8.6)), col("#c9b48e"));          // back wall
  b.add(boxGeo(V(x0 - 9, 0, -8.7), V(x0 + 9, 1.4, -8.4)), col("#5a3a26"));      // wainscot
  b.add(boxGeo(V(x0 - 9.3, 0, -9), V(x0 - 8.9, 5, 6)), col("#b8a47e"));
  b.add(boxGeo(V(x0 + 8.9, 0, -9), V(x0 + 9.3, 5, 6)), col("#b8a47e"));
  b.add(boxGeo(V(x0 + 8.8, 1.6, -6), V(x0 + 8.85, 3.8, -1.5)), col("#a8c4e8"));  // cool window
  b.add(boxGeo(V(x0 - 9.3, 5, -9), V(x0 + 9.3, 5.4, 6)), col("#8a7a62"));       // ceiling
  b.add(boxGeo(V(x0 - 6, 0, -6.4), V(x0 + 6, 1.0, -5.0)), col("#4a3020"));       // long desk
  b.add(boxGeo(V(x0 - 6, 1.0, -6.5), V(x0 + 6, 1.08, -4.9)), col("#7a5434"));
  // pantry shelf with jars
  b.add(boxGeo(V(x0 - 8, 3.0, -8.6), V(x0 - 1.5, 3.12, -7.8)), col("#7a5434"));
  for (let i = 0; i < 5; i++) b.add(new THREE.CylinderGeometry(0.28, 0.28, 0.6, 12).translate(0, 0.3, 0), col(["#6b3a1c", "#b8403a", "#c8a030", "#6b3a1c", "#8a6a48"][i]), new THREE.Matrix4().makeTranslation(x0 - 7.4 + i * 1.2, 3.12, -8.2));
  b.build(g);
  return g;
};

// ---------------- summer wall ----------------
export const buildWall = (R: THREE.Group) => {
  const g = new THREE.Group(); R.add(g);
  const b = new Batch(), x0 = OX.wall;
  const gr = new THREE.PlaneGeometry(300, 300); gr.rotateX(-Math.PI / 2); gr.translate(x0, -0.03, -50); scaleUV(gr, 70, 70);
  b.add(gr, tex("wallGround", () => cobble(), { color: "#9a9684" }));
  b.add(boxGeo(V(x0 - 14, 0, -7), V(x0 + 14, 10, -6), 4), tex("brickW", () => brick(), { color: "#d8c0a0" }));
  b.add(boxGeo(V(x0 - 3.5, 0, -6.0), V(x0 + 9, 8, -5.94)), col("#8c6a4c"));       // the old brown paint, faded
  b.add(boxGeo(V(x0 - 3.5, 0, -5.96), V(x0 + 9, 8.0, -5.9)), tex("tankMatW", () => tankTex(), { color: "#bba58c" }));
  for (let i = 0; i < 26; i++) b.add(new THREE.SphereGeometry(0.7 + (i % 4) * 0.2, 8, 6), col(["#4a8a3a", "#5a9a44", "#3e7a30"][i % 3]), new THREE.Matrix4().makeTranslation(x0 - 10 + (i % 7) * 1.0 + (i % 3) * 0.3, 0.6 + ((i * 5) % 9) * 0.9, -5.6));
  b.add(new THREE.CylinderGeometry(15, 15, 0.3, 36).translate(0, 0.15, 0), col("#8a8678"), new THREE.Matrix4().makeTranslation(x0 + 14, 0, -26)); // empty tank site
  b.add(new THREE.CylinderGeometry(15.4, 15.4, 1.2, 36, 1, true).translate(0, 0.6, 0), col("#a09a88"), new THREE.Matrix4().makeTranslation(x0 + 14, 0, -26));
  cyl(b, col("#4a3328"), x0 - 8, 0, 3.4, -1, 0.1, 8); b.add(boxGeo(V(x0 - 8.8, 3.4, -1.1), V(x0 - 7.2, 3.9, -0.9)), col("#2a2a30")); // a lamppost
  b.build(g);
  return g;
};
void [col, tex, cyl];
