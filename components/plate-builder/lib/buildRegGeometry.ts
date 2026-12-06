import * as THREE from 'three';
import { Font, TextGeometry, mergeBufferGeometries } from 'three-stdlib';
// @ts-ignore
import ClipperLib from 'clipper-lib';
import { CAP_MM, U } from './plateDimensions';
import { buildBevelNormalMap, GlyphShapes } from './bevelNormalMap';
import { buildGelDome, buildPyramid } from './gelDome';
import { StyleLayer } from './plateStyles';
import { PlateStyle, SizeValue } from './types';

export type BuildArgs = {
  style: PlateStyle;
  size: SizeValue;
  sizeEm: number; // = CAP_MM*U / capRatio
  depth: number;
  bevel: { on: boolean; size: number; thickness: number; segments: number };
  trackMm: number;
  maxW: number;
  maxH: number; // scene units (maxW/maxH from getTextBox)
  capH: number; // = CAP_MM*U
};

function shapesToClipperPaths(shapes: THREE.Shape[], scale: number): any {
  const paths = new ClipperLib.Paths();
  for (const shape of shapes) {
    const points = shape.getPoints(48);
    const p = points.map((pt) => ({
      X: Math.round(pt.x * scale),
      Y: Math.round(pt.y * scale),
    }));
    if (!ClipperLib.Clipper.Orientation(p)) p.reverse();
    paths.push(p);

    for (const hole of shape.holes) {
      const hPoints = hole.getPoints(48);
      const hp = hPoints.map((pt) => ({
        X: Math.round(pt.x * scale),
        Y: Math.round(pt.y * scale),
      }));
      if (ClipperLib.Clipper.Orientation(hp)) hp.reverse();
      paths.push(hp);
    }
  }
  return paths;
}

function polyTreeToShapes(polyTree: any, scale: number): THREE.Shape[] {
  const shapes: THREE.Shape[] = [];
  function processNode(node: any) {
    for (let i = 0; i < node.ChildCount(); i++) {
      const child = node.Childs()[i];
      const contour = child.Contour();
      if (contour.length >= 3) {
        const shape = new THREE.Shape();
        shape.moveTo(contour[0].X / scale, contour[0].Y / scale);
        for (let j = 1; j < contour.length; j++) {
          shape.lineTo(contour[j].X / scale, contour[j].Y / scale);
        }
        shape.closePath();

        for (let k = 0; k < child.ChildCount(); k++) {
          const holeNode = child.Childs()[k];
          const holeContour = holeNode.Contour();
          if (holeContour.length >= 3) {
            const holePath = new THREE.Path();
            holePath.moveTo(holeContour[0].X / scale, holeContour[0].Y / scale);
            for (let m = 1; m < holeContour.length; m++) {
              holePath.lineTo(holeContour[m].X / scale, holeContour[m].Y / scale);
            }
            holePath.closePath();
            shape.holes.push(holePath);
            processNode(holeNode);
          }
        }
        shapes.push(shape);
      }
    }
  }
  processNode(polyTree);
  return shapes;
}

// Clipper units: 1mm = 1000 (scene unit 0.01 * scale 100000).
const ARC_TOLERANCE = 20; // 0.02mm: coarse enough that round joins don't create micro-segments
const CLEAN_DISTANCE = 40; // 0.04mm: drops near-duplicate points that make bevels fold over

function thickenShapes(shapes: THREE.Shape[], thickenMm: number): THREE.Shape[] {
  if (thickenMm <= 0) return shapes;
  const scale = 100000;
  const rawPaths = shapesToClipperPaths(shapes, scale);
  const co = new ClipperLib.ClipperOffset(2.0, ARC_TOLERANCE);
  co.AddPaths(rawPaths, ClipperLib.JoinType.jtRound, ClipperLib.EndType.etClosedPolygon);
  const offsetPaths = new ClipperLib.Paths();
  co.Execute(offsetPaths, thickenMm * 0.001 * scale);

  // Clean tiny segments, then rebuild the outer/hole tree for the shape converter.
  const cleaned = ClipperLib.Clipper.CleanPolygons(offsetPaths, CLEAN_DISTANCE);
  const clip = new ClipperLib.Clipper();
  clip.AddPaths(cleaned, ClipperLib.PolyType.ptSubject, true);
  const polyTree = new ClipperLib.PolyTree();
  clip.Execute(
    ClipperLib.ClipType.ctUnion,
    polyTree,
    ClipperLib.PolyFillType.pftNonZero,
    ClipperLib.PolyFillType.pftNonZero
  );
  const thick = polyTreeToShapes(polyTree, scale);
  return thick.length ? thick : shapes;
}

