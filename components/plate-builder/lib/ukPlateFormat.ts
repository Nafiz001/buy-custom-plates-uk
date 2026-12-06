/**
 * UK Registration Format Recognition and Legal Spacing Engine
 * Strictly follows DVLA and UK Statutory Instruments (SI 2001/561 Schedule 3).
 */

export type UkRegFormatType =
  | 'modern'                  // Current UK (2001–present): LLNN LLL (e.g. AB12 CDE)
  | 'prefix'                  // Prefix (1983–2001): LNNN LLL (e.g. A123 BCD)
  | 'suffix'                  // Suffix (1963–1983): LLL NNNL (e.g. ABC 123D)
  | 'dateless_letter_first'   // Dateless (1903–1963): L/LL/LLL + N/NN/NNN/NNNN (e.g. ABC 123, A 1)
  | 'dateless_number_first'   // Dateless reversed: N/NN/NNN/NNNN + L/LL/LLL (e.g. 123 ABC, 1 A)
  | 'northern_irish'          // Northern Irish (contains I or Z): e.g. BAZ 1234, AZ 1234, WIL 1234
  | 'q_registration'          // Q-series: Q + 1-3 digits + 3 letters (e.g. Q123 ABC)
  | 'specialist_diplomatic'   // Diplomatic: 3 digits + D/X + 3 digits (e.g. 123 D 456)
  | 'specialist_military'     // Military: 2 digits + 2 letters + 2 digits (e.g. 12 AB 34)
  | 'unrecognised';

export interface UkRegRecognitionResult {
  raw: string;                 // Trimmed uppercase input
  clean: string;               // Alphanumeric only (all spaces removed)
  formatted: string;           // Legally formatted registration with exact standard spacing
  formatType: UkRegFormatType;
  formatLabel: string;         // User-facing label
  isRecognized: boolean;       // True if matches an official UK format
  isRoadLegalCompliant: boolean;
  description: string;
}

/**
 * Recognizes and formats a UK vehicle registration string according to official UK statutory patterns.
 *
 * @param input Raw registration string entered by user
 * @param enforceLegal When true (Road Legal selected), forces official group spacing.
 *                     When false (Show Plate selected), preserves custom spacing if valid,
 *                     but still identifies whether it complies with legal spacing.
 */
