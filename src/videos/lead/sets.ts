// The five sets of "He Found Lead in Everything", each a group far from the others in one three.js scene:
//   lab (grey-green old lab: bench, window, shelves), clean (white-blue clean room: steel bench, door, window, globe, mop bucket),
//   cool (research ship deck on a sea + an ice field with a drill rig), street (warm street with houses, pumps and a car),
//   office (brown wood office: desk, chair, window, lamp).
// Small things the camera meets in macro (vial, readout, dial, chart, signs) are cards drawn in cast.ts / leadcards.ts.
import * as THREE from "three";
import { Batch, boxGeo, V, lam, quad, house, Kit, prop } from "./build";
import { planksHD, cobbleHD, stoneHD } from "./paint";
import { NOINK } from "./ink";
import { woodTex, glowTex, shaftTex, officeWallTex, rugTex, windowTex } from "./rbpaint";
import { labWallTex, cleanWallTex, cleanFloorTex, skylineTex, globeTex, snowTex, seaTex, asphaltTex, steelTex } from "./leadpaint";
import { XL, XC, XO, XI, XS, XF, PUMP, CAR, DESK } from "./story";

const rngf = (seed: number) => { let s = (seed * 9301 + 49297) % 233280 || 1; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; };
const flatQ = (x0: number, x1: number, z0: number, z1: number, y: number, u: number, v: number) => quad(V(x0, y, z1), V(x1, y, z1), V(x1, y, z0), V(x0, y, z0), u, v);
const tex = (key: string, make: () => THREE.Texture, extra: THREE.MeshLambertMaterialParameters = {}) => lam(key, () => ({ map: make(), ...extra }));
const col = (c: string) => lam("c" + c, () => ({ color: c }));
const glow = (g: THREE.Group, key: string, c: string, x: number, y: number, z: number, w: number, h: number, face: "cam" | "up" = "cam", op = 1) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: glowTex(key, c), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: op, fog: false, side: THREE.DoubleSide }));
  m.position.set(x, y, z); m.layers.set(NOINK); m.renderOrder = 2;
  if (face === "up") m.rotation.x = -Math.PI / 2;
  g.add(m);
};
const shaft = (g: THREE.Group, key: string, c: string, x: number, y: number, z: number, w: number, h: number, rotY: number, rotZ: number, op = 0.8) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: shaftTex(key, c), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: op, fog: false, side: THREE.DoubleSide }));
  m.position.set(x, y, z); m.rotation.set(0, rotY, rotZ); m.layers.set(NOINK); m.renderOrder = 2;
  g.add(m);
};
const cyl = (b: Batch, mat: THREE.Material, x: number, y0: number, y1: number, z: number, r0: number, r1 = r0, seg = 14) =>
  b.add(new THREE.CylinderGeometry(r1, r0, y1 - y0, seg).translate(0, (y1 - y0) / 2, 0), mat, new THREE.Matrix4().makeTranslation(x, y0, z));
const sph = (b: Batch, mat: THREE.Material, x: number, y: number, z: number, r: number, sx = 1, sy = 1, sz = 1) =>
  b.add(new THREE.SphereGeometry(1, 16, 12), mat, new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion(), V(r * sx, r * sy, r * sz)));
/** unlit picture plane (window glass, painted board), facing +z */
const picture = (g: THREE.Group, t: THREE.Texture, x: number, y: number, z: number, w: number, h: number, rotY = 0) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, color: new THREE.Color(1.05, 1.05, 1.05) }));
  m.position.set(x, y, z); m.rotation.y = rotY; m.layers.set(NOINK); g.add(m);
  return m;
};
/** inward-facing room shell: back wall (z0), left, right, floor, ceiling */
const room = (R: THREE.Group, X: number, wall: THREE.Material, floor: THREE.Material, ceil: THREE.Material, w = 4.5, z0 = -5, z1 = 3.5, H = 3.6) => {
  const inner = new Batch();
  const X0 = X - w, X1 = X + w;
  inner.add(quad(V(X0, 0, z0), V(X1, 0, z0), V(X1, H, z0), V(X0, H, z0), w, 1.8), wall);
  inner.add(quad(V(X0, 0, z1), V(X0, 0, z0), V(X0, H, z0), V(X0, H, z1), (z1 - z0) / 2, 1.8), wall);
  inner.add(quad(V(X1, 0, z0), V(X1, 0, z1), V(X1, H, z1), V(X1, H, z0), (z1 - z0) / 2, 1.8), wall);
  inner.add(quad(V(X1, 0, z1), V(X0, 0, z1), V(X0, H, z1), V(X1, H, z1), w, 1.8), wall);
  inner.add(quad(V(X0, 0, z1), V(X1, 0, z1), V(X1, 0, z0), V(X0, 0, z0), w, (z1 - z0) / 2), floor);
  inner.add(quad(V(X0, H, z0), V(X1, H, z0), V(X1, H, z1), V(X0, H, z1)), ceil);
  inner.build(R, false);
};

