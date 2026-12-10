// Sets and the jet of "The Jet That Ran Out of Fuel". Five groups far apart in one three.js scene (x offsets in story.ts):
//   sky (cloud deck), cockpit (dark box with a windscreen), apron (concrete, hangar, fuel truck, parked jet),
//   field (the old air base: grass, runway, tents, flags, red race car, picnic blanket), pastel (glider flashback).
// Insert cards (gauges, posters, clipboards) and the crowd are cards drawn in cast.ts / cards.ts.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Batch, boxGeo, V, lam, quad } from "./build";
import { ctex, rep } from "./paint";
import { NOINK } from "./ink";
import { OX, FIELD_Z, lineY } from "./story";

const flatQ = (x0: number, x1: number, z0: number, z1: number, y: number, u: number, v: number) =>
  quad(V(x0, y, z1), V(x1, y, z1), V(x1, y, z0), V(x0, y, z0), u, v);
const col = (c: string) => lam("c" + c, () => ({ color: c }));
const tex = (key: string, make: () => THREE.Texture, extra: THREE.MeshLambertMaterialParameters = {}) => lam(key, () => ({ map: make(), ...extra }));
const cyl = (b: Batch, mat: THREE.Material, x: number, y0: number, y1: number, z: number, r: number, seg = 12) =>
  b.add(new THREE.CylinderGeometry(r, r, y1 - y0, seg).translate(0, (y1 - y0) / 2, 0), mat, new THREE.Matrix4().makeTranslation(x, y0, z));

