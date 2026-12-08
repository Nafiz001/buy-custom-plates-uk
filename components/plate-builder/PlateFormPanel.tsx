'use client';
import { AlertCircle, CheckCircle2, ChevronDown, Info } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { anyHexPlate, usePlateStore } from './hooks/usePlateStore';
import { getMaxCharacters, rearLimit } from './lib/getMaxCharacters';
import { STYLE_BUTTONS } from './lib/plateStyles';
import { FRONT_SIZE_OPTIONS, REAR_SIZE_OPTIONS } from './lib/sizeLabels';
import { ACCESSORY_OPTIONS, AccessoryKey, BadgeType, Legality, PlateAmount, SizeValue } from './lib/types';
import { formatLiveUkReg, parseUkRegistration } from './lib/ukPlateFormat';

export const ACCESSORY_PRICE = 5;

const BADGE_OPTIONS: { value: BadgeType; label: string }[] = [
  { value: 'none', label: 'None' },
  { value: 'uk', label: 'UK' },
  { value: 'uk-3d', label: 'UK (Gel)' },
  { value: 'uk-ev', label: 'UK EV' },
  { value: 'sco', label: 'Scotland' },
  { value: 'eng', label: 'England' },
  { value: 'wls', label: 'Wales' },
  { value: 'ev', label: 'Electric Vehicle' },
];

function StepHeader({ step, title, subtitle }: { step: number; title: string; subtitle: string }) {
  return (
    <div className="bld-step">
      <span className="bld-step-num">{step}</span>
      <div>
        <h3>{title}</h3>
        <p>{subtitle}</p>
      </div>
    </div>
  );
}

function Field({ label, htmlFor, children }: { label: string; htmlFor: string; children: ReactNode }) {
  return (
    <div className="bld-field">
      <label htmlFor={htmlFor}>{label}</label>
      {children}
    </div>
  );
}