// Ghost plate: a tall outer wall, a lower inner step, and a recessed black floor in the middle.
// Widths/heights in mm.
const GHOST = {
  wallMm: 2.6, // outer wall width (was 1.6): wider so it reads more like a ghost plate
  ledgeMm: 1.6,
  wallHeightMm: 5,
  ledgeHeightMm: 2.6,
  floorHeightMm: 0.2,
  shadowMm: 0.9, // width of each of the two inward shadow bands on the floor, next to the step
  shadowHeightMm: 0.25,
  growMm: 1, // the outer wall grows outwards by this much; with wallMm 2.6 the inner step and floor stay exactly where they were
};

function offsetPaths(paths: any, deltaMm: number): any {
  const co = new ClipperLib.ClipperOffset(2.0, ARC_TOLERANCE);
  co.AddPaths(paths, ClipperLib.JoinType.jtRound, ClipperLib.EndType.etClosedPolygon);
  const out = new ClipperLib.Paths();
  co.Execute(out, deltaMm * 1000); // 1mm = 1000 clipper units
  return ClipperLib.Clipper.CleanPolygons(out, CLEAN_DISTANCE);
}

function diffShapes(subject: any, clip: any): THREE.Shape[] {
  const c = new ClipperLib.Clipper();
  c.AddPaths(subject, ClipperLib.PolyType.ptSubject, true);
  c.AddPaths(clip, ClipperLib.PolyType.ptClip, true);
  const tree = new ClipperLib.PolyTree();
  c.Execute(
    ClipperLib.ClipType.ctDifference,
    tree,
    ClipperLib.PolyFillType.pftNonZero,
    ClipperLib.PolyFillType.pftNonZero
  );
  return polyTreeToShapes(tree, 100000);
}

function buildGhostCharParts(
  ch: string,
  font: Font,
  sizeEm: number
): {
  wall?: THREE.BufferGeometry;
  ledge?: THREE.BufferGeometry;
  floor?: THREE.BufferGeometry;
  shadowOuter?: THREE.BufferGeometry;
  shadowInner?: THREE.BufferGeometry;
} {
  const rawShapes = font.generateShapes(ch, sizeEm);
  if (!rawShapes.length) return {};

  const outer = offsetPaths(shapesToClipperPaths(rawShapes, 100000), GHOST.growMm);
  const wallInner = offsetPaths(outer, -GHOST.wallMm);
  const ledgeInner = offsetPaths(outer, -(GHOST.wallMm + GHOST.ledgeMm));

  const wallShapes = diffShapes(outer, wallInner); // outer ring
  const ledgeShapes = diffShapes(wallInner, ledgeInner); // lower step just inside it

  const extrude = (shapes: THREE.Shape[], heightMm: number) =>
    new THREE.ExtrudeGeometry(shapes, {
      depth: heightMm * U,
      bevelEnabled: true,
      bevelSize: 0.0002,
      bevelThickness: 0.0002,
      bevelSegments: 2,
      curveSegments: 24,
    });

  // Black floor across the whole glyph, so the recess is black rather than open to the plate.
  const floorShapes = diffShapes(outer, new ClipperLib.Paths());

  // Inward shadow: two darkening bands on the floor, running along the inside of the step, the
  // darkest right against it (the wall's shadow falling inwards).
  const shadow1 = offsetPaths(ledgeInner, -GHOST.shadowMm);
  const shadow2 = offsetPaths(ledgeInner, -2 * GHOST.shadowMm);
  const bandOuter = diffShapes(ledgeInner, shadow1);
  const bandInner = diffShapes(shadow1, shadow2);
  const flat = (shapes: THREE.Shape[]) =>
    new THREE.ExtrudeGeometry(shapes, {
      depth: GHOST.shadowHeightMm * U,
      bevelEnabled: false,
      curveSegments: 24,
    });

  return {
    shadowOuter: bandOuter.length ? flat(bandOuter) : undefined,
    shadowInner: bandInner.length ? flat(bandInner) : undefined,
    wall: wallShapes.length ? extrude(wallShapes, GHOST.wallHeightMm) : undefined,
    ledge: ledgeShapes.length ? extrude(ledgeShapes, GHOST.ledgeHeightMm) : undefined,
    floor: floorShapes.length
      ? new THREE.ExtrudeGeometry(floorShapes, {
          depth: GHOST.floorHeightMm * U,
          bevelEnabled: false,
          curveSegments: 24,
        })
      : undefined,
  };
}

