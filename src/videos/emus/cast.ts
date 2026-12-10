// Cast of "The Army That Lost to Emus" as lit flat sprites in the 3D world (same card machinery as the Track A prototype).
// Each frame every character asks for a drawing (a key + a draw call); the pool keeps one canvas per distinct drawing.
// Characters are yaw-only billboards shaded by cardShade(); insert cards are unlit cards, all on the NOINK layer.
import * as THREE from "three";
import { Pen, bodyFront, bodySide, INK, Outfit, Expr, FrontOpts, SideOpts } from "./toon";
import { FPS, SHOTS, clamp01, OX, truckX17, lin, smooth } from "./story";
import type { Light } from "./story";
import { emuSide, emuFront, emuTop, gun, barrels, crate, truck, board, priceBoard, paperStamp, calendar, report, bullets, telegram, poster, wheat, pile, dam, disc, gunPart, ten, spark, dust, sweat, question, feather } from "./cards";
import { NOINK } from "./ink";
import { cardShade, blobMaterial, CARD_K } from "./cardshade";

// ---------------- canvas pool ----------------
type Entry = { cv: HTMLCanvasElement; tex: THREE.CanvasTexture; w: number; h: number };
export type Req = { key: string; w: number; h: number; k: number; draw: (p: Pen) => void; tex?: THREE.CanvasTexture };
const makeEntry = (w: number, h: number): Entry => {
  const cv = document.createElement("canvas");
  cv.width = w; cv.height = h;
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return { cv, tex, w, h };
};
export class Pool {
  private live = new Map<string, Entry>();
  private free: Entry[] = [];
  private reqs: Req[] = [];
  req(key: string, w: number, h: number, k: number, draw: (p: Pen) => void) {
    const r: Req = { key: `${w}x${h}|${key}`, w, h, k, draw };
    this.reqs.push(r);
    return r;
  }
  flush() {
    const want = new Map<string, Req[]>();
    for (const r of this.reqs) { const l = want.get(r.key); if (l) l.push(r); else want.set(r.key, [r]); }
    for (const [key, e] of this.live) if (!want.has(key)) { this.live.delete(key); this.free.push(e); }
    for (const [key, rs] of want) {
      let e = this.live.get(key);
      if (!e) {
        const r = rs[0], i = this.free.findIndex((x) => x.w === r.w && x.h === r.h);
        e = i >= 0 ? this.free.splice(i, 1)[0] : makeEntry(r.w, r.h);
        const g = e.cv.getContext("2d")!;
        g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, e.w, e.h); g.setTransform(r.k, 0, 0, r.k, 0, 0);
        r.draw(new Pen(g));
        e.tex.needsUpdate = true;
        this.live.set(key, e);
      }
      for (const r of rs) r.tex = e.tex;
    }
    this.reqs = [];
  }
}

// ---------------- sprite meshes ----------------
const blank = (() => { const c = document.createElement("canvas"); c.width = c.height = 2; return new THREE.CanvasTexture(c); })();
export const SU = 0.00216; // metres per design unit: 1000 units = 2.16 m
export const SU_SWING = 2.3 / 1830; // swing canvas: rope of 1830 units = 2.3 m
export const BODY = (() => { const g = new THREE.PlaneGeometry(600 * SU, 1000 * SU); g.translate(0, (975 - 500) * SU, 0); return g; })();
const CARD = new THREE.PlaneGeometry(1, 1);
/** world roots that hold actors (to find the scene's sun when world.ts does not pass it) */
const ROOTS = new Set<THREE.Object3D>();

/** lit flat character: cardShade() material, receives shadows (dims to the bright floor only), casts its silhouette
 *  when world.ts says so (golden). Drawn after the contact blobs (renderOrder 1). */
export class Actor {
  mesh: THREE.Mesh; mat: THREE.MeshLambertMaterial; dmat: THREE.MeshDepthMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D, geo: THREE.BufferGeometry = BODY) {
    this.mat = cardShade(new THREE.MeshLambertMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide }));
    this.mat.alphaToCoverage = false; // A2C + MSAA left 1 px sky-depth seams on blurred far cards (POST)
    this.dmat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mesh = new THREE.Mesh(geo, this.mat);
    this.mesh.customDepthMaterial = this.dmat;
    // rim width is in output pixels: tell the card shader the render height (1920 = 1080 x 1920 frame)
    this.mesh.onBeforeRender = (r) => { const rt = r.getRenderTarget(); CARD_K.uPx.value = (rt ? rt.height : r.domElement.height) / 1920; };
    this.mesh.castShadow = false; this.mesh.receiveShadow = true; this.mesh.visible = false;
    this.mesh.rotation.order = "YXZ"; this.mesh.renderOrder = 1; this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
    ROOTS.add(parent);
  }
  bind() { const t = this.r?.tex; if (t) { this.mat.map = t; this.dmat.map = t; } }
}
/** unlit effect card: hard cut-out (ink drawings), soft see-through (dust, mist) or a multiply ground blob */
export class Fx {
  mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; soft: THREE.MeshBasicMaterial; blob: THREE.MeshBasicMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D) {
    this.mat = new THREE.MeshBasicMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mat.alphaToCoverage = false; // A2C + MSAA left 1 px sky-depth seams on blurred far cards (POST)
    this.soft = new THREE.MeshBasicMaterial({ map: blank, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    this.blob = blobMaterial(blank);
    this.mesh = new THREE.Mesh(CARD, this.mat);
    this.mesh.visible = false; this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
  }
  use(soft: boolean) { this.mesh.material = soft ? this.soft : this.mat; }
  bind() {
    const t = this.r?.tex;
    if (!t) return;
    if (this.r!.key.includes("|blob|")) {
      // no mipmaps: at grazing views the mip chain averages the blob with its white surround and it fades out
      if (t.generateMipmaps) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.needsUpdate = true; }
      this.blob.map = t; this.mesh.material = this.blob; this.mesh.renderOrder = 0.5;
    }
    else {
      // a pooled canvas may have been a blob (mipmaps off) in an earlier use: restore the default so the texture state is a function of the card only
      if (!t.generateMipmaps) { t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.needsUpdate = true; }
      this.mat.map = t; this.soft.map = t; this.mesh.renderOrder = 0;
    }
  }
}

