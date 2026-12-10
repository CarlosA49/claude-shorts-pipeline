// The four sets of "The Bounty That Bred Rats", each a group far from the others in one three.js scene:
//   street (Old Quarter, 1902 Hanoi: ochre shophouses, awnings, the tail counter, the fruit stall, a rooftop terrace),
//   office (colonial office: map, desk, window, lamp, floor drain), sewer (brick vault, ledges, lanterns, pillar, shaft),
//   farm (outskirts: straw yard, hutches, wire boxes, gate with the RATS sign, cage, bucket, cart).
// Small things the camera meets in macro (coins, tails, jars, signs on boards) are cards drawn in cast.ts / cards.ts.
import * as THREE from "three";
import { Batch, boxGeo, V, lam, quad, tri, house, Kit, prop } from "./build";
import { rep, cobbleHD, planksHD, stoneHD, brick } from "./paint";
import { NOINK } from "./ink";
import { twoTone } from "./shade";
import {
  dirtTex, strawTex, awningTex, signBoard, mapTex, posterTex, officeWallTex, rugTex, frenchFlagTex, sewerBrickTex, ledgeTex, sewerWaterTex,
  woodTex, wireTex, glowTex, shaftTex, shelfTex, windowTex, hangSignTex,
} from "./rbpaint";
import { O1, O2, O4, CTR, TERR_Y, FRUIT, CAGE4, STRAW4, BUCKET4, TABLE4, HUTCH_Z, SHAFT2, BOARDP2, PIPE2, DESK1, DRAIN1, POSTER } from "./story";

const rngf = (seed: number) => { let s = (seed * 9301 + 49297) % 233280 || 1; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; };
const flatQ = (x0: number, x1: number, z0: number, z1: number, y: number, u: number, v: number) =>
  quad(V(x0, y, z1), V(x1, y, z1), V(x1, y, z0), V(x0, y, z0), u, v); // faces up
const tex = (key: string, make: () => THREE.Texture, extra: THREE.MeshLambertMaterialParameters = {}) => lam(key, () => ({ map: make(), ...extra }));
const col = (c: string) => lam("c" + c, () => ({ color: c }));
const basicCache = new Map<string, THREE.Material>();
const basicMat = (key: string, make: () => THREE.Material) => { let m = basicCache.get(key); if (!m) { m = make(); basicCache.set(key, m); } return m; };
const basic = (c: THREE.ColorRepresentation, extra: THREE.MeshBasicMaterialParameters = {}) => new THREE.MeshBasicMaterial({ color: c, ...extra });

/** additive glow card (lantern / lamp / window light), on NOINK, never writes depth */
const glow = (g: THREE.Group, key: string, col: string, x: number, y: number, z: number, w: number, h: number, face: "cam" | "up" | "x" | "z" = "z", op = 1, rotY = 0) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: glowTex(key, col), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: op, fog: false, side: THREE.DoubleSide, toneMapped: true }));
  m.position.set(x, y, z); m.layers.set(NOINK); m.renderOrder = 2;
  if (face === "up") m.rotation.x = -Math.PI / 2; else if (face === "x") m.rotation.y = Math.PI / 2; else m.rotation.y = rotY;
  g.add(m);
  return m;
};
const shaft = (g: THREE.Group, key: string, col: string, x: number, y: number, z: number, w: number, h: number, rotY: number, rotZ: number, op = 0.8) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: shaftTex(key, col), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: op, fog: false, side: THREE.DoubleSide }));
  m.position.set(x, y, z); m.rotation.set(0, rotY, rotZ); m.layers.set(NOINK); m.renderOrder = 2;
  g.add(m);
  return m;
};
/** unlit painted board facing +z (rotate with yaw), inked wooden back, NOINK face */
const board = (g: THREE.Group, t: THREE.Texture, x: number, y: number, z: number, w: number, h: number, yaw = 0, backMat: THREE.Material = col("#5a3a26")) => {
  const gr = new THREE.Group();
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, color: 0xe8e8e8 }));
  face.position.z = 0.032; face.layers.set(NOINK);
  const back = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, h + 0.04, 0.06), backMat);
  gr.add(face, back); gr.position.set(x, y, z); gr.rotation.y = yaw;
  gr.traverse((o) => { o.castShadow = true; o.receiveShadow = true; });
  g.add(gr);
  return gr;
};
const cyl = (b: Batch, mat: THREE.Material, x: number, y0: number, y1: number, z: number, r0: number, r1 = r0, seg = 12) =>
  b.add(new THREE.CylinderGeometry(r1, r0, y1 - y0, seg).translate(0, (y1 - y0) / 2, 0), mat, new THREE.Matrix4().makeTranslation(x, y0, z));
const sph = (b: Batch, mat: THREE.Material, x: number, y: number, z: number, r: number, sx = 1, sy = 1, sz = 1) =>
  b.add(new THREE.SphereGeometry(1, 16, 12), mat, new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion(), V(r * sx, r * sy, r * sz)));

