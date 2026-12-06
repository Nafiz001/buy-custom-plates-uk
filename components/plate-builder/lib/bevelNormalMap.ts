import * as THREE from 'three';

/*
  Shading for the bevel (pyramid) letters comes from an object-space normal map computed from the
  letter outlines, not from the mesh. The mesh only supplies the silhouette and rough height.

  A signed distance field of the letters is made on a raster (positive inside), lightly blurred, and
  its gradient gives the slope direction at every pixel. Inside the slope band the normal tilts
  outwards by the pyramid's slope angle; past it, on the ridge, it blends smoothly to straight up.
  Because the direction comes from a smooth field, it is identical along a straight stroke and
  rounds off corners, with no dependence on how the mesh is triangulated (which is what made rings,
  slivers and creases show before).
*/

const PX_PER_MM = 4;
const MAX_TEX = 4096;
const PAD_MM = 3;
const CLIPPER_SCALE = 100000; // clipper units per scene unit (same as gelDome)
const BLUR_MM = 1.2; // blur of the distance field: rounds hips and removes raster noise
const RIDGE_BLEND_MM = 0.5; // soft shoulder where the slope meets the flat ridge

export interface GlyphShapes {
  shapes: THREE.Shape[];
  /** the mesh's own inset rings (clipper paths, glyph-local), outline first: the shading follows them */
  rings: any[];
  /** x offset (scene units) applied to the glyph before the final centring/scale */
  x: number;
}

export interface BevelMapInput {
  glyphs: GlyphShapes[];
  /** final transform applied to the geometry: p' = ((p + [x, 0]) - [cx, cy]) * s */
  cx: number;
  cy: number;
  s: number;
  insetMm: number;
  heightMm: number;
  /** bounding box of the finished geometry (scene units) */
  box: THREE.Box3;
}

export interface BevelMap {
  data: Uint16Array; // half-float RGBA: 8-bit normals band visibly on this mirror-like finish
  width: number;
  height: number;
  /** uv = (x - minX) / spanX, (y - minY) / spanY, in scene units */
  minX: number;
  minY: number;
  spanX: number;
  spanY: number;
}

// 1D squared distance transform (Felzenszwalb & Huttenlocher).
function edt1d(f: Float64Array, n: number, d: Float64Array, v: Int32Array, z: Float64Array) {
  let k = 0;
  v[0] = 0;
  z[0] = -Infinity;
  z[1] = Infinity;
  for (let q = 1; q < n; q++) {
    let sx = (f[q] + q * q - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
    while (sx <= z[k]) {
      k--;
      sx = (f[q] + q * q - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
    }
    k++;
    v[k] = q;
    z[k] = sx;
    z[k + 1] = Infinity;
  }
  k = 0;
  for (let q = 0; q < n; q++) {
    while (z[k + 1] < q) k++;
    d[q] = (q - v[k]) * (q - v[k]) + f[v[k]];
  }
}

// Distance (px) from every pixel to the nearest pixel where `target[i]` is 1.
function distanceTo(target: Uint8Array, w: number, h: number): Float32Array {
  const INF = 1e12;
  const n = Math.max(w, h);
  const f = new Float64Array(n);
  const d = new Float64Array(n);
  const v = new Int32Array(n);
  const z = new Float64Array(n + 1);
  const grid = new Float64Array(w * h);
  for (let i = 0; i < w * h; i++) grid[i] = target[i] ? 0 : INF;
  for (let x = 0; x < w; x++) {
    for (let y = 0; y < h; y++) f[y] = grid[y * w + x];
    edt1d(f, h, d, v, z);
    for (let y = 0; y < h; y++) grid[y * w + x] = d[y];
  }
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) f[x] = grid[y * w + x];
    edt1d(f, w, d, v, z);
    for (let x = 0; x < w; x++) grid[y * w + x] = d[x];
  }
  const out = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) out[i] = Math.sqrt(grid[i]);
  return out;
}

// Separable box blur, applied twice (close to a gaussian).
function blur(src: Float32Array, w: number, h: number, r: number): Float32Array {
  if (r < 1) return src;
  const a = new Float32Array(src);
  const b = new Float32Array(w * h);
  for (let pass = 0; pass < 2; pass++) {
    // horizontal
    for (let y = 0; y < h; y++) {
      let sum = 0;
      for (let x = -r; x <= r; x++) sum += a[y * w + Math.min(w - 1, Math.max(0, x))];
      for (let x = 0; x < w; x++) {
        b[y * w + x] = sum / (2 * r + 1);
        sum += a[y * w + Math.min(w - 1, x + r + 1)] - a[y * w + Math.max(0, x - r)];
      }
    }
    // vertical
    for (let x = 0; x < w; x++) {
      let sum = 0;
      for (let y = -r; y <= r; y++) sum += b[Math.min(h - 1, Math.max(0, y)) * w + x];
      for (let y = 0; y < h; y++) {
        a[y * w + x] = sum / (2 * r + 1);
        sum += b[Math.min(h - 1, y + r + 1) * w + x] - b[Math.max(0, y - r) * w + x];
      }
    }
  }
  return a;
}

