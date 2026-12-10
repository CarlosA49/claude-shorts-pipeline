// Cast of "They Painted the Tank Brown to Hide a Leak" as lit flat sprites in the 3D world (same card machinery as the Track A prototype).
// Each frame every character asks for a drawing (a key + a draw call); the pool keeps one canvas per distinct drawing.
// Characters are yaw-only billboards shaded by cardShade(); insert cards are unlit cards, all on the NOINK layer.
import * as THREE from "three";
import { Pen, bodyFront, bodySide, INK, SKINS, Outfit, Expr, FrontOpts, SideOpts } from "./toon";
import { FPS, SHOTS, clamp01, WALL_Z, F_BURST } from "./story";
import type { Light } from "./story";
import { mass, brushSeam, waterPour, beadMacro, pail, thermo, clock, speedDial, candles, bandage, glow, boot, stretcher, chalkboard, calendar, toyTank, stamp, coins, jar, wisp, bucket, drip, splat, spark, dust, sweat, breath, papers } from "./cards";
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
const stroll = (expr: Expr, phase: number, extra: FrontOpts = {}): FrontOpts => ({ mode: "stroll", expr, phase, ...extra });
const march = (expr: Expr, phase: number, extra: FrontOpts = {}): FrontOpts => ({ mode: "march", expr, phase, ...extra });
const FOREMAN: Outfit = { jacket: "#7c838e", pants: "#2b2f3a", boots: INK, hat: "tophat", buttons: "#d9dde0", collar: "#ffffff", build: "stout" };
const PAINTER: Outfit = { jacket: "#4a6a9a", pants: "#4a6a9a", boots: "#5a3b2a", hat: "cap", cap: "#c8b070" };
const KIDO: Outfit = { jacket: "#3fa88a", pants: "#3b3f52", boots: "#f4f1ea", hat: "cap", cap: "#e2453c", build: "kid" };
const AUDITOR: Outfit = { jacket: "#1d1d26", pants: "#2b2f3a", boots: INK, hat: "hair", hair: "#8a8a90", collar: "#ffffff" };
const PASSER: Outfit = { jacket: "#6a4a30", pants: "#3b3f52", boots: "#2a2024", hat: "cap", cap: "#8a7a5a", collar: "#d8c8a8" };
const CADET: Outfit = { jacket: "#1d2a55", pants: "#1d2a55", boots: INK, hat: "cap", cap: "#f4f4f4", collar: "#ffffff", buttons: "#e8c45a" };
const POLICE: Outfit = { jacket: "#232a3c", pants: "#1d2438", boots: INK, hat: "cap", cap: "#232a3c", buttons: "#e8c45a" };
const NURSE: Outfit = { jacket: "#f4f4f4", pants: "#3b3f52", boots: INK, hat: "bonnet", dress: "#f4f4f4" };
const SUITS: Outfit[] = [0, 1, 2].map((i) => ({ jacket: ["#3a3a46", "#4a3a34", "#2f3f4f"][i], pants: "#2b2f3a", boots: INK, hat: "slick", hair: ["#1c1a20", "#5a3b2a", "#2a2024"][i], collar: "#ffffff" }));
const NJ = ["#c8473a", "#3b8a5c", "#d8a030", "#5a78c8", "#b058a0", "#4a9aa8", "#8a6a48", "#c86a2a"];
const NH: Array<Outfit["hat"]> = ["hair", "cap", "tufts", "hair", "cap", "hair", "tufts", "cap"];
const nbr = (i: number, kid = false): Outfit => ({ jacket: NJ[i % 8], pants: ["#3b3f52", "#2f4a6a", "#5a4a3a"][i % 3], boots: INK, hat: NH[i % 8], hair: ["#5a3b2a", "#2a2024", "#c89a4a", "#8a4a2a"][i % 4], cap: NJ[(i + 3) % 8], build: kid ? "kid" : "adult" });
const W = {
  fore: { i: 1, o: FOREMAN, okey: "fore" } as Who, paint: { i: 2, o: PAINTER, okey: "paint" } as Who, aud: { i: 3, o: AUDITOR, okey: "aud" } as Who,
  pass: { i: 4, o: PASSER, okey: "pass" } as Who, pol: { i: 5, o: POLICE, okey: "pol" } as Who, nurse: { i: 6, o: NURSE, okey: "nurse" } as Who,
};
const nb = (i: number, kid = false): Who => ({ i: 10 + i, o: nbr(i, kid), okey: (kid ? "nk" : "n") + i });
const cad = (i: number): Who => ({ i: 30 + i, o: { ...CADET, skin: SKINS[i % 4] }, okey: "cad" + i });
const sui = (i: number): Who => ({ i: 40 + i, o: SUITS[i], okey: "sui" + i });
const kidr = (i: number): Who => ({ i: 50 + i, o: { ...KIDO, jacket: NJ[i % 8], cap: NJ[(i + 2) % 8] }, okey: "kr" + i });
const FRONT = { side: false, mirror: false };
const tmpA = new THREE.Vector3();
const qu = (v: number, n = 24) => Math.round(clamp01(v) * n) / n;

