import React from 'react';
import { AdditionState } from '../engine/AdditionSolver';

interface AdditionBoardProps {
  operands: number[];
  state: AdditionState;
  activeCellId: string | null;
  isShaking: boolean;
  onCellClick: (cellId: string) => void;
  lang?: 'th' | 'en';
}

export const AdditionBoard: React.FC<AdditionBoardProps> = ({
  operands,
  state,
  activeCellId,
  isShaking,
  onCellClick,
  lang = 'th'
}) => {
  const currentStep = state.steps[state.activeStepIndex];
  const targetCellId = currentStep ? currentStep.cellId : null;

  const totalSum = operands.reduce((a, b) => a + b, 0);
  const maxDigits = Math.max(...operands.map(n => n.toString().length), totalSum.toString().length);
  const totalCols = maxDigits + 1; // +1 for '+' sign column

  const reversedOperands = operands.map(n => n.toString().split('').reverse());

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
            ? `w-8 h-8 text-sm font-bold rounded-lg border-2 ${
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
                  ? `border-emerald-500 bg-emerald-50 text-emerald-800 ring-2 ring-emerald-300 ring-offset-1 scale-105 ${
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

  const isHighlighted = (cellId: string) => {
    return currentStep?.highlightCells.includes(cellId);
  };

  return (
    <div className="flex flex-col items-center w-full max-w-sm mx-auto p-4 bg-white rounded-3xl shadow-lg border border-slate-100">
      {/* Current Step Instruction Banner */}
      <div className="w-full mb-4 py-2 px-3 bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-100 rounded-2xl text-center">
        {currentStep ? (
          <div>
            <p className="text-xs font-medium text-emerald-600 mb-0.5">
              {lang === 'th'
                ? `ขั้นตอนที่ ${state.activeStepIndex + 1} จาก ${state.steps.length}`
                : `Step ${state.activeStepIndex + 1} of ${state.steps.length}`}
            </p>
            <p className="text-sm font-semibold text-slate-800">
              {lang === 'th' ? currentStep.instructionTh : currentStep.instructionEn}
            </p>
          </div>
        ) : (
          <p className="text-sm font-semibold text-emerald-600">
            {lang === 'th' ? '🎉 ยอดเยี่ยม! คำนวณเสร็จเรียบร้อยแล้ว' : '🎉 Excellent! Calculation complete'}
          </p>
        )}
      </div>

      {/* Vertical Math Board */}
      <div className="flex flex-col items-end gap-1.5 py-2 px-4 bg-slate-50/50 rounded-2xl border border-slate-100 font-mono">
        {/* Row 0: Carry Row */}
        <div className="flex items-center gap-2 h-9 mb-1">
          <div className="w-6" /> {/* Spacer for operator column */}
          {Array.from({ length: totalCols - 1 }).map((_, idx) => {
            const colIndex = totalCols - 2 - idx;
            const cellId = `carry_col${colIndex}`;
            return (
              <div key={cellId} className="w-11 flex justify-center">
                {colIndex > 0 && renderInputBox(cellId, true)}
              </div>
            );
          })}
        </div>

        {/* Operands Rows */}
        {operands.map((op, opIdx) => {
          const revDigits = reversedOperands[opIdx];
          const isLastOp = opIdx === operands.length - 1;

          return (
            <div key={`op_row_${opIdx}`} className="flex items-center gap-2 h-12">
              <div className="w-8 text-3xl sm:text-4xl font-black text-emerald-600 flex items-center justify-center leading-none select-none">
                {isLastOp ? '+' : ''}
              </div>
              {Array.from({ length: totalCols - 1 }).map((_, idx) => {
                const colIndex = totalCols - 2 - idx;
                const digit = revDigits[colIndex];
                const cellId = `op_${opIdx}_col${colIndex}`;
                const highlighted = isHighlighted(cellId);

                return (
                  <div
                    key={cellId}
                    className={`w-11 h-12 flex items-center justify-center text-2xl font-bold rounded-xl transition-all ${
                      highlighted
                        ? 'bg-emerald-100 text-emerald-900 border-2 border-emerald-400 scale-105 shadow-sm'
                        : 'text-slate-700'
                    }`}
                  >
                    {digit !== undefined ? digit : ''}
                  </div>
                );
              })}
            </div>
          );
        })}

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

        {/* Double Underline when completed */}
        <div className={`w-full h-1 border-b-2 border-double border-slate-700 mt-1 transition-opacity ${
          state.isComplete ? 'opacity-100' : 'opacity-0'
        }`} />
      </div>
    </div>
  );
};
