'use client';
import { Environment, Lightformer } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import { useEffect } from 'react';
import * as THREE from 'three';
import { usePerfTier } from '../hooks/usePerfTier';
import {
  DEFAULT_REFERENCE_LIGHTING,
  REFERENCE_POINT_POSITION,
  REFERENCE_SPOT_POSITIONS,
  ReferenceLighting,
  SHADOW_LIGHT,
  ToneMapping,
} from '../lib/lighting';

const TONE_MAPPING: Record<ToneMapping, THREE.ToneMapping> = {
  ACES: THREE.ACESFilmicToneMapping,
  AgX: THREE.AgXToneMapping,
  Neutral: THREE.NeutralToneMapping,
  None: THREE.NoToneMapping,
};

function useToneMapping(toneMapping: ToneMapping, exposure: number) {
  const { gl, invalidate } = useThree();
  useEffect(() => {
    gl.toneMapping = TONE_MAPPING[toneMapping];
    gl.toneMappingExposure = exposure;
    invalidate();
  }, [gl, invalidate, toneMapping, exposure]);
}

// Faint softboxes so the glossy flat tops (4D, bevel, ghost floor) have something to reflect.
function StudioEnvironment({ intensity }: { intensity: number }) {
  if (intensity <= 0) return null;
  return (
    <Environment resolution={512} frames={1} environmentIntensity={intensity}>
      <Lightformer
        form="rect"
        intensity={1.5}
        color="#ffffff"
        position={[6.0, 5.0, 7.0]}
        rotation={[-0.3, -0.6, 0]}
        scale={[5, 6, 1]}
      />
      <Lightformer
        form="rect"
        intensity={1.4}
        color="#ffffff"
        position={[0, 7.0, 5.0]}
        rotation={[-0.7, 0, 0]}
        scale={[14, 2.5, 1]}
      />
      <Lightformer
        form="rect"
        intensity={0.5}
        color="#ffffff"
        position={[-6.0, 2.0, 6.0]}
        rotation={[0.1, 0.6, 0]}
        scale={[4, 5, 1]}
      />
    </Environment>
  );
}

// Matches the reference builder: weak ambient, one point light behind, six wide spots (two of
// them grazing from the far left and right so the letter edges catch light), no shadows.
function ReferenceRig({ config }: { config: ReferenceLighting }) {
  useToneMapping(config.toneMapping, config.exposure);
  return (
    <>
      <ambientLight color="#ffffff" intensity={config.ambient} />
      <pointLight
        color="#ffffff"
        intensity={config.pointIntensity}
        distance={0}
        decay={0.1}
        position={REFERENCE_POINT_POSITION}
      />
      {REFERENCE_SPOT_POSITIONS.map((pos, i) => (
        <spotLight
          key={i}
          color="#ffffff"
          intensity={config.spotIntensity}
          distance={0}
          angle={Math.PI / 2}
          penumbra={config.penumbra}
          decay={0.2}
          position={pos}
        />
      ))}
      <StudioEnvironment intensity={config.envIntensity} />
    </>
  );
}

function ShadowLight() {
  const tier = usePerfTier();
  const size = SHADOW_LIGHT.mapSize[tier];
  return (
    <directionalLight
      key={size}
      position={SHADOW_LIGHT.position}
      intensity={0.001}
      castShadow
      shadow-mapSize={[size, size]}
      shadow-bias={SHADOW_LIGHT.bias}
      shadow-normalBias={SHADOW_LIGHT.normalBias}
      shadow-radius={SHADOW_LIGHT.radius}
      shadow-camera-left={-4}
      shadow-camera-right={4}
      shadow-camera-top={4}
      shadow-camera-bottom={-4}
      shadow-camera-near={1}
      shadow-camera-far={25}
    />
  );
}

export function Studio() {
  return (
    <>
      <ReferenceRig config={DEFAULT_REFERENCE_LIGHTING} />
      <ShadowLight />
    </>
  );
}