/**
 * Width and height (scene units) of a line of text at `sizeEm`, laid out like the builders below
 * (glyph advances plus tracking). Used to find a size that fits every line of a plate.
 */
export function measureInk(
  text: string,
  font: Font,
  sizeEm: number,
  trackMm: number
): { w: number; h: number } {
  const res = (font.data as any).resolution || 1000;
  const k = sizeEm / res;
  const glyphs = (font.data as any).glyphs || {};
  const box = new THREE.Box3();
  let x = 0;
  for (const ch of Array.from(text)) {
    const glyph = glyphs[ch] ?? glyphs['?'];
    if (ch !== ' ' && glyph?.o) {
      const g = new THREE.ShapeGeometry(font.generateShapes(ch, sizeEm));
      g.translate(x, 0, 0);
      g.computeBoundingBox();
      box.union(g.boundingBox!);
      g.dispose();
    }
    x += (glyph?.ha ?? res * 0.5) * k + trackMm * U;
  }
  if (box.isEmpty()) return { w: 0, h: 0 };
  return { w: box.max.x - box.min.x, h: box.max.y - box.min.y };
}

export function buildRegGeometry(
  text: string,
  font: Font,
  o: BuildArgs
): THREE.BufferGeometry {
  const res = (font.data as any).resolution || 1000;
  const k = o.sizeEm / res;
  const glyphs = (font.data as any).glyphs || {};
  let x = 0;

  if (o.style === 'Ghost') {
    const ghostWalls: THREE.BufferGeometry[] = [];
    const ghostLedges: THREE.BufferGeometry[] = [];
    const ghostFloors: THREE.BufferGeometry[] = [];
    const ghostShadowInner: THREE.BufferGeometry[] = [];
    const ghostShadowOuter: THREE.BufferGeometry[] = [];

    for (const ch of Array.from(text)) {
      const glyph = glyphs[ch] ?? glyphs['?'];
      const adv = (glyph?.ha ?? res * 0.5) * k;
      if (ch !== ' ' && glyph?.o) {
        const parts = buildGhostCharParts(ch, font, o.sizeEm);
        if (parts.wall) {
          parts.wall.translate(x, 0, 0);
          ghostWalls.push(parts.wall);
        }
        if (parts.ledge) {
          parts.ledge.translate(x, 0, 0);
          ghostLedges.push(parts.ledge);
        }
        if (parts.floor) {
          parts.floor.translate(x, 0, 0);
          ghostFloors.push(parts.floor);
        }
        if (parts.shadowInner) {
          parts.shadowInner.translate(x, 0, 0);
          ghostShadowInner.push(parts.shadowInner);
        }
        if (parts.shadowOuter) {
          parts.shadowOuter.translate(x, 0, 0);
          ghostShadowOuter.push(parts.shadowOuter);
        }
      }
      x += adv + o.trackMm * U;
    }

    const mergedWalls = ghostWalls.length ? mergeBufferGeometries(ghostWalls, false) : null;
    const mergedLedges = ghostLedges.length ? mergeBufferGeometries(ghostLedges, false) : null;
    const mergedFloors = ghostFloors.length ? mergeBufferGeometries(ghostFloors, false) : null;
    const mergedShadowInner = ghostShadowInner.length ? mergeBufferGeometries(ghostShadowInner, false) : null;
    const mergedShadowOuter = ghostShadowOuter.length ? mergeBufferGeometries(ghostShadowOuter, false) : null;
    ghostShadowInner.forEach((p) => p.dispose());
    ghostShadowOuter.forEach((p) => p.dispose());
    ghostWalls.forEach((p) => p.dispose());
    ghostLedges.forEach((p) => p.dispose());
    ghostFloors.forEach((p) => p.dispose());

    // group 0 = outer wall, 1 = inner step, 2 = recessed floor, 3/4 = inner and outer shadow bands (matches the Ghost materials)
    const groupsToMerge: THREE.BufferGeometry[] = [];
    if (mergedWalls) groupsToMerge.push(mergedWalls);
    if (mergedLedges) groupsToMerge.push(mergedLedges);
    if (mergedFloors) groupsToMerge.push(mergedFloors);
    if (mergedShadowInner) groupsToMerge.push(mergedShadowInner);
    if (mergedShadowOuter) groupsToMerge.push(mergedShadowOuter);

    if (!groupsToMerge.length) return new THREE.BufferGeometry();
    const merged = mergeBufferGeometries(groupsToMerge, true);
    groupsToMerge.forEach((g) => g.dispose());
    if (!merged) return new THREE.BufferGeometry();

    merged.computeBoundingBox();
    const b = merged.boundingBox!;
    const inkWidth = Math.max(0.001, b.max.x - b.min.x);
    const inkHeight = Math.max(0.001, b.max.y - b.min.y);
    merged.translate(-(b.min.x + b.max.x) / 2, -(b.min.y + b.max.y) / 2, 0);
    // Fit the lettering by its glyph outlines, not by the outer wall, which sticks out GHOST.growMm
    // beyond them. Fitting the grown ink shrank the whole line (about 2.5%) and made ghost text
    // visibly narrower than the standard, 3D, 4D and 5D lettering on the same plate.
    const grown = 2 * GHOST.growMm * U;
    const s = Math.min(1, o.maxW / Math.max(0.001, inkWidth - grown), o.maxH / Math.max(0.001, inkHeight - grown));
    merged.scale(s, s, 1);
    return merged;
  }

  const parts: THREE.BufferGeometry[] = [];

  for (const ch of Array.from(text)) {
    const glyph = glyphs[ch] ?? glyphs['?'];
    const adv = (glyph?.ha ?? res * 0.5) * k;
    if (ch !== ' ' && glyph?.o) {
      if (o.style === '2D' || !o.bevel.on) {
        const shapes = font.generateShapes(ch, o.sizeEm);
        const thickShapes = thickenShapes(shapes, 0.4);
        const g = new THREE.ExtrudeGeometry(thickShapes, {
          depth: 0.0006,
          bevelEnabled: false,
          curveSegments: 24,
        });
        g.translate(x, 0, 0);
        parts.push(g);
      } else {
        // Thickened 3D / 4D / 5D / Bevel
        const shapes = font.generateShapes(ch, o.sizeEm);
        const thickShapes = thickenShapes(shapes, 0.4);
        const g = new THREE.ExtrudeGeometry(thickShapes, {
          depth: o.depth,
          bevelEnabled: o.bevel.on,
          bevelSize: o.bevel.size,
          bevelThickness: o.bevel.thickness,
          bevelSegments: o.bevel.segments,
          curveSegments: 24,
        });
        g.translate(x, 0, 0);
        parts.push(g);
      }
    }
    x += adv + o.trackMm * U;
  }

  if (!parts.length) return new THREE.BufferGeometry();
  const merged = mergeBufferGeometries(parts, false);
  parts.forEach((p) => p.dispose());

  if (!merged) return new THREE.BufferGeometry();

  merged.computeBoundingBox();
  const b = merged.boundingBox!;
  const inkWidth = Math.max(0.001, b.max.x - b.min.x);
  const inkHeight = Math.max(0.001, b.max.y - b.min.y);
  merged.translate(-(b.min.x + b.max.x) / 2, -(b.min.y + b.max.y) / 2, 0); // centre X and Y on ink
  const s = Math.min(1, o.maxW / inkWidth, o.maxH / inkHeight);
  merged.scale(s, s, 1); // uniform XY, keep depth
  return merged;
}