export function buildBevelNormalMap(input: BevelMapInput): BevelMap | null {
  const { glyphs, cx, cy, s, insetMm, heightMm, box } = input;
  if (box.isEmpty()) return null;

  const MM = 100; // scene units -> mm
  const padU = PAD_MM / MM;
  const minX = box.min.x - padU;
  const minY = box.min.y - padU;
  const spanX = box.max.x - box.min.x + 2 * padU;
  const spanY = box.max.y - box.min.y + 2 * padU;

  let ppm = PX_PER_MM;
  if (spanX * MM * ppm > MAX_TEX) ppm = MAX_TEX / (spanX * MM);
  const w = Math.max(8, Math.ceil(spanX * MM * ppm));
  const h = Math.max(8, Math.ceil(spanY * MM * ppm));

  // Rasterise the letters (row 0 = top of the canvas = highest y).
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const g = canvas.getContext('2d', { willReadFrequently: true });
  if (!g) return null;
  g.fillStyle = '#000';
  g.fillRect(0, 0, w, h);
  g.fillStyle = '#fff';
  const toPx = (px: number, py: number, gx: number) => [
    ((px + gx - cx) * s - minX) * (w / spanX),
    h - ((py - cy) * s - minY) * (h / spanY),
  ];
  // Draw the glyph's rings, outline first and innermost last, each in a grey that counts how many
  // rings deep a pixel is. That gives the distance field of the mesh itself (mitred, like its rings).
  const steps = Math.max(1, glyphs[0]?.rings.length - 1 || 1);
  const stepMm = insetMm / steps;
  for (const gl of glyphs) {
    gl.rings.forEach((paths: any[], k: number) => {
      g.fillStyle = `rgb(${10 * (k + 1)},0,0)`;
      g.beginPath();
      for (const path of paths) {
        path.forEach((pt: { X: number; Y: number }, i: number) => {
          const [x, y] = toPx(pt.X / CLIPPER_SCALE, pt.Y / CLIPPER_SCALE, gl.x);
          if (i === 0) g.moveTo(x, y);
          else g.lineTo(x, y);
        });
        g.closePath();
      }
      g.fill('evenodd');
    });
  }
  const img = g.getImageData(0, 0, w, h).data;
  const inside = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) inside[i] = img[i * 4] > 5 ? 1 : 0;

  // Signed distance in mm, positive inside the letters: ring depth inside, true distance outside.
  const dToInside = distanceTo(inside, w, h);
  let sd: Float32Array<ArrayBufferLike> = new Float32Array(w * h);
  const mmPerPx = 1 / ppm;
  for (let i = 0; i < w * h; i++) {
    sd[i] = inside[i] ? (img[i * 4] / 10 - 0.5) * stepMm : -(dToInside[i] - 0.5) * mmPerPx;
  }
  sd = blur(sd, w, h, Math.round(BLUR_MM * ppm));

  const phi = Math.atan2(insetMm, heightMm);
  const ch = Math.cos(phi);
  const sv = Math.sin(phi);
  const data = new Uint16Array(w * h * 4);
  const smooth = (t: number) => t * t * (3 - 2 * t);
  for (let y = 0; y < h; y++) {
    const ym = Math.max(0, y - 1);
    const yp = Math.min(h - 1, y + 1);
    for (let x = 0; x < w; x++) {
      const xm = Math.max(0, x - 1);
      const xp = Math.min(w - 1, x + 1);
      // gradient of the distance (points inwards); image y runs downwards, world y upwards
      const gx = (sd[y * w + xp] - sd[y * w + xm]) / (2 * mmPerPx);
      const gy = -(sd[yp * w + x] - sd[ym * w + x]) / (2 * mmPerPx);
      const gl = Math.hypot(gx, gy);
      let nx = 0;
      let ny = 0;
      let nz = 1;
      if (gl > 1e-4) {
        // outward = against the gradient
        const ox = -gx / gl;
        const oy = -gy / gl;
        const d = sd[y * w + x];
        // 0 on the slope, 1 on the ridge, with a soft shoulder
        const t = smooth(Math.min(1, Math.max(0, (d - (insetMm - RIDGE_BLEND_MM)) / (2 * RIDGE_BLEND_MM))));
        nx = ox * ch * (1 - t);
        ny = oy * ch * (1 - t);
        nz = sv * (1 - t) + t;
        const l = Math.hypot(nx, ny, nz) || 1;
        nx /= l;
        ny /= l;
        nz /= l;
      }
      // texture row 0 must be v = 0 (lowest y), so flip the canvas rows
      const row = h - 1 - y;
      const oo = (row * w + x) * 4;
      data[oo] = THREE.DataUtils.toHalfFloat(nx * 0.5 + 0.5);
      data[oo + 1] = THREE.DataUtils.toHalfFloat(ny * 0.5 + 0.5);
      data[oo + 2] = THREE.DataUtils.toHalfFloat(nz * 0.5 + 0.5);
      data[oo + 3] = THREE.DataUtils.toHalfFloat(1);
    }
  }
  return { data, width: w, height: h, minX, minY, spanX, spanY };
}
