'use client';

import { useEffect, useLayoutEffect, useState } from 'react';
import { usePlateStore } from './hooks/usePlateStore';
import { buildCartProduct } from './lib/cartPayload';
import { computePrice } from './lib/computePrice';
import { isPlateStyle, PlateAmount, PlateStyle, SizeValue } from './lib/types';
import { parseUkRegistration } from './lib/ukPlateFormat';
import { CustomisationsCard, PlateStyleCard, RegistrationCard } from './PlateFormPanel';
import { PlatePreviewLoader } from './PlatePreviewLoader';
import { PlateSummaryCard } from './PlateSummaryCard';

const useIsoLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

export function mapStyleTo3D(raw?: string): PlateStyle {
  if (!raw) return '3D';
  const s = raw.toLowerCase().trim();
  if (s === 'standard' || s === '2d') return '2D';
  if (s === '3d' || s === '3d gel') return '3D';
  if (s === '4d' || s === '4d 3mm') return '4D';
  if (s === '5d' || s === '4d gel' || s === '4d + gel (5d)' || s === '5d (4d+gel)') return '4D + Gel (5D)';
  if (s === 'bevel' || s === 'bevel/retro' || s === 'bevel-retro' || s === 'retro') return 'Bevel/Retro';
  if (s === 'ghost') return 'Ghost';
  return isPlateStyle(raw) ? (raw as PlateStyle) : '3D';
}

export function mapSideTo3D(raw?: string): PlateAmount {
  const s = (raw || '').toLowerCase().trim();
  if (s === 'front') return 'front';
  if (s === 'rear') return 'rear';
  return 'both';
}

export interface PlateBuilderProps {
  initialReg?: string;
  initialStyle?: string;
  initialSide?: string;
  /** Page shape ("short", "hex", "oversized", ...) and character count, to preset the plate size. */
  initialFormat?: string;
  initialCharacters?: string;
}

function sizesFor(format?: string, characters?: string): { frontSize?: SizeValue; rearSize?: SizeValue; plateAmount?: PlateAmount } {
  const both = (size: SizeValue) => ({ frontSize: size, rearSize: size });
  if (format === 'short') return both((characters || '7') as SizeValue);
  if (format === 'short-hex') return both(`hex_v1_${characters || '7'}` as SizeValue);
  if (format === 'hex') return both('hex_v1');
  if (format === 'oversized-hex') return { rearSize: 'oversized_hex_v1' };
  if (format === 'japanese-import') return both('japanese_import');
  if (format === 'oversized') return { rearSize: 'oversized' };
  if (format === 'motorcycle') return { rearSize: 'motorcycle_rear', plateAmount: 'rear' };
  return {};
}

export default function PlateBuilder({ initialReg, initialStyle, initialSide, initialFormat, initialCharacters }: PlateBuilderProps = {}) {
  const [isAdding, setIsAdding] = useState(false);
  const [regWarning, setRegWarning] = useState<string | null>(null);
  const [legalityWarning, setLegalityWarning] = useState<string | null>(null);
  const [cartError, setCartError] = useState<string | null>(null);
  const [added, setAdded] = useState<string | null>(null);

  useIsoLayoutEffect(() => {
    const reg = (initialReg || '').toUpperCase().trim();
    usePlateStore.getState().init({
      plateStyle: mapStyleTo3D(initialStyle),
      plateAmount: mapSideTo3D(initialSide),
      badge: 'none',
      ...sizesFor(initialFormat, initialCharacters),
      ...(reg ? { regNumber: reg } : {}),
    });
  }, [initialReg, initialStyle, initialSide, initialFormat, initialCharacters]);

  const handleAdd = async () => {
    const state = usePlateStore.getState();
    setAdded(null);

    if (!state.legality) {
      setLegalityWarning('Please choose Plate Type before adding to basket.');
      window.setTimeout(() => document.getElementById('legalityWarning')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 50);
      return;
    }
    setLegalityWarning(null);

    if (!state.regNumber || state.regNumber.trim() === '' || state.regNumber === 'YOUR REG') {
      setRegWarning('Please enter your registration number.');
      return;
    }

    if (state.legality === 'legal') {
      const parsed = parseUkRegistration(state.regNumber, true);
      if (parsed.isRecognized && parsed.formatted !== state.regNumber) usePlateStore.getState().setRegNumber(parsed.formatted);
    }

    setIsAdding(true);
    setCartError(null);
    try {
      const pricing = computePrice({
        style: state.plateStyle,
        amount: state.plateAmount,
        frontSize: state.frontSize,
        rearSize: state.rearSize,
        badge: state.badge,
        border: state.border,
        accessories: state.accessories,
      });
      const product = buildCartProduct(state, pricing);
      // No basket service is wired into this site yet: keep the validated order locally so it can be handed to checkout later.
      const key = 'bcp-basket';
      const list = JSON.parse(window.localStorage.getItem(key) || '[]');
      list.push({ product, total: pricing.total, at: Date.now() });
      window.localStorage.setItem(key, JSON.stringify(list));
      setAdded(`Saved to your basket: ${state.regNumber} (£${pricing.total.toFixed(2)}).`);
    } catch (e) {
      console.error('Error saving the plate order:', e);
      setCartError('There was an error saving your plate. Please try again.');
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <div className="bld" id="plateBuilder">
      <div className="bld-grid">
        <div className="bld-left">
          <div className="bld-o1">
            <RegistrationCard regWarning={regWarning} setRegWarning={setRegWarning} legalityWarning={legalityWarning} setLegalityWarning={setLegalityWarning} />
          </div>
          <div className="bld-o3">
            <PlateStyleCard />
          </div>
          <div className="bld-o4">
            <CustomisationsCard />
          </div>
        </div>
        <div className="bld-right">
          <div className="bld-o2 bld-preview">
            <PlatePreviewLoader />
          </div>
          <div className="bld-o5">
            <PlateSummaryCard onAdd={handleAdd} isAdding={isAdding} cartError={cartError} added={added} />
          </div>
        </div>
      </div>
    </div>
  );
}