function layerExtrudeOptions(layer: StyleLayer): THREE.ExtrudeGeometryOptions {
  // printed = 0.1mm film, acrylic = flat-topped block of the layer depth (gel is a custom dome)
  return { curveSegments: 24, depth: layer.depthMm * U, bevelEnabled: false };
}

// Bevel letters are the slow part, and typing changes one letter at a time, so each letter's
// pyramid is cached (per size and slope) and cloned for use, instead of being rebuilt with the line.
const pyramidCache = new Map<string, THREE.BufferGeometry | null>();
const PYRAMID_CACHE_MAX = 200;

function getPyramid(
  ch: string,
  sizeEm: number,
  shapes: THREE.Shape[],
  depthMm: number,
  insetMm: number
): THREE.BufferGeometry | null {
  const key = `${FONT_ID}|${ch}|${sizeEm.toFixed(5)}|${depthMm}|${insetMm}`;
  let base = pyramidCache.get(key);
  if (base === undefined) {
    base = buildPyramid(shapes, depthMm, insetMm);
    pyramidCache.set(key, base);
    if (pyramidCache.size > PYRAMID_CACHE_MAX) {
      const [ok, og] = pyramidCache.entries().next().value!;
      pyramidCache.delete(ok);
      og?.dispose();
    }
  }
  return base ? base.clone() : null;
}