// ---------------- street ----------------
const WALLS = ["#e6b25a", "#d9a04a", "#e9c070", "#d28a4e", "#e2b868", "#c9984e"];
export const buildStreet = (R: THREE.Group, kit: Kit) => {
  const g = new THREE.Group(); R.add(g);
  const b = new Batch(), bn = new Batch(), r = rngf(21); // bn: awnings and canopies (cast no shadow)
  const woodM = tex("stWood", () => woodTex("st", "#a8794a")), darkWood = tex("stWoodD", () => woodTex("stD", "#6a4630"));
  // ground: packed earth, cobbled street
  const gg = new THREE.PlaneGeometry(900, 900); gg.rotateX(-Math.PI / 2); gg.translate(0, -0.03, -100);
  const gu = gg.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < gu.count; i++) gu.setXY(i, gu.getX(i) * 150, gu.getY(i) * 150);
  b.add(gg, tex("stGround", () => dirtTex("st", "#cfae78", "#a07a48", "#e8c890")));
  b.add(flatQ(-3.8, 3.8, -100, 12, 0.0, 7.6 / 4, 112 / 4), tex("cobbleST", () => cobbleHD()));
  // gutters + kerbs
  for (const sx of [-1, 1]) b.add(boxGeo(V(sx * 3.8 - 0.12, 0, -100), V(sx * 3.8 + 0.12, 0.12, 12), 1), tex("stKerb", () => stoneHD("kerbST", ["#bfb09a", "#b5a68f", "#c8baa4", "#aa9b85"], "#8a7c68")));
  // rows of shophouses: [z centre, width, height, style]
  const rows = (sx: number, skip: [number, number][], extra: [number, number, number, number][] = []) => {
    let z = 11;
    while (z > -92) {
      const w = [4.4, 5.2, 3.8, 4.8, 4.2][Math.floor(r() * 5)], h = [6.4, 7.8, 8.6, 7.0, 9.2][Math.floor(r() * 5)], zc = z - w / 2;
      const gap = skip.find(([a, c]) => zc - w / 2 < a && zc + w / 2 > c); // a = upper z of the gap, c = lower z
      if (gap) { z = gap[1]; continue; }
      house(b, sx * 7.05, zc, sx < 0 ? Math.PI / 2 : -Math.PI / 2, w, 6.5, h, Math.floor(r() * 8));
      z -= w + (r() < 0.2 ? 0.8 : 0.05);
    }
    for (const [zc, w, h, si] of extra) house(b, sx * 7.05, zc, sx < 0 ? Math.PI / 2 : -Math.PI / 2, w, 6.5, h, si);
  };
  // left row: poster house at z -4 (width 5), the terrace house (z -17.1 .. -10.9) built by hand
  rows(-1, [[-1.5, -6.5], [-10.9, -17.1]], [[-4, 5, 7.4, 1]]);
  rows(1, [[-16.3, -19.5]]);
  // the alley on the right (z -16.3 .. -19.5) closed at the far end
  b.add(boxGeo(V(10.2, 0, -19.5), V(10.5, 7, -16.3), 2), col("#b88a5a"));
  // second row of tall houses behind the first for the skyline
  for (const sx of [-1, 1]) for (let z = 8; z > -90; z -= 6.2 + r() * 2) house(b, sx * (14.3 + r() * 2), z, sx < 0 ? Math.PI / 2 : -Math.PI / 2, 5.6, 7, 9.5 + r() * 3.5, Math.floor(r() * 8));
  // awnings + hanging signs along the shop fronts
  const awn = (x: number, z: number, w: number, y: number, face: number, ca: string, cb: string) => {
    const f = face * 0.05, d = 1.25 * face; // face = +1 (front looks to +x) / -1
    bn.add(quad(V(x + f + d, y - 0.45, z - w / 2), V(x + f + d, y - 0.45, z + w / 2), V(x + f, y, z + w / 2), V(x + f, y, z - w / 2), w, 1.4), lam("awn" + ca + cb, () => ({ map: awningTex(ca, cb), side: THREE.DoubleSide })));
    bn.add(boxGeo(V(x + f + d - 0.03, y - 0.5, z - w / 2), V(x + f + d + 0.03, y - 0.35, z + w / 2), 1), col(ca));
  };
  const pal: [string, string][] = [["#c8423a", "#f2e6c8"], ["#2f6a43", "#f2e6c8"], ["#2a4aa0", "#f2e6c8"], ["#d89a2a", "#f2e6c8"]];
  for (const [side, z, w] of [[-1, 9, 4], [-1, 3.8, 4], [-1, -8.6, 4], [-1, -21, 4], [-1, -26, 4.2], [1, 8.4, 4], [1, 2.6, 4.4], [1, -4.2, 4.4], [1, -10.5, 4], [1, -23, 4.4], [1, -31, 4]] as const) {
    const [ca, cb] = pal[Math.abs(Math.floor(z)) % 4];
    awn(side * 3.8, z, w, 2.9, -side, ca, cb);
  }
  for (const [x, z, y, ca, cb] of [[-3.6, 6, 4.2, "#a82a2a", "#2a2a4a"], [3.6, 0.3, 4.6, "#2a5a8a", "#8a2a2a"], [-3.6, -12.3, 3.6, "#2f6a43", "#8a2a2a"], [3.6, -13, 4.0, "#a82a2a", "#e8c050"], [-3.6, -30, 4.2, "#2a4aa0", "#e8c050"]] as const) {
    b.add(boxGeo(V(x - 0.04, y - 1.4, z - 0.32), V(x + 0.04, y, z + 0.32), 1), lam("hs" + ca + cb, () => ({ map: hangSignTex(ca, cb) })));
    b.add(boxGeo(V(x > 0 ? x - 0.9 : x, y + 0.02, z - 0.03), V(x > 0 ? x : x + 0.9, y + 0.08, z + 0.03), 1), darkWood);
  }
  // paper lanterns strung across the street (HDR red: a little bloom)
  const lanM = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.0, 0.42, 0.22) });
  for (const [z, y] of [[-6, 4.6], [-15.5, 5.2], [-22, 4.8], [-34, 5.3]] as const) {
    b.add(new THREE.CylinderGeometry(0.012, 0.012, 7.6, 4).rotateZ(Math.PI / 2), darkWood, new THREE.Matrix4().makeTranslation(0, y, z));
    for (let i = -3; i <= 3; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), lanM); m.scale.y = 1.2; m.position.set(i * 1.1, y - 0.25, z); g.add(m); }
  }
  // ---- the tail counter ----
  const [cx, , cz] = CTR;
  b.add(boxGeo(V(cx - 1.4, 0, cz - 0.4), V(cx + 1.4, 0.88, cz + 0.4), 1), woodM);
  b.add(boxGeo(V(cx - 1.5, 0.88, cz - 0.45), V(cx + 1.5, 0.97, cz + 0.45), 1), darkWood);
  for (const [x, z, h] of [[cx - 2.3, cz + 0.55, 2.6], [cx + 2.3, cz + 0.55, 2.6], [cx - 2.3, cz - 0.9, 3.0], [cx + 2.3, cz - 0.9, 3.0]] as const) b.add(boxGeo(V(x - 0.05, 0, z - 0.05), V(x + 0.05, h, z + 0.05), 1), darkWood);
  bn.add(quad(V(cx - 2.3, 2.6, cz + 1.0), V(cx + 2.3, 2.6, cz + 1.0), V(cx + 2.3, 3.0, cz - 0.9), V(cx - 2.3, 3.0, cz - 0.9), 4.6, 2.0), basicMat("awnCtrB", () => new THREE.MeshBasicMaterial({ map: awningTex("#c8423a", "#f2e6c8"), color: 0xe6d2c4, side: THREE.DoubleSide })));
  b.add(boxGeo(V(cx - 1.6, 0, cz - 2.05), V(cx - 1.5, 0.95, cz - 1.95), 1), darkWood); // shelf post behind
  b.add(boxGeo(V(cx - 1.5, 0.8, cz - 2.2), V(cx + 1.5, 0.88, cz - 1.7), 1), woodM);
  // ---- fruit stall (right side, far) ----
  const [fx, , fz] = FRUIT;
  b.add(boxGeo(V(fx - 1.2, 0, fz - 0.45), V(fx + 1.2, 0.8, fz + 0.45), 1), woodM);
  b.add(boxGeo(V(fx - 1.3, 0.8, fz - 0.5), V(fx + 1.3, 0.86, fz + 0.5), 1), darkWood);
  for (const [px, pz, h] of [[fx - 1.3, fz + 0.55, 2.3], [fx + 1.3, fz + 0.55, 2.3], [fx - 1.3, fz - 0.9, 2.7], [fx + 1.3, fz - 0.9, 2.7]] as const) b.add(boxGeo(V(px - 0.04, 0, pz - 0.04), V(px + 0.04, h, pz + 0.04), 1), darkWood);
  bn.add(quad(V(fx - 1.5, 2.3, fz + 0.8), V(fx + 1.5, 2.3, fz + 0.8), V(fx + 1.5, 2.7, fz - 1.0), V(fx - 1.5, 2.7, fz - 1.0), 3, 2), lam("awnFruit", () => ({ map: awningTex("#2f6a43", "#f2e6c8"), side: THREE.DoubleSide })));
  const fcols = ["#e8a030", "#d8422a", "#8ab43a", "#f0cc48"];
  for (let i = 0; i < 4; i++) for (let k = 0; k < 9; k++) {
    const ax = fx - 1.0 + i * 0.66, kk = k % 3, ll = Math.floor(k / 3);
    sph(b, col(fcols[i]), ax + (kk - 1) * 0.15 + (ll % 2) * 0.07, 0.86 + 0.1 + ll * 0.14, fz + (ll - 1) * 0.12 * 0 + (kk - 1) * 0.05, 0.095);
  }
  // ---- the rooftop terrace on the left row (z -17.1 .. -10.9), floor at TERR_Y ----
  const tx0 = -10.8, tx1 = -3.8, tz0 = -17.1, tz1 = -10.9;
  b.add(boxGeo(V(tx0, 0, tz0), V(tx1, TERR_Y - 0.12, tz1), 2), lam("terrWall", () => ({ color: "#e0b468" })));
  b.add(boxGeo(V(tx0 - 0.1, TERR_Y - 0.12, tz0 - 0.1), V(tx1 + 0.1, TERR_Y, tz1 + 0.1), 1), tex("terrFloor", () => stoneHD("terrST", ["#d8c8a8", "#cfbf9f", "#e0d2b4", "#c4b496"], "#a8987a")));
  for (let i = 0; i <= 14; i++) { // balustrade along the street side (x = tx1) and the two ends
    const z = tz0 + (i * (tz1 - tz0)) / 14;
    b.add(boxGeo(V(tx1 - 0.05, TERR_Y, z - 0.04), V(tx1 + 0.05, TERR_Y + 0.95, z + 0.04), 1), col("#efe3c8"));
  }
  b.add(boxGeo(V(tx1 - 0.09, TERR_Y + 0.95, tz0), V(tx1 + 0.09, TERR_Y + 1.05, tz1), 1), col("#efe3c8"));
  for (const z of [tz0, tz1]) { b.add(boxGeo(V(tx0, TERR_Y + 0.95, z - 0.09), V(tx1, TERR_Y + 1.05, z + 0.09), 1), col("#efe3c8")); for (let i = 0; i <= 12; i++) b.add(boxGeo(V(tx0 + (i * (tx1 - tx0)) / 12 - 0.04, TERR_Y, z - 0.04), V(tx0 + (i * (tx1 - tx0)) / 12 + 0.04, TERR_Y + 0.95, z + 0.04), 1), col("#efe3c8")); }
  prop(b, kit, "plant_bushLarge", tx0 + 0.9, TERR_Y, tz0 + 0.9, 1.5, 1); prop(b, kit, "plant_bushDetailed", tx0 + 0.9, TERR_Y, tz1 - 0.9, 1.3, 2);
  b.add(boxGeo(V(-9.2, TERR_Y, -15.1), V(-8.5, TERR_Y + 0.7, -14.4), 1), woodM);
  // ---- poster wall (left row, z -4): the poster itself is an unlit board ----
  // ---- street furniture: crates, barrels, carts, trees ----
  for (const [x, z, s] of [[3.2, -6.4, 0.6], [3.2, -6.4 + 0.65, 0.5], [-3.2, -1.2, 0.55], [3.0, 5, 0.6]] as const) b.add(boxGeo(V(x - s / 2, 0, z - s / 2), V(x + s / 2, s, z + s / 2), 0.5), woodM);
  prop(b, kit, "cart", 3.0, 0, -13.5, 1.2, 1.35); prop(b, kit, "cart", -3.0, 0, -22.4, 1.2, -1.5);
  for (const [x, z, h, k] of [[-5, -70, 9, "tree_oak"], [6, -78, 9, "tree_fat"], [-8, -86, 10, "tree_default"], [9, -90, 9, "tree_oak"], [12, 12, 9, "tree_fat"], [-12, 12, 8, "tree_oak"], [-22, -40, 10, "tree_oak"], [24, -50, 10, "tree_fat"]] as const) prop(b, kit, k, x, 0, z, h, x);
  // far end gate (a plain arch building across the street) to close the view
  b.add(boxGeo(V(-6, 0, -101), V(6, 9, -99), 2), lam("endwall", () => ({ color: "#d9a85a" })));
  b.build(g, false);
  bn.build(g, false);
  // ---- unlit painted boards ----
  const signT = signBoard("1cent", 1020, 300, "#f2e6c8", "#b82a2a", ["1 CENT PER TAIL"], "'Arial Black', 'Segoe UI Black', sans-serif", "#5a2a1a", true);
  board(g, signT, cx, 2.34, cz + 1.07, 3.3, 0.48, 0, new THREE.MeshBasicMaterial({ color: 0xb98a55 })); // unlit tan back: the lit back read as a flat navy panel when the lens passed behind it
  board(g, posterTex(), POSTER[0] + 0.03, POSTER[1], POSTER[2], 0.95, 1.3, Math.PI / 2);
  return g;
};

