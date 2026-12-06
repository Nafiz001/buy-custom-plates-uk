'use client';
import { useThree } from '@react-three/fiber';
import { useEffect, useMemo, useState } from 'react';
import * as THREE from 'three';
import { useInvalidateOn } from '../hooks/useInvalidateOn';
import { SCENE_FACE_COLOR } from '../lib/plateDimensions';
import { renderFaceCanvas } from '../lib/renderFaceCanvas';
import { BadgeType, Legality, Side, SizeValue } from '../lib/types';
import { getPlateBody } from './PlateBody';

export function PlateFace({
  size,
  side,
  badge,
  border,
  border4D = false,
  isHex,
  legality,
  thicknessMm = 3,
}: {
  size: SizeValue;
  side: Side;
  badge: BadgeType;
  border: boolean;
  border4D?: boolean;
  isHex: boolean;
  legality: Legality;
  thicknessMm?: number;
}) {
  const { gl } = useThree();
  const [texture, setTexture] = useState<THREE.CanvasTexture | null>(null);

  const { face, frontZ } = useMemo(
    () => getPlateBody(size, isHex, thicknessMm),
    [size, isHex, thicknessMm]
  );

  useEffect(() => {
    let active = true;

    renderFaceCanvas(
      { size, side, badge, border, border4D, isHex, legality },
      { pxPerMm: 4, includeText: false, sceneColors: true }
    ).then((canvas) => {
      if (!active) return;
      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
      tex.needsUpdate = true;

      setTexture((prev) => {
        if (prev) prev.dispose();
        return tex;
      });
    });

    return () => {
      active = false;
    };
  }, [size, side, badge, border, border4D, isHex, legality, gl]);

  useInvalidateOn(texture);

  // Reference plate material: self-lit with a clearcoat. The emissive colour is white, so the face
  // texture shows exactly as painted (a coloured emissive would tint the badge, e.g. turn the green
  // EV strip dull on the yellow rear plate).
  const material = useMemo(() => {
    const fallback = SCENE_FACE_COLOR[side];
    return new THREE.MeshPhysicalMaterial({
      color: texture ? '#ffffff' : fallback,
      map: texture ?? undefined,
      emissive: texture ? '#ffffff' : fallback,
      emissiveMap: texture ?? undefined,
      reflectivity: 0.5,
      roughness: 0.25,
      clearcoat: 1,
      clearcoatRoughness: 0.25,
    });
  }, [texture, side]);

  return (
    <mesh
      geometry={face}
      material={material}
      position={[0, 0, frontZ + 0.0003]}
      dispose={null}
    />
  );
}
