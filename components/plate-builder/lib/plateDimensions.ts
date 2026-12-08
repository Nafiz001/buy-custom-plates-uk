import * as THREE from 'three';
import { isHexV2Size } from './sizeLabels';
import { BadgeType, Side, SizeValue } from './types';

export const U = 0.01; // 1 scene unit = 100 mm

export const PLATE_MM: Record<SizeValue, { w: number; h: number }> = {
  '3': { w: 226, h: 111 },
  '4': { w: 287, h: 111 },
  '5': { w: 348, h: 111 },
  '6': { w: 409, h: 111 },
  '7': { w: 470, h: 111 },
  '8': { w: 520, h: 111 },
  hex_v1: { w: 520, h: 111 },
  hex_v2: { w: 520, h: 111 },
  hex_v1_3: { w: 226, h: 111 },
  hex_v1_4: { w: 287, h: 111 },
  hex_v1_5: { w: 348, h: 111 },
  hex_v1_6: { w: 409, h: 111 },
  hex_v1_7: { w: 470, h: 111 },
  hex_v2_3: { w: 226, h: 111 },
  hex_v2_4: { w: 287, h: 111 },
  hex_v2_5: { w: 348, h: 111 },
  hex_v2_6: { w: 409, h: 111 },
  hex_v2_7: { w: 470, h: 111 },
  oversized: { w: 533, h: 152 },
  oversized_hex_v1: { w: 533, h: 152 },
  oversized_hex_v2: { w: 533, h: 152 },
  japanese_import: { w: 330, h: 152 },
  motorcycle_rear: { w: 235, h: 178 },
};

// Plate colours painted into the 3D face texture. The 3D material is self-lit white, so what is
// painted here is exactly what shows: front #ddd and rear #e3c513 are the reference builder's plate
// colours. (Flat previews / cart images use BASE_COLOR below.)
export const SCENE_FACE_COLOR: Record<Side, string> = {
  front: '#dddddd',
  rear: '#e3c513',
};

export const BASE_COLOR: Record<Side, string> = {
  front: '#ffffff',
  rear: '#f3c544',
};

export const FOOTER_TEXT = 'Private Number Plate Maker Ltd'; // supplier name in the legal marks
// Space the border line gives up where the legal marks sit on it (text width + 3mm each side), mm.
// Text widths of the two legal marks, and the one clearance left around each of them where the 4D ring opens.
export const LEGAL_GAP = { supplierMm: 68.9, bsMm: 25.2, padMm: 2, bsRightEdgeMm: 19 };
export const BS_TEXT = 'BS AU 145e'; // British Standard mark, bottom right of a legal plate

// Printed black border: a thin line inset from the plate edge (live site: ~1.5mm).
// Raised 4D border: a 3mm-high glossy black ring along the same path.
export const BORDER = {
  insetXmm: 10.3, // reference photo: about 10mm from the sides...
  insetYmm: 8.5, // ...and 8.5mm from the top and bottom edges
  ringMm: 1.0, // printed line, thin like the reference (about 0.9mm)
  radiusMm: 4.3, // squarer corners than the plate's own 8mm rounding
  raisedRingMm: 2.5,
  raisedHeightMm: 3,
  badgeGapMm: 7, // gap between the badge strip and the border outline
};
export const BADGE = {
  widthMm: 50,
  nonEv: { leftMm: 6, topMm: 10, bottomMm: 8, radiusMm: 5, fill: 'rgb(58,117,188)' },
  ev: { fill: 'rgb(110,208,39)', radiusMm: 4 }, // full-height strip at x=0, no text
  imgBox: { wMm: 40, hMm: 25 },
};
export const CORNER_RADIUS_MM = 8;
// UK (Gel) panel corner radii, [top-left, top-right, bottom-right, bottom-left]: rounder on the left.
export const GEL_PANEL_CORNERS_MM: [number, number, number, number] = [8, 3, 3, 8];

// Blue badge panel. With a border the badge becomes a full-height strip flush with the left edge
// and the border is a closed outline to its right (see the badge + border reference photo).
// Motorcycle rear plates (not EV): the badge is a small panel in the bottom-left corner, beside the
// second line of lettering, as on the reference photo.
export const CORNER_BADGE = { leftMm: 10, bottomMm: 10, wMm: 40, hMm: 62 };
const CORNER_BADGE_BORDER_GAP_MM = 3.5;
const cornerBadgeLeftMm = (border: boolean) =>
  border ? BORDER.insetXmm + CORNER_BADGE_BORDER_GAP_MM : CORNER_BADGE.leftMm;
export const isCornerBadge = (size: string, badge: BadgeType) =>
  size === 'motorcycle_rear' && badge !== 'none' && !(badge === 'ev' || badge === 'uk-ev');

