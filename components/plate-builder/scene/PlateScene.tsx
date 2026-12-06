'use client';
import { useThree } from '@react-three/fiber';
import { useEffect, useMemo } from 'react';
import { useInvalidateOn } from '../hooks/useInvalidateOn';
import { usePlateStore } from '../hooks/usePlateStore';
import { useSceneStatus } from '../hooks/useSceneStatus';
import { exportPlateImage } from '../lib/exportPlateImage';
import { exportHandle } from '../lib/getCartImage';
import { layoutPlates } from '../lib/plateLayout';
import { isHexSize } from '../lib/sizeLabels';
import { CameraRig } from './CameraRig';
import { Plate } from './Plate';
import { Studio } from './Studio';
import type { PlateState } from '../lib/types';

/** Settings for a display-only preview that must not touch the shared builder store */
export type PlateSceneConfig = Pick<
  PlateState,
  'regNumber' | 'plateAmount' | 'frontSize' | 'rearSize' | 'plateStyle' | 'legality' | 'badge'
> & { border: boolean };

export function PlateScene({
  interactive = true,
  config,
}: {
  interactive?: boolean;
  config?: PlateSceneConfig;
}) {
  const standalone = !!config;
  const { gl, scene, invalidate } = useThree();
  const setSceneStatus = useSceneStatus((s) => s.set);

  const stored = {
    regNumber: usePlateStore((s) => s.regNumber),
    plateAmount: usePlateStore((s) => s.plateAmount),
    frontSize: usePlateStore((s) => s.frontSize),
    rearSize: usePlateStore((s) => s.rearSize),
    plateStyle: usePlateStore((s) => s.plateStyle),
    legality: usePlateStore((s) => s.legality),
    badge: usePlateStore((s) => s.badge),
    border: usePlateStore((s) => s.border.borderSelected),
  };
  const stored4D = usePlateStore((s) => !!s.border.is4D);
  const { regNumber, plateAmount, frontSize, rearSize, plateStyle, legality, badge, border } =
    config ?? stored;
  const border4D = config ? false : stored4D;

  const layout = useMemo(
    () => layoutPlates(plateAmount, frontSize, rearSize),
    [plateAmount, frontSize, rearSize]
  );

  useEffect(() => {
    // the cart image and fallback status belong to the main builder only
    if (standalone) return;
    exportHandle.current = () => {
      const s = usePlateStore.getState();
      const currentLayout = layoutPlates(s.plateAmount, s.frontSize, s.rearSize);
      return exportPlateImage(gl, scene, currentLayout, invalidate, 800);
    };

    setSceneStatus('ready');

    return () => {
      exportHandle.current = null;
    };
  }, [gl, scene, invalidate, setSceneStatus, standalone]);

  useInvalidateOn(
    regNumber,
    plateAmount,
    frontSize,
    rearSize,
    plateStyle,
    legality,
    badge,
    border,
    border4D,
    layout
  );

  return (
    <>
      <Studio />
      <CameraRig layout={layout} interactive={interactive} shared={!standalone} />
      <group position={[0, 0, 0]}>
        {layout.items.map((item) => (
          <Plate
            key={`${item.side}-${item.size}`}
            size={item.size}
            side={item.side}
            style={plateStyle}
            regNumber={regNumber}
            badge={badge}
            border={border}
            border4D={border4D}
            isHex={isHexSize(item.size)} // per plate: one hex plate never changes the other
            legality={legality}
            position={[0, item.y, 0]}
          />
        ))}
      </group>
    </>
  );
}
