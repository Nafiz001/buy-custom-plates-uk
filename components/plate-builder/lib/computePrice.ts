import { platePrices } from './platePrices';
import { isHexSize, isJapaneseImportSize, isMotorcycleRearSize, isOversizedSize } from './sizeLabels';
import { ACCESSORY_OPTIONS, AccessoryKey, BadgeType, PlateAmount, PlateStyle, SizeValue } from './types';

export interface PriceArgs {
  style: PlateStyle;
  amount: PlateAmount;
  frontSize: SizeValue;
  rearSize: SizeValue;
  badge: BadgeType;
  border?: {
    borderSelected: boolean;
    borderColor: string;
    is4D?: boolean;
  };
  accessories?: AccessoryKey[];
}

export interface PriceResult {
  total: number;
  base: number;
  addition: number;
  unit: number;
}

// Mirrors the live site / backend pricing (parity guide, section 3).
export function computePrice(args: PriceArgs): PriceResult {
  const { style, amount, frontSize, rearSize, badge, border, accessories = [] } = args;
  const priceEntry = platePrices[style];
  if (!priceEntry) {
    return { total: 0, base: 0, addition: 0, unit: 0 };
  }

  let priceAddition = 0;
  let basePrice = 0;
  let totalPrice = 0;
  let singlePrice = 0;

  const isShortPlateSize = (size: string) =>
    size !== '8' &&
    !isOversizedSize(size) &&
    !isHexSize(size) &&
    !isJapaneseImportSize(size) &&
    !isMotorcycleRearSize(size);

  const isSingle = amount === 'front' || amount === 'rear';
  const activeAddOns = priceEntry.addOns;
  const isBevel = style === 'Bevel/Retro';
  const motorcyclePrice = priceEntry.motorcycleRearBasePrice ?? 20;

  const isFrontHex = isHexSize(frontSize);
  const isRearHex = isHexSize(rearSize);
  const isHex =
    amount === 'front' ? isFrontHex : amount === 'rear' ? isRearHex : isFrontHex || isRearHex;

  const isRearMotorcycle = isMotorcycleRearSize(rearSize);
  const isSingleMotorcycle = amount === 'rear' && isRearMotorcycle;
  const isBothWithMotorcycle = amount === 'both' && isRearMotorcycle;

  // 1. Paid accessories
  accessories.forEach((key) => {
    const item = ACCESSORY_OPTIONS.find((a) => a.value === key);
    priceAddition += item ? item.price : 5;
  });

  // 2. Motorcycle rear paths
  if (isSingleMotorcycle) {
    basePrice = motorcyclePrice;
    if (badge !== 'none') {
      priceAddition += activeAddOns.badgeSingle;
    }
    if (border?.is4D) {
      priceAddition += 4.45;
    }
    totalPrice = basePrice + priceAddition;
    singlePrice = totalPrice;
  } else if (isBothWithMotorcycle) {
    const frontSingleBase = isBevel
      ? isFrontHex
        ? (priceEntry.singleHexBasePrice ?? priceEntry.singleBasePrice ?? 29.95)
        : (priceEntry.singleBasePrice ?? 29.95)
      : Number((Math.ceil(priceEntry.bothBasePrice / 2) - 0.55).toFixed(2));

    basePrice = Number((frontSingleBase + motorcyclePrice).toFixed(2));

    if (!isBevel && isFrontHex) {
      priceAddition += activeAddOns.hexSingle;
    }
    if (isShortPlateSize(frontSize)) {
      priceAddition += activeAddOns.shortPlateSingle;
    }
    if (isJapaneseImportSize(frontSize)) {
      priceAddition += activeAddOns.japaneseImportSingle ?? activeAddOns.oversizedRear;
    }
    if (badge !== 'none') {
      priceAddition += activeAddOns.badgeBoth;
    }
    if (border?.is4D) {
      priceAddition += 4.45;
    }
    totalPrice = basePrice + priceAddition;
    singlePrice = motorcyclePrice;
  } else {
    // 3. Standard path
    basePrice = priceEntry.bothBasePrice;

    // Hex add-on: £7.50 per hex plate (both = £15, single = £7.50).
    // The oversized hex bundle (hex rear with a standard front) is listed at the full £15.
    if (amount === 'both' && isOversizedSize(rearSize) && isRearHex) {
      priceAddition += activeAddOns.shortPlateBoth + 5;
    } else if (!isBevel) {
      if (amount === 'both') {
        if (isFrontHex && isRearHex) {
          priceAddition += activeAddOns.hexBoth; // 15
        } else if (isFrontHex || isRearHex) {
          priceAddition += activeAddOns.hexSingle; // 7.5
        }
      } else if (isHex) {
        priceAddition += activeAddOns.hexSingle; // 7.5
      }
    } else {
      // Bevel hex add-on
      if (amount === 'both') {
        if (isFrontHex && isRearHex) {
          priceAddition += 15;
        } else if (isFrontHex || isRearHex) {
          priceAddition += 7.5;
        }
      } else if (isHex) {
        priceAddition += 7.5;
      }
    }

    // Short plate add-on: £5.00 per short plate (both short = £10, 1 short = £5)
    if (amount === 'both') {
      if (isShortPlateSize(frontSize) && isShortPlateSize(rearSize)) {
        priceAddition += activeAddOns.shortPlateBoth; // 10
      } else if (isShortPlateSize(frontSize) || isShortPlateSize(rearSize)) {
        priceAddition += activeAddOns.shortPlateSingle; // 5
      }
    } else if (isSingle && (isShortPlateSize(frontSize) || isShortPlateSize(rearSize))) {
      priceAddition += activeAddOns.shortPlateSingle; // 5
    }

    if (amount === 'both' && isOversizedSize(rearSize)) {
      priceAddition += activeAddOns.oversizedRear;
    }
    if (isSingle && isOversizedSize(rearSize)) {
      priceAddition += activeAddOns.oversizedRear;
    }

    // Japanese import add-ons
    const japaneseImportPlateCount =
      ((amount === 'both' || amount === 'front') && isJapaneseImportSize(frontSize) ? 1 : 0) +
      ((amount === 'both' || amount === 'rear') && isJapaneseImportSize(rearSize) ? 1 : 0);

    // A matching Japanese import pair has its own list price.
    priceAddition +=
      japaneseImportPlateCount === 2 && priceEntry.japaneseImportBothBasePrice
        ? Number((priceEntry.japaneseImportBothBasePrice - priceEntry.bothBasePrice).toFixed(2))
        : japaneseImportPlateCount * (activeAddOns.japaneseImportSingle ?? activeAddOns.oversizedRear);

    if (badge !== 'none') {
      priceAddition += isSingle ? activeAddOns.badgeSingle : activeAddOns.badgeBoth;
    }

    if (border?.is4D) {
      priceAddition += 4.45;
    }

    const singleBase = priceEntry.singleBasePrice ?? Number((Math.ceil(basePrice / 2) - 0.55).toFixed(2));

    if (isSingle) {
      totalPrice = Number((singleBase + priceAddition).toFixed(2));
      singlePrice = totalPrice;
    } else {
      totalPrice = Number((basePrice + priceAddition).toFixed(2));
      const singleAdd = Number((priceAddition / 2).toFixed(2));
      singlePrice = Number((singleBase + singleAdd).toFixed(2));
    }
  }

  return {
    total: Number(totalPrice.toFixed(2)),
    base: Number(basePrice.toFixed(2)),
    addition: Number(priceAddition.toFixed(2)),
    unit: Number(singlePrice.toFixed(2)),
  };
}