/**
 * Builds one merged geometry per layer. Every layer shares the same XY centring/scale
 * (taken from the first layer) so stacked layers stay aligned. Every layer sits on z = 0 (its
 * base), so the caller places it at the height of the layer below.
 */
export function buildLayerGeometries(
  text: string,
  font: Font,
  o: BuildArgs,
  layers: StyleLayer[]
): THREE.BufferGeometry[] {
  const res = (font.data as any).resolution || 1000;
  const k = o.sizeEm / res;
  const glyphs = (font.data as any).glyphs || {};

  const bevelGlyphs: (GlyphShapes[] | null)[] = layers.map(() => null);
  const bevelInset: number[] = layers.map(() => 0);
  const merged: THREE.BufferGeometry[] = layers.map((layer, li) => {
    const opts = layerExtrudeOptions(layer);
    const parts: THREE.BufferGeometry[] = [];
    const glyphShapes: GlyphShapes[] = [];
    const chamferMeta: { shapes: THREE.Shape[]; x: number; g: THREE.BufferGeometry; idx: number }[] = [];
    let x = 0;
    for (const ch of Array.from(text)) {
      const glyph = glyphs[ch] ?? glyphs['?'];
      const adv = (glyph?.ha ?? res * 0.5) * k;
      if (ch !== ' ' && glyph?.o) {
        // Exact glyph outlines: the font is already the legal 14mm stroke / 11mm gap.
        const shapes = font.generateShapes(ch, o.sizeEm);
        const g =
          layer.type === 'gel'
            ? buildGelDome(shapes, layer.depthMm, 12, layer.wallMm ?? 0, layer.spreadMm ?? layer.depthMm)
            : layer.type === 'chamfer'
            ? getPyramid(ch, o.sizeEm, shapes, layer.depthMm, layer.insetMm ?? 6.7)
            : new THREE.ExtrudeGeometry(shapes, opts);
        if (g) {
          g.translate(x, 0, 0);
          parts.push(g);
          if (layer.type === 'chamfer') chamferMeta.push({ shapes, x, g, idx: parts.length - 1 });
        }
      }
      x += adv + o.trackMm * U;
    }
    if (!parts.length) return new THREE.BufferGeometry();
    if (layer.type === 'chamfer') {
      // Every letter of a line gets the same slope width, so the shading map (one slope angle) matches
      // every mesh: where a letter's ridge cannot stay whole at the full width, all use the narrowest.
      const used = Math.min(...chamferMeta.map((c) => c.g.userData.insetMm ?? layer.insetMm ?? 6.7));
      for (const c of chamferMeta) {
        if ((c.g.userData.insetMm ?? used) > used + 1e-6) {
          c.g.dispose();
          const redo = buildPyramid(c.shapes, layer.depthMm, used);
          if (redo) {
            redo.translate(c.x, 0, 0);
            parts[c.idx] = redo;
            c.g = redo;
          }
        }
        glyphShapes.push({ shapes: c.shapes, x: c.x, rings: c.g.userData.rings ?? [] });
      }
      bevelGlyphs[li] = glyphShapes;
      bevelInset[li] = used;
    }
    const m = mergeBufferGeometries(parts, false) ?? new THREE.BufferGeometry();
    parts.forEach((p) => p.dispose());
    return m;
  });

  const first = merged[0];
  if (!first || !first.attributes.position) return merged;
  first.computeBoundingBox();
  const b = first.boundingBox!;
  const inkWidth = Math.max(0.001, b.max.x - b.min.x);
  const inkHeight = Math.max(0.001, b.max.y - b.min.y);
  const cx = (b.min.x + b.max.x) / 2;
  const cy = (b.min.y + b.max.y) / 2;
  const s = Math.min(1, o.maxW / inkWidth, o.maxH / inkHeight);

  merged.forEach((g) => {
    if (!g.attributes.position) return;
    g.translate(-cx, -cy, 0);
    g.scale(s, s, 1);
  });

  // Bevel letters are shaded from a normal map made from the outlines (see bevelNormalMap.ts); give
  // the mesh planar uvs into that map.
  merged.forEach((g, li) => {
    const glyphs = bevelGlyphs[li];
    if (!glyphs || !g.attributes.position) return;
    g.computeBoundingBox();
    const map = buildBevelNormalMap({
      glyphs,
      cx,
      cy,
      s,
      insetMm: bevelInset[li] || (layers[li].insetMm ?? 6.7),
      heightMm: layers[li].depthMm,
      box: g.boundingBox!,
    });
    if (!map) return;
    const pos = g.attributes.position;
    const uv = new Float32Array(pos.count * 2);
    for (let i = 0; i < pos.count; i++) {
      uv[i * 2] = (pos.getX(i) - map.minX) / map.spanX;
      uv[i * 2 + 1] = (pos.getY(i) - map.minY) / map.spanY;
    }
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    g.userData.bevelMap = map;
  });
  return merged;
}