// ---------------- the jet ----------------
export type JetParts = { group: THREE.Group; gearMain: THREE.Group[]; gearNose: THREE.Group; turbine: THREE.Group; hatch: THREE.Group };
/** plain white tube, grey stripe, no markings. Nose toward -z, length 29, belly at y = -1.7, wheels reach y = -4.05. */
export const makeJet = (): JetParts => {
  const group = new THREE.Group();
  const white = lam("jetWhiteDS", () => ({ color: "#f6f8fa", side: THREE.DoubleSide })), grey = lam("jetGreyDS", () => ({ color: "#8e96a0", side: THREE.DoubleSide })), dark = col("#1e2636"), tire = col("#262a32"), steel = col("#aab2bc");
  const b = new Batch();
  // fuselage (lathe around Y, then Y -> -z)
  const prof: THREE.Vector2[] = [[0.02, -15], [0.35, -14.6], [0.8, -13.4], [1.25, -11.6], [1.62, -9.4], [1.72, -7.6], [1.72, 8.6], [1.64, 10.0], [1.45, 11.4], [1.1, 12.6], [0.6, 13.5], [0.02, 14.1]].map(([r, y]) => new THREE.Vector2(r, y));
  b.add(new THREE.LatheGeometry(prof, 28).rotateX(-Math.PI / 2), white);
  // wings: swept slabs
  const slab = (pts: [number, number][], y1: number, th: number) => {
    const P = (i: number, y: number) => V(pts[i][0], y, pts[i][1]);
    return mergeGeometries([quad(P(0, y1), P(1, y1), P(2, y1), P(3, y1)), quad(P(3, y1 - th), P(2, y1 - th), P(1, y1 - th), P(0, y1 - th))], false);
  };
  for (const sx of [-1, 1]) {
    b.add(slab([[sx * 1.3, -2.4], [sx * 13.6, 4.2], [sx * 13.6, 6.0], [sx * 1.3, 3.4]], -0.55, 0.34), white);
    b.add(slab([[sx * 1.0, 11.2], [sx * 6.4, 14.2], [sx * 6.4, 15.0], [sx * 1.0, 13.8]], 0.5, 0.22), white);
    // winglet tip
    b.add(boxGeo(V(sx * 13.5, -0.55, 4.6), V(sx * 13.7, 1.0, 5.9)), white);
    // engines
    const ex = sx * 5.2;
    b.add(new THREE.CylinderGeometry(1.05, 0.95, 4.2, 18).rotateX(Math.PI / 2), white, new THREE.Matrix4().makeTranslation(ex, -1.9, 0.4));
    b.add(new THREE.CircleGeometry(0.88, 18), dark, new THREE.Matrix4().makeTranslation(ex, -1.9, -1.72));
    b.add(boxGeo(V(ex - 0.12, -1.0, -0.2), V(ex + 0.12, -0.5, 1.6)), white);
    // grey stripe + windows
    b.add(boxGeo(V(sx * 1.70, -0.15, -8), V(sx * 1.76, 0.2, 9)), grey);
    for (let i = 0; i < 26; i++) b.add(boxGeo(V(sx * 1.70, 0.45, -7.5 + i * 0.62), V(sx * 1.77, 0.78, -7.5 + i * 0.62 + 0.28)), dark);
  }
  // cockpit windscreen + door hint
  b.add(boxGeo(V(-0.95, 0.5, -12.1), V(0.95, 0.95, -11.5)), dark);
  // tail fin (shape x = forward coordinate -> world -z)
  const finM = lam("jetFinDS", () => ({ color: "#9aa4b2", side: THREE.DoubleSide }));
  for (const fx of [-0.15, 0.15]) b.add(quad(V(fx, 1.2, 8.2), V(fx, 7.2, 13.0), V(fx, 7.2, 14.7), V(fx, 1.2, 14.3)), finM);
  b.add(quad(V(-0.15, 7.2, 13.0), V(0.15, 7.2, 13.0), V(0.15, 7.2, 14.7), V(-0.15, 7.2, 14.7)), finM);
  b.build(group, false);
  group.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.castShadow = false; m.receiveShadow = true; } });
  // gear groups hang from the attach point, scale.y = extension
  const gear = (x: number, z: number, len: number, wheels: number) => {
    const g = new THREE.Group(); g.position.set(x, -1.6, z);
    const gb = new Batch();
    gb.add(new THREE.CylinderGeometry(0.11, 0.11, len, 8), steel, new THREE.Matrix4().makeTranslation(0, -len / 2, 0));
    for (let i = 0; i < wheels; i++) {
      const wx = (i - (wheels - 1) / 2) * 0.62;
      gb.add(new THREE.CylinderGeometry(0.52, 0.52, 0.34, 14).rotateZ(Math.PI / 2), tire, new THREE.Matrix4().makeTranslation(wx, -len - 0.02, 0));
      gb.add(new THREE.CylinderGeometry(0.22, 0.22, 0.38, 10).rotateZ(Math.PI / 2), steel, new THREE.Matrix4().makeTranslation(wx, -len - 0.02, 0));
    }
    gb.build(g, false);
    group.add(g);
    return g;
  };
  const gearMain = [gear(-2.5, 1.6, 1.9, 2), gear(2.5, 1.6, 1.9, 2)];
  const gearNose = gear(0, -9.2, 1.9, 2);
  // belly hatch + wind turbine (pole with a two-bladed propeller)
  const hatch = new THREE.Group(); hatch.position.set(0, -1.68, 3.5);
  const hb = new Batch(); hb.add(boxGeo(V(-0.6, -0.08, 0), V(0.6, 0.0, 1.5)), grey); hb.build(hatch, false);
  group.add(hatch);
  const turbine = new THREE.Group(); turbine.position.set(0, -1.6, 4.3);
  const tb = new Batch(); tb.add(new THREE.CylinderGeometry(0.1, 0.1, 1.2, 8), steel, new THREE.Matrix4().makeTranslation(0, -0.6, 0));
  tb.build(turbine, false);
  const prop = new THREE.Group(); prop.position.set(0, -1.25, -0.2); prop.name = "prop";
  const pb = new Batch(); pb.add(boxGeo(V(-0.9, -0.09, -0.04), V(0.9, 0.09, 0.04)), steel); pb.add(boxGeo(V(-0.09, -0.9, -0.04), V(0.09, 0.9, 0.04)), steel);
  pb.add(new THREE.SphereGeometry(0.2, 10, 8), dark); pb.build(prop, false);
  turbine.add(prop);
  group.add(turbine);
  return { group, gearMain, gearNose, turbine, hatch };
};

