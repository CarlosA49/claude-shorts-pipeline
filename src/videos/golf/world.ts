// The Scottish seaside links as one three.js scene: dune terrain, the sea and the inlet in front of the last tee,
// mown tees / fairway / greens, bunkers, marram grass, the stone clubhouse with its terrace, props with painted
// numbers (scoreboards, the "180" sign, chalkboards), flags, balls and the cast. update(id, f, camera) poses
// everything for shot `id` at frame f (pure function of id + f).
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { staticFile } from "remotion";
import { Batch, boxGeo, V, lam, Kit, Ray, kitClone, prop, house, setSight, blocked } from "./build";
import { rep, ctex, stoneHD, waterNear, waterFar, cloudHD, rng, planksHD, beamHD } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, LFB, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import {
  FPS, D0, SHOTS, camAt, V3, smooth, FOREGROUND, ShotDef, ballsAt, TEE1, BENCH, TABLE, G1, BOARD1, LAND, T2, BOARD2, SIGN180,
  POLE, WATER_Z0, WATER_Z1, G2, BOARD3, CLUB, STEP_Z,
} from "./story";

// ---------------- assets ----------------
const KENNEY = ["tree_oak", "tree_default", "tree_detailed", "tree_fat", "tree_cone", "tree-high-round", "tree", "plant_bushLarge", "plant_bushDetailed",
  "plant_bush", "hedge", "flower_redA", "flower_yellowA", "flower_purpleA", "grass_large", "grass", "lantern", "stall-bench"];
let kitP: Promise<Kit> | null = null;
export const loadKit = () => {
  if (!kitP) {
    const loader = new GLTFLoader();
    kitP = Promise.all(KENNEY.map((n) => loader.loadAsync(staticFile(`bridge/kenney/${n}.glb`)).then((g) => [n, g.scene] as const).catch(() => [n, null] as const)))
      .then((list) => Object.fromEntries(list.filter((e) => e[1]).map(([n, s]) => [n, s!])) as Kit);
  }
  return kitP;
};

// ---------------- terrain ----------------
const WATER_Y = -0.8;
type Rect = [number, number, number, number];
/** play areas kept flat at y = 0 (x0, x1, z0, z1) */
const FLAT: Rect[] = [
  [-30, 26, -14, 34],     // first tee, bench, clubhouse
  [-12, 22, -112, -14],   // fairway, green 1, landing zone
  [-74, -44, -126, -104], // last tee
  [-82, -38, -224, -201], // far green
];
const INLET: Rect = [-108, -12, WATER_Z1 + 3, WATER_Z0 - 2];
const outside = (x: number, z: number, [x0, x1, z0, z1]: Rect) => Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(z0 - z, 0, z - z1));
const ss = (a: number, b: number, x: number) => smooth((x - a) / (b - a));
const dunes = (x: number, z: number) => {
  const n = Math.sin(x * 0.043 + z * 0.021) + 0.8 * Math.sin(x * 0.081 - z * 0.057 + 1.3) + 0.55 * Math.sin(x * 0.17 + z * 0.13 + 2.1) + 0.3 * Math.sin(x * 0.33 - z * 0.29);
  return Math.max(0, 1.25 + 1.15 * n);
};
const flatK = (x: number, z: number) => Math.max(...FLAT.map((r) => 1 - ss(0, 16, outside(x, z, r))));
const wetK = (x: number, z: number) => Math.max(1 - ss(0, 6, outside(x, z, INLET)), ss(-232, -250, z));
export const groundY = (x: number, z: number) => {
  const h = dunes(x, z) * (1 - flatK(x, z)), w = wetK(x, z);
  return h * (1 - w) + -2.4 * w;
};

