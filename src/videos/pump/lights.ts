// Light presets, one per location of "The Bounty That Bred Rats". The sun is CAMERA-RELATIVE and frozen per shot
// (world.ts update()): az = degrees from the shot camera's forward axis (0 = sun straight ahead = backlight, +90 = screen
// right, 180 = behind camera), el = elevation. lit/shade/lift are LINEAR RGB multipliers for shade.ts (may exceed 1).
// street = Old Quarter, ochre golden hour under a blue sky. office = warm lamp vs a cool window. sewer = teal-green with
// lantern orange (painted pools in world.ts). dusk = the rat farm, pink-orange against teal shadows.
type C3 = [number, number, number];
export type Light = "street" | "office" | "sewer" | "dusk" | "grey";
export type LightPreset = {
  az: number; el: number;
  lit: C3; shade: C3; lift: C3; lambert: number; sideK: number; term: number;      // world two-tone (shade.ts)
  charTint: C3; charShade: number; charGrad: number; bodyGrad: number; sideTint: C3; // character cards (cast.ts)
  blob: C3; actorShadow: boolean;                                                    // contact blobs / card shadows
  fog: string; fogNear: number; fogFar: number;
  sunCol: string; sunI: number; sky: string; ground: string; hemiI: number;         // three lights (unpatched mats only)
  bias: number; normalBias: number;
};
export const LIGHTS: Record<Light, LightPreset> = {
  grey: {
    az: 80, el: 28,
    lit: [1.18, 1.16, 1.2], shade: [0.22, 0.26, 0.42], lift: [0.04, 0.07, 0.15], lambert: 0.35, sideK: 0.82, term: 0.12,
    charTint: [0.9, 0.92, 0.98], charShade: 0.86, charGrad: 0.09, bodyGrad: 0.22, sideTint: [0.86, 0.88, 0.98],
    blob: [0.7, 0.72, 0.9], actorShadow: true,
    fog: "#aeb8cc", fogNear: 30, fogFar: 260,
    sunCol: "#d4dcf2", sunI: 3.4, sky: "#b4bed0", ground: "#6a6a80", hemiI: 0.55,
    bias: -0.0006, normalBias: 0.03,
  },
  street: {
    az: 80, el: 26,
    lit: [1.56, 1.2, 0.8], shade: [0.24, 0.25, 0.42], lift: [0.04, 0.06, 0.15], lambert: 0.35, sideK: 0.82, term: 0.12,
    charTint: [1.0, 0.86, 0.68], charShade: 0.88, charGrad: 0.09, bodyGrad: 0.22, sideTint: [0.88, 0.84, 0.96],
    blob: [0.75, 0.74, 0.9], actorShadow: true,
    fog: "#f1c9a0", fogNear: 40, fogFar: 330,
    sunCol: "#ffb870", sunI: 4.6, sky: "#d8c0b8", ground: "#8a6a60", hemiI: 0.5,
    bias: -0.0006, normalBias: 0.03,
  },
  office: {
    az: 105, el: 38,
    lit: [1.5, 1.28, 0.98], shade: [0.3, 0.3, 0.42], lift: [0.05, 0.06, 0.12], lambert: 0.35, sideK: 0.84, term: 0.2,
    charTint: [1.0, 0.92, 0.82], charShade: 0.86, charGrad: 0.08, bodyGrad: 0.2, sideTint: [0.9, 0.88, 0.96],
    blob: [0.62, 0.58, 0.62], actorShadow: false,
    fog: "#7a6652", fogNear: 25, fogFar: 90,
    sunCol: "#ffdca8", sunI: 3.0, sky: "#dcecff", ground: "#b49a78", hemiI: 0.55,
    bias: -0.00025, normalBias: 0.015,
  },
  sewer: {
    az: 70, el: 42,
    lit: [0.98, 1.2, 1.16], shade: [0.1, 0.2, 0.25], lift: [0.02, 0.07, 0.09], lambert: 0.35, sideK: 0.8, term: 0.2,
    charTint: [0.9, 1.0, 1.0], charShade: 0.8, charGrad: 0.07, bodyGrad: 0.2, sideTint: [0.82, 0.92, 0.98],
    blob: [0.4, 0.5, 0.52], actorShadow: false,
    fog: "#143f3d", fogNear: 5, fogFar: 62,
    sunCol: "#d8ffee", sunI: 2.4, sky: "#9fd8cf", ground: "#2a5a58", hemiI: 0.5,
    bias: -0.00025, normalBias: 0.015,
  },
  dusk: {
    az: 115, el: 17,
    lit: [1.52, 0.9, 0.64], shade: [0.16, 0.25, 0.36], lift: [0.03, 0.08, 0.14], lambert: 0.35, sideK: 0.82, term: 0.08,
    charTint: [1.0, 0.8, 0.62], charShade: 0.88, charGrad: 0.1, bodyGrad: 0.25, sideTint: [0.84, 0.86, 0.97],
    blob: [0.7, 0.72, 0.9], actorShadow: true,
    fog: "#f2ab8c", fogNear: 45, fogFar: 300,
    sunCol: "#ff9c66", sunI: 5.0, sky: "#d8a8b0", ground: "#7a5a60", hemiI: 0.5,
    bias: -0.0006, normalBias: 0.03,
  },
};

/** world-only look per light (sky stops by elevation in degrees, cloud palette). All colours are ON-SCREEN targets under
 *  the NEUTRAL tone map; world.ts pre-inverts it (shade.ts untone). */
export type WorldLook = {
  sky: { c: string[]; e: number[] };                         // 5 stops: c[i] at elevation e[i] (deg), smoothstep between
  bounce: C3;                                                 // shade.ts uBounce
  sat: number;                                                // shade.ts uSat
  cloud: { lit: string; mid: string; shade: string };
};
export const LOOK: Record<Light, WorldLook> = {
  grey: {
    sky: { c: ["#cdd2dc", "#b3bfd2", "#8f9fc2", "#7088b8", "#5a76aa"], e: [0, 5, 14, 26, 50] },
    cloud: { lit: "#e6e9f0", mid: "#c3cade", shade: "#8c97b8" },
    bounce: [0.0, 0.01, 0.03], sat: 0.92,
  },
  street: {
    sky: { c: ["#f7cf9c", "#efb88c", "#a4a6c8", "#5f93d6", "#3a78cc"], e: [0, 5, 14, 26, 50] },
    cloud: { lit: "#ffe0bc", mid: "#f2b8a0", shade: "#a9a2cc" },
    bounce: [0.04, 0.02, 0.0], sat: 1.1,
  },
  office: {
    sky: { c: ["#b8d0ec", "#9cbfea", "#6a9fe0", "#4f8cdb", "#3373cc"], e: [0, 3, 8, 16, 40] },
    cloud: { lit: "#fbf8f1", mid: "#e1e5f3", shade: "#c3cbe9" },
    bounce: [0.02, 0.01, 0.0], sat: 1.06,
  },
  sewer: {
    sky: { c: ["#1c5552", "#184a4a", "#123a3d", "#0e2f34", "#0b262c"], e: [0, 3, 8, 16, 40] },
    cloud: { lit: "#5a8c88", mid: "#40706e", shade: "#2a5050" },
    bounce: [0, 0, 0], sat: 1.0,
  },
  dusk: {
    sky: { c: ["#ffb690", "#f79c86", "#d88a9a", "#9a78a6", "#5e5a9c"], e: [0, 4, 10, 22, 45] },
    cloud: { lit: "#ffc8a8", mid: "#f09494", shade: "#9a86bc" },
    bounce: [0.05, 0.02, 0.0], sat: 1.12,
  },
};
