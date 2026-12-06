export type ToneMapping = 'ACES' | 'AgX' | 'Neutral' | 'None';

// Rig copied from the reference builder (scene units there are mm, ours are 100mm, so light
// positions are /100 and intensities are rescaled for the distance falloff: I' = I * 0.01^decay).
export interface ReferenceLighting {
  toneMapping: ToneMapping;
  exposure: number;
  ambient: number;
  spotIntensity: number;
  pointIntensity: number;
  penumbra: number;
  envIntensity: number; // faint studio reflections for the glossy flat tops (0 = reference-exact)
}

export const DEFAULT_REFERENCE_LIGHTING: ReferenceLighting = {
  toneMapping: 'None',
  exposure: 1,
  ambient: 0.1,
  spotIntensity: 0.4,
  pointIntensity: 0.63,
  penumbra: 0.3,
  envIntensity: 0.35,
};

export const REFERENCE_SPOT_POSITIONS: [number, number, number][] = [
  [-1.2, -0.5, 1.3],
  [1.2, 0.5, 1.3],
  [8, 0.2, 0.3],
  [-8, -0.2, 0.3],
  [-0.5, 2, 0.3],
  [0.5, -2, 0.3],
];
export const REFERENCE_POINT_POSITION: [number, number, number] = [0, 0, -1];

// Glyph shadows (on top of the reference look): one soft shadow-casting light from front-left and
// above, so raised letters throw a shadow down and to the right that reads from straight on.
// The light itself adds no brightness; the shadow is drawn on a see-through layer over the plate
// face (see PlateShadow), because the reference plate is already fully lit and would hide it.
export const SHADOW_LIGHT = {
  position: [-4.2, 5.2, 8.7] as [number, number, number], // 10 units away, 30deg left, 38deg up
  opacity: 0.4,
  radius: 3,
  bias: -0.00005,
  normalBias: 0.0003,
  mapSize: { high: 4096, medium: 2048, low: 1024 },
};
