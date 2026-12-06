import * as THREE from 'three';

// A private studio reflection just for the gel domes (the shared scene reflections stay as they
// are, so the white plate face is not affected). A dark room with one large softbox front-left
// and above, plus thin strips to the sides and top, so the dome shows a broad soft highlight
// across its slope and a crisp bright line near its edge.
interface Panel {
  az: number; // degrees, 0 = straight at the camera, negative = left
  el: number; // degrees above horizon
  w: number;
  h: number;
  intensity: number;
}

const PANELS: Panel[] = [
  { az: -35, el: 35, w: 9, h: 6, intensity: 2.2 }, // softbox
  { az: 40, el: 10, w: 3, h: 8, intensity: 1.2 }, // right fill
  { az: -88, el: 0, w: 1.4, h: 14, intensity: 5 }, // left strip
  { az: 88, el: 0, w: 1.4, h: 14, intensity: 5 }, // right strip
  { az: 0, el: 80, w: 14, h: 1.4, intensity: 5 }, // top strip
];

export const GEL_ENV_INTENSITY = 1;

const cache = new WeakMap<THREE.WebGLRenderer, THREE.Texture>();

export function getGelEnvironment(gl: THREE.WebGLRenderer): THREE.Texture {
  const hit = cache.get(gl);
  if (hit) return hit;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x050505);
  const D = 10;
  for (const p of PANELS) {
    const az = THREE.MathUtils.degToRad(p.az);
    const el = THREE.MathUtils.degToRad(p.el);
    const pos = new THREE.Vector3(
      Math.sin(az) * Math.cos(el) * D,
      Math.sin(el) * D,
      Math.cos(az) * Math.cos(el) * D
    );
    const mat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, toneMapped: false });
    mat.color.setScalar(p.intensity); // >1 = brighter than white, survives the reflection blur
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(p.w, p.h), mat);
    mesh.position.copy(pos);
    mesh.lookAt(0, 0, 0);
    scene.add(mesh);
  }

  const pmrem = new THREE.PMREMGenerator(gl);
  const tex = pmrem.fromScene(scene, 0.03).texture;
  pmrem.dispose();
  scene.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) {
      (o as THREE.Mesh).geometry.dispose();
      ((o as THREE.Mesh).material as THREE.Material).dispose();
    }
  });
  cache.set(gl, tex);
  return tex;
}
