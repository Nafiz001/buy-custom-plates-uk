export interface PlatePriceEntry {
  bothBasePrice: number;
  bothHexBasePrice?: number;
  singleBasePrice?: number;
  singleHexBasePrice?: number;
  motorcycleRearBasePrice?: number;
  japaneseImportBothBasePrice?: number;
  addOns: {
    shortPlateBoth: number;
    shortPlateSingle: number;
    oversizedRear: number;
    japaneseImportSingle?: number;
    badgeBoth: number;
    badgeSingle: number;
    hexBoth: number;
    hexSingle: number;
  };
}

// Keyed by style name; the legacy aliases ('4D 3mm', '5D (4D+Gel)', '4D Gel') price like the live site.
export const platePrices: Record<string, PlatePriceEntry> = {
  '2D': {
    bothBasePrice: 24.95,
    motorcycleRearBasePrice: 20,
    japaneseImportBothBasePrice: 34.95,
    addOns: {
      shortPlateBoth: 10,
      shortPlateSingle: 5,
      oversizedRear: 5,
      japaneseImportSingle: 5,
      badgeBoth: 10,
      badgeSingle: 5,
      hexBoth: 15,
      hexSingle: 7.5,
    },
  },
  '3D': {
    bothBasePrice: 34.95,
    motorcycleRearBasePrice: 30,
    japaneseImportBothBasePrice: 39.95,
    addOns: {
      shortPlateBoth: 10,
      shortPlateSingle: 5,
      oversizedRear: 5,
      japaneseImportSingle: 2.5,
      badgeBoth: 10,
      badgeSingle: 5,
      hexBoth: 15,
      hexSingle: 7.5,
    },
  },
  '4D': {
    bothBasePrice: 34.95,
    motorcycleRearBasePrice: 30,
    japaneseImportBothBasePrice: 39.95,
    addOns: {
      shortPlateBoth: 10,
      shortPlateSingle: 5,
      oversizedRear: 5,
      japaneseImportSingle: 2.5,
      badgeBoth: 10,
      badgeSingle: 5,
      hexBoth: 15,
      hexSingle: 7.5,
    },
  },
  '4D 3mm': {
    bothBasePrice: 34.95,
    motorcycleRearBasePrice: 30,
    japaneseImportBothBasePrice: 39.95,
    addOns: {
      shortPlateBoth: 10,
      shortPlateSingle: 5,
      oversizedRear: 5,
      japaneseImportSingle: 2.5,
      badgeBoth: 10,
      badgeSingle: 5,
      hexBoth: 15,
      hexSingle: 7.5,
    },
  },
  'Bevel/Retro': {
    bothBasePrice: 59.95,
    bothHexBasePrice: 74.95,
    singleBasePrice: 29.95,
    singleHexBasePrice: 37.45,
    motorcycleRearBasePrice: 55,
    japaneseImportBothBasePrice: 64.95,
    addOns: {
      shortPlateBoth: 10,
      shortPlateSingle: 5,
      oversizedRear: 5,
      japaneseImportSingle: 2.5,
      badgeBoth: 10,
      badgeSingle: 10,
      hexBoth: 0,
      hexSingle: 0,
    },
  },
  '4D + Gel (5D)': {
    bothBasePrice: 59.95,
    motorcycleRearBasePrice: 55,
    japaneseImportBothBasePrice: 64.95,
    addOns: {
      shortPlateBoth: 10,
      shortPlateSingle: 5,
      oversizedRear: 5,
      japaneseImportSingle: 2.5,
      badgeBoth: 10,
      badgeSingle: 5,
      hexBoth: 15,
      hexSingle: 7.5,
    },
  },
  '5D (4D+Gel)': {
    bothBasePrice: 59.95,
    motorcycleRearBasePrice: 55,
    japaneseImportBothBasePrice: 64.95,
    addOns: {
      shortPlateBoth: 10,
      shortPlateSingle: 5,
      oversizedRear: 5,
      japaneseImportSingle: 2.5,
      badgeBoth: 10,
      badgeSingle: 5,
      hexBoth: 15,
      hexSingle: 7.5,
    },
  },
  '4D Gel': {
    bothBasePrice: 59.95,
    motorcycleRearBasePrice: 55,
    japaneseImportBothBasePrice: 64.95,
    addOns: {
      shortPlateBoth: 10,
      shortPlateSingle: 5,
      oversizedRear: 5,
      japaneseImportSingle: 2.5,
      badgeBoth: 10,
      badgeSingle: 5,
      hexBoth: 15,
      hexSingle: 7.5,
    },
  },
  Ghost: {
    bothBasePrice: 59.95,
    motorcycleRearBasePrice: 55,
    japaneseImportBothBasePrice: 64.95,
    addOns: {
      shortPlateBoth: 10,
      shortPlateSingle: 5,
      oversizedRear: 5,
      japaneseImportSingle: 2.5,
      badgeBoth: 10,
      badgeSingle: 5,
      hexBoth: 15,
      hexSingle: 7.5,
    },
  },
};
