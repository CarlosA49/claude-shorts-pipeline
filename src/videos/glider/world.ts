// "The Jet That Ran Out of Fuel" as one three.js scene: five sets far apart (sky x 0, cockpit x 300, apron x 600, field x 900,
// pastel x 1200), sky and light per place, the jet, the cast and every card. update(id, f, camera) poses everything for shot
// `id` at frame f (a pure function of id + f). Only the set a shot can see is built.
import * as THREE from "three";
import { V, Kit } from "./build";
import { cloudHD, ctex } from "./paint";
import { LIGHTS, LOOK, LightPreset, Light } from "./lights";
import { TONE, CHAR, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage, BODY } from "./cast";
import { FPS, SHOTS, camAt, locAt, lightAt, Loc, ShotDef, clamp01, jetPose, OX, dofAt } from "./story";
import { buildSky, buildCockpit, buildApron, buildField, buildPastel, makeJet, JetParts } from "./sets";

export const loadKit = async (): Promise<Kit> => ({});

const discTex = () => ctex("sunDiscG", 128, 128, (g) => { g.fillStyle = "#fff"; g.fillRect(0, 0, 4, 4); });
void discTex;
const CLOUD_LIGHTS: Light[] = ["sky", "apron", "field", "pastel"];

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private bodies: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#bccbec", 25, 420);
  private sunCache = new Map<number, THREE.Vector3>();
  private cloudMaps: Partial<Record<Light, THREE.Texture[]>> = {};
  private clouds: THREE.Mesh[] = [];
  private sets: Partial<Record<Loc, THREE.Group>> = {};
  private jet: JetParts | null = null;
  private frustum = new THREE.Frustum();
  private m4 = new THREE.Matrix4(); private v = new THREE.Vector3(); private sph = new THREE.Sphere();

  constructor(_kit: Kit, id: number) {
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
    this.sun.shadow.mapSize.set(2048, 2048);
    R.add(this.hemi, this.sun, this.sun.target);
    const s0 = SHOTS[id - 1], ox = OX[s0.loc];
    if (CLOUD_LIGHTS.includes(s0.light)) {
      this.cloudMaps[s0.light] = [0, 1, 2, 3].map((k) => cloudHD(k, LOOK[s0.light].cloud));
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2 + 0.3, d = 560 + (i % 3) * 70;
        const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: this.cloudMaps[s0.light]![i % 4], color: new THREE.Color(1.1, 1.1, 1.1), transparent: true, depthWrite: false, fog: false }));
        const w = 140 + (i % 4) * 34;
        m.position.set(ox + Math.cos(a) * d, 95 + (i % 4) * 34, Math.sin(a) * d); m.scale.set(w, w / 2, 1);
        m.layers.set(NOINK);
        this.clouds.push(m); R.add(m);
      }
    }
    if (s0.loc === "sky") this.sets.sky = buildSky(R);
    if (s0.loc === "cockpit") this.sets.cockpit = buildCockpit(R);
    if (s0.loc === "apron") this.sets.apron = buildApron(R);
    if (s0.loc === "field") this.sets.field = buildField(R);
    if (s0.loc === "pastel") this.sets.pastel = buildPastel(R);
    if (jetPose(id, s0.a).visible || jetPose(id, s0.b - 1).visible) { this.jet = makeJet(); R.add(this.jet.group); }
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
    const az = THREE.MathUtils.degToRad(L.az), el = THREE.MathUtils.degToRad(L.el);
    const hx = fx * Math.cos(az) - fz * Math.sin(az), hz = fz * Math.cos(az) + fx * Math.sin(az);
    v = new THREE.Vector3(hx * Math.cos(el), Math.sin(el), hz * Math.cos(el)).normalize();
    this.sunCache.set(id, v);
    return v;
  }

  private actor(list: Actor[], i: number) { while (list.length <= i) list.push(new Actor(this.root, BODY)); return list[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const s = SHOTS[id - 1], lightName = lightAt(id, f), L = LIGHTS[lightName], loc = locAt(id, f);
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.08; cam.far = 1800; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...c.look), dist = Math.min(cam.position.distanceTo(focus), 40);
    cam.layers.enable(NOINK);
    for (const k of Object.keys(this.sets) as Loc[]) this.sets[k]!.visible = k === loc;
    // ---- jet ----
    if (this.jet) {
      const p = jetPose(id, f), j = this.jet;
      j.group.visible = p.visible;
      j.group.position.set(...p.pos); j.group.rotation.order = "YXZ"; j.group.rotation.set(p.pitch, p.yaw, p.roll);
      for (const g of j.gearMain) { g.visible = p.main > 0.03; g.scale.y = Math.max(0.01, p.main); }
      j.gearNose.visible = p.nose > 0.03; j.gearNose.scale.y = Math.max(0.01, p.nose);
      j.gearNose.rotation.z = id === 24 ? 0.14 * Math.sin(f * 0.85) : 0;
      j.hatch.rotation.x = p.hatch * 1.3;
      j.turbine.visible = p.turbine > 0.02; j.turbine.scale.set(1.55, 1.55 * Math.max(0.01, p.turbine), 1.55);
      const prop = j.turbine.getObjectByName("prop"); if (prop) prop.rotation.z = p.spin;
    }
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
    untone(L.fog, this.fog.color); this.fog.near = L.fogNear; this.fog.far = L.fogFar;
    scene.fog = this.fog; scene.background = null;
    const maps = this.cloudMaps[lightName];
    for (let i = 0; i < this.clouds.length; i++) {
      const m = this.clouds[i], mat = m.material as THREE.MeshBasicMaterial;
      m.visible = !!maps;
      if (maps) mat.map = maps[i % 4];
      m.lookAt(cam.position.x, m.position.y, cam.position.z);
    }
    // ---- cast + effects ----
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const upv = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 1);
    const fwd = V(0, 0, -1).transformDirection(cam.matrixWorld);
    const D = dofAt(id).dist ?? cam.position.distanceTo(focus);
    const st = stage(id, f, { pos: cam.position, right, fwd, up: upv, sun: sunDir, fov: cam.fov, D });
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    let bi = 0;
    const usedA: Actor[] = [];
    for (const p of st.places) {
      const sc2 = p.scale ?? 1;
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y + 1.1 * sc2, p.z), 3.5))) continue;
      const a = this.actor(this.bodies, bi++);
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
    let fi = 0;
    const fused: Fx[] = [];
    for (const p of st.fx) {
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y, p.z), Math.max(p.w, p.h)))) continue;
      const ef = this.fx(fi++);
      ef.r = this.pool.req(p.key, p.cw, p.ch, 1, p.draw);
      ef.use(!!p.soft);
      ef.mesh.visible = true;
      ef.mesh.position.set(p.x, p.y, p.z);
      ef.mesh.quaternion.copy(cam.quaternion); ef.mesh.rotateZ(p.rot ?? 0);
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
void FPS; void clamp01;
