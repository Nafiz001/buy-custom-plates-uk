import { JAPANESE_IMPORT_SIZE, MOTORCYCLE_REAR_SIZE, SizeValue } from './types';

const SHORT_BLANKS = [['3', 226], ['4', 287], ['5', 348], ['6', 409], ['7', 470]] as const;
const SHORT_HEX_OPTIONS: { value: SizeValue; label: string }[] = (['v1', 'v2'] as const).flatMap((cut) =>
  SHORT_BLANKS.map(([n, w]) => ({ value: `hex_${cut}_${n}` as const, label: `Short Hex ${cut.toUpperCase()} ${n} Digit - ${w}x111` }))
);

export const FRONT_SIZE_OPTIONS: { value: SizeValue; label: string }[] = [
  { value: '3', label: 'Short 3 Digit - 226x111' },
  { value: '4', label: 'Short 4 Digit - 287x111' },
  { value: '5', label: 'Short 5 Digit - 348x111' },
  { value: '6', label: 'Short 6 Digit - 409x111' },
  { value: '7', label: 'Short 7 Digit - 470x111' },
  { value: '8', label: 'Standard Size - 520x111' },
  { value: 'hex_v1', label: 'Hex V1 - 520x111' },
  { value: 'hex_v2', label: 'Hex V2 - 520x111' },
  ...SHORT_HEX_OPTIONS,
  { value: JAPANESE_IMPORT_SIZE, label: 'Japanese Import - 330x152' },
];

export const REAR_SIZE_OPTIONS: { value: SizeValue; label: string }[] = [
  ...FRONT_SIZE_OPTIONS,
  { value: 'oversized', label: 'Oversized - 533x152' },
  { value: 'oversized_hex_v1', label: 'Oversized Hex V1 - 533x152' },
  { value: 'oversized_hex_v2', label: 'Oversized Hex V2 - 533x152' },
  { value: MOTORCYCLE_REAR_SIZE, label: 'Motorcycle Rear - 235x178' },
];

// kept for older imports
export const SIZE_OPTIONS = FRONT_SIZE_OPTIONS;

export const isHexSize = (size: string): boolean => size.includes('hex_v');
export const isHexV2Size = (size: string): boolean => size.includes('hex_v2');
export const isOversizedSize = (size: string): boolean => size.startsWith('oversized');
export const isJapaneseImportSize = (size: string): boolean => size === JAPANESE_IMPORT_SIZE;
export const isMotorcycleRearSize = (size: string): boolean => size === MOTORCYCLE_REAR_SIZE;
// Japanese import and motorcycle plates are two-line plates (text splits at the first space).
export const isTwoLineSize = (size: string): boolean =>
  isJapaneseImportSize(size) || isMotorcycleRearSize(size);

export function isNonNumericPlateSize(size: string): boolean {
  return isOversizedSize(size) || isHexSize(size) || isTwoLineSize(size);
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
  if (isOversizedSize(size)) return isHexV2Size(size) ? 'oversized_hex_v2' : 'oversized_hex';
  if (isHexSize(size)) return `short${size.slice(-1)}_${isHexV2Size(size) ? 'hex_v2' : 'hex'}`;
  if (isJapaneseImportSize(size)) return JAPANESE_IMPORT_SIZE;
  if (isMotorcycleRearSize(size)) return MOTORCYCLE_REAR_SIZE;
  const n = Number(size);
  return n === 8 ? 'standard' : `short${n}`;
}
