import type { CSSProperties } from "react";

export type PlateColour = "white" | "yellow" | "carbon";
export type FinishId = "printed" | "3d-gel" | "4d-acrylic" | "5d-4d-gel" | "bevel" | "ghost";

/** Live HTML plate: the registration the visitor types is rendered with the chosen finish and colour. */
export default function Plate({
  reg,
  colour = "white",
  finish = "printed",
  className = "",
  style,
}: {
  reg: string;
  colour?: PlateColour;
  finish?: FinishId;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <span className={`plate plate-${colour} finish-${finish} ${className}`} style={style} role="img" aria-label={`Number plate ${reg}`}>
      <span className="plate-chars">{reg}</span>
    </span>
  );
}
