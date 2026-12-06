'use client';
import { useThree } from '@react-three/fiber';
import { useEffect, useMemo, useState } from 'react';
import * as THREE from 'three';
import { Font } from 'three-stdlib';
import { useInvalidateOn } from '../hooks/useInvalidateOn';
import { BuildArgs, getLayerGeometries, getRegGeometry, measureInk } from '../lib/buildRegGeometry';
import { GEL_ENV_INTENSITY, getGelEnvironment } from '../lib/gelEnvironment';
import { loadPlateFont } from '../lib/loadPlateFont';
import { getLayerMaterial, getPlateMaterial } from '../lib/materials';
import { isTwoLineSize } from '../lib/sizeLabels';
import { CAP_MM, PLATE_MM, U, getTextBox, isCornerBadge } from '../lib/plateDimensions';
import { LAYER_BASE_MM, STYLE_RECIPES } from '../lib/plateStyles';
import { BadgeType, PlateStyle, SizeValue } from '../lib/types';
import { getPlateBody } from './PlateBody';

export function PlateText({
  regNumber,
  style,
  size,
  badge,
  border,
  isHex,
  thicknessMm = 3,
}: {
  regNumber: string;
  style: PlateStyle;
  size: SizeValue;
  badge: BadgeType;
  border: boolean;
  isHex: boolean;
  thicknessMm?: number;
}) {
  const [font, setFont] = useState<Font | null>(null);

  useEffect(() => {
    loadPlateFont()
      .then(setFont)
      .catch((err) => console.error('Failed to load font in PlateText:', err));
  }, []);

  useInvalidateOn(font, regNumber, style, size, badge, border, isHex);

  const { frontZ } = useMemo(
    () => getPlateBody(size, isHex, thicknessMm),
    [size, isHex, thicknessMm]
  );

  const { w, h } = PLATE_MM[size];

  // Japanese import / motorcycle plates are two-line: split at the first space.
  const lines = useMemo(() => {
    const i = regNumber.indexOf(' ');
    return isTwoLineSize(size) && i > 0 && i < regNumber.length - 1
      ? [regNumber.slice(0, i), regNumber.slice(i + 1)]
      : [regNumber];
  }, [regNumber, size]);

  const corner = isCornerBadge(size, badge);
  const textBox = useMemo(
    () => getTextBox(w, h, badge, border, isHex, lines.length, corner, isTwoLineSize(size) ? 2 : lines.length),
    [w, h, badge, border, isHex, lines.length, corner, size]
  );

  const recipe = STYLE_RECIPES[style] || STYLE_RECIPES['2D'];
  // Gel layers get their own softbox reflection (not shared with the rest of the scene).
  const gl = useThree((st) => st.gl);
  const hasGel = !!recipe.layers?.some((l) => l.type === 'gel');
  useMemo(() => {
    if (!hasGel) return;
    const env = getGelEnvironment(gl);
    for (const l of recipe.layers ?? []) {
      if (l.type !== 'gel') continue;
      const m = getLayerMaterial(l);
      if (m.envMap !== env) {
        m.envMap = env;
        m.envMapIntensity = GEL_ENV_INTENSITY;
        m.needsUpdate = true;
      }
    }
  }, [gl, hasGel, recipe]);

  // One set of build arguments per line: a corner badge gives the last line less width.
  const buildArgs = useMemo<BuildArgs[]>(() => {
    // One line uses the cap height of the text box; a two-line plate fits each line to its row.
    const capH0 = Math.min(CAP_MM, textBox.maxH) * U;
    // Every line of a plate shares one size: the largest at which the tightest line still fits its
    // width (a badge strip or a corner badge narrows some lines), so no line is scaled alone.
    let capH = capH0;
    if (font && lines.length > 1) {
      lines.forEach((l, i) => {
        const ink = measureInk(l, font, capH0 / 0.79, recipe.trackMm);
        if (ink.w > 0 && ink.h > 0) {
          const s = Math.min(1, (textBox.lineMaxW[i] * U) / ink.w, (textBox.maxH * U) / ink.h);
          capH = Math.min(capH, capH0 * s);
        }
      });
    }
    // Two-line sizes (motorcycle rear, Japanese import), one line: every short reg shares one size, the largest at which a four-letter reg
    // still fits the width (a badge strip or border narrows it), so 3 and 4 letters never differ.
    if (font && isTwoLineSize(size) && lines.length === 1) {
      const ink = measureInk('ABCD', font, capH0 / 0.79, recipe.trackMm);
      if (ink.w > 0) capH = Math.min(capH, capH0 * Math.min(1, (textBox.lineMaxW[0] * U) / ink.w));
    }
    return lines.map((_, i) => ({
      style,
      size,
      sizeEm: capH / 0.79, // Charles Wright 790 font units = 79mm
      depth: recipe.depth,
      bevel: recipe.bevel,
      trackMm: recipe.trackMm,
      maxW: textBox.lineMaxW[i] * U,
      maxH: textBox.maxH * U,
      capH,
    }));
  }, [style, size, recipe, textBox, lines, font]);

  const layerGeometries = useMemo(() => {
    if (!font || !regNumber || !recipe.layers) return null;
    return lines.map((l, i) => getLayerGeometries(l, font, buildArgs[i], recipe.layers!));
  }, [font, regNumber, recipe, buildArgs, lines]);

  const geometries = useMemo(() => {
    if (!font || !regNumber || recipe.layers) return null;
    return lines.map((l, i) => getRegGeometry(l, font, buildArgs[i]));
  }, [font, regNumber, recipe, buildArgs, lines]);

  const material = useMemo(() => getPlateMaterial(style), [style]);

  // A single line beside a corner badge sits in the top row, as line 1 of a two-line reg would.
  // Vertical centre of line i (mm, plate-centred; line 0 is on top).
  // Lines are spaced from the size they are actually drawn at (every line shares one size, which can be
  // well below the text box's height when a badge strip narrows the plate). The original space between
  // lines was the box height plus the 8mm gap, less the drawn size; it is cut by 20% on every two-line
  // plate, and by 50% on the motorcycle rear with an EV / UK EV badge strip.
  const lineCapMm = buildArgs[0] ? buildArgs[0].capH / U : textBox.maxH;
  const evStripMoto = size === 'motorcycle_rear' && (badge === 'ev' || badge === 'uk-ev');
  const lineSpace = Math.max(0, textBox.maxH + textBox.lineGap - lineCapMm) * (evStripMoto ? 0.5 : 0.8);
  const lineY = (i: number) =>
    (textBox.cy + (((corner ? 2 : lines.length) - 1) / 2 - i) * (lineCapMm + lineSpace)) * U;

  if (recipe.layers && layerGeometries) {
    return (
      <>
        {layerGeometries.map((lineGeoms, li) => {
          // Layers stack upward from the plate face; each sits on top of the one below.
          let stackMm = LAYER_BASE_MM;
          return (
            <group
              key={`line-${li}`}
              position={[textBox.lineCx[li] * U, lineY(li), frontZ + 0.0003]}
            >
              {recipe.layers!.map((layer, i) => {
                const zMm = stackMm; // geometry sits on z = 0, so place it on top of the layer below
                stackMm += layer.depthMm;
                return (
                  <mesh
                    key={`${style}-${i}`}
                    geometry={lineGeoms[i]}
                    material={getLayerMaterial(layer, lineGeoms[i])}
                    position={[0, 0, zMm * U]}
                    dispose={null}
                    castShadow
                  />
                );
              })}
            </group>
          );
        })}
      </>
    );
  }

  if (!geometries || !font) return null;

  const zPos =
    style === '2D'
      ? frontZ + 0.0005
      : style === 'Ghost'
      ? frontZ + 0.0003
      : frontZ + 0.0003 + recipe.bevel.thickness;

  return (
    <>
      {geometries.map((geometry, li) => (
        <mesh
          key={`line-${li}`}
          geometry={geometry}
          material={material}
          position={[textBox.lineCx[li] * U, lineY(li), zPos]}
          dispose={null}
          castShadow
        />
      ))}
    </>
  );
}