const layerCache = new Map<string, THREE.BufferGeometry[]>();

export function getLayerGeometries(
  text: string,
  font: Font,
  o: BuildArgs,
  layers: StyleLayer[]
): THREE.BufferGeometry[] {
  const key =
    getKey(text, o) + '|L|' + layers.map((l) => `${l.type}:${l.depthMm}:${l.insetMm ?? 0}:${l.wallMm ?? 0}:${l.spreadMm ?? 0}`).join(',');
  const hit = layerCache.get(key);
  if (hit) {
    layerCache.delete(key);
    layerCache.set(key, hit);
    return hit;
  }
  const g = buildLayerGeometries(text, font, o, layers);
  layerCache.set(key, g);
  if (layerCache.size > CACHE_MAX) {
    const [ok, og] = layerCache.entries().next().value!;
    layerCache.delete(ok);
    og.forEach((x) => x.dispose());
  }
  return g;
}

const CACHE_MAX = 30;
const cache = new Map<string, THREE.BufferGeometry>();
const r1 = (n: number) => Math.round(n * 1000); // ~0.01mm resolution
const FONT_ID = 'cw-bold-v56';

const getKey = (t: string, o: BuildArgs) =>
  `${t}|${o.style}|${o.size}|${o.trackMm}|${r1(o.maxW)}|${r1(o.maxH)}|${r1(o.capH)}|${FONT_ID}`;

export function getRegGeometry(
  text: string,
  font: Font,
  o: BuildArgs
): THREE.BufferGeometry {
  const k = getKey(text, o);
  const hit = cache.get(k);
  if (hit) {
    cache.delete(k);
    cache.set(k, hit);
    return hit;
  }
  const g = buildRegGeometry(text, font, o);
  cache.set(k, g);
  if (cache.size > CACHE_MAX) {
    const [ok, og] = cache.entries().next().value!;
    cache.delete(ok);
    og.dispose();
  }
  return g;
}

export const clearRegGeometryCache = () => {
  cache.forEach((g) => g.dispose());
  cache.clear();
  layerCache.forEach((arr) => arr.forEach((g) => g.dispose()));
  layerCache.clear();
};