const turfTex = () => ctex("turf", 512, 512, (g, r) => {
  g.fillStyle = "#ffffff"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 14; i++) { // soft mottling
    const x = r() * 512, y = r() * 512, rad = 60 + r() * 120;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, r() > 0.5 ? "rgba(255,255,235,0.35)" : "rgba(150,170,140,0.18)"); gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  g.lineWidth = 2; g.lineCap = "round";
  for (let i = 0; i < 900; i++) {
    const x = r() * 512, y = r() * 512, h = 6 + r() * 10, l = (r() - 0.5) * 5;
    g.strokeStyle = r() < 0.45 ? "rgba(255,255,230,0.45)" : "rgba(120,140,110,0.32)";
    g.beginPath(); g.moveTo(x - 2 + l, y - h); g.lineTo(x, y); g.lineTo(x + 2 + l, y - h * 0.8); g.stroke();
  }
});
/** mown stripes (fairway / tee / green), baked colours */
const mownTex = (key: string, a: string, b: string, n: number) => ctex(key, 512, 512, (g, r) => {
  for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? a : b; g.fillRect((i * 512) / n, 0, 512 / n + 1, 512); }
  for (let i = 0; i < 700; i++) {
    const x = r() * 512, y = r() * 512;
    g.fillStyle = r() < 0.5 ? "rgba(255,255,220,0.12)" : "rgba(40,80,30,0.1)"; g.fillRect(x, y, 2, 4);
  }
});
const sandTex = () => ctex("bunker", 512, 512, (g, r) => {
  g.fillStyle = "#ecd8a2"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1500; i++) { g.fillStyle = r() < 0.5 ? "rgba(255,248,220,0.5)" : "rgba(170,140,90,0.25)"; g.fillRect(r() * 512, r() * 512, 2, 2); }
  g.strokeStyle = "rgba(170,140,90,0.25)"; g.lineWidth = 3;
  for (let y = 20; y < 512; y += 36) { g.beginPath(); for (let x = 0; x <= 512; x += 16) g.lineTo(x, y + 6 * Math.sin(x / 40 + y)); g.stroke(); }
});
const dimpleTex = () => ctex("dimples", 256, 128, (g) => {
  g.fillStyle = "#ffffff"; g.fillRect(0, 0, 256, 128);
  for (let j = 0; j < 9; j++) for (let i = 0; i < 18; i++) {
    const x = (i + (j % 2) * 0.5) * (256 / 18), y = 7 + j * 14.2;
    g.fillStyle = "rgba(120,128,145,0.75)"; g.beginPath(); g.ellipse(x, y, 4.2, 4.2, 0, 0, 7); g.fill();
    g.fillStyle = "rgba(255,255,255,0.8)"; g.beginPath(); g.ellipse(x + 1.2, y + 1.2, 2, 2, 0, 0, 7); g.fill();
  }
});

// ---------------- painted boards ----------------
const boardTex = (key: string, draw: (g: CanvasRenderingContext2D) => void, w = 600, h = 460) => ctex(key, w, h, draw);
const scoreTex = (n: string, stripe: string) => boardTex("score" + n + stripe, (g) => {
  g.fillStyle = "#f3ead2"; g.fillRect(0, 0, 600, 460);
  g.strokeStyle = "#3a2a22"; g.lineWidth = 22; g.strokeRect(11, 11, 578, 438);
  g.fillStyle = stripe; g.fillRect(60, 300, 150, 90);
  g.strokeStyle = "rgba(40,30,30,0.6)"; g.lineWidth = 6; g.strokeRect(60, 300, 150, 90);
  g.fillStyle = "#1d1a20"; g.font = "bold 330px Georgia, serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText(n, 390, 250);
});
const signTex = () => boardTex("sign180", (g) => {
  g.fillStyle = "#f6efd9"; g.fillRect(0, 0, 600, 460);
  g.strokeStyle = "#3a2a22"; g.lineWidth = 22; g.strokeRect(11, 11, 578, 438);
  g.fillStyle = "#1d1a20"; g.font = "bold 250px Georgia, serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText("180", 300, 300);
  g.fillStyle = "#c8323a"; g.beginPath(); g.moveTo(300, 40); g.lineTo(380, 130); g.lineTo(330, 130); g.lineTo(330, 165); g.lineTo(270, 165); g.lineTo(270, 130); g.lineTo(220, 130); g.closePath(); g.fill();
});
const chalkTex = () => boardTex("chalk300", (g) => {
  g.fillStyle = "#2f3b36"; g.fillRect(0, 0, 600, 460);
  g.strokeStyle = "#8a5a34"; g.lineWidth = 34; g.strokeRect(17, 17, 566, 426);
  for (let i = 0; i < 60; i++) { g.fillStyle = "rgba(255,255,255,0.05)"; g.fillRect(Math.random() * 560 + 20, Math.random() * 420 + 20, 60, 6); }
  g.fillStyle = "#f4f4ee"; g.font = "bold 240px 'Comic Sans MS', 'Segoe Print', cursive"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText("300", 300, 240);
});
const flagTexG = (a: string, b: string) => ctex("gflag" + a + b, 256, 170, (g) => {
  g.fillStyle = a; g.fillRect(0, 0, 256, 170);
  g.fillStyle = b; g.fillRect(0, 70, 256, 30);
});

// ---------------- sky / sun helpers (from the bridge) ----------------
const discTex = () => ctex("sunDisc", 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 58, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
});
/** per-shot sun override (degrees from the shot's mean view axis toward screen right, elevation) */
const SUN_SHOT: Record<number, { az?: number; el?: number }> = { 1: { az: 110, el: 55 }, 5: { az: 130 }, 8: { az: 115 }, 13: { az: 120 }, 15: { az: 125, el: 30 } };

