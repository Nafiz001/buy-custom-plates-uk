export const PLATE_STYLES = [
  '2D',
  '3D',
  '4D',
  '4D Gel',
  '4D + Gel (5D)',
  'Bevel/Retro',
  'Ghost',
] as const;
export type PlateStyle = typeof PLATE_STYLES[number];
export const isPlateStyle = (v: unknown): v is PlateStyle =>
  typeof v === 'string' && (PLATE_STYLES as readonly string[]).includes(v);

export const BADGES = ['none', 'uk', 'uk-3d', 'uk-ev', 'sco', 'eng', 'wls', 'ev'] as const;
export type BadgeType = typeof BADGES[number];
export const isBadge = (v: unknown): v is BadgeType =>
  typeof v === 'string' && (BADGES as readonly string[]).includes(v);

export type PlateAmount = 'both' | 'front' | 'rear';
export type Legality = '' | 'legal' | 'show plate' | 'road_legal' | 'show_only';
export const JAPANESE_IMPORT_SIZE = 'japanese_import';
export const MOTORCYCLE_REAR_SIZE = 'motorcycle_rear';

export type NumericSize = '3' | '4' | '5' | '6' | '7' | '8';
export type HexSize = 'hex_v1' | 'hex_v2';
export type ShortHexSize = `${HexSize}_${'3' | '4' | '5' | '6' | '7'}`;
export type OversizedHexSize = `oversized_${HexSize}`;
export type SpecialSize = 'oversized' | typeof JAPANESE_IMPORT_SIZE | typeof MOTORCYCLE_REAR_SIZE;
export type SizeValue = NumericSize | HexSize | ShortHexSize | OversizedHexSize | SpecialSize;
export type Side = 'front' | 'rear';

export interface BorderConfig {
  borderSelected: boolean;
  borderColor: string;
  is4D?: boolean;
}

// Free fixing kit and paid accessories are two separate things in the backend schema.
export interface FreeKitConfig {
  pads: boolean;
  screws: boolean;
}

export const ACCESSORY_OPTIONS = [
  { value: 'sticky_pads', label: 'Pack of 6 Sticky Pads', price: 1.99, inStock: true },
  { value: 'velcro', label: 'Velcro Plate Holders', price: 5, inStock: false },
  { value: 'magnetic', label: 'Magnetic Screw-On Holders', price: 5, inStock: false },
  { value: 'air_freshener', label: 'TurboJet Air Freshener', price: 5, inStock: false },
  { value: 'audi_clips', label: 'Audi Honeycomb Grille Plate Holder Clips', price: 5, inStock: false },
] as const;

export type AccessoryKey = (typeof ACCESSORY_OPTIONS)[number]['value'];

export interface PlateState {
  freeKit: FreeKitConfig;
  accessories: AccessoryKey[];
  regNumber: string;
  plateAmount: PlateAmount;
  frontSize: SizeValue;
  rearSize: SizeValue;
  plateStyle: PlateStyle;
  legality: Legality;
  letterSpacing: number;
  badge: BadgeType;
  border: BorderConfig;
  customSpacing?: {
    enabled: boolean;
    spacing: number;
  };
}