// ---------------- placements ----------------
export type Place = {
  key: string; draw: (p: Pen) => void; x: number; y: number; z: number;
  scale?: number; mirror?: boolean; yaw?: number; geo?: "body" | "rat"; roll?: number; size?: [number, number, number];
};
export type FxPlace = { key: string; cw: number; ch: number; draw: (p: Pen) => void; x: number; y: number; z: number; w: number; h: number; flat?: boolean; rot?: number; soft?: boolean; billboardYaw?: boolean };
/** sun = world direction TOWARD the sun (optional: when absent the scene's shadow-casting light is used) */
export type CamInfo = { pos: THREE.Vector3; right: THREE.Vector3; fwd: THREE.Vector3; up: THREE.Vector3; sun?: THREE.Vector3; fov: number; D: number };
export type Stage = { places: Place[]; fx: FxPlace[] };

const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const q = (v: number, n = 120) => Math.round(v * n) / n;
const seedOf = (i: number) => ((i * 5 + 3) % 7) + 1;
/** drawing resolution by distance: [canvas w, h, scale from the 600 x 1000 design]; sized for the 1440 x 2560 final */
const tier = (d: number): [number, number, number] =>
  d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : [240, 400, 0.4];

// ---------------- light ----------------
const SUN = new THREE.Vector3(0.5, 0.75, -0.4).normalize();
const tmp = new THREE.Vector3();
let LN: Light = "plain";
const sunOf = (root: THREE.Object3D) => {
  let s: THREE.DirectionalLight | null = null;
  root.traverse((o) => { if (!s && o instanceof THREE.DirectionalLight && o.castShadow) s = o; });
  return s as THREE.DirectionalLight | null;
};
const findSun = (cam: CamInfo, out: THREE.Vector3) => {
  if (cam.sun) return out.copy(cam.sun).normalize();
  let best: THREE.DirectionalLight | null = null, err = Infinity;
  for (const r of ROOTS) {
    if (!r.parent) continue;
    const s = sunOf(r);
    if (!s) continue;
    const d = tmp.copy(s.target.position).sub(cam.pos), e = Math.abs(d.dot(cam.right)) / (d.length() || 1);
    if (e < err) { err = e; best = s; }
  }
  return best ? out.copy(best.position).sub(best.target.position).normalize() : out;
};
const light2D = (cam: CamInfo, mirror: boolean) => {
  const sx = SUN.dot(cam.right) * (mirror ? -1 : 1), sy = -SUN.y;
  return Math.round(Math.atan2(sy, sx) / (Math.PI / 4)) * (Math.PI / 4);
};

// ---------------- life: blinks ----------------
const LID = [0.5, 1, 1, 0.5];
const lidAt = (t: number, i: number) => {
  const f = Math.round(t * FPS);
  let s = Math.round(-60 * hh(i, 9));
  for (let n = 0; s <= f && n < 400; n++) {
    const k = f - s;
    if (k >= 0 && k < 4) return LID[k];
    s += Math.round(15 + 54 * hh(i * 31 + n, 13));
  }
  return 0;
};
const fkey = (o: object) => JSON.stringify(o, (_k, v) => (typeof v === "number" ? q(v) : v));

export type Who = { i: number; o: Outfit; okey: string };
const person = (cam: CamInfo, who: Who, x: number, y: number, z: number, view: { side: boolean; mirror: boolean }, fo: FrontOpts, so: SideOpts, scale = 1): Place => {
  const d = cam.pos.distanceTo(tmp.set(x, y + 1.2 * scale, z)) / scale;
  const [w, h, k] = tier(d);
  const mirror = view.side && view.mirror, light = light2D(cam, mirror), seed = seedOf(who.i);
  const f2: FrontOpts = { ...fo, light, seed }, s2: SideOpts = { ...so, light, seed };
  const key = view.side ? `S|${who.okey}|${fkey(s2)}` : `F|${who.okey}|${fkey(f2)}`;
  // draw from the QUANTIZED options (the key's own JSON), never the raw ones: the pool shares a texture between all frames with
  // the same key, so the picture must be a pure function of the key (otherwise it depends on which frame drew it first)
  const fq: FrontOpts = JSON.parse(fkey(f2)), sq: SideOpts = JSON.parse(fkey(s2));
  return { key, x, y, z, scale, mirror, size: [w, h, k], draw: (p) => (view.side ? bodySide(p, who.o, sq) : bodyFront(p, who.o, fq)) };
};

