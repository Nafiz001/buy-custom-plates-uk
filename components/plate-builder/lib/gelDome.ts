import * as THREE from 'three';
import { mergeBufferGeometries, mergeVertices } from 'three-stdlib';
// @ts-ignore
import ClipperLib from 'clipper-lib';
import { U } from './plateDimensions';

const PYRAMID_MAX_EDGE_MM = 1.0; // longest edge on a bevel contour
const PYRAMID_CLEAN_UNITS = 60; // 0.06mm
const PYRAMID_SMOOTH_MM = 2.5; // normal smoothing along bevel contours
const SCALE = 100000; // clipper units per scene unit (1mm = 1000)
const ARC_TOLERANCE = 20;
const CLEAN_DISTANCE = 40;
const KEY = (x: number, y: number) => `${Math.round(x * SCALE)},${Math.round(y * SCALE)}`;

type Paths = any;

function toPaths(shapes: THREE.Shape[]): Paths {
  const paths = new ClipperLib.Paths();
  const conv = (pts: THREE.Vector2[], wantCCW: boolean) => {
    const p = pts.map((pt) => ({ X: Math.round(pt.x * SCALE), Y: Math.round(pt.y * SCALE) }));
    if (ClipperLib.Clipper.Orientation(p) !== wantCCW) p.reverse();
    return p;
  };
  for (const s of shapes) {
    paths.push(conv(s.getPoints(24), true));
    for (const h of s.holes) paths.push(conv(h.getPoints(24), false));
  }
  return paths;
}

// Insert points so no edge is longer than maxUnits. A long straight edge otherwise has vertices
// only at its two ends, and shading is interpolated along it from corner-affected normals.
function densify(paths: Paths, maxUnits: number): Paths {
  const out = new ClipperLib.Paths();
  for (const path of paths) {
    const q: { X: number; Y: number }[] = [];
    const n = path.length;
    for (let i = 0; i < n; i++) {
      const a = path[i];
      const b = path[(i + 1) % n];
      q.push({ X: a.X, Y: a.Y });
      const len = Math.hypot(b.X - a.X, b.Y - a.Y);
      const parts = Math.ceil(len / maxUnits);
      for (let k = 1; k < parts; k++) {
        q.push({ X: Math.round(a.X + ((b.X - a.X) * k) / parts), Y: Math.round(a.Y + ((b.Y - a.Y) * k) / parts) });
      }
    }
    out.push(q);
  }
  return out;
}

function inset(base: Paths, deltaUnits: number, maxEdgeUnits = 0, mitre = false): Paths {
  if (deltaUnits === 0) return maxEdgeUnits ? densify(base, maxEdgeUnits) : base;
  const co = new ClipperLib.ClipperOffset(mitre ? 4.0 : 2.0, ARC_TOLERANCE);
  // mitre: inner corners stay sharp, so two slopes meet in a clean valley instead of a round cone
  co.AddPaths(base, mitre ? ClipperLib.JoinType.jtMiter : ClipperLib.JoinType.jtRound, ClipperLib.EndType.etClosedPolygon);
  const out = new ClipperLib.Paths();
  co.Execute(out, -deltaUnits);
  const cleaned = ClipperLib.Clipper.CleanPolygons(out, CLEAN_DISTANCE);
  return maxEdgeUnits ? densify(cleaned, maxEdgeUnits) : cleaned;
}

function treeToShapes(tree: any): THREE.Shape[] {
  const shapes: THREE.Shape[] = [];
  const mk = (c: { X: number; Y: number }[], target: THREE.Path) => {
    target.moveTo(c[0].X / SCALE, c[0].Y / SCALE);
    for (let i = 1; i < c.length; i++) target.lineTo(c[i].X / SCALE, c[i].Y / SCALE);
    target.closePath();
  };
  const walk = (node: any) => {
    for (const child of node.Childs()) {
      const c = child.Contour();
      if (c.length >= 3) {
        const shape = new THREE.Shape();
        mk(c, shape);
        for (const holeNode of child.Childs()) {
          const hc = holeNode.Contour();
          if (hc.length >= 3) {
            const hole = new THREE.Path();
            mk(hc, hole);
            shape.holes.push(hole);
            walk(holeNode); // islands inside holes
          }
        }
        shapes.push(shape);
      }
    }
  };
  walk(tree);
  return shapes;
}