export function parseUkRegistration(
  input: string,
  enforceLegal: boolean = true
): UkRegRecognitionResult {
  const raw = (input || '').trim().toUpperCase();
  const clean = raw.replace(/[^A-Z0-9]/g, '');

  if (!clean) {
    return {
      raw,
      clean: '',
      formatted: raw,
      formatType: 'unrecognised',
      formatLabel: 'Unrecognised',
      isRecognized: false,
      isRoadLegalCompliant: false,
      description: 'Enter a valid UK registration number.',
    };
  }

  // 1. Current UK Registrations (2001 onwards): LLNN LLL (e.g. AB12 CDE)
  // 2 letters + 2 digits + 3 letters (Total 7 characters)
  const modernMatch = clean.match(/^([A-Z]{2}[0-9]{2})([A-Z]{3})$/);
  if (modernMatch) {
    const formatted = `${modernMatch[1]} ${modernMatch[2]}`;
    return {
      raw,
      clean,
      formatted: enforceLegal ? formatted : raw,
      formatType: 'modern',
      formatLabel: 'Current UK Format (2001+)',
      isRecognized: true,
      isRoadLegalCompliant: raw === formatted,
      description: 'Standard modern UK registration layout with DVLA group spacing.',
    };
  }

  // 2. Q-Series Registrations: Q + 1-3 digits + 3 letters (e.g. Q123 ABC)
  const qMatch = clean.match(/^(Q[0-9]{1,3})([A-Z]{3})$/);
  if (qMatch) {
    const formatted = `${qMatch[1]} ${qMatch[2]}`;
    return {
      raw,
      clean,
      formatted: enforceLegal ? formatted : raw,
      formatType: 'q_registration',
      formatLabel: 'Q-Series Registration',
      isRecognized: true,
      isRoadLegalCompliant: raw === formatted,
      description: 'Special kit car or reconstructed vehicle registration.',
    };
  }

  // 3. Prefix Registrations (1983–2001): 1 letter (not Q) + 1-3 digits + 3 letters (e.g. A123 BCD, A1 BCD)
  const prefixMatch = clean.match(/^([A-Z][0-9]{1,3})([A-Z]{3})$/);
  if (prefixMatch && !clean.startsWith('Q')) {
    const formatted = `${prefixMatch[1]} ${prefixMatch[2]}`;
    return {
      raw,
      clean,
      formatted: enforceLegal ? formatted : raw,
      formatType: 'prefix',
      formatLabel: 'Prefix Format (1983–2001)',
      isRecognized: true,
      isRoadLegalCompliant: raw === formatted,
      description: 'Single-letter year prefix followed by 1–3 digits and 3-letter sequence.',
    };
  }

  // 4. Suffix Registrations (1963–1983): 3 letters + 1-3 digits + 1 letter (e.g. ABC 123D, ABC 1D)
  const suffixMatch = clean.match(/^([A-Z]{3})([0-9]{1,3}[A-Z])$/);
  if (suffixMatch) {
    const formatted = `${suffixMatch[1]} ${suffixMatch[2]}`;
    return {
      raw,
      clean,
      formatted: enforceLegal ? formatted : raw,
      formatType: 'suffix',
      formatLabel: 'Suffix Format (1963–1983)',
      isRecognized: true,
      isRoadLegalCompliant: raw === formatted,
      description: '3-letter sequence followed by 1–3 digits and year suffix letter.',
    };
  }

  // 5. Specialist Diplomatic: 3 digits + D/X + 3 digits (e.g. 123 D 456)
  const diplomaticMatch = clean.match(/^([0-9]{3})([DX])([0-9]{3})$/);
  if (diplomaticMatch) {
    const formatted = `${diplomaticMatch[1]} ${diplomaticMatch[2]} ${diplomaticMatch[3]}`;
    return {
      raw,
      clean,
      formatted: enforceLegal ? formatted : raw,
      formatType: 'specialist_diplomatic',
      formatLabel: 'Diplomatic Registration',
      isRecognized: true,
      isRoadLegalCompliant: raw === formatted,
      description: 'Official diplomatic or consular vehicle registration format.',
    };
  }

  // 6. Specialist Military: 2 digits + 2 letters + 2 digits (e.g. 12 AB 34)
  const militaryMatch = clean.match(/^([0-9]{2})([A-Z]{2})([0-9]{2})$/);
  if (militaryMatch) {
    const formatted = `${militaryMatch[1]} ${militaryMatch[2]} ${militaryMatch[3]}`;
    return {
      raw,
      clean,
      formatted: enforceLegal ? formatted : raw,
      formatType: 'specialist_military',
      formatLabel: 'Military Registration',
      isRecognized: true,
      isRoadLegalCompliant: raw === formatted,
      description: 'Armed forces / military vehicle registration format.',
    };
  }

  // Helper: Checks if a letter group contains Northern Irish identifier letters 'I' or 'Z'
  const isNiLetterGroup = (letters: string) => /[IZ]/.test(letters);

  // 7. Dateless & Northern Irish (Letters First): 1–3 letters + 1–4 digits (Total max 7 characters)
  // Examples: A 1, AB 12, ABC 123, AZ 1234, BAZ 1234, WIL 1234, GAZ 123, ABZ 12
  const datelessLetterMatch = clean.match(/^([A-Z]{1,3})([0-9]{1,4})$/);
  if (datelessLetterMatch && clean.length <= 7) {
    const letters = datelessLetterMatch[1];
    const numbers = datelessLetterMatch[2];
    const isNI = isNiLetterGroup(letters);
    const formatted = `${letters} ${numbers}`;
    return {
      raw,
      clean,
      formatted: enforceLegal ? formatted : raw,
      formatType: isNI ? 'northern_irish' : 'dateless_letter_first',
      formatLabel: isNI ? 'Northern Irish Registration' : 'Dateless Format (Letters First)',
      isRecognized: true,
      isRoadLegalCompliant: raw === formatted,
      description: isNI
        ? 'Northern Irish registration featuring official I or Z county code sequence.'
        : 'Historic dateless registration with letters preceding digits.',
    };
  }

  // 8. Dateless & Northern Irish (Numbers First): 1–4 digits + 1–3 letters (Total max 7 characters)
  // Examples: 1 A, 12 AB, 123 ABC, 1234 AZ, 1234 BAZ
  const datelessNumberMatch = clean.match(/^([0-9]{1,4})([A-Z]{1,3})$/);
  if (datelessNumberMatch && clean.length <= 7) {
    const numbers = datelessNumberMatch[1];
    const letters = datelessNumberMatch[2];
    const isNI = isNiLetterGroup(letters);
    const formatted = `${numbers} ${letters}`;
    return {
      raw,
      clean,
      formatted: enforceLegal ? formatted : raw,
      formatType: isNI ? 'northern_irish' : 'dateless_number_first',
      formatLabel: isNI ? 'Northern Irish (Reversed)' : 'Dateless Format (Numbers First)',
      isRecognized: true,
      isRoadLegalCompliant: raw === formatted,
      description: isNI
        ? 'Reversed Northern Irish registration featuring I or Z county code.'
        : 'Historic reversed dateless registration with digits preceding letters.',
    };
  }

  // 9. Unrecognised / Non-standard Pattern
  return {
    raw,
    clean,
    formatted: raw,
    formatType: 'unrecognised',
    formatLabel: 'Unrecognised Format',
    isRecognized: false,
    isRoadLegalCompliant: false,
    description:
      'This registration does not match standard UK DVLA formats and will require manual review.',
  };
}

