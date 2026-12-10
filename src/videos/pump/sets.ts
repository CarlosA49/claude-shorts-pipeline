// The sets of "He Got the Handle Removed From One Pump", each a group far from the others in one three.js scene:
//   street (Broad Street, terraced houses, the pump, the brewery yard next door), study (desk, lamp, street map, wall chart, kitchen table),
//   board (vestry boardroom: long table, window, map on the wall). The well cross-section is a painted card (cast.ts).
import * as THREE from "three";
import { Batch, boxGeo, V, lam, quad, Kit, prop } from "./build";
import { cobbleHD, planksHD } from "./paint";
import { NOINK } from "./ink";
import { dirtTex, woodTex, glowTex, shaftTex, officeWallTex, rugTex, windowTex, signBoard } from "./rbpaint";
import { facadeTex, shutterTex, breweryTex, pumpPlateTex, mapTex, chartTex, FAC } from "./pumppaint";
import { O1, O3, PUMP, HOUSE_K, houseZ, winZ, XL, inYardZ, YARD, GATE_Z, MAP_Y, STUDY_DESK, TABLE8 } from "./story";

const tex = (key: string, make: () => THREE.Texture, extra: THREE.MeshLambertMaterialParameters = {}) => lam(key, () => ({ map: make(), ...extra }));
const col = (c: string) => lam("c" + c, () => ({ color: c }));
const glow = (g: THREE.Group, key: string, c: string, x: number, y: number, z: number, w: number, h: number, face: "cam" | "up" | "x" | "z" = "z", op = 1) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: glowTex(key, c), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: op, fog: false, side: THREE.DoubleSide, toneMapped: true }));
  m.position.set(x, y, z); m.layers.set(NOINK); m.renderOrder = 2;
  if (face === "up") m.rotation.x = -Math.PI / 2; else if (face === "x") m.rotation.y = Math.PI / 2;
  g.add(m);
  return m;
};
const shaft = (g: THREE.Group, key: string, c: string, x: number, y: number, z: number, w: number, h: number, rotY: number, rotZ: number, op = 0.8) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: shaftTex(key, c), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: op, fog: false, side: THREE.DoubleSide }));
  m.position.set(x, y, z); m.rotation.set(0, rotY, rotZ); m.layers.set(NOINK); m.renderOrder = 2;
  g.add(m);
};
const board = (g: THREE.Group, t: THREE.Texture, x: number, y: number, z: number, w: number, h: number, yaw = 0, back = "#5a3a26") => {
  const gr = new THREE.Group();
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, color: 0xe8e8e8 }));
  face.position.z = 0.032; face.layers.set(NOINK);
  const bk = new THREE.Mesh(new THREE.BoxGeometry(w + 0.06, h + 0.06, 0.06), new THREE.MeshBasicMaterial({ color: back }));
  gr.add(face, bk); gr.position.set(x, y, z); gr.rotation.y = yaw;
  g.add(gr);
  return gr;
};
const cyl = (b: Batch, mat: THREE.Material, x: number, y0: number, y1: number, z: number, r0: number, r1 = r0, seg = 14) =>
  b.add(new THREE.CylinderGeometry(r1, r0, y1 - y0, seg).translate(0, (y1 - y0) / 2, 0), mat, new THREE.Matrix4().makeTranslation(x, y0, z));
const flatQ = (x0: number, x1: number, z0: number, z1: number, y: number, u: number, v: number) => quad(V(x0, y, z1), V(x1, y, z1), V(x1, y, z0), V(x0, y, z0), u, v);
const barrel = (b: Batch, x: number, y: number, z: number, s = 1) => {
  const wood = col("#9a6a3a"), band = col("#3a3a42");
  cyl(b, wood, x, y, y + 0.9 * s, z, 0.36 * s, 0.32 * s); b.add(new THREE.CylinderGeometry(0.4 * s, 0.4 * s, 0.5 * s, 14).translate(0, 0.45 * s, 0), wood, new THREE.Matrix4().makeTranslation(x, y, z));
  for (const k of [0.15, 0.45, 0.75]) cyl(b, band, x, y + k * s, y + (k + 0.05) * s, z, 0.415 * s - Math.abs(k - 0.45) * 0.1 * s);
};