// ---------------- sky ----------------
const cloudDeck = () => ctex("cloudDeckG", 1024, 1024, (g, r) => {
  g.fillStyle = "#e7ecf6"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 160; i++) {
    const x = r() * 1024, y = r() * 1024, rx = 40 + r() * 90, ry = rx * (0.4 + r() * 0.3), k = r();
    for (const [dx, dy] of [[0, 0], [1024, 0], [-1024, 0], [0, 1024], [0, -1024]] as const) {
      g.fillStyle = k < 0.3 ? "#cfd8ee" : k < 0.75 ? "#f4f6fb" : "#ffffff";
      g.beginPath(); g.ellipse(x + dx, y + dy, rx, ry, 0, 0, Math.PI * 2); g.fill();
    }
  }
});
export const buildSky = (R: THREE.Group) => {
  const g = new THREE.Group(); R.add(g);
  const b = new Batch();
  const gg = new THREE.PlaneGeometry(12000, 12000); gg.rotateX(-Math.PI / 2); gg.translate(OX.sky, -90, 0);
  const u = gg.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 14, u.getY(i) * 14);
  b.add(gg, tex("deckMat", () => cloudDeck()));
  b.build(g, false);
  g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.layers.set(NOINK); m.castShadow = false; } });
  return g;
};

