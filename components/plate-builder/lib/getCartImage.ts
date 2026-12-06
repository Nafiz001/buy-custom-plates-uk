import { exportFlatImage } from './exportFlatImage';
import { PlateState } from './types';

export const exportHandle: { current: (() => string) | null } = { current: null };

export async function getCartImage(
  state: PlateState,
  sceneStatus: string = 'ready'
): Promise<string | null> {
  try {
    if (sceneStatus === 'ready' && exportHandle.current) {
      const img = exportHandle.current();
      if (img && img.length > 1000) return img;
    }
  } catch (e) {
    console.warn('3D export failed, falling back to flat render:', e);
  }

  try {
    return await exportFlatImage(state);
  } catch (e) {
    console.error('Flat export failed:', e);
    return null;
  }
}
