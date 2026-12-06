import { useSyncExternalStore } from 'react';

const sub = (cb: () => void) => {
  if (typeof window === 'undefined' || !window.matchMedia) return () => {};
  const m = window.matchMedia('(max-width: 1023px)');
  m.addEventListener('change', cb);
  return () => m.removeEventListener('change', cb);
};

export const useIsMobile = () =>
  useSyncExternalStore(
    sub,
    () =>
      typeof window !== 'undefined' &&
      !!window.matchMedia?.('(max-width: 1023px)').matches,
    () => false
  );
