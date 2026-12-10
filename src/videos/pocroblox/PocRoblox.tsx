// PoC "Shoe Size" (original): blocky-avatar short, 12.5 s. One Blender scene is the single source of motion.
// Two picture routes, chosen per shot by SHOT_ROUTE (or forced with inputProps { route: "three" | "blender" }):
//   three   - the exported GLB (public/poc-roblox/scene.glb) played in three.js; AnimationMixer.setTime(frame / fps),
//             camera from camera.json (glTF cannot carry the lens animation). Frame-exact, so chunks resume cleanly.
//   blender - Eevee PNG frames from productions/poc-roblox/scene.py (public/poc-roblox/blender<fps>/f00000.png).
// Captions (inputProps { captions: false } hides them, for renderer comparisons): one lower-case word per card from words.json (ElevenLabs MCP word timestamps), 0.065 s ahead of the voice.
// Audio is muxed after the render (pipeline), like the other shorts.
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { GLTFLoader, GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import { AbsoluteFill, Img, continueRender, delayRender, getInputProps, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";

export const POC_SECONDS = 12.5;
type CamJson = { fps: number; frames: number[][]; sun: { dir: number[]; energy: number }; world: number[]; world_strength: number; shots: { name: string; start: number; end: number }[] };
type Word = { w: string; s: number; e: number; speaker: string };

/** Renderer per shot (see docs/ROBLOX_STYLE_WORKFLOW.md for why). */
export const SHOT_ROUTE: Record<string, "three" | "blender"> = {
  s1_wide_walk_in: "three", s2_mom_asks: "three", s3_not_me: "three", s4_shoes_low: "three", s5_hallway: "three",
};

let assets: Promise<{ gltf: GLTF; cam: CamJson; words: Word[] }> | null = null;
const loadAssets = () =>
  (assets ??= Promise.all([
    new GLTFLoader().loadAsync(staticFile("poc-roblox/scene.glb")),
    fetch(staticFile("poc-roblox/camera.json")).then((r) => r.json()),
    fetch(staticFile("poc-roblox/words.json")).then((r) => r.json()),
  ]).then(([gltf, cam, words]) => ({ gltf, cam, words })));

const useAssets = () => {
  const [a, setA] = useState<Awaited<ReturnType<typeof loadAssets>> | null>(null);
  const [h] = useState(() => delayRender("poc assets"));
  useEffect(() => { loadAssets().then((x) => { setA(x); continueRender(h); }); }, [h]);
  return a;
};

const camAt = (cam: CamJson, t: number) => cam.frames[Math.min(cam.frames.length - 1, Math.max(0, Math.round(t * cam.fps)))];
const shotAt = (cam: CamJson, t: number) => cam.shots.find((s) => t >= s.start && t < s.end) ?? cam.shots[cam.shots.length - 1];

const World: React.FC<{ gltf: GLTF; cam: CamJson; t: number }> = ({ gltf, cam, t }) => {
  const { camera, scene, gl } = useThree();
  const rig = useMemo(() => {
    const root = gltf.scene;
    const lights: THREE.Light[] = [];
    root.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh) { m.castShadow = true; m.receiveShadow = !(m.name.includes("face") || m.name.toLowerCase().includes("head")); }
      if ((o as THREE.Light).isLight) lights.push(o as THREE.Light);
    });
    // glTF stores photometric units (lux, candela = Blender watts x 683); three.js shades in Blender's scene-linear units.
    // The exported sun is replaced by one whose shadow frustum follows the shot; point/spot lights are converted.
    lights.forEach((l) => {
      if ((l as THREE.DirectionalLight).isDirectionalLight) l.visible = false;
      else { l.intensity /= 683; (l as THREE.PointLight).decay = 2; }
    });
    const sun = new THREE.DirectionalLight(0xffffff, cam.sun.energy);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.bias = -0.0002;
    sun.shadow.normalBias = 0.04;
    sun.shadow.radius = 3;
    const sc = sun.shadow.camera;
    sc.left = sc.bottom = -6; sc.right = sc.top = 6; sc.near = 0.1; sc.far = 40;
    // uniform world light: Blender diffuse = albedo x L; three's ambient term is albedo x I / pi, so I = pi x strength
    const w = new THREE.Color(cam.world[0], cam.world[1], cam.world[2]).multiplyScalar(cam.world_strength);
    const hemi = new THREE.AmbientLight(new THREE.Color(cam.world[0], cam.world[1], cam.world[2]), Math.PI * cam.world_strength);
    const mixer = new THREE.AnimationMixer(root);
    gltf.animations.forEach((c) => mixer.clipAction(c).play());
    // Blender exports scene frame 1 at t = 1/fps (keys start at 1/60 s), while camera.json and the Eevee route put
    // frame 1 at t = 0. Without this offset the characters lag the camera by one bake frame: a full frame at 60 fps,
    // and on a cut-frame teleport the character is still in the previous set (critic B1, f306, 2026-12-04).
    const keyStart = Math.min(...gltf.animations.flatMap((c) => c.tracks.map((tr) => tr.times[0] ?? 0)));
    scene.background = w.clone();
    gl.shadowMap.type = THREE.PCFSoftShadowMap;
    gl.toneMapping = THREE.NoToneMapping; // Blender route uses the Standard view transform
    gl.outputColorSpace = THREE.SRGBColorSpace;
    return { root, sun, hemi, mixer, keyStart };
  }, [gltf, cam, scene, gl]);

  // ---- per-frame state: absolute time, no accumulated deltas ----
  rig.mixer.setTime(t + rig.keyStart);
  const c = camAt(cam, t);
  const pc = camera as THREE.PerspectiveCamera;
  pc.position.set(c[0], c[1], c[2]);
  pc.quaternion.set(c[3], c[4], c[5], c[6]);
  pc.fov = c[7]; pc.near = 0.05; pc.far = 200;
  pc.updateProjectionMatrix();
  // shadow frustum follows the shot: centred 3 m in front of the lens
  const fwd = new THREE.Vector3(0, 0, -1).applyQuaternion(pc.quaternion);
  const centre = pc.position.clone().addScaledVector(fwd, 3);
  const d = new THREE.Vector3(...(cam.sun.dir as [number, number, number])).normalize();
  rig.sun.position.copy(centre).addScaledVector(d, -15);
  rig.sun.target.position.copy(centre);
  rig.sun.target.updateMatrixWorld();
  return (
    <>
      <primitive object={rig.root} dispose={null} />
      <primitive object={rig.sun} dispose={null} />
      <primitive object={rig.sun.target} dispose={null} />
      <primitive object={rig.hemi} dispose={null} />
    </>
  );
};

