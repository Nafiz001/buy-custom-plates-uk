import { PlateAmount, SizeValue } from './types';

function sizeLimit(size: SizeValue): number {
  const n = Number(size);
  if (!Number.isNaN(n) && n > 0) return n;
  return 7;
}

export function rearLimit(rearSize: SizeValue): number {
  return sizeLimit(rearSize);
}

export function getMaxCharacters(
  amount: PlateAmount,
  frontSize: SizeValue,
  rearSize: SizeValue
): number {
  // For a pair the registration has to fit the shorter plate, so choosing a short size cuts the registration
  // to that length (as in the standalone builder) instead of squeezing too many letters onto the short plate.
  if (amount === 'both') return Math.min(sizeLimit(frontSize), sizeLimit(rearSize));
  if (amount === 'front') return sizeLimit(frontSize);
  return sizeLimit(rearSize);
}