// ---------------- lab ----------------
export const buildLab = (R: THREE.Group) => {
  const g = new THREE.Group(); R.add(g);
  const b = new Batch();
  const wood = tex("labWood", () => woodTex("lab", "#8a6a48")), dark = tex("labWoodD", () => woodTex("labD", "#4e3a2a"));
  room(g, XL, tex("labWall", () => labWallTex()), lam("labFloor", () => ({ map: planksHD(), color: "#9a9a88" })), col("#c8cdb8"));
  // long bench along the back wall, shelf above on the right
  b.add(boxGeo(V(XL - 4.2, 0, -5), V(XL + 4.2, 0.9, -4.2), 1), wood);
  b.add(boxGeo(V(XL - 4.25, 0.9, -5), V(XL + 4.25, 0.97, -4.15), 1), dark);
  b.add(boxGeo(V(XL + 3.0, 0.4, -4.0), V(XL + 4.4, 0.45, -3.2), 1), dark);
  // window frame on the back wall (left) with an unlit bright glass
  const frame = col("#d8d4c0");
  b.add(boxGeo(V(XL - 4.3, 1.28, -5), V(XL - 2.5, 1.38, -4.9), 1), frame); b.add(boxGeo(V(XL - 4.3, 2.62, -5), V(XL - 2.5, 2.72, -4.9), 1), frame);
  b.add(boxGeo(V(XL - 4.3, 1.28, -5), V(XL - 4.2, 2.72, -4.9), 1), frame); b.add(boxGeo(V(XL - 2.6, 1.28, -5), V(XL - 2.5, 2.72, -4.9), 1), frame);
  // glassware: beaker, mug, flask (cylinders), three bottles on the shelf
  const glass = col("#bcd8d0"), mug = col("#c8b890"), grey = col("#8c8e92");
  cyl(b, glass, XL + 2.0, 0.97, 1.27, -4.5, 0.17); cyl(b, glass, XL + 2.9, 0.97, 1.2, -4.4, 0.12);
  cyl(b, mug, XL + 1.35, 0.97, 1.2, -4.45, 0.1);
  for (let i = 0; i < 5; i++) cyl(b, col(["#7aa07a", "#a07a5a", "#8a9ab0", "#b0a070", "#7a8a68"][i]), XL - 1.9 + i * 0.28, 0.97, 1.25, -4.6, 0.08);
  // grey lead blobs (fewer later in the story: these are always on)
  for (const [x, y, z, r] of [[2.08, 1.32, -4.46, 0.06], [1.31, 1.22, -4.45, 0.05], [0.4, 0.99, -4.4, 0.07], [3.2, 0.99, -4.4, 0.06]] as const) sph(b, grey, XL + x, y, z, r, 1, 0.7, 1);
  // stool + crate
  b.add(boxGeo(V(XL - 3.6, 0, -2.2), V(XL - 3.0, 0.55, -1.6), 0.5), wood);
  b.add(boxGeo(V(XL + 3.2, 0, -2.6), V(XL + 4.0, 0.7, -1.8), 0.5), dark);
  b.build(g, false);
  picture(g, windowTex(), XL - 3.4, 2.0, -4.97, 1.7, 1.3);
  for (let i = 0; i < 3; i++) shaft(g, "labwin", "rgba(235,240,215,1)", XL - 3.1 + i * 0.5, 1.8, -4.2 + i * 0.4, 0.9, 3.4, 0.6 + 0.1 * i, 0.5 + 0.05 * i, 0.4);
  glow(g, "labdust", "rgba(240,240,210,0.6)", XL - 2.4, 2.0, -3.6, 4.0, 3.0, "cam", 0.28);
  return g;
};

