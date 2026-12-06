'use client';
import { Canvas } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { usePerfTier } from './hooks/usePerfTier';
import { useSceneStatus } from './hooks/useSceneStatus';
import { PlateGestureHint } from './PlateGestureHint';
import { PlateScene } from './scene/PlateScene';
import { ViewportToolbar } from './ViewportToolbar';
import { s2PreviewCardStyle } from './builderStyles';

export default function PlatePreview3D() {
  const tier = usePerfTier();
  const setSceneStatus = useSceneStatus((s) => s.set);

  // A canvas that is being torn down (mobile/desktop layout switch, hot reload) always fires a
  // late "context lost" event. It must not flip the shared status, or the whole preview drops to
  // the 2D fallback while a healthy new canvas is on screen.
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  return (
    <div className="bld-stage glass select-none" style={s2PreviewCardStyle}>
      <div className="bld-canvas">
        <Canvas
          shadows="percentage"
          frameloop="demand"
          dpr={tier === 'high' ? [1, 2] : [1, 1.5]}
          gl={{
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance',
            preserveDrawingBuffer: true,
          }}
          camera={{ fov: 30 }}
          onCreated={({ gl }) => {
            gl.outputColorSpace = THREE.SRGBColorSpace;
            gl.domElement.addEventListener('webglcontextlost', (e) => {
              e.preventDefault();
              if (alive.current) setSceneStatus('lost');
            });
            gl.domElement.addEventListener('webglcontextrestored', () => {
              if (alive.current) setSceneStatus('ready');
            });
          }}
        >
          <PlateScene />
        </Canvas>
      </div>
      <div className="bld-stage-foot">
        <PlateGestureHint />
        <ViewportToolbar />
      </div>
    </div>
  );
}
