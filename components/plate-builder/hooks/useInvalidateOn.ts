import { useThree } from '@react-three/fiber';
import { useEffect } from 'react';

export function useInvalidateOn(...deps: unknown[]) {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    invalidate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, invalidate]);
}
