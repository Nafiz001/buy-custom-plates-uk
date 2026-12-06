import * as THREE from 'three';

export function fitDistance(
  cw: number,
  ch: number,
  fovDeg: number,
  aspect: number,
  pad = 1.1
): number {
  const t = Math.tan(THREE.MathUtils.degToRad(fovDeg) / 2);
  return Math.max((ch * pad) / 2 / t, (cw * pad) / 2 / (t * aspect));
}