// ---------------- street ----------------
export const buildStreet = (R: THREE.Group, kit: Kit) => {
  const g = new THREE.Group(); R.add(g);
  const b = new Batch(), bn = new Batch();
  const woodM = tex("stWood", () => woodTex("st", "#a8794a")), darkWood = tex("stWoodD", () => woodTex("stD", "#6a4630"));
  const gg = new THREE.PlaneGeometry(900, 900); gg.rotateX(-Math.PI / 2); gg.translate(0, -0.03, -100);
  const gu = gg.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < gu.count; i++) gu.setXY(i, gu.getX(i) * 150, gu.getY(i) * 150);
  b.add(gg, tex("stGround", () => dirtTex("st", "#9a9486", "#7a766a", "#b4ae9c")));
  b.add(flatQ(-XL, XL, -110, 14, 0.0, 7.6 / 4, 124 / 4), tex("cobbleST", () => cobbleHD()));
  for (const sx of [-1, 1]) b.add(boxGeo(V(sx * XL - 0.12, 0, -110), V(sx * XL + 0.12, 0.14, 14), 1), col("#b5ad9c"));
  // terraced houses: boxes with a painted facade (windows at known slots so the shutter cards line up)
  const roofM = col("#4a4650"), sideM = col("#8a6a5a");
  const house = (side: -1 | 1, k: number) => {
    const zc = houseZ(k), x0 = side * XL, x1 = side * (XL + 6), fm = tex("fac" + ((k + (side > 0 ? 1 : 0)) % 3), () => facadeTex(k + (side > 0 ? 1 : 0)));
    const z0 = zc - 2, z1 = zc + 2, H = FAC.h;
    if (side < 0) b.add(quad(V(x0, 0, z1), V(x0, 0, z0), V(x0, H, z0), V(x0, H, z1)), fm);
    else b.add(quad(V(x0, 0, z0), V(x0, 0, z1), V(x0, H, z1), V(x0, H, z0)), fm);
    b.add(boxGeo(V(Math.min(x0, x1) + (side < 0 ? 0 : 0.01), 0, z0), V(Math.max(x0, x1), H, z1), 2), sideM); // body behind the facade quad
    b.add(boxGeo(V(Math.min(x0, x1) - (side < 0 ? 0.1 : 0), H, z0 - 0.05), V(Math.max(x0, x1) + (side < 0 ? 0 : 0.1), H + 0.4, z1 + 0.05), 1), roofM);
    for (let c = 0; c < 2; c++) b.add(boxGeo(V(Math.min(x0, x1) + 1.0 + c * 2.3, H + 0.4, zc - 0.4), V(Math.min(x0, x1) + 1.5 + c * 2.3, H + 1.6, zc + 0.4), 1), col("#7a4a3a"));
  };
  for (let k = 0; k < HOUSE_K; k++) {
    house(-1, k);
    const zc = houseZ(k);
    const inYard = inYardZ(zc);
    if (!inYard) house(1, k);
  }
  // back streets for the skyline
  for (const sx of [-1, 1]) for (let z = 12; z > -100; z -= 7) b.add(boxGeo(V(sx * 14 - 3, 0, z - 3), V(sx * 14 + 3, 10 + ((z * 7) % 4), z + 3), 2), tex("fac" + (Math.abs(z) % 3), () => facadeTex(Math.abs(z) % 3)));
  // doorstep buckets (grey) next to each ground-floor door, left row
  for (let k = 1; k < 10; k++) for (const sd of [-1, 1] as const) {
    const zd = winZ(sd, k, -1), x = sd * (XL - 0.35);
    cyl(b, col("#8a8f98"), x, 0.0, 0.3, zd + sd * 0.7, 0.14, 0.18); cyl(b, col("#3a3a44"), x, 0.29, 0.31, zd + sd * 0.7, 0.14);
  }
  // lamp post (lantern), left of the pump line
  cyl(b, col("#2a2c34"), -0.9, 0, 2.6, -11.4, 0.04, 0.06);
  b.add(boxGeo(V(-1.02, 2.6, -11.52), V(-0.78, 3.0, -11.28), 1), col("#2a2c34"));
  // ---- the pump ----
  const [px, , pz] = PUMP, iron = col("#3a4a44"), iron2 = col("#2e3a36");
  b.add(boxGeo(V(px - 0.28, 0, pz - 0.28), V(px + 0.28, 0.5, pz + 0.28), 1), tex("pumpBase", () => pumpPlateTex()));
  cyl(b, iron, px, 0.5, 1.45, pz, 0.13, 0.1, 16);
  cyl(b, iron2, px, 1.45, 1.6, pz, 0.16, 0.16, 16);
  b.add(boxGeo(V(px - 0.1, 1.15, pz - 0.18), V(px + 0.1, 1.45, pz + 0.18), 1), iron2); // head block
  b.add(new THREE.CylinderGeometry(0.045, 0.06, 0.45, 10).rotateZ(Math.PI / 2).translate(0.28, 0, 0), iron, new THREE.Matrix4().makeTranslation(px, 1.0, pz + 0)); // spout (toward +x)
  cyl(b, col("#8a8f98"), px + 0.5, 0, 0.4, pz, 0.2, 0.2); // trough
  // stand for the buckets
  b.build(g); bn.build(g, false);
  // the removable handle (long iron lever on the pivot), toggled / lifted by world.ts
  const handle = new THREE.Group();
  const lever = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.25, 0.07), new THREE.MeshLambertMaterial({ color: "#23272c" }));
  lever.position.set(0, 0.55, 0); lever.rotation.z = -0.5; lever.position.x = -0.25; lever.castShadow = true;
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), new THREE.MeshLambertMaterial({ color: "#23272c" })); knob.position.set(-0.58, 1.1, 0);
  handle.add(lever, knob); handle.position.set(px, 1.4, pz); g.add(handle);
  // shutters: one mesh per window (hidden unless closed), see world.ts
  const shutters: { mesh: THREE.Mesh; side: -1 | 1; k: number; s: number; idx: number }[] = [];
  let idx = 0;
  for (let k = 0; k < 10; k++) for (const sd of [-1, 1] as const) {
    const zc = houseZ(k);
    if (sd > 0 && inYardZ(zc)) continue;
    FAC.floorY.forEach((y0, fl) => {
      for (const s of [-1, 1]) {
        if (fl === 0 && s === -1) continue;
        const m = new THREE.Mesh(new THREE.PlaneGeometry(FAC.winW, FAC.winH), new THREE.MeshBasicMaterial({ map: shutterTex((idx + fl) % 4 === 3), color: 0xd0d0d0, side: THREE.DoubleSide }));
        m.position.set(sd * (XL - 0.02), y0 + FAC.winH / 2, winZ(sd, k, s)); m.rotation.y = sd < 0 ? Math.PI / 2 : -Math.PI / 2;
        m.layers.set(NOINK); m.visible = false; g.add(m);
        shutters.push({ mesh: m, side: sd, k, s, idx: idx++ });
      }
    });
  }
  // ---- the brewery yard next door (x > XL, z YARD.z0 .. YARD.z1) ----
  const yb = new Batch();
  const [yx0, yx1, yz0, yz1] = [XL, YARD.x1, YARD.z0, YARD.z1];
  yb.add(flatQ(yx0, yx1, yz0, yz1, 0.01, 12 / 3, 16 / 3), tex("yardFloor", () => dirtTex("yard", "#b89a68", "#8a6a44", "#d8b888")));
  // fence along the street with the gate gap
  const post = (z: number) => yb.add(boxGeo(V(yx0 - 0.06, 0, z - 0.06), V(yx0 + 0.06, 1.1, z + 0.06), 1), darkWood);
  for (let z = yz0; z <= yz1 + 0.01; z += 1.2) { if (z > GATE_Z[0] && z < GATE_Z[1]) continue; post(z); }
  for (const [za, zb] of [[yz0, GATE_Z[0]], [GATE_Z[1], yz1]] as const) for (const y of [0.45, 0.9]) yb.add(boxGeo(V(yx0 - 0.03, y, za), V(yx0 + 0.03, y + 0.1, zb), 1), woodM);
  // gate posts and arch
  for (const z of GATE_Z) yb.add(boxGeo(V(yx0 - 0.15, 0, z - 0.15), V(yx0 + 0.15, 2.7, z + 0.15), 1), darkWood);
  yb.add(boxGeo(V(yx0 - 0.18, 2.6, GATE_Z[0] - 0.18), V(yx0 + 0.18, 2.82, GATE_Z[1] + 0.18), 1), darkWood);
  // the brewery building at the back and a side wall
  const bm = tex("fac1", () => facadeTex(1));
  yb.add(quad(V(yx1, 0, yz0), V(yx1, 0, yz1), V(yx1, 11, yz1), V(yx1, 11, yz0), 4, 1.45), bm);
  yb.add(boxGeo(V(yx1 - 0.01, 0, yz0 - 0.1), V(yx1 + 8, 11, yz1 + 0.1), 2), col("#8a6a5a"));
  yb.add(boxGeo(V(yx0, 0, yz0 - 0.2), V(yx1, 7.4, yz0), 2), col("#9a7a62")); // side wall far
  yb.add(boxGeo(V(yx0 + 6, 0, yz1), V(yx1, 7.6, yz1 + 0.2), 2), col("#9a7a62"));
  // chimney
  cyl(yb, col("#9a5a3a"), yx1 + 2, 11, 18, yz0 + 4, 0.6, 0.5);
  // barrels, stacks, crates
  for (const [x, z, s] of [[yx1 - 1, -14, 1], [yx1 - 1, -15, 1], [yx1 - 1, -16, 1], [yx1 - 1, -17.5, 1], [yx1 - 1, -26, 1], [yx1 - 1, -25, 1], [9, -27.2, 1], [10, -27.2, 1], [11, -27.2, 1.1], [6, -12.8, 1], [6.9, -12.8, 1], [14, -22, 1.1]] as const) barrel(yb, x, 0.01, z, s);
  for (const [x, z] of [[9.5, -27.2], [10.5, -27.2]] as const) barrel(yb, x, 0.9, z, 1);
  for (const [x, z, s] of [[13.2, -19.3, 0.6], [13.2, -20.1, 0.6]] as const) yb.add(boxGeo(V(x - s / 2, 0, z - s / 2), V(x + s / 2, s, z + s / 2), 0.5), woodM);
  yb.build(g);
  // the sign above the gate: BREWERY, facing the street
  board(g, breweryTex(), yx0 - 0.02, 2.4, (GATE_Z[0] + GATE_Z[1]) / 2, 2.2, 0.55, -Math.PI / 2, "#6a3a1a");
  // a rolling barrel for shot 21 (animated by world.ts) and beer tap table for shot 23
  const rb = new THREE.Group();
  const rbm = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.9, 16).rotateX(Math.PI / 2), new THREE.MeshLambertMaterial({ color: "#9a6a3a" })); rbm.castShadow = true;
  const rbb = new THREE.Mesh(new THREE.CylinderGeometry(0.415, 0.415, 0.1, 16).rotateX(Math.PI / 2), new THREE.MeshLambertMaterial({ color: "#3a3a42" })); rbb.position.z = 0.25; const rbb2 = rbb.clone(); rbb2.position.z = -0.25;
  rb.add(rbm, rbb, rbb2); g.add(rb);
  // lantern glow at the lamp
  glow(g, "lamp", "rgba(255,200,110,1)", -0.9, 2.8, -11.4, 1.4, 1.4, "cam", 0.8);
  // trees / hedges near the end of the street for depth
  prop(b, kit, "tree_oak", -6, 0, -90, 9, 1);
  g.userData.handle = handle; g.userData.shutters = shutters; g.userData.rollBarrel = rb;
  void bn;
  return g;
};

