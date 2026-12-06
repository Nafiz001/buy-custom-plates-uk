'use client';
import { STYLE_RECIPES } from '../lib/plateStyles';
import { BadgeType, Legality, PlateStyle, Side, SizeValue } from '../lib/types';
import { PlateBody } from './PlateBody';
import { PlateBadgeGel } from './PlateBadgeGel';
import { PlateBorder4D } from './PlateBorder4D';
import { PlateFace } from './PlateFace';
import { PlateShadow } from './PlateShadow';
import { PlateText } from './PlateText';

export function Plate({
  size,
  side,
  style,
  regNumber,
  badge,
  border,
  border4D = false,
  isHex,
  legality,
  position = [0, 0, 0],
}: {
  size: SizeValue;
  side: Side;
  style: PlateStyle;
  regNumber: string;
  badge: BadgeType;
  border: boolean;
  border4D?: boolean;
  isHex: boolean;
  legality: Legality;
  position?: [number, number, number];
}) {
  const thicknessMm = STYLE_RECIPES[style]?.thicknessMm ?? 3;

  return (
    <group position={position}>
      <PlateBody size={size} side={side} isHex={isHex} thicknessMm={thicknessMm} />
      <PlateFace
        size={size}
        side={side}
        badge={badge}
        border={border}
        border4D={border4D}
        isHex={isHex}
        legality={legality}
        thicknessMm={thicknessMm}
      />
      <PlateShadow size={size} isHex={isHex} thicknessMm={thicknessMm} />
      {badge === 'uk-3d' && (
        <PlateBadgeGel size={size} border={border} thicknessMm={thicknessMm} />
      )}
      {border && border4D && (
        <PlateBorder4D
          size={size}
          isHex={isHex}
          badge={badge}
          legality={legality}
          thicknessMm={thicknessMm}
        />
      )}
      <PlateText
        regNumber={regNumber}
        style={style}
        size={size}
        badge={badge}
        border={border}
        isHex={isHex}
        thicknessMm={thicknessMm}
      />
    </group>
  );
}
