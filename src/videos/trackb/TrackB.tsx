// "The Late Book" (Track B prototype, original): blocky-avatar short, 83.63 s. One Blender scene is the single source of motion
// (productions/trackb-proto1/scene.py): the exported GLB (public/trackb-proto1/scene.glb) is played in three.js,
// AnimationMixer.setTime(frame / fps) + the per-frame camera from camera.json (glTF cannot carry the lens animation).
// Frame-exact, so chunked renders resume cleanly. Every shot carries its own lighting "look" (world colour, sun colour,
// direction and energy) which the composition applies at the cut; DAY n / 10 DAYS overlays and the white flashes come from
// camera.json too. Captions: one lower-case word per card from words.json, 0.065 s ahead of the voice.
// inputProps { route: "three" | "blender", captions: false } like PocRoblox (captions off for platform QA).
// Audio is muxed after the render (pipeline).
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { GLTFLoader, GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import { AbsoluteFill, Img, continueRender, delayRender, getInputProps, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";

export const TRACKB_FRAMES = 2509; // last word ends 83.03 s + 0.6 s hold, at 30 fps
type Look = { world: number[]; world_strength: number; sun: { dir: number[]; energy: number; color: number[] }; bg?: number[] };
type Shot = { name: string; start: number; end: number; id: number; look?: Look };
type CamJson = {
  fps: number; frames: number[][]; sun: { dir: number[]; energy: number }; world: number[]; world_strength: number;
  shots: Shot[]; overlays?: { text: string; t0: number; t1: number }[]; flashes?: { t: number; dur: number }[];
};
type Word = { w: string; s: number; e: number; speaker: string };

/** Renderer per shot. All shots use three.js (the Blender/Eevee route is not set up for this production: the per-shot looks live here). */
export const SHOT_ROUTE: Record<string, "three" | "blender"> = {
};

let assets: Promise<{ gltf: GLTF; cam: CamJson; words: Word[] }> | null = null;
const loadAssets = () =>
  (assets ??= Promise.all([
    new GLTFLoader().loadAsync(staticFile("trackb-proto1/scene.glb")),
    fetch(staticFile("trackb-proto1/camera.json")).then((r) => r.json()),
    fetch(staticFile("trackb-proto1/words.json")).then((r) => r.json()),
  ]).then(([gltf, cam, words]) => ({ gltf, cam, words })));

const useAssets = () => {
  const [a, setA] = useState<Awaited<ReturnType<typeof loadAssets>> | null>(null);
  const [h] = useState(() => delayRender("trackb assets"));
  useEffect(() => { loadAssets().then((x) => { setA(x); continueRender(h); }); }, [h]);
  return a;
};

const camAt = (cam: CamJson, t: number) => cam.frames[Math.min(cam.frames.length - 1, Math.max(0, Math.round(t * cam.fps)))];
const shotAt = (cam: CamJson, t: number) => cam.shots.find((s) => t >= s.start - 1e-6 && t < s.end - 1e-6) ?? cam.shots[cam.shots.length - 1];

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
    const hemi = new THREE.AmbientLight(0xffffff, 1);
    const mixer = new THREE.AnimationMixer(root);
    gltf.animations.forEach((c) => mixer.clipAction(c).play());
    // Blender exports scene frame 1 at t = 1/fps (keys start at 1/60 s), while camera.json puts frame 1 at t = 0. Without this
    // offset the characters lag the camera by one bake frame and miss the cut frames (PoC critic B1).
    const keyStart = Math.min(...gltf.animations.flatMap((c) => c.tracks.map((tr) => tr.times[0] ?? 0)));
    scene.background = new THREE.Color(0, 0, 0);
    gl.shadowMap.type = THREE.PCFSoftShadowMap;
    gl.toneMapping = THREE.NoToneMapping; // Standard view transform in Blender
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
  // per-shot look: uniform world light (Blender diffuse = albedo x L; three's ambient term is albedo x I / pi, so I = pi x strength)
  const shot = shotAt(cam, t);
  const look: Look = shot.look ?? { world: cam.world, world_strength: cam.world_strength, sun: { ...cam.sun, color: [1, 1, 1] } };
  rig.hemi.color.setRGB(look.world[0], look.world[1], look.world[2]);
  rig.hemi.intensity = Math.PI * look.world_strength;
  const bg = look.bg ?? look.world.map((x) => x * look.world_strength);
  (scene.background as THREE.Color).setRGB(bg[0], bg[1], bg[2]);
  rig.sun.color.setRGB(look.sun.color[0], look.sun.color[1], look.sun.color[2]);
  rig.sun.intensity = look.sun.energy;
  // shadow frustum follows the shot: centred 3 m in front of the lens
  const fwd = new THREE.Vector3(0, 0, -1).applyQuaternion(pc.quaternion);
  const centre = pc.position.clone().addScaledVector(fwd, 3);
  const d = new THREE.Vector3(...(look.sun.dir as [number, number, number])).normalize();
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

// Caption centre height: 60 % (box incl. outline and shadow stays inside YouTube's vertical ad-safe area, see PocRoblox.tsx).
const CAPTION_Y_PCT = 60;
// Dark 4 px outline (8 directions) under a soft drop shadow (PoC critic M1: white-only captions had 1.1-1.3:1 contrast).
const OUTLINE = [[-4, 0], [4, 0], [0, -4], [0, 4], [-3, -3], [3, -3], [-3, 3], [3, 3]]
  .map(([x, y]) => `${x}px ${y}px 0 rgba(0,0,0,0.85)`).concat(["0 6px 14px rgba(0,0,0,0.6)"]).join(", ");

const Captions: React.FC<{ words: Word[]; t: number; height: number }> = ({ words, t, height }) => {
  const lead = 0.065;
  const cur = words.find((w, i) => t + lead >= w.s && t + lead < (words[i + 1]?.s ?? w.e + 0.4));
  if (!cur) return null;
  const text = cur.w.replace(/[^\p{L}\p{N}'-]/gu, "").toLowerCase();   // keep hyphens ("twenty-six", critic m1)
  // long words shrink to fit Google's vertical ad-safe width (x 48..888, centred: 696 px incl. ~40 px outline/shadow);
  // 0.6 em per character is a conservative Arial Black estimate (platform check: "everything" reached x 925 at full size)
  const f0 = Math.round(height * 0.055) * 1.25;
  const fontSize = Math.min(f0, ((696 - 40) * height) / 1920 / (0.6 * Math.max(1, text.length)));
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: `${CAPTION_Y_PCT * height / 100}px`, transform: "translateY(-50%)", textAlign: "center",
      fontFamily: "'Arial Black', 'Segoe UI Black', sans-serif", fontWeight: 900, fontSize,
      color: "white", textShadow: OUTLINE, letterSpacing: 1 }}>
      {text}
    </div>
  );
};

// Counter overlays (DAY 1 ... DAY 10, 10 DAYS): upper part of the frame, below the platform's top UI zone (top 12 %), above every face.
const OVERLAY_Y_PCT = 18;  // was 15: box y 245-344 started above Google's vertical ad-safe top (288); now about 300-399, still above faces (22 %)
const Overlays: React.FC<{ cam: CamJson; t: number; height: number }> = ({ cam, t, height }) => {
  const o = (cam.overlays ?? []).find((x) => t >= x.t0 - 1e-6 && t < x.t1 - 1e-6);
  if (!o) return null;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: `${OVERLAY_Y_PCT * height / 100}px`, transform: "translateY(-50%)", textAlign: "center",
      fontFamily: "'Arial Black', 'Segoe UI Black', sans-serif", fontWeight: 900, fontSize: Math.round(height * 0.062),
      color: "#ffe14a", textShadow: OUTLINE, letterSpacing: 2 }}>
      {o.text}
    </div>
  );
};

export const TrackB: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const a = useAssets();
  if (!a) return null;
  const t = frame / fps;
  const props = getInputProps() as { route?: "three" | "blender"; captions?: boolean };
  const route = props.route ?? SHOT_ROUTE[shotAt(a.cam, t).name] ?? "three";
  const flash = ((a.cam.flashes ?? []) as { t: number; dur: number }[]).some((f) => t >= f.t - 1e-6 && t < f.t + f.dur - 1e-6);
  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      {route === "blender" ? (
        <Img src={staticFile(`trackb-proto1/blender${fps}/f${String(frame).padStart(5, "0")}.png`)} style={{ width, height }} />
      ) : (
        <ThreeCanvas width={width} height={height} shadows gl={{ antialias: true, powerPreference: "high-performance" }} camera={{ fov: 50 }}>
          <World gltf={a.gltf} cam={a.cam} t={t} />
        </ThreeCanvas>
      )}
      {props.captions !== false && <Overlays cam={a.cam} t={t} height={height} />}
      {props.captions !== false && <Captions words={a.words} t={t} height={height} />}
      {flash && <AbsoluteFill style={{ backgroundColor: "white", opacity: 0.92 }} />}
    </AbsoluteFill>
  );
};
