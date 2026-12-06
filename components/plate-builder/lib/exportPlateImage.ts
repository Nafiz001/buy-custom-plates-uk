import * as THREE from 'three';
import { fitDistance } from './fitDistance';
import { PLATE_MM, U } from './plateDimensions';
import { PlateLayout } from './plateLayout';

const FOV = 30;
const PAD = 1.06;

export function exportPlateImage(
  gl: THREE.WebGLRenderer,
  scene: THREE.Scene,
  layout: PlateLayout,
  invalidate: () => void,
  W: number
): string {
  const H = Math.max(100, Math.round(W * (layout.h / layout.w)));
  const dist = fitDistance(layout.w, layout.h, FOV, W / H, PAD);
  const cam = new THREE.PerspectiveCamera(FOV, W / H, 0.1, 100);
  cam.position.set(0, 0, dist);
  cam.lookAt(0, 0, 0);
  cam.updateMatrixWorld();

  const prevSize = gl.getSize(new THREE.Vector2());
  const prevPR = gl.getPixelRatio();
  const hidden: THREE.Object3D[] = [];

  scene.traverse((o) => {
    if (o.userData.exportHide && o.visible) {
      o.visible = false;
      hidden.push(o);
    }
  });

  try {
    gl.setPixelRatio(1);
    gl.setSize(W, H, false); // leave CSS alone
    gl.render(scene, cam);

    if (looksBlank(gl, layout, W, H, dist)) {
      throw new Error('blank render');
    }

    return exportCompressedDataUrl(gl.domElement);
  } finally {
    hidden.forEach((o) => (o.visible = true));
    gl.setPixelRatio(prevPR);
    gl.setSize(prevSize.x, prevSize.y, false);
    invalidate();
  }
}

function exportCompressedDataUrl(canvas: HTMLCanvasElement): string {
  try {
    const webp = canvas.toDataURL('image/webp', 0.8);
    if (webp.startsWith('data:image/webp') && webp.length > 50) {
      return webp;
    }
  } catch {}

  try {
    const jpeg = canvas.toDataURL('image/jpeg', 0.8);
    if (jpeg.startsWith('data:image/jpeg') && jpeg.length > 50) {
      return jpeg;
    }
  } catch {}

  return canvas.toDataURL('image/png');
}

function looksBlank(
  gl: THREE.WebGLRenderer,
  layout: PlateLayout,
  W: number,
  H: number,
  dist: number
): boolean {
  try {
    const ctx = gl.getContext();
    const k = (H / 2) / (dist * Math.tan(THREE.MathUtils.degToRad(FOV) / 2));
    const px = new Uint8Array(4);

    return layout.items.some((it) => {
      const x = -(PLATE_MM[it.size].w * U) / 2 + 3 * U;
      const sx = Math.round(W / 2 + x * k);
      const sy = Math.round(H / 2 + it.y * k);
      ctx.readPixels(sx, sy, 1, 1, ctx.RGBA, ctx.UNSIGNED_BYTE, px);
      return px[3] < 200 || (px[0] === 0 && px[1] === 0 && px[2] === 0);
    });
  } catch (e) {
    return false;
  }
}
