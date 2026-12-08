import { anyHexPlate } from '../hooks/usePlateStore';
import { PriceResult } from './computePrice';
import { formatSingleSizeValue, formatSizeLabel, isOversizedSize } from './sizeLabels';
import { PlateState } from './types';
import { parseUkRegistration } from './ukPlateFormat';

export function activeSize(state: PlateState) {
  if (state.plateAmount === 'rear') return state.rearSize;
  return state.frontSize;
}

// Builds the object the backend expects (backend/lib/plateSchema.js), as in the parity guide.
export function buildCartProduct(state: PlateState, pricing: PriceResult) {
  // 1. Map the style to the backend enum value
  const plateTypeMap: Record<string, string> = {
    '4D': '4D_3mm',
    '4D 3mm': '4D_3mm',
    '4D Gel': '4D_Gel',
    '4D + Gel (5D)': '4D + Gel (5D)',
    '5D (4D+Gel)': '4D + Gel (5D)',
    'Bevel/Retro': 'Bevel/Retro',
    Ghost: 'Ghost',
    '2D': '2D',
    '3D': '3D',
  };
  const plateType = plateTypeMap[state.plateStyle] || state.plateStyle;

  // 2. Build the 3D effects payload
  const effects =
    state.plateStyle !== '2D'
      ? {
          gel3d:
            state.plateStyle === '3D' ||
            state.plateStyle === '4D Gel' ||
            state.plateStyle === '4D + Gel (5D)',
          raised4d:
            state.plateStyle === '4D' ||
            state.plateStyle === '4D Gel' ||
            state.plateStyle === '4D + Gel (5D)',
        }
      : {};

  const parsedReg = parseUkRegistration(state.regNumber, state.legality === 'legal');
  const finalText =
    state.legality === 'legal' && parsedReg.isRecognized
      ? parsedReg.formatted
      : state.regNumber.toUpperCase();

  return {
    plate_config: {
      plate_type: plateType,
      text: finalText,
      legal_type: state.legality === 'legal' ? 'road_legal' : 'show_only',
      registration_format: parsedReg.formatType,
      registration_format_label: parsedReg.formatLabel,
      plate_size:
        state.plateAmount === 'rear'
          ? formatSingleSizeValue(state.rearSize)
          : formatSingleSizeValue(state.frontSize),
      front_plate_size: formatSizeLabel(state.frontSize),
      rear_plate_size: formatSizeLabel(state.rearSize),
      rear_plate_extra_fee:
        (state.plateAmount === 'both' || state.plateAmount === 'rear') &&
        isOversizedSize(state.rearSize)
          ? 5
          : 0,
      sides: state.plateAmount,
      effects,
      border: {
        borderSelected: state.border.borderSelected,
        borderColor: state.border.borderColor,
        is4D: state.border.is4D || false,
      },
      style: state.plateStyle, // the backend takes '4D' and '4D + Gel (5D)' as they are
      customSpacing: {
        enabled: state.legality === 'legal' ? false : true,
        spacing: state.letterSpacing,
      },
      hexPlate: anyHexPlate(state),
      badge: state.badge,
      freeKit: {
        pads: state.freeKit.pads,
        screws: state.freeKit.screws,
      },
      accessories: state.accessories || [],
      pricing_breakdown: {
        base: pricing.base,
        additionPrice: pricing.addition,
        total: pricing.total,
        unitPrice: pricing.unit,
      },
      fQuantity: state.plateAmount === 'both' || state.plateAmount === 'front' ? 1 : 0,
      rQuantity: state.plateAmount === 'both' || state.plateAmount === 'rear' ? 1 : 0,
      cartPrice: pricing.total,
      total: pricing.total,
    },
  };
}
