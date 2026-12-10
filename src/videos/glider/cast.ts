// Cast of "The Jet That Ran Out of Fuel" as lit flat sprites in the 3D world (same card machinery as the Track A prototype).
// Each frame every character asks for a drawing (a key + a draw call); the pool keeps one canvas per distinct drawing.
// Characters are yaw-only billboards shaded by cardShade(); insert cards are unlit cards, all on the NOINK layer.
import * as THREE from "three";
import { Pen, bodyFront, bodySide, INK, Outfit, Expr, FrontOpts, SideOpts } from "./toon";
import { FPS, SHOTS, clamp01, OX, jetPose, F_POUNDS } from "./story";
import type { Light } from "./story";
import { altimeter, fuelGauge, tray, poster, calendar, kgSticker, gauges3, dipstick, clipboard, tankCut, alarm, engine, panel, yoke, glider, thought, signpost, faceInsert, crossed, carHand, windArrow, pathArrow, speedDial, spark, dust, sweat, question, flag, sandwich } from "./cards";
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
let LN: Light = "sky";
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
const CAPTAIN: Outfit = { jacket: "#243a66", pants: "#1d2438", boots: INK, hat: "cap", cap: "#f4f4f4", buttons: "#e8c45a", collar: "#ffffff" };
const FIRST: Outfit = { jacket: "#7c838e", pants: "#2b2f3a", boots: INK, hat: "hair", hair: "#5a3b2a", buttons: "#d9dde0", collar: "#ffffff" };
const FUELER: Outfit = { jacket: "#f08a2c", pants: "#3b5b9a", boots: "#5a3b2a", hat: "cap", cap: "#f2c230", build: "stout" };
const PARENTO: Outfit = { jacket: "#7b5ac9", pants: "#3b3f52", boots: "#5a3b2a", hat: "hair", hair: "#5a3b2a" };
const KIDO: Outfit = { jacket: "#f08a2c", pants: "#3b5b9a", boots: "#f4f1ea", hat: "cap", cap: "#e2453c", build: "kid" };
const KID2: Outfit = { jacket: "#3fa88a", pants: "#3b3f52", boots: "#f4f1ea", hat: "tufts", hair: "#7a4a26", build: "kid" };
const PAX_J = ["#c8473a", "#3b8a5c", "#d8a030", "#5a78c8", "#b058a0", "#4a9aa8", "#8a6a48", "#c86a2a"];
const PAX_H: Array<Outfit["hat"]> = ["hair", "cap", "tufts", "hair", "cap", "hair", "tufts", "cap"];
const paxO = (i: number): Outfit => ({ jacket: PAX_J[i % 8], pants: ["#3b3f52", "#2f4a6a", "#5a4a3a"][i % 3], boots: INK, hat: PAX_H[i % 8], hair: ["#5a3b2a", "#2a2024", "#c89a4a", "#8a4a2a"][i % 4], cap: PAX_J[(i + 3) % 8], build: i % 3 === 1 ? "kid" : "adult" });
const W = {
  cap: { i: 1, o: CAPTAIN, okey: "cap" } as Who, fo: { i: 2, o: FIRST, okey: "fo" } as Who, fue: { i: 3, o: FUELER, okey: "fue" } as Who,
  par: { i: 4, o: PARENTO, okey: "par" } as Who, kid: { i: 5, o: KIDO, okey: "kid" } as Who, kid2: { i: 6, o: KID2, okey: "kid2" } as Who,
};
const pax = (i: number): Who => ({ i: 10 + i, o: paxO(i), okey: "pax" + i });
const FRONT = { side: false, mirror: false };
const tmpA = new THREE.Vector3();
const qu = (v: number, n = 24) => Math.round(clamp01(v) * n) / n;