// ---------------- office ----------------
export const buildOffice = (R: THREE.Group, kit: Kit) => {
  const g = new THREE.Group(); R.add(g);
  const b = new Batch(), inner = new Batch();
  const wall = tex("offWall", () => officeWallTex()), floorM = tex("offFloor", () => planksHD());
  const ceilM = col("#efe6cc"), woodM = tex("offWood", () => woodTex("off", "#7a4a30")), trim = col("#d8c8a0");
  const X0 = O1 - 3.5, X1 = O1 + 3.5, Z0 = -3.8, Z1 = 4.2, H = 3.8;
  // inward-facing shell (no shadows cast: the key light stays "window-like" from the camera's side)
  inner.add(quad(V(X0, 0, Z0), V(X1, 0, Z0), V(X1, H, Z0), V(X0, H, Z0), 3.5, 0.95), wall);
  inner.add(quad(V(X0, 0, Z1), V(X0, 0, Z0), V(X0, H, Z0), V(X0, H, Z1), 4, 0.95), wall);
  inner.add(quad(V(X1, 0, Z0), V(X1, 0, Z1), V(X1, H, Z1), V(X1, H, Z0), 4, 0.95), wall);
  inner.add(quad(V(X1, 0, Z1), V(X0, 0, Z1), V(X0, H, Z1), V(X1, H, Z1), 3.5, 0.95), wall);
  inner.add(quad(V(X0, 0, Z1), V(X1, 0, Z1), V(X1, 0, Z0), V(X0, 0, Z0), 7 / 2.5, 8 / 2), floorM);
  inner.add(quad(V(X0, H, Z0), V(X1, H, Z0), V(X1, H, Z1), V(X0, H, Z1)), ceilM);
  for (const z of [-2.4, 0.2, 2.8]) inner.add(boxGeo(V(X0, H - 0.28, z - 0.14), V(X1, H, z + 0.14), 1), woodM);
  inner.add(boxGeo(V(X0, H - 0.2, Z0), V(X1, H, Z0 + 0.2), 1), trim);
  inner.build(g, false);
  // rug
  b.add(flatQ(O1 - 1.9, O1 + 1.9, -3.2, 1.0, 0.012, 3.8 / 2, 4.2 / 2), tex("offRug", () => rugTex()));
  // desk (x O1 +-1.2, z -2.5 .. -1.5)
  const [dx, , dz] = DESK1;
  b.add(boxGeo(V(dx - 1.3, 0.72, dz - 0.55), V(dx + 1.3, 0.8, dz + 0.55), 1), woodM);
  for (const s of [-1, 1]) b.add(boxGeo(V(dx + s * 1.25 - 0.28, 0, dz - 0.5), V(dx + s * 1.25 + 0.28, 0.72, dz + 0.5), 1), woodM);
  b.add(boxGeo(V(dx - 0.97, 0.12, dz - 0.5), V(dx + 0.97, 0.72, dz - 0.46), 1), woodM);
  b.add(boxGeo(V(dx - 0.55, 0.8, dz - 0.3), V(dx + 0.55, 0.815, dz + 0.3), 1), col("#2f5a3a")); // blotter
  b.add(boxGeo(V(dx - 0.9, 0.8, dz - 0.4), V(dx - 0.62, 0.83, dz - 0.1), 1), col("#efe6cc"));   // papers
  // chair
  b.add(boxGeo(V(O1 - 0.28, 0.46, -3.25), V(O1 + 0.28, 0.52, -2.7), 1), woodM);
  b.add(boxGeo(V(O1 - 0.28, 0.52, -3.28), V(O1 + 0.28, 1.1, -3.2), 1), woodM);
  for (const sx of [-0.25, 0.25]) for (const sz of [-3.22, -2.74]) b.add(boxGeo(V(O1 + sx - 0.03, 0, sz - 0.03), V(O1 + sx + 0.03, 0.46, sz + 0.03), 1), woodM);
  // bookshelf on the right wall
  b.add(boxGeo(V(X1 - 0.55, 0, -3.3), V(X1 - 0.05, 2.5, -0.5), 1), col("#4a2c1e"));
  const shelf = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 2.35), new THREE.MeshBasicMaterial({ map: shelfTex(), color: 0xd0d0d0 })); shelf.position.set(X1 - 0.56, 1.25, -1.9); shelf.rotation.y = -Math.PI / 2; shelf.layers.set(NOINK); g.add(shelf);
  // door on the right wall
  b.add(boxGeo(V(X1 - 0.12, 0, 1.0), V(X1 - 0.02, 2.5, 2.2), 1), woodM);
  b.add(boxGeo(V(X1 - 0.18, 0, 0.9), V(X1 - 0.1, 2.6, 0.98), 1), trim); b.add(boxGeo(V(X1 - 0.18, 0, 2.22), V(X1 - 0.1, 2.6, 2.3), 1), trim); b.add(boxGeo(V(X1 - 0.18, 2.5, 0.9), V(X1 - 0.1, 2.6, 2.3), 1), trim);
  // window frame on the left wall (glass is unlit)
  b.add(boxGeo(V(X0 + 0.0, 0.7, -2.55), V(X0 + 0.14, 3.2, -2.45), 1), trim); b.add(boxGeo(V(X0, 0.7, -0.75), V(X0 + 0.14, 3.2, -0.65), 1), trim);
  b.add(boxGeo(V(X0, 0.7, -2.55), V(X0 + 0.14, 0.82, -0.65), 1), trim); b.add(boxGeo(V(X0, 3.1, -2.55), V(X0 + 0.14, 3.22, -0.65), 1), trim);
  // map frame + flag + cabinet + plant
  b.add(boxGeo(V(O1 - 1.45, 1.05, Z0 + 0.0), V(O1 + 1.45, 2.85, Z0 + 0.1), 1), woodM);
  b.add(boxGeo(V(O1 - 3.15, 0, -3.5), V(O1 - 3.05, 3.1, -3.4), 1), col("#c9a24e"));
  b.add(boxGeo(V(O1 - 2.9, 0, -3.6), V(O1 - 1.9, 1.0, -3.0), 1), woodM);
  prop(b, kit, "plant_bushLarge", O1 + 2.95, 0, -3.2, 1.5, 2);
  // floor drain at DRAIN1: iron ring + dark holes
  const [rx, , rz] = DRAIN1;
  b.add(new THREE.CylinderGeometry(0.27, 0.27, 0.03, 24), col("#3a3a44"), new THREE.Matrix4().makeTranslation(rx, 0.02, rz));
  b.add(new THREE.CylinderGeometry(0.22, 0.22, 0.04, 24), col("#0c0c12"), new THREE.Matrix4().makeTranslation(rx, 0.03, rz));
  for (let i = -2; i <= 2; i++) b.add(boxGeo(V(rx - 0.22, 0.03, rz + i * 0.085 - 0.02), V(rx + 0.22, 0.06, rz + i * 0.085 + 0.02), 1), col("#55555f"));
  b.build(g);
  // unlit pieces: window glass, map(s), flag
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 2.4), new THREE.MeshBasicMaterial({ map: windowTex(), color: new THREE.Color(1.1, 1.1, 1.1) })); win.position.set(X0 + 0.15, 1.95, -1.6); win.rotation.y = Math.PI / 2; win.layers.set(NOINK); g.add(win);
  const mk = (m: "red" | "green", d: boolean) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 1.97), new THREE.MeshBasicMaterial({ map: mapTex(m, d), color: 0xe4e4e4 })); p.position.set(O1, 1.95, Z0 + 0.12); p.layers.set(NOINK); g.add(p); return p; };
  const maps = { red: mk("red", true), green: mk("green", false) };
  maps.green.visible = false;
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.6, 8, 1), new THREE.MeshBasicMaterial({ map: frenchFlagTex(), color: 0xdcdcdc, side: THREE.DoubleSide }));
  const fp = flag.geometry.attributes.position as THREE.BufferAttribute; for (let i = 0; i < fp.count; i++) fp.setZ(i, 0.05 * Math.sin(fp.getX(i) * 7));
  flag.position.set(O1 - 2.62, 2.78, -3.45); flag.layers.set(NOINK); g.add(flag);
  // desk lamp: brass stem, green glass shade (HDR), warm halo
  const lampM = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.8, 0.9) });
  const lb = new Batch();
  lb.add(new THREE.CylinderGeometry(0.1, 0.12, 0.04, 16), col("#c9a24e"), new THREE.Matrix4().makeTranslation(dx + 0.75, 0.83, dz - 0.15));
  lb.add(new THREE.CylinderGeometry(0.018, 0.018, 0.4, 8), col("#c9a24e"), new THREE.Matrix4().makeTranslation(dx + 0.75, 1.03, dz - 0.15));
  lb.build(g);
  const shade = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), lampM); shade.position.set(dx + 0.75, 1.2, dz - 0.15); g.add(shade);
  glow(g, "lamp", "rgba(255,190,90,1)", dx + 0.75, 1.25, dz - 0.12, 1.5, 1.5, "cam", 0.85);
  glow(g, "lamppool", "rgba(255,170,80,0.8)", dx + 0.4, 0.83, dz, 1.8, 1.4, "up", 0.55);
  // window light: slanted shafts
  for (let i = 0; i < 3; i++) shaft(g, "win", "rgba(210,230,255,1)", X0 + 1.4 + i * 0.5, 1.7, -1.8 + i * 0.45, 0.8, 3.6, Math.PI / 2, 0.6 + i * 0.03, 0.45);
  g.userData.maps = maps;
  return g;
};

