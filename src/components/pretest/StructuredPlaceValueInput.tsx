import React from 'react';

export interface PlaceValueDigits {
  [placeKey: string]: string; // e.g. { '0': '6', '1': '2' } -> '26'
}

interface StructuredPlaceValueInputProps {
  digits: PlaceValueDigits;
  activePlaceIndex: number;
  totalWholePlaces: number; // Number of integer columns (e.g. 2 for 2-digit answer)
  decimalPlaces?: number; // 0 for integers, 1 for .0, 2 for .00
  onSelectPlace: (placeIndex: number) => void;
  isShaking?: boolean;
  operandTop?: number | string;
  operandBottom?: number | string;
  operator?: string;
  lang?: 'th' | 'en';
}

export const StructuredPlaceValueInput: React.FC<StructuredPlaceValueInputProps> = ({
  digits,
  activePlaceIndex,
  totalWholePlaces,
  decimalPlaces = 0,
  onSelectPlace,
  isShaking = false,
  operandTop,
  operandBottom,
  operator = '−',
  lang = 'th'
}) => {
  const getPlaceLabel = (placeIndex: number): string => {
    if (lang === 'en') {
      if (placeIndex === -1) return 'Tenths';
      if (placeIndex === -2) return 'Hundredths';
      if (placeIndex === 0) return 'Ones';
      if (placeIndex === 1) return 'Tens';
      if (placeIndex === 2) return 'Hundreds';
      if (placeIndex === 3) return 'Thousands';
      if (placeIndex === 4) return 'Ten-Thous';
      return `Place ${placeIndex}`;
    }
    if (placeIndex === -1) return 'ส่วนสิบ';
    if (placeIndex === -2) return 'ส่วนร้อย';
    if (placeIndex === 0) return 'หน่วย';
    if (placeIndex === 1) return 'สิบ';
    if (placeIndex === 2) return 'ร้อย';
    if (placeIndex === 3) return 'พัน';
    if (placeIndex === 4) return 'หมื่น';
    return `หลัก ${placeIndex}`;
  };

  // Build column keys from left to right
  // e.g. for totalWholePlaces = 2, decimalPlaces = 0: [1, 0] (สิบ, หน่วย)
  // e.g. for totalWholePlaces = 2, decimalPlaces = 1: [1, 0, -1] (สิบ, หน่วย, ส่วนสิบ)
  const columns: number[] = [];
  for (let p = totalWholePlaces - 1; p >= 0; p--) {
    columns.push(p);
  }

  const decimalColumns: number[] = [];
  for (let d = 1; d <= decimalPlaces; d++) {
    decimalColumns.push(-d);
  }

  // Format operands into padded digit characters for vertical alignment
  const formatOperandDigits = (val?: number | string): { wholeDigits: string[]; decDigits: string[] } => {
    if (val === undefined || val === null) return { wholeDigits: [], decDigits: [] };
    const str = val.toString().trim();
    if (decimalPlaces > 0 && str.includes('.')) {
      const [whole, dec] = str.split('.');
      const wholePad = whole.padStart(totalWholePlaces, ' ');
      const decPad = (dec || '').padEnd(decimalPlaces, '0');
      return { wholeDigits: wholePad.split(''), decDigits: decPad.split('') };
    } else {
      const wholePad = str.padStart(totalWholePlaces, ' ');
      return { wholeDigits: wholePad.split(''), decDigits: [] };
    }
  };

  const topFormatted = formatOperandDigits(operandTop);
  const bottomFormatted = formatOperandDigits(operandBottom);

  const renderDigitBox = (placeIndex: number) => {
    const isActive = activePlaceIndex === placeIndex;
    const val = digits[placeIndex.toString()] || '';
    const label = getPlaceLabel(placeIndex);

    return (
      <div key={`col_${placeIndex}`} className="flex flex-col items-center">
        {/* Label on top of box */}
        <span
          className={`text-[10px] font-bold mb-1 transition-colors select-none ${
            isActive ? 'text-sky-700' : 'text-slate-400'
          }`}
        >
          {label}
        </span>

        {/* Input Box */}
        <button
          type="button"
          onClick={() => onSelectPlace(placeIndex)}
          className={`w-13 h-14 sm:w-14 sm:h-16 flex items-center justify-center text-3xl sm:text-4xl font-mono font-black rounded-2xl border-2 sm:border-3 transition-all cursor-pointer select-none ${
            isActive
              ? `border-sky-500 bg-sky-50 text-sky-950 ring-4 ring-sky-200 shadow-md scale-105 ${
                  isShaking ? 'animate-shake border-rose-500 bg-rose-50 text-rose-700 ring-rose-200' : ''
                }`
              : val
              ? 'border-slate-300 bg-white text-slate-800 shadow-xs hover:border-slate-400'
              : 'border-dashed border-slate-300 bg-slate-50/70 text-slate-300 hover:border-slate-400'
          }`}
        >
          {val ? (
            <span>{val}</span>
          ) : isActive ? (
            <span className="text-sky-500 animate-pulse text-2xl">_</span>
          ) : (
            <span className="text-slate-300 font-normal text-2xl">?</span>
          )}
        </button>
      </div>
    );
  };

  return (
    <div className="flex flex-col items-center py-2 select-none">
      {/* VERTICAL COLUMN ARITHMETIC DISPLAY (Aligned directly over the answer boxes) */}
      {operandTop !== undefined && operandBottom !== undefined && (
        <div className="mb-4 flex flex-col items-end font-mono text-3xl sm:text-4xl font-black text-slate-800 tracking-wider pr-1">
          {/* Top Row: Minuend / Multiplicand / Addend 1 */}
          <div className="flex items-center gap-2">
            <span className="w-8" />
            <div className="flex items-center gap-2">
              {topFormatted.wholeDigits.map((char, i) => (
                <span
                  key={`top_w_${i}`}
                  className="w-13 sm:w-14 text-center inline-block"
                >
                  {char === ' ' ? '\u00A0' : char}
                </span>
              ))}
              {decimalPlaces > 0 && (
                <>
                  <span className="text-center font-bold text-slate-400">.</span>
                  {topFormatted.decDigits.map((char, i) => (
                    <span
                      key={`top_d_${i}`}
                      className="w-13 sm:w-14 text-center inline-block"
                    >
                      {char}
                    </span>
                  ))}
                </>
              )}
            </div>
          </div>

          {/* Bottom Row: Subtrahend / Multiplier / Addend 2 with Operator */}
          <div className="flex items-center gap-2 my-0.5">
            <span className="w-9 sm:w-10 text-center text-amber-600 font-sans text-4xl sm:text-5xl font-black leading-none drop-shadow-2xs select-none">
              {operator}
            </span>
            <div className="flex items-center gap-2">
              {bottomFormatted.wholeDigits.map((char, i) => (
                <span
                  key={`bot_w_${i}`}
                  className="w-13 sm:w-14 text-center inline-block"
                >
                  {char === ' ' ? '\u00A0' : char}
                </span>
              ))}
              {decimalPlaces > 0 && (
                <>
                  <span className="text-center font-bold text-slate-400">.</span>
                  {bottomFormatted.decDigits.map((char, i) => (
                    <span
                      key={`bot_d_${i}`}
                      className="w-13 sm:w-14 text-center inline-block"
                    >
                      {char}
                    </span>
                  ))}
                </>
              )}
            </div>
          </div>

          {/* Divider Line */}
          <div className="w-full h-1 bg-slate-800 rounded-full my-1" />
        </div>
      )}

      {/* ANSWER DIGIT BOXES ALIGNED TO PLACE VALUES */}
      <div className="flex items-center justify-center gap-2">
        {/* Whole Number Columns (Left-to-Right: Hundreds -> Tens -> Ones) */}
        {columns.map((placeIdx) => renderDigitBox(placeIdx))}

        {/* Decimal Point & Decimal Columns (If applicable) */}
        {decimalPlaces > 0 && (
          <>
            <span className="text-4xl font-black text-slate-500 self-end mb-4 font-mono">.</span>
            {decimalColumns.map((placeIdx) => renderDigitBox(placeIdx))}
          </>
        )}
      </div>

      {/* Helper guidance hint underneath */}
      <p className="text-[11px] font-medium text-slate-400 mt-3 text-center">
        {lang === 'en' ? (
          <>
            💡 Enter digits starting from <span className="font-bold text-sky-600">Ones</span>, then auto-advance left (or tap any column).
          </>
        ) : (
          <>
            💡 กดเลขใน <span className="font-bold text-sky-600">หลักหน่วย</span> ก่อน แล้วระบบจะขยับไปหลักสิบอัตโนมัติ (หรือแตะเลือกหลักได้อิสระ)
          </>
        )}
      </p>
    </div>
  );
};
