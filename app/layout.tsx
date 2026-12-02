import type { Metadata } from "next";
import { bodyFont, headingFont, italicFont, plateFont, scriptFont } from "@/lib/fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "Custom Plates UK | Buy Custom Number Plates From £12.45",
  description:
    "Order custom number plates for your vehicle’s registration. Preview six finishes, compare sizes and order from £12.45 per plate or £24.95 a printed pair.",
  metadataBase: new URL("https://buycustomplates.uk"),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB" className={`${bodyFont.variable} ${headingFont.variable} ${italicFont.variable} ${plateFont.variable} ${scriptFont.variable}`}>
      <body>{children}</body>
    </html>
  );
}