/** screen point (sx, sy in 0..1 from the top left) at distance d in front of the lens, on the lens's own axes (roll included) */
const anchor = (cam: CamInfo, sx: number, sy: number, d: number, out = tmpA) => {
  const hh = d * Math.tan((cam.fov * Math.PI) / 360), hw = hh * 0.5625;
  return out.copy(cam.pos).addScaledVector(cam.fwd, d).addScaledVector(cam.right, (sx - 0.5) * 2 * hw).addScaledVector(cam.up, (0.5 - sy) * 2 * hh);
};
/** a character whose HEAD sits at screen (sx, sy); sc = size (1 = 2.16 m tall) */
const crew = (out: Stage, cam: CamInfo, who: Who, sx: number, sy: number, sc: number, fo: FrontOpts, dz = 0) => {
  const h = anchor(cam, sx, sy, cam.D + dz);
  const blink = lidAt(tNow, who.i);
  out.places.push(person(cam, who, h.x, h.y - 1.45 * sc, h.z, FRONT, { blink, ...fo }, {}, sc));
};
/** an unlit insert card at screen (sx, sy), width = wf x frame width, nearer than the crew by dz */
const hud = (out: Stage, cam: CamInfo, key: string, cw: number, ch: number, draw: (p: Pen) => void, sx: number, sy: number, wf: number, rot = 0, dz = -0.05, soft = false) => {
  const d = cam.D + dz, p = anchor(cam, sx, sy, d), hw = d * Math.tan((cam.fov * Math.PI) / 360) * 0.5625, w = wf * 2 * hw;
  out.fx.push({ key, cw, ch, draw, x: p.x, y: p.y, z: p.z, w, h: (w * ch) / cw, rot, soft });
};
const worldFx = (out: Stage, key: string, cw: number, ch: number, draw: (p: Pen) => void, x: number, y: number, z: number, w: number, soft = false, rot = 0) =>
  out.fx.push({ key, cw, ch, draw, x, y, z, w, h: w, rot, soft });

