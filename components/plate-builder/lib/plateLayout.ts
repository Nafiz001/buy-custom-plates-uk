import { PLATE_MM, U } from './plateDimensions';
import { PlateAmount, Side, SizeValue } from './types';

const GAP_MM = 25;

export interface PlateLayoutItem {
  side: Side;
  size: SizeValue;
  y: number;
}

export interface PlateLayout {
  items: PlateLayoutItem[];
  w: number;
  h: number;
}

export function layoutPlates(
  amount: PlateAmount,
  front: SizeValue,
  rear: SizeValue
): PlateLayout {
  const f = PLATE_MM[front];
  const r = PLATE_MM[rear];

  if (amount === 'front') {
    return {
      items: [{ side: 'front', size: front, y: 0 }],
      w: f.w * U,
      h: f.h * U,
    };
  }

  if (amount === 'rear') {
    return {
      items: [{ side: 'rear', size: rear, y: 0 }],
      w: r.w * U,
      h: r.h * U,
    };
  }

  const H = (f.h + GAP_MM + r.h) * U; // front on top
  return {
    items: [
      { side: 'front', size: front, y: H / 2 - (f.h * U) / 2 },
      { side: 'rear', size: rear, y: -H / 2 + (r.h * U) / 2 },
    ],
    w: Math.max(f.w, r.w) * U,
    h: H,
  };
}
