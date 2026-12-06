'use client';
import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { buildRingShapes } from '../lib/gelDome';
import { getLayerMaterial } from '../lib/materials';
import {
  BORDER,
  LEGAL_GAP,
  isCornerBadge,
  borderInsets,
  legalBsRightMm,
  legalCentreMm,
  PLATE_MM,
  U,
  borderBox,
  hexPointFromTop,
  makeHexShape,
  makeRoundedRect,
} from '../lib/plateDimensions';
import { BadgeType, Legality, SizeValue } from '../lib/types';
import { getPlateBody } from './PlateBody';

// Raised 4D border: a 3mm-high glossy black ring along the border path, like the 4D letters.
export function PlateBorder4D({
  size,
  isHex,
  badge,
  legality,
  thicknessMm = 3,
}: {
  size: SizeValue;
  isHex: boolean;
  badge: BadgeType;
  legality: Legality;
  thicknessMm?: number;
}) {
  const { frontZ } = useMemo(
    () => getPlateBody(size, isHex, thicknessMm),
    [size, isHex, thicknessMm]
  );
  const { w, h } = PLATE_MM[size];
  const box = borderBox(badge, isCornerBadge(size, badge), size);
  // centre of the border box, plate-centred (the box is not symmetric when a badge strip is present)
  const centreX = (box.left - box.right) / 2;

  const geometry = useMemo(() => {
    const W = (w - box.left - box.right) * U;
    const H = (h - box.top - box.bottom) * U;
    const outer = isHex
      ? makeHexShape(W, H, hexPointFromTop(size))
      : makeRoundedRect(W, H, BORDER.radiusMm * U);

    // the legal marks sit on the bottom line, so the ring opens up around them (plate-centred mm, shifted
    // into the ring's own frame by centreX)
    const cuts: { x0: number; y0: number; x1: number; y1: number }[] = [];
    if (legality === 'legal') {
      const y0 = (-h / 2 - 1) * U;
      const y1 = (-h / 2 + borderInsets(size).y + BORDER.raisedRingMm + 2) * U;
      const sup = LEGAL_GAP.supplierMm / 2;
      const supL = sup + LEGAL_GAP.padMm;
      const supR = supL;
      const supC = legalCentreMm(w, h, size, badge, true, isHex, isCornerBadge(size, badge));
      cuts.push({ x0: (supC - supL - centreX) * U, x1: (supC + supR - centreX) * U, y0, y1 });
      const bsTextRight = w / 2 - legalBsRightMm(w, h, size, true, isHex);
      const bsRight = bsTextRight + LEGAL_GAP.padMm; // same clearance on both sides of each mark
      const bsLeft = bsTextRight - LEGAL_GAP.bsMm - LEGAL_GAP.padMm;
      // a sliver of ring between the two marks looks like a stray blob: open it up as one gap
      if (bsLeft - (supC + supR) < 0.5) cuts[0].x1 = (bsRight - centreX) * U;
      else cuts.push({ x0: (bsLeft - centreX) * U, x1: (bsRight - centreX) * U, y0, y1 });
    }
    const shapes = buildRingShapes(outer, BORDER.raisedRingMm, cuts);
    if (!shapes.length) return null;
    return new THREE.ExtrudeGeometry(shapes, {
      depth: BORDER.raisedHeightMm * U,
      bevelEnabled: false,
      curveSegments: 12,
    });
  }, [w, h, isHex, size, legality, badge, box.left, box.right, box.top, box.bottom, centreX]);

  useEffect(() => () => geometry?.dispose(), [geometry]);

  const material = useMemo(
    () => getLayerMaterial({ type: 'acrylic', depthMm: BORDER.raisedHeightMm, color: '#222' }),
    []
  );

  if (!geometry) return null;
  return (
    <mesh
      geometry={geometry}
      material={material}
      position={[centreX * U, 0, frontZ + 0.0003]}
      dispose={null}
      castShadow
    />
  );
}