// ---------------- stage helpers ----------------
let tNow = 0;
const stand = (expr: Expr, extra: FrontOpts = {}): FrontOpts => ({ mode: "stand", expr, ...extra });
const FARMER: Outfit = { jacket: "#4a78b8", pants: "#2f4a7a", boots: "#5a3b2a", hat: "cap", cap: "#8a6a48", buttons: "#e8c45a", collar: "#f4efe0" };
const farmerO = (i: number): Outfit => ({ ...FARMER, jacket: ["#4a78b8", "#b85a48", "#4a9a6a", "#c8a040", "#7a5ac9"][i % 5], cap: ["#8a6a48", "#6a5a3a", "#a08850"][i % 3], hat: i % 4 === 3 ? "tufts" : "cap", hair: ["#5a3b2a", "#2a2024", "#8a4a2a"][i % 3], build: i % 3 === 1 ? "stout" : "adult" });
const MAJOR: Outfit = { jacket: "#a89458", pants: "#6a5a3a", boots: INK, hat: "cap", cap: "#a89458", moustache: "#4a3020", buttons: "#e8c45a", belt: "#5a4a2a", build: "stout" };
const GUN1: Outfit = { jacket: "#9a8650", pants: "#6a5a3a", boots: INK, hat: "pith", belt: "#5a4a2a", buttons: "#d9c48a" };
const GUN2: Outfit = { ...GUN1, jacket: "#a08c58", skin: "#f5c9a0", moustache: "#6a4a2a" };
const MINISTER: Outfit = { jacket: "#8a8f98", pants: "#6a707a", boots: INK, hat: "slick", hair: "#8a8a90", collar: "#ffffff", bow: "#8a2a3e", buttons: "#d9dde0", build: "stout" };
const CLERK: Outfit = { jacket: "#5a7a5a", pants: "#3b3f52", boots: INK, hat: "hair", hair: "#5a3b2a", collar: "#ffffff" };
const W = {
  farm: { i: 1, o: FARMER, okey: "farm" } as Who, maj: { i: 2, o: MAJOR, okey: "maj" } as Who, g1: { i: 3, o: GUN1, okey: "g1" } as Who,
  g2: { i: 4, o: GUN2, okey: "g2" } as Who, min: { i: 5, o: MINISTER, okey: "min" } as Who, clk: { i: 6, o: CLERK, okey: "clk" } as Who,
};
const fm = (i: number): Who => ({ i: 10 + i, o: farmerO(i), okey: "fm" + i });
const FRONT = { side: false, mirror: false };
const tmpA = new THREE.Vector3();
const qu = (v: number, n = 24) => Math.round(clamp01(v) * n) / n;
const eo = (u: number) => 1 - (1 - clamp01(u)) ** 3;

/** screen point (sx, sy in 0..1 from the top left) at distance d in front of the lens, on the lens's own axes (roll included) */
const anchor = (cam: CamInfo, sx: number, sy: number, d: number, out = tmpA) => {
  const hh = d * Math.tan((cam.fov * Math.PI) / 360), hw = hh * 0.5625;
  return out.copy(cam.pos).addScaledVector(cam.fwd, d).addScaledVector(cam.right, (sx - 0.5) * 2 * hw).addScaledVector(cam.up, (0.5 - sy) * 2 * hh);
};
/** a character whose HEAD sits at screen (sx, sy); sc = size (1 = 2.16 m tall at the 3.6 m card distance, same screen size at any distance) */
const crew = (out: Stage, cam: CamInfo, who: Who, sx: number, sy: number, sc: number, fo: FrontOpts, dz = 0) => {
  const k = cam.D / 3.6, s2 = sc * k;
  const h = anchor(cam, sx, sy, cam.D + dz);
  const blink = lidAt(tNow, who.i);
  out.places.push(person(cam, who, h.x, h.y - 1.45 * s2, h.z, FRONT, { blink, ...fo }, {}, s2));
};
/** an unlit insert card at screen (sx, sy), width = wf x frame width, nearer than the crew by dz */
const hud = (out: Stage, cam: CamInfo, key: string, cw: number, ch: number, draw: (p: Pen) => void, sx: number, sy: number, wf: number, rot = 0, dz = -0.05, soft = false) => {
  const d = cam.D + dz, p = anchor(cam, sx, sy, d), hw = d * Math.tan((cam.fov * Math.PI) / 360) * 0.5625, w = wf * 2 * hw;
  out.fx.push({ key, cw, ch, draw, x: p.x, y: p.y, z: p.z, w, h: (w * ch) / cw, rot, soft });
};
const worldFx = (out: Stage, key: string, cw: number, ch: number, draw: (p: Pen) => void, x: number, y: number, z: number, w: number, soft = false, rot = 0, h = w) =>
  out.fx.push({ key, cw, ch, draw, x, y, z, w, h, rot, soft });
const scaled = (cw: number, design: number, fn: (p: Pen) => void) => (p: Pen) => { p.g.scale(cw / design, cw / design); fn(p); };