function region(subject: Paths, clip: Paths | null): THREE.Shape[] {
  const c = new ClipperLib.Clipper();
  c.PreserveCollinear = true; // keep the points added along straight edges (see densify)
  c.AddPaths(subject, ClipperLib.PolyType.ptSubject, true);
  if (clip) c.AddPaths(clip, ClipperLib.PolyType.ptClip, true);
  const tree = new ClipperLib.PolyTree();
  c.Execute(
    clip ? ClipperLib.ClipType.ctDifference : ClipperLib.ClipType.ctUnion,
    tree,
    ClipperLib.PolyFillType.pftNonZero,
    ClipperLib.PolyFillType.pftNonZero
  );
  return treeToShapes(tree);
}

interface VertexInfo {
  z: number;
  nx: number;
  ny: number;
  nz: number;
}

// Analytic normal of the dome at a contour vertex: horizontal part points away from the material
// (right of the contour direction, since material is on the left for outers and holes alike),
// scaled by cos(phi); the vertical part is sin(phi).
function vertexInfoMap(
  paths: Paths,
  z: number,
  phi: number,
  into: Map<string, VertexInfo>,
  smoothMm = 0, // average the horizontal normal over this arclength (rounds off corners and removes shading noise)
  outline?: Paths // if given, the horizontal normal points at the nearest point of this outline (distance-field gradient)
) {
  const ch = Math.cos(phi);
  const sv = Math.sin(phi);
  for (const path of paths) {
    const n = path.length;
    const nx: number[] = new Array(n);
    const ny: number[] = new Array(n);
    for (let i = 0; i < n; i++) {
      const prev = path[(i + n - 1) % n];
      const cur = path[i];
      const next = path[(i + 1) % n];
      const e1x = cur.X - prev.X;
      const e1y = cur.Y - prev.Y;
      const e2x = next.X - cur.X;
      const e2y = next.Y - cur.Y;
      const l1 = Math.hypot(e1x, e1y) || 1;
      const l2 = Math.hypot(e2x, e2y) || 1;
      // right-hand normals of both edges, averaged
      const ox = e1y / l1 + e2y / l2;
      const oy = -e1x / l1 - e2x / l2;
      const ol = Math.hypot(ox, oy) || 1;
      nx[i] = ox / ol;
      ny[i] = oy / ol;
      if (outline) {
        // Exact slope direction at this point: towards the closest point of the letter outline. Unlike
        // the contour's own edge normals, it is the same at every vertex along a straight run, so long
        // triangles along a stroke shade evenly.
        let bd = Infinity;
        let bx = 0;
        let by = 0;
        for (const op of outline) {
          const m = op.length;
          for (let k = 0; k < m; k++) {
            const a = op[k];
            const b = op[(k + 1) % m];
            const ex = b.X - a.X;
            const ey = b.Y - a.Y;
            const l2 = ex * ex + ey * ey || 1;
            let t = ((cur.X - a.X) * ex + (cur.Y - a.Y) * ey) / l2;
            t = Math.max(0, Math.min(1, t));
            const qx = a.X + ex * t;
            const qy = a.Y + ey * t;
            const d = (qx - cur.X) ** 2 + (qy - cur.Y) ** 2;
            if (d < bd) {
              bd = d;
              bx = qx - cur.X;
              by = qy - cur.Y;
            }
          }
        }
        const bl = Math.sqrt(bd);
        if (bl > 20) {
          nx[i] = bx / bl;
          ny[i] = by / bl;
        }
      }
    }
    let sx = nx;
    let sy = ny;
    if (smoothMm > 0 && n > 3) {
      const R = smoothMm * 1000;
      // cumulative arclength around the closed path
      const cum: number[] = [0];
      for (let i = 0; i < n; i++) {
        const p = path[i];
        const q = path[(i + 1) % n];
        cum.push(cum[i] + Math.hypot(q.X - p.X, q.Y - p.Y));
      }
      const total = cum[n];
      sx = new Array(n);
      sy = new Array(n);
      for (let i = 0; i < n; i++) {
        let ax = 0;
        let ay = 0;
        // walk both ways from vertex i while inside the window (triangular weights)
        for (const dir of [1, -1]) {
          for (let k = dir === 1 ? 0 : 1; k < n; k++) {
            const j = (i + dir * k + n * 2) % n;
            let d = dir === 1 ? cum[j] - cum[i] : cum[i] - cum[j];
            if (d < 0) d += total;
            if (d > R) break;
            const w = 1 - d / R;
            ax += nx[j] * w;
            ay += ny[j] * w;
          }
        }
        const al = Math.hypot(ax, ay) || 1;
        sx[i] = ax / al;
        sy[i] = ay / al;
      }
    }
    for (let i = 0; i < n; i++) {
      into.set(`${path[i].X},${path[i].Y}`, { z, nx: sx[i] * ch, ny: sy[i] * ch, nz: sv });
    }
  }
}

