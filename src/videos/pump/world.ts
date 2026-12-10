// "The Bounty That Bred Rats" as one three.js scene: four sets far apart (street x = 0, office x = 300, sewer x = 600,
// farm x = 900), sky and light per place, the cast and every card. update(id, f, camera) poses everything for shot `id`
// at frame f (a pure function of id + f). Only the sets a shot can see are built.
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { staticFile } from "remotion";
import { V, Kit, setSight, seedLeaves } from "./build";
import { cloudHD, ctex } from "./paint";
import { LIGHTS, LOOK, LightPreset, Light } from "./lights";
import { TONE, CHAR, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage, BODY, RATG } from "./cast";
import { FPS, SHOTS, camAt, locAt, lightAt, Loc, ShotDef, clamp01, smooth, PUMP, HANDLE14, TEN4, OPEN15, YARD } from "./story";
import { buildStreet, buildStudy, buildBoard } from "./sets";

// ---------------- assets ----------------
const KENNEY = ["tree_oak", "tree_default", "tree_detailed", "tree_fat", "tree_cone", "tree-high-round", "tree", "plant_bushLarge", "plant_bushDetailed",
  "plant_bush", "hedge", "flower_redA", "flower_yellowA", "flower_purpleA", "grass_large", "grass", "lantern", "stall-bench", "cart"];
let kitP: Promise<Kit> | null = null;
export const loadKit = () => {
  if (!kitP) {
    const loader = new GLTFLoader();
    kitP = Promise.all(KENNEY.map((n) => loader.loadAsync(staticFile(`bridge/kenney/${n}.glb`)).then((g) => [n, g.scene] as const).catch(() => [n, null] as const)))
      .then((list) => { const kit = Object.fromEntries(list.filter((e) => e[1]).map(([n, s]) => [n, s!])) as Kit; seedLeaves(kit); return kit; });
  }
  return kitP;
};

/** per-shot sun override (degrees from the shot's mean view axis toward screen right, elevation) */
const SUN_SHOT: Record<number, { az?: number; el?: number }> = {};

const discTex = () => ctex("sunDiscRB", 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 58, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
});
void discTex;

