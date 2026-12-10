// Our cast as lit flat sprites in the 3D world. Each frame every character asks for a drawing (a key + a draw call);
// the pool keeps one canvas per distinct drawing, so crowds in step share canvases. Characters are yaw-only billboards
// shaded by cardShade() (scene tint, bright floor, side gradient toward the sun, painted crescent in the drawing);
// standing ones get a soft multiply contact blob. Effects, macro cards and overlays are unlit cards.
// Cards, effects and blobs live on the NOINK layer so the world ink pass never outlines their quads.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, DOCTOR, BOARDMAN, BREWER, NEIGHBOUR, fxContact, INK, Outfit, Expr, FrontOpts, SideOpts, Item, ArmPose, curve, P2,
} from "./toon";
import { fxQuestion, RAT_W, RAT_H } from "./cards";
import { SHOTS, FPS, smooth, clamp01, PUMP, O1, O3, O4, MAP_Y, TABLE8, PAGE3, TICK_GLASS6, RING11, HANDLE14, WELL18, AVOID20, TICK20 } from "./story";
import type { Light, V3 } from "./story";
import { NOINK } from "./ink";
import { cardShade, blobMaterial, CARD_K } from "./cardshade";
import { calendarCard, barCard, ringCard, penHand, hazeCard, tickCard, wellCard, tapMugCard, tableCupCard, letterCard } from "./pumppaint";
import { BARS, MAP_PUMP } from "./pmap";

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
export const SUR = 1 / 480; // metres per rat design unit: the 480 x 260 rat card is 1 m wide
export const RATG = (() => { const g = new THREE.PlaneGeometry(RAT_W * SUR, RAT_H * SUR); g.translate(0, (245 - RAT_H / 2) * SUR, 0); return g; })();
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
export type CamInfo = { pos: THREE.Vector3; right: THREE.Vector3; fwd: THREE.Vector3; up: THREE.Vector3; sun?: THREE.Vector3 };
export type Stage = { places: Place[]; fx: FxPlace[] };

const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const q = (v: number, n = 120) => Math.round(v * n) / n;
const seedOf = (i: number) => ((i * 5 + 3) % 7) + 1;
/** drawing resolution by distance: [canvas w, h, scale from the 600 x 1000 design]; sized for the 1440 x 2560 final */
const tier = (d: number): [number, number, number] =>
  d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : [240, 400, 0.4];
const rtier = (d: number): number => (d < 2.2 ? 2.4 : d < 5 ? 1.4 : d < 12 ? 0.8 : d < 30 ? 0.45 : 0.3);

// ---------------- light ----------------
const SUN = new THREE.Vector3(0.5, 0.75, -0.4).normalize();
const tmp = new THREE.Vector3();
let LN: Light = "street";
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

type Who = { i: number; o: Outfit; okey: string };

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
const CONTACT: Record<Light, [number, number, number]> = { grey: [0.26, 0.26, 0.36], street: [0.24, 0.2, 0.33], office: [0.34, 0.3, 0.34], sewer: [0.2, 0.26, 0.28], dusk: [0.24, 0.2, 0.33] };
const toSrgb = (v: number) => { const c = clamp01(v); return c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055; };
const hexOf = (c: [number, number, number], k: number) => "#" + c.map((v) => Math.round(255 * toSrgb(1 - (1 - v) * k)).toString(16).padStart(2, "0")).join("");
const fxContactDraw = (p: Pen, c: string) => fxContact(p, c);
const blob = (out: Stage, x: number, y: number, z: number, sc = 1, k = 1) => {
  const hl = Math.hypot(SUN.x, SUN.z) || 1, ox = -SUN.x / hl, oz = -SUN.z / hl, rot = Math.atan2(-ox, -oz);
  const cc = hexOf(CONTACT[LN], k);
  out.fx.push({ key: `blob|contact|${cc}`, cw: 128, ch: 128, draw: (p) => fxContactDraw(p, cc), x: x + ox * 0.03 * sc, y: y + 0.022, z: z + oz * 0.03 * sc, w: 0.52 * sc, h: 0.4 * sc, flat: true, rot });
};
let tNow = 0, sNow = 1;
const FRONT = { side: false, mirror: false };
const stand = (expr: Expr, extra: FrontOpts = {}): FrontOpts => ({ mode: "stand", expr, ...extra });