/**
 * Quarter-circle gel dome that sits on z = 0: full outline at the base with a vertical tangent,
 * rounding inwards to a flat top at `heightMm`. Built from clipper insets (round joins), so it
 * stays clean at sharp glyph corners where a three.js negative-offset bevel folds over itself.
 */
export function buildGelDome(
  shapes: THREE.Shape[],
  heightMm: number,
  steps = 12,
  wallMm = 0,
  spreadMm = heightMm // how far the dome reaches inwards from the outline (wider = broader, bevel-like highlights)
): THREE.BufferGeometry | null {
  const base = toPaths(shapes);
  const h = heightMm * U;
  const hUnits = spreadMm * 1000; // inset distance in clipper units

  const levels: { paths: Paths; z: number; phi: number }[] = [];
  for (let k = 0; k <= steps; k++) {
    const t = (k / steps) * (Math.PI / 2);
    const paths = inset(base, hUnits * (1 - Math.cos(t)));
    if (!paths.length) break;
    // elliptical profile: slope normal is (height*cos t, spread*sin t) normalised
    const phi = Math.atan2(spreadMm * Math.sin(t), heightMm * Math.cos(t));
    levels.push({ paths, z: h * Math.sin(t), phi });
  }
  if (levels.length < 2) return null;

  const parts: THREE.BufferGeometry[] = [];
  const addFlat = (shps: THREE.Shape[], info: Map<string, VertexInfo>, fallbackZ: number) => {
    if (!shps.length) return;
    const g = new THREE.ShapeGeometry(shps, 4);
    const pos = g.attributes.position;
    const nor = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i++) {
      const v = info.get(KEY(pos.getX(i), pos.getY(i)));
      pos.setZ(i, v ? v.z : fallbackZ);
      nor[i * 3] = v ? v.nx : 0;
      nor[i * 3 + 1] = v ? v.ny : 0;
      nor[i * 3 + 2] = v ? v.nz : 1;
    }
    g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    g.deleteAttribute('uv');
    parts.push(g);
  };

  for (let k = 0; k < levels.length - 1; k++) {
    const lo = levels[k];
    const hi = levels[k + 1];
    const info = new Map<string, VertexInfo>();
    vertexInfoMap(hi.paths, hi.z, hi.phi, info);
    vertexInfoMap(lo.paths, lo.z, lo.phi, info); // base ring wins if a vertex is shared
    addFlat(region(lo.paths, hi.paths), info, lo.z);
  }

  const top = levels[levels.length - 1];
  const topInfo = new Map<string, VertexInfo>();
  vertexInfoMap(top.paths, top.z, top.phi, topInfo);
  addFlat(region(top.paths, null), topInfo, top.z);

  const combined = mergeBufferGeometries(parts, false);
  parts.forEach((p) => p.dispose());
  if (!combined) return null;
  const merged = mergeVertices(combined, 1e-5);
  combined.dispose();
  if (wallMm <= 0) return merged;

  // Reference gel sits on a short vertical foot (its widest point is ~1.1mm above the plate), so
  // lift the dome and add the straight-sided foot underneath.
  merged.translate(0, 0, wallMm * U);
  const foot = new THREE.ExtrudeGeometry(shapes, {
    depth: wallMm * U,
    bevelEnabled: false,
    curveSegments: 24,
  });
  foot.deleteAttribute('uv');
  const dome = merged.toNonIndexed();
  merged.dispose();
  const both = mergeBufferGeometries([foot, dome], false);
  foot.dispose();
  dome.dispose();
  return both;
}

/**
 * Pyramid / roof letter (bevel/retro): the outline at z = 0 slopes up evenly on both sides of every
 * stroke to a narrow ridge along its centre. Built like the gel dome (concentric round insets, one
 * exact slope normal per vertex), so the gloss runs in long smooth highlights along each stroke
 * instead of breaking into per-triangle facets.
 */
export function buildPyramid(
  shapes: THREE.Shape[],
  heightMm: number,
  insetMm: number,
  steps = 8 // a straight slope needs only the outline and the ridge: no in-between rings to show as steps
): THREE.BufferGeometry | null {
  // Try the narrowest ridge first; if the top collapses for this glyph, step the inset back.
  for (let f = 1; f > 0.3; f -= 0.02) {
    const g = buildPyramidOnce(shapes, heightMm, insetMm * f, steps);
    if (!g) continue;
    g.computeBoundingBox();
    if (g.boundingBox!.max.z >= heightMm * U * 0.999) return g;
    g.dispose();
  }
  return null;
}

