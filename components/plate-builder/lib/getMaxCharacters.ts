import { PlateAmount, SizeValue } from './types';

// Short blanks are named by the letters and digits they hold; the group space does not count.
function shortCharacters(size: SizeValue): number | null {
  const n = size.match(/^(?:hex_v\d_)?([3-7])$/)?.[1];
  return n ? Number(n) : null;
}

// Longest registration including its space ("AB12 CDE" is 8).
function sizeLimit(size: SizeValue): number {
  const n = shortCharacters(size);
  return n ? Math.min(n + 1, 8) : 8;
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

/** Trims a registration to what the chosen plate or plates can carry. */
export function clampRegistration(value: string, amount: PlateAmount, frontSize: SizeValue, rearSize: SizeValue): string {
  const sizes = amount === 'front' ? [frontSize] : amount === 'rear' ? [rearSize] : [frontSize, rearSize];
  let characters = Math.min(...sizes.map((s) => shortCharacters(s) ?? 8));
  let out = '';
  for (const ch of value.slice(0, getMaxCharacters(amount, frontSize, rearSize))) {
    if (ch !== ' ' && characters-- <= 0) break;
    out += ch;
  }
  return out;
}
