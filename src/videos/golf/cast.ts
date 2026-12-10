// Our cast as lit flat sprites in the 3D world. Each frame every character asks for a drawing (a key + a draw call);
// the pool keeps one canvas per distinct drawing, so soldiers marching in step share canvases (7 head shapes x 4
// outfits). Characters are yaw-only billboards shaded by cardShade() (scene tint, bright floor, side gradient toward
// the sun, painted crescent in the drawing); standing ones get a soft multiply contact blob. Effects are unlit cards.
// Cards, effects and blobs live on the NOINK layer so the world ink pass never outlines their quads.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, townsfolk, GOLFER, CHAMPION, fxBurst, fxSplash, fxPuff, fxShadow, fxContact, swingPose, INK,
  Outfit, Expr, FrontOpts, SideOpts, Item, ArmPose,
} from "./toon";
import {
  FPS, D0, SHOTS, V3, smooth, clamp01, lin, BENCH, G1, T2, G2, CLUB, STEP_Z, BLOWS1, BLOWS15, PUTT, PUTT_DROP, SWING_C, SWING_G,
  C_SPLASH, G_LAND, swingK, ballsAt,
} from "./story";
import { LIGHTS } from "./lights";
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
const BODY = (() => { const g = new THREE.PlaneGeometry(600 * SU, 1000 * SU); g.translate(0, (975 - 500) * SU, 0); return g; })();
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
    else { this.mat.map = t; this.soft.map = t; this.mesh.renderOrder = 0; }
  }
}

// ---------------- placements ----------------
export type Place = {
  key: string; draw: (p: Pen) => void; x: number; y: number; z: number;
  scale?: number; mirror?: boolean; yaw?: number; geo?: "body" | "swing"; roll?: number; size?: [number, number, number];
};
export type FxPlace = { key: string; cw: number; ch: number; draw: (p: Pen) => void; x: number; y: number; z: number; w: number; h: number; flat?: boolean; rot?: number; soft?: boolean };
/** sun = world direction TOWARD the sun (optional: when absent the scene's shadow-casting light is used) */
export type CamInfo = { pos: THREE.Vector3; right: THREE.Vector3; sun?: THREE.Vector3 };

const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const q = (v: number, n = 120) => Math.round(v * n) / n;
const FOLK = [0, 1, 2, 3, 4, 5].map((v) => townsfolk(v));
/** head-shape seed: 7 shapes, so marching soldiers in step still share canvases */
const seedOf = (i: number) => ((i * 5 + 3) % 7) + 1;
/** drawing resolution by distance: [canvas w, h, scale from the 600 x 1000 design]; sized for the 1440 x 2560 final */
const tier = (d: number): [number, number, number] =>
  d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : [240, 400, 0.4];

// ---------------- light ----------------
const SUN = new THREE.Vector3(0.5, 0.75, -0.4).normalize();
const tmp = new THREE.Vector3();
let LNAME: "day" | "golden" = "day";
const sunOf = (root: THREE.Object3D) => {
  let s: THREE.DirectionalLight | null = null;
  root.traverse((o) => { if (!s && o instanceof THREE.DirectionalLight && o.castShadow) s = o; });
  return s as THREE.DirectionalLight | null;
};
/** the sun of the world that is calling: the attached root whose sun target sits on this camera's view axis */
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
/** canvas angle the sun comes FROM on an upright card facing the camera, in 45-degree steps (small texture cache) */
const light2D = (cam: CamInfo, mirror: boolean) => {
  const sx = SUN.dot(cam.right) * (mirror ? -1 : 1), sy = -SUN.y;
  return Math.round(Math.atan2(sy, sx) / (Math.PI / 4)) * (Math.PI / 4);
};

/** front / side view and mirroring for someone at (x, z) walking along (dx, dz); fs = foreshortening of the walk */
const viewOf = (cam: CamInfo, x: number, z: number, dx: number, dz: number) => {
  const tx = cam.pos.x - x, tz = cam.pos.z - z, tl = Math.hypot(tx, tz) || 1;
  const c = (tx * dx + tz * dz) / tl;
  return { side: c < 0.57, mirror: dx * cam.right.x + dz * cam.right.z < 0, fs: Math.round(Math.sqrt(Math.max(0, 1 - c * c)) * 20) / 20 };
};