// ---------------- study ----------------
export const buildStudy = (R: THREE.Group, kit: Kit) => {
  const g = new THREE.Group(); R.add(g);
  const b = new Batch(), inner = new Batch();
  const wall = tex("stdWall", () => officeWallTex()), floorM = tex("stdFloor", () => planksHD());
  const woodM = tex("stdWood", () => woodTex("std", "#7a4a30")), trim = col("#d8c8a0"), ceilM = col("#efe6cc");
  const X0 = O1 - 3.0, X1 = O1 + 3.5, Z0 = -3.8, Z1 = 3.6, H = 3.6;
  inner.add(quad(V(X0, 0, Z0), V(X1, 0, Z0), V(X1, H, Z0), V(X0, H, Z0), 3.2, 0.95), wall);
  inner.add(quad(V(X0, 0, Z1), V(X0, 0, Z0), V(X0, H, Z0), V(X0, H, Z1), 4, 0.95), wall);
  inner.add(quad(V(X1, 0, Z0), V(X1, 0, Z1), V(X1, H, Z1), V(X1, H, Z0), 4, 0.95), wall);
  inner.add(quad(V(X1, 0, Z1), V(X0, 0, Z1), V(X0, H, Z1), V(X1, H, Z1), 3.5, 0.95), wall);
  inner.add(quad(V(X0, 0, Z1), V(X1, 0, Z1), V(X1, 0, Z0), V(X0, 0, Z0), 7 / 2.5, 8 / 2), floorM);
  inner.add(quad(V(X0, H, Z0), V(X1, H, Z0), V(X1, H, Z1), V(X0, H, Z1)), ceilM);
  inner.build(g, false);
  b.add(flatQ(O1 - 2.2, O1 + 2.2, -3.4, 1.0, 0.012, 2, 2), tex("stdRug", () => rugTex()));
  const [dx, , dz] = STUDY_DESK;
  b.add(boxGeo(V(dx - 1.15, 0.72, dz - 1.0), V(dx + 1.15, 0.8, dz + 1.0), 1), woodM);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.add(boxGeo(V(dx + sx * 1.08 - 0.06, 0, dz + sz * 0.92 - 0.06), V(dx + sx * 1.08 + 0.06, 0.72, dz + sz * 0.92 + 0.06), 1), woodM);
  // kitchen table (shot 8)
  const [tx, , tz] = TABLE8;
  b.add(boxGeo(V(tx - 0.6, 0.74, tz - 0.45), V(tx + 0.6, 0.8, tz + 0.45), 1), tex("kt", () => woodTex("kt", "#a8794a")));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.add(boxGeo(V(tx + sx * 0.55 - 0.03, 0, tz + sz * 0.4 - 0.03), V(tx + sx * 0.55 + 0.03, 0.74, tz + sz * 0.4 + 0.03), 1), woodM);
  // bookshelf-ish cabinet and window frame
  b.add(boxGeo(V(X1 - 0.5, 0, -3.3), V(X1 - 0.05, 2.4, 0.0), 1), col("#4a2c1e"));
  b.add(boxGeo(V(X0, 0.7, -2.6), V(X0 + 0.14, 3.0, -2.5), 1), trim);
  b.build(g);
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 2.3), new THREE.MeshBasicMaterial({ map: windowTex(), color: new THREE.Color(1.0, 1.0, 1.05) })); win.position.set(X0 + 0.15, 1.85, -1.0); win.rotation.y = Math.PI / 2; win.layers.set(NOINK); g.add(win);
  // the street map flat on the desk (bars are separate cards), and the wall chart
  const mp = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.8), new THREE.MeshBasicMaterial({ map: mapTex(false), color: 0xe4e4e4 })); mp.rotation.x = -Math.PI / 2; mp.position.set(dx, MAP_Y, dz); mp.layers.set(NOINK); g.add(mp);
  board(g, chartTex(), O1 + 0.9, 2.15, Z0 + 0.1, 1.3, 0.95, 0);
  // lamp (brass stem, glass shade, halo)
  const lampM = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.8, 0.9) });
  const lb = new Batch();
  lb.add(new THREE.CylinderGeometry(0.1, 0.12, 0.04, 16), col("#c9a24e"), new THREE.Matrix4().makeTranslation(dx + 1.0, 0.83, dz - 0.7));
  lb.add(new THREE.CylinderGeometry(0.018, 0.018, 0.42, 8), col("#c9a24e"), new THREE.Matrix4().makeTranslation(dx + 1.0, 1.04, dz - 0.7));
  lb.build(g);
  const shade = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), lampM); shade.position.set(dx + 1.0, 1.22, dz - 0.7); g.add(shade);
  glow(g, "lamp", "rgba(255,190,90,1)", dx + 1.0, 1.28, dz - 0.66, 1.5, 1.5, "cam", 0.85);
  glow(g, "lamppool", "rgba(255,170,80,0.8)", dx + 0.6, 0.84, dz - 0.5, 2.2, 1.8, "up", 0.5);
  for (let i = 0; i < 3; i++) shaft(g, "win", "rgba(210,230,255,1)", X0 + 1.2 + i * 0.5, 1.7, -1.0 + i * 0.45, 0.8, 3.4, Math.PI / 2, 0.6 + i * 0.03, 0.4);
  return g;
};

