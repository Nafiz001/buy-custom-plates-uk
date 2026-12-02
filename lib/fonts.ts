import { Barlow_Condensed, Caveat, Inter, Manrope } from "next/font/google";

/** Headings: Manrope 800 (handover suggestion). Body/UI: Inter. */
export const headingFont = Manrope({ subsets: ["latin"], weight: ["700", "800"], display: "swap", variable: "--font-heading" });
export const bodyFont = Inter({ subsets: ["latin"], weight: ["400", "500", "600", "700"], display: "swap", variable: "--font-body" });
/** Real italic for the selective teal emphasis in headlines */
export const italicFont = Inter({ subsets: ["latin"], weight: ["700"], style: "italic", display: "swap", variable: "--font-italic" });

/** Plate characters (a condensed UK-plate lookalike; swap for the licensed face when available) */
export const plateFont = Barlow_Condensed({ subsets: ["latin"], weight: ["600", "700"], display: "swap", variable: "--font-plate" });
/** Handwritten notes ("Look closer") */
export const scriptFont = Caveat({ subsets: ["latin"], weight: ["500", "600"], display: "swap", variable: "--font-script" });
