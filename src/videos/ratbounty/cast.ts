// Our cast as lit flat sprites in the 3D world. Each frame every character asks for a drawing (a key + a draw call);
// the pool keeps one canvas per distinct drawing, so crowds in step share canvases. Characters are yaw-only billboards
// shaded by cardShade() (scene tint, bright floor, side gradient toward the sun, painted crescent in the drawing);
// standing ones get a soft multiply contact blob. Effects, macro cards and overlays are unlit cards.
// Cards, effects and blobs live on the NOINK layer so the world ink pass never outlines their quads.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, OFFICIAL, CATCHER, INSPECTOR, catcherVar, tailBand, fxContact, fxPuff, INK, Outfit, Expr, FrontOpts, SideOpts, Item, ArmPose, curve, P2,
} from "./toon";
import {
  RatO, ratSide, ratFront, ratRear, ratSit, coinPalm, coinCup, shearsMacro, stampMacro, tallyBoard, tailJar, tailPile, fxSweat, fxQuestion, fxSteam, fxCoinPop, fxCoin, fxFleck, fxDrip,
  fxBootsTop, RAT_W, RAT_H,
} from "./cards";
import {
  FPS, SHOTS, smooth, clamp01, lin, easeOut, CTR, CTR_TOP, OFF3, STUMP3, JAR3, POSTER, BOX3, TERR, FRUIT, DESK1, SEAT1, DRAIN1, STAND1, O1, O2, O4, SHAFT2, BOARDP2, PIPE2,
  GATE4, TABLE4, CAGE4, STRAW4, BUCKET4, HUTCH_Z, COIN2, RAT16, TAIL19, FLOOD6, COIN8, BOARD10, STAMP14, SPY15, MACRO16, COIN17, POP18, SNIP20, STAMP25, FLOOD26, STEAM26, SNAP27,
} from "./story";
import type { Light, V3 } from "./story";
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
const OFF: Who = { i: 1, o: OFFICIAL, okey: "off" };
const CAT: Who = { i: 2, o: CATCHER, okey: "cat" };
const INS: Who = { i: 3, o: INSPECTOR, okey: "ins" };
const crowdWho = (v: number): Who => ({ i: 10 + (v % 6), o: catcherVar(v % 6), okey: "cv" + (v % 6) });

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
const CONTACT: Record<Light, [number, number, number]> = { street: [0.24, 0.2, 0.33], office: [0.34, 0.3, 0.34], sewer: [0.2, 0.26, 0.28], dusk: [0.24, 0.2, 0.33] };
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

type RatSpec = RatO & { sc?: number; shadow?: boolean };
/** a rat at (x, y, z), moving (dx, dz) (0, 0 = facing the lens): side view mirrored toward the motion, front / rear view when running at / away from the lens */
const rat = (out: Stage, cam: CamInfo, x: number, y: number, z: number, dx: number, dz: number, o: RatSpec = {}) => {
  const sc = o.sc ?? 0.55;
  const d = cam.pos.distanceTo(tmp.set(x, y + 0.2, z)) / sc;
  const k = rtier(d);
  const tx = cam.pos.x - x, tz = cam.pos.z - z, tl = Math.hypot(tx, tz) || 1, dl = Math.hypot(dx, dz);
  const c = dl > 1e-6 ? (tx * dx + tz * dz) / (tl * dl) : 1;
  const ro: RatO = { phase: q(o.phase ?? 0, 8), tail: o.tail ?? 1, sway: q(o.sway ?? 0, 4), blink: o.blink, stride: o.stride, scratch: o.scratch, tone: q(o.tone ?? 0, 6), stump: o.stump };
  const view = c > 0.62 ? "front" : c < -0.62 && dl > 1e-6 ? "rear" : "side";
  const mirror = view === "side" && dx * cam.right.x + dz * cam.right.z < 0;
  const key = `R|${view}|${fkey(ro)}`;
  out.places.push({
    key, x, y, z, scale: sc, mirror, geo: "rat", size: [Math.round(RAT_W * k), Math.round(RAT_H * k), k],
    draw: (p) => (view === "side" ? ratSide(p, ro) : view === "rear" ? ratRearDraw(p, ro) : ratFront(p, ro)),
  });
  if (o.shadow !== false) blob(out, x, y, z, sc * 0.75);
};
const ratRearDraw = (p: Pen, o: RatO) => ratRear(p, o);
/** Stump: sits up facing the lens */
const stump = (out: Stage, cam: CamInfo, x: number, y: number, z: number, sc: number, blink = 0) => {
  const d = cam.pos.distanceTo(tmp.set(x, y + 0.2, z)) / sc, k = rtier(d), ro: RatO = { blink: q(blink, 2) };
  out.places.push({ key: `R|sit|${fkey(ro)}`, x, y, z, scale: sc, geo: "rat", size: [Math.round(RAT_W * k), Math.round(RAT_H * k), k], draw: (p) => ratSit(p, ro) });
  blob(out, x, y, z, sc * 0.8);
};