const LIGHTS_OF_LOC: Record<Loc, Light> = { street: "street", study: "office", board: "office", well: "sewer" };
const CLOUD_LIGHTS: Light[] = ["street", "grey"];

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private bodies: Actor[] = [];
  private rats: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#bccbec", 25, 420);
  private sunCache = new Map<number, THREE.Vector3>();
  private cloudMaps: Partial<Record<Light, THREE.Texture[]>> = {};
  private clouds: THREE.Mesh[] = [];
  private sets: Partial<Record<Loc, THREE.Group>> = {};
  private frustum = new THREE.Frustum();
  private m4 = new THREE.Matrix4(); private v = new THREE.Vector3(); private sph = new THREE.Sphere();

  constructor(kit: Kit, id: number) {
    const R = this.root;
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
    this.hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 1.1);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.6);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(4096, 4096);
    R.add(this.hemi, this.sun, this.sun.target);
    // clouds for the outdoor lights only
    const s0 = SHOTS[id - 1];
    for (const l of CLOUD_LIGHTS) if (s0.light === l) this.cloudMaps[l] = [0, 1, 2, 3].map((k) => cloudHD(k, LOOK[l].cloud));
    if (this.cloudMaps[s0.light]) for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + 0.3, d = 560 + (i % 3) * 70;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: this.cloudMaps[s0.light]![i % 4], color: new THREE.Color(1.1, 1.1, 1.1), transparent: true, depthWrite: false, fog: false }));
      const w = 140 + (i % 4) * 34;
      m.position.set(Math.cos(a) * d, 95 + (i % 4) * 34, Math.sin(a) * d - 150); m.scale.set(w, w / 2, 1);
      m.layers.set(NOINK);
      this.clouds.push(m); R.add(m);
    }
    setSight([]);
    const need = new Set<Loc>([s0.loc]);
    if (need.has("street")) this.sets.street = buildStreet(R, kit);
    if (need.has("study")) this.sets.study = buildStudy(R, kit);
    if (need.has("board")) this.sets.board = buildBoard(R, kit);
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

  private actor(list: Actor[], i: number, geo?: THREE.BufferGeometry) { while (list.length <= i) list.push(new Actor(this.root, geo ?? BODY)); return list[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = SHOTS[id - 1], lightName = lightAt(id, f), L = LIGHTS[lightName], loc = locAt(id, f);
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.08; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...c.look), dist = Math.min(cam.position.distanceTo(focus), 40);
    cam.layers.enable(NOINK);
    for (const k of Object.keys(this.sets) as Loc[]) this.sets[k]!.visible = k === loc;
    // ---- light rig ----
    const K = LOOK[lightName], sunDir = this.shotSun(id, s, LIGHTS[s.light]);
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    const Rr = THREE.MathUtils.clamp(dist * 1.15 + 7, 10, 60);
    this.sun.position.copy(focus).addScaledVector(sunDir, 220); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 20; sc.far = 480; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...K.bounce); TONE.uSat.value = K.sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    // ---- sky, fog, clouds ----
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    const out = L.fogNear >= 30;
    untone(L.fog, this.fog.color); this.fog.near = L.fogNear + (out ? 15 : 0); this.fog.far = L.fogFar + (out ? 120 : 0);
    scene.fog = this.fog; scene.background = null;
    const maps = this.cloudMaps[lightName];
    for (let i = 0; i < this.clouds.length; i++) {
      const m = this.clouds[i], mat = m.material as THREE.MeshBasicMaterial;
      m.visible = !!maps;
      if (maps) mat.map = maps[i % 4];
      m.lookAt(cam.position.x, m.position.y, cam.position.z);
    }
    // ---- animated set pieces ----
    const street = this.sets.street;
    if (street) {
      const handle = street.userData.handle as THREE.Group;
      handle.visible = id === 12 || id === 24 || (id === 14 && t < HANDLE14[0]);
      handle.rotation.z = 0;
      // shutters: closed from the ten-day sweep (windows close in order from the camera end) until the morning reopening
      const sh = street.userData.shutters as { mesh: THREE.Mesh; side: number; k: number; s: number; idx: number }[];
      const hash = (i: number) => { const v = Math.sin(i * 127.1 + 4.7) * 43758.5453; return v - Math.floor(v); };
      for (const w of sh) {
        const h = hash(w.idx), close = h < 0.45, early = h > 0.3 && h < 0.45;
        const tc = early ? 6.4 + 2.2 * hash(w.idx + 9) : TEN4 + 0.05 + 1.1 * hash(w.idx + 9) * (1 + w.k * 0.08);
        const to = OPEN15[0] + (OPEN15[1] - OPEN15[0]) * hash(w.idx + 3);
        w.mesh.visible = close && w.idx % 3 !== 2 && t >= tc && t < to && id >= 4;
      }
      const rb = street.userData.rollBarrel as THREE.Group;
      const u = clamp01((t - 49.8) / 2.4);
      rb.visible = id === 21;
      rb.position.set(5.2 + 6.0 * u, 0.4, -15.4); rb.rotation.set(0, 0, -u * 9);
    }
    const bd = this.sets.board;
    if (bd) (bd.userData.wallMap as THREE.Mesh).visible = id === 17;
    void [smooth, PUMP, YARD];
    // ---- cast + effects ----
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const upv = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 1);
    const fwd = V(0, 0, -1).transformDirection(cam.matrixWorld);
    const st = stage(id, t, { pos: cam.position, right, fwd, up: upv, sun: sunDir });
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    let bi = 0, ri = 0;
    const usedA: Actor[] = [];
    for (const p of st.places) {
      const sc2 = p.scale ?? 1, isRat = p.geo === "rat";
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y + (isRat ? 0.4 : 1.1) * sc2, p.z), isRat ? 0.9 * sc2 + 0.3 : 3.5))) continue;
      const a = isRat ? this.actor(this.rats, ri++, RATG) : this.actor(this.bodies, bi++);
      const [w, h, k] = p.size ?? [300, 500, 0.5];
      a.r = this.pool.req(p.key, w, h, k, p.draw);
      a.mesh.visible = true;
      a.mesh.position.set(p.x, p.y, p.z);
      a.mesh.rotation.set(0, p.yaw ?? Math.atan2(cam.position.x - p.x, cam.position.z - p.z), p.roll ?? 0);
      a.mesh.scale.set(p.mirror ? -sc2 : sc2, sc2, sc2);
      a.mesh.castShadow = L.actorShadow;
      usedA.push(a);
    }
    for (let i = bi; i < this.bodies.length; i++) this.bodies[i].mesh.visible = false;
    for (let i = ri; i < this.rats.length; i++) this.rats[i].mesh.visible = false;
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
void LIGHTS_OF_LOC;
