import {
  BADGE,
  BASE_COLOR,
  SCENE_FACE_COLOR,
  BORDER,
  CORNER_RADIUS_MM,
  GEL_PANEL_CORNERS_MM,
  isCornerBadge,
  hexInsets,
  borderInsets,
  BS_TEXT,
  FOOTER_TEXT,
  LEGAL_GAP,
  legalBsRightMm,
  legalCentreMm,
  HEX,
  badgeHasFlag,
  badgeLabel,
  badgeFill,
  borderBox,
  isGreenBadge,
  nonEvBadgeRect,
  PLATE_MM,
  getTextBox,
  hexPointFromTop,
} from './plateDimensions';
import { isTwoLineSize } from './sizeLabels';
import { BadgeType, Legality, Side, SizeValue } from './types';

export interface FaceCfg {
  size: SizeValue;
  side: Side;
  badge: BadgeType;
  border: boolean;
  border4D?: boolean; // raised 4D border is a 3D mesh, so the printed line is skipped
  isHex: boolean;
  legality: Legality;
  regNumber?: string;
  letterSpacing?: number;
}

const badgeImageCache = new Map<string, Promise<HTMLImageElement | null>>();

export function preloadBadgeImage(badge: BadgeType): Promise<HTMLImageElement | null> {
  if (!badgeHasFlag(badge)) return Promise.resolve(null);
  const hit = badgeImageCache.get(badge);
  if (hit) return hit;

  if (typeof window === 'undefined') return Promise.resolve(null);

  const p = new Promise<HTMLImageElement | null>((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = `/badges/${badge}.webp`;
    img.onload = () => resolve(img);
    img.onerror = () => {
      const fallback = new Image();
      fallback.crossOrigin = 'anonymous';
      fallback.src = `/badges/${badge}.jpg`;
      fallback.onload = () => resolve(fallback);
      fallback.onerror = () => resolve(null);
    };
  });

  badgeImageCache.set(badge, p);
  return p;
}

export function roundRectPath(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.min(r, w / 2, h / 2);
  g.beginPath();
  g.moveTo(x + rad, y);
  g.lineTo(x + w - rad, y);
  g.quadraticCurveTo(x + w, y, x + w, y + rad);
  g.lineTo(x + w, y + h - rad);
  g.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  g.lineTo(x + rad, y + h);
  g.quadraticCurveTo(x, y + h, x, y + h - rad);
  g.lineTo(x, y + rad);
  g.quadraticCurveTo(x, y, x + rad, y);
  g.closePath();
}

// Rounded rectangle with a separate radius per corner [topLeft, topRight, bottomRight, bottomLeft].
export function roundRectCorners(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: [number, number, number, number]
) {
  const [tl, tr, br, bl] = r;
  g.beginPath();
  g.moveTo(x + tl, y);
  g.lineTo(x + w - tr, y);
  if (tr) g.quadraticCurveTo(x + w, y, x + w, y + tr);
  g.lineTo(x + w, y + h - br);
  if (br) g.quadraticCurveTo(x + w, y + h, x + w - br, y + h);
  g.lineTo(x + bl, y + h);
  if (bl) g.quadraticCurveTo(x, y + h, x, y + h - bl);
  g.lineTo(x, y + tl);
  if (tl) g.quadraticCurveTo(x, y, x + tl, y);
  g.closePath();
}

export function hexPath(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  pointFromTop = HEX.pointFromTop
) {
  const ins = hexInsets(pointFromTop);
  const ti = ins.top * w;
  const bi = ins.bottom * w;
  const py = y + pointFromTop * h;
  g.beginPath();
  g.moveTo(x + ti, y);
  g.lineTo(x + w - ti, y);
  g.lineTo(x + w, py);
  g.lineTo(x + w - bi, y + h);
  g.lineTo(x + bi, y + h);
  g.lineTo(x, py);
  g.closePath();
}