// ---------------- clean room ----------------
export const buildClean = (R: THREE.Group) => {
  const g = new THREE.Group(); R.add(g);
  const b = new Batch();
  const steel = tex("cleanSteel", () => steelTex()), seal = col("#7aa0d0"), white = col("#f2f6fa");
  room(g, XC, tex("cleanWall", () => cleanWallTex()), tex("cleanFloor", () => cleanFloorTex()), col("#f4f8fc"));
  // gleaming steel bench along the back wall
  b.add(boxGeo(V(XC - 4.2, 0, -5), V(XC + 4.2, 0.9, -4.2), 1), steel);
  b.add(boxGeo(V(XC - 4.25, 0.9, -5), V(XC + 4.25, 0.96, -4.15), 1), white);
  // sealed door on the back wall (right): frame, panel, seal strip, handle
  b.add(boxGeo(V(XC + 2.3, 0, -5), V(XC + 3.9, 2.5, -4.93), 1), seal);
  b.add(boxGeo(V(XC + 2.42, 0, -4.93), V(XC + 3.78, 2.4, -4.9), 1), white);
  b.add(boxGeo(V(XC + 2.5, 1.0, -4.9), V(XC + 2.6, 1.3, -4.84), 1), steel);
  // window frame (back wall), glass is an unlit picture
  b.add(boxGeo(V(XC - 2.75, 0.9, -5), V(XC + 0.95, 1.0, -4.85), 1), white);
  // mop + bucket in the corner
  cyl(b, col("#4a7ac8"), XC - 3.6, 0, 0.42, -3.6, 0.28, 0.22);
  b.add(boxGeo(V(XC - 3.63, 0.3, -3.63), V(XC - 3.57, 1.6, -3.57), 0.5), col("#c8a878"));
  b.add(boxGeo(V(XC - 3.85, 0.0, -3.7), V(XC - 3.4, 0.2, -3.2), 0.5), white);
  b.build(g, false);
  // pedestal for ROCK (shot 27 only) and the globe on a stand (shot 11 only): own groups, toggled in world.ts
  const pedG = new THREE.Group(), globeG = new THREE.Group(); g.add(pedG, globeG);
  const pb = new Batch();
  pb.add(boxGeo(V(XC - 0.35, 0, -3.25), V(XC + 0.15, 0.8, -2.75), 1), steel);
  pb.add(boxGeo(V(XC - 0.45, 0.8, -3.35), V(XC + 0.25, 0.86, -2.65), 1), white);
  pb.build(pedG, false);
  const gb = new Batch();
  const [gx, gy, gz] = [XC, 2.05, -3.5];
  cyl(gb, steel, gx, 0, 0.08, gz, 0.35, 0.4); cyl(gb, steel, gx, 0.08, 1.45, gz, 0.04, 0.04, 8);
  gb.add(new THREE.TorusGeometry(0.66, 0.025, 8, 36).rotateY(Math.PI / 2), steel, new THREE.Matrix4().makeTranslation(gx, gy, gz));
  gb.build(globeG, false);
  const globe = new THREE.Mesh(new THREE.SphereGeometry(0.6, 36, 24), new THREE.MeshLambertMaterial({ map: globeTex() }));
  globe.position.set(gx, gy, gz); globe.rotation.z = 0.4; globe.castShadow = false; globeG.add(globe);
  g.userData.globe = globe; g.userData.globeG = globeG; g.userData.pedG = pedG;
  const hazy = picture(g, skylineTex(true), XC - 0.9, 2.0, -4.97, 3.5, 2.6), clear = picture(g, skylineTex(false), XC - 0.9, 2.0, -4.97, 3.5, 2.6);
  g.userData.skyHaze = hazy; g.userData.skyClear = clear; clear.visible = false;
  return g;
};