/** a character facing the lens; lid blinks unless fo.blink given */
const front = (out: Stage, cam: CamInfo, who: Who, sc: number, x: number, y: number, z: number, fo: FrontOpts, shadow = true) => {
  const blink = who.i < 10 ? lidAt(tNow, who.i) : 0;
  out.places.push(person(cam, who, x, y, z, FRONT, { blink, ...fo }, {}, sc));
  if (shadow) blob(out, x, y, z, sc);
};
/** the same walking sideways (dx, dz) or toward / away from the lens: picks front, back or side view */
const walker = (out: Stage, cam: CamInfo, who: Who, sc: number, x: number, y: number, z: number, dx: number, dz: number, phase: number, fo: FrontOpts = {}, shadow = true) => {
  const tx = cam.pos.x - x, tz = cam.pos.z - z, tl = Math.hypot(tx, tz) || 1, dl = Math.hypot(dx, dz) || 1;
  const c = (tx * dx + tz * dz) / (tl * dl);
  const ph = q(phase % 1, 12);
  if (c > 0.6 || c < -0.6) {
    out.places.push(person(cam, who, x, y, z, FRONT, { mode: "march", phase: ph, expr: "smile", ...fo, back: c < -0.6 || fo.back }, {}, sc));
  } else {
    const mirror = dx * cam.right.x + dz * cam.right.z < 0;
    const fs = q(Math.sqrt(Math.max(0, 1 - c * c)), 10);
    out.places.push(person(cam, who, x, y, z, { side: true, mirror }, {}, { mode: "march", phase: ph, expr: fo.expr ?? "smile", stride: fs }, sc));
  }
  if (shadow) blob(out, x, y, z, sc);
};

const fxCard = (out: Stage, key: string, cw: number, ch: number, draw: (p: Pen) => void, x: number, y: number, z: number, w: number, h: number, rot = 0, soft = false) =>
  out.fx.push({ key, cw, ch, draw, x, y, z, w, h, rot, soft });
/** overlay card near a head, offset sideways on the lens's right vector */
const nearHead = (out: Stage, cam: CamInfo, key: string, cw: number, ch: number, draw: (p: Pen) => void, x: number, y: number, z: number, dxs: number, dy: number, w: number, h: number) =>
  fxCard(out, key, cw, ch, draw, x + cam.right.x * dxs - cam.fwd.x * 0.25, y + dy, z + cam.right.z * dxs - cam.fwd.z * 0.25, w, h);
const qu = (v: number, n = 24) => Math.round(clamp01(v) * n) / n;

// ---------------- the cast ----------------
const DOC: Who = { i: 1, o: DOCTOR, okey: "doc" };
const DOC2: Who = { i: 4, o: { ...DOCTOR, jacket: "#5a4a3a", moustache: "#2a1c18" }, okey: "doc2" };
const DOC3: Who = { i: 5, o: { ...DOCTOR, jacket: "#3a4a58", moustache: "#8a8a8a" }, okey: "doc3" };
const BM = (v: number): Who => ({ i: 6 + v, o: BOARDMAN(v), okey: "bm" + v });
const NB = (v: number): Who => ({ i: 10 + (v % 8), o: NEIGHBOUR(v % 8), okey: "nb" + (v % 8) });
const BR = (v: number): Who => ({ i: 20 + (v % 8), o: BREWER(v), okey: "br" + (v % 8) });
const D: P2 = [-0.5, 1.05];
const BUCKET = (empty = false): FrontOpts => ({ arms: { l: { at: D } }, items: [{ k: "bucket", at: D, s: 1.15, empty }] });
const bothBuckets: FrontOpts = { arms: { l: { at: [-0.55, 1.05] }, r: { at: [0.55, 1.05] } }, items: [{ k: "bucket", at: [-0.55, 1.05], s: 1.1, empty: true }, { k: "bucket", at: [0.55, 1.05], s: 1.1, empty: true }] };
const CUP = (drink: number): FrontOpts => { const at: P2 = [0.3 - 0.18 * drink, 0.5 - 0.95 * drink]; return { arms: { r: { at } }, items: [{ k: "tin", at }] }; };
const EXTRA: [number, number][] = [[1.5, -12.4], [3.1, -12.7], [0.9, -11.6], [3.3, -11.2], [1.3, -13.4], [2.0, -13.9], [2.9, -13.6], [0.5, -12.6]];
const queuePos = (i: number): [number, number] => (i < 4 ? [2.3 + 0.28 * Math.sin(i * 1.9 + 0.5), -12.7 + 0.95 * i] : EXTRA[(i - 4) % EXTRA.length]);
/** card glued to the lens: dist m ahead, offsets along right / up */
const camCard = (out: Stage, cam: CamInfo, key: string, cw: number, ch: number, draw: (p: Pen) => void, dist: number, dr: number, du: number, w: number, h: number) => {
  const p = cam.pos.clone().addScaledVector(cam.fwd, dist).addScaledVector(cam.right, dr).addScaledVector(cam.up, du);
  out.fx.push({ key, cw, ch, draw, x: p.x, y: p.y, z: p.z, w, h, rot: 0 });
};
const calKey = (page: string, sub: string, flip: number, ribbon: boolean) => `cal|${page}|${sub}|${qu(flip, 12)}|${ribbon}`;