const fxCard = (out: Stage, key: string, cw: number, ch: number, draw: (p: Pen) => void, x: number, y: number, z: number, w: number, h: number, rot = 0, soft = false) =>
  out.fx.push({ key, cw, ch, draw, x, y, z, w, h, rot, soft });
/** overlay card near a head, offset sideways on the lens's right vector */
const nearHead = (out: Stage, cam: CamInfo, key: string, cw: number, ch: number, draw: (p: Pen) => void, x: number, y: number, z: number, dxs: number, dy: number, w: number, h: number) =>
  fxCard(out, key, cw, ch, draw, x + cam.right.x * dxs - cam.fwd.x * 0.25, y + dy, z + cam.right.z * dxs - cam.fwd.z * 0.25, w, h);
const qu = (v: number, n = 24) => Math.round(clamp01(v) * n) / n;

/** a rat tail lying on the counter */
const tailLoose = (p: Pen, kk: number) => {
  tailBand(p, curve([20, 60], [100 + kk * 20, 18], [190, 54], 12).concat(curve([190, 54], [250, 86], [292, 40], 8).slice(1)), 18, 6);
};
/** the Catcher's hand lifting a tail into frame (hook) */
const handTail = (p: Pen, sway: number) => {
  const SK = "#e6b88a", SKD = "#c99668", SL = "#2f4a8a";
  p.poly([[250, 170], [460, 150], [470, 330], [250, 320]], SL, 9);
  p.stroke([[330, 190], [330, 310]], 5, "#25396e");
  p.poly([[200, 205], [290, 190], [292, 300], [200, 290]], SK, 9);
  p.ell(168, 232, 44, 46, SK, 9);
  p.poly([[120, 262], [190, 270], [188, 330], [128, 322]], SK, 8);
  p.stroke([[150, 215], [140, 255]], 5, SKD);
  const base: P2 = [150, 300];
  const pts = curve(base, [140 + sway * 22, 520], [112 + sway * 40, 800], 14).concat([[96 + sway * 44, 780], [84 + sway * 40, 750]]);
  tailBand(p, pts, 22, 7);
  p.ell(132, 292, 34, 26, SK, 9);
};


/** small stamp coming down on a tail at the counter (shot 14): u 0..1, lands at 0.5 */
const stampSmall = (p: Pen, u: number) => {
  const hit = 0.5, down = u < hit ? (u / hit) ** 2 : 1 - clamp01((u - hit - 0.1) / 0.35), sy = 20 + 130 * down;
  if (u >= hit) p.poly([[70, 205], [230, 205], [226, 250], [74, 250]], "#c82a2a", 6);
  p.poly([[110, sy - 150], [190, sy - 150], [186, sy - 40], [114, sy - 40]], "#a2663a", 7);
  p.poly([[70, sy - 44], [230, sy - 44], [226, sy + 14], [74, sy + 14]], "#8a4a2a", 7);
  p.poly([[78, sy + 10], [222, sy + 10], [220, sy + 30], [80, sy + 30]], "#c82a2a", 5);
  if (u >= hit && u < hit + 0.2) for (let i = 0; i < 6; i++) { const a = i * 1.05 + 0.2, r = 90 + 50 * (u - hit) * 5; p.dot(150 + Math.cos(a) * r, 225 + Math.sin(a) * r * 0.35, 8, "#c82a2a"); }
};

const headOf = (sc: number, y: number) => y + 1.45 * sc;