// ---------------- cockpit ----------------
const windscreenTex = () => ctex("windscreenG", 512, 256, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "#4a86d8"); gr.addColorStop(0.55, "#9cc0ee"); gr.addColorStop(0.62, "#f8c898"); gr.addColorStop(0.63, "#eef2fa"); gr.addColorStop(1, "#cfd8ee");
  g.fillStyle = gr; g.fillRect(0, 0, 512, 256);
  g.fillStyle = "#fff0c8"; g.beginPath(); g.arc(380, 150, 26, 0, Math.PI * 2); g.fill();
  for (let i = 0; i < 12; i++) { g.fillStyle = "rgba(255,255,255,0.9)"; g.beginPath(); g.ellipse(30 + i * 42, 175 + (i % 3) * 14, 40, 12, 0, 0, Math.PI * 2); g.fill(); }
});
export const buildCockpit = (R: THREE.Group) => {
  const g = new THREE.Group(); R.add(g);
  const b = new Batch(), x0 = OX.cockpit;
  const wall = col("#3a4258"), dk = col("#232a3a"), floor = col("#1c2230"), trim = col("#5a6478");
  b.add(boxGeo(V(x0 - 3.2, -0.2, -4.4), V(x0 + 3.2, 0, 8)), floor);
  b.add(boxGeo(V(x0 - 3.3, -0.2, -4.6), V(x0 - 3.1, 3.4, 8)), wall);
  b.add(boxGeo(V(x0 + 3.1, -0.2, -4.6), V(x0 + 3.3, 3.4, 8)), wall);
  b.add(boxGeo(V(x0 - 3.3, 3.2, -4.6), V(x0 + 3.3, 3.4, 8)), dk);
  // back wall with a windscreen opening (window plane drawn in front)
  b.add(boxGeo(V(x0 - 3.3, -0.2, -4.7), V(x0 - 2.0, 3.4, -4.4)), dk);
  b.add(boxGeo(V(x0 + 2.0, -0.2, -4.7), V(x0 + 3.3, 3.4, -4.4)), dk);
  b.add(boxGeo(V(x0 - 2.1, -0.2, -4.7), V(x0 + 2.1, 0.9, -4.4)), dk);
  b.add(boxGeo(V(x0 - 2.1, 2.9, -4.7), V(x0 + 2.1, 3.4, -4.4)), dk);
  b.add(boxGeo(V(x0 - 0.06, 0.9, -4.42), V(x0 + 0.06, 2.9, -4.3)), trim);
  // low console between the camera and the crew (hides waists), dials painted on the front by cast.ts cards
  // seat backs
  b.add(boxGeo(V(x0 - 1.5, 0, -1.2), V(x0 - 0.6, 1.5, -0.9)), col("#4a3a42"));
  b.add(boxGeo(V(x0 + 0.6, 0, -1.2), V(x0 + 1.5, 1.5, -0.9)), col("#4a3a42"));
  b.build(g);
  const win = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 2.0), new THREE.MeshBasicMaterial({ map: windscreenTex(), toneMapped: false, fog: false }));
  win.position.set(x0, 1.9, -4.35); win.layers.set(NOINK); g.add(win);
  // warm lamp pool on the ceiling
  const lamp = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.4), new THREE.MeshBasicMaterial({ map: ctex("lampPool", 128, 128, (c) => { const gr = c.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,196,120,0.9)"); gr.addColorStop(1, "rgba(255,196,120,0)"); c.fillStyle = gr; c.fillRect(0, 0, 128, 128); }), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  lamp.position.set(x0 + 0.2, 3.05, 0.5); lamp.rotation.x = Math.PI / 2; lamp.layers.set(NOINK); g.add(lamp);
  return g;
};

// ---------------- apron ----------------
export const buildApron = (R: THREE.Group) => {
  const g = new THREE.Group(); R.add(g);
  const b = new Batch(), x0 = OX.apron;
  const conc = ctex("concG", 512, 512, (c, r) => { c.fillStyle = "#b9bdc2"; c.fillRect(0, 0, 512, 512); c.strokeStyle = "#9ea3aa"; c.lineWidth = 3; c.strokeRect(0, 0, 512, 512); for (let i = 0; i < 60; i++) { c.fillStyle = r() < 0.5 ? "#c4c8cc" : "#b0b4ba"; c.fillRect(r() * 512, r() * 512, 30 + r() * 40, 14); } });
  const gg = new THREE.PlaneGeometry(1000, 1000); gg.rotateX(-Math.PI / 2); gg.translate(x0, -0.02, -100);
  const gu = gg.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < gu.count; i++) gu.setXY(i, gu.getX(i) * 120, gu.getY(i) * 120);
  b.add(gg, tex("concMat", () => conc));
  // taxi lines
  b.add(flatQ(x0 - 60, x0 + 60, -9.2, -8.9, 0.01, 1, 1), col("#f2c230"));
  // hangar
  b.add(boxGeo(V(x0 - 30, 0, -52), V(x0 + 8, 15, -30)), col("#c4cdd8"));
  b.add(boxGeo(V(x0 - 28, 0, -30.05), V(x0 - 2, 11, -29.9)), col("#4a5668"));
  b.add(boxGeo(V(x0 - 28, 11, -30.05), V(x0 - 2, 11.5, -29.9)), col("#f2c230"));
  b.add(boxGeo(V(x0 - 31, 15, -53), V(x0 + 9, 16.2, -29)), col("#8a95a6"));
  // fuel truck (left)
  const tx = x0 - 9, tz = -8;
  b.add(boxGeo(V(tx + 3.2, 0.6, tz - 1.3), V(tx + 5.4, 3.0, tz + 1.3)), col("#f2c230"));
  b.add(boxGeo(V(tx + 4.2, 1.9, tz - 1.35), V(tx + 5.45, 2.8, tz + 1.35)), col("#bfe4f6"));
  b.add(boxGeo(V(tx - 5.4, 0.6, tz - 1.3), V(tx + 3.1, 1.0, tz + 1.3)), col("#555c68"));
  b.add(new THREE.CylinderGeometry(1.5, 1.5, 8.0, 20).rotateZ(Math.PI / 2), col("#d8dee6"), new THREE.Matrix4().makeTranslation(tx - 1.2, 2.5, tz));
  b.add(boxGeo(V(tx - 5.2, 2.0, tz + 1.42), V(tx + 2.8, 2.45, tz + 1.5)), col("#c8473a"));
  for (const wx of [tx - 4, tx - 1.4, tx + 4.2]) for (const wz of [tz - 1.4, tz + 1.4]) b.add(new THREE.CylinderGeometry(0.62, 0.62, 0.4, 14).rotateX(Math.PI / 2), col("#23262e"), new THREE.Matrix4().makeTranslation(wx, 0.62, wz));
  // hose on the ground
  const hose: THREE.Vector3[] = []; for (let i = 0; i <= 20; i++) hose.push(V(tx - 1 + i * 0.9, 0.14, tz + 1.8 + 1.6 * Math.sin(i * 0.5)));
  b.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(hose), 40, 0.12, 6), col("#1f2430"));
  // crates and cones
  for (const [cx, cz] of [[x0 + 14, -6], [x0 + 16, -5], [x0 - 20, -3]] as const) b.add(new THREE.ConeGeometry(0.4, 0.9, 12).translate(0, 0.45, 0), col("#f08a2c"), new THREE.Matrix4().makeTranslation(cx, 0, cz));
  b.build(g);
  return g;
};