/**
 * Convenience helper to return just the formatted string.
 */
export function formatUkReg(input: string, isRoadLegal: boolean = true): string {
  return parseUkRegistration(input, isRoadLegal).formatted;
}

/**
 * Live progressive formatting for UK registrations as characters are typed or backspaced.
 * Handles both complete recognized patterns and in-progress patterns (e.g. LLNN being typed).
 */
export function formatLiveUkReg(
  input: string,
  isRoadLegal: boolean = true
): { formatted: string; isRecognized: boolean } {
  if (!isRoadLegal) {
    return { formatted: (input || '').toUpperCase(), isRecognized: false };
  }

  const raw = (input || '').toUpperCase();
  const clean = raw.replace(/[^A-Z0-9]/g, '');

  if (!clean) {
    return { formatted: '', isRecognized: false };
  }

  // 1. Full/complete modern: LLNN LLL (e.g. AB12 CDE)
  const modernComplete = clean.match(/^([A-Z]{2}[0-9]{2})([A-Z]{3})$/);
  if (modernComplete) {
    return { formatted: `${modernComplete[1]} ${modernComplete[2]}`, isRecognized: true };
  }

  // 2. Partial modern being typed: LLNN + 1 or 2 letters (e.g. AB12 C, AB12 CD)
  const modernPartial = clean.match(/^([A-Z]{2}[0-9]{2})([A-Z]{1,2})$/);
  if (modernPartial) {
    return { formatted: `${modernPartial[1]} ${modernPartial[2]}`, isRecognized: false };
  }

  // 3. Q-Series: Q + 1-3 digits + 3 letters (e.g. Q123 ABC)
  const qComplete = clean.match(/^(Q[0-9]{1,3})([A-Z]{3})$/);
  if (qComplete) {
    return { formatted: `${qComplete[1]} ${qComplete[2]}`, isRecognized: true };
  }
  const qPartial = clean.match(/^(Q[0-9]{1,3})([A-Z]{1,2})$/);
  if (qPartial) {
    return { formatted: `${qPartial[1]} ${qPartial[2]}`, isRecognized: false };
  }

  // 4. Prefix: 1 letter (not Q) + 1-3 digits + 3 letters (e.g. A123 BCD, A1 BCD)
  const prefixComplete = clean.match(/^([A-Z][0-9]{1,3})([A-Z]{3})$/);
  if (prefixComplete && !clean.startsWith('Q')) {
    return { formatted: `${prefixComplete[1]} ${prefixComplete[2]}`, isRecognized: true };
  }
  // Partial prefix: 1 letter + 1-3 digits + 1 or 2 letters (e.g. A123 B, A123 BC)
  const prefixPartial = clean.match(/^([A-Z][0-9]{1,3})([A-Z]{1,2})$/);
  if (prefixPartial && !clean.startsWith('Q')) {
    return { formatted: `${prefixPartial[1]} ${prefixPartial[2]}`, isRecognized: false };
  }

  // 5. Suffix: 3 letters + 1-3 digits + 1 letter (e.g. ABC 123D, ABC 1D, PEL 111N)
  const suffixComplete = clean.match(/^([A-Z]{3})([0-9]{1,3}[A-Z])$/);
  if (suffixComplete) {
    return { formatted: `${suffixComplete[1]} ${suffixComplete[2]}`, isRecognized: true };
  }

  // 6. Specialist Diplomatic: 3 digits + D/X + 3 digits (e.g. 123 D 456)
  const diplomaticComplete = clean.match(/^([0-9]{3})([DX])([0-9]{3})$/);
  if (diplomaticComplete) {
    return { formatted: `${diplomaticComplete[1]} ${diplomaticComplete[2]} ${diplomaticComplete[3]}`, isRecognized: true };
  }
  const diplomaticPartial = clean.match(/^([0-9]{3})([DX])([0-9]{1,2})$/);
  if (diplomaticPartial) {
    return { formatted: `${diplomaticPartial[1]} ${diplomaticPartial[2]} ${diplomaticPartial[3]}`, isRecognized: false };
  }

  // 7. Specialist Military: 2 digits + 2 letters + 2 digits (e.g. 12 AB 34)
  const militaryComplete = clean.match(/^([0-9]{2})([A-Z]{2})([0-9]{2})$/);
  if (militaryComplete) {
    return { formatted: `${militaryComplete[1]} ${militaryComplete[2]} ${militaryComplete[3]}`, isRecognized: true };
  }
  const militaryPartial = clean.match(/^([0-9]{2})([A-Z]{2})([0-9]{1})$/);
  if (militaryPartial) {
    return { formatted: `${militaryPartial[1]} ${militaryPartial[2]} ${militaryPartial[3]}`, isRecognized: false };
  }

  // 8. Dateless / NI (Letters first): 1-3 letters + 1-4 digits (e.g. A 1, AB 12, ABC 123, BAZ 1234)
  const datelessLetter = clean.match(/^([A-Z]{1,3})([0-9]{1,4})$/);
  if (datelessLetter && clean.length <= 7) {
    return { formatted: `${datelessLetter[1]} ${datelessLetter[2]}`, isRecognized: true };
  }

  // 9. Dateless / NI (Numbers first): 1-4 digits + 1-3 letters (e.g. 1 A, 12 AB, 123 ABC, 1234 A)
  const datelessNumber = clean.match(/^([0-9]{1,4})([A-Z]{1,3})$/);
  if (datelessNumber && clean.length <= 7) {
    return { formatted: `${datelessNumber[1]} ${datelessNumber[2]}`, isRecognized: true };
  }

  // Preserve trailing space if typed by user
  if (raw.endsWith(' ')) {
    return { formatted: raw.replace(/\s+/g, ' '), isRecognized: false };
  }
  const singleSpaced = raw.replace(/\s+/g, ' ');
  return { formatted: singleSpaced, isRecognized: false };
}