// ---------------- boardroom ----------------
export const buildBoard = (R: THREE.Group, kit: Kit) => {
  const g = new THREE.Group(); R.add(g);
  const b = new Batch(), inner = new Batch();
  const wall = tex("bdWall", () => officeWallTex()), floorM = tex("bdFloor", () => planksHD());
  const woodM = tex("bdWood", () => woodTex("bd", "#6a3e26")), trim = col("#d8c8a0");
  const X0 = O3 - 3.2, X1 = O3 + 3.2, Z0 = -4.3, Z1 = 4.5, H = 3.8;
  inner.add(quad(V(X0, 0, Z0), V(X1, 0, Z0), V(X1, H, Z0), V(X0, H, Z0), 3.2, 0.95), wall);
  inner.add(quad(V(X0, 0, Z1), V(X0, 0, Z0), V(X0, H, Z0), V(X0, H, Z1), 4, 0.95), wall);
  inner.add(quad(V(X1, 0, Z0), V(X1, 0, Z1), V(X1, H, Z1), V(X1, H, Z0), 4, 0.95), wall);
  inner.add(quad(V(X1, 0, Z1), V(X0, 0, Z1), V(X0, H, Z1), V(X1, H, Z1), 3.2, 0.95), wall);
  inner.add(quad(V(X0, 0, Z1), V(X1, 0, Z1), V(X1, 0, Z0), V(X0, 0, Z0), 6.4 / 2.5, 8.8 / 2), floorM);
  inner.add(quad(V(X0, H, Z0), V(X1, H, Z0), V(X1, H, Z1), V(X0, H, Z1)), col("#e8dcc0"));
  inner.build(g, false);
  // long table across the room, three chairs behind it
  b.add(boxGeo(V(O3 - 2.0, 0.72, -2.2), V(O3 + 2.0, 0.8, -1.2), 1), woodM);
  b.add(boxGeo(V(O3 - 2.0, 0.1, -2.15), V(O3 + 2.0, 0.72, -2.1), 1), woodM);
  for (const sx of [-1, 1]) b.add(boxGeo(V(O3 + sx * 1.9 - 0.08, 0, -2.1), V(O3 + sx * 1.9 + 0.08, 0.72, -1.3), 1), woodM);
  for (const x of [-0.75, 0, 0.75]) { b.add(boxGeo(V(O3 + x - 0.25, 0.42, -3.1), V(O3 + x + 0.25, 0.48, -2.6), 1), woodM); b.add(boxGeo(V(O3 + x - 0.25, 0.48, -3.15), V(O3 + x + 0.25, 1.15, -3.08), 1), woodM); }
  b.add(boxGeo(V(O3 - 1.5, 1.6, Z0), V(O3 + 1.5, 2.9, Z0 + 0.06), 1), woodM); // map frame on the back wall (the painted map sits on it)
  b.add(boxGeo(V(X0 + 0.0, 0.7, -2.6), V(X0 + 0.14, 3.2, -2.5), 1), trim);
  b.build(g);
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 2.5), new THREE.MeshBasicMaterial({ map: windowTex(), color: new THREE.Color(0.95, 0.98, 1.05) })); win.position.set(X0 + 0.15, 1.95, -1.4); win.rotation.y = Math.PI / 2; win.layers.set(NOINK); g.add(win);
  const mp = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.8), new THREE.MeshBasicMaterial({ map: mapTex(true), color: 0xe4e4e4 })); mp.position.set(O3, 2.25, Z0 + 0.09); mp.scale.set(0.82, 0.82, 1); mp.layers.set(NOINK); g.add(mp);
  g.userData.wallMap = mp;
  for (let i = 0; i < 3; i++) shaft(g, "win", "rgba(210,226,255,1)", X0 + 1.4 + i * 0.5, 1.7, -1.4 + i * 0.5, 0.8, 3.6, Math.PI / 2, 0.6 + i * 0.03, 0.35);
  glow(g, "bdlamp", "rgba(255,200,120,1)", O3, 3.3, -1.7, 2.2, 1.2, "cam", 0.35);
  void [prop, kit, signBoard, cyl];
  return g;
};
