// Forma evaluation (2026-12-05): one 6 s test, three asset routes through the same three.js renderer.
//   kit   - public/forma-eval/kit/scene.glb: current route, everything modelled, rigged and baked in Blender.
//   forma - public/forma-eval/forma/scene.glb: Forma meshes (productions/forma-eval/forma/*.forma), rigged and baked by the
//           Blender kit (productions/forma-eval/scene_ab.py). Face decals are Blender planes.
//   pure  - the Forma GLBs straight into three.js, no Blender: pivots fixed here from the kit's JOINTS table, a small
//           procedural walk / point in code, face decals as three.js planes. Camera and sun still come from camera.json.
// inputProps { route: "kit" | "forma" | "pure" }. Captions off. Not a production composition.
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { GLTFLoader, GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import { AbsoluteFill, continueRender, delayRender, getInputProps, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";

export const FORMA_EVAL_SECONDS = 6;
type Route = "kit" | "forma" | "pure";
type CamJson = { fps: number; frames: number[][]; sun: { dir: number[]; energy: number }; world: number[]; world_strength: number };

const S = 0.3;
// blender/kit/rig.py JOINTS (studs, Blender Z-up) -> three.js Y-up metres: (x, z, -y)
const JOINTS: Record<string, [number, number, number]> = {
  Hips: [0, 0, 2.0], Torso: [0, 0, 2.0], Head: [0, 0, 4.0], ArmL: [-1.5, 0, 3.75], ArmR: [1.5, 0, 3.75],
  LegL: [-0.5, 0, 2.0], LegR: [0.5, 0, 2.0], ShoeL: [-0.5, -0.15, 0.0], ShoeR: [0.5, -0.15, 0.0],
};
const j3 = (n: string) => { const [x, y, z] = JOINTS[n]; return new THREE.Vector3(x * S, z * S, -y * S); };
const PROPS_AT = new THREE.Vector3(5, 0, 0);
const HALL_LAMP_CD = 5435.14; // exported by Blender for the kit's 100 W hallway lamp; /683 below like PocRoblox

type Loaded = { gltf: GLTF[]; cam: CamJson; faces: THREE.Texture[] };
const cache: Partial<Record<Route, Promise<Loaded>>> = {};
const load = (route: Route): Promise<Loaded> => {
  const L = new GLTFLoader();
  const tl = new THREE.TextureLoader();
  const dir = route === "pure" ? "forma" : route;
  const glbs = route === "pure" ? ["forma-eval/pure/set.glb", "forma-eval/pure/props.glb", "forma-eval/pure/character.glb"] : [`forma-eval/${route}/scene.glb`];
  return (cache[route] ??= Promise.all([
    Promise.all(glbs.map((g) => L.loadAsync(staticFile(g)))),
    fetch(staticFile(`forma-eval/${dir}/camera.json`)).then((r) => r.json()),
    route === "pure" ? Promise.all(["smile", "worried"].map((f) => tl.loadAsync(staticFile(`forma-eval/pure/face_${f}.png`)))) : Promise.resolve([]),
  ]).then(([gltf, cam, faces]) => ({ gltf, cam, faces })));
};

const smooth = (a: number, b: number, t: number) => { const k = Math.min(1, Math.max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k); };

/** Pure route: re-pivot the Forma group nodes onto the kit's joints and add face decal planes. */
const buildPure = (gltf: GLTF[], faces: THREE.Texture[]) => {
  const root = new THREE.Group();
  const [set, props, chr] = gltf.map((g) => g.scene);
  props.position.copy(PROPS_AT);
  const tom = chr.getObjectByName("Tom")!;
  // Forma bakes every vertex in world space and leaves group nodes at the origin: move each group to its joint
  // (relative to its parent group's joint) and shift its mesh children back by the joint's world position.
  const bones: Record<string, THREE.Object3D> = {};
  const fix = (o: THREE.Object3D, parentJoint: THREE.Vector3) => {
    const isBone = o.name in JOINTS;
    const jw = isBone ? j3(o.name) : parentJoint;
    if (isBone) { o.position.copy(jw).sub(parentJoint); bones[o.name] = o; }
    o.children.slice().forEach((c) => {
      if ((c as THREE.Mesh).isMesh) c.position.sub(jw);
      else fix(c, jw);
    });
  };
  fix(tom, new THREE.Vector3());
  const decals = faces.map((tex, i) => {
    tex.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(S, S), new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.6 }));
    m.name = `Tom_face_${i}`;
    m.position.set(0, 0.6 * S, 0.625 * S); // kit: head centre 4.6 studs, plane 0.625 studs in front (-Y in Blender = +Z here)
    m.visible = i === 0;
    bones.Head.add(m);
    return m;
  });
  root.add(set, props, chr);
  const lamp = new THREE.PointLight(0xffffff, HALL_LAMP_CD / 683, 0, 2);
  lamp.position.set(0, 2.5, 0.6);
  lamp.castShadow = false; // glTF-imported lamps in the kit route cast no shadow in three.js either
  root.add(lamp);
  return { root, tom, bones, decals };
};

