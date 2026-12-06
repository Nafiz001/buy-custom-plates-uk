'use client';
import { OrbitControls } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useInvalidateOn } from '../hooks/useInvalidateOn';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { fitDistance } from '../lib/fitDistance';
import { PlateLayout } from '../lib/plateLayout';

export interface CameraTarget {
  pos: THREE.Vector3;
  target: THREE.Vector3;
}

export const cameraRigEvents = {
  reset: null as (() => void) | null,
  setAngle: null as ((angle: 'front' | 'angle' | 'zoomIn' | 'zoomOut') => void) | null,
};

// Slow idle motion: the plate swings left and right, turning round at each end, until the user
// grabs it. Angles are horizontal rotation of the camera around the plate (radians).
const AUTO_LIMIT = 0.42; // about 24 degrees each way
const AUTO_SPEED = 0.11; // about 6 degrees per second
// Default pose: camera a little to the left of straight-on, so the plate looks tilted to the left.
const DEFAULT_X = -0.16;

export function CameraRig({
  layout,
  interactive = true,
  shared = true,
}: {
  layout: PlateLayout;
  interactive?: boolean;
  /** false: don't take over the main builder's camera toolbar */
  shared?: boolean;
}) {
  const { camera, size, invalidate } = useThree();
  const controlsRef = useRef<any>(null);
  const reducedMotion = useReducedMotion();

  const targetPose = useRef<CameraTarget>({
    pos: new THREE.Vector3(0, 0, 1),
    target: new THREE.Vector3(0, 0, 0),
  });
  const isTransitioning = useRef(false);
  const autoRotate = useRef(true);
  const autoDir = useRef(1); // +1 = towards the right end, -1 = back towards the left

  const baseDist = fitDistance(
    layout.w,
    layout.h,
    (camera as THREE.PerspectiveCamera).fov || 30,
    size.width / Math.max(1, size.height),
    1.15
  );

  // Default subtle 3D studio tilt: a little to the left (-X) and slightly downward (+Y)
  const defaultPos = (dist: number) =>
    new THREE.Vector3(dist * DEFAULT_X, dist * 0.12, dist * 0.98);

  useEffect(() => {
    const initPos = defaultPos(baseDist);
    targetPose.current.pos.copy(initPos);
    targetPose.current.target.set(0, 0, 0);

    if (reducedMotion) {
      camera.position.copy(initPos);
      camera.lookAt(0, 0, 0);
      if (controlsRef.current) {
        controlsRef.current.target.set(0, 0, 0);
        controlsRef.current.update();
      }
      invalidate();
    } else {
      isTransitioning.current = true;
      invalidate();
    }
  }, [baseDist, camera, reducedMotion, invalidate]);

  useEffect(() => {
    if (!shared) return;
    cameraRigEvents.reset = () => {
      autoRotate.current = true;
      autoDir.current = 1;
      targetPose.current.pos.copy(defaultPos(baseDist));
      targetPose.current.target.set(0, 0, 0);
      isTransitioning.current = true;
      invalidate();
    };

    cameraRigEvents.setAngle = (type) => {
      if (type === 'front' || type === 'angle') autoRotate.current = false; // the user picked a view
      if (type === 'front') {
        targetPose.current.pos.copy(defaultPos(baseDist));
      } else if (type === 'angle') {
        targetPose.current.pos.set(baseDist * 0.38, baseDist * 0.22, baseDist * 0.88);
      } else if (type === 'zoomIn') {
        const currentLen = camera.position.length();
        const nextDist = Math.max(baseDist * 0.5, currentLen * 0.8);
        targetPose.current.pos.copy(camera.position).normalize().multiplyScalar(nextDist);
      } else if (type === 'zoomOut') {
        const currentLen = camera.position.length();
        const nextDist = Math.min(baseDist * 1.6, currentLen * 1.25);
        targetPose.current.pos.copy(camera.position).normalize().multiplyScalar(nextDist);
      }
      targetPose.current.target.set(0, 0, 0);
      isTransitioning.current = true;
      invalidate();
    };

    return () => {
      cameraRigEvents.reset = null;
      cameraRigEvents.setAngle = null;
    };
  }, [baseDist, camera, invalidate, shared]);

  useFrame((_, delta) => {
    if (!isTransitioning.current) {
      // The idle sway is a deliberate, very slow feature, so it does not depend on the OS
      // "reduce motion" setting (many machines have animation effects switched off); touching the
      // plate stops it.
      if (autoRotate.current && interactive) {
        const target = controlsRef.current?.target ?? targetPose.current.target;
        const off = camera.position.clone().sub(target);
        const r = Math.hypot(off.x, off.z);
        let az = Math.atan2(off.x, off.z) + autoDir.current * AUTO_SPEED * Math.min(delta, 0.05);
        if (az > AUTO_LIMIT) {
          az = AUTO_LIMIT;
          autoDir.current = -1;
        } else if (az < -AUTO_LIMIT) {
          az = -AUTO_LIMIT;
          autoDir.current = 1;
        }
        camera.position.set(target.x + r * Math.sin(az), camera.position.y, target.z + r * Math.cos(az));
        controlsRef.current?.update();
        invalidate();
      }
      return;
    }

    const t = Math.min(1, delta * 6);
    camera.position.lerp(targetPose.current.pos, t);

    if (controlsRef.current) {
      controlsRef.current.target.lerp(targetPose.current.target, t);
      controlsRef.current.update();
    } else {
      camera.lookAt(targetPose.current.target);
    }

    if (camera.position.distanceTo(targetPose.current.pos) < 0.005) {
      camera.position.copy(targetPose.current.pos);
      if (controlsRef.current) {
        controlsRef.current.target.copy(targetPose.current.target);
        controlsRef.current.update();
      }
      isTransitioning.current = false;
    }

    invalidate();
  });

  useInvalidateOn(interactive);

  return (
    <OrbitControls
      ref={controlsRef}
      enabled={interactive}
      enablePan={interactive}
      screenSpacePanning
      mouseButtons={{ LEFT: THREE.MOUSE.ROTATE, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.PAN }}
      touches={{ ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_PAN }}
      enableZoom={interactive}
      zoomSpeed={0.8}
      minDistance={baseDist * 0.4}
      maxDistance={baseDist * 1.8}
      minPolarAngle={Math.PI * 0.15}
      maxPolarAngle={Math.PI * 0.85}
      minAzimuthAngle={-Math.PI * 0.35}
      maxAzimuthAngle={Math.PI * 0.35}
      dampingFactor={0.05}
      onStart={() => {
        // touch-hold, drag or wheel: stop the idle motion and let the user rotate/zoom freely
        autoRotate.current = false;
      }}
      onChange={() => {
        // keep panning inside the plate area so it can't be dragged out of view
        const c = controlsRef.current;
        if (c) {
          const t: THREE.Vector3 = c.target;
          const limX = (layout.w / 2) * 0.9;
          const limY = (layout.h / 2) * 0.9;
          const dx = THREE.MathUtils.clamp(t.x, -limX, limX) - t.x;
          const dy = THREE.MathUtils.clamp(t.y, -limY, limY) - t.y;
          if (dx || dy) {
            t.x += dx;
            t.y += dy;
            camera.position.x += dx;
            camera.position.y += dy;
          }
        }
        invalidate();
      }}
    />
  );
}