// ---------------- life: blinks and reaction timing ----------------
/** reference expression and action changes land 0-3 f before the word onset */
const LEAD = 2 / FPS;
/** eyelid 0 open .. 1 shut. Reference: gaps 0.5-2.3 s, 4-frame blink half / shut / shut / half, plus a blink across
 *  every expression swap (the shut frames hide the swap) */
const LID = [0.5, 1, 1, 0.5];
const SWAPS: Record<number, number[]> = { 3: [12.0], 4: [16.4], 5: [21.1], 11: [44.1], 12: [48.3] };
const lidAt = (t: number, i: number, swaps: number[] = []) => {
  const f = Math.round(t * FPS);
  for (const ts of swaps) { const k = f - Math.round((ts - LEAD) * FPS) + 1; if (k >= 0 && k < 4) return LID[k]; }
  let s = Math.round(-60 * hh(i, 9));
  for (let n = 0; s <= f && n < 400; n++) {
    const k = f - s;
    if (k >= 0 && k < 4) return LID[k];
    s += Math.round(15 + 54 * hh(i * 31 + n, 13)); // next blink 0.5-2.3 s later
  }
  return 0;
};
const fkey = (o: object) => JSON.stringify(o, (_k, v) => (typeof v === "number" ? q(v) : v));

type Who = { i: number; o: Outfit; okey: string };
/** one character drawing in the 600 x 1000 design space, sized by distance, lit from the scene's sun */
const person = (cam: CamInfo, who: Who, x: number, y: number, z: number, view: { side: boolean; mirror: boolean }, fo: FrontOpts, so: SideOpts, scale = 1): Place & { tierKey: string } => {
  const d = cam.pos.distanceTo(tmp.set(x, y + 1.2, z)) / scale;
  const [w, h, k] = tier(d);
  const mirror = view.side && view.mirror, light = light2D(cam, mirror), seed = seedOf(who.i);
  const f2: FrontOpts = { ...fo, light, seed }, s2: SideOpts = { ...so, light, seed };
  const key = view.side ? `S|${who.okey}|${fkey(s2)}` : `F|${who.okey}|${fkey(f2)}`;
  return {
    key, x, y, z, scale, mirror, tierKey: `${w}`,
    draw: (p) => (view.side ? bodySide(p, who.o, s2) : bodyFront(p, who.o, f2)),
    size: [w, h, k],
  };
};

/** ground shadow under a standing / sitting card (review rounds 2-4), multiply, blue-violet: a TIGHT contact pool right under
 *  the feet (~.5 on screen at the core) so nobody floats, plus by day (cards cast no real shadow) a lighter soft tail
 *  stretched AWAY from the sun, length ~1.6 m / tan(sun elevation), capped. Golden: world.ts casts real card shadows. */
const CONTACT: Record<"day" | "golden", [number, number, number]> = { day: [0.2, 0.21, 0.33], golden: [0.24, 0.2, 0.33] };
const TAIL: [number, number, number] = [0.42, 0.44, 0.62];
const toSrgb = (v: number) => { const c = clamp01(v); return c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055; };
const hexOf = (c: [number, number, number], k: number) => "#" + c.map((v) => Math.round(255 * toSrgb(1 - (1 - v) * k)).toString(16).padStart(2, "0")).join("");
const blob = (out: Stage, x: number, y: number, z: number, sc = 1, k = 1) => {
  const hl = Math.hypot(SUN.x, SUN.z) || 1, ox = -SUN.x / hl, oz = -SUN.z / hl, rot = Math.atan2(-ox, -oz);
  if (LNAME === "day") {
    const el = Math.asin(Math.min(0.99, Math.max(0.1, SUN.y)));
    const len = Math.min(2.4, Math.max(0.5, 1.6 / Math.tan(el))) * sc, h = len + 0.55 * sc, c = 0.3 * h; // feet at v = .2 of the card
    const tc = hexOf(TAIL, k);
    out.fx.push({ key: `blob|shadow|${tc}`, cw: 128, ch: 256, draw: (p) => fxShadow(p, tc), x: x + ox * c, y: y + 0.018, z: z + oz * c,
      w: 0.72 * sc, h, flat: true, rot });
  }
  const cc = hexOf(CONTACT[LNAME], k);
  out.fx.push({ key: `blob|contact|${cc}`, cw: 128, ch: 128, draw: (p) => fxContact(p, cc), x: x + ox * 0.03 * sc, y: y + 0.022, z: z + oz * 0.03 * sc,
    w: 0.52 * sc, h: 0.4 * sc, flat: true, rot });
};

