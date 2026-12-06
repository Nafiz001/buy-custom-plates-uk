import { Font, FontLoader } from 'three-stdlib';

let fontPromise: Promise<Font> | null = null;
let cachedFont: Font | null = null;

export async function loadPlateFont(): Promise<Font> {
  if (cachedFont) return cachedFont;
  if (!fontPromise) {
    fontPromise = new Promise<Font>((resolve, reject) => {
      const loader = new FontLoader();
      loader.load(
        '/fonts/plate.typeface.json?v=3',
        (font) => {
          cachedFont = font;
          resolve(font);
        },
        undefined,
        (err) => {
          console.error('Failed to load 3D plate font:', err);
          reject(err);
        }
      );
    });
  }
  return fontPromise;
}

export function getCachedPlateFont(): Font | null {
  return cachedFont;
}
