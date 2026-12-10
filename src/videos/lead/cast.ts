// Our cast as lit flat sprites in the 3D world (inherited from the RatBounty prototype). Each frame every character asks for a
// drawing (a key + a draw call); the pool keeps one canvas per distinct drawing. Characters are yaw-only billboards shaded by
// cardShade(); effects, macro cards and overlays are unlit cards on the NOINK layer.
import * as THREE from "three";
import { Pen, bodyFront, bodySide, INK, Outfit, Expr, FrontOpts, SideOpts, fxContact } from "./toon";
import { fxSweat, fxQuestion } from "./cards";
import * as C from "./leadcards";
import {
  FPS, SHOTS, smooth, clamp01, easeOut, XL, XC, XO, XI, XI2, XS, XF, SCI_LAB, BOARD, READ, VIAL, GLOBE, PUMP, CAR, DESK, SEAT, SILL_C,
  NEEDLE2, DOTS5, DUST6, BANNER11, SLAB12, DIP16, SLAP22, SNATCH23, FLIP24, STAMP25,
} from "./story";
import type { Light } from "./story";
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
  scale?: number; mirror?: boolean; yaw?: number; geo?: "body"; roll?: number; size?: [number, number, number];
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

// ---------------- light ----------------
const SUN = new THREE.Vector3(0.5, 0.75, -0.4).normalize();
const tmp = new THREE.Vector3();
let LN: Light = "lab";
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
const SCI: Who = { i: 1, o: { jacket: "#e8e4d0", pants: "#4a4a5c", boots: INK, hat: "hair", hair: "#3a2a22", collar: "#ffffff", belt: null }, okey: "sci" };
const GOWN: Who = { i: 1, o: { jacket: "#f4f7fb", pants: "#f4f7fb", boots: "#dfe4ec", hat: "cap", cap: "#f4f7fb", skin: "#ffe2c2" }, okey: "gown" };
const COAT: Who = { i: 1, o: { jacket: "#e8742a", pants: "#3a3a4a", boots: "#2a2430", hat: "cap", cap: "#e8742a", collar: "#f4f4ee" }, okey: "coat" };
const SUIT: Who = { i: 2, o: { jacket: "#6e727e", pants: "#5a5e6a", boots: INK, hat: "slick", hair: "#2a2a30", collar: "#ffffff", bow: "#c0353a", buttons: "#c9c9d0", build: "stout" }, okey: "suit" };
const KIDW: Who = { i: 3, o: { jacket: "#f2c41c", pants: "#2a4a8a", boots: "#2a2430", hat: "cap", cap: "#f2c41c", build: "kid" }, okey: "kid" };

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
const CONTACT: Record<Light, [number, number, number]> = { lab: [0.3, 0.34, 0.3], clean: [0.5, 0.56, 0.7], cool: [0.3, 0.38, 0.55], street: [0.24, 0.2, 0.33], office: [0.34, 0.3, 0.34], clear: [0.4, 0.44, 0.6] };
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
const lerpN = (a: number, b: number, k: number) => a + (b - a) * k;
const sci = (out: Stage, cam: CamInfo, who: Who, sc: number, x: number, y: number, z: number, expr: Expr, extra: FrontOpts = {}, shadow = true) =>
  front(out, cam, who, sc, x, y, z, stand(expr, extra), shadow);

// ---------------- staging ----------------
const rockAt = (out: Stage, key: string, x: number, y: number, z: number, w: number, blink: number, mood: "calm" | "worried" = "calm") =>
  fxCard(out, `rock|${key}|${blink > 0.4 ? 1 : 0}|${mood}`, 300, 260, (p) => C.rockCard(p, blink > 0.4 ? 1 : 0, mood), x, y, z, w, w * 0.866);
const blinkAt = (t: number, t0: number) => (t >= t0 && t < t0 + 0.14 ? 1 : 0);

