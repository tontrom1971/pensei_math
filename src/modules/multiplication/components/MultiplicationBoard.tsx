import React from 'react';
import { MultiplicationState } from '../engine/MultiplicationSolver';

interface MultiplicationBoardProps {
  multiplicand: number;
  multiplier: number;
  state: MultiplicationState;
  activeCellId: string | null;
  isShaking: boolean;
  onCellClick: (cellId: string) => void;
}

export const MultiplicationBoard: React.FC<MultiplicationBoardProps> = ({
  multiplicand,
  multiplier,
  state,
  activeCellId,
  isShaking,
  onCellClick
}) => {
  const currentStep = state.steps[state.activeStepIndex];
  const targetCellId = currentStep ? currentStep.cellId : null;

  // Total columns needed
  const total = multiplicand * multiplier;
  const colCount = Math.max(multiplicand.toString().length, total.toString().length) + 1; // +1 for operators

  const mCandStr = multiplicand.toString();
  const mPlierStr = multiplier.toString();

  const isHighlighted = (cellId: string) => {
    return currentStep?.highlightCells.includes(cellId);
  };

  // Helper for input cell rendering
  const renderInputBox = (cellId: string, isCarry = false) => {
    const val = state.cellValues[cellId] || '';
    const isActive = cellId === targetCellId;
    const isFilled = val !== '';

    return (
      <div
        key={cellId}
        onClick={() => onCellClick(cellId)}
        className={`flex items-center justify-center transition-all select-none cursor-pointer ${
          isCarry
            ? `w-8 h-8 text-base font-bold rounded-lg border-2 ${
                isActive
                  ? `border-amber-500 bg-amber-50 text-amber-700 ring-2 ring-amber-300 ring-offset-1 scale-110 ${
                      isShaking ? 'animate-shake border-rose-500 bg-rose-50 text-rose-700' : ''
                    }`
                  : isFilled
                  ? 'border-slate-300 bg-slate-100 text-slate-700'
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
        {val}
      </div>
    );
  };

  return (
    <div className="flex flex-col items-center w-full max-w-sm mx-auto p-4 bg-white rounded-3xl shadow-lg border border-slate-100">
      {/* Current Step Instruction Banner */}
      <div className="w-full mb-4 py-2 px-3 bg-gradient-to-r from-sky-50 to-indigo-50 border border-sky-100 rounded-2xl text-center">
        {currentStep ? (
          <div>
            <p className="text-xs font-medium text-sky-600 mb-0.5">ขั้นตอนที่ {state.activeStepIndex + 1} จาก {state.steps.length}</p>
            <p className="text-sm font-semibold text-slate-800">{currentStep.instructionTh}</p>
          </div>
        ) : (
          <p className="text-sm font-bold text-emerald-600">คำนวณถูกต้องเรียบร้อยแล้ว!</p>
        )}
      </div>

      {/* Main Calculation Grid */}
      <div className="math-font text-2xl flex flex-col items-end gap-1.5 py-2">
        {/* Carry Row 2 (if multiplier has 2 digits) */}
        {mPlierStr.length > 1 && (
          <div className="flex items-center gap-1.5 h-8">
            <span className="text-xs font-sans text-slate-400 mr-1">ทด:</span>
            {Array.from({ length: colCount - 1 }).map((_, idx) => {
              const colIdx = colCount - 2 - idx;
              return renderInputBox(`carry2_col${colIdx}`, true);
            })}
          </div>
        )}

        {/* Carry Row 1 */}
        <div className="flex items-center gap-1.5 h-8">
          <span className="text-xs font-sans text-slate-400 mr-1">ทด:</span>
          {Array.from({ length: colCount - 1 }).map((_, idx) => {
            const colIdx = colCount - 2 - idx;
            return renderInputBox(`carry1_col${colIdx}`, true);
          })}
        </div>

        {/* Multiplicand Row */}
        <div className="flex items-center gap-1.5 mt-1">
          <div className="w-11 h-12" /> {/* Empty operator placeholder */}
          {Array.from({ length: colCount - 1 - mCandStr.length }).map((_, i) => (
            <div key={`cand_pad_${i}`} className="w-11 h-12" />
          ))}
          {mCandStr.split('').map((ch, idx) => {
            const colRevIdx = mCandStr.length - 1 - idx;
            const highlighted = isHighlighted(`cand_${colRevIdx}`);
            return (
              <div
                key={`cand_${idx}`}
                className={`w-11 h-12 flex items-center justify-center font-bold text-slate-800 rounded-xl transition-all ${
                  highlighted ? 'bg-sky-100 text-sky-700 ring-2 ring-sky-400 scale-105' : ''
                }`}
              >
                {ch}
              </div>
            );
          })}
        </div>

        {/* Multiplier Row (with Multiplication symbol) */}
        <div className="flex items-center gap-1.5">
          <div className="w-11 h-12 flex items-center justify-center font-black text-sky-600 text-4xl sm:text-5xl leading-none select-none">
            ×
          </div>
          {Array.from({ length: colCount - 1 - mPlierStr.length }).map((_, i) => (
            <div key={`plier_pad_${i}`} className="w-11 h-12" />
          ))}
          {mPlierStr.split('').map((ch, idx) => {
            const colRevIdx = mPlierStr.length - 1 - idx;
            const highlighted = isHighlighted(`plier_${colRevIdx}`);
            return (
              <div
                key={`plier_${idx}`}
                className={`w-11 h-12 flex items-center justify-center font-bold text-slate-800 rounded-xl transition-all ${
                  highlighted ? 'bg-amber-100 text-amber-700 ring-2 ring-amber-400 scale-105' : ''
                }`}
              >
                {ch}
              </div>
            );
          })}
        </div>

        {/* Separator line 1 */}
        <div className="w-full h-0.5 bg-slate-700 rounded-full my-1" />

        {/* Partial Product Row 1 (ones digit product) */}
        <div className="flex items-center gap-1.5">
          <div className="w-11 h-12" />
          {Array.from({ length: colCount - 1 }).map((_, idx) => {
            const colIdx = colCount - 2 - idx;
            return renderInputBox(`p1_col${colIdx}`);
          })}
        </div>

        {/* Partial Product Row 2 (tens digit product, if applicable) */}
        {mPlierStr.length > 1 && (
          <>
            <div className="flex items-center gap-1.5">
              <div className="w-11 h-12 flex items-center justify-center font-black text-emerald-600 text-3xl sm:text-4xl leading-none select-none">
                +
              </div>
              {Array.from({ length: colCount - 1 }).map((_, idx) => {
                const colIdx = colCount - 2 - idx;
                return renderInputBox(`p2_col${colIdx}`);
              })}
            </div>

            {/* Separator line 2 */}
            <div className="w-full h-0.5 bg-slate-700 rounded-full my-1" />

            {/* Total Row */}
            <div className="flex items-center gap-1.5">
              <div className="w-11 h-12" />
              {Array.from({ length: colCount - 1 }).map((_, idx) => {
                const colIdx = colCount - 2 - idx;
                return renderInputBox(`total_col${colIdx}`);
              })}
            </div>

            {/* Double underline for final total */}
            <div className="w-full border-b-4 border-double border-slate-700 -mt-0.5" />
          </>
        )}
      </div>
    </div>
  );
};
