'use client';
import { useThree } from '@react-three/fiber';
import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { buildGelDome } from '../lib/gelDome';
import { GEL_ENV_INTENSITY, getGelEnvironment } from '../lib/gelEnvironment';
import { CORNER_RADIUS_MM, GEL_PANEL_CORNERS_MM, PLATE_MM, U, isCornerBadge, nonEvBadgeRect } from '../lib/plateDimensions';
import { SizeValue } from '../lib/types';
import { getPlateBody } from './PlateBody';

// Same dome profile as the gel lettering (2.1mm high, 4.4mm rounded edge) so the badge catches the
// light the same way.
const GEL_HEIGHT_MM = 2.1;
const GEL_SPREAD_MM = 4.4;
const GEL_WALL_MM = 1.1;

// "UK (Gel)" badge: a clear glossy resin dome sitting over the printed badge, like the product
// photo. Same dome builder and private reflection as the gel letters.
export function PlateBadgeGel({
  size,
  border = false,
  thicknessMm = 3,
}: {
  size: SizeValue;
  border?: boolean;
  thicknessMm?: number;
}) {
  const gl = useThree((s) => s.gl);
  const invalidate = useThree((s) => s.invalidate);
  const { frontZ } = useMemo(() => getPlateBody(size, false, thicknessMm), [size, thicknessMm]);
  const { w, h } = PLATE_MM[size];

  // Badge rectangle on the plate (mm, plate-centred), as drawn in renderFaceCanvas.
  const r = nonEvBadgeRect(h, false, isCornerBadge(size, 'uk-3d'), true, border);
  const bw = r.w;
  const bh = r.h;
  const cx = -w / 2 + r.left + bw / 2;
  const cy = (r.bottom - r.top) / 2;
  const corner = isCornerBadge(size, 'uk-3d');

  const geometry = useMemo(() => {
    // Rounder on the left corners than the right, matching the painted panel (strip: plate corner on the left, square right).
    const W = bw * U;
    const H = bh * U;
    const rl = Math.min(GEL_PANEL_CORNERS_MM[0] * U, W / 2, H / 2);
    const rr = Math.min(GEL_PANEL_CORNERS_MM[1] * U, W / 2, H / 2);
    const shape = new THREE.Shape();
    shape.moveTo(-W / 2 + rl, -H / 2);
    shape.lineTo(W / 2 - rr, -H / 2);
    if (rr > 0) shape.quadraticCurveTo(W / 2, -H / 2, W / 2, -H / 2 + rr);
    else shape.lineTo(W / 2, -H / 2);
    shape.lineTo(W / 2, H / 2 - rr);
    if (rr > 0) shape.quadraticCurveTo(W / 2, H / 2, W / 2 - rr, H / 2);
    else shape.lineTo(W / 2, H / 2);
    shape.lineTo(-W / 2 + rl, H / 2);
    shape.quadraticCurveTo(-W / 2, H / 2, -W / 2, H / 2 - rl);
    shape.lineTo(-W / 2, -H / 2 + rl);
    shape.quadraticCurveTo(-W / 2, -H / 2, -W / 2 + rl, -H / 2);
    return buildGelDome([shape], GEL_HEIGHT_MM, 10, GEL_WALL_MM, GEL_SPREAD_MM);
  }, [bw, bh, border, corner]);

  const material = useMemo(() => {
    // Gloss-only overlay: black base colour added on top of the painted badge, so the dome contributes
    // nothing but its reflections and the dedicated light's highlight (a see-through white layer
    // washed the badge out and dimmed every highlight).
    const m = new THREE.MeshPhysicalMaterial({
      color: '#000000',
      transparent: true,
      blending: THREE.AdditiveBlending,
      opacity: 1,
      roughness: 0.04,
      clearcoat: 1,
      clearcoatRoughness: 0.02,
      reflectivity: 1,
      depthWrite: false,
    });
    m.envMap = getGelEnvironment(gl);
    m.envMapIntensity = GEL_ENV_INTENSITY * 3.5; // much glossier than the flat letters' dome
    return m;
  }, [gl]);

  useEffect(() => {
    invalidate();
  }, [geometry, material, invalidate]);

  useEffect(() => {
    return () => {
      geometry?.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  if (!geometry) return null;
  return (
    <>
      <mesh
        geometry={geometry}
        material={material}
        position={[cx * U, cy * U, frontZ + 0.0004]}
        renderOrder={3}
        raycast={() => null}
        dispose={null}
      />
    </>
  );
}
