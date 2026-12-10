// "The Bounty That Bred Rats": our original 59 s short in the flat-characters-in-a-3D-toon-world style.
// One three.js world (world.ts) posed per frame from the story timeline (story.ts). Post chain (look-match pass):
//   InkPass (world ink lines, own pass) -> lens blur pre + main (thin-lens DOF per shot from dofAt) ->
//   [bloom (emissive only) + NEUTRAL tone mapping + colour grade] (one merged EffectPass), MSAA 4.
// Ink runs before the DOF so lines blur with what they belong to; bloom after the DOF so glows defocus with their
// source; the grade is display-referred, so it comes after tone mapping. Every pixel-sized parameter is specified at
// 1080x1920 and scaled with the output size, so stills at --scale 0.5 and the 1440x2560 final match.
// Place changes crossfade by stacking a second canvas for the fade frames. One lower-case caption word per card from words.json.
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, continueRender, delayRender, getInputProps, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { World, loadKit } from "./world";
import { InkPass, noInkFallback } from "./ink";
import { LensBlur, GrainEffect } from "./lensblur";
import { GradeEffect, GRADES, GRADE_STRENGTH, gradeFor } from "./grade";
import { Kit } from "./build";
import { TOTAL, FPS, layersAt, dofAt, lightAt } from "./story";
import { WORDS } from "./words";

export const RAT_FRAMES = TOTAL;

/** A/B switches for test stills only (Remotion inputProps `{ post: { ink: false, ... } }`); everything is on by default. */
type PostToggles = { ink: boolean; lens: boolean; pre: boolean; bloom: boolean; grade: boolean; grain: boolean };
const toggles = (): PostToggles => ({ ink: true, lens: true, pre: true, bloom: true, grade: true, grain: false, ...((getInputProps() as { post?: Partial<PostToggles> }).post ?? {}) });

/** Bloom for emissive sources only (depth.md 6.4). Its MIP chain always starts at 540x960 (half of 1080x1920),
 *  whatever the output size, so the glow keeps the same size relative to the frame (e-fold ~30 px at 1080p,
 *  ~1.5 % of the frame height) at 540, 1080 and 1440 widths. ADD blend: HDR-safe (SCREEN darkens values > 1). */
const makeBloom = () => {
  const b = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.5, luminanceThreshold: 1.0, luminanceSmoothing: 0.2, mipmapBlur: true, levels: 6, radius: 0.6 });
  const mip = b.mipmapBlurPass;
  const setSize = mip.setSize.bind(mip);
  mip.setSize = (w: number, h: number) => setSize(Math.round((1920 * w) / Math.max(h, 1)), 1920);
  return b;
};

const fwd = new THREE.Vector3(), fpt = new THREE.Vector3();

const useKit = () => {
  const [kit, setKit] = useState<Kit | null>(null);
  const [handle] = useState(() => delayRender("ratbounty kit"));
  useEffect(() => { loadKit().then((k) => { setKit(k); continueRender(handle); }); }, [handle]);
  return kit;
};

const Inner: React.FC<{ id: number; kit: Kit }> = ({ id, kit }) => {
  const f = useCurrentFrame();
  const { camera, scene } = useThree();
  const world = useMemo(() => new World(kit, id), [kit, id]);
  const target = useMemo(() => new THREE.Vector3(), []);
  const on = useMemo(toggles, []);
  const fx = useMemo(() => ({
    ink: new InkPass(scene, camera as THREE.PerspectiveCamera),
    lens: new LensBlur({ maxCoC: 24, nearScale: 1.2 }),
    bloom: makeBloom(),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }),
    grade: new GradeEffect(GRADES.street, GRADE_STRENGTH.street),
    grain: new GrainEffect({ amount: 0.025, cellPx: 1.5 }), // film grain, OFF by default (inputProps post.grain): the reference measures no grain and it quadruples the file size
  }), [camera, scene]);
  useEffect(() => () => fx.ink.dispose(), [fx]);
  const post = useMemo(() => {
    const kids: React.ReactElement[] = [];
    if (on.ink) kids.push(<primitive key="ink" object={fx.ink} dispose={null} />);
    if (on.lens && on.pre) kids.push(<primitive key="pre" object={fx.lens.pre} dispose={null} />);
    if (on.lens) kids.push(<primitive key="lens" object={fx.lens.main} dispose={null} />);
    if (on.bloom) kids.push(<primitive key="bloom" object={fx.bloom} dispose={null} />);
    kids.push(<primitive key="tone" object={fx.tone} dispose={null} />);
    if (on.grade) kids.push(<primitive key="grade" object={fx.grade} dispose={null} />);
    if (on.grain) kids.push(<primitive key="grain" object={fx.grain} dispose={null} />);
    return <EffectComposer multisampling={4}>{kids}</EffectComposer>;
  }, [fx, on]);
  const cam = camera as THREE.PerspectiveCamera;
  target.copy(world.update(id, f, cam, scene));
  noInkFallback(world.root);
  // thin-lens focus: distance along the view axis to the shot's focus point (default: the camera's look target)
  const d = dofAt(f);
  cam.getWorldDirection(fwd);
  if (d.focus) fpt.set(...d.focus(f)); else fpt.copy(target);
  fx.lens.focus = Math.max(0.3, fpt.sub(cam.position).dot(fwd));
  fx.lens.cInf = d.cInf;
  gradeFor(fx.grade, lightAt(id, f));
  fx.grain.seed = f; // deterministic per frame
  return (
    <>
      <primitive object={world.root} dispose={null} />
      {post}
    </>
  );
};

