import React from 'react';
import { SubtractionState } from '../engine/SubtractionSolver';

interface SubtractionBoardProps {
  minuend: number;
  subtrahend: number;
  state: SubtractionState;
  activeCellId: string | null;
  isShaking: boolean;
  onCellClick: (cellId: string) => void;
  lang?: 'th' | 'en';
}

export const SubtractionBoard: React.FC<SubtractionBoardProps> = ({
  minuend,
  subtrahend,
  state,
  activeCellId,
  isShaking,
  onCellClick,
  lang = 'th'
}) => {
  const currentStep = state.steps[state.activeStepIndex];
  const targetCellId = currentStep ? currentStep.cellId : null;

  const minStr = minuend.toString();
  const subStr = subtrahend.toString();
  const maxDigits = Math.max(minStr.length, subStr.length);
  const totalCols = maxDigits + 1; // +1 for '-' sign

  const minDigitsRev = minStr.split('').reverse();
  const subDigitsRev = subStr.split('').reverse();

  const isHighlighted = (cellId: string) => {
    return currentStep?.highlightCells.includes(cellId);
  };

  const currentVal = currentStep ? state.cellValues[currentStep.cellId] || '' : '';

  const renderInputBox = (cellId: string, isBorrow = false) => {
    const val = state.cellValues[cellId] || '';
    const isActive = cellId === targetCellId;
    const isFilled = val !== '';
    const isMultiDigit = currentStep?.cellId === cellId && !!currentStep?.expectedValue && currentStep.expectedValue.length > 1;

    return (
      <div
        key={cellId}
        onClick={() => onCellClick(cellId)}
        className={`flex items-center justify-center transition-all select-none cursor-pointer ${
          isBorrow
            ? `w-10 sm:w-11 h-8 text-sm font-bold rounded-lg border-2 ${
                isActive
                  ? `border-amber-500 bg-amber-50 text-amber-700 ring-2 ring-amber-300 ring-offset-1 scale-110 ${
                      isShaking ? 'animate-shake border-rose-500 bg-rose-50 text-rose-700' : ''
                    }`
                  : isFilled
                  ? 'border-amber-300 bg-amber-50 text-amber-900 font-semibold'
                  : 'border-dashed border-slate-300 text-slate-300'
              }`
            : `w-11 h-12 text-2xl font-bold rounded-xl border-2 ${
                isActive
                  ? `border-sky-500 bg-sky-50 text-sky-800 ring-2 ring-sky-300 ring-offset-1 scale-105 ${
                      isShaking ? 'animate-shake border-rose-500 bg-rose-50 text-rose-700' : ''
                    }`
                  : isFilled
                  ? 'border-slate-300 bg-white text-slate-900 shadow-sm'
                  : 'border-dashed border-slate-300 bg-slate-50/60 text-slate-300'
              }`
        }`}
      >
        {val !== '' ? (
          <span className="flex items-center justify-center">
            {val}
            {isActive && isMultiDigit && val.length < currentStep.expectedValue.length && (
              <span className="animate-pulse text-amber-500 text-xs">_</span>
            )}
          </span>
        ) : isActive && isBorrow && isMultiDigit ? (
          <span className="text-amber-400/80 font-bold text-xs select-none tracking-tight animate-pulse">
            {currentStep.expectedValue}
          </span>
        ) : null}
      </div>
    );
  };

  return (
    <div className="flex flex-col items-center w-full max-w-sm mx-auto p-4 bg-white rounded-3xl shadow-lg border border-slate-100">
      {/* Current Step Instruction Banner */}
      <div className="w-full mb-4 py-2 px-3 bg-gradient-to-r from-cyan-50 to-sky-50 border border-cyan-100 rounded-2xl text-center">
        {currentStep ? (
          <div>
            <p className="text-xs font-medium text-cyan-600 mb-0.5">
              {lang === 'th'
                ? `ขั้นตอนที่ ${state.activeStepIndex + 1} จาก ${state.steps.length}`
                : `Step ${state.activeStepIndex + 1} of ${state.steps.length}`}
            </p>
            <p className="text-sm font-semibold text-slate-800">
              {lang === 'th' ? currentStep.instructionTh : currentStep.instructionEn}
            </p>
            {currentVal === '1' && currentStep.expectedValue.length > 1 && (
              <div className="mt-1.5 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-100 border border-amber-200 text-amber-800 text-xs font-medium animate-bounce">
                <span>💡</span>
                <span>
                  {lang === 'th'
                    ? `ยืมมา 10 รวมกับ ${currentStep.expectedValue.slice(1)} เดิม ➔ กดเลข ${currentStep.expectedValue.slice(1)} ต่อได้เลยจ้า`
                    : `Type ${currentStep.expectedValue.slice(1)} next to complete ${currentStep.expectedValue}`}
                </span>
              </div>
            )}
          </div>
        ) : (
          <p className="text-sm font-semibold text-cyan-600">
            {lang === 'th' ? '🎉 ยอดเยี่ยม! ลบเลขถูกต้องครบถ้วน' : '🎉 Excellent! Subtraction complete'}
          </p>
        )}
      </div>

      {/* Vertical Subtraction Board */}
      <div className="flex flex-col items-end gap-1.5 py-2 px-4 bg-slate-50/50 rounded-2xl border border-slate-100 font-mono">
        {/* Row 0: Borrow Row (Regrouped numbers above minuend) */}
        <div className="flex items-center gap-2 h-9 mb-1">
          <div className="w-6" /> {/* Spacer */}
          {Array.from({ length: totalCols - 1 }).map((_, idx) => {
            const colIndex = totalCols - 2 - idx;
            // Check if there is a borrow cell needed for this column
            const hasSlash = state.steps.some(s => s.cellId === `slash_col${colIndex}`);
            const hasTopBorrow = state.steps.some(s => s.cellId === `top_borrow_col${colIndex}`);
            const cellId = hasSlash ? `slash_col${colIndex}` : hasTopBorrow ? `top_borrow_col${colIndex}` : null;

            return (
              <div key={`borrow_slot_${colIndex}`} className="w-11 flex justify-center">
                {cellId ? renderInputBox(cellId, true) : null}
              </div>
            );
          })}
        </div>

        {/* Minuend Row */}
        <div className="flex items-center gap-2 h-12">
          <div className="w-6" />
          {Array.from({ length: totalCols - 1 }).map((_, idx) => {
            const colIndex = totalCols - 2 - idx;
            const digit = minDigitsRev[colIndex];
            const cellId = `min_col${colIndex}`;
            const isSlashed =
              state.cellValues[`slash_col${colIndex}`] !== undefined ||
              state.cellValues[`top_borrow_col${colIndex}`] !== undefined;
            const highlighted = isHighlighted(cellId);

            return (
              <div
                key={cellId}
                className={`relative w-11 h-12 flex items-center justify-center text-2xl font-bold rounded-xl transition-all ${
                  highlighted
                    ? 'bg-cyan-100 text-cyan-900 border-2 border-cyan-400 scale-105 shadow-sm'
                    : 'text-slate-800'
                }`}
              >
                {digit !== undefined ? digit : ''}
                {isSlashed && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="w-8 h-0.5 bg-rose-500 rotate-45 transform rounded-full" />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Subtrahend Row */}
        <div className="flex items-center gap-2 h-12">
          <div className="w-8 text-3xl sm:text-4xl font-black text-rose-600 flex items-center justify-center leading-none select-none">−</div>
          {Array.from({ length: totalCols - 1 }).map((_, idx) => {
            const colIndex = totalCols - 2 - idx;
            const digit = subDigitsRev[colIndex];
            const cellId = `sub_col${colIndex}`;
            const highlighted = isHighlighted(cellId);

            return (
              <div
                key={cellId}
                className={`w-11 h-12 flex items-center justify-center text-2xl font-bold rounded-xl transition-all ${
                  highlighted
                    ? 'bg-rose-100 text-rose-900 border-2 border-rose-400 scale-105 shadow-sm'
                    : 'text-slate-700'
                }`}
              >
                {digit !== undefined ? digit : ''}
              </div>
            );
          })}
        </div>

        {/* Separator Line */}
        <div className="w-full h-0.5 bg-slate-800 my-1 rounded-full" />

        {/* Result Row */}
        <div className="flex items-center gap-2 h-14">
          <div className="w-6" />
          {Array.from({ length: totalCols - 1 }).map((_, idx) => {
            const colIndex = totalCols - 2 - idx;
            const cellId = `res_col${colIndex}`;
            return (
              <div key={cellId} className="w-11 flex justify-center">
                {renderInputBox(cellId, false)}
              </div>
            );
          })}
        </div>

        {/* Double Underline */}
        <div
          className={`w-full h-1 border-b-2 border-double border-slate-700 mt-1 transition-opacity ${
            state.isComplete ? 'opacity-100' : 'opacity-0'
          }`}
        />
      </div>
    </div>
  );
};
