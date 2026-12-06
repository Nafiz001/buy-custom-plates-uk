import { PlateStyle } from './types';

// Layered styles copied from the reference builder (aplates): each layer is its own extruded mesh,
// stacked from the plate face upwards. Depths are in mm.
export type LayerType = 'printed' | 'acrylic' | 'gel' | 'chamfer';
export interface StyleLayer {
  type: LayerType;
  depthMm: number;
  color: string;
  insetMm?: number; // chamfer only: how far the top face is pulled in from the outline
  wallMm?: number; // gel only: straight-sided foot under the dome
  spreadMm?: number; // gel only: how far the dome reaches inwards from the outline
}

export const LAYER_BASE_MM = 0.1; // gap between plate face and the first layer

export interface StyleRecipe {
  layers?: StyleLayer[];
  depth: number; // scene units
  thicknessMm: number;
  bevel: {
    on: boolean;
    size: number;
    thickness: number;
    segments: number;
  };
  trackMm: number;
  materialType: 'basic' | 'standard' | 'physical';
  color: string;
  roughness?: number;
  metalness?: number;
  clearcoat?: number;
  clearcoatRoughness?: number;
  emissive?: string;
  opacity?: number;
}

export const STYLE_BUTTONS: { label: string; value: PlateStyle }[] = [
  { label: 'Standard', value: '2D' },
  { label: '3D Gel', value: '3D' },
  { label: '4D 3mm', value: '4D' },
  { label: '5D (4D+Gel)', value: '4D + Gel (5D)' },
  { label: 'Bevel/Retro', value: 'Bevel/Retro' },
  { label: 'Ghost', value: 'Ghost' },
];

export const STYLE_THUMBNAILS: Record<PlateStyle, string> = {
  '2D': '/numberplate/standardplate.webp',
  '3D': '/numberplate/3dgelplate.webp',
  '4D': '/numberplate/4dplate.webp',
  '4D Gel': '/numberplate/4dGelPlate.webp',
  '4D + Gel (5D)': '/numberplate/4dGelPlate.webp',
  'Bevel/Retro': '/numberplate/bevel-plate.webp',
  Ghost: '/numberplate/ghostplate.webp',
};

export const STYLE_RECIPES: Record<PlateStyle, StyleRecipe> = {
  '2D': {
    layers: [{ type: 'printed', depthMm: 0.1, color: '#222' }],
    depth: 0.001,
    thicknessMm: 3,
    bevel: { on: false, size: 0, thickness: 0, segments: 1 },
    trackMm: 0,
    materialType: 'basic',
    color: '#000000',
  },
  '3D': {
    layers: [{ type: 'gel', depthMm: 2.1, wallMm: 1.1, spreadMm: 4.4, color: '#222' }],
    depth: 0.012, // 1.2mm
    thicknessMm: 3,
    bevel: { on: true, size: 0.0035, thickness: 0.0035, segments: 4 },
    trackMm: 0,
    materialType: 'physical',
    color: '#080808',
    roughness: 0.1,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
  },
  '4D': {
    layers: [{ type: 'acrylic', depthMm: 3, color: '#222' }],
    depth: 0.03, // 3mm
    thicknessMm: 3,
    bevel: { on: true, size: 0.0005, thickness: 0.0005, segments: 1 },
    trackMm: 0,
    materialType: 'physical',
    color: '#050505',
    roughness: 0.2,
    clearcoat: 0.8,
    emissive: '#080808',
  },
  '4D Gel': {
    layers: [
      { type: 'acrylic', depthMm: 3, color: '#222' },
      { type: 'gel', depthMm: 2.1, wallMm: 1.1, spreadMm: 4.4, color: '#222' },
    ],
    depth: 0.03, // 3mm
    thicknessMm: 3,
    bevel: { on: true, size: 0.002, thickness: 0.002, segments: 2 },
    trackMm: 0,
    materialType: 'physical',
    color: '#050505',
    roughness: 0.05,
    clearcoat: 1.0,
  },
  '4D + Gel (5D)': {
    layers: [
      { type: 'acrylic', depthMm: 3, color: '#222' },
      { type: 'gel', depthMm: 2.1, wallMm: 1.1, spreadMm: 4.4, color: '#222' },
    ],
    depth: 0.04, // 4mm
    thicknessMm: 3,
    bevel: { on: true, size: 0.003, thickness: 0.003, segments: 3 },
    trackMm: 0,
    materialType: 'physical',
    color: '#050505',
    roughness: 0.05,
    clearcoat: 1.0,
  },
  'Bevel/Retro': {
    layers: [{ type: 'chamfer', depthMm: 5.5, insetMm: 6.0, color: '#111' }],
    depth: 0.04, // 4mm
    thicknessMm: 5,
    bevel: { on: true, size: 0.006, thickness: 0.009, segments: 5 },
    trackMm: 0,
    materialType: 'standard',
    color: '#111111',
    roughness: 0.5,
  },
  Ghost: {
    depth: 0.032, // 3.2mm
    thicknessMm: 3,
    bevel: { on: true, size: 0.0006, thickness: 0.0006, segments: 2 },
    trackMm: 0,
    materialType: 'physical',
    color: '#080808',
    roughness: 0.04,
    metalness: 0.0,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
  },
};