// The UK (Gel) panel sits much closer to the top and bottom edges than the flat badge.
export const GEL_PANEL_MARGIN_MM = { top: 3, bottom: 3, left: 4 };

export function nonEvBadgeRect(plateH: number, border: boolean, corner = false, gel = false, outlined = border) {
  if (corner) {
    // With a border the badge sits inside the outline (not on top of its left side and bottom line).
    const left = cornerBadgeLeftMm(outlined);
    const bottom = outlined ? BORDER.insetYmm + CORNER_BADGE_BORDER_GAP_MM : CORNER_BADGE.bottomMm;
    return {
      left,
      right: left + CORNER_BADGE.wMm,
      top: plateH - bottom - CORNER_BADGE.hMm,
      bottom,
      w: CORNER_BADGE.wMm,
      h: CORNER_BADGE.hMm,
      strip: false,
    };
  }
  const left = border ? 0 : gel ? GEL_PANEL_MARGIN_MM.left : BADGE.nonEv.leftMm;
  const right = BADGE.widthMm;
  const top = border ? 0 : gel ? GEL_PANEL_MARGIN_MM.top : BADGE.nonEv.topMm;
  const bottom = border ? 0 : gel ? GEL_PANEL_MARGIN_MM.bottom : BADGE.nonEv.bottomMm;
  return { left, right, top, bottom, w: right - left, h: plateH - top - bottom, strip: border };
}

// Box the border outline follows, as insets from each plate edge (mm). With a badge the left side
// starts just right of the badge strip instead of the usual inset.
// Hex V2's outline is drawn higher and further out towards the slanted edges than the other plates.
export const borderInsets = (size?: string) =>
  isHexV2Size(size ?? '') ? { x: 6.5, y: 6 } : { x: BORDER.insetXmm, y: BORDER.insetYmm };

export function borderBox(badge: BadgeType, corner = false, size?: string) {
  const ins = borderInsets(size);
  return {
    left: badge === 'none' || corner ? ins.x : BADGE.widthMm + BORDER.badgeGapMm,
    right: ins.x,
    top: ins.y,
    bottom: ins.y,
  };
}

// Badges drawn as a green strip instead of the blue panel (EV types).
// Badge colours sampled from the reference photos: bright royal blue (badge + border photo), navy for
// the gel and Wales badges, and the EV green.
export const badgeFill = (badge: BadgeType): string => {
  if (badge === 'ev' || badge === 'uk-ev') return '#67c102';
  if (badge === 'wls') return '#00287a';
  // Darker than the reference photo's royal blue, towards the live site's flag blue (about #14396f).
  return '#0a3fa6';
};

export const isGreenBadge = (badge: BadgeType) => badge === 'ev' || badge === 'uk-ev';
// Badges that show a flag picture (everything except none and the plain EV strip).
export const badgeHasFlag = (badge: BadgeType) => badge !== 'none' && badge !== 'ev';
// Label under the flag. Short forms: UK, SCO, ENG, CYM.
export const badgeLabel = (badge: BadgeType) =>
  badge === 'sco' ? 'SCO' : badge === 'eng' ? 'ENG' : badge === 'wls' ? 'CYM' : 'UK';

// Horizontal centre (plate-centred mm) of the supplier line: the registration's centre, moved left only as
// far as needed to keep it 8mm clear of the BS AU mark (a badge strip pushes the registration's
// centre to the right, which on a narrow plate put the two marks on top of each other).
export function legalCentreMm(
  w: number,
  h: number,
  size: string,
  badge: BadgeType,
  border: boolean,
  hex: boolean,
  corner: boolean
) {
  const regCx = getTextBox(w, h, badge, border, hex, 1, corner).cx;
  const bsLeft = w / 2 - legalBsRightMm(w, h, size, border, hex) - LEGAL_GAP.bsMm;
  return Math.min(regCx, bsLeft - 8 - LEGAL_GAP.supplierMm / 2);
}
export const CAP_MM = 79; // legal cap height [CONFIRMED]

