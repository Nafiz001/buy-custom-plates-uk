'use client';
import { useMemo } from 'react';
import * as THREE from 'three';
import {
  CORNER_RADIUS_MM,
  PLATE_MM,
  U,
  hexPointFromTop,
  makeHexShape,
  makeRoundedRect,
} from '../lib/plateDimensions';
import { Side, SizeValue } from '../lib/types';

// Plate edge/body colours from the reference builder (the face texture covers the front).
const EDGE_COLOR: Record<Side, string> = { front: '#888888', rear: '#c09d2e' };

const bodyCache = new Map<
  string,
  { geom: THREE.ExtrudeGeometry; face: THREE.ShapeGeometry; frontZ: number }
>();

export function getPlateBody(size: SizeValue, hex: boolean, thicknessMm: number) {
  const key = `${size}|${hex}|${thicknessMm}`;
  const hit = bodyCache.get(key);
  if (hit) return hit;

  const { w, h } = PLATE_MM[size];
  const W = w * U;
  const H = h * U;
  const depth = thicknessMm * U;
  const shape = hex
    ? makeHexShape(W, H, hexPointFromTop(size))
    : makeRoundedRect(W, H, CORNER_RADIUS_MM * U);

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSize: 0.0015,
    bevelThickness: 0.0015,
    bevelSegments: 2,
    curveSegments: 12,
  });
  geom.translate(0, 0, -depth / 2); // centre on z
  geom.computeBoundingBox();
  const frontZ = geom.boundingBox?.max.z ?? depth / 2;

  const face = new THREE.ShapeGeometry(shape, 12);
  const p = face.attributes.position;
  const uv = face.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    uv.setXY(i, p.getX(i) / W + 0.5, p.getY(i) / H + 0.5);
  }

  const v = { geom, face, frontZ };
  bodyCache.set(key, v);
  return v;
}

export function PlateBody({
  size,
  side,
  isHex,
  thicknessMm = 3,
}: {
  size: SizeValue;
  side: Side;
  isHex: boolean;
  thicknessMm?: number;
}) {
  const { geom } = useMemo(
    () => getPlateBody(size, isHex, thicknessMm),
    [size, isHex, thicknessMm]
  );

  const material = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: EDGE_COLOR[side],
        emissive: EDGE_COLOR[side],
        reflectivity: 0.8,
        roughness: 0.25,
        clearcoat: 1,
        clearcoatRoughness: 0.3,
      }),
    [side]
  );

  return <mesh geometry={geom} material={material} dispose={null} />;
}