// Caption centre height. Track B references put it at 67.9%, but there the caption band (y 1258-1393 at 1080x1920)
// crosses YouTube's vertical ad safe zone (bottom edge y 1248) and TikTok's in-feed template (about y 1260).
// At 61% the measured box (outline and shadow included) was y 1124-1260, 12 px past 1248, so it sits at 60% (y ~1105-1241).
const CAPTION_Y_PCT = 60;

// Dark 4 px outline (8 directions) under a soft drop shadow: white-only captions measured 1.1-1.3:1 against the cream
// floor and yellow shirt (critic M1, 2026-12-04).
const OUTLINE = [[-4, 0], [4, 0], [0, -4], [0, 4], [-3, -3], [3, -3], [-3, 3], [3, 3]]
  .map(([x, y]) => `${x}px ${y}px 0 rgba(0,0,0,0.85)`).concat(["0 6px 14px rgba(0,0,0,0.6)"]).join(", ");

const Captions: React.FC<{ words: Word[]; t: number; height: number }> = ({ words, t, height }) => {
  const lead = 0.065;
  const cur = words.find((w, i) => t + lead >= w.s && t + lead < (words[i + 1]?.s ?? w.e + 0.4));
  if (!cur) return null;
  const text = cur.w.replace(/[^\p{L}\p{N}']/gu, "").toLowerCase();
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: `${CAPTION_Y_PCT * height / 100}px`, transform: "translateY(-50%)", textAlign: "center",
      fontFamily: "'Arial Black', 'Segoe UI Black', sans-serif", fontWeight: 900, fontSize: Math.round(height * 0.055) * 1.25,
      color: "white", textShadow: OUTLINE, letterSpacing: 1 }}>
      {text}
    </div>
  );
};

export const PocRoblox: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const a = useAssets();
  if (!a) return null;
  const t = frame / fps;
  const props = getInputProps() as { route?: "three" | "blender"; captions?: boolean };
  const force = props.route;
  const route = force ?? SHOT_ROUTE[shotAt(a.cam, t).name] ?? "three";
  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      {route === "blender" ? (
        <Img src={staticFile(`poc-roblox/blender${fps}/f${String(frame).padStart(5, "0")}.png`)} style={{ width, height }} />
      ) : (
        <ThreeCanvas width={width} height={height} shadows gl={{ antialias: true, powerPreference: "high-performance" }} camera={{ fov: 50 }}>
          <World gltf={a.gltf} cam={a.cam} t={t} />
        </ThreeCanvas>
      )}
      {props.captions !== false && <Captions words={a.words} t={t} height={height} />}
    </AbsoluteFill>
  );
};
