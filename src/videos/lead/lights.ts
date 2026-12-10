// Light presets, one per look of "He Found Lead in Everything" (lab grey-green, clean room white-blue, cool ice/ship, warm street, office, clear sky).
// The sun is CAMERA-RELATIVE and frozen per shot (world.ts update()). lit/shade/lift are LINEAR RGB multipliers for shade.ts.
type C3 = [number, number, number];
export type Light = "lab" | "clean" | "cool" | "street" | "office" | "clear";
export type LightPreset = {
  az: number; el: number;
  lit: C3; shade: C3; lift: C3; lambert: number; sideK: number; term: number;      // world two-tone (shade.ts)
  charTint: C3; charShade: number; charGrad: number; bodyGrad: number; sideTint: C3; // character cards (cast.ts)
  blob: C3; actorShadow: boolean;                                                    // contact blobs / card shadows
  fog: string; fogNear: number; fogFar: number;
  sunCol: string; sunI: number; sky: string; ground: string; hemiI: number;         // three lights (unpatched mats only)
  bias: number; normalBias: number;
};

const P = (az: number, el: number, lit: C3, shade: C3, lift: C3, charTint: C3, o: Partial<LightPreset>): LightPreset => ({
  az, el, lit, shade, lift, lambert: 0.35, sideK: 0.84, term: 0.2, charTint, charShade: 0.86, charGrad: 0.08, bodyGrad: 0.2, sideTint: [0.9, 0.88, 0.96],
  blob: [0.62, 0.58, 0.62], actorShadow: false, fog: "#7a6652", fogNear: 25, fogFar: 90, sunCol: "#ffdca8", sunI: 3.0, sky: "#dcecff", ground: "#b49a78", hemiI: 0.55,
  bias: -0.00025, normalBias: 0.015, ...o,
});
export const LIGHTS: Record<Light, LightPreset> = {
  lab: P(105, 38, [1.3, 1.34, 1.02], [0.3, 0.36, 0.32], [0.05, 0.07, 0.06], [0.95, 1.0, 0.86], { fog: "#6f7c6c", sunCol: "#f0f0cc", ground: "#8a9078", blob: [0.5, 0.56, 0.5] }),
  clean: P(105, 40, [1.34, 1.38, 1.5], [0.5, 0.56, 0.7], [0.08, 0.1, 0.16], [0.97, 0.99, 1.04], { fog: "#dfe9f2", sunCol: "#f4f8ff", sunI: 2.8, hemiI: 0.8, ground: "#c4d0e0", blob: [0.7, 0.74, 0.84] }),
  cool: P(80, 30, [1.05, 1.2, 1.45], [0.24, 0.32, 0.5], [0.04, 0.08, 0.16], [0.9, 0.96, 1.04], { actorShadow: true, fog: "#c2d6ea", fogNear: 40, fogFar: 330, sunCol: "#dce8ff", sunI: 4.0, sky: "#cfe0f0", ground: "#8aa0b8", bias: -0.0006, normalBias: 0.03, blob: [0.6, 0.68, 0.86] }),
  street: P(80, 26, [1.56, 1.2, 0.8], [0.24, 0.25, 0.42], [0.04, 0.06, 0.15], [1.0, 0.86, 0.68], { actorShadow: true, fog: "#f1c9a0", fogNear: 40, fogFar: 330, sunCol: "#ffb870", sunI: 4.6, sky: "#d8c0b8", ground: "#8a6a60", hemiI: 0.5, bias: -0.0006, normalBias: 0.03, blob: [0.75, 0.74, 0.9], sideK: 0.82, term: 0.12 }),
  office: P(105, 38, [1.5, 1.28, 0.98], [0.3, 0.3, 0.42], [0.05, 0.06, 0.12], [1.0, 0.92, 0.82], {}),
  clear: P(80, 34, [1.3, 1.3, 1.2], [0.36, 0.42, 0.6], [0.06, 0.09, 0.16], [1.0, 0.96, 0.88], { actorShadow: true, fog: "#d6e6f4", fogNear: 60, fogFar: 420, sunCol: "#fff4dc", sunI: 4.2, sky: "#d8ecff", ground: "#98a8b8", bias: -0.0006, normalBias: 0.03, blob: [0.7, 0.74, 0.9] }),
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
  lab: { sky: { c: ["#b8c8b0", "#a8bca8", "#90a890", "#809880", "#708870"], e: [0, 3, 8, 16, 40] }, cloud: { lit: "#fbf8f1", mid: "#e1e5f3", shade: "#c3cbe9" }, bounce: [0, 0.01, 0], sat: 1.0 },
  clean: { sky: { c: ["#d8e8f6", "#c0d8f0", "#a0c4ea", "#80b0e4", "#6aa0dc"], e: [0, 3, 8, 16, 40] }, cloud: { lit: "#fbf8f1", mid: "#e1e5f3", shade: "#c3cbe9" }, bounce: [0.02, 0.02, 0.03], sat: 1.04 },
  cool: { sky: { c: ["#d4e6f6", "#bcd8f2", "#8ab8ea", "#5f9be0", "#3f82d4"], e: [0, 5, 14, 26, 50] }, cloud: { lit: "#fbf8f1", mid: "#d8e2f3", shade: "#b0c0e4" }, bounce: [0.0, 0.02, 0.04], sat: 1.06 },
  street: { sky: { c: ["#f7cf9c", "#efb88c", "#a4a6c8", "#5f93d6", "#3a78cc"], e: [0, 5, 14, 26, 50] }, cloud: { lit: "#ffe0bc", mid: "#f2b8a0", shade: "#a9a2cc" }, bounce: [0.04, 0.02, 0.0], sat: 1.1 },
  office: { sky: { c: ["#b8d0ec", "#9cbfea", "#6a9fe0", "#4f8cdb", "#3373cc"], e: [0, 3, 8, 16, 40] }, cloud: { lit: "#fbf8f1", mid: "#e1e5f3", shade: "#c3cbe9" }, bounce: [0.02, 0.01, 0.0], sat: 1.06 },
  clear: { sky: { c: ["#e4f1fb", "#c9e2f7", "#8fc0ee", "#5fa2e6", "#3f86dc"], e: [0, 5, 14, 26, 50] }, cloud: { lit: "#fbf8f1", mid: "#e1e5f3", shade: "#c3cbe9" }, bounce: [0.02, 0.02, 0.02], sat: 1.08 },
};
