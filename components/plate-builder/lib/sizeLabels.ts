import { JAPANESE_IMPORT_SIZE, MOTORCYCLE_REAR_SIZE, SizeValue } from './types';

export const FRONT_SIZE_OPTIONS: { value: SizeValue; label: string }[] = [
  { value: '3', label: 'Short 3 Digit - 226x111' },
  { value: '4', label: 'Short 4 Digit - 287x111' },
  { value: '5', label: 'Short 5 Digit - 348x111' },
  { value: '6', label: 'Short 6 Digit - 409x111' },
  { value: '7', label: 'Short 7 Digit - 470x111' },
  { value: '8', label: 'Standard Size - 520x111' },
  { value: 'hex_v1', label: 'Hex V1 - 520x111' },
  { value: 'hex_v2', label: 'Hex V2 - 520x111' },
  { value: JAPANESE_IMPORT_SIZE, label: 'Japanese Import - 300x150' },
];

export const REAR_SIZE_OPTIONS: { value: SizeValue; label: string }[] = [
  ...FRONT_SIZE_OPTIONS,
  { value: 'oversized', label: 'Oversized - 533x152' },
  { value: MOTORCYCLE_REAR_SIZE, label: 'Motorcycle Rear - 205x160' },
];

// kept for older imports
export const SIZE_OPTIONS = FRONT_SIZE_OPTIONS;

export const isHexSize = (size: string): boolean => size === 'hex_v1' || size === 'hex_v2';
export const isJapaneseImportSize = (size: string): boolean => size === JAPANESE_IMPORT_SIZE;
export const isMotorcycleRearSize = (size: string): boolean => size === MOTORCYCLE_REAR_SIZE;
// Japanese import and motorcycle plates are two-line plates (text splits at the first space).
export const isTwoLineSize = (size: string): boolean =>
  isJapaneseImportSize(size) || isMotorcycleRearSize(size);

export function isNonNumericPlateSize(size: string): boolean {
  return size === 'oversized' || isHexSize(size) || isTwoLineSize(size);
}

export function formatSizeLabel(size: SizeValue | string): string {
  const match = REAR_SIZE_OPTIONS.find((o) => o.value === size);
  return match ? match.label : 'Standard Size - 520x111';
}

// Backend `plate_size` value.
export function formatSingleSizeValue(size: SizeValue | string): string {
  if (size === 'oversized') return 'oversized';
  if (size === 'hex_v1') return 'hex';
  if (size === 'hex_v2') return 'hex_v2';
  if (isJapaneseImportSize(size)) return JAPANESE_IMPORT_SIZE;
  if (isMotorcycleRearSize(size)) return MOTORCYCLE_REAR_SIZE;
  const n = Number(size);
  return n === 8 ? 'standard' : `short${n}`;
}