function Select<T extends string>({ id, value, onChange, options }: { id: string; value: T; onChange: (v: T) => void; options: { value: string; label: string }[] }) {
  return (
    <div className="bld-select-wrap">
      <select id={id} className="bld-select" value={value} onChange={(e) => onChange(e.target.value as T)}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown size={18} aria-hidden="true" />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Registration + legality                                             */
/* ------------------------------------------------------------------ */
export function RegistrationCard({
  regWarning,
  setRegWarning,
  legalityWarning,
  setLegalityWarning,
}: {
  regWarning?: string | null;
  setRegWarning?: (msg: string | null) => void;
  legalityWarning?: string | null;
  setLegalityWarning?: (msg: string | null) => void;
}) {
  const regNumber = usePlateStore((s) => s.regNumber);
  const setRegNumber = usePlateStore((s) => s.setRegNumber);
  const plateAmount = usePlateStore((s) => s.plateAmount);
  const frontSize = usePlateStore((s) => s.frontSize);
  const rearSize = usePlateStore((s) => s.rearSize);
  const legality = usePlateStore((s) => s.legality);
  const setLegality = usePlateStore((s) => s.setLegality);

  const maxChars = getMaxCharacters(plateAmount, frontSize, rearSize);
  const isLegalMode = legality === 'legal';
  const displayReg = regNumber === 'YOUR REG' ? '' : regNumber;
  const regAnalysis = parseUkRegistration(displayReg, isLegalMode);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setRegWarning?.(null);
    const rawVal = e.target.value.toUpperCase();
    if (isLegalMode) setRegNumber(formatLiveUkReg(rawVal, true).formatted);
    else setRegNumber(rawVal);
  };

  const handleBlur = () => {
    if (isLegalMode && displayReg) {
      const { formatted } = formatLiveUkReg(displayReg, true);
      if (formatted !== displayReg) setRegNumber(formatted);
    }
  };

  return (
    <div className="bld-card glass">
      <h2 className="bld-card-title">Enter Registration</h2>
      <input
        id="reg"
        className="bld-reg"
        value={displayReg}
        onChange={handleInputChange}
        onBlur={handleBlur}
        placeholder="YOUR REG"
        maxLength={maxChars}
        autoComplete="off"
        spellCheck={false}
        aria-label="Your registration"
      />
      <p className="bld-note">
        {plateAmount === 'both'
          ? `Front: max ${rearLimit(frontSize)} chars • Rear: max ${rearLimit(rearSize)} chars`
          : `Maximum ${maxChars} characters (including spaces) allowed`}
      </p>

      {displayReg && (
        <div className="bld-msgs">
          {regAnalysis.isRecognized ? (
            <div className="bld-msg bld-msg-ok">
              <CheckCircle2 size={16} aria-hidden="true" />
              <span>Format: {regAnalysis.formatLabel}</span>
              {isLegalMode && <b>Road Legal</b>}
            </div>
          ) : isLegalMode && regAnalysis.clean.length >= 2 ? (
            <div className="bld-msg bld-msg-warn">
              <AlertCircle size={16} aria-hidden="true" />
              <span>Unrecognised registration format. Our compliance team will manually verify your DVLA entitlement documents before manufacture.</span>
            </div>
          ) : null}
          {legality === 'show plate' && !regAnalysis.isRoadLegalCompliant && (
            <div className="bld-msg bld-msg-info">
              <Info size={16} aria-hidden="true" />
              <span>Show plate selected: custom spacing is permitted for show use, but is not road legal on UK public roads.</span>
            </div>
          )}
        </div>
      )}

      {regWarning && <p className="bld-error">{regWarning}</p>}

      <div className="bld-seg" role="radiogroup" aria-label="Plate type">
        {([
          { label: 'Show Plate', value: 'show plate' },
          { label: 'Legal Plate', value: 'legal' },
        ] as { label: string; value: Legality }[]).map((opt) => (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={legality === opt.value}
            className={`bld-seg-btn ${legality === opt.value ? 'bld-seg-on' : ''}`}
            onClick={() => {
              setLegality(opt.value);
              setLegalityWarning?.(null);
              if (opt.value === 'legal' && displayReg) setRegNumber(formatLiveUkReg(displayReg, true).formatted);
            }}
          >
            {opt.label}
          </button>
        ))}
      </div>
      {legalityWarning && (
        <p id="legalityWarning" className="bld-error">
          {legalityWarning}
        </p>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Step 1 - plate style                                                */
/* ------------------------------------------------------------------ */
export function PlateStyleCard() {
  const plateStyle = usePlateStore((s) => s.plateStyle);
  const setPlateStyle = usePlateStore((s) => s.setPlateStyle);

  return (
    <div className="bld-card glass">
      <StepHeader step={1} title="Plate Style" subtitle="Choose the style of your number plate" />
      <div className="bld-seg bld-seg-grid" role="radiogroup" aria-label="Plate style">
        {STYLE_BUTTONS.map((btn) => {
          const isSelected = plateStyle === btn.value || (btn.value === '4D + Gel (5D)' && plateStyle === '4D Gel');
          return (
            <button key={btn.value} type="button" role="radio" aria-checked={isSelected} className={`bld-seg-btn ${isSelected ? 'bld-seg-on' : ''}`} onClick={() => setPlateStyle(btn.value)}>
              {btn.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Step 2 - customisations                                             */
/* ------------------------------------------------------------------ */
export function CustomisationsCard() {
  const plateAmount = usePlateStore((s) => s.plateAmount);
  const setPlateAmount = usePlateStore((s) => s.setPlateAmount);
  const frontSize = usePlateStore((s) => s.frontSize);
  const setFrontSize = usePlateStore((s) => s.setFrontSize);
  const rearSize = usePlateStore((s) => s.rearSize);
  const setRearSize = usePlateStore((s) => s.setRearSize);
  const setSingleSize = usePlateStore((s) => s.setSingleSize);
  const badge = usePlateStore((s) => s.badge);
  const setBadge = usePlateStore((s) => s.setBadge);
  const hexPlate = usePlateStore((s) => anyHexPlate(s));
  const border = usePlateStore((s) => s.border);
  const setBorder = usePlateStore((s) => s.setBorder);
  const freeKit = usePlateStore((s) => s.freeKit);
  const setFreeKit = usePlateStore((s) => s.setFreeKit);
  const accessories = usePlateStore((s) => s.accessories);
  const setAccessories = usePlateStore((s) => s.setAccessories);

  const [accessoriesOpen, setAccessoriesOpen] = useState(false);
  const accessoriesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!accessoriesOpen) return;
    const onDown = (e: MouseEvent) => {
      if (!accessoriesRef.current?.contains(e.target as Node)) setAccessoriesOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [accessoriesOpen]);

  const toggleAccessory = (value: AccessoryKey) => {
    setAccessories((prev) => (prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value]));
  };

  const accessoriesTotal = accessories.reduce((sum, key) => {
    const item = ACCESSORY_OPTIONS.find((a) => a.value === key);
    return sum + (item ? item.price : 0);
  }, 0);

  return (
    <div className="bld-card glass">
      <StepHeader step={2} title="Customisations" subtitle="Tailor your plates with the available options" />

      <div className="bld-field">
        <span className="bld-label">How many plates?</span>
        <div className="bld-seg" role="radiogroup" aria-label="How many plates">
          {(['both', 'front', 'rear'] as PlateAmount[]).map((option) => (
            <button key={option} type="button" role="radio" aria-checked={plateAmount === option} className={`bld-seg-btn ${plateAmount === option ? 'bld-seg-on' : ''}`} onClick={() => setPlateAmount(option)}>
              {option === 'both' ? 'Pair' : option === 'front' ? 'Front' : 'Rear'}
            </button>
          ))}
        </div>
      </div>

      {plateAmount === 'both' ? (
        <div className="bld-two">
          <Field label="Front Size" htmlFor="frontPlateSize">
            <Select id="frontPlateSize" value={frontSize} onChange={(v) => setFrontSize(v as SizeValue)} options={FRONT_SIZE_OPTIONS} />
          </Field>
          <Field label="Rear Size" htmlFor="rearPlateSize">
            <Select id="rearPlateSize" value={rearSize} onChange={(v) => setRearSize(v as SizeValue)} options={REAR_SIZE_OPTIONS} />
          </Field>
        </div>
      ) : (
        <Field label="Plate Size" htmlFor="plateSize">
          <Select id="plateSize" value={plateAmount === 'front' ? frontSize : rearSize} onChange={(v) => setSingleSize(v as SizeValue)} options={plateAmount === 'rear' ? REAR_SIZE_OPTIONS : FRONT_SIZE_OPTIONS} />
        </Field>
      )}

      <div className={hexPlate ? '' : 'bld-two'}>
        {!hexPlate && (
          <Field label="Badge" htmlFor="plateBadge">
            <Select id="plateBadge" value={badge} onChange={(v) => setBadge(v as BadgeType)} options={BADGE_OPTIONS} />
          </Field>
        )}
        <Field label="Border" htmlFor="PlateBorder">
          <Select
            id="PlateBorder"
            value={border.is4D ? '4d' : border.borderSelected ? border.borderColor : 'none'}
            onChange={(val) => {
              if (val === 'none') setBorder({ borderSelected: false, borderColor: 'none', is4D: false });
              else if (val === '4d') setBorder({ borderSelected: true, borderColor: '4d', is4D: true });
              else setBorder({ borderSelected: true, borderColor: val, is4D: false });
            }}
            options={[
              { value: 'none', label: 'None' },
              { value: 'rgb(0,0,0)', label: 'Black' },
              { value: '4d', label: '4D Black' },
            ]}
          />
        </Field>
      </div>

      <div className="bld-field bld-acc" ref={accessoriesRef}>
        <label htmlFor="PlateAccessories">Accessories</label>
        <button type="button" id="PlateAccessories" className="bld-select bld-acc-btn" aria-expanded={accessoriesOpen} onClick={() => setAccessoriesOpen((p) => !p)}>
          <span>{accessories.length === 0 ? 'Select accessories (optional)' : `${accessories.length} selected (+£${accessoriesTotal.toFixed(2)})`}</span>
          <ChevronDown size={18} aria-hidden="true" />
        </button>
        {accessoriesOpen && (
          <ul className="bld-acc-list glass">
            {ACCESSORY_OPTIONS.map((item) => (
              <li key={item.value}>
                <label className={!item.inStock ? 'bld-out' : undefined}>
                  <input type="checkbox" checked={accessories.includes(item.value)} disabled={!item.inStock} onChange={() => toggleAccessory(item.value)} />
                  <span>{item.label}</span>
                  <b>{item.inStock ? `+£${item.price.toFixed(2)}` : 'Out of stock'}</b>
                </label>
              </li>
            ))}
          </ul>
        )}
      </div>

      <Field label="Free Kit" htmlFor="PlateKit">
        <Select
          id="PlateKit"
          value={freeKit.screws ? 'screws' : 'pads'}
          onChange={(val) => setFreeKit({ pads: val === 'pads', screws: val === 'screws' })}
          options={[
            { value: 'pads', label: 'Pack of 6 Sticky Pads' },
            { value: 'screws', label: 'Screw Fixing Kit with Caps' },
          ]}
        />
      </Field>
    </div>
  );
}