/** Pure route motion: travel + walk swing + idle + point, a small stand-in for kit clips (not a port of clips.py). */
const posePure = (p: ReturnType<typeof buildPure>, t: number) => {
  const { tom, bones, decals } = p;
  const walk = t < 3 ? 1 - smooth(2.85, 3.0, t) : 0;
  if (t < 3) tom.position.set(0, 0, -(2.6 + (-0.9 - 2.6) * Math.min(1, t / 2.99)));
  else tom.position.set(4.55, 0, 0.85);
  const ph = t * 2 * Math.PI * 1.6;
  const sw = 0.6 * walk * Math.sin(ph);
  bones.LegL.rotation.x = sw; bones.LegR.rotation.x = -sw;
  bones.ArmL.rotation.x = -sw * 0.8;
  const point = smooth(3.6, 3.9, t) * (1 - smooth(4.7, 5.0, t));
  bones.ArmR.rotation.x = sw * 0.8 - point * 1.45;
  bones.Hips.position.y = j3("Hips").y + walk * 0.02 * Math.abs(Math.sin(ph));
  bones.Head.rotation.y = -0.25 * point;
  const breathe = (1 - walk) * 0.015 * Math.sin(t * 2.4);
  bones.Torso.rotation.x = breathe;
  decals.forEach((d, i) => (d.visible = (t >= 4.4 ? 1 : 0) === i));
};

const World: React.FC<{ route: Route; a: Loaded; t: number }> = ({ route, a, t }) => {
  const { camera, scene, gl } = useThree();
  const rig = useMemo(() => {
    const pure = route === "pure" ? buildPure(a.gltf, a.faces) : null;
    const root = pure ? pure.root : a.gltf[0].scene;
    const lights: THREE.Light[] = [];
    root.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh) { m.castShadow = true; m.receiveShadow = !(m.name.includes("face") || m.name.toLowerCase().includes("head")); }
      if ((o as THREE.Light).isLight && !pure) lights.push(o as THREE.Light);
    });
    lights.forEach((l) => {
      if ((l as THREE.DirectionalLight).isDirectionalLight) l.visible = false;
      else { l.intensity /= 683; (l as THREE.PointLight).decay = 2; }
    });
    const sun = new THREE.DirectionalLight(0xffffff, a.cam.sun.energy);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.bias = -0.0002;
    sun.shadow.normalBias = 0.04;
    sun.shadow.radius = 3;
    const sc = sun.shadow.camera;
    sc.left = sc.bottom = -6; sc.right = sc.top = 6; sc.near = 0.1; sc.far = 40;
    const w = new THREE.Color(a.cam.world[0], a.cam.world[1], a.cam.world[2]).multiplyScalar(a.cam.world_strength);
    const amb = new THREE.AmbientLight(new THREE.Color(a.cam.world[0], a.cam.world[1], a.cam.world[2]), Math.PI * a.cam.world_strength);
    let mixer: THREE.AnimationMixer | null = null;
    let keyStart = 0;
    if (!pure) {
      mixer = new THREE.AnimationMixer(root);
      a.gltf[0].animations.forEach((c) => mixer!.clipAction(c).play());
      keyStart = Math.min(...a.gltf[0].animations.flatMap((c) => c.tracks.map((tr) => tr.times[0] ?? 0)));
    }
    scene.background = w.clone();
    gl.shadowMap.type = THREE.PCFSoftShadowMap;
    gl.toneMapping = THREE.NoToneMapping;
    gl.outputColorSpace = THREE.SRGBColorSpace;
    return { root, sun, amb, mixer, keyStart, pure };
  }, [route, a, scene, gl]);

  if (rig.mixer) rig.mixer.setTime(t + rig.keyStart);
  if (rig.pure) posePure(rig.pure, t);
  const c = a.cam.frames[Math.min(a.cam.frames.length - 1, Math.max(0, Math.round(t * a.cam.fps)))];
  const pc = camera as THREE.PerspectiveCamera;
  pc.position.set(c[0], c[1], c[2]);
  pc.quaternion.set(c[3], c[4], c[5], c[6]);
  pc.fov = c[7]; pc.near = 0.05; pc.far = 200;
  pc.updateProjectionMatrix();
  const fwd = new THREE.Vector3(0, 0, -1).applyQuaternion(pc.quaternion);
  const centre = pc.position.clone().addScaledVector(fwd, 3);
  const d = new THREE.Vector3(...(a.cam.sun.dir as [number, number, number])).normalize();
  rig.sun.position.copy(centre).addScaledVector(d, -15);
  rig.sun.target.position.copy(centre);
  rig.sun.target.updateMatrixWorld();
  return (
    <>
      <primitive object={rig.root} dispose={null} />
      <primitive object={rig.sun} dispose={null} />
      <primitive object={rig.sun.target} dispose={null} />
      <primitive object={rig.amb} dispose={null} />
    </>
  );
};

export const FormaEval: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const route = ((getInputProps() as { route?: Route }).route ?? "forma") as Route;
  const [a, setA] = useState<Loaded | null>(null);
  const [h] = useState(() => delayRender("forma-eval assets"));
  useEffect(() => { load(route).then((x) => { setA(x); continueRender(h); }); }, [h, route]);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      {a && (
        <ThreeCanvas width={width} height={height} shadows gl={{ antialias: true, powerPreference: "high-performance" }} camera={{ fov: 50 }}>
          <World route={route} a={a} t={frame / fps} />
        </ThreeCanvas>
      )}
    </AbsoluteFill>
  );
};
