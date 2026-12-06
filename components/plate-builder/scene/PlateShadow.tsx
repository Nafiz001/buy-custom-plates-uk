'use client';
import { useMemo } from 'react';
import { SHADOW_LIGHT } from '../lib/lighting';
import { SizeValue } from '../lib/types';
import { getPlateBody } from './PlateBody';

// See-through layer just above the plate face that only shows shadows from the letters.
export function PlateShadow({
  size,
  isHex,
  thicknessMm = 3,
}: {
  size: SizeValue;
  isHex: boolean;
  thicknessMm?: number;
}) {
  const { face, frontZ } = useMemo(
    () => getPlateBody(size, isHex, thicknessMm),
    [size, isHex, thicknessMm]
  );

  return (
    <mesh
      geometry={face}
      position={[0, 0, frontZ + 0.0006]}
      renderOrder={1}
      receiveShadow
      raycast={() => null}
      dispose={null}
    >
      <shadowMaterial transparent opacity={SHADOW_LIGHT.opacity} depthWrite={false} />
    </mesh>
  );
}