/** everything with a face (and every card) in shot `id` at time t */
export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1];
  LN = s.light; tNow = t; sNow = id;
  findSun(cam, SUN);
  const dial = (u: number, x = BOARD[0], blobs = 0) => fxCard(out, `dial|${q(u, 40)}|${blobs}`, 640, 480, (p) => C.dialBoard(p, q(u, 40), blobs), x, BOARD[1], BOARD[2] + 0.05, 1.6, 1.2);
  switch (id) {
    case 1: {
      sci(out, cam, SCI, 0.85, SCI_LAB[0], 0, SCI_LAB[2], "smile", { arms: { r: { at: [0.6, -0.9] }, l: { at: [-0.45, 0.5] } } });
      rockAt(out, "h", SCI_LAB[0] + 0.28, 1.62, SCI_LAB[2] + 0.05, 0.5, blinkAt(t, 1.1));
      dial(0.015 + 0.012 * Math.sin(t * 28));
      break;
    }
    case 2: {
      const u = easeOut((t - NEEDLE2) / 0.3);
      const bl = [[2.08, 1.42, -4.4], [1.31, 1.28, -4.38], [0.5, 1.12, -4.3], [2.9, 1.28, -4.3]] as const;
      const nb = bl.filter((_, i) => t > NEEDLE2 + 0.15 + i * 0.12).length;
      sci(out, cam, SCI, 0.8, SCI_LAB[0] + 0.65, 0, SCI_LAB[2], t < NEEDLE2 + 0.9 ? "smile" : "nervous", { arms: { r: { at: [0.6, -0.9] }, l: { at: [-0.45, 0.5] } } });
      rockAt(out, "h", SCI_LAB[0] + 0.91, 1.5, SCI_LAB[2] + 0.05, 0.5, 0, t > NEEDLE2 + 0.5 ? "worried" : "calm");
      dial(t < NEEDLE2 ? 0.015 : u, BOARD[0], t > NEEDLE2 + 0.6 ? 2 : 0);
      bl.forEach(([x, y, z], i) => { const e = clamp01((t - NEEDLE2 - 0.15 - i * 0.12) / 0.15); if (e > 0) fxCard(out, "blob", 100, 80, (p) => C.greyBlob(p), XL + x, y, z + 0.1, 0.22 * (0.4 + 0.6 * e), 0.18 * (0.4 + 0.6 * e)); });
      void nb;
      break;
    }
    case 3: {
      fxCard(out, `clamp|${qu((t - 4.0) / 2.2, 30)}|${blinkAt(t, 5.0)}`, 720, 640, (p) => C.rockClamp(p, qu((t - 4.0) / 2.2, 30), blinkAt(t, 5.0)), XL + 0.3, 1.45, -4.2, 1.35, 1.2);
      break;
    }
    case 4: {
      const k = qu((t - 6.5) / 1.1, 24);
      fxCard(out, `read|${k}`, 760, 560, (p) => C.readout(p, k), READ[0], READ[1], READ[2] + 0.05, 1.7, 1.25);
      sci(out, cam, SCI, 0.8, XL + 0.5, 0, -3.5, t > 7.2 ? "stern" : "think", { arms: { r: { at: [0.35, -0.55] }, l: { at: [-0.45, 0.5] } }, headTilt: 3 * Math.sin(t * 6) });
      break;
    }
    case 5: {
      const d = clamp01((t - DOTS5) / 1.3), f2 = qu(0.15 + 0.45 * d, 20), gr = qu(d * 0.85, 20), dq = qu(d, 30);
      fxCard(out, `vial|5|${f2}|${gr}|${dq}`, 360, 640, (p) => C.vial(p, { fill: f2, grey: gr, dots: dq, cross: true }), XL - 0.05, 1.5, -4.2, 0.78, 1.38);
      break;
    }
    case 6: {
      const gr = qu((t - 11.2) / 0.4, 10);
      const vx = XL - 0.25, vy = 1.28, vz = -4.5;
      fxCard(out, `vial|6|${gr}`, 360, 640, (p) => C.vial(p, { fill: 0.4, grey: gr }), vx, vy + 0.2, vz, 0.3, 0.53);
      for (let i = 0; i < 16; i++) {
        const e = (t - DUST6 - i * 0.09) / 1.3;
        if (e <= 0 || e >= 1) continue;
        const x = lerpN(WINX, vx, e) + 0.1 * Math.sin(e * 9 + i), y = lerpN(2.0, vy + 0.5, e) + 0.15 * Math.sin(e * 7 + i * 2), z = lerpN(-4.4, vz + 0.2, e);
        fxCard(out, "speck", 40, 40, (p) => C.speck(p), x, y, z, 0.1, 0.1, 0, true);
      }
      if (t < 11.2) sci(out, cam, SCI, 0.85, XL + 0.9, 0, -3.1, "neutral", { back: true });
      else sci(out, cam, SCI, 0.85, XL + 0.9, 0, -3.1, "ring");
      break;
    }
    case 7: {
      const e = clamp01((t - 12.95) / 0.45), tip = qu(e < 1 ? e * 1.1 : 1 + 0 , 20);
      const tp = t > 12.95 ? Math.min(1, e) * (1 + 0.15 * Math.sin(Math.min(1, e) * 6)) : 0;
      void tip;
      fxCard(out, `scale|${q(tp, 20)}`, 900, 640, (p) => C.scaleCard(p, q(tp, 20)), XL + 0.2, 1.3, -4.0, 1.9, 1.35);
      if (t > 12.9 && t < 14.0) { const u = (t - 12.9) / 1.1; fxCard(out, `wp|${qu(u, 12)}`, 160, 160, (p) => C.whitePuff(p), XL + 0.9, 1.3 + 0.4 * u, -3.9, 0.7 + 0.8 * u, 0.7 + 0.8 * u, 0, true); }
      break;
    }
    case 8: {
      const k = smooth((t - 14.05) / 1.5);
      walker(out, cam, GOWN, 0.85, XC + 3.15 - 1.1 * k, 0, -4.5 + 2.1 * k, -0.3, 1, t * 1.6, { expr: "smile" });
      break;
    }
    case 9: {
      const u = qu((t - 16.5) / 1.3, 30);
      fxCard(out, `flask|${u}`, 640, 860, (p) => C.flask(p, u), XC + 0.2, 1.5, -4.1, 1.0, 1.34);
      break;
    }
    case 10: {
      sci(out, cam, GOWN, 0.95, XC + 0.2, 0, -3.2, t > 18.5 ? "grin" : "smile", { arms: { r: { at: [0.55, -0.1] }, l: { at: [-0.45, 0.5] } } });
      fxCard(out, "dialS", 640, 480, (p) => C.dialBoard(p, 0.12), XC + 1.6, 2.0, BOARD[2] + 0.05, 1.6, 1.2);
      break;
    }
    case 11: {
      const u = qu((t - BANNER11) / 0.6, 20);
      fxCard(out, `banner|${u}`, 1200, 320, (p) => C.banner(p, u), XC, 2.95, -3.55, 3.0, 0.8);
      sci(out, cam, GOWN, 0.9, XC + 1.5, 0, -2.0, "smile", { arms: { r: { at: [0.5, -0.85] }, l: { at: [-0.45, 0.5] } } });
      break;
    }
    case 12: {
      const e = clamp01((t - SLAB12 + 0.25) / 0.25), y = 1.25 + 2.4 * (1 - e) * (1 - e);
      fxCard(out, "slab", 760, 560, (p) => C.slab(p), XC, y, -3.4, 1.8, 1.33);
      if (t > SLAB12) { const u = (t - SLAB12) / 0.8; if (u < 1) for (const sd of [-1, 1]) fxCard(out, "wp2", 160, 160, (p) => C.whitePuff(p), XC + sd * (0.9 + 0.8 * u), 0.4 + 0.3 * u, -3.0, 0.8 + 0.5 * u, 0.8 + 0.5 * u, 0, true); }
      sci(out, cam, GOWN, 0.9, XC + 1.5, 0, -3.1, "smile_closed", { arms: { l: { at: [0.3, 0.6] }, r: { at: [-0.3, 0.68] } } });
      break;
    }
    case 13: {
      sci(out, cam, GOWN, 0.85, XC - 1.15, 0, -3.7, "stare", { back: true });
      rockAt(out, "s", SILL_C[0], SILL_C[1] + 0.2, SILL_C[2], 0.42, blinkAt(t, 25.4), "worried");
      break;
    }
    case 14: {
      const u = clamp01((t - 27.1) / 0.8), w = clamp01((t - 27.5) / 0.8);
      fxCard(out, "vial|14", 360, 640, (p) => C.vial(p, { fill: 0.55, speck: true }), XC + 0.45, 1.75, -3.0, 0.62, 1.1);
      sci(out, cam, GOWN, 0.9, XC + 1.1, 0, -3.7, "squint", { arms: { l: { at: [-0.6, -0.1] }, r: { at: [0.45, 0.5] } } });
      if (u > 0) nearHead(out, cam, `q|${qu(u)}`, 240, 300, (p) => fxQuestion(p, qu(u)), XC + 0.9, 1.85, -3.4, 0.55, 0.45, 0.42, 0.52);
      if (w > 0 && w < 1) nearHead(out, cam, `sweat|${qu(w)}`, 200, 240, (p) => fxSweat(p, qu(w)), XC + 1.1, 1.75, -3.7, -0.45, 0.1, 0.4, 0.48);
      break;
    }
    case 15: {
      for (const [x, z] of [[1.8, -14], [-1.8, -22], [1.8, -30], [-1.8, -40], [1.8, -52]] as const) {
        const e = (t - 27.9) * 0.2;
        fxCard(out, "puffG", 160, 160, (p) => C.greyPuff(p), XS + x + 0.3, 1.3 + 0.2 * Math.sin(z + e), z + 1.4, 3.6, 3.6, 0, true);
      }
      break;
    }
    case 16: {
      const u = t < 29.5 ? 0 : clamp01((t - 29.5) / 0.5), up = clamp01((t - 30.0) / 0.45), uu = qu(u * (1 - 0.75 * up), 30);
      sci(out, cam, COAT, 0.85, XO - 1.4, 0.9, -3.9, "grin", { arms: { r: { at: [0.6, -0.1] }, l: { at: [-0.45, 0.5] } } });
      fxCard(out, `rope|${uu}|${up > 0.5 ? 1 : 0}`, 200, 640, (p) => C.ropeBottle(p, uu, up > 0.5 ? 1 : 0), XO - 0.82, 0.95, -3.1, 0.4, 1.28);
      break;
    }
    case 17: {
      const u = qu((t - 30.6) / 2.1, 36);
      fxCard(out, `ocean|${u}`, 600, 900, (p) => C.oceanColumn(p, u), XO + 20, 1.7, -6.0, 1.8, 2.7);
      break;
    }
    case 18: {
      const e = smooth((t - 33.0) / 1.2);
      sci(out, cam, COAT, 0.85, XI + 1.1, 0, -4.1, "grin", { arms: { l: { at: [-0.5, 0.4] }, r: { at: [0.5, 0.5] } } });
      fxCard(out, "coreT", 200, 760, (p) => C.coreTall(p), XI, 0.7 + 1.1 * e, -5.2, 0.3, 1.14);
      break;
    }
    case 19: {
      fxCard(out, "iceCore", 2000, 400, (p) => { p.g.translate(2000, 0); p.g.scale(-1, 1); C.iceCore(p); }, XI2, 1.55, -4.2, 4.2, 0.84);
      break;
    }
    case 20: {
      const u = qu((t - 37.1) / 1.2, 30);
      fxCard(out, `chart|${u}`, 640, 560, (p) => C.barChart(p, u), XI2, 1.5, -3.9, 1.7, 1.49);
      sci(out, cam, COAT, 0.7, XI2 + 1.2, 0, -3.0, "grin", { arms: { l: { at: [-0.7, -0.2] }, r: { at: [0.7, -0.2] } } });
      break;
    }
    case 21: {
      fxCard(out, "sign0", 760, 320, (p) => C.pumpSign(p, 0), PUMP[0], 2.45, PUMP[2] + 0.35, 1.3, 0.55);
      for (let i = 0; i < 4; i++) {
        const e = ((t - 39.4) * 1.1 + i * 0.25) % 1, tt = t - 39.4;
        if (tt < 0) continue;
        fxCard(out, "drop", 80, 100, (p) => C.greyDrop(p), lerpN(PUMP[0] + 0.5, CAR[0] - 0.8, e), 1.13 - 0.35 * e + 0.25 * Math.sin(Math.PI * e), PUMP[2] + 0.2, 0.1, 0.125);
      }
      for (let i = 0; i < 5; i++) {
        const e = ((t - 40.0) * 0.8 + i * 0.2) % 1;
        fxCard(out, "puffE", 160, 160, (p) => C.greyPuff(p), CAR[0] + 1.25 + e * 1.2, 0.5 + e * 0.5, CAR[2] + 0.1, 0.5 + 0.5 * e, 0.5 + 0.5 * e, 0, true);
      }
      sci(out, cam, SCI, 0.8, XS - 2.4, 0, -5.6, "ring");
      break;
    }
    case 22: {
      const hit = t > SLAP22;
      sci(out, cam, SUIT, 1.0, SEAT[0], 0, SEAT[2], hit ? "stern" : "neutral", hit ? { arms: { l: { at: [-0.65, 0.95] }, r: { at: [0.65, 0.95] } } } : { arms: { l: { at: [0.35, 0.62] }, r: { at: [-0.35, 0.7] } } }, false);
      sci(out, cam, SCI, 0.75, XF - 0.75 + (hit ? -0.1 : 0), 0, -1.0, hit ? "shock" : "stare");
      if (hit) { const u = clamp01((t - SLAP22) / 0.9); fxCard(out, `cl|${qu(u, 12)}`, 160, 160, (p) => C.greyPuff(p), XF, 1.0 + 0.5 * u, DESK[2] - 0.1, 1.2 + 1.2 * u, 1.2 + 1.2 * u, 0, true); }
      break;
    }
    case 23: {
      const e = easeOut((t - SNATCH23) / 0.25);
      sci(out, cam, SUIT, 0.95, XF + 0.65, 0, -2.4, "stern", { arms: { l: { at: [-0.55 + 0.6 * e, -0.3 + 0.5 * e] }, r: { at: [0.5, 0.55] } } });
      fxCard(out, "env", 520, 360, (p) => C.envelope(p), XF + 0.65 - 0.3 + 0.75 * e, 1.62 - 0.1 * e, -2.2, 0.5, 0.35, -0.15);
      sci(out, cam, SCI, 0.9, XF - 0.65, 0, -2.4, t > SNATCH23 + 0.4 ? "stern" : "stare", { arms: t > SNATCH23 + 0.4 ? { r: { at: [0.4, 0.55] }, l: { at: [-0.45, 0.5] } } : { r: { at: [0.62, -0.25] }, l: { at: [-0.45, 0.5] } } });
      break;
    }
    case 24: {
      const f = qu((t - FLIP24) / 0.55, 24);
      fxCard(out, `sign|${f}`, 760, 320, (p) => C.pumpSign(p, f), PUMP[0], 2.45, PUMP[2] + 0.35, 1.3, 0.55);
      break;
    }
    case 25: {
      const s2 = qu((t - STAMP25 + 0.25) / 0.6, 30);
      for (const dx of [0, -2.2, -4.4]) fxCard(out, "sign1", 760, 320, (p) => C.pumpSign(p, 1), PUMP[0] + dx, 2.45, PUMP[2] + 0.35, 1.3, 0.55);
      if (t < 49.9) fxCard(out, `cal|${s2}`, 640, 760, (p) => C.calendar(p, s2), PUMP[0], 1.7, PUMP[2] + 1.6, 1.2, 1.43);
      break;
    }
    case 26: {
      const lv = qu(1 - 0.95 * smooth((t - 51.2) / 1.3), 30);
      fxCard(out, `tube|${lv}`, 280, 760, (p) => C.testTube(p, lv), XS + 0.2, 1.2, -4.8, 0.5, 1.36);
      sci(out, cam, KIDW, 0.8, XS + 0.85, 0.14 * Math.abs(Math.sin(t * 7)), -5.0, "smile");
      break;
    }
    case 27: {
      sci(out, cam, GOWN, 0.85, XC + 0.9, 0, -3.7, "smile", { arms: { r: { at: [0.45, 0.6] }, l: { at: [-0.45, 0.5] } } });
      rockAt(out, "p", XC - 0.1, 1.07, -3.0, 0.56, blinkAt(t, 54.3));
      break;
    }
    case 29: {
      rockAt(out, "f", SILL_C[0], SILL_C[1] + 0.2, -4.7, 0.46, blinkAt(t, 57.3));
      break;
    }
  }
  void [XL, XC, XO, XI, XS, XF, GLOBE, VIAL, READ];
  return out;
};
const WINX = XL - 3.4;
