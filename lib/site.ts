/** Approved content values from home.md (source of truth; mockup text is not authoritative). */
export const SITE = {
  brand: "Buy Custom Plates UK",
  url: "https://buycustomplates.uk",
  phone: "020 3576 6603",
  supplierId: "75449",
  companyNumber: "16163051",
  company: "Private Number Plate Maker Ltd",
} as const;

export const FINISHES = [
  { id: "printed", label: "Printed", href: "/standard-number-plate", single: 12.45, pair: 24.95 },
  { id: "3d-gel", label: "3D Gel", href: "/3d-number-plate", single: 17.45, pair: 35.0 },
  { id: "4d-acrylic", label: "4D Acrylic", href: "/4d-number-plate", single: 17.45, pair: 34.95 },
  { id: "5d-4d-gel", label: "5D / 4D Gel", href: "/5d-number-plate", single: 29.45, pair: 59.95 },
  { id: "bevel", label: "Bevel", href: "/bevel-number-plate", single: 29.95, pair: 59.95 },
  { id: "ghost", label: "Ghost", href: "/ghost-number-plate", single: 29.45, pair: 59.95 },
] as const;

export const gbp = (n: number) => `£${n.toFixed(2)}`;
