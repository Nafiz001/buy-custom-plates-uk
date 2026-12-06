import { create } from 'zustand';
import { getMaxCharacters } from '../lib/getMaxCharacters';
import { isHexSize } from '../lib/sizeLabels';
import { parseUkRegistration } from '../lib/ukPlateFormat';
import {
  AccessoryKey,
  BadgeType,
  BorderConfig,
  FreeKitConfig,
  Legality,
  PlateAmount,
  PlateState,
  PlateStyle,
  SizeValue,
} from '../lib/types';

export interface PlateStore extends PlateState {
  setRegNumber: (val: string) => void;
  setPlateAmount: (amount: PlateAmount) => void;
  setFrontSize: (size: SizeValue) => void;
  setRearSize: (size: SizeValue) => void;
  setSingleSize: (size: SizeValue) => void;
  setPlateStyle: (style: PlateStyle) => void;
  setLegality: (legality: Legality) => void;
  setBadge: (badge: BadgeType) => void;
  setBorder: (border: Partial<BorderConfig>) => void;
  setFreeKit: (kit: Partial<FreeKitConfig>) => void;
  setAccessories: (update: AccessoryKey[] | ((prev: AccessoryKey[]) => AccessoryKey[])) => void;
  setLetterSpacing: (spacing: number) => void;
  reset: () => void;
  init: (initial?: Partial<PlateState>) => void;
}

export const INITIAL_STATE: PlateState = {
  freeKit: {
    pads: true,
    screws: false,
  },
  accessories: [],
  regNumber: 'YOUR REG',
  plateAmount: 'both',
  frontSize: '8',
  rearSize: '8',
  plateStyle: '3D',
  legality: '',
  letterSpacing: 0,
  badge: 'none',
  border: {
    borderSelected: false,
    borderColor: 'none',
    is4D: false,
  },
};

// Sizes that only exist for a rear plate.
const REAR_ONLY = (size: SizeValue) => size === 'oversized' || size === 'motorcycle_rear';

/** True when a plate that is actually part of the order is a hex plate. */
export function anyHexPlate(s: Pick<PlateState, 'plateAmount' | 'frontSize' | 'rearSize'>): boolean {
  if (s.plateAmount === 'front') return isHexSize(s.frontSize);
  if (s.plateAmount === 'rear') return isHexSize(s.rearSize);
  return isHexSize(s.frontSize) || isHexSize(s.rearSize);
}

function normalize(s: PlateState): PlateState {
  const n = { ...s };
  if (REAR_ONLY(n.frontSize)) n.frontSize = '8'; // oversized / motorcycle exist for the rear only
  if (n.plateAmount === 'front' && REAR_ONLY(n.rearSize)) n.rearSize = '8';
  if (anyHexPlate(n)) n.badge = 'none'; // no badge on hex plates (either plate being hex hides it)
  const limit = getMaxCharacters(n.plateAmount, n.frontSize, n.rearSize);
  n.regNumber = n.regNumber.slice(0, limit);
  return n;
}

export const usePlateStore = create<PlateStore>((set) => ({
  ...INITIAL_STATE,

  setRegNumber: (val: string) => {
    set((state) => {
      const limit = getMaxCharacters(state.plateAmount, state.frontSize, state.rearSize);
      return { regNumber: val.toUpperCase().slice(0, limit) };
    });
  },

  setPlateAmount: (amount: PlateAmount) => {
    set((state) => {
      let frontSize = state.frontSize;
      let rearSize = state.rearSize;

      if (amount === 'front') {
        rearSize = frontSize;
      } else if (amount === 'rear') {
        if (!REAR_ONLY(rearSize)) frontSize = rearSize;
      }

      return normalize({ ...state, plateAmount: amount, frontSize, rearSize });
    });
  },

  // Front and rear sizes (including hex) are independent: changing one never touches the other.
  setFrontSize: (size: SizeValue) => {
    set((state) => normalize({ ...state, frontSize: size }));
  },

  setRearSize: (size: SizeValue) => {
    set((state) => normalize({ ...state, rearSize: size }));
  },

  setSingleSize: (size: SizeValue) => {
    set((state) => {
      if (REAR_ONLY(size)) {
        return normalize({ ...state, rearSize: size, frontSize: '8' });
      }
      return normalize({ ...state, frontSize: size, rearSize: size });
    });
  },

  setPlateStyle: (style: PlateStyle) => {
    set(() => ({ plateStyle: style }));
  },

  setLegality: (legality: Legality) => {
    set((state) => {
      let regNumber = state.regNumber;
      if (legality === 'legal' && regNumber && regNumber !== 'YOUR REG') {
        const parsed = parseUkRegistration(regNumber, true);
        if (parsed.isRecognized) {
          regNumber = parsed.formatted;
        }
      }
      return {
        ...state,
        legality,
        regNumber,
        ...(legality === 'legal' ? { letterSpacing: 0 } : {}),
      };
    });
  },

  setBadge: (badge: BadgeType) => {
    set((state) => normalize({ ...state, badge }));
  },

  setBorder: (border: Partial<BorderConfig>) => {
    set((state) => ({
      ...state,
      border: { ...state.border, ...border },
    }));
  },

  setFreeKit: (kit: Partial<FreeKitConfig>) => {
    set((state) => ({
      ...state,
      freeKit: { ...state.freeKit, ...kit },
    }));
  },

  setAccessories: (update) => {
    set((state) => ({
      ...state,
      accessories: typeof update === 'function' ? update(state.accessories) : update,
    }));
  },

  setLetterSpacing: (spacing: number) => {
    set({ letterSpacing: spacing });
  },

  reset: () => {
    set(INITIAL_STATE);
  },

  init: (initial?: Partial<PlateState>) => {
    set(() => normalize({ ...INITIAL_STATE, ...initial }));
  },
}));
