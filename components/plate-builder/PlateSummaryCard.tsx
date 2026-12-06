'use client';
import { Loader2, RotateCcw, ShoppingBasket } from 'lucide-react';
import { ACCESSORY_OPTIONS } from './lib/types';
import { usePlateStore } from './hooks/usePlateStore';
import { computePrice } from './lib/computePrice';
import { formatSizeLabel } from './lib/sizeLabels';

const STYLE_LABELS: Record<string, string> = {
  '2D': 'Standard',
  '3D': '3D Gel',
  '4D': '4D 3mm',
  '4D Gel': '5D (4D+Gel)',
  '4D + Gel (5D)': '5D (4D+Gel)',
};

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="bld-row">
      <span>{label}</span>
      <b>{value}</b>
    </div>
  );
}

export function PlateSummaryCard({ onAdd, isAdding, cartError, added }: { onAdd: () => void; isAdding: boolean; cartError?: string | null; added?: string | null }) {
  const plateState = usePlateStore();
  const reset = usePlateStore((s) => s.reset);
  const accessories = ACCESSORY_OPTIONS.filter((a) => plateState.accessories.includes(a.value));

  const pricing = computePrice({
    style: plateState.plateStyle,
    amount: plateState.plateAmount,
    frontSize: plateState.frontSize,
    rearSize: plateState.rearSize,
    badge: plateState.badge,
    border: plateState.border,
    accessories: plateState.accessories,
  });

  const { plateAmount, frontSize, rearSize, plateStyle } = plateState;
  const singleSize = plateAmount === 'rear' ? rearSize : frontSize;

  return (
    <div className="bld-card glass bld-summary">
      <h3 className="bld-card-title">Your Plate Summary</h3>
      <div className="bld-rows">
        {plateState.regNumber && plateState.regNumber !== 'YOUR REG' && <Row label="Registration" value={plateState.regNumber} />}
        {plateState.legality && <Row label="Plate type" value={plateState.legality === 'legal' ? 'Road Legal' : 'Show Plate'} />}
        <Row label="Plate style" value={STYLE_LABELS[plateStyle] ?? plateStyle} />
        <Row label="Plates" value={plateAmount === 'both' ? '2 (Front & Rear)' : `1 ${plateAmount}`} />
        {plateAmount === 'both' ? (
          <>
            <Row label="Front size" value={formatSizeLabel(frontSize)} />
            <Row label="Rear size" value={formatSizeLabel(rearSize)} />
          </>
        ) : (
          <Row label="Plate size" value={formatSizeLabel(singleSize)} />
        )}
        <Row label="Free kit" value={plateState.freeKit.screws ? 'Screw Fixing Kit with Caps' : 'Pack of 6 Sticky Pads'} />
        {accessories.length > 0 && <Row label="Accessories" value={accessories.map((a) => `${a.label} (+£${a.price.toFixed(2)})`).join(', ')} />}
      </div>

      <div className="bld-total">
        <span>Total price</span>
        <strong>&pound;{pricing.total.toFixed(2)}</strong>
      </div>

      {cartError && <p className="bld-error">{cartError}</p>}
      {added && <p className="bld-added" role="status">{added}</p>}

      <button type="button" className="sec-cta bld-add" disabled={isAdding} onClick={onAdd}>
        {isAdding ? <Loader2 size={20} className="bld-spin" aria-hidden="true" /> : <ShoppingBasket size={20} aria-hidden="true" />}
        {isAdding ? 'Adding to basket...' : 'Add To Basket'}
      </button>
      <button type="button" className="bld-reset" onClick={reset}>
        <RotateCcw size={16} aria-hidden="true" /> Reset plate builder
      </button>
    </div>
  );
}