/** screen point (sx, sy in 0..1 from the top left) at distance d in front of the lens, on the lens's own axes (roll included) */
const anchor = (cam: CamInfo, sx: number, sy: number, d: number, out = tmpA) => {
  const hh = d * Math.tan((cam.fov * Math.PI) / 360), hw = hh * 0.5625;
  return out.copy(cam.pos).addScaledVector(cam.fwd, d).addScaledVector(cam.right, (sx - 0.5) * 2 * hw).addScaledVector(cam.up, (0.5 - sy) * 2 * hh);
};
/** a character whose HEAD sits at screen (sx, sy); scr = size on screen (1 = a close-up at 3.6 m), independent of the focus distance */
const crew = (out: Stage, cam: CamInfo, who: Who, sx: number, sy: number, scr: number, fo: FrontOpts) => {
  const sc = scr * (cam.D / 3.6), h = anchor(cam, sx, sy, cam.D);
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
  const t = f / FPS, s = SHOTS[id - 1], lt = (f - s.a) / FPS;
  LN = s.light; tNow = t; findSun(cam, SUN);
  const sm = (x: number) => x * x * (3 - 2 * x);
  const q4 = (v: number) => Math.round(v * 4) / 4;
  const sweatAt = (sx: number, sy: number, t0: number, w = 0.2) => { const u = (lt - t0) / 0.8; if (u > 0 && u < 1) hud(out, cam, `sweat|${qu(u, 16)}`, 240, 240, (p) => sweat(p, qu(u, 16)), sx, sy, w, 0, -0.1); };
  const wade = () => hud(out, cam, `mass|${qu(lt * 0.4 % 1, 8)}`, 1000, 700, (p) => mass(p, qu(lt * 0.4 % 1, 8)), 0.5, 0.81, 1.04, 0, -0.3);
  const wv = (a: number) => qu(0.5 + 0.5 * Math.sin(lt * a), 8);
  switch (id) {
    case 1:
      crew(out, cam, W.fore, 0.3, 0.3, 1.0, stand("neutral", { raise: lt > 0.5 ? 1 : 0 }));
      crew(out, cam, W.paint, 0.8, 0.36, 0.8, stand("focus", { wave: wv(9) }));
      hud(out, cam, "bucket", 300, 300, bucket, 0.86, 0.78, 0.2);
      hud(out, cam, `drip|${qu(lt / 1.3, 12)}`, 200, 400, (p) => drip(p, qu(lt / 1.3, 12)), 0.12, 0.74, 0.07);
      break;
    case 2: { const u = qu(lt / 1.4, 20); hud(out, cam, `brush|${u}`, 800, 800, (p) => brushSeam(p, u), 0.5, 0.4, 0.84); break; }
    case 3: {
      const u = clamp01(lt / 1.8);
      crew(out, cam, W.pass, 0.08 + 0.84 * u, 0.74, 0.3, stroll("neutral", q4((lt * 1.3) % 1)));
      crew(out, cam, W.fore, 0.84, 0.76, 0.3, stand("smug"));
      break;
    }
    case 4:
      for (const [x, y] of [[0.2, 0.8], [0.5, 0.82], [0.8, 0.8]]) crew(out, cam, nb(Math.round(x * 10)), x, y, 0.3, stand("neutral"));
      break;
    case 5:
      for (const [i, x, y, sc] of [[0, 0.2, 0.34, 0.7], [1, 0.5, 0.28, 0.8], [2, 0.8, 0.36, 0.7]] as const) {
        const st = qu(Math.max(0, Math.sin(lt * 14 + i * 2)), 6);
        crew(out, cam, nb(i + 3), x, y, sc, stand("focus", { prop: ["hammer", st] }));
      }
      hud(out, cam, "cal|1915", 600, 700, (p) => calendar(p, 0, "1915"), 0.86, 0.1, 0.16);
      break;
    case 6: {
      const u = qu(lt / 1.1, 60);
      hud(out, cam, `water|${u}`, 800, 800, (p) => waterPour(p, u), 0.5, 0.36, 0.8);
      crew(out, cam, W.fore, 0.82, 0.8, 0.35, stand("smile"));
      break;
    }
    case 7:
      if (lt < 0.57) {
        crew(out, cam, nb(1), 0.2, 0.34, 0.8, stand("squint"));
        crew(out, cam, nb(2), 0.5, 0.3, 0.9, stand("neutral", { raise: 1 }));
        crew(out, cam, nb(3), 0.8, 0.34, 0.8, stand("think"));
      } else { const u = qu((lt - 0.57) / 1.4, 60); hud(out, cam, `bead|${u}`, 700, 900, (p) => beadMacro(p, u), 0.5, 0.4, 0.72); }
      break;
    case 8:
      for (let i = 0; i < 5; i++) {
        const x = 0.12 + 0.19 * i;
        crew(out, cam, kidr(i), x, 0.38 + 0.02 * (i % 2), 0.55, stand(i === 2 ? "lick" : "smile", { wave: i === 2 ? 0 : undefined }));
        const u = qu(lt / 1.6, 8); hud(out, cam, `pail|${u}`, 360, 360, (p) => pail(p, u), x, 0.78, 0.2);
      }
      break;
    case 9: hud(out, cam, `th|${qu(lt / 3, 4)}`, 520, 600, (p) => thermo(p, 0.1, 0), 0.5, 0.36, 0.62); break;
    case 10: {
      const u = sm(clamp01(lt / 0.9)), n = qu(0.1 + 0.72 * u, 30), ic = qu(u, 8);
      hud(out, cam, `th|${n}|${ic}`, 520, 600, (p) => thermo(p, n, ic), 0.5, 0.36, 0.62);
      break;
    }
    case 11:
      crew(out, cam, nb(2), 0.2, 0.34, 0.9, stand("smile"));
      crew(out, cam, nb(5), 0.5, 0.3, 1.0, stand("relief"));
      crew(out, cam, kidr(1), 0.8, 0.36, 0.8, stand("smile"));
      break;
    case 13: {
      const ts = qu(lt / 0.5, 8);
      hud(out, cam, `clock|${qu(lt, 12)}`, 600, 700, (p) => clock(p, qu(lt, 12)), 0.5, 0.34, 0.6);
      if (lt > 0.2 && lt < 0.85) { const u = qu((lt - 0.2) / 0.5, 10); hud(out, cam, `spark|${u}`, 500, 500, (p) => spark(p, u), 0.78, 0.2, 0.3, 0, -0.1); }
      crew(out, cam, kidr(3), 0.5, 0.8, 0.35, stand(lt > 0.5 ? "ring" : "neutral"));
      void ts;
      break;
    }
    case 15:
      for (const [i, x, y] of [[0, 0.3, 0.44], [1, 0.58, 0.4], [2, 0.76, 0.46]] as const) {
        const u = clamp01(lt / 1.8), dx = (i - 1) * 0.18 * u; // M2: onlookers scatter outward as the slab closes in
        crew(out, cam, nb(i + 4), x + dx, y + 0.04 * u, 0.42 - 0.08 * u, march("shock", q4((lt * 2.2 + i * 0.3) % 1)));
      }
      break;
    case 16: {
      const u = clamp01(lt / 2.0); // M2: both flee to the sides and shrink
      crew(out, cam, nb(7), 0.5 + 0.42 * u, 0.4 + 0.06 * u, 0.6 - 0.22 * u, march("shock", q4((lt * 2.4) % 1)));
      crew(out, cam, nb(2, true), 0.2 - 0.14 * u, 0.44 + 0.04 * u, 0.4 - 0.12 * u, march("shock", q4((lt * 2.4 + 0.5) % 1)));
      break;
    }
    case 17: {
      const u = qu(clamp01((lt - 0.1) / 0.55), 24);
      hud(out, cam, `sd|${u}`, 520, 560, (p) => speedDial(p, u), 0.5, 0.3, 0.6);
      crew(out, cam, nb(6), 0.22, 0.78, 0.3, march("shock", q4((lt * 2.4) % 1)));
      break;
    }
    case 18: {
      crew(out, cam, kidr(4), 0.5, 0.27, 1.0, stand(lt < 0.7 ? "ring" : "shock"));
      sweatAt(0.76, 0.2, 0.3);
      break;
    }
    case 21:
      if (lt > 1.0) { const u = qu((lt - 1.0) / 0.6, 40); hud(out, cam, `splat|${u}`, 600, 600, (p) => splat(p, u), 0.5, 0.38, 0.9, 0, -0.1); }
      break;
    case 22: { const ph = qu((lt * 1.2) % 1, 24); hud(out, cam, `cd|${ph}`, 1000, 500, (p) => candles(p, ph * 2), 0.5, 0.4, 0.92); break; }
    case 23:
      for (const [i, x, y, sc] of [[0, 0.2, 0.34, 0.7], [1, 0.5, 0.3, 0.8], [2, 0.8, 0.34, 0.7]] as const) {
        crew(out, cam, nb(i + 1), x, y, sc, { mode: "sit", expr: i === 1 ? "sad" : "pained" });
        hud(out, cam, "band", 240, 90, bandage, x, y + 0.085, 0.14 * sc, 0.1, -0.1);
      }
      crew(out, cam, W.nurse, 0.88, 0.78, 0.3, stand("focus"));
      break;
    case 24: {
      wade();
      const u = (lt * 0.8) % 1, uq = qu(u, 8);
      for (const [i, x, y, sc] of [[0, 0.22, 0.3, 0.8], [1, 0.52, 0.26, 0.9], [2, 0.8, 0.32, 0.8]] as const) {
        crew(out, cam, nb(i + 3), x, y, sc, stand(i === 1 ? "shock" : "neutral"));
        hud(out, cam, `br|${uq}`, 240, 240, (p) => breath(p, uq), x + 0.1, y + 0.05, 0.12, 0, -0.1);
      }
      hud(out, cam, "glow", 400, 400, glow, 0.14, 0.5, 0.4, 0, -0.2, true);
      break;
    }
    case 25: {
      const u = qu(lt / 1.1, 60);
      wade(); hud(out, cam, `boot|${u}`, 700, 900, (p) => boot(p, u), 0.5, 0.78, 0.5, 0, -0.6);
      crew(out, cam, W.pol, 0.28, 0.3, 0.9, stand("pained"));
      crew(out, cam, nb(1), 0.74, 0.32, 0.85, stand("focus"));
      break;
    }
    case 26:
      wade();
      for (const [i, x, y] of [[0, 0.22, 0.34], [1, 0.5, 0.3], [2, 0.78, 0.36]] as const)
        crew(out, cam, i === 1 ? W.nurse : i === 0 ? W.pol : nb(2), x, y, 0.8, stand(i === 1 ? "focus" : "stern"));
      break;
    case 27:
      for (let i = 0; i < 5; i++) crew(out, cam, cad(i), 0.1 + 0.2 * i, 0.38 + 0.02 * (i % 2), 0.5, march("neutral", q4((lt * 2.2 + i * 0.2) % 1)));
      break;
    case 28:
      crew(out, cam, W.pol, 0.3, 0.34, 0.9, stand("stern"));
      crew(out, cam, W.nurse, 0.7, 0.34, 0.9, stand("focus"));
      wade(); hud(out, cam, "str", 700, 260, stretcher, 0.5, 0.74, 0.6, 0, -0.6);
      break;
    case 29: {
      wade();
      const u = clamp01(lt / 1.0);
      hud(out, cam, "glow", 400, 400, glow, 0.15 + 0.7 * u, 0.45, 0.8, 0, -0.2, true);
      crew(out, cam, W.pol, 0.3, 0.5, 0.45, stand("focus"));
      crew(out, cam, nb(2), 0.7, 0.52, 0.45, stand("stern"));
      break;
    }
    case 30: {
      const u = qu(lt / 0.8, 12);
      hud(out, cam, `chalk|${u}`, 900, 700, (p) => chalkboard(p, u), 0.58, 0.34, 0.78);
      crew(out, cam, W.fore, 0.2, 0.46, 0.5, stand("smug", { raise: 1 }));
      for (let i = 0; i < 3; i++) crew(out, cam, sui(i), 0.15 + 0.35 * i, 0.8, 0.3, stand("neutral"));
      break;
    }
    case 31: {
      const u = qu((lt - 0.1) / 0.5, 12);
      hud(out, cam, `cal|${u}`, 600, 700, (p) => calendar(p, u), 0.5, 0.3, 0.55);
      crew(out, cam, W.aud, 0.5, 0.78, 0.4, stand("neutral"));
      break;
    }
    case 32:
      crew(out, cam, W.aud, 0.5, 0.34, 1.0, stand(lt > 0.8 ? "stern" : "neutral"));
      hud(out, cam, "papers", 500, 300, papers, 0.5, 0.84, 0.6);
      break;
    case 33: {
      const k = clamp01(lt / 0.25), sh = 1 - 0.35 * sm(clamp01(lt / 0.6));
      hud(out, cam, `toy|${qu(lt, 6)}`, 800, 700, (p) => toyTank(p, qu(lt, 6)), 0.5, 0.34, 0.8);
      crew(out, cam, W.fore, 0.5, 0.74 + 0.04 * (1 - sh) * 4, 0.45 * sh, stand("nervous", { flood: { col: "#9aa0a8", k: qu(k, 7) } }));
      sweatAt(0.64, 0.7, 0.3, 0.12);
      break;
    }
    case 34: {
      const u = qu(lt / 0.9, 40);
      hud(out, cam, `stamp|${u}`, 900, 700, (p) => stamp(p, u), 0.5, 0.34, 0.8);
      if (lt > 0.5) { const c = qu((lt - 0.5) / 1.2, 40); hud(out, cam, `coins|${c}`, 700, 700, (p) => coins(p, c), 0.5, 0.8, 0.5); }
      break;
    }
    case 35: { const u = qu(lt / 1.6, 16); hud(out, cam, `jar|${u}`, 800, 1000, (p) => jar(p, u), 0.5, 0.4, 0.55); break; }
    case 36: crew(out, cam, nb(1), 0.2, 0.7, 0.4, stand(lt > 0.8 ? "relief" : "shock")); break;
    case 37: {
      if (f < 1874) {
        const u = sm(clamp01(lt / 1.3));
        crew(out, cam, W.pass, 0.05 + 0.45 * u, 0.32, 0.8, lt < 1.3 ? stroll("neutral", q4((lt * 1.3) % 1)) : stand("squint"));
        hud(out, cam, "drip", 200, 400, (p) => drip(p, 1), 0.2, 0.72, 0.07);
      } else {
        const l2 = (f - 1874) / FPS, w = qu(l2 / 0.5, 10);
        crew(out, cam, W.pass, 0.5, 0.34, 1.5, stand(l2 < 0.3 ? "squint" : "stare"));
        hud(out, cam, `wisp|${w}`, 300, 300, (p) => wisp(p, w), 0.62, 0.45, 0.25, 0, -0.1);
      }
      break;
    }
    default: break;
  }
  return out;
};
void [bodySide, blobMaterial, jar, drip, spark];
