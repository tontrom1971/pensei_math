import React from 'react';

export interface DivisionRemainderValue {
  quotient: string;
  remainder: string;
}

interface StructuredDivisionInputProps {
  value: DivisionRemainderValue;
  activeField: 'quotient' | 'remainder';
  onFieldSelect: (field: 'quotient' | 'remainder') => void;
  isShaking?: boolean;
  lang?: 'th' | 'en';
}

export const StructuredDivisionInput: React.FC<StructuredDivisionInputProps> = ({
  value,
  activeField,
  onFieldSelect,
  isShaking = false,
  lang = 'th'
}) => {
  const quotientLabel = lang === 'th' ? 'ผลหาร' : 'Quotient';
  const remainderLabel = lang === 'th' ? 'เศษเหลือ' : 'Remainder';
  const sepLabel = lang === 'th' ? 'เศษ' : 'R';

  const renderBox = (field: 'quotient' | 'remainder', label: string) => {
    const isActive = activeField === field;
    const val = value[field] || '';

    return (
      <div className="flex flex-col items-center">
        <span className="text-xs font-bold text-slate-500 mb-1">{label}</span>
        <button
          type="button"
          onClick={() => onFieldSelect(field)}
          className={`w-24 h-16 flex items-center justify-center text-3xl font-black rounded-2xl border-2 transition-all cursor-pointer select-none ${
            isActive
              ? `border-sky-500 bg-sky-50 text-sky-950 ring-4 ring-sky-200 shadow-md scale-105 ${
                  isShaking ? 'animate-shake border-rose-500 bg-rose-50 text-rose-700' : ''
                }`
              : val
              ? 'border-slate-300 bg-white text-slate-800 shadow-sm hover:border-slate-400'
              : 'border-dashed border-slate-300 bg-slate-50/70 text-slate-300 hover:border-slate-400'
          }`}
        >
          {val ? <span>{val}</span> : <span className="text-slate-300 font-normal text-2xl">?</span>}
        </button>
      </div>
    );
  };

  return (
    <div className="flex items-center justify-center gap-4 py-2 select-none">
      {renderBox('quotient', quotientLabel)}
      <span className="text-2xl font-black text-slate-400 self-end mb-4">{sepLabel}</span>
      {renderBox('remainder', remainderLabel)}
    </div>
  );
};