/** everything with a face (and every card) in shot `id` at frame f */
export const stage = (id: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const t = f / FPS, s = SHOTS[id - 1], lt = (f - s.a) / FPS, k = (f - s.a);
  LN = s.light; tNow = t; findSun(cam, SUN);
  const sm = (x: number) => x * x * (3 - 2 * x);
  const q4 = (v: number) => Math.round(v * 4) / 4;
  const sweatAt = (sx: number, sy: number, t0: number, w = 0.2) => { const u = (lt - t0) / 0.8; if (u > 0 && u < 1) hud(out, cam, `sweat|${qu(u, 16)}`, 240, 240, (p) => sweat(p, qu(u, 16)), sx, sy, w, 0, -0.1); };
  const qmark = (sx: number, sy: number, t0: number, w = 0.14) => { const u = (lt - t0) / 1.0; if (u > 0 && u < 1.6) hud(out, cam, `q|${qu(u, 12)}`, 240, 300, (p) => question(p, qu(u, 12)), sx, sy, w, 0, -0.1); };
  switch (id) {
    case 1: hud(out, cam, "alt", 520, 620, altimeter, 0.79, 0.27, 0.3, 0, -3); break;
    case 2: {
      const u = qu(lt / 0.9, 30), blink = Math.floor(lt * 7.5) % 2 === 0, grow = 0.9 + 0.1 * sm(clamp01(lt / 0.4));
      hud(out, cam, `fg|${u}|${blink}`, 760, 760, (p) => fuelGauge(p, u, blink), 0.5, 0.35, 0.72 * grow);
      sweatAt(0.85, 0.2, 0.5);
      break;
    }
    case 3: {
      const u = qu(lt / 2.0, 30), snap = f < F_POUNDS ? 1 : 1 + 0.1 * Math.exp(-(f - F_POUNDS) / 5);
      crew(out, cam, W.fue, 0.5, 0.26, 1.0, stand(lt < 1.6 ? "smile" : "grin"));
      hud(out, cam, `tray|${u}`, 1000, 520, (p) => tray(p, u), 0.5, 0.745, 0.66 * snap);
      break;
    }
    case 4: {
      const fl = qu(0.5 + 0.5 * Math.sin(lt * 9), 8);
      hud(out, cam, `poster|${fl}`, 620, 860, (p) => poster(p, fl), 0.36, 0.3, 0.4);
      hud(out, cam, "cal", 360, 440, calendar, 0.79, 0.2, 0.22);
      const u = clamp01(lt / 2.6), sx = 0.12 + 0.78 * u;
      crew(out, cam, W.fue, sx, 0.7, 0.42, { mode: "march", phase: q4(lt * 1.6 % 1), expr: lt > 1.7 ? "nervous" : "smile" });
      qmark(sx, 0.52, 1.7);
      break;
    }
    case 5: {
      const u = clamp01(lt / 1.6), sh = u > 0.3 && u < 0.9 ? qu((u - 0.3) / 0.6, 12) : 0;
      hud(out, cam, `kg|${sh}`, 420, 300, (p) => kgSticker(p, sh), 0.5, 0.74, 0.42);
      break;
    }
    case 6: {
      const tap = lt > 0.6 && lt < 1.1 ? qu((lt - 0.6) / 0.5, 12) : 0;
      crew(out, cam, W.cap, 0.5, 0.27, 1.0, stand("neutral", { raise: lt > 0.9 ? 1 : 0 }));
      hud(out, cam, `g3|${tap}`, 1000, 360, (p) => gauges3(p, tap), 0.5, 0.73, 0.84);
      break;
    }
    case 7: {
      const u = qu(lt / 1.0, 24);
      hud(out, cam, `dip|${u}`, 640, 960, (p) => dipstick(p, u), 0.4, 0.36, 0.44);
      crew(out, cam, W.fue, 0.85, 0.27, 0.5, stand(lt > 0.9 ? "squint" : "neutral"));
      break;
    }
    case 8: {
      const u = qu((lt - 0.4) / 1.0, 24);
      hud(out, cam, `clip|${u}`, 700, 960, (p) => clipboard(p, u), 0.42, 0.36, 0.46);
      crew(out, cam, W.fue, 0.86, 0.26, 0.5, stand(lt > 1.3 ? "grin" : "smile"));
      break;
    }
    case 9: {
      const u = qu(lt / 1.3, 16);
      hud(out, cam, `tank|${u}`, 800, 760, (p) => tankCut(p, u), 0.5, 0.33, 0.8);
      crew(out, cam, W.cap, 0.3, 0.76, 0.38, stand("stare"));
      crew(out, cam, W.fo, 0.7, 0.76, 0.38, stand("nervous"));
      break;
    }
    case 10: {
      const on = Math.floor(lt * 7.5) % 2 === 0;
      hud(out, cam, `alarm|${on}`, 700, 700, (p) => alarm(p, on), 0.5, 0.15, 0.3);
      crew(out, cam, W.cap, 0.3, 0.38, 0.9, stand("shock"));
      crew(out, cam, W.fo, 0.72, 0.38, 0.9, stand("shock"));
      break;
    }
    case 11: {
      const u = clamp01(lt / 1.4), turn = 5 * easeOutQ(u), blur = u < 0.35;
      const tq = qu(turn % 1, 48);
      hud(out, cam, `eng|${tq}|${blur}`, 700, 700, (p) => engine(p, tq, blur), 0.5, 0.34, 0.76);
      break;
    }
    case 12: {
      const off = Math.max(0, Math.min(4, Math.floor((lt - 0.45) / 0.6) + 1)), wob = qu(Math.max(0, lt - 2.5) / 3, 60);
      hud(out, cam, `panel|${off}|${wob}`, 1000, 760, (p) => panel(p, off, wob), 0.5, 0.32, 0.94);
      break;
    }
    case 14: {
      const sh = qu(lt / 1.2, 24);
      crew(out, cam, W.cap, 0.35, 0.27, 1.0, stand("stern"));
      crew(out, cam, W.fo, 0.8, 0.3, 0.75, stand(lt > 1.2 ? "smile" : "neutral"));
      hud(out, cam, `yoke|${sh}`, 900, 600, (p) => yoke(p, sh), 0.5, 0.72, 0.5);
      sweatAt(0.52, 0.2, 0.3);
      break;
    }
    case 15: {
      const tq = qu(lt % 4 / 4, 48);
      hud(out, cam, `glider|${tq}`, 1000, 640, (p) => glider(p, tq * 4), 0.5, 0.34, 0.9);
      break;
    }
    case 16: {
      const u = qu(lt / 0.7, 14);
      crew(out, cam, W.fo, 0.3, 0.28, 1.0, stand(lt > 0.6 ? "grin" : "smile"));
      hud(out, cam, `th|${u}`, 760, 700, (p) => thought(p, u), 0.72, 0.22, 0.48);
      break;
    }
    case 17: {
      const w = qu(lt, 6);
      hud(out, cam, `sign|${w}`, 520, 460, (p) => signpost(p, w), 0.22, 0.73, 0.28, 0, -3);
      break;
    }
    case 18: {
      const w = qu(lt % 1, 8);
      hud(out, cam, `face|${w}`, 440, 440, (p) => faceInsert(p, w), 0.8, 0.25, 0.3, 0, -3);
      break;
    }
    case 19: {
      const w = qu(lt % 3 / 3, 24);
      crew(out, cam, W.cap, 0.5, 0.27, 1.0, stand("focus"));
      hud(out, cam, `cross|${w}`, 900, 700, (p) => crossed(p, w * 3), 0.5, 0.72, 0.5);
      break;
    }
    case 20: {
      const u = qu(lt / 2.0, 40);
      hud(out, cam, `car|${u}`, 1000, 700, (p) => carHand(p, u), 0.5, 0.37, 0.94);
      break;
    }
    case 21: {
      [0.2, 0.3, 0.4].forEach((sy, i) => { const ph = (lt * 0.8 + i / 3) % 1; hud(out, cam, "warr", 460, 200, windArrow, 0.9 - 0.17 * ph, sy, 0.26 * (1 - 0.35 * ph * ph), Math.PI, -4); });
      hud(out, cam, "warrU", 460, 200, windArrow, 0.57, 0.12 - 0.03 * ((lt * 0.8) % 1), 0.1, Math.PI / 2, -4);
      hud(out, cam, "warrD", 460, 200, windArrow, 0.57, 0.48 + 0.03 * ((lt * 0.8) % 1), 0.1, -Math.PI / 2, -4);
      hud(out, cam, "parr", 360, 140, pathArrow, 0.2, 0.22, 0.22, 0, -4);
      break;
    }
    case 22: {
      const w = qu(lt % 1, 12);
      hud(out, cam, `spd|${w}`, 520, 560, (p) => speedDial(p, w), 0.8, 0.23, 0.3, 0, -3);
      break;
    }
    case 25: {
      const j = jetPose(25, f).pos[2], u0 = (f - s.a) / 24;
      if (lt < 1.6) {
        const ph = qu(u0 % 1, 12);
        worldFx(out, `spark|${ph}`, 500, 500, (p) => spark(p, ph), OFX, 0.7, j - 13.5, 4.5);
      }
      for (let i = 0; i < 6; i++) {
        const u = clamp01((lt - 0.1 * i) / 2.4);
        if (u <= 0 || u >= 1) continue;
        const uu = qu(u, 16);
        worldFx(out, `dust|${uu}`, 300, 300, (p) => dust(p, uu), OFX + 1.5 + 0.8 * i * 0, 1.6 + i * 0.1, j - 11 + i * 3.5, 6 + 5 * u, true);
      }
      break;
    }
    case 26: {
      if (f < 1734) {
        for (let i = 0; i < 7; i++) {
          const sx = 0.1 + 0.13 * i, w = Math.sin(lt * 7 + i * 1.3);
          crew(out, cam, pax(i), sx, 0.31 + 0.03 * (i % 2), 0.5, stand(i % 2 ? "laugh" : "grin", { wave: qu(w, 8) }), 0);
        }
      } else qmark(0.5, 0.3, (1734 - s.a) / FPS, 0.2);
      break;
    }
    case 27: {
      if (f < 1832) {
        const sc = 0.3 - 0.05 * clamp01(lt / 2.4), w = Math.sin(lt * 6);
        crew(out, cam, W.par, 0.38, 0.69, sc * 1.05, stand("smile", { wave: qu(w, 8) }));
        crew(out, cam, W.kid, 0.52, 0.7, sc * 0.9, stand("neutral", { wave: qu(Math.sin(lt * 6 + 1.5), 8) * 0.5 }));
        crew(out, cam, W.kid2, 0.64, 0.71, sc * 0.78, stand("grin", { wave: qu(Math.sin(lt * 7 + 3), 8) }));
        const fq = qu(lt % 1, 24);
        hud(out, cam, `flag|${fq}`, 500, 640, (p) => flag(p, fq * 4), 0.74, 0.4, 0.3);
      } else {
        const l2 = (f - 1832) / FPS;
        crew(out, cam, W.kid, 0.5, 0.17, 0.85, stand("neutral", { wave: qu(Math.sin(l2 * 5) * 0.7, 8) }));
      }
      break;
    }
    default: break;
  }
  return out;
};
const easeOutQ = (u: number) => 1 - (1 - u) ** 2.2;
const OFX = OX.field;
void [bodySide, blobMaterial, sandwich];