// ---------------- sewer ----------------
type XY = [number, number];
/** inward-facing quad between two profile points extruded from z0 to z1 */
const strip = (b: Batch, mat: THREE.Material, p: XY, q: XY, z0: number, z1: number, tile = 2, xo = 0, want: XY = [0, 1.1]) => {
  const a = V(xo + p[0], p[1], z0), bb = V(xo + p[0], p[1], z1), c = V(xo + q[0], q[1], z1), d = V(xo + q[0], q[1], z0);
  const uLen = Math.abs(z1 - z0) / tile, vLen = Math.hypot(q[0] - p[0], q[1] - p[1]) / tile;
  const n = new THREE.Vector3().subVectors(bb, a).cross(new THREE.Vector3().subVectors(d, a));
  const m = V((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, 0), toC = V(want[0] - m.x, want[1] - m.y, 0);
  if (n.dot(toC) >= 0) b.add(quad(a, bb, c, d, uLen, vLen), mat); else b.add(quad(bb, a, d, c, uLen, vLen), mat);
};
export const buildSewer = (R: THREE.Group, kit: Kit) => {
  void kit;
  const g = new THREE.Group(); R.add(g);
  const b = new Batch();
  const brickM = tex("sewBrick", () => sewerBrickTex()), ledgeM = tex("sewLedge", () => ledgeTex()), waterM = tex("sewWater", () => sewerWaterTex());
  const ZA = 4, ZB = -72;
  const prof: XY[] = [];
  const arch: XY[] = []; for (let a = 0; a <= 180; a += 15) arch.push([1.9 * Math.cos((a * Math.PI) / 180), 1.5 + 1.9 * Math.sin((a * Math.PI) / 180)]);
  // channel + ledges + walls (left/right)
  const side = (sx: number, z0: number, z1: number) => {
    strip(b, brickM, [sx * 0.8, -0.35], [sx * 0.8, 0.45], z0, z1, 2, O2);
    strip(b, ledgeM, [sx * 0.8, 0.45], [sx * 1.9, 0.45], z0, z1, 2, O2);
    strip(b, brickM, [sx * 1.9, 0.45], [sx * 1.9, 1.5], z0, z1, 2, O2);
  };
  side(-1, ZB, ZA); side(1, ZB, ZA);
  void prof;
  // arch with a hole for the grate shaft at z -4.6 .. -3.4, x -1.65 .. -0.49 (angles 105-150 deg)
  const HZ0 = SHAFT2[2] - 0.6, HZ1 = SHAFT2[2] + 0.6;
  for (let i = 0; i < arch.length - 1; i++) {
    const a0 = i * 15, hole = a0 >= 105 && a0 < 150;
    strip(b, brickM, arch[i], arch[i + 1], ZB, hole ? HZ0 : ZA, 2, O2, [0, 1.1]);
    if (hole) strip(b, brickM, arch[i], arch[i + 1], HZ1, ZA, 2, O2, [0, 1.1]);
  }
  void HZ0;
  // fix: the loop above emitted [ZB, HZ0] and [HZ1, ZA] for hole segments, and ZB..ZA for the others (ZB..ZA covers everything: re-emit properly)
  b.add(quad(V(O2 - 0.8, -0.3, ZA), V(O2 + 0.8, -0.3, ZA), V(O2 + 0.8, -0.3, ZB), V(O2 - 0.8, -0.3, ZB), 1.6 / 3, 76 / 3), waterM);
  // end wall
  b.add(boxGeo(V(O2 - 2.6, -1, ZB - 0.5), V(O2 + 2.6, 4, ZB), 1), col("#061312"));
  // street slab over the shaft with a grate (shot 4)
  const sx0 = O2 - 7, sx1 = O2 + 7, hx0 = O2 - 1.65, hx1 = O2 - 0.49, sz0 = -14, sz1 = 6, sy = 4.0;
  const slabM = tex("slabST", () => cobbleHD());
  b.add(flatQ(sx0, hx0, sz0, sz1, sy + 0.3, (hx0 - sx0) / 4, (sz1 - sz0) / 4), slabM);
  b.add(flatQ(hx1, sx1, sz0, sz1, sy + 0.3, (sx1 - hx1) / 4, (sz1 - sz0) / 4), slabM);
  b.add(flatQ(hx0, hx1, sz0, HZ0, sy + 0.3, 0.3, 2), slabM); b.add(flatQ(hx0, hx1, HZ1, sz1, sy + 0.3, 0.3, 3), slabM);
  const sideM = tex("slabSide", () => stoneHD("slabSide", ["#a89a84", "#9c8e78", "#b0a28c", "#928470"], "#7a6c58"));
  b.add(boxGeo(V(sx0, 2.5, sz0), V(hx0, sy + 0.3, sz1), 2), sideM); b.add(boxGeo(V(hx1, 2.5, sz0), V(sx1, sy + 0.3, sz1), 2), sideM);
  b.add(boxGeo(V(hx0, 2.5, sz0), V(hx1, sy + 0.3, HZ0), 2), sideM); b.add(boxGeo(V(hx0, 2.5, HZ1), V(hx1, sy + 0.3, sz1), 2), sideM);
  const iron = col("#2c2f36");
  for (let i = 0; i < 8; i++) b.add(boxGeo(V(hx0 + 0.05 + i * 0.15, sy + 0.18, HZ0), V(hx0 + 0.09 + i * 0.15, sy + 0.28, HZ1), 1), iron);
  for (const z of [HZ0 + 0.05, SHAFT2[2], HZ1 - 0.1]) b.add(boxGeo(V(hx0, sy + 0.2, z), V(hx1, sy + 0.26, z + 0.05), 1), iron);
  // shaft walls down to the arch
  const shaftM = tex("sewShaft", () => sewerBrickTex());
  b.add(quad(V(hx0, 2.3, HZ1), V(hx0, 2.3, HZ0), V(hx0, sy + 0.3, HZ0), V(hx0, sy + 0.3, HZ1), 0.6, 0.9), shaftM);
  b.add(quad(V(hx1, 3.3, HZ0), V(hx1, 3.3, HZ1), V(hx1, sy + 0.3, HZ1), V(hx1, sy + 0.3, HZ0), 0.6, 0.4), shaftM);
  b.add(quad(V(hx0, 2.3, HZ0), V(hx1, 2.3, HZ0), V(hx1, sy + 0.3, HZ0), V(hx0, sy + 0.3, HZ0), 0.6, 0.9), shaftM);
  b.add(quad(V(hx1, 2.3, HZ1), V(hx0, 2.3, HZ1), V(hx0, sy + 0.3, HZ1), V(hx1, sy + 0.3, HZ1), 0.6, 0.9), shaftM);
  // ladder in the shaft, from the ledge up through the hole
  const lx0 = O2 - 1.5, lx1 = O2 - 0.95, lz = HZ0 + 0.1;
  for (const x of [lx0, lx1]) b.add(boxGeo(V(x - 0.025, 0.45, lz - 0.025), V(x + 0.025, sy + 0.2, lz + 0.025), 1), iron);
  for (let y = 0.7; y < sy; y += 0.3) b.add(boxGeo(V(lx0, y - 0.02, lz - 0.02), V(lx1, y + 0.02, lz + 0.02), 1), iron);
  // pillar with the tally board
  const [px, , pz] = BOARDP2;
  b.add(boxGeo(V(px - 0.3, 0.45, pz - 0.3), V(px + 0.3, 3.2, pz + 0.3), 2), tex("sewPillar", () => stoneHD("sewPillar", ["#6a8078", "#5f756d", "#738a80", "#566c64"], "#3e504a")));
  // pipe mouths and side drains (dark discs with brick rims)
  const pipe = (x: number, y: number, z: number, r: number, face: 1 | -1) => {
    const a = new THREE.Mesh(new THREE.CircleGeometry(r, 24), basic("#040c0c")); a.position.set(x - face * 0.02, y, z); a.rotation.y = face > 0 ? Math.PI / 2 : -Math.PI / 2; g.add(a);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r * 1.08, r * 0.14, 8, 24), brickM); ring.position.set(x - face * 0.03, y, z); ring.rotation.y = Math.PI / 2; ring.castShadow = false; ring.receiveShadow = true; g.add(ring);
    return a;
  };
  pipe(PIPE2[0] + 0.02, PIPE2[1], PIPE2[2], 0.52, 1);
  for (const [sx, z, y, r] of [[1, -12, 1.0, 0.28], [-1, -20, 1.1, 0.3], [1, -17, 0.75, 0.22], [-1, -34, 0.9, 0.3], [1, -38, 0.85, 0.32], [-1, -43, 0.75, 0.3], [1, -47, 0.9, 0.3], [-1, -58, 0.9, 0.3], [1, -55, 0.8, 0.34], [1, -62, 0.9, 0.3]] as const) pipe(O2 + sx * 1.9 + (sx > 0 ? 0.02 : -0.02), y, z, r, sx > 0 ? -1 : 1);
  // lanterns hanging along the crown + on wall brackets, with additive pools
  const lan = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 1.7, 0.7) });
  for (const z of [-9, -18, -27, -36, -45, -54, -63]) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.3, 0.22), lan); m.position.set(O2, 2.55, z); g.add(m);
    b.add(boxGeo(V(O2 - 0.01, 2.7, z - 0.01), V(O2 + 0.01, 3.4, z + 0.01), 1), iron);
    glow(g, "lanH", "rgba(255,170,70,1)", O2, 2.55, z, 2.0, 2.0, "cam", 0.8);
    glow(g, "lanFloor", "rgba(255,150,60,0.8)", O2 - 1.3, 0.47, z, 3.2, 3.2, "up", 0.5);
    glow(g, "lanFloor", "rgba(255,150,60,0.8)", O2 + 1.3, 0.47, z, 3.2, 3.2, "up", 0.5);
    glow(g, "lanWall", "rgba(255,150,60,0.7)", O2 - 1.88, 1.7, z, 3.2, 2.6, "x", 0.5);
    glow(g, "lanWall", "rgba(255,150,60,0.7)", O2 + 1.88, 1.7, z, 3.2, 2.6, "x", 0.5);
  }
  for (const z of [-3, -7, -14, -23, -32, -41, -50, -59]) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.24, 0.16), lan); m.position.set(O2 + (z % 2 ? -1.78 : 1.78), 1.9, z); g.add(m);
    glow(g, "lanH2", "rgba(255,170,70,1)", O2 + (z % 2 ? -1.7 : 1.7), 1.9, z, 1.4, 1.4, "cam", 0.7);
  }
  // daylight from the grate shaft
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.2), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.5, 2.7, 3.0), fog: false })); sky.rotation.x = Math.PI / 2; sky.position.set(O2 - 1.07, sy + 0.08, SHAFT2[2]); g.add(sky);
  shaft(g, "hatch", "rgba(220,240,255,1)", O2 - 1.07, 2.4, SHAFT2[2] + 0.05, 1.0, 3.4, 0, 0, 0.55);
  shaft(g, "hatch", "rgba(220,240,255,1)", O2 - 1.07, 2.4, SHAFT2[2] + 0.05, 1.0, 3.4, Math.PI / 2, 0, 0.55);
  b.build(g, false);
  return g;
};

