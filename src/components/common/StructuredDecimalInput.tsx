import React from 'react';

export interface DecimalValue {
  whole: string;
  decimal: string;
}

interface StructuredDecimalInputProps {
  value: DecimalValue;
  activeField: 'whole' | 'decimal';
  onFieldSelect: (field: 'whole' | 'decimal') => void;
  isShaking?: boolean;
  lang?: 'th' | 'en';
}

export const StructuredDecimalInput: React.FC<StructuredDecimalInputProps> = ({
  value,
  activeField,
  onFieldSelect,
  isShaking = false,
  lang = 'th'
}) => {
  const wholeLabel = lang === 'th' ? 'หน้าจุดทศนิยม' : 'Whole Part';
  const decimalLabel = lang === 'th' ? 'หลังจุดทศนิยม' : 'Decimal Part';

  const renderBox = (
    field: 'whole' | 'decimal',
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
          className={`flex items-center justify-center font-mono font-black rounded-2xl border-2 sm:border-3 transition-all cursor-pointer select-none ${widthHeight} ${fontSize} ${
            isActive
              ? `border-violet-600 bg-violet-50 text-violet-950 ring-4 ring-violet-200 shadow-md scale-105 ${
                  isShaking ? 'animate-shake border-rose-500 bg-rose-50 text-rose-700' : ''
                }`
              : val
              ? 'border-slate-300 bg-white text-slate-800 shadow-xs hover:border-slate-400'
              : 'border-dashed border-slate-300 bg-slate-50/70 text-slate-300 hover:border-slate-400'
          }`}
          title={label}
        >
          {val ? (
            <span>{val}</span>
          ) : isActive ? (
            <span className="text-violet-400 animate-pulse font-normal">_</span>
          ) : (
            <span className="text-slate-300 font-normal">?</span>
          )}
        </button>
        <span className="text-[11px] text-slate-500 mt-1.5 font-bold">{label}</span>
      </div>
    );
  };

  return (
    <div className="flex flex-col items-center py-2 select-none">
      <div className="flex items-center justify-center gap-2 sm:gap-3">
        {/* Whole number part (หน้าจุดทศนิยม) */}
        {renderBox('whole', 'w-24 sm:w-28 h-16 sm:h-18', 'text-2xl sm:text-3xl', wholeLabel)}

        {/* Prominent Decimal Point Dot */}
        <div className="flex flex-col items-center justify-center pb-5">
          <span className="text-4xl sm:text-5xl font-black text-slate-800 leading-none px-1 select-none">
            .
          </span>
        </div>

        {/* Decimal part (หลังจุดทศนิยม) */}
        {renderBox('decimal', 'w-24 sm:w-28 h-16 sm:h-18', 'text-2xl sm:text-3xl', decimalLabel)}
      </div>

      {/* Helpful guidance */}
      <p className="text-[11px] font-medium text-slate-400 mt-2 text-center select-none">
        {lang === 'th'
          ? '💡 ลำดับการใส่: หน้าจุดทศนิยม ➔ หลังจุดทศนิยม (หรือแตะเลือกช่องได้อิสระ)'
          : '💡 Order: Whole part ➔ Decimal part (or tap any box)'}
      </p>
    </div>
  );
};
