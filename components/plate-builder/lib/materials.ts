import * as THREE from 'three';
import { StyleLayer, STYLE_RECIPES } from './plateStyles';
import { PlateStyle } from './types';

const materialCache = new Map<string, THREE.Material | THREE.Material[]>();

export function getPlateMaterial(style: PlateStyle): THREE.Material | THREE.Material[] {
  const hit = materialCache.get(style);
  if (hit) return hit;

  if (style === 'Ghost') {
    // [outer wall, inner step, recessed floor, inner shadow band, outer shadow band]. Self-lit gloss
    // like the other styles. The step is a clear grey inward border; the floor darkens in two bands
    // next to it, the inward shadow, so all three tiers read apart from the front.
    const gloss = (hex: string, rough: number) =>
      new THREE.MeshPhysicalMaterial({
        color: hex,
        emissive: hex,
        reflectivity: 0.5,
        roughness: rough,
        clearcoat: 1,
        clearcoatRoughness: rough,
      });
    const wallMat = gloss('#1e1e1e', 0.25);
    const stepMat = gloss('#333338', 0.35);
    const floorMat = gloss('#202022', 0.3);
    const shadowInnerMat = gloss('#0e0e0f', 0.3);
    const shadowOuterMat = gloss('#000000', 0.3);
    const ghostMats = [wallMat, stepMat, floorMat, shadowInnerMat, shadowOuterMat];
    materialCache.set(style, ghostMats);
    return ghostMats;
  }

  const recipe = STYLE_RECIPES[style] || STYLE_RECIPES['2D'];

  let mat: THREE.Material;
  if (recipe.materialType === 'basic') {
    mat = new THREE.MeshBasicMaterial({
      color: recipe.color || '#000000',
      side: THREE.DoubleSide,
    });
  } else if (recipe.materialType === 'standard') {
    mat = new THREE.MeshStandardMaterial({
      color: recipe.color,
      roughness: recipe.roughness ?? 0.5,
      metalness: recipe.metalness ?? 0,
      side: THREE.FrontSide,
    });
  } else {
    mat = new THREE.MeshPhysicalMaterial({
      color: recipe.color,
      roughness: recipe.roughness ?? 0.1,
      metalness: recipe.metalness ?? 0,
      clearcoat: recipe.clearcoat ?? 1.0,
      clearcoatRoughness: recipe.clearcoatRoughness ?? 0.05,
      emissive: recipe.emissive ? new THREE.Color(recipe.emissive) : new THREE.Color(0x000000),
      side: THREE.FrontSide,
    });
  }

  materialCache.set(style, mat);
  return mat;
}

// Reference builder material: self-lit colour (emissive = colour) with a clearcoat, so the
// dark lettering keeps its colour from the front and picks up crisp highlights from the spots.
const layerMaterialCache = new Map<string, THREE.MeshPhysicalMaterial>();

// Bevel letters: same gloss as the other raised layers, but shaded by the geometry's own normal map.
const bevelMaterials = new WeakMap<THREE.BufferGeometry, THREE.MeshPhysicalMaterial>();

function bevelMaterial(layer: StyleLayer, geometry: THREE.BufferGeometry): THREE.MeshPhysicalMaterial | null {
  const map = geometry.userData?.bevelMap;
  if (!map) return null;
  const hit = bevelMaterials.get(geometry);
  if (hit) return hit;
  const tex = new THREE.DataTexture(map.data, map.width, map.height, THREE.RGBAFormat, THREE.HalfFloatType);
  tex.colorSpace = THREE.NoColorSpace;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = true;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  const mat = new THREE.MeshPhysicalMaterial({
    color: layer.color,
    emissive: layer.color,
    // No clearcoat: three.js shades the clearcoat from the mesh's own vertex normals and ignores the
    // normal map, which brought the parallel lines back. A single very smooth, reflective layer takes
    // its shading from the map instead.
    reflectivity: 1,
    roughness: 0.05,
    clearcoat: 0,
    envMapIntensity: 1.6, // stands in for the clearcoat's extra shine
    normalMap: tex,
    normalMapType: THREE.ObjectSpaceNormalMap,
  });
  bevelMaterials.set(geometry, mat);
  geometry.addEventListener('dispose', () => {
    tex.dispose();
    mat.dispose();
    bevelMaterials.delete(geometry);
  });
  return mat;
}

export function getLayerMaterial(layer: StyleLayer, geometry?: THREE.BufferGeometry): THREE.MeshPhysicalMaterial {
  if (geometry && layer.type === 'chamfer') {
    const m = bevelMaterial(layer, geometry);
    if (m) return m;
  }
  const key = `${layer.type}:${layer.color}`;
  const hit = layerMaterialCache.get(key);
  if (hit) return hit;
  // Piano-black gloss for everything raised except the flat printed film (matches the product photos).
  const glossy = layer.type !== 'printed';
  const mat = new THREE.MeshPhysicalMaterial({
    color: layer.color,
    emissive: layer.color,
    reflectivity: glossy ? 0.8 : 0.5,
    roughness: glossy ? 0.1 : 0.25,
    clearcoat: 1,
    clearcoatRoughness: glossy ? 0.06 : 0.25,
  });
  layerMaterialCache.set(key, mat);
  return mat;
}