// ---------------- field (old air base) ----------------
const grassTex = (key: string, a: string, c: string, d: string) => ctex(key, 512, 512, (g, r) => {
  g.fillStyle = a; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 700; i++) { g.fillStyle = r() < 0.5 ? c : d; g.fillRect(r() * 512, r() * 512, 3 + r() * 6, 8 + r() * 18); }
});
export const buildField = (R: THREE.Group) => {
  const g = new THREE.Group(); R.add(g);
  const b = new Batch(), x0 = OX.field;
  const gg = new THREE.PlaneGeometry(12000, 12000); gg.rotateX(-Math.PI / 2); gg.translate(x0, -0.05, -300);
  const gu = gg.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < gu.count; i++) gu.setXY(i, gu.getX(i) * 700, gu.getY(i) * 700);
  b.add(gg, tex("fieldGrass", () => grassTex("fieldGrassT", "#78ae4e", "#6a9c42", "#88ba5a")));
  // runway: z +80 .. -760, width 42
  const asph = tex("asph", () => ctex("asphT", 256, 256, (c, r) => { c.fillStyle = "#59606c"; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 300; i++) { c.fillStyle = r() < 0.5 ? "#626a76" : "#50565f"; c.fillRect(r() * 256, r() * 256, 3, 3); } }));
  b.add(flatQ(x0 - 21, x0 + 21, -760, 80, 0.08, 6, 220), asph);
  b.add(flatQ(x0 - 21, x0 - 20.4, -760, 80, 0.095, 1, 1), col("#f4f4f0")); b.add(flatQ(x0 + 20.4, x0 + 21, -760, 80, 0.095, 1, 1), col("#f4f4f0"));
  for (let z = 60; z > -740; z -= 20) b.add(flatQ(x0 - 0.5, x0 + 0.5, z - 9, z, 0.1, 1, 1), col("#f4f4f0"));
  for (let i = 0; i < 8; i++) b.add(flatQ(x0 - 17 + i * 4.4, x0 - 15.4 + i * 4.4, 54, 74, 0.1, 1, 1), col("#f4f4f0"));
  // cross taxiway to the race area
  b.add(flatQ(x0 + 21, x0 + 90, -139, -111, 0.08, 6, 10), asph);
  // old brick hangar and a control hut near the threshold
  b.add(boxGeo(V(x0 - 90, 0, -70), V(x0 - 60, 10, -40)), col("#b98a6a")); b.add(boxGeo(V(x0 - 91, 10, -71), V(x0 - 59, 11.5, -39)), col("#7a5a4a"));
  b.add(boxGeo(V(x0 + 60, 0, -110), V(x0 + 72, 6, -98)), col("#d8d0c0"));
  // race area (z about -190): tents, flags, pit boxes
  const tent = (x: number, z: number, c1: string, w: number) => {
    b.add(boxGeo(V(x - w / 2, 0, z - w / 2), V(x + w / 2, 2.6, z + w / 2)), col(c1));
    b.add(new THREE.ConeGeometry(w * 0.78, 2.0, 4).rotateY(Math.PI / 4).translate(0, 3.6, 0), col(c1 === "#f4f4f0" ? "#e0392f" : "#f4f4f0"), new THREE.Matrix4().makeTranslation(x, 0, z));
  };
  tent(x0 + 60, -150, "#f4f4f0", 9); tent(x0 + 72, -157, "#e0392f", 9); tent(x0 + 49, -161, "#3b6fb5", 8); tent(x0 + 86, -149, "#f4f4f0", 9);
  for (const [fx, fz, fc] of [[x0 + 24, -105, "#e0392f"], [x0 + 24, -135, "#ffd84a"], [x0 + 24, -165, "#3b6fb5"], [x0 + 24, -120, "#f4f4f0"]] as const) {
    cyl(b, col("#c4cad2"), fx, 0, 7, fz, 0.1, 8);
    b.add(quad(V(fx, 7, fz), V(fx + 2.4, 6.9, fz + 0.2), V(fx + 2.4, 5.7, fz + 0.2), V(fx, 5.8, fz)), col(fc));
    b.add(quad(V(fx, 5.8, fz), V(fx + 2.4, 5.7, fz + 0.2), V(fx + 2.4, 6.9, fz + 0.2), V(fx, 7, fz)), col(fc));
  }
  // red race car (boxes)
  const car = (cx: number, cz: number) => {
    b.add(boxGeo(V(cx - 1.0, 0.35, cz - 2.2), V(cx + 1.0, 0.95, cz + 2.4)), col("#e0392f"));
    b.add(boxGeo(V(cx - 0.55, 0.95, cz - 0.2), V(cx + 0.55, 1.5, cz + 1.2)), col("#f4f4f0"));
    b.add(boxGeo(V(cx - 1.25, 0.5, cz + 2.0), V(cx + 1.25, 0.65, cz + 2.9)), col("#262a32"));
    b.add(boxGeo(V(cx - 1.0, 0.9, cz - 2.9), V(cx + 1.0, 1.0, cz - 2.2)), col("#262a32"));
    for (const [wx, wz] of [[-1.15, -1.5], [1.15, -1.5], [-1.15, 1.6], [1.15, 1.6]] as const) b.add(new THREE.CylinderGeometry(0.46, 0.46, 0.45, 14).rotateZ(Math.PI / 2), col("#1c1e24"), new THREE.Matrix4().makeTranslation(cx + wx, 0.46, cz + wz));
  };
  car(x0 + 30, -140); car(x0 + 36, -150);
  // picnic blanket (checked) + chair
  const blanket = ctex("blanketG", 128, 128, (c) => { c.fillStyle = "#e0392f"; c.fillRect(0, 0, 128, 128); c.fillStyle = "#f4f4f0"; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) c.fillRect(i * 32, j * 32, 32, 32); });
  b.add(flatQ(x0 + 27, x0 + 30.5, -118, -114.6, 0.12, 1, 1), tex("blanketMat", () => blanket));
  // dotted glide line to the runway
  for (let z = 70; z < 420; z += 10) b.add(new THREE.SphereGeometry(0.9, 8, 6), col("#ffd84a"), new THREE.Matrix4().makeTranslation(x0, lineY(z), z));
  // distant hills
  for (const [hx, hz, hr, hc] of [[-420, -900, 260, "#6a9a58"], [260, -950, 300, "#5f8f52"], [700, -800, 240, "#78a862"], [-900, -400, 280, "#6a9a58"], [1000, -500, 250, "#5f8f52"]] as const)
    b.add(new THREE.SphereGeometry(hr, 20, 10).scale(1, 0.28, 1), col(hc), new THREE.Matrix4().makeTranslation(x0 + hx, -hr * 0.04, hz));
  b.build(g, false);
  return g;
};

// ---------------- pastel glider field ----------------
export const buildPastel = (R: THREE.Group) => {
  const g = new THREE.Group(); R.add(g);
  const b = new Batch(), x0 = OX.pastel;
  const gg = new THREE.PlaneGeometry(6000, 6000); gg.rotateX(-Math.PI / 2); gg.translate(x0, -120, -300);
  const gu = gg.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < gu.count; i++) gu.setXY(i, gu.getX(i) * 300, gu.getY(i) * 300);
  b.add(gg, tex("pastelGrass", () => grassTex("pastelGrassT", "#b6dca0", "#a8d492", "#c4e6ae")));
  for (let i = 0; i < 14; i++) b.add(new THREE.SphereGeometry(240, 18, 10).scale(1, 0.22, 1), col(["#b2d89c", "#c6e2a8", "#d6e8b0"][i % 3]), new THREE.Matrix4().makeTranslation(x0 - 900 + i * 150, -150, -700 - (i % 4) * 90));
  b.build(g, false);
  return g;
};
void rep; void FIELD_Z;
