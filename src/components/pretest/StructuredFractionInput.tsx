import React from 'react';

export interface FractionValue {
  whole?: string;
  num?: string;
  den?: string;
}

interface StructuredFractionInputProps {
  value: FractionValue;
  activeField: 'whole' | 'num' | 'den';
  onFieldSelect: (field: 'whole' | 'num' | 'den') => void;
  isMixed: boolean;
  isShaking?: boolean;
  lang?: 'th' | 'en';
}

export const StructuredFractionInput: React.FC<StructuredFractionInputProps> = ({
  value,
  activeField,
  onFieldSelect,
  isMixed,
  isShaking = false,
  lang = 'th'
}) => {
  const wholeLabel = lang === 'th' ? 'จำนวนเต็ม' : 'Whole';
  const numLabel = lang === 'th' ? 'ตัวเศษ' : 'Numerator';
  const denLabel = lang === 'th' ? 'ตัวส่วน' : 'Denominator';

  const renderBox = (
    field: 'whole' | 'num' | 'den',
    widthHeight: string,
    fontSize: string,
    label: string
  ) => {
    const isActive = activeField === field;
    const val = value[field] || '';

    return (
      <div className="flex flex-col items-center">
        <button
          type="button"
          onClick={() => onFieldSelect(field)}
          className={`flex items-center justify-center font-black rounded-2xl border-2 transition-all cursor-pointer select-none ${widthHeight} ${fontSize} ${
            isActive
              ? `border-amber-500 bg-amber-50 text-amber-950 ring-4 ring-amber-200 shadow-md scale-105 ${
                  isShaking ? 'animate-shake border-rose-500 bg-rose-50 text-rose-700' : ''
                }`
              : val
              ? 'border-slate-300 bg-white text-slate-800 shadow-sm hover:border-slate-400'
              : 'border-dashed border-slate-300 bg-slate-50/70 text-slate-300 hover:border-slate-400'
          }`}
          title={label}
        >
          {val ? <span>{val}</span> : <span className="text-slate-300 font-normal">?</span>}
        </button>
        <span className="text-[10px] text-slate-400 mt-1 font-semibold">{label}</span>
      </div>
    );
  };

  return (
    <div className="flex flex-col items-center py-2 select-none">
      <div className="flex items-center justify-center gap-3">
        {/* Whole number part for mixed fractions */}
        {isMixed && (
          <div className="flex items-center gap-3 pr-2">
            {renderBox('whole', 'w-14 h-16', 'text-3xl', wholeLabel)}
          </div>
        )}

        {/* Fraction part (Numerator over Denominator) */}
        <div className="flex flex-col items-center">
          {renderBox('num', isMixed ? 'w-13 h-12' : 'w-16 h-14', isMixed ? 'text-2xl' : 'text-3xl', numLabel)}
          <div className={`h-1 bg-slate-800 rounded-full my-1.5 ${isMixed ? 'w-16' : 'w-20'}`} />
          {renderBox('den', isMixed ? 'w-13 h-12' : 'w-16 h-14', isMixed ? 'text-2xl' : 'text-3xl', denLabel)}
        </div>
      </div>

      {/* Helpful order hint */}
      <p className="text-[11px] font-medium text-slate-400 mt-2.5 text-center select-none">
        {isMixed
          ? lang === 'th'
            ? '💡 ลำดับการใส่: จำนวนเต็ม ➔ ตัวเศษ ➔ ตัวส่วน (หรือแตะเลือกช่องได้อิสระ)'
            : '💡 Order: Whole ➔ Numerator ➔ Denominator (or tap any box)'
          : lang === 'th'
          ? '💡 ลำดับการใส่: ตัวเศษ ➔ ตัวส่วน (หรือแตะเลือกช่องได้อิสระ)'
          : '💡 Order: Numerator ➔ Denominator (or tap any box)'}
      </p>
    </div>
  );
};