/** a character standing on the ground at (x, z) (world placement, for wide shots) */
const personAt = (out: Stage, cam: CamInfo, who: Who, x: number, z: number, sc: number, fo: FrontOpts) =>
  out.places.push(person(cam, who, x, 0, z, FRONT, { blink: lidAt(tNow, who.i), ...fo }, {}, sc));
/** emu card standing on the ground at (x, z); height hm metres; mirror = faces left */
const emuAt = (out: Stage, cam: CamInfo, x: number, z: number, hm: number, mirror: boolean, o: { mode: "stand" | "run" | "sit" | "step"; phase: number; blink?: boolean; tilt?: number; scarf?: boolean }, y = 0) => {
  const dist = cam.pos.distanceTo(tmpA.set(x, y + hm / 2, z)) / hm;
  const cw = dist < 5 ? 600 : dist < 16 ? 300 : 150, ch = (cw * 800) / 600, tl = Math.round((o.tilt ?? 0) / 4) * 4;
  const oq = { ...o, tilt: tl };
  worldFx(out, `em|${o.mode}|${o.phase}|${o.blink ? 1 : 0}|${tl}|${o.scarf ? 1 : 0}|${cw}`, cw, ch, scaled(cw, 600, (p) => emuSide(p, oq)), x, y + hm * 0.5, z, (mirror ? -1 : 1) * hm * 0.75, false, 0, hm);
};
const truckAt = (out: Stage, cam: CamInfo, x: number, z: number, wm: number, wob = 0, mirror = false) => {
  const dist = cam.pos.distanceTo(tmpA.set(x, wm * 0.3, z)) / wm, cw = dist < 4 ? 1000 : dist < 12 ? 500 : 250, ch = Math.round(cw * 0.56);
  const wq = Math.round(wob * 3) / 3;
  worldFx(out, `tk|${cw}|${wq}`, cw, ch, scaled(cw, 1000, (p) => truck(p, wq * 4)), x, wm * 0.28 + 0.05 + wob * 0.08, z, (mirror ? -1 : 1) * wm, false, 0, wm * 0.56);
};
const flockRidge = (out: Stage, cam: CamInfo, ox: number, n: number, spread: number, z0: number, depth: number, hm: number, f: number, tall = false) => {
  for (let i = 0; i < n; i++) {
    const x = ox + (hh(i, 1) - 0.5) * 2 * spread, z = z0 - hh(i, 2) * depth;
    emuAt(out, cam, x, z, hm * (0.9 + 0.2 * hh(i, 3)), hh(i, 4) > 0.5, { mode: "stand", phase: 0, tilt: 10 * Math.sin(f * 0.12 + i * 2.1), blink: Math.floor((f + i * 7) / 3) % 31 === 0 }, 0);
  }
  void tall;
};