// ---------------- outdoors: ship + ice ----------------
export const buildCool = (R: THREE.Group, kit: Kit) => {
  const g = new THREE.Group(); R.add(g);
  const b = new Batch();
  // snow ground everywhere, sea patch under the ship
  const gg = new THREE.PlaneGeometry(900, 900); gg.rotateX(-Math.PI / 2); gg.translate(XO, -0.03, -100);
  const gu = gg.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < gu.count; i++) gu.setXY(i, gu.getX(i) * 120, gu.getY(i) * 120);
  b.add(gg, tex("coolSnow", () => snowTex()));
  const sea = new THREE.PlaneGeometry(120, 150); sea.rotateX(-Math.PI / 2); sea.translate(XO - 10, 0.0, -80);
  const su = sea.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < su.count; i++) su.setXY(i, su.getX(i) * 24, su.getY(i) * 30);
  b.add(sea, tex("coolSea", () => seaTex()));
  // ship: hull, deck, cabin, rails, funnel
  const hull = col("#c4cfda"), stripe = col("#c8423a"), deck = tex("coolDeck", () => woodTex("deck", "#a08a68"));
  b.add(boxGeo(V(XO - 4.6, -0.5, -9.5), V(XO + 1.6, 0.85, -3.0), 2), hull);
  b.add(boxGeo(V(XO - 4.62, 0.2, -9.52), V(XO + 1.62, 0.5, -2.98), 2), stripe);
  b.add(boxGeo(V(XO - 4.4, 0.85, -9.3), V(XO + 1.4, 0.92, -3.2), 1), deck);
  b.add(boxGeo(V(XO - 4.4, 0.92, -9.3), V(XO - 2.6, 2.7, -5.6), 1), col("#eef2f6"));
  b.add(boxGeo(V(XO - 4.3, 1.7, -5.65), V(XO - 2.7, 2.3, -5.55), 1), col("#4a6a8a"));
  b.add(boxGeo(V(XO - 3.9, 2.7, -8.6), V(XO - 3.1, 3.5, -7.8), 1), col("#c8423a"));
  for (let i = 0; i <= 8; i++) b.add(boxGeo(V(XO - 2.4 + i * 0.5 - 0.02, 0.92, -3.35), V(XO - 2.4 + i * 0.5 + 0.02, 1.7, -3.31), 1), col("#eef2f6"));
  b.add(boxGeo(V(XO - 2.45, 1.66, -3.36), V(XO + 1.65, 1.72, -3.3), 1), col("#eef2f6"));
  b.add(boxGeo(V(XO + 0.6, 0.92, -6.6), V(XO + 1.2, 1.5, -5.9), 1), col("#d89a2a"));      // crate
  // ice field at XI: drill rig (tower on four legs, motor box), hole, hummocks
  const iron = col("#4a5260"), orange = col("#e8742a");
  for (const [dx, dz] of [[-0.5, -0.4], [0.5, -0.4], [-0.5, 0.4], [0.5, 0.4]] as const) b.add(boxGeo(V(XI + dx - 0.04, 0, -5 + dz - 0.04), V(XI + dx + 0.04, 3.2, -5 + dz + 0.04), 1), iron);
  b.add(boxGeo(V(XI - 0.6, 3.2, -5.5), V(XI + 0.6, 3.6, -4.9), 1), orange);
  b.add(boxGeo(V(XI - 0.5, 0.0, -5.45), V(XI + 0.5, 0.5, -4.95), 1), orange);
  cyl(b, col("#0c1a2a"), XI, 0.0, 0.02, -5.2, 0.28);
  for (const [dx, dz, r] of [[-4, -8, 1.6], [4.5, -9, 2.0], [-2, -14, 2.4], [6, -4, 1.2], [-6, -3, 1.4], [0, -20, 3.0]] as const) sph(b, tex("coolSnow", () => snowTex()), XI + dx, 0, dz, r, 1.4, 0.45, 1.2);
  for (const [x, z, h] of [[-40, -60, 9], [40, -80, 9]] as const) void [kit, x, z, h];
  b.build(g, false);
  return g;
};

