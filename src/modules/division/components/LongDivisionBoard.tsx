import React from 'react';
import { LongDivisionState } from '../engine/LongDivisionSolver';

interface LongDivisionBoardProps {
  dividend: number;
  divisor: number;
  state: LongDivisionState;
  activeCellId: string | null;
  isShaking: boolean;
  onCellClick: (cellId: string) => void;
}

export const LongDivisionBoard: React.FC<LongDivisionBoardProps> = ({
  dividend,
  divisor,
  state,
  activeCellId,
  isShaking,
  onCellClick
}) => {
  if (!state || !state.steps) {
    return <div className="p-6 text-center text-slate-400 font-sans">กำลังเตรียมกระดานหารยาว...</div>;
  }

  const currentStep = state.steps[state.activeStepIndex];
  const targetCellId = currentStep ? currentStep.cellId : null;

  const dividendStr = dividend.toString();
  const divisorStr = divisor.toString();
  const colCount = dividendStr.length;

  const renderCell = (cellId: string, customSize = 'w-9 h-10 text-xl') => {
    const val = state.cellValues[cellId] || '';
    const isActive = cellId === targetCellId;
    const isFilled = val !== '';

    return (
      <div
        key={cellId}
        onClick={() => onCellClick(cellId)}
        className={`flex items-center justify-center font-bold rounded-lg border-2 transition-all select-none cursor-pointer ${customSize} ${
          isActive
            ? `border-sky-500 bg-sky-50 text-sky-800 ring-2 ring-sky-300 ring-offset-1 scale-105 ${
                isShaking ? 'animate-shake border-rose-500 bg-rose-50 text-rose-700' : ''
              }`
            : isFilled
            ? 'border-slate-300 bg-white text-slate-800 shadow-sm'
            : 'border-dashed border-slate-300 bg-slate-50/50 text-slate-300'
        }`}
      >
        {val}
      </div>
    );
  };

  // Group steps by subrows to render the table underneath
  const rowIds = Array.from(
    new Set(
      state.steps
        .map((s) => {
          const match = s.cellId.match(/row_(\d+)/);
          return match ? parseInt(match[1]) : null;
        })
        .filter((n): n is number => n !== null)
    )
  ).sort((a, b) => a - b);

  return (
    <div className="flex flex-col items-center w-full max-w-sm sm:max-w-md mx-auto p-4 bg-white rounded-3xl shadow-lg border border-slate-100">
      {/* Step Instruction Banner */}
      <div className="w-full mb-4 py-2 px-3 bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-100 rounded-2xl text-center">
        {currentStep ? (
          <div>
            <p className="text-xs font-medium text-emerald-600 mb-0.5">
              ขั้นตอนที่ {state.activeStepIndex + 1} จาก {state.steps.length}
            </p>
            <p className="text-sm font-semibold text-slate-800">{currentStep.instructionTh}</p>
          </div>
        ) : (
          <div>
            <p className="text-sm font-bold text-emerald-600">หารยาวเสร็จสิ้นแล้ว!</p>
            <p className="text-xs text-slate-500 mt-0.5">
              ผลหาร = <span className="font-bold text-slate-800">{state.finalQuotient}</span>
              {state.finalRemainder > 0 && (
                <span> เศษ <span className="font-bold text-rose-600">{state.finalRemainder}</span></span>
              )}
            </p>
          </div>
        )}
      </div>

      {/* Division Table Layout */}
      <div className="math-font flex flex-col items-start overflow-x-auto py-2 px-2 max-w-full">
        {/* Row 1: Quotient Input Cells (above the horizontal division bar) */}
        <div className="flex items-center gap-1.5 ml-14 sm:ml-16 mb-1">
          {dividendStr.split('').map((_, colIdx) => (
            <div key={`q_wrap_${colIdx}`} className="w-9 h-10 flex items-center justify-center">
              {/* Only show input box if this column has a quotient step */}
              {state.steps.some((s) => s.cellId === `quotient_${colIdx}`) ? (
                renderCell(`quotient_${colIdx}`)
              ) : (
                <div className="w-9 h-10" />
              )}
            </div>
          ))}
        </div>

        {/* Row 2: Divisor | SVG Bracket + Dividend */}
        <div className="flex items-center">
          {/* Divisor */}
          <div className="w-12 sm:w-14 text-right pr-2 font-bold text-2xl text-slate-800 select-none">
            {divisorStr}
          </div>

          {/* SVG Bracket and Dividend */}
          <div className="relative flex items-center pt-1.5 pl-2">
            {/* SVG Bracket Line */}
            <svg
              className="absolute top-0 left-0 w-full h-full pointer-events-none text-slate-800"
              style={{ overflow: 'visible' }}
            >
              {/* Right-curving vertical bracket ')' */}
              <path
                d="M 3 4 C 8 14, 8 28, 3 38"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
              />
              {/* Top horizontal line */}
              <line
                x1="3"
                y1="4"
                x2="100%"
                y2="4"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </svg>

            {/* Dividend Digits */}
            <div className="flex items-center gap-1.5 pl-1">
              {dividendStr.split('').map((digit, idx) => (
                <div
                  key={`dividend_${idx}`}
                  className="w-9 h-10 flex items-center justify-center font-bold text-2xl text-slate-900"
                >
                  {digit}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Working Sub-Rows (Product, Difference, Bring-down) */}
        <div className="flex flex-col ml-14 sm:ml-16 mt-2 gap-1.5">
          {rowIds.map((rowId, rIndex) => {
            const rowSteps = state.steps.filter((s) => s.cellId.startsWith(`row_${rowId}_`));
            const isProduct = rowSteps.some((s) => s.stepType === 'product');

            return (
              <React.Fragment key={`row_${rowId}`}>
                <div className="flex items-center gap-1.5">
                  {Array.from({ length: colCount }).map((_, cIdx) => {
                    const stepForCell = rowSteps.find((s) => s.cellId === `row_${rowId}_col_${cIdx}`);
                    return (
                      <div key={`cell_${rowId}_${cIdx}`} className="w-9 h-10 flex items-center justify-center">
                        {stepForCell ? renderCell(stepForCell.cellId) : null}
                      </div>
                    );
                  })}
                </div>

                {/* Subtraction line under product row */}
                {isProduct && (
                  <div className="w-full h-0.5 bg-slate-500 rounded-full my-0.5" />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>
    </div>
  );
};