/** every lens position of the film looking at its subject (scenery left out of these lines) */
const sightLines = (): Ray[] => {
  const out: Ray[] = [];
  for (const s of SHOTS) for (let f = s.a - 8; f < s.b + 8; f += 2) {
    const c = camAt(s.id, Math.max(0, f)), o = V(...c.pos), look = V(...c.look);
    const fw = look.clone().sub(o), len = Math.min(fw.length(), 60);
    fw.normalize();
    const rt = fw.clone().cross(V(0, 1, 0)).normalize(), up = rt.clone().cross(fw);
    const ty = Math.tan((c.fov * Math.PI) / 360), tx = ty * (9 / 16);
    for (const [sx, sy] of [[0, 0], [-0.6, 0], [0.6, 0], [0, 0.6], [0, -0.4]])
      out.push({ o, d: fw.clone().addScaledVector(rt, sx * tx).addScaledVector(up, sy * ty), len, core: sx === 0 && sy === 0 });
  }
  return out;
};

/** flat shape lying on the ground at height y */
const flat = (g: THREE.BufferGeometry, x: number, y: number, z: number, rotY = 0) => {
  g.rotateX(-Math.PI / 2); if (rotY) g.rotateY(rotY); g.translate(x, y, z); return g;
};
const ellipse = (rx: number, rz: number, n = 48) => { const g = new THREE.CircleGeometry(1, n); g.scale(rx, rz, 1); return g; };
const roundRect = (w: number, d: number, r: number) => {
  const s = new THREE.Shape(), x = -w / 2, y = -d / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + d - r);
  s.quadraticCurveTo(x + w, y + d, x + w - r, y + d); s.lineTo(x + r, y + d); s.quadraticCurveTo(x, y + d, x, y + d - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  const g = new THREE.ShapeGeometry(s, 12);
  const uv = g.attributes.uv as THREE.BufferAttribute, p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / 6, p.getY(i) / 6); // 6 m per texture tile
  return g;
};
const tileUV = (g: THREE.BufferGeometry, m: number) => {
  const uv = g.attributes.uv as THREE.BufferAttribute, p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / m, p.getY(i) / m);
  return g;
};
const facing = (from: V3, to: V3) => Math.atan2(to[0] - from[0], to[2] - from[2]);

