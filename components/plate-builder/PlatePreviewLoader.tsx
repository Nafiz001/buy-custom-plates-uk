'use client';
import dynamic from 'next/dynamic';
import { useEffect, useRef } from 'react';
import { FlatPreview } from './FlatPreview';
import { useSceneStatus } from './hooks/useSceneStatus';
import { s2PreviewCardStyle } from './builderStyles';

function PreviewSkeleton() {
  return (
    <div className="bld-stage glass" style={s2PreviewCardStyle}>
      <div className="bld-canvas bld-skeleton">
        <span className="bld-skel-plate" />
        <span className="bld-skel-plate bld-skel-yellow" />
      </div>
    </div>
  );
}

const Preview3D = dynamic(() => import('./PlatePreview3D'), {
  ssr: false,
  loading: () => <PreviewSkeleton />,
});

export function PlatePreviewLoader() {
  const status = useSceneStatus((s) => s.status);
  const setStatus = useSceneStatus((s) => s.set);
  const retries = useRef<number[]>([]);

  // The 2D fallback has no canvas, so nothing can report that WebGL came back. After a lost
  // context, try a fresh 3D canvas again (up to 3 times in 30s) before staying on the fallback.
  useEffect(() => {
    if (status !== 'lost') return;
    const now = Date.now();
    retries.current = retries.current.filter((t) => now - t < 30000);
    if (retries.current.length >= 3) return;
    const id = setTimeout(() => {
      retries.current.push(Date.now());
      setStatus('ready');
    }, 700);
    return () => clearTimeout(id);
  }, [status, setStatus]);

  if (status === 'failed' || status === 'lost') {
    return <FlatPreview />;
  }

  return <Preview3D />;
}
