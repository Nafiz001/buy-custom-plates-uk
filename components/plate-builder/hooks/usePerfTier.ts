import { useEffect, useState } from 'react';

export type PerfTier = 'high' | 'medium' | 'low';

export function pickTier(): PerfTier {
  if (typeof navigator === 'undefined') return 'medium';
  const mem = (navigator as any).deviceMemory as number | undefined;
  const cores = navigator.hardwareConcurrency ?? 4;
  if (mem !== undefined && (mem <= 2 || cores <= 4)) return 'low';
  if (mem !== undefined && mem >= 8 && cores >= 8) return 'high';
  return 'medium';
}

export function usePerfTier(): PerfTier {
  const [tier, setTier] = useState<PerfTier>('medium');
  useEffect(() => {
    setTier(pickTier());
  }, []);
  return tier;
}