export function getTextBox(
  w: number,
  h: number,
  badge: BadgeType,
  border: boolean,
  hex: boolean,
  lines = 1,
  corner = false,
  // Number of rows the lettering is sized for. The motorcycle rear is always sized for two rows, so a short
  // one-line registration keeps the same size as a full two-line one instead of growing to fill the plate.
  sizeRows = lines
) {
  // Hex plates need more side padding at 79mm lettering: the square-cornered first and last letters
  // (H, E, B, D, L, M...) of a full 8-character registration reach into the slanted corners, and
  // crossed the border line (measured: up to 9.5mm). The extra 14mm keeps them just clear of it.
  const pad = border ? (hex ? 36 : 22) : hex ? 22 : 12;
  const badgeW = badge === 'none' || corner ? 0 : BADGE.widthMm;
  // With a badge strip and a border, the lettering is centred inside the border outline: the same
  // clearance from the strip's outline on the left as from the right-hand side of the outline.
  const x0 =
    border && badgeW > 0
      ? -w / 2 + BADGE.widthMm + BORDER.badgeGapMm + (pad - BORDER.insetXmm)
      : -w / 2 + pad + badgeW;
  const x1 = w / 2 - pad;
  // Height does not depend on the border: the ring only reaches 11.5mm in from the edge, and the
  // lettering starts 16mm in, so the border must never shrink the text.
  const vMargin = 16;
  const availH = Math.max(10, h - 2 * vMargin);
  const lineGap = sizeRows > 1 ? 8 : 0;
  const lineH = sizeRows > 1 ? (availH - lineGap) / sizeRows : availH;
  // Corner badge: the lines above the badge use the full width, the last line starts to its right.
  const lineX0 = (i: number) =>
    corner && lines > 1 && i === lines - 1 ? x0 + cornerBadgeLeftMm(border) + CORNER_BADGE.wMm - pad + 8 : x0;
  const lineCx = Array.from({ length: lines }, (_, i) => (lineX0(i) + x1) / 2);
  const lineMaxW = Array.from({ length: lines }, (_, i) => Math.max(10, x1 - lineX0(i)));
  return {
    cx: (x0 + x1) / 2,
    cy: 0,
    lineCx,
    lineMaxW,
    maxW: Math.max(10, x1 - x0),
    maxH: lineH, // height of ONE line
    lines,
    lineGap,
  }; // mm, plate-centred
}

// Hex V1 has its widest point about 40% down from the top, Hex V2 about two thirds down
// (the live site draws V2 with sidePointY = 2h/3, V1 with h/3).
export const HEX = {
  topInset: 0.0385,
  bottomInset: 0.0513,
  pointFromTop: 0.407,
};
// Hex V2 is Hex V1 turned upside down: its widest point sits as far below the middle as V1's sits above
// it, and the long and short tapers swap (see hexInsets).
export const HEX_V2_POINT_FROM_TOP = 1 - HEX.pointFromTop;
export const hexPointFromTop = (size: string) =>
  isHexV2Size(size) ? HEX_V2_POINT_FROM_TOP : HEX.pointFromTop;

// Distance (mm) from the plate's right edge to where the "BS AU 145e" mark ends. On hex plates the
// bottom corners are slanted away, so the mark has to move in by the slant at its height.
export function legalBsRightMm(w: number, h: number, size: string, border: boolean, hex: boolean) {
  const base = border ? LEGAL_GAP.bsRightEdgeMm : 10;
  if (!hex) return base;
  const yUp = border ? borderInsets(size).y + BORDER.ringMm / 2 : 4.5; // height of the mark's line above the bottom edge
  const slopeH = (1 - hexPointFromTop(size)) * h;
  const slant = hexInsets(hexPointFromTop(size)).bottom * w * Math.max(0, 1 - yUp / slopeH);
  return base + slant;
}

// Horizontal taper at the top and bottom edges, as fractions of the width. A point below the middle
// (Hex V2) swaps them, mirroring Hex V1.
export function hexInsets(pointFromTop = HEX.pointFromTop) {
  return pointFromTop > 0.5
    ? { top: HEX.bottomInset, bottom: HEX.topInset }
    : { top: HEX.topInset, bottom: HEX.bottomInset };
}

export function makeHexShape(w: number, h: number, pointFromTop = HEX.pointFromTop) {
  const ins = hexInsets(pointFromTop);
  const ti = ins.top * w;
  const bi = ins.bottom * w;
  const py = h / 2 - pointFromTop * h;
  const s = new THREE.Shape();
  s.moveTo(-w / 2 + ti, h / 2);
  s.lineTo(w / 2 - ti, h / 2);
  s.lineTo(w / 2, py);
  s.lineTo(w / 2 - bi, -h / 2);
  s.lineTo(-w / 2 + bi, -h / 2);
  s.lineTo(-w / 2, py);
  s.closePath();
  return s;
}

export function makeRoundedRect(w: number, h: number, r: number) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  const rad = Math.min(r, w / 2, h / 2);
  s.moveTo(x + rad, y);
  s.lineTo(x + w - rad, y);
  s.quadraticCurveTo(x + w, y, x + w, y + rad);
  s.lineTo(x + w, y + h - rad);
  s.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  s.lineTo(x + rad, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - rad);
  s.lineTo(x, y + rad);
  s.quadraticCurveTo(x, y, x + rad, y);
  return s;
}
