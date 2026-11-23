import React from 'react';
import { DecimalState } from '../engine/DecimalSolver';

interface DecimalBoardProps {
  num1Str: string;
  num2Str: string;
  operator: string;
  state: DecimalState;
  activeCellId: string | null;
  isShaking: boolean;
  onCellClick: (cellId: string) => void;
}

export const DecimalBoard: React.FC<DecimalBoardProps> = ({
  num1Str,
  num2Str,
  operator,
  state,
  activeCellId,
  isShaking,
  onCellClick
}) => {
  if (!state || !state.steps) {
    return <div className="p-6 text-center text-slate-400 font-sans">กำลังเตรียมกระดานทศนิยม...</div>;
  }

  const currentStep = state.steps[state.activeStepIndex];
  const targetCellId = currentStep ? currentStep.cellId : null;

  const renderCell = (cellId: string, isCarry = false) => {
    const val = state.cellValues[cellId] || '';
    const isActive = cellId === targetCellId;
    const isFilled = val !== '';

    return (
      <div
        key={cellId}
        onClick={() => onCellClick(cellId)}
        className={`flex items-center justify-center font-bold rounded-xl border-2 transition-all select-none cursor-pointer ${
          isCarry
            ? `w-8 h-8 text-sm rounded-lg ${
                isActive
                  ? `border-violet-500 bg-violet-50 text-violet-700 ring-2 ring-violet-300 ring-offset-1 scale-105 ${
                      isShaking ? 'animate-shake border-rose-500 bg-rose-50 text-rose-700' : ''
                    }`
                  : isFilled
                  ? 'border-slate-300 bg-slate-100 text-slate-700'
                  : 'border-dashed border-slate-300 text-slate-300'
              }`
            : `w-10 h-11 text-xl ${
                isActive
                  ? `border-violet-500 bg-violet-50 text-violet-800 ring-2 ring-violet-300 ring-offset-1 scale-105 ${
                      isShaking ? 'animate-shake border-rose-500 bg-rose-50 text-rose-700' : ''
                    }`
                  : isFilled
                  ? 'border-slate-300 bg-white text-slate-800 shadow-sm'
                  : 'border-dashed border-slate-300 bg-slate-50/60 text-slate-300'
              }`
        }`}
      >
        {val}
      </div>
    );
  };

  const isVertical = operator === '+' || operator === '-';

  return (
    <div className="flex flex-col items-center w-full max-w-sm sm:max-w-md mx-auto p-4 bg-white rounded-3xl shadow-lg border border-slate-100">
      {/* Current Step Instruction Banner */}
      <div className="w-full mb-4 py-2 px-3 bg-gradient-to-r from-violet-50 to-purple-50 border border-violet-100 rounded-2xl text-center">
        {currentStep ? (
          <div>
            <p className="text-xs font-medium text-violet-600 mb-0.5">
              ขั้นตอนที่ {state.activeStepIndex + 1} จาก {state.steps.length}
            </p>
            <p className="text-sm font-semibold text-slate-800">{currentStep.instructionTh}</p>
          </div>
        ) : (
          <div>
            <p className="text-sm font-bold text-emerald-600">คำนวณทศนิยมสำเร็จแล้ว!</p>
            <p className="text-xs text-slate-500 mt-0.5">
              คำตอบ = <span className="font-bold text-slate-800">{state.finalAnswerStr}</span>
            </p>
          </div>
        )}
      </div>

      {isVertical ? (
        /* Vertical Alignment for Addition & Subtraction */
        <div className="math-font flex flex-col items-end gap-1.5 py-2 px-4">
          {/* Carry Row */}
          {operator === '+' && (
            <div className="flex items-center gap-1 h-8">
              <span className="text-xs font-sans text-slate-400 mr-1">ทด:</span>
              {Array.from({ length: 5 }).map((_, idx) => {
                const colIdx = 4 - idx;
                return renderCell(`carry_col${colIdx}`, true);
              })}
            </div>
          )}

          {/* Num 1 */}
          <div className="flex items-center gap-1 text-2xl font-bold text-slate-800">
            <div className="w-8" />
            <span className="tracking-widest">{num1Str}</span>
          </div>

          {/* Operator and Num 2 */}
          <div className="flex items-center gap-1 text-2xl font-bold text-slate-800">
            <span className="w-9 text-violet-600 font-sans text-4xl sm:text-5xl font-black flex items-center justify-center leading-none select-none">
              {operator}
            </span>
            <span className="tracking-widest">{num2Str}</span>
          </div>

          {/* Separator line */}
          <div className="w-full h-0.5 bg-slate-700 rounded-full my-1" />

          {/* Answer Row (Digits with Decimal Point) */}
          <div className="flex items-center gap-1">
            <div className="w-8" />
            {Array.from({ length: 5 }).map((_, idx) => {
              const colIdx = 4 - idx;
              return (
                <React.Fragment key={`ans_wrap_${colIdx}`}>
                  {renderCell(`ans_col${colIdx}`)}
                  {colIdx === state.decPointIndex && colIdx > 0 && (
                    <span className="text-2xl font-bold text-slate-800 mx-0.5">.</span>
                  )}
                </React.Fragment>
              );
            })}
          </div>

          <div className="w-full border-b-4 border-double border-slate-700 mt-1" />
        </div>
      ) : (
        /* Horizontal flow for Decimal Multiplication / Division */
        <div className="math-font flex flex-col items-center gap-3 py-2 w-full">
          <div className="flex items-center gap-3 text-2xl font-bold text-slate-800">
            <span>{num1Str}</span>
            <span className="text-violet-600 font-sans text-4xl sm:text-5xl font-black leading-none px-1 select-none">{operator}</span>
            <span>{num2Str}</span>
          </div>

          {operator === '×' && (
            <div className="flex flex-col gap-2.5 p-3.5 bg-violet-50/70 border border-violet-100 rounded-2xl w-full text-sm">
              <div className="flex items-center justify-between">
                <span className="text-slate-600 font-sans">1. ผลคูณจำนวนเต็ม:</span>
                {renderCell('int_prod')}
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-600 font-sans">2. ตำแหน่งทศนิยมรวม:</span>
                {renderCell('dec_places')}
              </div>
            </div>
          )}

          <div className="flex items-center gap-3 pt-2">
            <span className="text-xl font-bold text-slate-400">=</span>
            <div className="px-4 py-2 border-2 border-violet-400 bg-violet-50 text-violet-900 rounded-xl font-bold text-xl min-w-[120px] text-center shadow-sm">
              {state.cellValues['final_ans'] || '?'}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