// ---------------- street ----------------
const WALLS = 0;
export const buildStreet = (R: THREE.Group, kit: Kit) => {
  void WALLS;
  const g = new THREE.Group(); R.add(g);
  const b = new Batch(), bn = new Batch(), r = rngf(21);
  const woodM = tex("stWood", () => woodTex("st", "#a8794a")), darkWood = tex("stWoodD", () => woodTex("stD", "#6a4630"));
  const gg = new THREE.PlaneGeometry(900, 900); gg.rotateX(-Math.PI / 2); gg.translate(XS, -0.03, -100);
  const gu = gg.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < gu.count; i++) gu.setXY(i, gu.getX(i) * 150, gu.getY(i) * 150);
  b.add(gg, tex("stGround", () => stoneHD("stGr", ["#c8bca0", "#bfb296", "#d0c4a8", "#b6aa8e"], "#8a7c68")));
  const rd = flatQ(XS - 3.8, XS + 3.8, -110, 12, 0.0, 7.6 / 4, 122 / 4);
  b.add(rd, tex("asphalt", () => asphaltTex()));
  for (const sx of [-1, 1]) b.add(boxGeo(V(XS + sx * 3.8 - 0.12, 0, -110), V(XS + sx * 3.8 + 0.12, 0.14, 12), 1), tex("stKerb", () => stoneHD("kerbST", ["#bfb09a", "#b5a68f", "#c8baa4", "#aa9b85"], "#8a7c68")));
  for (const z of [-110, -100, -90, -80, -70, -60, -50, -40, -30, -20, -10, 0, 10]) b.add(boxGeo(V(XS - 0.06, 0.001, z), V(XS + 0.06, 0.012, z + 4), 0.5), col("#f0e8c8"));
  // shophouses along both sides, tall second row behind for the skyline
  const WIDTHS = [4.4, 5.2, 3.8, 4.8, 4.2], HEIGHTS = [6.4, 7.8, 8.6, 7.0, 9.2];
  for (const sx of [-1, 1]) {
    let z = 11;
    while (z > -100) {
      const w = WIDTHS[Math.floor(r() * 5)], h = HEIGHTS[Math.floor(r() * 5)], zc = z - w / 2;
      house(b, XS + sx * 7.05, zc, sx < 0 ? Math.PI / 2 : -Math.PI / 2, w, 6.5, h, Math.floor(r() * 8));
      z -= w + (r() < 0.2 ? 0.8 : 0.05);
    }
    for (let z2 = 8; z2 > -100; z2 -= 6.2 + r() * 2) house(b, XS + sx * (14.3 + r() * 2), z2, sx < 0 ? Math.PI / 2 : -Math.PI / 2, 5.6, 7, 9.5 + r() * 3.5, Math.floor(r() * 8));
  }
  for (const [x, z, h, k] of [[-5, -60, 9, "tree_oak"], [6, -75, 9, "tree_fat"], [-8, -86, 10, "tree_default"], [9, -90, 9, "tree_oak"], [12, 14, 9, "tree_fat"], [-12, 14, 8, "tree_oak"]] as const) prop(b, kit, k, XS + x, 0, z, h, x);
  // petrol pumps in a row (front faces +z): body, window band, canopy light, hose + nozzle on the right side
  const bodyM = col("#d4322a"), bandM = col("#f2f2ec"), blackM = col("#26262c"), nozM = col("#2a2a30");
  const pump = (px: number, pz: number) => {
    b.add(boxGeo(V(px - 0.38, 0, pz - 0.28), V(px + 0.38, 1.5, pz + 0.28), 1), bodyM);
    b.add(boxGeo(V(px - 0.3, 1.5, pz - 0.24), V(px + 0.3, 1.9, pz + 0.24), 1), bandM);
    b.add(boxGeo(V(px - 0.4, 1.9, pz - 0.3), V(px + 0.4, 2.0, pz + 0.3), 1), blackM);
    b.add(boxGeo(V(px - 0.28, 1.0, pz + 0.28), V(px + 0.28, 1.4, pz + 0.3), 1), blackM);
    b.add(boxGeo(V(px + 0.38, 0.9, pz - 0.04), V(px + 0.44, 1.35, pz + 0.04), 1), nozM);
    b.add(boxGeo(V(px + 0.44, 1.1, pz - 0.03), V(px + 0.6, 1.16, pz + 0.03), 1), nozM);
  };
  pump(PUMP[0], PUMP[2]);
  for (const dx of [-2.2, -4.4]) pump(PUMP[0] + dx, PUMP[2]);
  // the car at the pump: long side to the lens
  const [cx, , cz] = CAR;
  const carM = col("#2a6ac8"), glassM = col("#a8c8e0");
  b.add(boxGeo(V(cx - 1.05, 0.32, cz - 0.42), V(cx + 1.05, 0.78, cz + 0.42), 1), carM);
  b.add(boxGeo(V(cx - 0.55, 0.78, cz - 0.38), V(cx + 0.5, 1.22, cz + 0.38), 1), carM);
  b.add(boxGeo(V(cx - 0.5, 0.82, cz + 0.37), V(cx + 0.45, 1.18, cz + 0.4), 1), glassM);
  for (const dx of [-0.65, 0.65]) b.add(new THREE.CylinderGeometry(0.28, 0.28, 0.9, 14).rotateX(Math.PI / 2), blackM, new THREE.Matrix4().makeTranslation(cx + dx, 0.28, cz));
  // cars down the street (for the zoom-out): simple boxes
  for (const [x, z, c] of [[1.8, -14, "#d8a02a"], [-1.8, -22, "#c8423a"], [1.8, -30, "#4a8a5a"], [-1.8, -40, "#e8e8e0"], [1.8, -52, "#6a4ac8"]] as const) {
    b.add(boxGeo(V(XS + x - 0.45, 0.3, z - 1.0), V(XS + x + 0.45, 0.75, z + 1.0), 1), col(c));
    b.add(boxGeo(V(XS + x - 0.4, 0.75, z - 0.5), V(XS + x + 0.4, 1.15, z + 0.45), 1), col(c));
  }
  void [woodM, darkWood, bn];
  b.build(g, false);
  bn.build(g, false);
  return g;
};

