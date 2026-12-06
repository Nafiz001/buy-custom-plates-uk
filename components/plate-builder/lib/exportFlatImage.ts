import { PLATE_MM } from './plateDimensions';
import { renderFaceCanvas } from './renderFaceCanvas';
import { isHexSize } from './sizeLabels';
import { PlateState } from './types';

export async function exportFlatImage(state: PlateState): Promise<string> {
  const scale = 2; // px per mm
  const canvas = document.createElement('canvas');

  const maxWmm =
    state.plateAmount === 'front'
      ? PLATE_MM[state.frontSize].w
      : state.plateAmount === 'rear'
      ? PLATE_MM[state.rearSize].w
      : Math.max(PLATE_MM[state.frontSize].w, PLATE_MM[state.rearSize].w);

  const totalHmm =
    state.plateAmount === 'front'
      ? PLATE_MM[state.frontSize].h
      : state.plateAmount === 'rear'
      ? PLATE_MM[state.rearSize].h
      : PLATE_MM[state.frontSize].h + 25 + PLATE_MM[state.rearSize].h;

  canvas.width = Math.round(maxWmm * scale);
  canvas.height = Math.round(totalHmm * scale);
  const ctx = canvas.getContext('2d')!;

  if (state.plateAmount === 'front' || state.plateAmount === 'both') {
    const frontCanvas = await renderFaceCanvas(
      {
        size: state.frontSize,
        side: 'front',
        badge: state.badge,
        border: state.border.borderSelected,
        isHex: isHexSize(state.frontSize),
        legality: state.legality,
        regNumber: state.regNumber,
        letterSpacing: state.letterSpacing,
      },
      { pxPerMm: scale, includeText: true }
    );
    const x = Math.round((canvas.width - frontCanvas.width) / 2);
    ctx.drawImage(frontCanvas, x, 0);
  }

  if (state.plateAmount === 'rear' || state.plateAmount === 'both') {
    const rearCanvas = await renderFaceCanvas(
      {
        size: state.rearSize,
        side: 'rear',
        badge: state.badge,
        border: state.border.borderSelected,
        isHex: isHexSize(state.rearSize),
        legality: state.legality,
        regNumber: state.regNumber,
        letterSpacing: state.letterSpacing,
      },
      { pxPerMm: scale, includeText: true }
    );
    const x = Math.round((canvas.width - rearCanvas.width) / 2);
    const y =
      state.plateAmount === 'both'
        ? Math.round((PLATE_MM[state.frontSize].h + 25) * scale)
        : 0;
    ctx.drawImage(rearCanvas, x, y);
  }

  return exportCompressedDataUrl(canvas);
}

function exportCompressedDataUrl(canvas: HTMLCanvasElement): string {
  try {
    const webp = canvas.toDataURL('image/webp', 0.8);
    if (webp.startsWith('data:image/webp') && webp.length > 50) {
      return webp;
    }
  } catch {}

  try {
    const jpeg = canvas.toDataURL('image/jpeg', 0.8);
    if (jpeg.startsWith('data:image/jpeg') && jpeg.length > 50) {
      return jpeg;
    }
  } catch {}

  return canvas.toDataURL('image/png');
}
