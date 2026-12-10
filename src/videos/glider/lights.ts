// Light presets, one per location of "The Jet That Ran Out of Fuel". The sun is CAMERA-RELATIVE and frozen per shot
// (world.ts update()): az = degrees from the shot camera's forward axis (0 = sun straight ahead = backlight, +90 = screen
// right, 180 = behind camera), el = elevation. lit/shade/lift are LINEAR RGB multipliers for shade.ts (may exceed 1).
// street = Old Quarter, ochre golden hour under a blue sky. office = warm lamp vs a cool window. sewer = teal-green with
// lantern orange (painted pools in world.ts). dusk = the rat farm, pink-orange against teal shadows.
type C3 = [number, number, number];
export type Light = "sky" | "cockpit" | "apron" | "field" | "pastel";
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
  // sky: cool blue air, low orange sun
  sky: {
    az: 75, el: 22, lit: [1.5, 1.22, 0.9], shade: [0.3, 0.34, 0.52], lift: [0.05, 0.08, 0.17], ...DAY,
    charTint: [1.0, 0.9, 0.78], charShade: 0.88, charGrad: 0.09, bodyGrad: 0.22, sideTint: [0.88, 0.88, 0.98],
    blob: [0.75, 0.74, 0.9], actorShadow: false,
    fog: "#cfe0f4", fogNear: 400, fogFar: 2200,
    sunCol: "#ffc890", sunI: 4.4, sky: "#cfe0f8", ground: "#8a9cc0", hemiI: 0.6, bias: -0.0006, normalBias: 0.03,
  },
  // cockpit: dark panel, warm lamp
  cockpit: {
    az: 105, el: 38, lit: [1.5, 1.25, 0.95], shade: [0.26, 0.28, 0.42], lift: [0.05, 0.06, 0.12], ...DAY, term: 0.2,
    charTint: [1.0, 0.9, 0.78], charShade: 0.84, charGrad: 0.08, bodyGrad: 0.2, sideTint: [0.9, 0.88, 0.96],
    blob: [0.62, 0.58, 0.62], actorShadow: false,
    fog: "#2a2f40", fogNear: 25, fogFar: 90,
    sunCol: "#ffdca8", sunI: 3.0, sky: "#dcecff", ground: "#8a8a98", hemiI: 0.55, bias: -0.00025, normalBias: 0.015,
  },
  // apron: bright day
  apron: {
    az: 85, el: 45, lit: [1.45, 1.35, 1.2], shade: [0.34, 0.38, 0.55], lift: [0.05, 0.08, 0.16], ...DAY,
    charTint: [1.0, 0.94, 0.86], charShade: 0.88, charGrad: 0.09, bodyGrad: 0.22, sideTint: [0.9, 0.9, 0.98],
    blob: [0.7, 0.72, 0.85], actorShadow: true,
    fog: "#d6e4f2", fogNear: 120, fogFar: 900,
    sunCol: "#fff2d8", sunI: 4.2, sky: "#d8e8ff", ground: "#8a8a80", hemiI: 0.6, bias: -0.0006, normalBias: 0.03,
  },
  // field: green and warm afternoon
  field: {
    az: 80, el: 30, lit: [1.5, 1.28, 0.9], shade: [0.28, 0.34, 0.5], lift: [0.04, 0.08, 0.14], ...DAY,
    charTint: [1.0, 0.9, 0.74], charShade: 0.88, charGrad: 0.09, bodyGrad: 0.22, sideTint: [0.88, 0.88, 0.96],
    blob: [0.7, 0.74, 0.86], actorShadow: true,
    fog: "#e2e8d8", fogNear: 250, fogFar: 2600,
    sunCol: "#ffd9a0", sunI: 4.4, sky: "#d8e4f4", ground: "#6a8a50", hemiI: 0.55, bias: -0.0006, normalBias: 0.03,
  },
  pastel: {
    az: 80, el: 38, lit: [1.35, 1.28, 1.2], shade: [0.46, 0.48, 0.62], lift: [0.08, 0.1, 0.16], ...DAY,
    charTint: [1.0, 0.96, 0.92], charShade: 0.92, charGrad: 0.07, bodyGrad: 0.16, sideTint: [0.94, 0.92, 0.98],
    blob: [0.8, 0.8, 0.9], actorShadow: false,
    fog: "#f0e4ee", fogNear: 150, fogFar: 1200,
    sunCol: "#fff0e0", sunI: 3.4, sky: "#f4eaf8", ground: "#b8d8a8", hemiI: 0.7, bias: -0.0006, normalBias: 0.03,
  },
};

export type WorldLook = {
  sky: { c: string[]; e: number[] };
  bounce: C3; sat: number;
  cloud: { lit: string; mid: string; shade: string };
};
export const LOOK: Record<Light, WorldLook> = {
  sky: {
    sky: { c: ["#ffd2a0", "#f4b890", "#9cb4e0", "#5f9ae0", "#3a82d8"], e: [0, 5, 14, 28, 55] },
    cloud: { lit: "#fff0e0", mid: "#f6cfc4", shade: "#aab4dc" }, bounce: [0.03, 0.02, 0], sat: 1.1,
  },
  cockpit: {
    sky: { c: ["#e8d0b8", "#a8c4ec", "#6a9fe0", "#4f8cdb", "#3373cc"], e: [0, 3, 8, 16, 40] },
    cloud: { lit: "#fbf8f1", mid: "#e1e5f3", shade: "#c3cbe9" }, bounce: [0.02, 0.01, 0], sat: 1.06,
  },
  apron: {
    sky: { c: ["#dfeaf6", "#bcd6f4", "#86b4ec", "#5a98e2", "#3c82d8"], e: [0, 4, 12, 26, 55] },
    cloud: { lit: "#fdfbf6", mid: "#e4e9f6", shade: "#c6d0ec" }, bounce: [0.02, 0.01, 0], sat: 1.08,
  },
  field: {
    sky: { c: ["#f2e6c8", "#cfe0ee", "#8cb8ea", "#5a9ae0", "#3c84d8"], e: [0, 4, 12, 26, 55] },
    cloud: { lit: "#fff6e8", mid: "#ecece8", shade: "#bccae8" }, bounce: [0.03, 0.02, 0], sat: 1.1,
  },
  pastel: {
    sky: { c: ["#fde8d8", "#f8dce8", "#dcd0f4", "#bcd4f4", "#a4c8f0"], e: [0, 5, 14, 28, 55] },
    cloud: { lit: "#ffffff", mid: "#f6eaf6", shade: "#d8d0f0" }, bounce: [0.02, 0.01, 0.02], sat: 0.95,
  },
};