export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1];
  LN = s.light; tNow = t; sNow = id;
  findSun(cam, SUN);
  const f = Math.round(t * FPS);
  const pz = PUMP[2];
  const brewerSip = (x: number, z: number, sc = 1) => {
    const k = clamp01(Math.sin(t * 2.2) * 1.4 + 0.4), at: P2 = [0.4 - 0.28 * k, 0.45 - 0.95 * k];
    front(out, cam, BR(0), sc, x, 0, z, stand("smile", { arms: { r: { at } }, items: [{ k: "mug", at, s: 1.6 }] }));
  };
  const queue = (n: number, mode: "bucket" | "cup" | "cupsip" = "bucket", from = 0, look: -1 | 0 | 1 = 0, only?: number[]) => {
    for (let i = from; i < from + n; i++) {
      if (only && !only.includes(i)) continue;
      const [x, z] = queuePos(i);
      const fo = mode === "bucket" ? BUCKET(i % 3 === 0) : CUP(mode === "cupsip" ? clamp01(Math.sin(t * 1.6 + i * 1.3) * 1.4 + 0.2) : 0.3);
      front(out, cam, NB(i), 1.0, x, 0, z, stand(i % 4 === 1 ? "neutral" : "stare", { ...fo, look }));
    }
  };
  switch (id) {
    case 1: { // hook: the Doctor holds the detached handle up, a queue stares, the brewer sips
      const at: P2 = [0.95, -0.25];
      front(out, cam, DOC, 1.0, 0.7, 0, -10.4, stand("raise", { raise: 1, arms: { r: { at } }, items: [{ k: "handle", at, ang: -1.15 }] }));
      queue(8, "bucket", 0, 0, [0, 1, 4, 5, 6, 7]);
      brewerSip(2.25, -10.4);
      break;
    }
    case 2: { // crane up over the whole street at dusk
      const step = 0.35 * smooth((t - 1.94) / 2.3);
      for (let i = 0; i < 12; i++) { const [x, z] = queuePos(i); front(out, cam, NB(i), 1.0, x, 0, z + step * (1 - i * 0.05), stand("stare", BUCKET(i % 3 === 0))); }
      brewerSip(3.2, -10.4);
      break;
    }
    case 3: { // calendar JULY -> AUG 1854, black ribbon
      const fl = clamp01((t - PAGE3) / 0.3), after = fl >= 0.5;
      camCard(out, cam, calKey(after ? "AUG" : "JULY", after ? "1854" : "", fl, after), 400, 520, (p) => calendarCard(p, after ? "AUG" : "JULY", after ? "1854" : "", fl, after), 1.7, 0, 0.22, 0.43, 0.56);
      break;
    }
    case 4: { // a neighbour with two empty buckets walks to the pump while the shutters close
      const u = clamp01((f - 178) / 126), x = -2.6 + 4.3 * u, z = -6.0 - 7.0 * u;
      walker(out, cam, NB(3), 1.0, x, 0, z, 4.3, -7.0, t * 1.3, { ...bothBuckets, expr: "sad" });
      queue(4, "bucket", 0);
      break;
    }
    case 5: { // two doctors fan a green haze, Snow looks at a bucket
      const wave = (k: number) => ({ at: [0.72 + 0.12 * Math.sin(t * 8 + k), 0.25 + 0.1 * Math.cos(t * 8 + k)] as P2 });
      front(out, cam, DOC2, 1.0, 0.85, 0, -9.6, stand("stern", { arms: { r: wave(0) } }));
      front(out, cam, DOC3, 1.0, 1.55, 0, -9.9, stand("neutral", { arms: { r: wave(2) } }));
      front(out, cam, DOC, 1.0, 2.15, 0, -9.4, stand("think", { ...BUCKET(false), look: 1 }));
      for (const [k, z, y, w] of [[0, -7.6, 1.2, 2.6], [1, -11.0, 1.0, 3.4]] as const) camlessCard(out, `haze|${k}`, 800, 500, (p) => hazeCard(p, k), 0.5 + 0.35 * (t - 8.6) + k * 0.8, y, z, w, w * 0.62, true);
      break;
    }
    case 6: { // Snow squints at a glass of water by the lantern, a question mark pops on "different"
      const at: P2 = [0.55, -0.42], u = clamp01((t - TICK_GLASS6) / 0.8);
      front(out, cam, DOC, 1.0, 1.5, 0, -9.6, stand(t < TICK_GLASS6 ? "squint" : "raise", { raise: t < TICK_GLASS6 ? 0 : 1, arms: { r: { at } }, items: [{ k: "glass", at, s: 1.6 }] }));
      camlessCard(out, "haze|2", 800, 500, (p) => hazeCard(p, 2), 1.7, 1.2, -11.8, 3.8, 2.4, true);
      if (u > 0) nearHead(out, cam, `q|${qu(u)}`, 240, 300, (p) => fxQuestion(p, qu(u)), 1.5, 1.85, -9.6, 0.15, 0.1, 0.4, 0.5);
      break;
    }
    case 7: { // Snow tips his hat at a doorstep, a woman in a shawl talks, he writes
      const hat = t < 15.6, at: P2 = hat ? [0.3, -1.0] : [-0.45, 0.5];
      front(out, cam, DOC, 1.0, -2.7, 0, -9.2, stand("smile_closed", { arms: hat ? { r: { at } } : { l: { at } }, items: hat ? [] : [{ k: "ledger", at, ang: 0.15 }] }));
      front(out, cam, NB(1), 1.0, -3.5, 0, -9.1, stand("stern", { headTilt: 0.04 * Math.sin(t * 3) }));
      break;
    }
    case 8: { // kitchen table: cup of water, pencil taps it, ripples; the woman nods
      const u = clamp01((t - 17.2) / 1.5);
      fxCard(out, `cup|${qu(u, 20)}`, 700, 560, (p) => tableCupCard(p, qu(u, 20)), TABLE8[0], 1.02, TABLE8[2], 0.62, 0.5);
      front(out, cam, NB(1), 1.0, TABLE8[0], 0, 3.0, stand("neutral", { headTilt: 0.05 * Math.sin(t * 5) }));
      break;
    }
    case 9: case 10: case 11: { // the map: bars appear one by one, the pen draws them, then the red ring
      const N = BARS.length, nb = Math.floor(N * clamp01((t - 19.0) / (25.2 - 19.0)) ** 1.1);
      const bw = 36 / 853, bh = 96 / 853;
      for (let i = 0; i < nb; i++) fxCard(out, "bar", 36, 96, barCard, O1 + BARS[i].x, MAP_Y + 0.004, -2 + BARS[i].y, bw, bh);
      const last = BARS[Math.max(0, nb - 1)];
      if (t < 25.2) out.fx.push({ key: "penhand", cw: 300, ch: 520, draw: penHand, x: O1 + last.x + 0.01, y: MAP_Y + 0.02, z: -2 + last.y + 0.146 + 0.03 * Math.sin(t * 6), w: 0.2, h: 0.35, flat: true, rot: 0 });
      if (id === 11 && t > RING11 - 0.5) { const u = clamp01((t - (RING11 - 0.45)) / 0.45); out.fx.push({ key: `ring|${qu(u, 12)}`, cw: 512, ch: 512, draw: (p) => ringCard(p, qu(u, 12)), x: O1 + MAP_PUMP[0], y: MAP_Y + 0.008, z: -2 + MAP_PUMP[1], w: 0.6, h: 0.6, flat: true, rot: 0 }); }
      if (id === 11) front(out, cam, DOC, 1.0, O1 + 0.5, 0, -4.4, stand("focus"), false);
      break;
    }
    case 12: { // neighbours fill tin cups at the pump, one hands a cup to a child
      const spots: [number, number][] = [[1.4, -12.2], [2.0, -13.1], [1.0, -11.4], [1.9, -11.6], [2.8, -12.4]];
      spots.forEach(([x, z], i) => front(out, cam, NB(i), 1.0, x, 0, z, stand(i === 1 ? "smile_closed" : "neutral", CUP(i % 2 ? clamp01(Math.sin(t * 1.5 + i) * 1.5 + 0.3) : 0.3))));
      front(out, cam, NB(6), 0.62, 3.0, 0, -13.0, stand("smile", CUP(clamp01(Math.sin(t * 1.9) + 0.4))));
      break;
    }
    case 13: { // boardroom: wall calendar "7 SEPT", then Snow unrolls the map before three boardmen
      const f0 = (t - 28.67) / 1.0;
      if (f0 < 1) camCard(out, cam, calKey("SEPT", "7", 0, false), 400, 520, (p) => calendarCard(p, "SEPT", "7", 0, false), 1.5, 0, 0.12 + 1.9 * smooth((f0 - 0.2) / 0.8), 0.7, 0.91);
      const pt: P2 = [0.15, -0.45];
      BMs(out, cam, [-0.75, 0, 0.75], [-2.9, -2.95, -2.9], t, [0, 1, 2], (i) => stand(i === 0 ? "stern" : i === 1 ? "squint" : "focus", i === 1 ? { arms: { r: { at: [0.85, 0.35] } } } : i === 0 ? { arms: { r: { at: pt } } } : {}), O3);
      const p: P2 = [-0.62, 0.15];
      front(out, cam, DOC, 0.85, O3 - 0.3, 0, -1.0, stand("smile_closed", { arms: { l: { at: p } }, items: [{ k: "paper", at: p, ang: 0.1 }, { k: "paper", at: [p[0] - 0.04, p[1] + 0.03], ang: -0.12 }, { k: "ledger", at: [p[0] - 0.08, p[1] + 0.08], ang: 0.05, n: 5 }] }));
      break;
    }
    case 14: { // the handle is lifted off ("handle" 32.71), neighbours lower their buckets
      const lifted = t > HANDLE14[0], u = clamp01((t - HANDLE14[0]) / 0.45), drop = clamp01((t - HANDLE14[0] - 0.75) / 0.35);
      const at: P2 = lifted ? [0.5 + 0.2 * u * (1 - drop), 0.85 - 2.05 * u * (1 - drop) + 0.2 * drop] : [0.45, 0.0];
      front(out, cam, NB(5), 1.05, 1.5, 0, -13.0, stand("neutral", { arms: { r: { at }, l: { at: [-0.1, 0.0] } }, items: lifted ? [{ k: "handle", at, ang: -1.0 + 1.3 * drop }] : [] }));
      for (const [i, x, z] of [[1, 0.6, -12.6], [3, 3.4, -12.6]] as const) front(out, cam, NB(i), 1.0, x, 0, z, stand("neutral", BUCKET(true)));
      const fl = clamp01((t - 32.06) / 0.25), after = fl >= 0.5;
      if (t > 32.06 && t < 33.3) camCard(out, cam, calKey("SEPT", after ? "8" : "7", fl, false), 400, 520, (p) => calendarCard(p, "SEPT", after ? "8" : "7", fl, false), 1.5, -0.2, 0.5, 0.3, 0.39);
      break;
    }
    case 15: { // warm morning: shutters open, neighbours step out, one carries a full bucket from the other side
      const walk = (i: number, x0: number, z0: number, dx: number, dz: number, fo: FrontOpts) => { const u = clamp01((t - 33.6) / 1.9); walker(out, cam, NB(i), 1.0, x0 + dx * u, 0, z0 + dz * u, dx || 0.001, dz || 0.001, t * 1.3, { ...fo, expr: "smile" }); };
      walk(0, 0.2, -4.6, 1.4, -4.8, bothBuckets); walk(1, -2.4, -8.0, 1.8, -3.0, BUCKET(false)); walk(2, 3.2, -6.5, -1.0, -5.6, BUCKET(false));
      front(out, cam, NB(3), 1.0, 1.0, 0, -8.6, stand("smile", BUCKET(false)));
      front(out, cam, NB(4), 1.0, 3.0, 0, -9.0, stand("smile"));
      break;
    }
    case 16: { // the Doctor at his desk (chart behind), then the letter
      const writing = t > 39.78;
      const at: P2 = writing ? [0.45, 0.65] : [0.12, -0.45];
      front(out, cam, DOC, 1.0, O1, 0, -3.35, stand(writing ? "smile_closed" : t > 38.5 ? "smile" : "think", { arms: { r: { at } } }), false);
      for (const b of BARS) fxCard(out, "bar", 36, 96, barCard, O1 + b.x, MAP_Y + 0.004, -2 + b.y, 36 / 853, 96 / 853, 0);
      out.fx.slice(-BARS.length).forEach((e) => { e.flat = true; });
      if (f >= 1193) { const u = clamp01((t - 39.78) / 0.72); fxCard(out, `letter|${qu(u, 22)}`, 500, 700, (p) => letterCard(p, qu(u, 22)), O1 + 0.2, MAP_Y + 0.012, -1.7, 0.5 * 0.9, 0.7 * 0.9, 0); out.fx[out.fx.length - 1].flat = true; }
      break;
    }
    case 17: { // boardmen nod at the pinned map and sign
      const nod = (k: number) => 0.05 * Math.sin(t * 5 + k);
      BMs(out, cam, [-0.85, -0.28, 0.85], [-2.6, -2.6, -2.6], t, [0, 1, 2], (i) => stand(i === 1 ? "smile_closed" : "neutral", { headTilt: nod(i), arms: i === 1 ? { r: { at: [0.7, 0.2 + 0.1 * Math.sin(t * 9)] } } : undefined }), O3, 0.85);
      front(out, cam, DOC, 0.85, O3 + 0.28, 0, -2.5, stand("neutral"));
      break;
    }
    case 18: { // well cross-section: drips fall from the cracked pipe, the water turns murky
      const ph = (t * 1.1) % 1, murk = smooth((t - WELL18[0]) / 2.2);
      fxCard(out, `well|${qu(ph, 12)}|${qu(murk, 10)}`, 900, 1600, (p) => wellCard(p, qu(ph, 12), qu(murk, 10)), O4, 4.0, 0, 4.5, 8.0);
      out.fx[out.fx.length - 1].billboardYaw = false;
      break;
    }
    case 19: { // the Doctor at the brewery gate, notebook open, question mark; brewers behind the gate
      const hat = t < 44.9, at: P2 = hat ? [0.3, -1.0] : [-0.45, 0.5];
      front(out, cam, DOC, 1.0, 4.3, 0, -14.3, stand("smile_closed", { arms: hat ? { r: { at } } : { l: { at } }, items: hat ? [] : [{ k: "ledger", at, ang: 0.15 }] }));
      front(out, cam, BR(1), 1.0, 6.0, 0, -13.2, stand("grin"));
      front(out, cam, BR(2), 1.0, 6.9, 0, -14.9, stand("smile"));
      const u = clamp01((t - 45.2) / 0.8);
      if (u > 0) nearHead(out, cam, `q|${qu(u)}`, 240, 300, (p) => fxQuestion(p, qu(u)), 4.3, 1.85, -14.3, 0.15, 0.1, 0.4, 0.5);
      break;
    }
    case 20: { // the glass held up on "guilty"; a neighbour turns away from the pump, green tick on "well"
      const at: P2 = [0.55, -0.42];
      front(out, cam, DOC, 1.0, 1.2, 0, -9.2, stand(t > 47.24 ? "raise" : "squint", { raise: t > 47.24 ? 1 : 0, arms: { r: { at } }, items: [{ k: "glass", at, s: 1.6 }] }));
      const turned = t > AVOID20;
      front(out, cam, NB(3), 1.0, 2.3, 0, -9.3, stand(turned ? "smile" : "stare", { ...BUCKET(false), back: turned }));
      if (t < 47.0 && t > 46.5) nearHead(out, cam, "q|0", 240, 300, (p) => fxQuestion(p, 0.6), 1.2, 1.85, -9.2, 0.2, 0.1, 0.4, 0.5);
      const u = clamp01((t - TICK20) / 0.6);
      if (u > 0 && t < TICK20 + 1.2) nearHead(out, cam, `tick|${qu(u)}`, 260, 260, (p) => tickCard(p, qu(u)), 2.3, 1.95, -9.3, 0.1, 0.0, 0.5, 0.5);
      break;
    }
    case 21: { // crane up to the brewery yard: brewers wave and roll a barrel
      const pos: [number, number][] = [[6.0, -14.8], [7.4, -16.0], [8.6, -16.8], [6.8, -17.4], [9.4, -15.4], [8.0, -18.6], [10.2, -17.8], [7.0, -19.6]];
      pos.forEach(([x, z], i) => front(out, cam, BR(i), 1.0, x, 0, z, stand(i % 2 ? "grin" : "smile", { arms: { r: { at: [0.8, -0.2 + 0.18 * Math.sin(t * 7 + i)] } } })));
      queue(2, "cup", 0);
      break;
    }
    case 22: { // eight brewers with folded arms, the Doctor ticks his notebook
      const fold: FrontOpts = { arms: { l: { at: [0.32, 0.52] }, r: { at: [-0.32, 0.52] } } };
      for (let i = 0; i < 4; i++) front(out, cam, BR(i), 1.0, 7.0 + 0.6 * i, 0, -18.8, stand("grin", fold));
      for (let i = 0; i < 4; i++) front(out, cam, BR(i + 4), 1.0, 7.3 + 0.6 * i, 0.22, -19.7, stand("smile", fold), false);
      const n = Math.min(6, Math.ceil(8 * clamp01((t - 52.4) / 1.3))), at: P2 = [-0.45, 0.5];
      front(out, cam, DOC, 1.0, 6.7, 0, -17.8, stand("smile_closed", { arms: { l: { at } }, items: [{ k: "ledger", at, ang: 0.15, n }] }));
      break;
    }
    case 23: { // beer tap macro, then the brewer turns his back on the pump and walks away
      if (f < 1693) { const u = clamp01((t - 53.9) / 1.6); camCard(out, cam, `tap|${qu(u, 60)}`, 600, 800, (p) => tapMugCard(p, qu(u, 60)), 1.3, 0, 0.1, 0.6, 0.8); }
      const walk = clamp01((t - 56.8) / 1.0), k = clamp01(Math.sin(t * 2.2) * 1.4 + 0.5), at: P2 = [0.4 - 0.28 * k, 0.45 - 0.95 * k];
      if (t < 56.7) front(out, cam, BR(0), 1.0, 6.5, 0, -14.2, stand("smile", { arms: { r: { at } }, items: [{ k: "mug", at, s: 1.6 }] }));
      else walker(out, cam, BR(0), 1.0, 6.5 + 1.2 * walk, 0, -14.2, 1, 0, t * 1.2, { expr: "smile", arms: { r: { at: [0.4, 0.45] } }, items: [{ k: "mug", at: [0.4, 0.45], s: 1.6 }] });
      break;
    }
    case 24: { // the queue drinks; a few glance sideways toward the brewery
      queue(7, "cupsip", 0, 1);
      break;
    }
    case 25: { // eight brewers raise mugs, the front one looks at the lens
      const mug = (sc = 1.6): FrontOpts => ({ arms: { r: { at: [0.62, -0.12] } }, items: [{ k: "mug", at: [0.62, -0.12], s: sc }] });
      const bl = t > 60.5 && t < 60.62 ? 1 : 0;
      [[6.5, -18.2], [8.3, -18.2], [5.9, -19.4], [7.0, -19.0], [8.8, -19.4], [9.8, -18.4], [6.0, -17.8]].forEach(([x, z], i) => front(out, cam, BR(i + 1), 1.0, x, 0, z, stand("grin", mug())));
      front(out, cam, BR(0), 1.0, 7.4, 0, -17.0, stand("neutral", { ...mug(1.7), blink: bl }));
      break;
    }
  }
  void [O1, O3, O4, TABLE8, curve, INK, ({} as V3), ({} as ArmPose), ({} as Item), RAT_W, RAT_H, pz];
  return out;
};

/** fixed-position soft/hard card (no camera offset) */
const camlessCard = (out: Stage, key: string, cw: number, ch: number, draw: (p: Pen) => void, x: number, y: number, z: number, w: number, h: number, soft = false) =>
  fxCard(out, key, cw, ch, draw, x, y, z, w, h, 0, soft);
/** boardmen along a table */
const BMs = (out: Stage, cam: CamInfo, xs: number[], zs: number[], _t: number, vs: number[], fo: (i: number) => FrontOpts, ox: number, sc = 0.95) => {
  xs.forEach((x, i) => front(out, cam, BM(vs[i]), sc, ox + x, 0, zs[i], fo(i)));
};