type FlagObj = { mesh: THREE.Mesh; w: number; h: number; k: number };

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#bccbec", 25, 420);
  private WU: Record<string, THREE.IUniform>;
  private sunDisc: THREE.Sprite;
  private sunCache = new Map<number, THREE.Vector3>();
  private cloudMaps: Record<"day" | "golden", THREE.Texture[]>;
  private clouds: { m: THREE.Mesh; base: THREE.Vector3 }[] = [];
  private fgs: { o: THREE.Object3D; a: number; b: number }[] = [];
  private flags: FlagObj[] = [];
  private balls: Record<"smooth" | "dent", THREE.Mesh[]> = { smooth: [], dent: [] };
  private tableCup = new THREE.Group();
  private frustum = new THREE.Frustum();
  private m4 = new THREE.Matrix4(); private v = new THREE.Vector3(); private sph = new THREE.Sphere();

  constructor(kit: Kit) {
    const R = this.root;
    // ---- sky + light (as the bridge) ----
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: { c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() },
        c3: { value: new THREE.Color() }, c4: { value: new THREE.Color() }, e: { value: new THREE.Vector4() } },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform vec3 c0, c1, c2, c3, c4; uniform vec4 e; varying vec3 vP;
        void main(){ float el = asin(clamp(normalize(vP).y, -1.0, 1.0));
          vec3 c = mix(c0, c1, smoothstep(0.0, e.x, el));
          c = mix(c, c2, smoothstep(e.x, e.y, el));
          c = mix(c, c3, smoothstep(e.y, e.z, el));
          c = mix(c, c4, smoothstep(e.z, e.w, el));
          gl_FragColor = vec4(c, 1.0); }`,
      side: THREE.BackSide, depthWrite: false, fog: false,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1100, 48, 24), this.skyMat);
    this.sky.renderOrder = -1; this.sky.frustumCulled = false; this.sky.layers.set(NOINK);
    R.add(this.sky);
    this.sunDisc = new THREE.Sprite(new THREE.SpriteMaterial({ map: discTex(), color: new THREE.Color(6.0, 4.4, 2.4), fog: false, depthWrite: false }));
    this.sunDisc.frustumCulled = false; this.sunDisc.layers.set(NOINK); this.sunDisc.visible = false; R.add(this.sunDisc);
    this.hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 1.1);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.6);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(4096, 4096);
    R.add(this.hemi, this.sun, this.sun.target);
    this.cloudMaps = { day: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.day.cloud)), golden: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.golden.cloud)) };
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + 0.3, d = 560 + (i % 3) * 70;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: this.cloudMaps.day[i % 4], color: new THREE.Color(1.1, 1.1, 1.1), transparent: true, depthWrite: false, fog: false }));
      const w = 140 + (i % 4) * 34;
      m.position.set(Math.cos(a) * d, 95 + (i % 4) * 34, Math.sin(a) * d - 150); m.scale.set(w, w / 2, 1);
      m.layers.set(NOINK);
      this.clouds.push({ m, base: m.position.clone() }); R.add(m);
    }

    setSight(sightLines());
    const b = new Batch();
    // ---- terrain: dunes, flat play areas, inlet + sea; vertex colours carry the hue over a white turf texture ----
    const tg = new THREE.PlaneGeometry(900, 1100, 360, 440);
    tg.rotateX(-Math.PI / 2); tg.translate(-20, 0, -230);
    const tp = tg.attributes.position as THREE.BufferAttribute, cols = new Float32Array(tp.count * 3);
    const cGrass = new THREE.Color("#7fb552"), cRough = new THREE.Color("#a7b766"), cSand = new THREE.Color("#e8d39c"), cTmp = new THREE.Color();
    for (let i = 0; i < tp.count; i++) {
      const x = tp.getX(i), z = tp.getZ(i), y = groundY(x, z);
      tp.setY(i, y);
      const rough = ss(0.6, 2.6, y) * 0.85, sand = 1 - ss(-0.55, 0.25, y);
      cTmp.copy(cGrass).lerp(cRough, rough).lerp(cSand, sand);
      cols[i * 3] = cTmp.r; cols[i * 3 + 1] = cTmp.g; cols[i * 3 + 2] = cTmp.b;
    }
    tg.setAttribute("color", new THREE.BufferAttribute(cols, 3));
    tg.computeVertexNormals();
    const turf = rep(turfTex(), 150, 183);
    const terrainM = twoTone(new THREE.MeshLambertMaterial({ map: turf, vertexColors: true }));
    const terrain = new THREE.Mesh(tg, terrainM);
    terrain.receiveShadow = true; terrain.castShadow = false;
    R.add(terrain);

    // ---- mown areas + bunkers (decals 2-3 cm over the flat ground) ----
    const fairM = lam("fairway", () => ({ map: mownTex("mownF", "#93c85e", "#82ba51", 8) }));
    const greenM = lam("green", () => ({ map: mownTex("mownG", "#a6d86e", "#97cc63", 12) }));
    const sandM = lam("bunker", () => ({ map: sandTex() }));
    b.add(flat(roundRect(9, 7, 1.2), TEE1[0], 0.02, TEE1[2]), fairM);
    b.add(flat(roundRect(16, 104, 7), 2, 0.02, -62), fairM);                        // fairway from tee 1 past the green
    b.add(flat(tileUV(ellipse(9.5, 8.5), 3), G1[0], 0.03, G1[2]), greenM);
    b.add(flat(roundRect(10, 8, 1.2), T2[0], 0.02, T2[2] + 1), fairM);
    b.add(flat(tileUV(ellipse(8.5, 7.5), 3), G2[0], 0.03, G2[2]), greenM);
    for (const [x, z, rx, rz] of [[14.5, -64, 3.2, 2.0], [-3.2, -54, 2.4, 1.6], [6, -78, 3.6, 2.2], [-6, -100, 3.0, 2.0], [-50, -213, 3.2, 2.1], [-69, -206, 2.6, 1.7]] as const)
      b.add(flat(tileUV(ellipse(rx, rz), 3), x, 0.025, z), sandM);
    // hole cups (dark discs)
    const holeM = lam("hole", () => ({ color: "#1d2a1e" }));
    for (const g of [G1, G2]) b.add(flat(new THREE.CircleGeometry(0.11, 20), g[0], 0.04, g[2]), holeM);

    // ---- marram grass tufts on the dunes (left out of sight lines) ----
    const straw = lam("marram", () => ({ color: "#cdbf78", side: THREE.DoubleSide }));
    const blade = new THREE.ConeGeometry(0.035, 1, 3).translate(0, 0.5, 0);
    const r = rng(7);
    for (let i = 0; i < 2600; i++) {
      const x = -150 + r() * 260, z = 60 - r() * 330, y = groundY(x, z);
      if (y < 0.35 || flatK(x, z) > 0.2) continue;
      if (blocked(x - 0.5, x + 0.5, y, y + 1.0, z - 0.5, z + 0.5)) continue;
      const n = 5 + Math.floor(r() * 4), h = 0.55 + r() * 0.5;
      for (let k = 0; k < n; k++) {
        const a = r() * 6.28, lean = 0.15 + r() * 0.35;
        const m = new THREE.Matrix4().compose(V(x + Math.cos(a) * 0.12, y - 0.05, z + Math.sin(a) * 0.12),
          new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.sin(a) * lean, r() * 6.28, -Math.cos(a) * lean)), V(1, h * (0.7 + 0.5 * r()), 1));
        b.add(blade, straw, m);
      }
    }
    // ---- trees + gorse ----
    for (const [x, z, h, k] of [[-27, 14, 9, "tree_oak"], [-3, 30, 8, "tree_fat"], [-31, 31, 10, "tree_oak"], [5, 33, 9, "tree_default"], [-36, 22, 8, "tree_fat"],
      [24, 6, 8, "tree_oak"], [28, -20, 9, "tree_fat"], [-22, -30, 8, "tree_oak"], [-20, -70, 9, "tree_default"], [30, -95, 8, "tree_oak"]] as const)
      prop(b, kit, k, x, groundY(x, z), z, h, x * 0.3);
    for (let i = 0; i < 140; i++) {
      const x = -160 + r() * 280, z = 50 - r() * 290, y = groundY(x, z);
      if (y < 0.4 || flatK(x, z) > 0.15) continue;
      prop(b, kit, r() < 0.8 ? "plant_bushLarge" : "tree_fat", x, y - 0.1, z, r() < 0.8 ? 1.0 + r() * 0.8 : 4 + r() * 3, r() * 6);
    }

    // ---- clubhouse + terrace + steps ----
    setSight([]);
    house(b, CLUB[0], CLUB[2], Math.PI, 12, 8, 5.6, 7, D0);
    house(b, CLUB[0] - 11.5, CLUB[2] + 1.5, Math.PI, 7, 7, 4.2, 6, D0);
    const stoneM = lam("terraceHD", () => ({ map: stoneHD("terraceHD", ["#cfc3b0", "#c4b8a4", "#d8ccb9", "#bdb19e"], "#9c907e") }));
    b.add(boxGeo(V(CLUB[0] - 6.2, 0, 16.4), V(CLUB[0] + 6.2, 0.34, 18.05), 1.5), stoneM);
    b.add(boxGeo(V(CLUB[0] - 6.2, 0, 15.6), V(CLUB[0] + 6.2, 0.17, 16.4), 1.5), stoneM);
    // ---- bench, table, chalkboards, scoreboards, sign, tee markers ----
    const woodM = lam("benchWood", () => ({ map: rep(planksHD(), 0.5, 0.5) }));
    const beamM = lam("postWood", () => ({ map: beamHD() }));
    const Bx = BENCH[0], Bz = BENCH[2];
    b.add(boxGeo(V(Bx - 0.75, 0.42, Bz - 0.05), V(Bx + 0.75, 0.47, Bz + 0.35)), woodM);
    b.add(boxGeo(V(Bx - 0.75, 0.52, Bz + 0.36), V(Bx + 0.75, 0.86, Bz + 0.41)), woodM);
    for (const sx of [-0.65, 0.65]) for (const dz of [0, 0.3]) b.add(boxGeo(V(Bx + sx - 0.04, 0, Bz + dz - 0.04), V(Bx + sx + 0.04, 0.42, Bz + dz + 0.04)), beamM);
    for (const sx of [-0.65, 0.65]) b.add(boxGeo(V(Bx + sx - 0.035, 0.42, Bz + 0.36), V(Bx + sx + 0.035, 0.88, Bz + 0.41)), beamM);
    const Tx = TABLE[0], Tz = TABLE[2];
    b.add(boxGeo(V(Tx - 0.38, 0.72, Tz - 0.3), V(Tx + 0.38, 0.77, Tz + 0.3)), woodM);
    for (const sx of [-0.32, 0.32]) for (const sz of [-0.24, 0.24]) b.add(boxGeo(V(Tx + sx - 0.03, 0, Tz + sz - 0.03), V(Tx + sx + 0.03, 0.72, Tz + sz + 0.03)), beamM);
    b.build(R);
    // the silver cup on the table (shot 2): lathe profile, polished
    const cupPts = [[0, 0], [0.11, 0], [0.11, 0.025], [0.035, 0.05], [0.025, 0.16], [0.05, 0.2], [0.13, 0.27], [0.15, 0.4], [0.155, 0.42], [0.14, 0.42], [0.12, 0.3], [0.0, 0.23]]
      .map(([x, y]) => new THREE.Vector2(x, y));
    const silver = twoTone(new THREE.MeshPhongMaterial({ color: "#d7dce4", specular: "#ffffff", shininess: 90 }), 0.25);
    const cupBody = new THREE.Mesh(new THREE.LatheGeometry(cupPts, 32), silver);
    for (const sd of [-1, 1]) {
      const hdl = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.014, 8, 20, Math.PI), silver);
      hdl.position.set(sd * 0.155, 0.33, 0); hdl.rotation.z = sd > 0 ? -Math.PI / 2 : Math.PI / 2;
      this.tableCup.add(hdl);
    }
    this.tableCup.add(cupBody);
    this.tableCup.position.set(Tx, 0.77, Tz);
    this.tableCup.traverse((o) => { o.castShadow = true; o.receiveShadow = true; });
    R.add(this.tableCup);
    // painted boards: unlit faces (side light turned them grey-blue on the bridge), inked wooden backs + posts
    const board = (tex: THREE.Texture, at: V3, w: number, h: number, y: number, yaw: number, posts = 2, tilt = 0) => {
      const g = new THREE.Group();
      const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, color: 0xe8e8e8 }));
      face.position.set(0, y, 0.031); face.layers.set(NOINK);
      const back = new THREE.Mesh(new THREE.BoxGeometry(w + 0.06, h + 0.06, 0.06), beamM); back.position.set(0, y, 0);
      g.add(face, back);
      if (posts === 2) for (const s of [-1, 1]) { const pp = new THREE.Mesh(new THREE.BoxGeometry(0.08, y + h / 2, 0.08), beamM); pp.position.set(s * (w / 2 - 0.08), (y + h / 2) / 2, -0.05); g.add(pp); }
      if (posts === 1) { const pp = new THREE.Mesh(new THREE.BoxGeometry(0.09, y, 0.09), beamM); pp.position.set(0, y / 2, -0.05); g.add(pp); }
      g.position.set(...at); g.rotation.set(0, yaw, 0); g.rotateX(tilt);
      g.traverse((o) => { o.castShadow = true; o.receiveShadow = true; });
      R.add(g);
    };
    const cam5 = camAt(5, 560).pos, cam8 = camAt(8, 920).pos, cam13 = camAt(13, 1540).pos, cam10 = camAt(10, 1120).pos;
    board(scoreTex("3", "#2a4bc2"), BOARD1, 0.9, 0.7, 1.2, facing(BOARD1, cam5));
    board(scoreTex("2", "#2a4bc2"), BOARD2, 0.9, 0.7, 1.25, facing(BOARD2, cam8));
    board(scoreTex("1", "#d9342b"), BOARD3, 0.9, 0.7, 1.25, facing(BOARD3, cam13));
    board(signTex(), SIGN180, 0.8, 0.62, 1.0, facing(SIGN180, cam10), 1);
    board(chalkTex(), [Bx + 0.52, 0.47, Bz + 0.1], 0.34, 0.26, 0.13, facing([Bx + 0.52, 0, Bz + 0.1], camAt(1, 40).pos), 0, -0.25);
    board(chalkTex(), [CLUB[0] + 1.05, 0.34, STEP_Z - 0.1], 0.5, 0.38, 0.22, facing([CLUB[0] + 1.05, 0, STEP_Z - 0.1], camAt(15, 1760).pos), 0, -0.2);
    const markM = lam("teeMark", () => ({ color: "#d9342b" }));
    for (const [x, z] of [[TEE1[0] - 2.6, TEE1[2] - 2.6], [TEE1[0] + 2.6, TEE1[2] - 2.6], [T2[0] - 2.4, T2[2] - 2.2], [T2[0] + 2.4, T2[2] - 2.2]] as const) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 10), markM); m.position.set(x, 0.1, z); m.castShadow = true; R.add(m);
    }
    const peg = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.006, 0.07, 8), lam("peg", () => ({ color: "#f2e6c8" })));
    peg.position.set(-1.05, 0.035, -0.6); R.add(peg);

    // ---- flags: pins on the greens (+ two far ones), the club pennant on the last tee ----
    const poleM = lam("pinPole", () => ({ color: "#f2efe6" }));
    const pin = (x: number, z: number, h: number, fw: number, fh: number, tex: THREE.Texture, k: number) => {
      const y = groundY(x, z);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(h > 3 ? 0.05 : 0.022, h > 3 ? 0.06 : 0.022, h, 10), poleM);
      pole.position.set(x, y + h / 2, z); pole.castShadow = true; R.add(pole);
      const f = new THREE.Mesh(new THREE.PlaneGeometry(fw, fh, 12, 1), new THREE.MeshBasicMaterial({ map: tex, color: 0xe6e6e6, side: THREE.DoubleSide }));
      f.position.set(x, y + h - fh / 2 - 0.02, z); f.castShadow = true; f.frustumCulled = false;
      this.flags.push({ mesh: f, w: fw, h: fh, k }); R.add(f);
    };
    pin(G2[0], G2[2], 2.3, 0.55, 0.38, flagTexG("#e8c13a", "#d9342b"), 1);
    pin(70, -150, 2.3, 0.55, 0.38, flagTexG("#e8c13a", "#d9342b"), 1);
    pin(-130, -40, 2.3, 0.55, 0.38, flagTexG("#e8c13a", "#d9342b"), 1);
    pin(POLE[0], POLE[2], 4.6, 1.3, 0.85, flagTexG("#2a4bc2", "#f2efe6"), 2);

    // ---- water: inlet + sea (one plane under the terrain), as the bridge river shader ----
    const wNear = waterNear(), wFar = waterFar();
    for (const t of [wNear, wFar]) { t.colorSpace = THREE.NoColorSpace; t.anisotropy = 16; t.needsUpdate = true; }
    this.WU = {
      wNearC: { value: new THREE.Color() }, wMidC: { value: new THREE.Color() }, wFarC: { value: new THREE.Color() },
      wCrest: { value: new THREE.Color() }, wTrough: { value: new THREE.Color() }, wGlint: { value: new THREE.Color() },
      wShade: { value: new THREE.Vector3(0.5, 0.56, 0.72) }, wNearTex: { value: wNear }, wFarTex: { value: wFar }, wTime: { value: 0 },
    };
    const waterM = new THREE.MeshLambertMaterial({ color: 0xffffff });
    waterM.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, this.WU);
      sh.vertexShader = sh.vertexShader
        .replace("#include <common>", "#include <common>\nvarying vec3 vWP;")
        .replace("#include <project_vertex>", "#include <project_vertex>\nvWP = (modelMatrix * vec4(transformed, 1.0)).xyz;");
      sh.fragmentShader = sh.fragmentShader
        .replace("#include <common>", WATER_DECL)
        .replace("#include <map_fragment>", WATER_COL)
        .replace("#include <lights_fragment_begin>", "float sunVis = 1.0;\n" + LFB)
        .replace("#include <lights_fragment_end>", "#include <lights_fragment_end>\n  reflectedLight.directDiffuse = diffuseColor.rgb * mix(wShade, vec3(1.0), sunVis);\n  reflectedLight.indirectDiffuse = vec3(0.0);");
    };
    waterM.customProgramCacheKey = () => "golfwater1";
    const wg = new THREE.PlaneGeometry(2200, 1300); wg.rotateX(-Math.PI / 2); wg.translate(0, WATER_Y, -110 - 650);
    const wm = new THREE.Mesh(wg, waterM); wm.receiveShadow = true; R.add(wm);

    // ---- balls (two of each kind) ----
    const smoothM = twoTone(new THREE.MeshPhongMaterial({ color: "#ffffff", specular: "#ffffff", shininess: 110 }), 0.3);
    const dentM = twoTone(new THREE.MeshLambertMaterial({ map: dimpleTex() }), 0.3);
    const bg = new THREE.SphereGeometry(0.07, 28, 18);
    for (const k of ["smooth", "dent"] as const) for (let i = 0; i < 2; i++) {
      const m = new THREE.Mesh(bg, k === "smooth" ? smoothM : dentM); m.castShadow = true; m.visible = false;
      this.balls[k].push(m); R.add(m);
    }
    // ---- foreground framing objects ----
    for (const fg of FOREGROUND) {
      const o = kitClone(kit, fg.kit, fg.s ?? 1);
      if (!o) continue;
      o.position.set(...fg.pos); o.rotation.y = fg.yaw ?? 0; o.visible = false;
      this.fgs.push({ o, a: fg.a, b: fg.b }); R.add(o);
    }
    void LAND;
  }

  private shotSun(id: number, s: ShotDef, L: LightPreset) {
    let v = this.sunCache.get(id);
    if (v) return v;
    let fx = 0, fz = 0;
    for (let f = s.a; f < s.b; f += 3) {
      const c = camAt(id, f), x = c.look[0] - c.pos[0], z = c.look[2] - c.pos[2], n = Math.hypot(x, z) || 1;
      fx += x / n; fz += z / n;
    }
    const n = Math.hypot(fx, fz) || 1; fx /= n; fz /= n;
    const az = THREE.MathUtils.degToRad(SUN_SHOT[id]?.az ?? L.az), el = THREE.MathUtils.degToRad(SUN_SHOT[id]?.el ?? L.el);
    const hx = fx * Math.cos(az) - fz * Math.sin(az), hz = fz * Math.cos(az) + fx * Math.sin(az);
    v = new THREE.Vector3(hx * Math.cos(el), Math.sin(el), hz * Math.cos(el)).normalize();
    this.sunCache.set(id, v);
    return v;
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = SHOTS[id - 1], L = LIGHTS[s.light];
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.08; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...c.look), dist = Math.min(cam.position.distanceTo(focus), 40);
    cam.layers.enable(NOINK);
    // ---- light rig ----
    const K = LOOK[s.light], sunDir = this.shotSun(id, s, L);
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    const Rr = THREE.MathUtils.clamp(dist * 1.15 + 7, 10, 60);
    const fc = id === 14 ? V(c.look[0], 0, c.look[2]) : focus;
    this.sun.position.copy(fc).addScaledVector(sunDir, 220); this.sun.target.position.copy(fc);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 20; sc.far = 480; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...LOOK[s.light].bounce); TONE.uSat.value = LOOK[s.light].sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    // ---- sky, fog, clouds (they race in the gust of shot 9) ----
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(L.fog, this.fog.color); this.fog.near = L.fogNear + 15; this.fog.far = L.fogFar + 120;
    scene.fog = this.fog; scene.background = null;
    const gust = id === 9 ? Math.max(0, t - 35.8) : 0;
    for (let i = 0; i < this.clouds.length; i++) {
      const { m, base } = this.clouds[i], mat = m.material as THREE.MeshBasicMaterial;
      m.position.set(base.x + gust * 55, base.y, base.z + gust * 25);
      m.lookAt(cam.position.x, m.position.y, cam.position.z);
      mat.map = this.cloudMaps[s.light][i % 4];
    }
    // ---- water ----
    const W = this.WU, wc = K.water;
    untone(wc.near, W.wNearC.value); untone(wc.mid, W.wMidC.value); untone(wc.far, W.wFarC.value);
    untone(wc.crest, W.wCrest.value); untone(wc.trough, W.wTrough.value); untone(wc.glint, W.wGlint.value);
    W.wShade.value.set(...wc.shade); W.wTime.value = t * (id >= 9 && id <= 11 ? 3 : 1);
    for (const g of this.fgs) g.o.visible = f >= g.a && f < g.b && g.a < s.b && g.b > s.a;
    this.tableCup.visible = id <= 4;
    // ---- flags wave; the gust snaps them flat ----
    const wind = id === 9 ? 0.6 + 2.2 * smooth((t - 35.8) / 0.3) : id === 10 || id === 11 ? 1.8 : 0.6;
    for (const fl of this.flags) {
      const p = fl.mesh.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < p.count; i++) {
        const u = (i % 13) / 12, y = i < 13 ? fl.h / 2 : -fl.h / 2;
        const amp = 0.06 * fl.k * wind;
        p.setXYZ(i, -u * fl.w * (1 - 0.04 * wind), y * (1 - 0.15 * Math.min(1, wind / 2)) + amp * 0.5 * u * Math.sin(t * 4 * wind - u * 3),
          amp * u * fl.w * 2 * Math.sin(t * (4 + 3 * wind) - u * 5 + fl.mesh.position.z));
      }
      p.needsUpdate = true;
      fl.mesh.rotation.y = id >= 9 && id <= 12 ? -0.6 : 0.4;
    }
    // ---- balls ----
    const used = { smooth: 0, dent: 0 };
    for (const bl of ballsAt(id, t)) {
      const m = this.balls[bl.kind][used[bl.kind]++];
      if (!m) continue;
      m.visible = true; m.position.set(...bl.pos); m.rotation.set(bl.spin ?? 0, (bl.spin ?? 0) * 0.7, 0);
    }
    for (const k of ["smooth", "dent"] as const) for (let i = used[k]; i < this.balls[k].length; i++) this.balls[k][i].visible = false;
    // ---- cast + effects ----
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const st = stage(id, t, { pos: cam.position, right });
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    let ai = 0;
    const usedA: Actor[] = [];
    for (const p of st.places) {
      const sc2 = p.scale ?? 1;
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y + 1.1 * sc2, p.z), 3.5))) continue;
      const a = this.actor(ai++);
      const [w, h, k] = p.size ?? [300, 500, 0.5];
      a.r = this.pool.req(p.key, w, h, k, p.draw);
      a.mesh.visible = true;
      a.mesh.position.set(p.x, p.y, p.z);
      a.mesh.rotation.set(0, p.yaw ?? Math.atan2(cam.position.x - p.x, cam.position.z - p.z), p.roll ?? 0);
      a.mesh.scale.set(p.mirror ? -sc2 : sc2, sc2, sc2);
      a.mesh.castShadow = L.actorShadow;
      usedA.push(a);
    }
    for (let i = ai; i < this.actors.length; i++) this.actors[i].mesh.visible = false;
    let fi = 0;
    const fused: Fx[] = [];
    for (const p of st.fx) {
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y, p.z), Math.max(p.w, p.h)))) continue;
      const ef = this.fx(fi++);
      ef.r = this.pool.req(p.key, p.cw, p.ch, 1, p.draw);
      ef.use(!!p.soft);
      ef.mesh.visible = true;
      ef.mesh.position.set(p.x, p.y, p.z);
      if (p.flat) ef.mesh.rotation.set(-Math.PI / 2, 0, p.rot ?? 0);
      else { ef.mesh.quaternion.copy(cam.quaternion); ef.mesh.rotateZ(p.rot ?? 0); }
      ef.mesh.scale.set(p.w, p.h, 1);
      fused.push(ef);
    }
    for (let i = fi; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    this.pool.flush();
    for (const a of usedA) a.bind();
    for (const ef of fused) ef.bind();
    return focus;
  }
}

const WATER_DECL = `#include <common>
varying vec3 vWP;
uniform vec3 wNearC, wMidC, wFarC, wCrest, wTrough, wGlint, wShade;
uniform sampler2D wNearTex, wFarTex;
uniform float wTime;`;
const WATER_COL = `
  vec3 wV = vWP - cameraPosition;
  float wd = length(wV);
  float wDep = asin(clamp(-wV.y / wd, 0.0, 1.0));
  float wf = 1.0 - smoothstep(0.0, 0.42, wDep);
  vec3 wc = mix(mix(wNearC, wMidC, smoothstep(0.0, 0.55, wf)), wFarC, smoothstep(0.55, 1.0, wf));
  vec2 wp = vWP.xz + vec2(0.0, 0.35 * wTime);
  vec4 mk = mix(texture2D(wNearTex, wp / 8.0), texture2D(wFarTex, wp / 40.0 + 0.37), smoothstep(25.0, 90.0, wd));
  wc = mix(wc, wTrough, mk.g * 0.6);
  wc = mix(wc, wCrest, mk.r * 0.7);
  wc = mix(wc, wGlint, mk.b * (0.3 + 0.5 * wf));
  diffuseColor.rgb = wc;`;