/** everything with a face (and every card) in shot `id` at frame f */
export const stage = (id: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const t = f / FPS, s = SHOTS[id - 1], lt = (f - s.a) / FPS, k = (f - s.a);
  LN = s.light; tNow = t; findSun(cam, SUN);
  const sweatAt = (sx: number, sy: number, t0: number, w = 0.2) => { const u = (lt - t0) / 0.8; if (u > 0 && u < 1) hud(out, cam, `sweat|${qu(u, 16)}`, 240, 240, (p) => sweat(p, qu(u, 16)), sx, sy, w, 0, -0.1); };
  const qmark = (sx: number, sy: number, t0: number, w = 0.14) => { const u = (lt - t0) / 1.0; if (u > 0 && u < 1.6) hud(out, cam, `q|${qu(u, 12)}`, 240, 300, (p) => question(p, qu(u, 12)), sx, sy, w, 0, -0.1); };
  const OP = OX.plain, OF = OX.farm, OC = OX.camp;
  const phase = (i: number, step = 2) => (Math.floor(f / step) + i) % 4;
  const dustAt = (x: number, y: number, z: number, i: number, w = 2.2) => { const u = qu(((f + i * 3) % 10) / 10, 10); worldFx(out, `dust|${u}`, 300, 300, (p) => dust(p, u), x, y, z, w, true); };
  const gunRaise = (n: number) => ({ arms: { r: { at: [0.75, -0.95] as [number, number], bend: n } } });
  switch (id) {
    case 1: {
      crew(out, cam, W.g1, 0.09, 0.37, 0.5, stand("focus", { look: 1 }));
      crew(out, cam, W.maj, 0.25, 0.34, 0.53, stand("stern", { ...gunRaise(1) }));
      crew(out, cam, W.g2, 0.41, 0.37, 0.5, stand("focus"));
      hud(out, cam, "gun1", 800, 520, gun, 0.17, 0.77, 0.42, 0.05, -0.2);
      hud(out, cam, "gun2", 800, 520, gun, 0.45, 0.77, 0.42, 0.05, -0.2);
      const bl = Math.floor(f / 3) % 20 === 0;
      hud(out, cam, `tall|${bl}`, 600, 800, scaled(600, 600, (p) => emuSide(p, { mode: "stand", phase: 0, blink: bl, tilt: 3 * Math.sin(f * 0.1), scarf: true })), 0.77, 0.43, 0.56, 0, -0.3);
      flockRidge(out, cam, OP, 40, 21, -64, 12, 3.0, f);
      break;
    }
    case 2: {
      flockRidge(out, cam, OP, 44, 27, -64, 10, 3.2, f);
      for (let i = 0; i < 3; i++) personAt(out, cam, [W.g1, W.maj, W.g2][i], OP - 3.6 + 1.1 * i, -10, 0.8, stand("focus"));
      emuAt(out, cam, OP + 3 - 0.1 * k, -60, 3.6, true, { mode: "step", phase: 0, tilt: 6, blink: Math.floor(lt * 8) % 7 === 0 });
      dustAt(OP + 6, 1.5, -55, 3, 8);
      break;
    }
    case 3: {
      const gw = 0.62 + 0.1 * smooth(lt / 1.6), bl = lt > 0.5 && lt < 0.65 || lt > 1.3 && lt < 1.45;
      hud(out, cam, `front|${bl}`, 600, 1000, (p) => emuFront(p, { blink: bl, scarf: true, tilt: 0 }), 0.5, 0.47, gw);
      break;
    }
    case 4: {
      crew(out, cam, W.farm, 0.5, 0.27, 1.0, stand(lt < 1.5 ? "sad" : "nervous", { wave: lt > 0.4 && lt < 1.4 ? qu(Math.sin(lt * 7) * 0.5 + 0.5, 8) : 0 }));
      sweatAt(0.72, 0.2, 1.5);
      break;
    }
    case 5: {
      const w = qu((lt * 1.1) % 1, 90);
      hud(out, cam, `wh|${w}`, 800, 1000, (p) => wheat(p, w), 0.5, 0.44, 1.05);
      break;
    }
    case 6: {
      const stp = Math.min(4, Math.floor(lt / 0.3)), u = qu((lt % 0.3) / 0.3, 8), cr = Math.round(0.16 * smooth(lt / 1.2) * 40) / 40;
      hud(out, cam, `pb|${stp}|${u}|${cr}`, 900, 520, (p) => priceBoard(p, stp, u, cr), 0.44, 0.4, 0.78);
      crew(out, cam, W.farm, 0.88, 0.2, 0.4, stand(lt > 0.4 ? "shock" : "nervous"));
      sweatAt(0.88, 0.14, 0.4, 0.14);
      break;
    }
    case 7: {
      for (let i = 0; i < 50; i++) {
        const x = OF + (hh(i, 1) - 0.5) * 24, z = -48 + hh(i, 2) * 44 + 1.3 * k;
        if (z > 5) continue;
        emuAt(out, cam, x, z, 2.1 + 0.4 * hh(i, 3), hh(i, 4) > 0.5, { mode: "run", phase: phase(i) });
        if (i < 12) dustAt(x, 0.5, z - 0.2, i, 2.6);
      }
      crew(out, cam, W.farm, 0.87, 0.3, 0.36, stand(lt > 0.3 ? "shock" : "nervous"));
      break;
    }
    case 8: {
      for (let i = 0; i < 34; i++) {
        const x = OF + 14 - 0.6 * k + (hh(i, 1) - 0.5) * 22 - (i % 7) * 1.5, z = -2 - hh(i, 2) * 14;
        emuAt(out, cam, x, z, 2.1 + 0.3 * hh(i, 3), true, { mode: "run", phase: phase(i) });
        if (i < 10) dustAt(x + 0.6, 0.5, z - 0.2, i, 2.6);
      }
      break;
    }
    case 9: {
      for (let i = 0; i < 3; i++) {
        const sx = [0.2, 0.5, 0.8][i], w = Math.sin(lt * 9 + i * 1.7);
        crew(out, cam, fm(i), sx, 0.31 + 0.02 * (i % 2), 0.6, stand("shout", { wave: qu(w * 0.5 + 0.5, 8) }));
      }
      break;
    }
    case 10: {
      const st = (f - 483) / 20, fl = f >= 483 && f < 490 ? { col: "#6fd08a", k: 0.9 } : undefined;
      crew(out, cam, W.min, 0.5, 0.28, 1.0, stand(f < 483 ? "raise" : "stern", { raise: f < 483 ? 1 : 0, flood: fl }));
      hud(out, cam, `ps|ARMY|${qu(st, 8)}|${st >= 0 ? 1 : 0}`, 800, 700, (p) => paperStamp(p, "ARMY", st >= 0 ? clamp01(st) : -1, "PETITION"), 0.5, 0.79, 0.62);
      break;
    }
    case 11: {
      const z = lin(f, 500, 523, -34, -5.5), moving = f < 523;
      truckAt(out, cam, OC - 3.2, z, 5.6, moving ? Math.sin(f * 1.6) : 0, true);
      if (moving) dustAt(OC - 1, 0.7, z - 0.5, 1, 4);
      const pop = eo((f - 523) / 6);
      if (pop > 0) {
        crew(out, cam, W.maj, 0.2, 0.3, 0.62 * pop, stand("smug", { arms: { r: { at: [0.62, -1.0], bend: 1 } } }));
        crew(out, cam, W.g1, 0.5, 0.31, 0.58 * pop, stand("focus", { arms: { r: { at: [0.62, -1.0], bend: 1 } } }));
        crew(out, cam, W.g2, 0.8, 0.3, 0.58 * pop, stand("stern", { arms: { r: { at: [0.62, -1.0], bend: 1 } } }));
      }
      break;
    }
    case 12: {
      const sx = 0.5 + 0.4 * (1 - smooth(lt / 1.2)), gl = qu((lt - 0.5) / 0.5, 8);
      hud(out, cam, `br|${gl}`, 1000, 420, (p) => barrels(p, gl), sx, 0.4, 1.0);
      if (f >= 603) {
        const pp = 1 + 0.12 * Math.exp(-(f - 603) / 4);
        hud(out, cam, "crate", 700, 520, (p) => crate(p, "10,000"), 0.5, 0.79, 0.52 * pp);
      }
      break;
    }
    case 13: {
      for (let i = 0; i < 14; i++) {
        const x = OP + 14 - i * 2.1 + 2 * Math.sin(i), z = -24 - (i % 4) * 3 + 0.2 * k + 5 * hh(i, 3);
        emuAt(out, cam, x, z, 2.2, hh(i, 4) > 0.5, { mode: i % 3 === 0 ? "step" : "stand", phase: 0, tilt: 8 * Math.sin(k * 0.2 + i), blink: (k + i * 5) % 40 === 0 });
      }
      personAt(out, cam, W.g1, OP - 5.5, 1.0, 0.9, stand("focus"));
      personAt(out, cam, W.maj, OP - 2.2, 1.0, 0.95, stand("stern", { ...gunRaise(1) }));
      personAt(out, cam, W.g2, OP + 1.2, 1.0, 0.9, stand("focus"));
      for (const gx of [-4.2, 2.6]) worldFx(out, "gun1", 800, 520, gun, OP + gx, 0.5, 1.6, 1.9, false, 0, 1.24);
      break;
    }
    case 14: {
      for (let i = 0; i < 30; i++) {
        const g = i % 5, th = (g * 72 + 25) * Math.PI / 180, bu = Math.max(0, lt - 0.45), sp = 9 + 2 * hh(i, 5);
        const x0 = OP + (hh(i, 1) - 0.5) * 5, z0 = (hh(i, 2) - 0.5) * 4;
        const x = x0 + Math.cos(th) * sp * bu * (1 + 0.1 * g), z = z0 + Math.sin(th) * sp * bu * (1 + 0.1 * g);
        const head = bu > 0 ? -th : (hh(i, 6) - 0.5) * 6;
        worldFx(out, "top", 200, 120, emuTop, x, 0.4, z, 2.3, false, head, 1.4);
      }
      break;
    }
    case 15: {
      if (f < 805) {
        for (let i = 0; i < 60; i++) emuAt(out, cam, OP + (hh(i, 1) - 0.5) * 36, -100 - hh(i, 2) * 30 + 0.4 * k, 3.0, hh(i, 4) > 0.5, { mode: "run", phase: phase(i, 3) });
        crew(out, cam, W.g1, 0.2, 0.73, 0.35, stand("focus"));
        crew(out, cam, W.g2, 0.36, 0.73, 0.35, stand("focus"));
        crew(out, cam, W.maj, 0.56, 0.72, 0.36, stand("stern"));
        hud(out, cam, "gun1", 800, 520, gun, 0.78, 0.74, 0.24, 0, -0.4);
        hud(out, cam, "dam", 1200, 400, dam, 0.5, 0.92, 1.3, 0, -0.5);
      } else {
        const up = eo((f - 805) / 8);
        crew(out, cam, W.maj, 0.5, 0.28, 1.0, stand("stern", { arms: { r: { at: [0.9, -0.2 - 1.2 * up], bend: 1 } } }));
      }
      break;
    }
    case 16: {
      crew(out, cam, W.g1, 0.36, 0.28, 1.0, stand(f < 828 ? "focus" : "stare"));
      const jam = (f - 828) / 22;
      hud(out, cam, `gj|${qu(jam, 4)}`, 800, 520, (p) => gun(p, jam >= 0 && jam < 0.3 ? 1 - jam / 0.3 : 0), 0.3, 0.77, 0.44, 0, -0.1);
      if (jam >= 0 && jam < 1) { const x = 0.34 + 0.3 * jam, y = 0.72 - 0.34 * Math.sin(Math.PI * jam) ** 0.8, q = qu(jam, 16); hud(out, cam, `gp|${q}`, 300, 300, (p) => gunPart(p, q), x, y, 0.16, 0, -0.15); }
      if (jam >= 0) qmark(0.62, 0.14, 0.37, 0.18);
      if (jam >= 0) hud(out, cam, "slate", 900, 520, (p) => board(p, "12", { size: 190 }), 0.8, 0.77, 0.36, 0.04, -0.1);
      for (let i = 0; i < 12; i++) emuAt(out, cam, OP - 8 + 0.35 * k * (1 + 0.1 * (i % 3)) - i * 1.4, -22 - (i % 3) * 4, 2.1, false, { mode: "run", phase: phase(i) });
      break;
    }
    case 17: {
      const tx = truckX17(f), wob = Math.sin(f * 1.9);
      truckAt(out, cam, tx, -6, 5.2, wob);
      dustAt(tx - 3.6, 0.6, -5.8, 2, 4);
      const ex = 4.1 + 0.75 * (f - 905);
      emuAt(out, cam, ex, -4, 2.3, false, { mode: "run", phase: phase(0, 2), scarf: true });
      break;
    }
    case 18: {
      const fl = (f - 954) / 8;
      hud(out, cam, `cal|${qu(fl, 8)}`, 700, 800, (p) => calendar(p, "8", "7", clamp01(fl)), 0.5, 0.38, 0.74);
      break;
    }
    case 19: {
      const v = lin(f, 991, 1016, 0, 2500), txt = Math.round(v / 20) * 20 >= 2500 ? "2,500" : Math.round(v / 20) * 20 === 0 ? "0" : (Math.round(v / 20) * 20).toLocaleString("en-US");
      hud(out, cam, `tl|${txt}`, 900, 520, (p) => board(p, txt, { sub: "ROUNDS" }), 0.5, 0.4, 0.86);
      break;
    }
    case 20: {
      flockRidge(out, cam, OP, 70, 40, -28, 70, 2.4, f);
      worldFx(out, "pile", 1000, 300, pile, OP - 0.5, 0.55, -1, 3.6, false, 0, 1.08);
      crew(out, cam, W.maj, 0.18, 0.3, 0.5, stand(lt > 1.2 ? "neutral" : "nervous", { wave: lt > 1.2 ? qu(Math.sin(lt * 5) * 0.5 + 0.5, 6) : 0 }));
      break;
    }
    case 21: {
      const u = clamp01(k / 38);
      truckAt(out, cam, OP - 3 + 11 * u, -6 - 84 * u, 5.2, Math.sin(f * 1.6));
      dustAt(OP - 5 + 11 * u, 1, -6 - 84 * u, 3, 6 + 8 * u);
      emuAt(out, cam, OP + 8, -42, 3.0, lt > 0.5, { mode: "sit", phase: 0, tilt: 5, blink: k % 17 === 0 });
      break;
    }
    case 22: {
      crew(out, cam, W.min, 0.5, 0.2, 0.62, stand("shout", { flood: { col: "#a070d0", k: f >= 1160 ? 0.8 : 0.0 } }));
      for (let i = 0; i < 3; i++) crew(out, cam, fm(i + 3), [0.18, 0.5, 0.82][i], 0.46, 0.5, stand("shout", { wave: qu(Math.sin(lt * 9 + i * 1.7) * 0.5 + 0.5, 8) }));
      break;
    }
    case 23: {
      const fl = (f - 1187) / 8, d = fl >= 0 ? "13" : "8";
      hud(out, cam, `cal|${d}|${qu(fl, 8)}`, 700, 800, (p) => calendar(p, d, fl >= 0 && fl < 1 ? "8" : null, clamp01(fl)), 0.5, 0.38, 0.62);
      break;
    }
    case 24: {
      const u = clamp01(k / 58);
      truckAt(out, cam, OP + 1.5 - 1.5 * u, -58 + 52 * u, 5.2, Math.sin(f * 1.7));
      flockRidge(out, cam, OP, 14, 24, -48, 20, 2.6, f);
      emuAt(out, cam, OP - 10, -52, 3.0, false, { mode: "stand", phase: 0, tilt: 14 * Math.sin(k * 0.35), scarf: true });
      break;
    }
    case 25: {
      const cyc = 13, c = Math.floor(k / cyc), u = (k % cyc) / cyc;
      hud(out, cam, c % 2 ? "moon" : "sun", 300, 300, (p) => disc(p, !!(c % 2)), 0.1 + 0.8 * u, 0.2 - 0.1 * Math.sin(Math.PI * u), 0.22, 0, -0.1);
      crew(out, cam, W.g1, 0.3, 0.74, 0.5, stand("smile_closed", { mode: "sit", headTilt: 0.2 + 0.1 * Math.sin(lt * 2) } as FrontOpts));
      for (let i = 0; i < 3; i++) { const u2 = clamp01((lt - 0.2 * i) / 1.3), dd = ["27", "3", "10"][i], mm = i ? "DEC" : "NOV"; if (u2 > 0 && u2 < 1) hud(out, cam, `cal|${dd}|${mm}`, 700, 800, (p) => calendar(p, dd, null, 1, mm), 0.7 + 0.08 * i, 0.55 - 0.7 * u2, 0.14, 0.3 * (i - 1), -0.1); }
      break;
    }
    case 26: {
      if (f < 1358) crew(out, cam, W.maj, 0.5, 0.3, 0.9, stand("focus", { arms: { r: { at: [0.5, 0.9], bend: 1 } } }));
      else {
        const i0 = qu((f - 1358) / 24, 12), i1 = qu((f - 1420) / 18, 12), sy = 0.44 - 0.08 * smooth((f - 1415) / 10);
        hud(out, cam, `rp|${i0}|${i1}`, 800, 900, (p) => report(p, "986 EMUS", "9,860 ROUNDS", i0, i1), 0.5, sy, 0.86);
      }
      break;
    }
    case 27: {
      const bl = Math.floor(f / 3) % 22 === 0, n = f < 1481 ? 0 : Math.min(10, Math.floor((f - 1481) / 1.6) + 1);
      hud(out, cam, `tall|${bl}`, 600, 800, scaled(600, 600, (p) => emuSide(p, { mode: "stand", phase: 0, blink: bl, tilt: 0, scarf: true })), 0.74, 0.42, 0.58, 0, -0.3);
      hud(out, cam, `bu|${n}`, 1100, 320, (p) => bullets(p, n), 0.46, 0.78, 0.98);
      break;
    }
    case 28: {
      const sc = 1.45 - 0.35 * eo(k / 6);
      crew(out, cam, W.min, 0.5, 0.3, sc, stand("raise", { raise: 1 }));
      qmark(0.82, 0.12, 0.1, 0.2);
      break;
    }
    case 29: {
      crew(out, cam, W.maj, 0.5, 0.27, 1.0, stand(lt < 0.9 ? "stare" : "sad", { headTilt: lt > 1.2 ? 0.12 : 0 }));
      hud(out, cam, "tg", 800, 520, telegram, 0.5, 0.79, 0.5, 0.03);
      sweatAt(0.72, 0.2, 0.7);
      break;
    }
    case 30: {
      if (f < 1644) {
        hud(out, cam, "poster", 620, 860, poster, 0.36, 0.38, 0.46);
        crew(out, cam, W.min, 0.8, 0.27, 0.72, stand("smile", { wave: qu(Math.sin(lt * 6) * 0.5 + 0.5, 6) }));
      } else {
        const st = (f - 1644) / 16;
        hud(out, cam, `ps|PAID|${qu(st, 10)}`, 800, 700, (p) => paperStamp(p, "PAID", clamp01(st), "BOUNTY FORM"), 0.5, 0.36, 0.84);
      }
      break;
    }
    case 31: {
      for (let i = 0; i < 6; i++) { const u = (f - (1676 + i * 11)) / 11; if (u >= 0 && u < 1) hud(out, cam, "sun", 300, 300, (p) => disc(p, false), 0.05 + 0.9 * u, 0.28 - 0.14 * Math.sin(Math.PI * u), 0.24, 0, -0.1); }
      break;
    }
    case 32: {
      const v = lin(f, 1745, 1771, 0, 57000), txt = v >= 57000 ? "57,000+" : (Math.round(v / 500) * 500).toLocaleString("en-US");
      hud(out, cam, `tl|${txt}`, 900, 520, (p) => board(p, txt, { size: 140 }), 0.5, 0.15, 0.56);
      for (let i = 0; i < 8; i++) crew(out, cam, fm(i + 6), 0.09 + 0.116 * i + 0.01 * Math.sin(lt * 3 + i), 0.34 + 0.01 * (i % 2), 0.26, stand(i % 3 === 0 ? "grin" : "smile", { wave: i % 2 ? qu(Math.sin(lt * 7 + i) * 0.5 + 0.5, 6) : 0 }));
      for (let i = 0; i < 6; i++) crew(out, cam, fm(i + 14), 0.14 + 0.14 * i - 0.02 * Math.sin(lt * 3 + i), 0.43 + 0.01 * (i % 2), 0.32, stand(i % 2 ? "smile" : "grin"), -0.05);
      crew(out, cam, W.clk, 0.9, 0.26, 0.4, stand("focus"));
      break;
    }
    case 33: {
      crew(out, cam, W.maj, 0.27, 0.29, 0.82, stand("smug", { arms: { l: { at: [-1.1, -0.9], bend: -1 }, r: { at: [1.1, -0.9], bend: 1 } } }));
      hud(out, cam, "ten", 300, 300, ten, 0.27, 0.1, 0.18, 0.05, -0.1);
      const bl = Math.floor(f / 3) % 26 === 0;
      hud(out, cam, `tall|${bl}`, 600, 800, scaled(600, 600, (p) => emuSide(p, { mode: "stand", phase: 0, blink: bl, tilt: 0, scarf: true })), 0.76, 0.44, 0.52, 0, -0.3);
      hud(out, cam, "bu|10", 1100, 320, (p) => bullets(p, 10), 0.5, 0.8, 0.98);
      break;
    }
    case 34: {
      const g1 = smooth(k / 22), wf = 0.7 - 0.4 * g1, sy = 0.38 + 0.4 * g1;
      if (k < 40) hud(out, cam, "pdone", 800, 700, (p) => paperStamp(p, "PAID", 1, "BOUNTY FORM"), 0.5, sy, wf, 0, -0.05);
      const pop = eo((k - 16) / 8), zoom = 1 + 0.18 * smooth((f - 1934) / 6);
      if (pop > 0) {
        const bl = f > 1950 && f < 1955 || f > 1995 - 12 && f < 1995 - 8 || k % 31 === 0;
        hud(out, cam, `front|${bl}`, 600, 1000, (p) => emuFront(p, { blink: bl, scarf: true, sit: false }), 0.5, 0.47, 0.6 * pop * zoom, 0, 0);
      }
      crew(out, cam, W.min, 0.86, 0.2, 0.5, stand("neutral"), 0.3);
      break;
    }
    default: break;
  }
  return out;
};
void [bodySide, blobMaterial, OX, feather, spark, board, crate, SU_SWING];