export async function renderFaceCanvas(
  cfg: FaceCfg,
  o: { pxPerMm: number; includeText?: boolean; sceneColors?: boolean }
): Promise<HTMLCanvasElement> {
  const { w, h } = PLATE_MM[cfg.size];
  const k = o.pxPerMm;
  const c = document.createElement('canvas');
  c.width = Math.round(w * k);
  c.height = Math.round(h * k);
  const g = c.getContext('2d')!;

  const baseColor = (o.sceneColors ? SCENE_FACE_COLOR : BASE_COLOR)[cfg.side];
  g.fillStyle = baseColor;
  g.fillRect(0, 0, c.width, c.height);

  // 1. Border drawing (a closed outline; with a badge it starts just right of the badge strip)
  if (cfg.border && !cfg.border4D) {
    const box = borderBox(cfg.badge, isCornerBadge(cfg.size, cfg.badge), cfg.size);
    const insetL = Math.round(box.left * k);
    const insetR = Math.round(box.right * k);
    const insetY = Math.round(box.top * k);
    const ring = Math.max(1, Math.round(BORDER.ringMm * k));
    const rad = Math.round(BORDER.radiusMm * k);

    g.strokeStyle = '#000000';
    g.lineWidth = ring;

    if (cfg.isHex) {
      hexPath(g, insetL, insetY, c.width - insetL - insetR, c.height - 2 * insetY, hexPointFromTop(cfg.size));
    } else {
      roundRectPath(g, insetL, insetY, c.width - insetL - insetR, c.height - 2 * insetY, rad);
    }
    g.stroke();
  }

  // 2. Badge drawing
  if (cfg.badge !== 'none') {
    const green = isGreenBadge(cfg.badge);
    // EV badges now share the normal badge's inset panel style; only the motorcycle rear keeps the EV strip on the left
    const evStrip = green && cfg.size === 'motorcycle_rear';
    const corner = isCornerBadge(cfg.size, cfg.badge);
    // the UK (Gel) badge keeps its own raised panel style with or without a border (never the flat strip)
    const r = nonEvBadgeRect(h, cfg.border && cfg.badge !== 'uk-3d', corner, cfg.badge === 'uk-3d', cfg.border);
    let left: number;
    let top: number;
    let bw: number;
    let bh: number;

    if (!corner && (evStrip || r.strip)) {
      // full-height strip at the left edge (EV types always; any badge when a border is on):
      // follows the plate's rounded corners on the left, square on the right (reference photo)
      left = 0;
      top = 0;
      bw = Math.round(BADGE.widthMm * k);
      bh = c.height;
      g.fillStyle = badgeFill(cfg.badge);
      const cr = Math.round(CORNER_RADIUS_MM * k);
      roundRectCorners(g, left, top, bw, bh, [cr, 0, 0, cr]);
      g.fill();
    } else {
      left = Math.round(r.left * k);
      top = Math.round(r.top * k);
      bw = Math.round(r.w * k);
      bh = c.height - top - Math.round(r.bottom * k);
      const br = Math.round(BADGE.nonEv.radiusMm * k);

      // the UK (Gel) panel has deeper rounding on its left corners, as in the product photos
      const gelCorners = cfg.badge === 'uk-3d' ? (GEL_PANEL_CORNERS_MM.map((m) => Math.round(m * k)) as [number, number, number, number]) : null;
      const panelPath = () => (gelCorners ? roundRectCorners(g, left, top, bw, bh, gelCorners) : roundRectPath(g, left, top, bw, bh, br));

      g.fillStyle = badgeFill(cfg.badge);
      panelPath();
      g.fill();

      g.strokeStyle = '#000000';
      g.lineWidth = Math.max(1, Math.round(1 * k * 0.4));
      panelPath();
      g.stroke();
    }

    if (badgeHasFlag(cfg.badge)) {
      const badgeImg = await preloadBadgeImage(cfg.badge);
      const strip = !corner && (evStrip || r.strip);
      const label = badgeLabel(cfg.badge);

      // Label font: bold, as large as `capMm` allows but never wider than the badge.
      const fitLabel = (capMm: number) => {
        let px = (capMm / 0.716) * k; // Arial cap height is 0.716em
        g.font = `bold ${Math.round(px)}px Arial, Helvetica, sans-serif`;
        const wide = g.measureText(label).width;
        const maxW = bw * 0.86;
        if (wide > maxW) px *= maxW / wide;
        g.font = `bold ${Math.round(px)}px Arial, Helvetica, sans-serif`;
        return px * 0.716; // resulting cap height in px
      };

      // Strip (reference photo): flag and a large bold label are centred together as a group.
      // Panel (no border): flag near the top, label near the bottom.
      // Strips (border / motorcycle EV) use the same flag and label sizes as the normal panel, so the
      // flag-to-label gap is the same on every badge.
      const flagW = Math.round((corner ? 26 : BADGE.imgBox.wMm) * k);
      const flagH = Math.round((corner ? 17 : BADGE.imgBox.hMm) * k);
      const capPx = fitLabel(corner ? 10 : 14);
      // Flag and label sit at the same heights as on the normal inset badge (flag near the top, label
      // near the bottom), so a border or EV strip keeps the normal gap between them.
      // flag and label are placed against the actual panel (strips use the normal panel's heights)
      const ownPanel = corner || !strip;
      const panelTop = ownPanel ? Math.round(r.top * k) : Math.round(BADGE.nonEv.topMm * k);
      const panelH = ownPanel ? Math.round(r.h * k) : c.height - panelTop - Math.round(BADGE.nonEv.bottomMm * k);
      const flagTop = panelTop + Math.round(panelH * 0.06);

      if (badgeImg) {
        const ix = left + Math.round((bw - flagW) / 2);
        try {
          g.drawImage(badgeImg, ix, flagTop, flagW, flagH);
        } catch (e) {}
      }

      g.fillStyle = '#ffffff';
      g.textAlign = 'center';
      g.textBaseline = 'alphabetic';
      const baseline = panelTop + panelH - Math.round((corner ? 5 : 8) * k);
      g.fillText(label, left + bw / 2, baseline);
    }
  }

  // 3. Legal marks (BS AU 145e): supplier text centred and the British Standard mark at the bottom
  // right, both in the Charles Wright font like the registration (well above the legal 3mm minimum
  // character height). With a border they sit ON the bottom border line, which opens up around each
  // mark as on the reference plates; without one they sit near the bottom edge.
  if (cfg.legality === 'legal') {
    try {
      await document.fonts.load('20px "number-plate"');
    } catch (e) {}
    g.font = `${Math.round(5 * k)}px "number-plate", Arial, sans-serif`;
    g.textBaseline = 'middle';
    const lineY = c.height - Math.round((borderInsets(cfg.size).y + BORDER.ringMm / 2) * k); // centre of the bottom line
    const footerY = cfg.border ? lineY : c.height - Math.round(4.5 * k);
    const supX = c.width / 2 + legalCentreMm(c.width / k, c.height / k, cfg.size, cfg.badge, cfg.border, cfg.isHex, isCornerBadge(cfg.size, cfg.badge)) * k;
    const bsRight = c.width - Math.round(legalBsRightMm(c.width / k, c.height / k, cfg.size, cfg.border, cfg.isHex) * k);

    if (cfg.border && !cfg.border4D) {
      // open the printed line behind each mark (the raised 4D ring is cut in 3D instead)
      const pad = LEGAL_GAP.padMm * k;
      const wSup = g.measureText(FOOTER_TEXT).width;
      const wBs = g.measureText(BS_TEXT).width;
      g.fillStyle = baseColor;
      const h2 = Math.round(BORDER.ringMm * k) + Math.round(1.2 * k);
      g.fillRect(supX - wSup / 2 - pad, lineY - h2 / 2, wSup + 2 * pad, h2);
      g.fillRect(bsRight - wBs - pad, lineY - h2 / 2, wBs + 2 * pad, h2);
    }

    g.fillStyle = '#111111';
    g.textAlign = 'center';
    g.fillText(FOOTER_TEXT, supX, footerY);
    g.textAlign = 'right';
    g.fillText(BS_TEXT, bsRight, footerY);
  }

  // 4. Flat registration text if requested
  if (o.includeText && cfg.regNumber) {
    try {
      await document.fonts.load('64px "number-plate"');
    } catch (e) {}

    const rawLines = isTwoLineSize(cfg.size) && cfg.regNumber.includes(' ')
      ? [
          cfg.regNumber.slice(0, cfg.regNumber.indexOf(' ')),
          cfg.regNumber.slice(cfg.regNumber.indexOf(' ') + 1),
        ]
      : [cfg.regNumber];
    const textBox = getTextBox(w, h, cfg.badge, cfg.border, cfg.isHex, rawLines.length, isCornerBadge(cfg.size, cfg.badge), isTwoLineSize(cfg.size) ? 2 : rawLines.length);

    g.fillStyle = '#000000';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    // Charles Wright cap height is 0.79em; shrink further if the longest line would be too wide.
    let fontPx = (textBox.maxH / 0.79) * k;
    g.font = `bold ${Math.round(fontPx)}px "number-plate", sans-serif`;
    const widest = Math.max(...rawLines.map((l) => g.measureText(l.toUpperCase()).width));
    const minW = Math.min(...textBox.lineMaxW);
    if (widest > minW * k) {
      fontPx *= (minW * k) / widest;
      g.font = `bold ${Math.round(fontPx)}px "number-plate", sans-serif`;
    }
    rawLines.forEach((line, i) => {
      const offset = (((isCornerBadge(cfg.size, cfg.badge) ? 2 : rawLines.length) - 1) / 2 - i) * (textBox.maxH + textBox.lineGap);
      g.fillText(line.toUpperCase(), Math.round(c.width / 2 + textBox.lineCx[i] * k), Math.round(c.height / 2 - offset * k));
    });
  }

  return c;
}
