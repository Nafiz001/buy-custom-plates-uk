'use client';
import { useEffect, useRef } from 'react';
import { usePlateStore } from './hooks/usePlateStore';
import { PLATE_MM } from './lib/plateDimensions';
import { renderFaceCanvas } from './lib/renderFaceCanvas';
import { isHexSize } from './lib/sizeLabels';
import { s2PreviewCardStyle } from './builderStyles';

export function FlatPreview() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const regNumber = usePlateStore((s) => s.regNumber);
  const plateAmount = usePlateStore((s) => s.plateAmount);
  const frontSize = usePlateStore((s) => s.frontSize);
  const rearSize = usePlateStore((s) => s.rearSize);
  const legality = usePlateStore((s) => s.legality);
  const badge = usePlateStore((s) => s.badge);
  const border = usePlateStore((s) => s.border.borderSelected);
  const letterSpacing = usePlateStore((s) => s.letterSpacing);

  useEffect(() => {
    let active = true;

    async function draw() {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const scale = 2;
      const maxWmm =
        plateAmount === 'front'
          ? PLATE_MM[frontSize].w
          : plateAmount === 'rear'
          ? PLATE_MM[rearSize].w
          : Math.max(PLATE_MM[frontSize].w, PLATE_MM[rearSize].w);

      const totalHmm =
        plateAmount === 'front'
          ? PLATE_MM[frontSize].h
          : plateAmount === 'rear'
          ? PLATE_MM[rearSize].h
          : PLATE_MM[frontSize].h + 25 + PLATE_MM[rearSize].h;

      canvas.width = Math.round(maxWmm * scale);
      canvas.height = Math.round(totalHmm * scale);
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (plateAmount === 'front' || plateAmount === 'both') {
        const frontCanvas = await renderFaceCanvas(
          {
            size: frontSize,
            side: 'front',
            badge,
            border,
            isHex: isHexSize(frontSize),
            legality,
            regNumber,
            letterSpacing,
          },
          { pxPerMm: 2, includeText: true }
        );
        if (!active) return;
        const x = Math.round((canvas.width - frontCanvas.width) / 2);
        ctx.drawImage(frontCanvas, x, 0);
      }

      if (plateAmount === 'rear' || plateAmount === 'both') {
        const rearCanvas = await renderFaceCanvas(
          {
            size: rearSize,
            side: 'rear',
            badge,
            border,
            isHex: isHexSize(rearSize),
            legality,
            regNumber,
            letterSpacing,
          },
          { pxPerMm: 2, includeText: true }
        );
        if (!active) return;
        const x = Math.round((canvas.width - rearCanvas.width) / 2);
        const y =
          plateAmount === 'both'
            ? Math.round((PLATE_MM[frontSize].h + 25) * scale)
            : 0;
        ctx.drawImage(rearCanvas, x, y);
      }
    }

    draw();

    return () => {
      active = false;
    };
  }, [
    regNumber,
    plateAmount,
    frontSize,
    rearSize,
    legality,
    badge,
    border,
    letterSpacing,
  ]);

  return (
    <div
      className="bld-stage glass bld-flat"
      style={s2PreviewCardStyle}
    >
      <canvas
        ref={canvasRef}
        className="w-full max-w-[520px] h-auto object-contain drop-shadow-md rounded-lg"
      />
    </div>
  );
}