// ---------------- farm ----------------
export const buildFarm = (R: THREE.Group, kit: Kit) => {
  const g = new THREE.Group(); R.add(g);
  const b = new Batch(), r = rngf(33);
  const wood = tex("farmWood", () => woodTex("fm", "#9a7048")), dark = tex("farmWoodD", () => woodTex("fmD", "#5c3e2a")), strawM = tex("farmStraw", () => strawTex());
  const wire = lam("farmWire", () => ({ map: wireTex(), alphaTest: 0.5, side: THREE.DoubleSide }));
  const gg = new THREE.PlaneGeometry(900, 900); gg.rotateX(-Math.PI / 2); gg.translate(O4, -0.03, -100);
  const gu = gg.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < gu.count; i++) gu.setXY(i, gu.getX(i) * 150, gu.getY(i) * 150);
  b.add(gg, tex("farmGround", () => dirtTex("fm", "#b08a58", "#8a6038", "#d0aa70")));
  b.add(flatQ(O4 - 15, O4 + 15, -32, 0, 0.012, 30 / 3, 32 / 3), strawM);
  b.add(flatQ(O4 - 60, O4 + 60, 0, 9, 0.012, 20, 3), tex("farmRoad", () => dirtTex("fmR", "#c4a070", "#9a7448", "#e0bc86")));
  // fence along z = 0 with the gate opening (x +- 1.3) and side fences
  for (const [x0, x1] of [[-15, -1.3], [1.3, 15]] as const) {
    for (let x = x0; x <= x1 + 0.01; x += 1.6) b.add(boxGeo(V(O4 + x - 0.07, 0, -0.07), V(O4 + x + 0.07, 1.5, 0.07), 1), dark);
    for (const y of [0.55, 1.1]) b.add(boxGeo(V(O4 + x0, y, -0.04), V(O4 + x1, y + 0.1, 0.04), 1), wood);
  }
  for (const s of [-1, 1]) { b.add(boxGeo(V(O4 + s * 1.3 - 0.12, 0, -0.12), V(O4 + s * 1.3 + 0.12, 3.1, 0.12), 1), dark); }
  for (const s of [-1, 1]) for (let z = -2; z > -32; z -= 1.8) b.add(boxGeo(V(O4 + s * 15 - 0.07, 0, z - 0.07), V(O4 + s * 15 + 0.07, 1.4, z + 0.07), 1), dark);
  // hutches: three rows of seven, wire fronts facing +z
  for (const hz of HUTCH_Z) for (let i = 0; i < 7; i++) {
    const hx = O4 - 9.6 + i * 3.2;
    b.add(boxGeo(V(hx - 0.8, 0.28, hz - 0.45), V(hx + 0.8, 1.15, hz - 0.4), 1), wood);       // back
    b.add(boxGeo(V(hx - 0.8, 0.28, hz - 0.45), V(hx - 0.75, 1.15, hz + 0.45), 1), wood);     // sides
    b.add(boxGeo(V(hx + 0.75, 0.28, hz - 0.45), V(hx + 0.8, 1.15, hz + 0.45), 1), wood);
    b.add(boxGeo(V(hx - 0.8, 0.28, hz - 0.45), V(hx + 0.8, 0.33, hz + 0.45), 1), wood);      // floor
    b.add(boxGeo(V(hx - 0.8, 1.1, hz - 0.45), V(hx + 0.8, 1.15, hz + 0.45), 1), wood);       // ceiling
    for (const sx of [-0.78, 0.78]) b.add(boxGeo(V(hx + sx - 0.04, 0, hz + 0.35), V(hx + sx + 0.04, 0.3, hz + 0.43), 1), dark);
    b.add(quad(V(hx - 0.9, 1.15, hz + 0.5), V(hx + 0.9, 1.15, hz + 0.5), V(hx + 0.9, 1.4, hz - 0.5), V(hx - 0.9, 1.4, hz - 0.5), 2, 1), tex("hutchRoof", () => woodTex("hr", "#6e4e36"), { side: THREE.DoubleSide }));
    b.add(quad(V(hx - 0.7, 0.34, hz + 0.455), V(hx + 0.7, 0.34, hz + 0.455), V(hx + 0.7, 1.1, hz + 0.455), V(hx - 0.7, 1.1, hz + 0.455), 2.8, 3.0), wire);
    b.add(boxGeo(V(hx - 0.75, 0.3, hz + 0.43), V(hx + 0.75, 0.38, hz + 0.47), 1), dark);
  }
  // wire boxes on a trestle (shot 19): 12 boxes
  const [tx, , tz] = TABLE4;
  b.add(boxGeo(V(tx - 7.2, 0.68, tz - 0.55), V(tx + 7.2, 0.74, tz + 0.55), 1), wood);
  for (const x of [-7, -3.5, 0, 3.5, 7]) for (const z of [-0.45, 0.45]) b.add(boxGeo(V(tx + x - 0.05, 0, tz + z - 0.05), V(tx + x + 0.05, 0.68, tz + z + 0.05), 1), dark);
  for (let i = 0; i < 12; i++) {
    const bx = tx - 6.05 + i * 1.1;
    b.add(boxGeo(V(bx - 0.5, 0.74, tz - 0.4), V(bx + 0.5, 0.78, tz + 0.4), 1), wood);
    b.add(quad(V(bx - 0.5, 0.76, tz + 0.4), V(bx + 0.5, 0.76, tz + 0.4), V(bx + 0.5, 1.28, tz + 0.4), V(bx - 0.5, 1.28, tz + 0.4), 4, 4.2), wire);
    b.add(quad(V(bx - 0.5, 1.28, tz + 0.4), V(bx + 0.5, 1.28, tz + 0.4), V(bx + 0.5, 1.28, tz - 0.4), V(bx - 0.5, 1.28, tz - 0.4), 4, 3), wire);
    for (const s of [-1, 1]) for (const zz of [-0.4, 0.4]) b.add(boxGeo(V(bx + s * 0.5 - 0.025, 0.76, tz + zz - 0.025), V(bx + s * 0.5 + 0.025, 1.3, tz + zz + 0.025), 1), dark);
    for (const s of [-1, 1]) b.add(quad(V(bx + s * 0.5, 0.76, tz - 0.4 * s), V(bx + s * 0.5, 0.76, tz + 0.4 * s), V(bx + s * 0.5, 1.28, tz + 0.4 * s), V(bx + s * 0.5, 1.28, tz - 0.4 * s), 3, 4), wire);
  }
  // straw heap (mound), hay bales, bucket, cage (door animated in world.ts), shed, cart, baskets
  const [sx, , sz] = STRAW4;
  // low, wide mound; emissive lift keeps the sun-side / shade-side split soft (it read as a hard grey + orange dome)
  const moundM = tex("farmMound3", () => strawTex(), { emissiveMap: strawTex(), color: "#6a4a22", emissive: new THREE.Color("#ffffff"), emissiveIntensity: 0.8 });
  b.add(new THREE.SphereGeometry(1, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2), moundM, new THREE.Matrix4().compose(V(sx, 0, sz), new THREE.Quaternion(), V(1.6, 0.5, 1.35)));
  for (const [x, z] of [[-6, -23], [-4.6, -23.4], [5.8, -24], [-9, -9.4], [8.8, -8]] as const) b.add(boxGeo(V(O4 + x - 0.55, 0, z - 0.4), V(O4 + x + 0.55, 0.7, z + 0.4), 1), strawM);
  const [bx, , bz] = BUCKET4;
  b.add(new THREE.CylinderGeometry(0.28, 0.23, 0.42, 16), lam("bucket", () => ({ color: "#7a8a9a" })), new THREE.Matrix4().makeTranslation(bx, 0.21, bz));
  const [cgx, , cgz] = CAGE4;
  for (const [dx, dz] of [[-0.55, -0.4], [0.55, -0.4], [-0.55, 0.4], [0.55, 0.4]] as const) b.add(boxGeo(V(cgx + dx - 0.025, 0, cgz + dz - 0.025), V(cgx + dx + 0.025, 0.8, cgz + dz + 0.025), 1), col("#4a4f58"));
  b.add(boxGeo(V(cgx - 0.58, 0.78, cgz - 0.43), V(cgx + 0.58, 0.82, cgz + 0.43), 1), col("#4a4f58")); b.add(boxGeo(V(cgx - 0.58, 0, cgz - 0.43), V(cgx + 0.58, 0.04, cgz + 0.43), 1), col("#4a4f58"));
  b.add(quad(V(cgx - 0.55, 0.04, cgz - 0.4), V(cgx + 0.55, 0.04, cgz - 0.4), V(cgx + 0.55, 0.78, cgz - 0.4), V(cgx - 0.55, 0.78, cgz - 0.4), 2.2, 1.6), wire);
  b.add(quad(V(cgx - 0.55, 0.04, cgz + 0.4), V(cgx - 0.55, 0.04, cgz - 0.4), V(cgx - 0.55, 0.78, cgz - 0.4), V(cgx - 0.55, 0.78, cgz + 0.4), 1.6, 1.6), wire);
  b.add(quad(V(cgx + 0.55, 0.04, cgz - 0.4), V(cgx + 0.55, 0.04, cgz + 0.4), V(cgx + 0.55, 0.78, cgz + 0.4), V(cgx + 0.55, 0.78, cgz - 0.4), 1.6, 1.6), wire);
  // shed at the back with a thatched roof
  b.add(boxGeo(V(O4 - 6, 0, -31), V(O4 + 6, 3.0, -26), 2), wood);
  b.add(quad(V(O4 - 6.6, 2.8, -25.4), V(O4 + 6.6, 2.8, -25.4), V(O4 + 6.6, 4.8, -28.5), V(O4 - 6.6, 4.8, -28.5), 6, 3), strawM);
  b.add(quad(V(O4 + 6.6, 2.8, -31.6), V(O4 - 6.6, 2.8, -31.6), V(O4 - 6.6, 4.8, -28.5), V(O4 + 6.6, 4.8, -28.5), 6, 3), strawM);
  prop(b, kit, "cart", O4 + 3.6, 0, 3.8, 1.3, 0.5);
  for (const [x, z, h, k] of [[-12, -40, 9, "tree_oak"], [14, -38, 9, "tree_fat"], [24, -20, 8, "tree_default"], [-26, -24, 9, "tree_oak"], [-18, 6, 8, "tree_fat"], [20, 8, 9, "tree_oak"], [0, -60, 10, "tree_oak"], [-40, -50, 12, "tree_oak"]] as const) prop(b, kit, k, O4 + x, 0, z, h, x);
  void r;
  b.build(g, false);
  // RATS sign over the gate (unlit painted board, hand-lettered)
  const rats = signBoard("rats", 900, 320, "#2f5a3e", "#f2e6c8", ["RATS"], "'Comic Sans MS', 'Segoe Print', cursive", "#5a3a22");
  board(g, rats, O4, 2.5, 0.02, 2.4, 0.86, 0);
  // cage door (hinged on the left edge, swings open)
  const door = new THREE.Group(); door.position.set(cgx + 0.55, 0, cgz + 0.4);
  const dm = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.74), new THREE.MeshLambertMaterial({ map: wireTex(), alphaTest: 0.5, side: THREE.DoubleSide })); dm.position.set(-0.55, 0.41, 0); door.add(dm);
  const df = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.04, 0.04), col("#4a4f58")); df.position.set(-0.55, 0.8, 0); door.add(df);
  g.add(door); g.userData.cageDoor = door;
  void [hutchRoofKeep];
  return g;
};
const hutchRoofKeep = brick;
void [rep, flatQ, tri, shaftTex, planksHD];