// ---------------- golf staging ----------------
export type Stage = { places: Place[]; fx: FxPlace[] };

const G_WHO: Who = { i: 1, o: GOLFER, okey: "golfer" };
const C_WHO: Who = { i: 2, o: CHAMPION, okey: "champ" };
const G_SC = 1.12, C_SC = 1.1;
const CLUB_G = 1.12, CLUB_C = 1.62; // club length in head-heights (grip at the hands, head on the grass)
const FRONT = { side: false, mirror: false };

/** hammer strike 0 = raised .. 1 = on the ball: 4 f wind-up, quick fall, 1-2 f contact (bridge officer timing) */
const strike = (t: number, blows: number[]) => {
  let k = 0;
  for (const tb of blows) {
    const n = (t - tb) * FPS;
    if (n >= -5 && n < 0) k = Math.max(k, smooth((n + 5) / 5));
    else if (n >= 0 && n < 3) k = Math.max(k, 1 - n / 6);
  }
  return k;
};
const dentsAt = (t: number, blows: number[], per: number) => blows.filter((tb) => t >= tb).length * per;

/** seated on a step/bench, hammering dents into a ball held in the other hand */
const hammering = (t: number, blows: number[], dents: number): Pick<FrontOpts, "arms" | "items"> => {
  const k = q(strike(t, blows), 20);
  const hand: [number, number] = [0.32 - 0.06 * k, 0.2 + 0.2 * k];
  const ball: [number, number] = [-0.04, 0.6];
  const ang = (1 - k) * -1.45 + k * Math.atan2(ball[1] - 0.08 - hand[1], ball[0] + 0.02 - hand[0]);
  const items: Item[] = [{ k: "ball", at: ball, dents: Math.min(70, dents) }, { k: "hammer", at: hand, ang, len: 0.42 }];
  return { arms: { l: { at: [ball[0] - 0.07, ball[1] + 0.08], bend: 0.6 }, r: { at: hand, bend: 0.8 } }, items };
};

/** one of our two, front view; lid blinks unless the expression is a squeeze */
const front = (cam: CamInfo, who: Who, sc: number, x: number, y: number, z: number, fo: FrontOpts, out: Stage, shadow = true) => {
  out.places.push(person(cam, who, x, y, z, FRONT, { blink: lidAt(cam.pos.x > -1e9 ? tNow : 0, who.i, SWAPS[sNow]), ...fo }, {}, sc));
  if (shadow) blob(out, x, y, z, sc);
};
let tNow = 0, sNow = 1;

const fxCard = (out: Stage, key: string, cw: number, ch: number, draw: (p: Pen) => void, x: number, y: number, z: number, w: number, h: number, rot = 0, soft = false) =>
  out.fx.push({ key, cw, ch, draw, x, y, z, w, h, rot, soft });