// ---------------- office ----------------
export const buildOffice = (R: THREE.Group, kit: Kit) => {
  const g = new THREE.Group(); R.add(g);
  const b = new Batch();
  const floorM = tex("offFloor", () => planksHD()), woodM = tex("offWood", () => woodTex("off", "#7a4a30")), trim = col("#d8c8a0");
  room(g, XF, tex("offWall", () => officeWallTex()), floorM, col("#efe6cc"), 3.5, -3.8, 4.2, 3.8);
  b.add(flatQ(XF - 1.9, XF + 1.9, -3.2, 1.0, 0.012, 3.8 / 2, 4.2 / 2), tex("offRug", () => rugTex()));
  const [dx, , dz] = DESK;
  b.add(boxGeo(V(dx - 1.3, 0.72, dz - 0.55), V(dx + 1.3, 0.8, dz + 0.55), 1), woodM);
  for (const s of [-1, 1]) b.add(boxGeo(V(dx + s * 1.25 - 0.28, 0, dz - 0.5), V(dx + s * 1.25 + 0.28, 0.72, dz + 0.5), 1), woodM);
  b.add(boxGeo(V(dx - 0.97, 0.12, dz - 0.5), V(dx + 0.97, 0.72, dz - 0.46), 1), woodM);
  b.add(boxGeo(V(dx - 0.55, 0.8, dz - 0.3), V(dx + 0.55, 0.815, dz + 0.3), 1), col("#2f5a3a"));
  b.add(boxGeo(V(XF - 0.28, 0.46, -3.25), V(XF + 0.28, 0.52, -2.7), 1), woodM);
  b.add(boxGeo(V(XF - 0.28, 0.52, -3.28), V(XF + 0.28, 1.1, -3.2), 1), woodM);
  b.add(boxGeo(V(XF + 2.95, 0, -3.3), V(XF + 3.45, 2.5, -0.5), 1), col("#4a2c1e"));
  b.add(boxGeo(V(XF - 3.5, 0.7, -2.55), V(XF - 3.36, 3.2, -2.45), 1), trim); b.add(boxGeo(V(XF - 3.5, 0.7, -0.75), V(XF - 3.36, 3.2, -0.65), 1), trim);
  b.add(boxGeo(V(XF - 3.5, 0.7, -2.55), V(XF - 3.36, 0.82, -0.65), 1), trim); b.add(boxGeo(V(XF - 3.5, 3.1, -2.55), V(XF - 3.36, 3.22, -0.65), 1), trim);
  prop(b, kit, "plant_bushLarge", XF + 2.95, 0, -3.2, 1.5, 2);
  const lampM = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.8, 0.9) });
  cyl(b, col("#c9a24e"), dx + 0.75, 0.8, 1.03, dz - 0.15, 0.1, 0.02);
  b.build(g);
  const shade = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), lampM); shade.position.set(dx + 0.75, 1.1, dz - 0.15); g.add(shade);
  glow(g, "lamp", "rgba(255,190,90,1)", dx + 0.75, 1.15, dz - 0.12, 1.5, 1.5, "cam", 0.85);
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 2.4), new THREE.MeshBasicMaterial({ map: windowTex(), color: new THREE.Color(1.1, 1.1, 1.1) })); win.position.set(XF - 3.34, 1.95, -1.6); win.rotation.y = Math.PI / 2; win.layers.set(NOINK); g.add(win);
  for (let i = 0; i < 3; i++) shaft(g, "win", "rgba(210,230,255,1)", XF - 2.1 + i * 0.5, 1.7, -1.8 + i * 0.45, 0.8, 3.6, Math.PI / 2, 0.6 + i * 0.03, 0.45);
  return g;
};
void [cobbleHD];
