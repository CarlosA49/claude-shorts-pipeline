// Light presets, one per location of "The Army That Lost to Emus". The sun is CAMERA-RELATIVE and frozen per shot
// (world.ts update()): az = degrees from the shot camera's forward axis (0 = sun straight ahead = backlight, +90 = screen
// right, 180 = behind camera), el = elevation. lit/shade/lift are LINEAR RGB multipliers for shade.ts (may exceed 1).
// street = Old Quarter, ochre golden hour under a blue sky. office = warm lamp vs a cool window. sewer = teal-green with
// lantern orange (painted pools in world.ts). dusk = the rat farm, pink-orange against teal shadows.
type C3 = [number, number, number];
export type Light = "plain" | "farm" | "camp" | "office";
export type LightPreset = {
  az: number; el: number;
  lit: C3; shade: C3; lift: C3; lambert: number; sideK: number; term: number;      // world two-tone (shade.ts)
  charTint: C3; charShade: number; charGrad: number; bodyGrad: number; sideTint: C3; // character cards (cast.ts)
  blob: C3; actorShadow: boolean;                                                    // contact blobs / card shadows
  fog: string; fogNear: number; fogFar: number;
  sunCol: string; sunI: number; sky: string; ground: string; hemiI: number;         // three lights (unpatched mats only)
  bias: number; normalBias: number;
};
const DAY = { lambert: 0.35, sideK: 0.82, term: 0.12 };
export const LIGHTS: Record<Light, LightPreset> = {
  // plain: ochre dust vs a blue sky, long shadows
  plain: {
    az: 80, el: 28, lit: [1.5, 1.25, 0.88], shade: [0.3, 0.34, 0.52], lift: [0.05, 0.08, 0.16], ...DAY,
    charTint: [1.0, 0.92, 0.8], charShade: 0.88, charGrad: 0.09, bodyGrad: 0.22, sideTint: [0.88, 0.88, 0.98],
    blob: [0.75, 0.72, 0.8], actorShadow: true,
    fog: "#e6dcc8", fogNear: 120, fogFar: 1400,
    sunCol: "#ffd9a0", sunI: 4.4, sky: "#d8e4f4", ground: "#a08460", hemiI: 0.6, bias: -0.0006, normalBias: 0.03,
  },
  // farm: golden hour vs cool shadow
  farm: {
    az: 70, el: 20, lit: [1.55, 1.2, 0.8], shade: [0.28, 0.32, 0.5], lift: [0.05, 0.07, 0.15], ...DAY,
    charTint: [1.0, 0.9, 0.74], charShade: 0.88, charGrad: 0.09, bodyGrad: 0.22, sideTint: [0.88, 0.88, 0.96],
    blob: [0.7, 0.72, 0.84], actorShadow: true,
    fog: "#ecdcb8", fogNear: 100, fogFar: 1400,
    sunCol: "#ffc888", sunI: 4.6, sky: "#d8e0f0", ground: "#a08848", hemiI: 0.55, bias: -0.0006, normalBias: 0.03,
  },
  // camp: dusk blue vs lantern orange
  camp: {
    az: 110, el: 14, lit: [1.35, 1.1, 0.95], shade: [0.26, 0.3, 0.52], lift: [0.05, 0.07, 0.16], ...DAY, term: 0.18,
    charTint: [1.0, 0.9, 0.8], charShade: 0.84, charGrad: 0.08, bodyGrad: 0.2, sideTint: [0.86, 0.86, 1.0],
    blob: [0.6, 0.6, 0.78], actorShadow: true,
    fog: "#7c78a0", fogNear: 60, fogFar: 700,
    sunCol: "#ffb078", sunI: 3.4, sky: "#9aa4d8", ground: "#6a5a60", hemiI: 0.6, bias: -0.0006, normalBias: 0.03,
  },
  // office: warm lamp vs cool window
  office: {
    az: 105, el: 38, lit: [1.5, 1.25, 0.95], shade: [0.26, 0.28, 0.42], lift: [0.05, 0.06, 0.12], ...DAY, term: 0.2,
    charTint: [1.0, 0.9, 0.78], charShade: 0.84, charGrad: 0.08, bodyGrad: 0.2, sideTint: [0.9, 0.88, 0.96],
    blob: [0.62, 0.58, 0.62], actorShadow: false,
    fog: "#2a2f40", fogNear: 25, fogFar: 90,
    sunCol: "#ffdca8", sunI: 3.0, sky: "#dcecff", ground: "#8a8a98", hemiI: 0.55, bias: -0.00025, normalBias: 0.015,
  },
};

export type WorldLook = {
  sky: { c: string[]; e: number[] };
  bounce: C3; sat: number;
  cloud: { lit: string; mid: string; shade: string };
};
export const LOOK: Record<Light, WorldLook> = {
  plain: {
    sky: { c: ["#f4e2c0", "#cfe0ee", "#8cb8ea", "#5a9ae0", "#3c84d8"], e: [0, 4, 12, 26, 55] },
    cloud: { lit: "#fdfbf6", mid: "#e4e9f6", shade: "#c6d0ec" }, bounce: [0.04, 0.025, 0], sat: 1.1,
  },
  farm: {
    sky: { c: ["#ffd8a0", "#f4cfa0", "#a4bce4", "#6a9ee0", "#4088d8"], e: [0, 5, 14, 28, 55] },
    cloud: { lit: "#fff0e0", mid: "#f6dcc8", shade: "#b4bce0" }, bounce: [0.04, 0.025, 0], sat: 1.12,
  },
  camp: {
    sky: { c: ["#f2b080", "#d88ca0", "#7a78b8", "#4a5a9a", "#2c3c78"], e: [0, 5, 14, 28, 55] },
    cloud: { lit: "#ffd8c0", mid: "#d8a8b8", shade: "#7a7ab0" }, bounce: [0.04, 0.02, 0.02], sat: 1.05,
  },
  office: {
    sky: { c: ["#e8d0b8", "#a8c4ec", "#6a9fe0", "#4f8cdb", "#3373cc"], e: [0, 3, 8, 16, 40] },
    cloud: { lit: "#fbf8f1", mid: "#e1e5f3", shade: "#c3cbe9" }, bounce: [0.02, 0.01, 0], sat: 1.06,
  },
};