/** air-flow lines round a flying ball (shot 14): tight wrap + small wake (dented) or early peel-off + big swirl (smooth) */
const fxFlow = (p: Pen, kind: "dent" | "smooth", ph: number) => {
  const g = p.g, cx = 560, cy = 200, r = 46;
  g.lineCap = "round"; g.strokeStyle = "rgba(255,255,255,0.95)";
  for (let i = 0; i < 5; i++) {
    const off = (i - 2) * 26, sgn = Math.sign(off) || 1, lw = 7;
    g.lineWidth = lw; g.beginPath();
    for (let x = 760; x >= 0; x -= 8) {
      const dx = x - cx;
      let y = cy + off;
      if (Math.abs(off) < 60) {
        const hug = Math.exp(-((dx / (kind === "dent" ? 70 : 48)) ** 2));
        y = cy + off + sgn * (r + 4 - Math.abs(off) * 0.5) * hug * (Math.abs(off) > 0 ? 1 : 0);
        if (dx < 0) { // behind the ball: dented lines close in, smooth lines peel away
          const t = -dx / 120;
          y = kind === "dent" ? cy + off * (1 - 0.6 * Math.min(1, t)) + sgn * (r - Math.abs(off) * 0.5) * Math.exp(-t * 2.4)
                              : cy + off + sgn * (r + 10) * Math.min(1, 0.6 + t * 0.7);
        }
      }
      if (x === 760) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.stroke();
  }
  // the wake: small curl (dent) or big messy swirl (smooth), turning with ph
  const wr = kind === "dent" ? 22 : 70, wx = cx - r - (kind === "dent" ? 34 : 120);
  for (let k = 0; k < (kind === "dent" ? 1 : 3); k++) {
    g.lineWidth = 6; g.beginPath();
    for (let a = 0; a < Math.PI * 3.2; a += 0.15) {
      const rr = wr * (0.25 + a / (Math.PI * 3.2)) * (1 - k * 0.22), aa = a + ph * 6 + k * 2;
      const x = wx - k * 40 + Math.cos(aa) * rr, y = cy + (k - 1) * (kind === "dent" ? 0 : 38) + Math.sin(aa) * rr * 0.8;
      if (a === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.stroke();
  }
};
/** wind streaks rushing at the lens (shot 9) */
const fxWind = (p: Pen, ph: number) => {
  const g = p.g; g.lineCap = "round"; g.strokeStyle = "rgba(255,255,255,0.9)";
  for (let i = 0; i < 3; i++) {
    const y = 60 + i * 70, a = (ph + i * 0.3) % 1;
    g.lineWidth = 8 - i * 2; g.beginPath();
    for (let x = 0; x <= 400; x += 10) g.lineTo(x, y + 18 * Math.sin(x / 60 + a * 6));
    g.stroke();
    g.beginPath(); g.arc(410, y + 18 * Math.sin(400 / 60 + a * 6) - 16, 16, Math.PI * 0.5, Math.PI * 2.2); g.stroke();
  }
};

const stand = (expr: Expr, extra: FrontOpts = {}): FrontOpts => ({ mode: "stand", expr, ...extra });

/** everything with a face in shot `id` at time t */
export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1];
  LNAME = s.light; tNow = t; sNow = id;
  findSun(cam, SUN);
  const L = 2 / FPS;
  switch (id) {
    case 1: { // hammering on the bench, tongue out
      const sitY = 0.47 - 0.2 * 210 * SU * G_SC;
      const hm = hammering(t, BLOWS1, dentsAt(t, BLOWS1, 6));
      front(cam, G_WHO, G_SC, BENCH[0], sitY, BENCH[2], { mode: "sit", expr: t < 0.4 ? "focus" : "lick", ...hm }, out, false);
      for (const tb of BLOWS1) if (t >= tb && t < tb + 4 / FPS) {
        const u = q((t - tb) / (4 / FPS), 8);
        fxCard(out, `burst${u}`, 500, 500, (p) => fxBurst(p, u), BENCH[0] - 0.02, sitY + 0.52, BENCH[2] + 0.12, 0.22, 0.22);
      }
      break;
    }
    case 2: { // facing each other across the cup, look at it, then at each other
      const eyes = t < 6.6 ? 0 : t < 8.6 ? 1 : 0;
      front(cam, G_WHO, G_SC, -1.6, D0, -1.0, stand(t < 8.6 ? "focus" : "stern", { look: t < 6.6 ? 1 : eyes, arms: { l: { at: [-0.32, 0.9], front: false }, r: { at: [0.3, 0.9], front: false } } }), out);
      front(cam, C_WHO, C_SC, 1.6, D0, -1.0, stand(t < 8.6 ? "smug" : "stern", { look: -1 }), out);
      break;
    }
    case 3: { // holds up the shiny ball, points at the golfer, laughs
      const laughing = t > 12.04 - L;
      const shake = laughing ? 0.012 * Math.sin(t * 34) : 0;
      const up = smooth((t - 10.0) / 0.35);
      const hand: [number, number] = [0.42 - 0.2 * up, 0.75 - 1.2 * up];
      front(cam, C_WHO, C_SC, 1.6, D0 + shake, -1.0, stand(laughing ? "laugh" : "smug", {
        headTilt: laughing ? -9 : 0, shoulder: laughing ? 0.4 + 0.3 * Math.sin(t * 34) : 0,
        arms: { r: { at: hand, bend: 0.6 }, l: { at: t > 11.0 ? [-1.0, 0.1] : [-0.42, 0.85], bend: 0.3 } },
        items: [{ k: "ball", at: [hand[0], hand[1] - 0.06], dents: 0 }],
      }), out);
      break;
    }
    case 4: { // shrug, says nothing, crouches and tees up the lumpy ball; champion chuckling behind
      const sh = smooth((t - 14.9) / 0.25) * (1 - smooth((t - 15.9) / 0.3));
      const down = smooth((t - 16.45) / 0.4);
      const arms = down > 0.05
        ? { l: { at: [-0.3, 0.85] as [number, number], front: false }, r: { at: [0.34, 0.85 + 0.55 * down] as [number, number] } }
        : { l: { at: [-0.55 - 0.2 * sh, 0.55 - 0.45 * sh] as [number, number], bend: 0.6 }, r: { at: [0.55 + 0.2 * sh, 0.55 - 0.45 * sh] as [number, number], bend: 0.6 } };
      const items: Item[] = t < 17.0 ? [{ k: "ball", at: [arms.r.at[0], arms.r.at[1] + 0.02], dents: 40 }] : [];
      front(cam, G_WHO, G_SC, -1.25, D0, -0.8, { mode: down > 0.5 ? "crouch" : "stand", expr: sh > 0.2 ? "smile" : down > 0.3 ? "focus" : "neutral", shoulder: sh, arms, items }, out);
      front(cam, C_WHO, C_SC, -4.6, D0 + 0.01 * Math.sin(t * 30), -3.0, stand("laugh", { arms: { l: { at: [0.05, 0.72], bend: 0.5 } } }), out);
      break;
    }
    case 5: { // the putt rolls straight in; fist up
      const k = lin([[PUTT - 1.0, 0], [PUTT - 0.4, 0.3], [PUTT, 0.5], [PUTT + 0.3, 0.7]], t);
      const sp = swingPose(k, true, CLUB_C);
      const won = t > PUTT_DROP;
      const fo: FrontOpts = won
        ? stand("grin", { arms: { r: { at: [0.42, -0.5], bend: 0.7 }, l: { at: [-0.12, 0.8] } }, items: [{ k: "putter", at: [-0.12, 0.8], ang: 1.75, len: 1.5 }] })
        : stand("focus", { arms: sp.arms, items: sp.items, headTilt: sp.headTilt });
      front(cam, C_WHO, C_SC, G1[0], D0, -53.9, fo, out);
      front(cam, G_WHO, G_SC, G1[0] - 3.2, D0, -51.6, stand(won ? "sad" : "neutral", { look: 1 }), out);
      break;
    }
    case 6: { // the dented ball wobbles away; the golfer chases it; the champion shouts
      const b = ballsAt(6, t)[0];
      const gz = b.pos[2] + 1.5, gx = b.pos[0] - 0.4, phase = q((t * 2.6) % 1, 24);
      const view = viewOf(cam, gx, gz, 0, -1);
      out.places.push(person(cam, G_WHO, gx, D0, gz, view, { mode: "march", phase, expr: "nervous", blink: lidAt(t, 1) }, { mode: "march", phase, expr: "nervous", stride: view.fs, stomp: 0.6, blink: lidAt(t, 1) }, G_SC));
      blob(out, gx, D0, gz, G_SC);
      const shout = t > 23.3 - L && t < 25.0;
      front(cam, C_WHO, C_SC, G1[0] + 4.6, D0, G1[2] + 3.9, stand(shout ? "shout" : "laugh", {
        arms: shout ? { l: { at: [-0.16, -0.33], bend: 0.9 }, r: { at: [0.16, -0.33], bend: 0.9 } } : { l: { at: [0.05, 0.72], bend: 0.5 } },
      }), out);
      break;
    }
    case 7: { // far up the fairway, watching their balls land
      front(cam, G_WHO, G_SC, -1.4, D0, -84.5, stand(t > 29.0 ? "smile" : "focus"), out);
      front(cam, C_WHO, C_SC, 1.3, D0, -84.0, stand(t > 29.0 ? "stern" : "smug", { look: -1 }), out);
      for (const b of ballsAt(7, t)) if (b.pos[1] < 0.12) blob(out, b.pos[0], D0, b.pos[2], 0.18, 0.7);
      break;
    }
    case 8: { // polishing the cup, admiring his reflection; the golfer looks out to sea
      const w = t * 7;
      const hand: [number, number] = [0.06 + 0.07 * Math.cos(w), 0.36 + 0.06 * Math.sin(w)];
      front(cam, C_WHO, C_SC, T2[0] + 0.75, D0, T2[2] + 3.4, stand("smug", {
        look: -1, arms: { l: { at: [-0.1, 0.66], bend: 0.6 }, r: { at: hand, bend: 0.7 } },
        items: [{ k: "cup", at: [-0.1, 0.62], s: 1.05 }, { k: "cloth", at: hand, rot: w }],
      }), out);
      front(cam, G_WHO, G_SC, T2[0] - 3.5, D0, T2[2] - 3.0, stand("neutral", { back: true }), out);
      break;
    }
    case 9: { // the gust: both rocked, coat tails flying, wind streaks at the lens
      const g = smooth((t - 35.8) / 0.25);
      const rock = g * (4 + 2 * Math.sin(t * 9));
      front(cam, G_WHO, G_SC, T2[0] - 1.2, D0, T2[2] - 0.8, stand(g > 0.5 ? "shock" : "neutral", { tilt: -rock, arms: g > 0.5 ? { l: { at: [-0.5, 0.2], bend: 0.6 }, r: { at: [0.5, 0.2], bend: 0.6 } } : undefined }), out);
      front(cam, C_WHO, C_SC, T2[0] + 1.2, D0, T2[2] - 0.8, stand(g > 0.5 ? "shock" : "smug", { tilt: -rock * 0.8, flap: g, arms: g > 0.5 ? { r: { at: [0.05, -0.95], bend: 1 } } : undefined }), out);
      if (g > 0) for (let i = 0; i < 5; i++) {
        const u = ((t - 35.8) * 0.9 + i * 0.21) % 1, ph = q(((t * 2 + i * 0.37) % 1), 12);
        const x = T2[0] - 5 + i * 2.6, z = T2[2] - 9 + u * 17, y = 0.8 + (i % 3) * 0.9;
        fxCard(out, `wind${ph}`, 440, 260, (p) => fxWind(p, ph), x, y, z, 1.6, 0.95, -0.1, true);
      }
      break;
    }
    case 10: { // backs to us, staring across the water
      front(cam, G_WHO, G_SC, T2[0] - 1.0, D0, T2[2] + 0.4, stand("neutral", { back: true }), out);
      front(cam, C_WHO, C_SC, T2[0] + 1.0, D0, T2[2] + 0.4, stand("neutral", { back: true, flap: 0.5 + 0.2 * Math.sin(t * 5) }), out);
      break;
    }
    case 11: case 12: { // the swing; champion's ball ducks into the water, golfer's sails over
      const champ = id === 11, ti = champ ? SWING_C : SWING_G, who = champ ? C_WHO : G_WHO, sc = champ ? C_SC : G_SC;
      const k = swingK(t, ti), droop = champ ? smooth((t - 44.2) / 0.5) : 0;
      const sp = swingPose(champ && droop > 0 ? 1 - 0.9 * droop : k, false, champ ? CLUB_C : CLUB_G);
      const expr: Expr = champ ? (t > 44.1 - L ? "shock" : t > ti - 1.4 ? "focus" : "smug") : t > 48.3 - L ? "grin" : "focus";
      const behind = t >= (Math.round(ti * FPS) + 4) / FPS; // the camera cuts behind the hitter
      front(cam, who, sc, T2[0] - 0.11, D0, T2[2] - 0.23, stand(expr, { back: behind, arms: sp.arms, items: sp.items, tilt: sp.tilt, headTilt: sp.headTilt + (!champ && t > 47.6 ? -5 : 0), look: t > ti + 0.3 ? -1 : 0 }), out);
      if (t >= ti && t < ti + 5 / FPS) {
        const u = q((t - ti) / (5 / FPS), 10);
        fxCard(out, `burst${u}`, 500, 500, (p) => fxBurst(p, u), T2[0] + 0.15, 0.12, T2[2] - 0.55, 0.45, 0.45);
      }
      if (champ && t >= C_SPLASH) {
        const u = q(Math.min(0.999, (t - C_SPLASH) / 1.2), 30);
        fxCard(out, `splash${u}`, 800, 800, (p) => fxSplash(p, u), T2[0] - 2, -0.8 + 2.4, -160, 6, 6);
      }
      if (!champ && t >= G_LAND && t < G_LAND + 0.8) {
        const u = q((t - G_LAND) / 0.8, 20);
        fxCard(out, `puff${u}`, 256, 256, (p) => fxPuff(p, u), G2[0] + 0.6, 0.35, G2[2] + 1.2, 1.4, 1.4, 0, true);
      }
      break;
    }
    case 13: { // cup overhead; champion slumped; a few spectators clap
      front(cam, G_WHO, G_SC, G2[0] - 0.3, D0, G2[2] - 0.2, stand("relief_open", {
        arms: { l: { at: [-0.16, -1.12], bend: 0.5 }, r: { at: [0.16, -1.12], bend: 0.5 } }, items: [{ k: "cup", at: [0, -1.02], s: 1.15 }],
        headTilt: -4,
      }), out);
      front(cam, C_WHO, C_SC, G2[0] - 3.7, D0, G2[2] - 2.6, stand("sad", { tilt: 5, arms: { r: { at: [0.32, 0.78] } }, items: [{ k: "cloth", at: [0.32, 0.8] }] }), out);
      for (let i = 0; i < 6; i++) {
        const x = G2[0] - 6.5 + i * 2.4 + hh(i) * 0.6, z = G2[2] - 6.5 - hh(i, 2) * 1.5;
        const who: Who = { i: 20 + i, o: FOLK[i % 6], okey: `f${i % 6}` };
        out.places.push(person(cam, who, x, D0, z, FRONT, { mode: "stand", expr: i % 2 ? "grin" : "smile_closed", wave: q(Math.sin(t * 11 + i * 1.7), 12), blink: lidAt(t, 20 + i) }, {}));
        blob(out, x, D0, z);
      }
      break;
    }
    case 14: { // slow-motion air flow round the two balls
      for (const b of ballsAt(14, t)) {
        const ph = q((t * 0.8) % 1, 24);
        fxCard(out, `flow|${b.kind}|${ph}`, 800, 400, (p) => fxFlow(p, b.kind, ph), b.pos[0] - 0.55, b.pos[1], b.pos[2] - 0.02, 1.6, 0.8, 0, true);
      }
      break;
    }
    case 15: { // next morning on the clubhouse steps: the champion hammers his own ball; the golfer strolls by with the cup
      const sitY = 0.34 - 0.2 * 222 * SU * C_SC;
      const hm = hammering(t, BLOWS15, dentsAt(t, BLOWS15, 7));
      front(cam, C_WHO, C_SC, CLUB[0] - 0.2, sitY, STEP_Z, { mode: "sit", expr: "lick", ...hm }, out, false);
      for (const tb of BLOWS15) if (t >= tb && t < tb + 4 / FPS) {
        const u = q((t - tb) / (4 / FPS), 8);
        fxCard(out, `burst${u}`, 500, 500, (p) => fxBurst(p, u), CLUB[0] - 0.24, sitY + 0.62, STEP_Z - 0.12, 0.22, 0.22);
      }
      const u = clamp01((t - 59.6) / 4.2), gx = CLUB[0] - 4.6 + 9.2 * u, gz = 17.55, phase = q(((t - 59.6) * 1.7) % 1, 24);
      const view = viewOf(cam, gx, gz, 1, 0);
      out.places.push(person(cam, G_WHO, gx, 0.34, gz, view, { mode: "stroll", phase, expr: "smile_closed", blink: lidAt(t, 1) },
        { mode: "march", phase, expr: "smile_closed", stride: 0.7 * view.fs, stomp: 0.5, carry: "cup", blink: lidAt(t, 1) }, G_SC));
      blob(out, gx, 0.34, gz, G_SC);
      break;
    }
  }
  return out;
};
void [INK, fxShadow, fxContact, CLUB_G, G_LAND, C_SPLASH];
export type { ArmPose, Outfit };
export { FPS };