function buildPyramidOnce(
  shapes: THREE.Shape[],
  heightMm: number,
  insetMm: number,
  steps: number
): THREE.BufferGeometry | null {
  const base = toPaths(shapes);
  // Font outlines carry tiny jitter (a few hundredths of a mm) along straight edges; used as is for
  // the slope direction it shows up as bands across the stroke, so look directions up on a flattened copy.
  const flat = ClipperLib.Clipper.CleanPolygons(base, PYRAMID_CLEAN_UNITS);
  const h = heightMm * U;
  const phi = Math.atan2(insetMm * U, h); // slope normal: horizontal cos(phi), vertical sin(phi)

  // The ridge must stay in one unbroken piece per outline: if any stroke is narrower than the
  // inset (typical on curves) the ridge splits and the slope stretches across the gap, which
  // shows up as a dent/cut in the stroke. Also keep a small safety margin so it never sits on
  // the edge of splitting.
  const RIDGE_MARGIN_MM = 0.15;
  const probe = inset(base, (insetMm + RIDGE_MARGIN_MM) * 1000, 0, true);
  if (probe.length !== base.length) return null;

  const levels: { paths: Paths; z: number }[] = [];
  for (let k = 0; k <= steps; k++) {
    const paths = inset(base, (insetMm * 1000 * k) / steps, PYRAMID_MAX_EDGE_MM * 1000, true);
    if (!paths.length || (k === steps && paths.length !== base.length)) return null;
    levels.push({ paths, z: (h * k) / steps });
  }

  const parts: THREE.BufferGeometry[] = [];
  const addFlat = (shps: THREE.Shape[], info: Map<string, VertexInfo>, fallbackZ: number) => {
    if (!shps.length) return;
    const g = new THREE.ShapeGeometry(shps, 4);
    const pos = g.attributes.position;
    const nor = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i++) {
      const v = info.get(KEY(pos.getX(i), pos.getY(i)));
      pos.setZ(i, v ? v.z : fallbackZ);
      nor[i * 3] = v ? v.nx : 0;
      nor[i * 3 + 1] = v ? v.ny : 0;
      nor[i * 3 + 2] = v ? v.nz : 1;
    }
    g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    g.deleteAttribute('uv');
    parts.push(g);
  };

  for (let k = 0; k < levels.length - 1; k++) {
    const lo = levels[k];
    const hi = levels[k + 1];
    const info = new Map<string, VertexInfo>();
    vertexInfoMap(hi.paths, hi.z, phi, info, PYRAMID_SMOOTH_MM, flat);
    vertexInfoMap(lo.paths, lo.z, phi, info, PYRAMID_SMOOTH_MM, flat);
    addFlat(region(lo.paths, hi.paths), info, lo.z);
  }
  const top = levels[levels.length - 1];
  const topInfo = new Map<string, VertexInfo>();
  vertexInfoMap(top.paths, top.z, phi, topInfo, PYRAMID_SMOOTH_MM, flat);
  addFlat(region(top.paths, null), topInfo, top.z);

  const combined = mergeBufferGeometries(parts, false);
  parts.forEach((p) => p.dispose());
  if (!combined) return null;
  const merged = mergeVertices(combined, 1e-5);
  combined.dispose();
  // the shading map is built from these same rings
  merged.userData.rings = levels.map((l) => l.paths);
  merged.userData.insetMm = insetMm;
  return merged;
}

/**
 * Flat ring of `widthMm` just inside `outer`, optionally with rectangular cut-outs (scene units,
 * plate-centred) removed. Used for the raised 4D border.
 */
export function buildRingShapes(
  outer: THREE.Shape,
  widthMm: number,
  cuts: { x0: number; y0: number; x1: number; y1: number }[] = []
): THREE.Shape[] {
  const base = toPaths([outer]);
  const innerPaths = inset(base, widthMm * 1000);
  let shapes = region(base, innerPaths);
  if (cuts.length) {
    const rects = new ClipperLib.Paths();
    for (const r of cuts) {
      rects.push([
        { X: Math.round(r.x0 * SCALE), Y: Math.round(r.y0 * SCALE) },
        { X: Math.round(r.x1 * SCALE), Y: Math.round(r.y0 * SCALE) },
        { X: Math.round(r.x1 * SCALE), Y: Math.round(r.y1 * SCALE) },
        { X: Math.round(r.x0 * SCALE), Y: Math.round(r.y1 * SCALE) },
      ]);
    }
    shapes = region(toPaths(shapes), rects);
  }
  return shapes;
}
