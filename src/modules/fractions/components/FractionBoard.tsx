import React from 'react';
import { FractionState } from '../engine/FractionSolver';

interface FractionBoardProps {
  data: FractionState['data'];
  state: FractionState;
  activeCellId: string | null;
  isShaking: boolean;
  onCellClick: (cellId: string) => void;
  lang?: 'th' | 'en';
}

export const FractionBoard: React.FC<FractionBoardProps> = ({
  data,
  state,
  activeCellId,
  isShaking,
  onCellClick,
  lang = 'th'
}) => {
  if (!data || !state || !state.steps) {
    return <div className="p-6 text-center text-slate-400 font-sans">กำลังเตรียมกระดานเศษส่วน...</div>;
  }

  const currentStep = state.steps[state.activeStepIndex];
  const targetCellId = currentStep ? currentStep.cellId : null;

  const renderCell = (cellId: string, placeholder = '?', isLarge = false) => {
    const val = state.cellValues[cellId] || '';
    const isActive = cellId === targetCellId;
    const isFilled = val !== '';

    return (
      <div
        key={cellId}
        onClick={() => onCellClick(cellId)}
        className={`flex items-center justify-center font-bold rounded-2xl border-2 transition-all select-none cursor-pointer ${
          isLarge ? 'w-13 h-13 text-2xl' : 'w-12 h-12 text-xl'
        } ${
          isActive
            ? `border-amber-500 bg-amber-50 text-amber-900 ring-2 ring-amber-300 ring-offset-1 scale-105 shadow-md ${
                isShaking ? 'animate-shake border-rose-500 bg-rose-50 text-rose-700' : ''
              }`
            : isFilled
            ? 'border-slate-300 bg-white text-slate-800 shadow-sm'
            : 'border-dashed border-slate-300 bg-slate-50/60 text-slate-400'
        }`}
      >
        {isFilled ? val : placeholder}
      </div>
    );
  };

  const hasLcm = state.steps.some((s) => s.cellId === 'lcm_den');
  const hasReciprocal = state.steps.some((s) => s.cellId === 'recip_num');
  const hasSimp = state.steps.some((s) => s.cellId === 'simp_num');
  const hasMixed = state.steps.some((s) => s.cellId === 'mixed_whole');

  return (
    <div className="flex flex-col items-center w-full max-w-sm sm:max-w-md mx-auto p-4 bg-white rounded-3xl shadow-lg border border-slate-100">
      {/* Current Step Instruction Banner */}
      <div className="w-full mb-4 py-2.5 px-3 bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200/80 rounded-2xl text-center">
        {currentStep ? (
          <div>
            <p className="text-xs font-semibold text-amber-700 mb-0.5">
              {lang === 'th'
                ? `ขั้นตอนที่ ${state.activeStepIndex + 1} จาก ${state.steps.length}`
                : `Step ${state.activeStepIndex + 1} of ${state.steps.length}`}
            </p>
            <p className="text-sm font-bold text-slate-800 leading-snug">
              {lang === 'th' ? currentStep.instructionTh : currentStep.instructionEn}
            </p>
          </div>
        ) : (
          <div>
            <p className="text-sm font-extrabold text-emerald-600">
              {lang === 'th' ? '🎉 ยอดเยี่ยมมาก! คำนวณเศษส่วนสำเร็จ' : '🎉 Excellent! Fraction complete'}
            </p>
            <p className="text-xs text-slate-500 mt-0.5">
              {lang === 'th' ? 'คำตอบสุดท้าย = ' : 'Final Answer = '}
              <span className="font-extrabold text-slate-800 text-sm">{state.finalDisplay}</span>
            </p>
          </div>
        )}
      </div>

      {/* Main Fraction Equations Container */}
      <div className="flex flex-col items-center gap-4 py-2 w-full font-mono">
        {/* Row 1: The Initial Problem */}
        {data.mode === 'improper_to_mixed' ? (
          <div className="flex items-center gap-3 p-3 bg-amber-50/50 rounded-2xl border border-amber-100">
            <span className="text-xs font-sans text-amber-800 font-bold">
              {lang === 'th' ? 'เศษเกิน:' : 'Improper Fraction:'}
            </span>
            <div className="flex flex-col items-center">
              <span className="px-2 py-0.5 text-2xl font-black text-slate-800">{data.num1}</span>
              <div className="w-12 h-0.5 bg-slate-800 rounded-full" />
              <span className="px-2 py-0.5 text-2xl font-black text-slate-800">{data.den1}</span>
            </div>
          </div>
        ) : data.mode === 'mixed_to_improper' ? (
          <div className="flex items-center gap-3 p-3 bg-amber-50/50 rounded-2xl border border-amber-100">
            <span className="text-xs font-sans text-amber-800 font-bold">
              {lang === 'th' ? 'จำนวนคละ:' : 'Mixed Number:'}
            </span>
            <div className="flex items-center gap-2">
              <span className="text-3xl font-black text-slate-800">{data.whole1}</span>
              <div className="flex flex-col items-center">
                <span className="px-2 py-0.5 text-xl font-bold text-slate-800">{data.num1}</span>
                <div className="w-10 h-0.5 bg-slate-800 rounded-full" />
                <span className="px-2 py-0.5 text-xl font-bold text-slate-800">{data.den1}</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-3 text-2xl font-bold text-slate-800">
            {/* Fraction 1 */}
            <div className="flex flex-col items-center">
              <span className="px-2 py-0.5 text-2xl font-black">{data.num1}</span>
              <div className="w-12 h-0.5 bg-slate-800 rounded-full" />
              <span className="px-2 py-0.5 text-2xl font-black">{data.den1}</span>
            </div>

            {/* Operator */}
            <span className="text-5xl text-amber-600 font-sans font-black leading-none px-1 select-none">{data.operator}</span>

            {/* Fraction 2 */}
            <div className="flex flex-col items-center">
              <span className="px-2 py-0.5 text-2xl font-black">{data.num2}</span>
              <div className="w-12 h-0.5 bg-slate-800 rounded-full" />
              <span className="px-2 py-0.5 text-2xl font-black">{data.den2}</span>
            </div>
          </div>
        )}

        {/* Row 2: Intermediate Conversion (LCM adjustment) */}
        {hasLcm && (
          <div className="flex flex-col items-center p-3 bg-amber-50/60 rounded-2xl border border-amber-100 w-full animate-pop">
            <span className="text-xs font-sans text-amber-800 font-bold mb-2">
              {lang === 'th'
                ? `ปรับตัวส่วนให้เท่ากัน (ค.ร.น. = ${state.commonDen}):`
                : `Common Denominator (LCM = ${state.commonDen}):`}
            </span>
            <div className="flex items-center gap-3">
              <span className="text-xl font-bold text-slate-400">=</span>

              {/* Adjusted Fraction 1 */}
              <div className="flex flex-col items-center gap-1">
                {renderCell('adj_num1')}
                <div className="w-12 h-0.5 bg-slate-700 rounded-full" />
                <div className="w-11 h-8 flex items-center justify-center font-bold text-lg text-slate-700">
                  {state.cellValues['lcm_den'] ? state.cellValues['lcm_den'] : renderCell('lcm_den')}
                </div>
              </div>

              <span className="text-3xl sm:text-4xl text-amber-600 font-sans font-black leading-none px-1 select-none">{data.operator}</span>

              {/* Adjusted Fraction 2 */}
              <div className="flex flex-col items-center gap-1">
                {renderCell('adj_num2')}
                <div className="w-12 h-0.5 bg-slate-700 rounded-full" />
                <div className="w-11 h-8 flex items-center justify-center font-bold text-lg text-slate-700">
                  {state.cellValues['lcm_den'] || '?'}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Inversion Row for Division */}
        {hasReciprocal && (
          <div className="flex flex-col items-center p-3 bg-sky-50/60 rounded-2xl border border-sky-100 w-full animate-pop">
            <span className="text-xs font-sans text-sky-800 font-bold mb-2">
              {lang === 'th' ? 'เปลี่ยนหารเป็นคูณ แล้วกลับเศษเป็นส่วน:' : 'Keep, Change, Flip (Invert divisor):'}
            </span>
            <div className="flex items-center gap-3">
              <span className="text-xl font-bold text-slate-400">=</span>
              {/* Fraction 1 */}
              <div className="flex flex-col items-center">
                <span className="px-2 py-0.5 text-xl font-bold">{data.num1}</span>
                <div className="w-10 h-0.5 bg-slate-800 rounded-full" />
                <span className="px-2 py-0.5 text-xl font-bold">{data.den1}</span>
              </div>

              <span className="text-3xl sm:text-4xl text-sky-600 font-sans font-black leading-none px-1 select-none">×</span>

              {/* Inverted Fraction 2 */}
              <div className="flex flex-col items-center gap-1">
                {renderCell('recip_num')}
                <div className="w-12 h-0.5 bg-slate-700 rounded-full" />
                {renderCell('recip_den')}
              </div>
            </div>
          </div>
        )}

        {/* Result Fraction Row (Both Numerator & Denominator) */}
        {(state.steps.some(s => s.cellId === 'res_num') || data.mode === 'mixed_to_improper') && (
          <div className="flex items-center gap-3 pt-1">
            <span className="text-2xl font-bold text-slate-500">=</span>
            <div className="flex flex-col items-center gap-1">
              {renderCell('res_num')}
              <div className="w-14 h-0.5 bg-slate-800 rounded-full" />
              {renderCell('res_den')}
            </div>
          </div>
        )}

        {/* Simplification Row (เศษส่วนอย่างต่ำ) */}
        {hasSimp && (
          <div className="flex items-center gap-3 p-3 bg-emerald-50 border border-emerald-200 rounded-2xl animate-pop w-full justify-center">
            <span className="text-xs font-sans text-emerald-800 font-bold">
              {lang === 'th' ? 'ทอนเป็นเศษส่วนอย่างต่ำ:' : 'Simplest Form:'}
            </span>
            <span className="text-xl font-bold text-slate-400">=</span>
            <div className="flex flex-col items-center gap-1">
              {renderCell('simp_num')}
              <div className="w-12 h-0.5 bg-slate-800 rounded-full" />
              {renderCell('simp_den')}
            </div>
          </div>
        )}

        {/* Mixed Number Row (แปลงเป็นจำนวนคละ) */}
        {hasMixed && (
          <div className="flex items-center gap-3 p-3 bg-indigo-50 border border-indigo-200 rounded-2xl animate-pop w-full justify-center">
            <span className="text-xs font-sans text-indigo-800 font-bold">
              {lang === 'th' ? 'แปลงเป็นจำนวนคละ:' : 'Mixed Number:'}
            </span>
            <span className="text-xl font-bold text-slate-400">=</span>
            <div className="flex items-center gap-2">
              {/* Whole integer box */}
              {renderCell('mixed_whole', '?', true)}
              {/* Fraction box (if remainder > 0) */}
              {state.steps.some((s) => s.cellId === 'mixed_num') && (
                <div className="flex flex-col items-center gap-1">
                  {renderCell('mixed_num')}
                  <div className="w-11 h-0.5 bg-slate-800 rounded-full" />
                  {renderCell('mixed_den')}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
