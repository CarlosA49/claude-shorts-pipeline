// Light presets of "They Painted the Tank Brown to Hide a Leak" (tracka-molasses). Same structure as the Track A prototype kit.
// The sun is CAMERA-RELATIVE and frozen per shot (world.ts update()): az = degrees from the shot camera's forward axis, el = elevation.
// street = cold overcast, mild = gold thaw, flood = warm sepia, dusk = cold blue with lantern orange, room = warm lamp, wall = gold summer.
type C3 = [number, number, number];
export type Light = "street" | "mild" | "flood" | "dusk" | "room" | "wall";
export type LightPreset = {
  az: number; el: number;
  lit: C3; shade: C3; lift: C3; lambert: number; sideK: number; term: number;
  charTint: C3; charShade: number; charGrad: number; bodyGrad: number; sideTint: C3;
  blob: C3; actorShadow: boolean;
  fog: string; fogNear: number; fogFar: number;
  sunCol: string; sunI: number; sky: string; ground: string; hemiI: number;
  bias: number; normalBias: number;
};
const DAY = { lambert: 0.35, sideK: 0.82, term: 0.12 };
export const LIGHTS: Record<Light, LightPreset> = {
  street: {
    az: 80, el: 38, lit: [1.55, 1.3, 1.0], shade: [0.52, 0.45, 0.5], lift: [0.07, 0.07, 0.12], ...DAY,
    charTint: [0.96, 0.94, 0.92], charShade: 0.88, charGrad: 0.09, bodyGrad: 0.22, sideTint: [0.88, 0.9, 1.0],
    blob: [0.7, 0.72, 0.86], actorShadow: false,
    fog: "#bfcde0", fogNear: 60, fogFar: 330,
    sunCol: "#e4ebf6", sunI: 3.2, sky: "#c4d4ea", ground: "#7a869c", hemiI: 0.7, bias: -0.0006, normalBias: 0.03,
  },
  mild: {
    az: 80, el: 32, lit: [1.5, 1.28, 0.92], shade: [0.46, 0.36, 0.3], lift: [0.03, 0.03, 0.03], ...DAY, // B1: warm shade so the tank reads brown, not mauve
    charTint: [1.0, 0.92, 0.78], charShade: 0.88, charGrad: 0.09, bodyGrad: 0.22, sideTint: [0.9, 0.9, 0.97],
    blob: [0.72, 0.74, 0.86], actorShadow: false,
    fog: "#ecdcb4", fogNear: 60, fogFar: 340,
    sunCol: "#ffd9a0", sunI: 4.4, sky: "#e0e8f4", ground: "#8a8a70", hemiI: 0.6, bias: -0.0006, normalBias: 0.03,
  },
  flood: {
    az: 85, el: 30, lit: [1.5, 1.25, 0.9], shade: [0.5, 0.36, 0.3], lift: [0.08, 0.05, 0.04], ...DAY,
    charTint: [1.0, 0.88, 0.7], charShade: 0.86, charGrad: 0.09, bodyGrad: 0.22, sideTint: [0.92, 0.88, 0.92],
    blob: [0.7, 0.66, 0.74], actorShadow: false,
    fog: "#d8b890", fogNear: 40, fogFar: 300,
    sunCol: "#ffc888", sunI: 4.6, sky: "#e8cfa4", ground: "#8a7050", hemiI: 0.6, bias: -0.0006, normalBias: 0.03,
  },
  dusk: {
    az: 100, el: 20, lit: [0.85, 0.95, 1.25], shade: [0.2, 0.25, 0.45], lift: [0.05, 0.08, 0.2], ...DAY, term: 0.18,
    charTint: [0.9, 0.92, 1.0], charShade: 0.8, charGrad: 0.08, bodyGrad: 0.2, sideTint: [0.82, 0.86, 1.0],
    blob: [0.55, 0.58, 0.78], actorShadow: false,
    fog: "#34406a", fogNear: 30, fogFar: 200,
    sunCol: "#9ab0e0", sunI: 2.4, sky: "#9fb2e6", ground: "#4a5680", hemiI: 0.7, bias: -0.0006, normalBias: 0.03,
  },
  room: {
    az: 105, el: 38, lit: [1.5, 1.25, 0.95], shade: [0.28, 0.3, 0.44], lift: [0.05, 0.06, 0.12], ...DAY, term: 0.2,
    charTint: [1.0, 0.9, 0.78], charShade: 0.84, charGrad: 0.08, bodyGrad: 0.2, sideTint: [0.9, 0.88, 0.96],
    blob: [0.62, 0.58, 0.62], actorShadow: false,
    fog: "#2a2430", fogNear: 25, fogFar: 90,
    sunCol: "#ffdca8", sunI: 3.0, sky: "#dcecff", ground: "#8a8a98", hemiI: 0.55, bias: -0.00025, normalBias: 0.015,
  },
  wall: {
    az: 80, el: 38, lit: [1.55, 1.35, 1.0], shade: [0.55, 0.45, 0.42], lift: [0.08, 0.07, 0.06], ...DAY,
    charTint: [1.0, 0.94, 0.84], charShade: 0.9, charGrad: 0.08, bodyGrad: 0.2, sideTint: [0.92, 0.92, 0.98],
    blob: [0.75, 0.78, 0.88], actorShadow: false,
    fog: "#f0e8c8", fogNear: 80, fogFar: 600,
    sunCol: "#ffe2a8", sunI: 4.2, sky: "#d8e8fa", ground: "#7a9a58", hemiI: 0.65, bias: -0.0006, normalBias: 0.03,
  },
};

export type WorldLook = { sky: { c: string[]; e: number[] }; bounce: C3; sat: number };
export const LOOK: Record<Light, WorldLook> = {
  street: { sky: { c: ["#d4dcea", "#c4d0e4", "#aebfdc", "#9cb0d4", "#8ca2cc"], e: [0, 5, 14, 28, 55] }, bounce: [0.02, 0.02, 0.03], sat: 1.0 },
  mild: { sky: { c: ["#fde8c0", "#f4dcb4", "#cfe0ee", "#a8c8ec", "#8cb4e4"], e: [0, 5, 14, 28, 55] }, bounce: [0.03, 0.02, 0], sat: 1.1 },
  flood: { sky: { c: ["#f2cf9c", "#e8c090", "#d8b088", "#c8a48a", "#b89a8e"], e: [0, 5, 14, 28, 55] }, bounce: [0.03, 0.02, 0], sat: 1.08 },
  dusk: { sky: { c: ["#6a78b0", "#4a5a96", "#34447e", "#26346a", "#1c2858"], e: [0, 5, 14, 28, 55] }, bounce: [0.01, 0.02, 0.04], sat: 0.95 },
  room: { sky: { c: ["#e8d0b8", "#a8c4ec", "#6a9fe0", "#4f8cdb", "#3373cc"], e: [0, 3, 8, 16, 40] }, bounce: [0.02, 0.01, 0], sat: 1.06 },
  wall: { sky: { c: ["#fff0c8", "#f4e8c0", "#d4e6f0", "#b0d0f0", "#94c0ec"], e: [0, 5, 14, 28, 55] }, bounce: [0.03, 0.03, 0], sat: 1.1 },
};