// ---------------- staging ----------------
/** a stream of rats running down the tunnel toward -z; positions are measured from the camera so the swarm fills the frame */
const ratSwarm = (out: Stage, cam: CamInfo, t: number, n: number, v: number, t0: number, seed: number, tail: 0 | 1 | 2 = 1) => {
  for (let i = 0; i < n; i++) {
    const d0 = 1.4 + 38 * hh(i, seed) ** 1.6, lane = hh(i, seed + 5);
    const z = cam.pos.z + d0 - 0.0 * v * (t - t0) - v * (t - t0);
    if (z < cam.pos.z + 0.6) continue;
    const x = O2 + (lane - 0.5) * 3.2, onLedge = Math.abs(x - O2) > 0.85;
    rat(out, cam, x, onLedge ? 0.45 : -0.26, z, 0, -1, { sc: 0.44 + 0.14 * hh(i, seed + 2), tail, phase: t * 3.2 + hh(i, 3), tone: (hh(i, 8) - 0.5) * 0.5, shadow: false });
  }
};

/** everything with a face (and every card) in shot `id` at time t */
export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1];
  LN = s.light; tNow = t; sNow = id;
  findSun(cam, SUN);
  const L = 2 / FPS;
  const sec = (f: number) => f / FPS;
  const [cx, , cz] = CTR;
  switch (id) {
    case 1: case 27: {
      // the counter: the Official behind it, Stump on top, the jar; hook: a tail lies on the counter and a hand holds another up
      const last = id === 27;
      front(out, cam, OFF, 1.0, OFF3[0], 0, OFF3[2], stand(last ? "stare" : "neutral", { raise: last ? 0 : 1 }), false);
      stump(out, cam, STUMP3[0], STUMP3[1], STUMP3[2], last ? 0.7 : 0.62, last && t > 57.3 && t < 57.45 ? 1 : 0);
      fxCard(out, `jar|${last ? 40 : 14}`, 400, 600, (p) => tailJar(p, last ? 40 : 14), JAR3[0], CTR_TOP + 0.3, JAR3[2], 0.4, 0.6);
      if (!last) {
        fxCard(out, "tailLoose", 300, 80, (p) => tailLoose(p, 0), cx + 0.55, CTR_TOP + 0.005, cz + 0.12, 0.62, 0.17, 0.5);
        fxCard(out, "tailLoose2", 300, 80, (p) => tailLoose(p, 1), cx + 0.25, CTR_TOP + 0.008, cz - 0.1, 0.5, 0.14, -0.3);
        const sw = Math.sin(t * 5.5) * 0.5;
        const p0 = cam.pos.clone().addScaledVector(cam.fwd, 1.9).addScaledVector(cam.right, 0.33).addScaledVector(cam.up, 0.06);
        out.fx.push({ key: `handTail|${q(sw, 6)}`, cw: 480, ch: 900, draw: (p) => handTail(p, q(sw, 6)), x: p0.x, y: p0.y, z: p0.z, w: 0.62, h: 1.16, rot: 0 });
      }
      break;
    }
    case 2: {
      const k = sec(0);
      void k;
      // macro on the palm (card) with the first catcher behind it, then the queue down the street
      const catchers: [number, number][] = [];
      for (let i = 0; i < 8; i++) catchers.push([0.42 + (i % 2 ? 0.42 : -0.18) * (i ? 1 : 0), -9.1 + 1.12 * i]);
      catchers.forEach(([x, z], i) => {
        const fo = stand(i === 0 ? "smile" : "neutral", { arms: { r: { at: [0.8, -0.05] }, l: { at: [-0.42, 1.0] } }, items: [{ k: "tail", at: [0.8, -0.05], len: 0.95, sway: Math.sin(t * 4 + i) * 0.5 }] });
        front(out, cam, i === 0 ? CAT : crowdWho(i), 1.0, x, 0, z, fo);
      });
      if (t < 4.0 || true) {
        const u = clamp01((t - COIN2 + 0.45) / 0.9);
        const showMacro = t < 3.55;
        if (showMacro) fxCard(out, `palm|${qu(u, 30)}`, 900, 900, (p) => coinPalm(p, qu(u, 30)), 0.42, 1.2, -9.34, 0.92, 0.92);
      }
      break;
    }
    case 3: {
      front(out, cam, OFF, 1.0, SEAT1[0], 0.0, SEAT1[2] + 0.45, stand(t > 5.3 ? "nervous" : "stare", { look: 0 }), false);
      const u = clamp01((t - 5.45) / 0.8);
      if (u > 0 && u < 1) nearHead(out, cam, `sweat|${qu(u)}`, 200, 240, (p) => fxSweat(p, qu(u)), SEAT1[0], 1.75, SEAT1[2] + 0.45, -0.2, 0.15, 0.4, 0.48);
      break;
    }
    case 4: {
      // boots passing over the grate (top-down cards on the slab)
      for (let i = 0; i < 2; i++) {
        const ph = ((t - 6.1) * 0.9 + i * 0.5) % 1;
        out.fx.push({ key: `boots|${qu(ph, 8)}`, cw: 300, ch: 400, draw: (p) => fxBootsTop(p, qu(ph, 8)), x: O2 - 1.35 + i * 0.5, y: 4.33, z: SHAFT2[2] - 1.8 + ph * 3.6, w: 0.5, h: 0.67, flat: true, rot: Math.PI });
      }
      for (let i = 0; i < 3; i++) rat(out, cam, O2 + 0.2 + i * 0.3, -0.26, -9 - i * 2.2, 0, -1, { sc: 0.5, phase: t * 3 + i * 0.3, shadow: false });
      break;
    }
    case 5: {
      if (t < sec(289) + 1e-6) { // rats stream along the left ledge ahead of the lens and run into the pipe mouth
        for (let i = 0; i < 40; i++) {
          const lane = hh(i, 2), z = cam.pos.z - 2.6 - 0.45 * i - 1.2 * hh(i, 1);
          let x = O2 - 1.15 - 0.45 * lane;
          if (z < PIPE2[2] + 3) x = x + (PIPE2[0] - 0.1 - x) * smooth((PIPE2[2] + 3 - z) / 2.8);
          if (z < PIPE2[2] - 0.2) continue;
          rat(out, cam, x, 0.45, z, 0, -1, { sc: 0.62 + 0.12 * hh(i, 4), phase: t * 3.4 + hh(i, 3), tone: (hh(i, 8) - 0.5) * 0.4, shadow: false });
        }
      } else { // out of the floor drain
        const t0 = sec(289);
        for (let i = 0; i < 16; i++) {
          const a = (hh(i, 1) < 0.5 ? -1 : 1) * (0.7 + 0.8 * hh(i, 6)), v = 0.9 + 1.5 * hh(i, 2), ts = t0 + i * 0.05, e = t - ts;
          if (e < 0) continue;
          const x = DRAIN1[0] + Math.sin(a) * v * e * 0.85, z = DRAIN1[2] + Math.cos(a) * v * e * 0.85 + 0.1, y = 0.03 + Math.max(0, 0.6 * Math.sin(e * 8)) * Math.max(0, 1 - e * 1.6);
          rat(out, cam, x, y, z, Math.sin(a), Math.cos(a), { sc: 0.42, phase: t * 3.4 + i * 0.13, shadow: false });
        }
        front(out, cam, OFF, 1.0, STAND1[0], 0, STAND1[2], stand("shock"), true);
      }
      break;
    }
    case 6: {
      const k = clamp01((t - FLOOD6) / (7 / 30));
      const shock = t < FLOOD6;
      front(out, cam, OFF, 1.0, STAND1[0], 0, STAND1[2], stand(shock ? "stare" : "ring", { flood: k > 0 ? { col: "#7bc84a", k } : undefined }), true);
      for (let i = 0; i < 18; i++) {
        const side = hh(i, 1) < 0.5 ? -1 : 1;
        const x = DRAIN1[0] + side * (0.25 + 0.8 * hh(i, 3) + 0.12 * Math.sin(t * 2 + i)), z = DRAIN1[2] - 0.3 + 0.9 * hh(i, 4);
        rat(out, cam, x, 0.03, z, side, 0.1, { sc: 0.45, phase: t * 3 + i * 0.17, shadow: false });
      }
      const u = clamp01((t - FLOOD6 - 0.1) / 0.8);
      if (u > 0) nearHead(out, cam, `sweat|${qu(u)}`, 200, 240, (p) => fxSweat(p, qu(u)), STAND1[0], 1.55, STAND1[2], -0.42, 0.25, 0.4, 0.48);
      break;
    }
    case 7: {
      const f = t * FPS;
      if (f < 405) { // down the ladder
        const k = smooth((f - 373) / 30);
        front(out, cam, CAT, 1.0, O2 - 1.22, 3.9 - 3.4 * k, SHAFT2[2] - 0.55, stand("smile", { items: [{ k: "lantern", at: [-0.62, 0.55], s: 1.2 }], arms: { l: { at: [-0.62, 0.55] }, r: { at: [0.7, 0.2] } } }), false);
      } else { // along the ledge, stick raised, rats flee ahead
        const z = -6.2 - 4.2 * (f - 405) / 22;
        walker(out, cam, CAT, 1.0, O2 - 1.3, 0.45, Math.max(z, -12.5), 0, -1, (f - 405) / 14, { expr: "smile" }, true);
        for (let i = 0; i < 12; i++) {
          const zz = Math.max(z, -12.5) - 1.2 - 0.55 * i - 6 * (t - 13.5), x = O2 - 1.0 - 0.6 * hh(i, 2);
          rat(out, cam, x, 0.45, zz, 0, -1, { sc: 0.4, phase: t * 3.6 + i * 0.2, shadow: false });
        }
      }
      break;
    }
    case 8: {
      const u = clamp01((t - 14.45) / 1.1);
      fxCard(out, `cup|${qu(u, 30)}`, 900, 900, (p) => coinCup(p, qu(u, 30)), O2 - 0.9, 1.3, -12.55, 0.9, 0.9);
      front(out, cam, CAT, 1.0, O2 - 1.4, 0.45, -13.4, stand("grin"), false);
      break;
    }
    case 9: case 10: {
      for (let i = 0; i < 10; i++) {
        const z = -14.4 - 0.95 * i, sw = Math.sin(t * 6 + i * 0.8) * 0.5 + 0.5;
        const fo = stand("smile", { arms: { l: { at: [-0.55, 0.5] }, r: { at: [0.62, 0.15 - 0.2 * sw] } }, items: [{ k: "lantern", at: [-0.55, 0.5], s: 1.1 }, { k: "stick", at: [0.62, 0.15 - 0.2 * sw], ang: -1.0 - 0.7 * sw, len: 1.5 }] });
        front(out, cam, crowdWho(i), 0.82, O2 - 1.3 - 0.1 * (i % 2), 0.45, z, fo, true);
      }
      if (id === 10) {
        const u = (t - BOARD10[0]) / (BOARD10[1] - BOARD10[0]), val = 20000 * easeOut(u);
        const done = u >= 1;
        fxCard(out, `board|${Math.round(val / 250)}|${done}`, 600, 460, (p) => tallyBoard(p, Math.round(val / 250) * 250 * (done ? 0 : 1) + (done ? 20000 : 0), done), O2 - 1.15, 1.5, -27.4, 1.0, 0.77);
      }
      break;
    }
    case 11: {
      const lo = Math.min(0.95, Math.max(0, (t - 19.4) * 2));
      front(out, cam, OFF, 1.0, SEAT1[0], 0.85, SEAT1[2] - 0.05, {
        mode: "feetup", expr: "smile", arms: { l: { at: [-0.5, 0.72] }, r: { at: [0.66, 0.12] } },
        items: [{ k: "teacup", at: [-0.5, 0.72] }, { k: "ledger", at: [0.66, 0.12], ang: -0.25, n: 1 + Math.floor((t - 18.9) * 2) }],
      }, false);
      void lo;
      break;
    }
    case 12: {
      ratSwarm(out, cam, t, 260, 5.5, 21.7, 2);
      front(out, cam, CAT, 0.9, O2 - 1.2, 0.45, -33.5, stand("sad", { items: [{ k: "stick", at: [0.6, 0.6], ang: 1.3, len: 1.5 }], arms: { r: { at: [0.6, 0.6] } } }), false);
      break;
    }
    case 13: {
      const sm = Math.sin(t * 9) * 0.04;
      front(out, cam, OFF, 1.0, BOX3[0] - 0.1, 0.45, BOX3[2] - 0.5, stand("smile", { arms: { l: { at: [0.1 + sm, -0.55] }, r: { at: [0.62, -0.45 + sm] } } }), false);
      for (let i = 0; i < 6; i++) front(out, cam, crowdWho(i + 2), 0.9, -2.2 + i * 0.45, 0, -8.5 + 1.1 * (i % 3), stand("neutral", { look: i % 2 ? 1 : -1 }));
      break;
    }
    case 14: {
      const f = t * FPS;
      const run = Math.min(1, Math.max(0, (t - 24.4) / 1.9));
      for (let i = 0; i < 30; i++) {
        const lane = (hh(i, 1) - 0.5) * 4.6, x0 = Math.abs(lane + 0.2) < 0.8 ? lane + 1.4 * Math.sign(lane + 0.01 || 1) : lane;
        const z0 = -0.5 - 7 * hh(i, 2), tz = -8.4 - 0.5 * hh(i, 3) + 0.35 * (i % 3), z = z0 + (tz - z0) * smooth(run) * 0.98 - 0.0 * f;
        const ph = t * 2.6 + hh(i, 4);
        const fo: FrontOpts = { back: true, items: [{ k: "tail", at: [0.62, -0.4], len: 0.9, sway: Math.sin(t * 8 + i) * 0.5 }], arms: { r: { at: [0.62, -0.4] } }, expr: "grin" };
        if (z < -8.3 && run >= 0.99) continue;
        walker(out, cam, crowdWho(i), 0.9, x0 + (-1.4 - x0) * 0.0, 0, z, 0, -1, ph, { ...fo, mode: "march" }, true);
      }
      front(out, cam, OFF, 1.0, OFF3[0], 0, OFF3[2], stand(t > STAMP14 - L ? "smile" : "neutral"), false);
      fxCard(out, `jar|22`, 400, 600, (p) => tailJar(p, 22), JAR3[0], CTR_TOP + 0.3, JAR3[2], 0.4, 0.6);
      const su = clamp01((t - (STAMP14 - 0.2)) / 0.7);
      if (su > 0 && su < 1) fxCard(out, `stampS|${qu(su, 30)}`, 300, 300, (p) => stampSmall(p, qu(su, 30)), cx + 0.12, CTR_TOP + 0.34, cz + 0.45, 0.7, 0.7);
      const sp = 0;
      for (let i = 0; i < 6; i++) if (t > STAMP14 - 0.2) {
        const e = t - STAMP14 + 0.2;
        fxCard(out, `coinfly|${i}|${q(e * 12 + i, 8)}`, 160, 160, (p) => fxCoin(p, q(e * 12 + i, 8)), cx + (hh(i, 1) - 0.5) * 1.3, CTR_TOP + 0.2 + e * 1.4 * (0.5 + hh(i, 2)) - 2.4 * e * e, cz + 0.4, 0.14, 0.14);
      }
      void sp;
      break;
    }
    case 15: {
      const ext = clamp01((t - SPY15[0]) / (SPY15[1] - SPY15[0]));
      const e = ext * ext * (3 - 2 * ext);
      front(out, cam, OFF, 1.0, TERR[0], TERR[1], TERR[2], stand(ext > 0.2 ? "raise" : "squint", { raise: 1, arms: { r: { at: [0.55, -0.15 - 0.2 * e] }, l: { at: [-0.5, 0.5] } }, items: [{ k: "spyglass", at: [0.55, -0.15 - 0.2 * e], ang: -0.9, ext: e }] }), false);
      const u = clamp01((t - 28.05) / 0.7);
      if (u > 0) nearHead(out, cam, `q|${qu(u)}`, 240, 300, (p) => fxQuestion(p, qu(u)), TERR[0], TERR[1] + 1.55, TERR[2], 0.4, 0.2, 0.42, 0.52);
      break;
    }
    case 16: {
      const f = t * FPS;
      if (f < 944) { // spyglass view: twelve tailless rats stroll past the fruit stall
        for (let i = 0; i < 12; i++) {
          const x = -3.8 + 0.62 * i + 0.5 * (t - 29.9), z = -25.2 + 0.35 * Math.sin(i * 1.7);
          rat(out, cam, x, 0, z, 1, 0, { sc: 0.7, tail: 0, stump: true, phase: t * 1.8 + i * 0.37, scratch: i === 6 ? t * 0.6 + 0.2 : 0, tone: (hh(i, 5) - 0.5) * 0.3 });
        }
      } else {
        rat(out, cam, RAT16[0] + 0.25, 0.33, RAT16[2], 1, 0, { sc: 0.9, tail: 0, stump: true, phase: 0.1, stride: 0, blink: 0, shadow: false });
      }
      break;
    }
    case 17: {
      front(out, cam, CAT, 1.0, 4.0, 0, -18.3, stand(t < 33.2 ? "think" : "sad", { arms: { r: { at: [0.7, 0.1] }, l: { at: [-0.45, 1.0] } }, items: [{ k: "deadrat", at: [0.7, 0.1], s: 1.0 }], headTilt: 3 * Math.sin(t * 2) }), true);
      const u = clamp01((t - COIN17) / 0.8);
      if (u > 0) fxCard(out, `coinpop|${qu(u)}`, 300, 400, (p) => fxCoinPop(p, qu(u)), 4.62, 1.0 + 0.0, -18.0, 0.35, 0.47);
      break;
    }
    case 18: {
      const f = t * FPS;
      const opened = clamp01((t - 35.9) / 0.35);
      front(out, cam, CAT, 1.0, O4 - 1.3, 0, -7.4, stand("grin", { arms: { r: { at: [0.62, 0.5] } } }), true);
      // Stump runs from the cage to the straw
      const run = clamp01((t - 36.15) / 0.75), sx = CAGE4[0] + 0.1 + (STRAW4[0] - 1.1 - CAGE4[0]) * run;
      if (opened > 0.3) rat(out, cam, run > 0 ? sx : CAGE4[0] + 0.1, 0, run > 0 ? -8.3 - 0.5 * run : CAGE4[2], 1, 0, { sc: 0.62, tail: 0, stump: true, phase: t * 3.4 }, );
      else stump(out, cam, CAGE4[0] + 0.1, 0.02, CAGE4[2] + 0.05, 0.62);
      // six baby rats pop out of the straw mound on "more rats" (spread across the mound face the camera sees, staggered in depth)
      for (let i = 0; i < 6; i++) {
        const ts = POP18 + 0.05 + i * 0.1, e = t - ts;
        if (e < 0) continue;
        const k = Math.min(1, e / 0.2), pop = Math.sin(Math.PI * Math.min(1, e / 0.3)) * 0.18 * (1 - k * 0.5);
        const u = (i - 2.5) * 0.36, v = 0.75 + (i % 2) * 0.35;
        const px = STRAW4[0] - 0.48 * v + 0.88 * u, pz = STRAW4[2] + 0.88 * v + 0.48 * u;
        const r = Math.hypot(px - STRAW4[0], pz - STRAW4[2]) / 1.5, h = 0.5 * Math.sqrt(Math.max(0, 1 - r * r)) * 1.05 + 0.04;
        rat(out, cam, px, h + pop, pz, i % 2 ? -1 : 1, 0, { sc: 0.62 * Math.min(1, 0.4 + e / 0.12), tail: 1, phase: e * 3 + i * 0.2, shadow: false });
      }
      void f;
      break;
    }
    case 19: {
      for (let i = 0; i < 12; i++) {
        if (t * FPS >= 1164 && (i === 6 || i === 7)) continue;
        const bx = O4 - 6.05 + i * 1.1, sw = Math.sin(t * 6 + i * 0.7);
        rat(out, cam, bx, 0.78, TABLE4[2] - 0.05, i % 3 === 1 ? -1 : 1, 0, { sc: 0.55, tail: 2, sway: sw, phase: 0.1, stride: 0, shadow: false });
      }
      if (t * FPS >= 1164) { // snap macro on one tail with a coin balanced on it (the last tail lifts the coin)
        const lift = clamp01((t - 39.0) / 0.5), sw = Math.sin(t * 5) * 0.3;
        rat(out, cam, TAIL19[0] + 0.61, TAIL19[1] - 0.277, TAIL19[2], 1, 0, { sc: 1.4, tail: 2, sway: sw, shadow: false });
        fxCard(out, `coin19|${qu(lift, 10)}`, 160, 160, (p) => fxCoin(p, 0.3), TAIL19[0] + 0.044, TAIL19[1] + 0.09 + 0.07 * lift, TAIL19[2] + 0.02, 0.17, 0.17);
      }
      break;
    }
    case 20: {
      const u = clamp01(0.46 + (t - SNIP20) * 0.87 + (t < SNIP20 ? 0 : 0));
      const uu = clamp01(((t - 39.77) / 0.53) * 0.46 + (t >= SNIP20 ? (t - SNIP20) * 0.4 : 0));
      void u;
      fxCard(out, `shears|${qu(uu, 40)}`, 900, 900, (p) => shearsMacro(p, qu(uu, 40)), O4 + 0.06, 1.17, -8.0, 0.9, 0.9);
      break;
    }
    case 21: {
      const f = t * FPS;
      if (t < 41.3) { /* before the release */ }
      const ru = clamp01((t - 41.45) / 1.0); // dashes out on "free" (41.68)
      front(out, cam, CAT, 1.0, BUCKET4[0], 0.34, BUCKET4[2] - 0.12, { mode: "sit", expr: t > 43.0 ? "smile" : "stern", arms: { l: { at: [-0.42, 0.7] }, r: { at: [0.4, 0.6] } }, items: [{ k: "watch", at: [0.4, 0.6] }] }, false);
      if (ru < 1) rat(out, cam, CAGE4[0] + 0.45 + 3.0 * ru, 0.45 * Math.sin(Math.PI * Math.min(1, ru * 1.6)), CAGE4[2] + 0.75, 1, 0, { sc: 0.7, tail: 0, stump: true, phase: t * 3.4 });
      else rat(out, cam, STRAW4[0] - 0.4, 0, STRAW4[2] + 0.4, 0, 0, { sc: 0.55, tail: 0, stump: true, phase: 0 });
      void f;
      break;
    }
    case 22: {
      front(out, cam, INS, 1.0, O4 + 0.25, 0, 1.1, stand(t > 45.3 ? "squint" : "stare", { arms: { l: { at: [-0.5, 0.55] }, r: { at: [0.5, 0.15] } }, items: [{ k: "clipboard", at: [-0.5, 0.55], s: 1.1, ang: -0.1 }], raise: 1 }), true);
      break;
    }
    case 23: {
      const rows = HUTCH_Z.length;
      for (let r = 0; r < rows; r++) for (let i = 0; i < 7; i++) {
        const hx = O4 - 9.6 + i * 3.2, k = r * 7 + i;
        rat(out, cam, hx - 0.1 + 0.2 * hh(k, 1), 0.34, HUTCH_Z[r] + 0.1, 0, 0, { sc: 0.75, tail: 1, sway: Math.sin(t * 4 + k * 0.8), phase: t * 0.8 + k * 0.1, shadow: false });
      }
      const x = O4 + 0.7, z = HUTCH_Z[0] + 2.4;
      front(out, cam, crowdWho(2), 1.0, x, 0, z, stand("smile", { arms: { r: { at: [0.6, 0.45] } }, items: [{ k: "scoop", at: [0.6, 0.45], ang: 0.9 }] }), true);
      break;
    }
    case 24: {
      const k = clamp01((t - 48.9) / 1.2);
      front(out, cam, OFF, 1.0, OFF3[0], 0, OFF3[2] - 0.3, stand("nervous"), false);
      fxCard(out, `pile|${qu(k, 10)}`, 1000, 700, (p) => tailPile(p, qu(k, 10)), cx + 0.0, CTR_TOP + 0.5, cz + 0.5, 2.2, 1.54);
      const nR = 130;
      for (let i = 0; i < nR; i++) {
        const col = i % 4;
        const x = col === 0 ? -3.2 + 0.4 * hh(i, 1) : col === 1 ? 3.0 + 0.5 * hh(i, 2) : -2.6 + 5.2 * hh(i, 3);
        const z = -3.0 - 15 * hh(i, 4), y = col === 0 || col === 1 ? 2.65 * (hh(i, 5) < 0.5 ? 1 : 0) : 0;
        rat(out, cam, x, y, z, (hh(i, 6) < 0.5 ? 1 : -1), 0, { sc: 0.85, tail: 0, stump: true, phase: t * 1.6 + hh(i, 7), scratch: hh(i, 9) < 0.1 ? 0.3 : 0, shadow: y === 0 });
      }
      break;
    }
    case 25: {
      const u = clamp01(0.4 + (t - STAMP25) * 0.364);
      fxCard(out, `stamp|${qu(u, 40)}`, 900, 900, (p) => stampMacro(p, qu(u, 40)), O1 + 0.05, 1.3, -1.25, 0.72, 0.72);
      break;
    }
    case 26: {
      const k = clamp01((t - FLOOD26) / (7 / 30));
      front(out, cam, OFF, 1.0, STAND1[0], 0, STAND1[2], stand(k > 0.5 ? "shock" : "stare", { flood: k > 0 ? { col: "#9a5ad0", k } : undefined }), true);
      front(out, cam, INS, 1.0, STAND1[0] + 0.85, 0, STAND1[2] + 0.1, stand("neutral", { arms: { l: { at: [-0.58, 0.45] } }, items: [{ k: "paper", at: [-0.58, 0.45], ang: 0.1 }] }), true);
      const u = clamp01((t - STEAM26) / 0.8);
      if (u > 0) fxCard(out, `steam|${qu(u)}`, 520, 300, (p) => fxSteam(p, qu(u)), STAND1[0], 1.7, STAND1[2], 1.4, 0.8);
      break;
    }
  }
  void [O1, O2, O4, SHAFT2, BOARDP2, PIPE2, GATE4, TABLE4, MACRO16, lin, DESK1, SEAT1, fxPuff, fxFleck, fxDrip, INK, OFF3, COIN8, ({} as V3), ({} as ArmPose), ({} as Item)];
  return out;
};