/** test stills only: inputProps `{ post: { dpr: 0.5 } }` forces the WebGL buffer size (R3F clamps dpr to >= 1 by default) */
const dprOverride = () => (getInputProps() as { post?: { dpr?: number } }).post?.dpr;
const ShotView: React.FC<{ id: number; kit: Kit; alpha: number }> = ({ id, kit, alpha }) => (
  <AbsoluteFill style={{ opacity: alpha }}>
    <ThreeCanvas width={1080} height={1920} {...(dprOverride() ? { dpr: dprOverride() } : {})} shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }}
      camera={{ fov: 40, near: 0.2, far: 1500 }}>
      <Inner id={id} kit={kit} />
    </ThreeCanvas>
  </AbsoluteFill>
);

// Caption centre height (same measured placement as the poc: the band sits under YouTube's ad safe zone)
const CAPTION_Y_PCT = 60;
const OUTLINE = [[-4, 0], [4, 0], [0, -4], [0, 4], [-3, -3], [3, -3], [-3, 3], [3, 3]]
  .map(([x, y]) => `${x}px ${y}px 0 rgba(0,0,0,0.85)`).concat(["0 6px 14px rgba(0,0,0,0.6)"]).join(", ");

const Captions: React.FC<{ t: number; height: number }> = ({ t, height }) => {
  const lead = 0.065;
  const cur = WORDS.find((w, i) => t + lead >= w.s && t + lead < (WORDS[i + 1]?.s ?? w.e + 0.4));
  if (!cur) return null;
  const text = cur.w.replace(/[^\p{L}\p{N}'-]/gu, "").toLowerCase();
  // auto-fit: keep the word inside x 150..930 (centre 540) so it stays clear of the organic right button column (x > 960).
  // Arial Black lower case measures ~0.66 em per character ("government" at 165 px was 867 px wide).
  const f0 = Math.round(height * 0.055) * 1.25;
  const fontSize = Math.min(f0, 760 / (0.66 * Math.max(1, text.length)));
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: `${(CAPTION_Y_PCT * height) / 100}px`, transform: "translateY(-50%)", textAlign: "center",
      fontFamily: "'Arial Black', 'Segoe UI Black', sans-serif", fontWeight: 900, fontSize,
      color: "white", textShadow: OUTLINE, letterSpacing: 1 }}>
      {text}
    </div>
  );
};

/** brass-rimmed spyglass mask for the first part of shot 16 */
const Spyglass: React.FC<{ a: number }> = ({ a }) => (
  <AbsoluteFill style={{ opacity: a, background: "radial-gradient(circle at 540px 900px, rgba(0,0,0,0) 470px, #7a5a2a 474px, #c9923a 481px, #f6dc8a 485px, #5a3e1a 493px, #000 496px)" }} />
);

export const RatBounty: React.FC = () => {
  const f = useCurrentFrame();
  const kit = useKit();
  if (!kit) return null;
  const spy = f >= 898 && f < 944 ? Math.min(1, (f - 898 + 1) / 3) * (f >= 940 ? (944 - f) / 4 : 1) : 0;
  return (
    <AbsoluteFill style={{ background: "#cfe3f2" }}>
      {/* one canvas per shot id: when a crossfade ends the incoming canvas simply stays (key = shot id). Re-using one "base" canvas
          for the next shot (new World in the same WebGL context, after the stacked canvas was context-lost) made every later frame
          sky-only in the 4-tab chunk renders (blank frames at f299, f532-577, f599, f899, f1199). */}
      {layersAt(f).map((l) => <ShotView key={`shot${l.id}`} id={l.id} kit={kit} alpha={l.alpha} />)}
      {spy > 0 && <Spyglass a={spy} />}
      {(getInputProps() as { captions?: boolean }).captions !== false && <Captions t={f / FPS} height={1920} />}
    </AbsoluteFill>
  );
};
