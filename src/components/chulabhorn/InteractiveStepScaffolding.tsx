import React, { useState, useEffect } from 'react';
import { IGuidedStep, IVariableDefinition } from '../../data/chulabhorn/chulabhornNov25Problems';
import { soundEffects } from '../../core/audio/SoundEffects';
import { MathExpression, UniversalMathText } from '../../core/math';

interface InteractiveStepScaffoldingProps {
  questionNumber: number;
  steps: IGuidedStep[];
  variableDefinitions?: IVariableDefinition[];
  onAllStepsCompleted?: () => void;
}

export const InteractiveStepScaffolding: React.FC<InteractiveStepScaffoldingProps> = ({
  questionNumber,
  steps,
  variableDefinitions = [],
  onAllStepsCompleted
}) => {
  // Current active step index (0-based)
  const [activeStepIndex, setActiveStepIndex] = useState<number>(0);
  // Store user inputs for each step: stepIndex -> string
  const [stepInputs, setStepInputs] = useState<Record<number, string>>({});
  // Status of each step: 'idle' | 'correct' | 'wrong'
  const [stepStatuses, setStepStatuses] = useState<Record<number, 'idle' | 'correct' | 'wrong'>>({});
  // Show hint message when wrong
  const [stepHints, setStepHints] = useState<Record<number, string>>({});

  // Reset state when switching questions
  useEffect(() => {
    setActiveStepIndex(0);
    setStepInputs({});
    setStepStatuses({});
    setStepHints({});
  }, [questionNumber]);

  const handleInputChange = (stepIdx: number, val: string) => {
    setStepInputs(prev => ({ ...prev, [stepIdx]: val }));
    // If was wrong, clear the wrong state so user can try again
    if (stepStatuses[stepIdx] === 'wrong') {
      setStepStatuses(prev => ({ ...prev, [stepIdx]: 'idle' }));
    }
  };

  const handleCheckStep = (stepIdx: number) => {
    const currentStep = steps[stepIdx];
    const userVal = (stepInputs[stepIdx] || '').trim().replace(/,/g, '');
    const expected = String(currentStep.expectedAnswer ?? '').trim().replace(/,/g, '');

    if (!userVal) return;

    // Check equality (case-insensitive and number tolerant)
    const isNumMatch = !isNaN(Number(userVal)) && !isNaN(Number(expected))
      ? Math.abs(Number(userVal) - Number(expected)) < 0.001
      : userVal.toLowerCase() === expected.toLowerCase();

    if (isNumMatch) {
      soundEffects.playCorrect();
      setStepStatuses(prev => ({ ...prev, [stepIdx]: 'correct' }));
      setStepHints(prev => ({ ...prev, [stepIdx]: '' }));

      // Unlock next step or finish
      if (stepIdx + 1 < steps.length) {
        setActiveStepIndex(stepIdx + 1);
      } else {
        // Completed all steps!
        onAllStepsCompleted?.();
      }
    } else {
      soundEffects.playError();
      setStepStatuses(prev => ({ ...prev, [stepIdx]: 'wrong' }));
      setStepHints(prev => ({
        ...prev,
        [stepIdx]: currentStep.hintOnWrong || 'ยังไม่ถูกต้อง ลองคำนวณตามสูตรอีกครั้งนะ!'
      }));
    }
  };

  const allCompleted = steps.every((_, idx) => stepStatuses[idx] === 'correct');

  return (
    <div className="bg-slate-900 border border-indigo-500/30 rounded-2xl p-5 md:p-6 shadow-xl space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-indigo-600/30 border border-indigo-400/40 flex items-center justify-center text-lg">
            🧭
          </div>
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <span>ระบบพาทำทีละขั้น (Interactive Step-by-Step)</span>
              {allCompleted && (
                <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 font-bold">
                  ✓ พาทำครบทุกขั้นแล้ว!
                </span>
              )}
            </h3>
            <p className="text-xs text-slate-400">
              อ่านวิธีคิด คำนวณ และกรอกตัวเลขในแต่ละขั้นเพื่อปลดล็อกขั้นถัดไป
            </p>
          </div>
        </div>

        {/* Progress indicator */}
        <div className="flex items-center gap-2 bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800 text-xs font-mono">
          <span className="text-slate-400">ความคืบหน้า:</span>
          <span className="text-indigo-400 font-bold">
            {Object.values(stepStatuses).filter(s => s === 'correct').length} / {steps.length} ขั้น
          </span>
        </div>
      </div>

      {/* Variable Definitions Callout (บอกว่าตัวแปรอะไรแทนอะไร) */}
      {variableDefinitions && variableDefinitions.length > 0 && (
        <div className="bg-slate-950/90 border border-amber-500/30 rounded-xl p-3.5 space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-400">
            <span>🏷️</span>
            <span>นิยามตัวแปรและความหมายในข้อนี้ (Variable Definitions):</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
            {variableDefinitions.map((v, vIdx) => (
              <div
                key={vIdx}
                className="bg-slate-900/80 px-2.5 py-1.5 rounded-lg border border-slate-800 flex items-baseline gap-2"
              >
                <span className="font-mono font-bold text-sky-400 bg-sky-950/60 px-1.5 py-0.5 rounded border border-sky-500/30 shrink-0">
                  <MathExpression math={v.symbol} />
                </span>
                <div className="text-slate-300 leading-tight">
                  = <UniversalMathText text={v.meaning} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Steps List */}
      <div className="space-y-4">
        {steps.map((st, idx) => {
          const isUnlocked = idx <= activeStepIndex;
          const isCurrent = idx === activeStepIndex && !allCompleted;
          const status = stepStatuses[idx] || 'idle';
          const isCorrect = status === 'correct';
          const isWrong = status === 'wrong';

          return (
            <div
              key={st.step}
              className={`rounded-xl border transition-all duration-200 overflow-hidden ${
                !isUnlocked
                  ? 'bg-slate-950/40 border-slate-900 opacity-50'
                  : isCorrect
                  ? 'bg-emerald-950/20 border-emerald-500/40 shadow-sm'
                  : isCurrent
                  ? 'bg-slate-950 border-indigo-500/50 shadow-md ring-1 ring-indigo-500/20'
                  : 'bg-slate-950/80 border-slate-800'
              }`}
            >
              {/* Step Title Header */}
              <div className="p-3.5 flex items-center justify-between border-b border-slate-800/60 bg-slate-900/40">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`w-6 h-6 rounded-lg font-bold text-xs flex items-center justify-center shrink-0 ${
                      isCorrect
                        ? 'bg-emerald-500 text-slate-950'
                        : isCurrent
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {isCorrect ? '✓' : st.step}
                  </div>
                  <span
                    className={`text-sm font-semibold flex items-center gap-1.5 ${
                      isCorrect
                        ? 'text-emerald-300'
                        : isCurrent
                        ? 'text-indigo-200'
                        : 'text-slate-400'
                    }`}
                  >
                    <span>ขั้นที่ {st.step}:</span>
                    <UniversalMathText text={st.title} />
                  </span>
                </div>

                {!isUnlocked && (
                  <span className="text-xs text-slate-600 flex items-center gap-1 font-mono">
                    <span>🔒</span> ล็อกอยู่
                  </span>
                )}
                {isCorrect && (
                  <span className="text-xs text-emerald-400 font-bold font-mono">
                    สำเร็จ (+1)
                  </span>
                )}
              </div>

              {/* Step Content (Visible if unlocked) */}
              {isUnlocked && (
                <div className="p-4 space-y-3.5 text-xs md:text-sm text-slate-300">
                  {/* Formula banner if exists */}
                  {st.formula && (
                    <div className="p-3 bg-indigo-950/40 border border-indigo-500/30 rounded-lg text-xs text-indigo-300">
                      <span className="text-amber-400 font-bold mr-2">สูตรคำนวณ:</span>
                      <UniversalMathText text={st.formula.startsWith('\\') || st.formula.includes('=') ? `$${st.formula}$` : st.formula} />
                    </div>
                  )}

                  {/* Scaffolding detail explanation */}
                  <div className="text-slate-300 leading-relaxed font-normal">
                    <UniversalMathText text={st.detail} />
                  </div>

                  {/* Interactive Question / Input Section */}
                  {st.inputLabel && (
                    <div className="pt-2 border-t border-slate-800/80">
                      <div className="text-xs font-semibold text-slate-200 mb-2 flex items-center gap-1.5">
                        <span className="text-amber-400 font-bold">👉 กรอกคำตอบขั้นนี้:</span>
                        <UniversalMathText text={st.inputLabel} />
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <div className="relative">
                          <input
                            type="text"
                            inputMode="decimal"
                            disabled={isCorrect}
                            value={stepInputs[idx] || ''}
                            onChange={e => handleInputChange(idx, e.target.value)}
                            onKeyDown={e => {
                              if (e.key === 'Enter') handleCheckStep(idx);
                            }}
                            placeholder={isCorrect ? String(st.expectedAnswer) : 'กรอกตัวเลข...'}
                            className={`w-36 md:w-44 px-3 py-2 rounded-xl text-sm font-mono font-bold focus:outline-none transition border ${
                              isCorrect
                                ? 'bg-emerald-950/60 border-emerald-500 text-emerald-300 cursor-not-allowed'
                                : isWrong
                                ? 'bg-rose-950/40 border-rose-500 text-rose-200 focus:ring-1 focus:ring-rose-400'
                                : 'bg-slate-900 border-slate-700 text-slate-100 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-400'
                            }`}
                          />
                        </div>

                        {st.unit && (
                          <span className="text-xs text-slate-400 font-medium">
                            {st.unit}
                          </span>
                        )}

                        {!isCorrect && (
                          <button
                            onClick={() => handleCheckStep(idx)}
                            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs transition shadow-md shadow-indigo-600/20 active:scale-95"
                          >
                            ตรวจคำตอบ
                          </button>
                        )}
                      </div>

                      {/* Wrong Hint Banner */}
                      {isWrong && stepHints[idx] && (
                        <div className="mt-2.5 p-2.5 rounded-lg bg-rose-950/50 border border-rose-500/40 text-rose-300 text-xs flex items-start gap-2">
                          <span>💡</span>
                          <span>{stepHints[idx]}</span>
                        </div>
                      )}

                      {/* Correct Feedback Banner */}
                      {isCorrect && (
                        <div className="mt-2 text-xs text-emerald-400 font-semibold flex items-center gap-1.5">
                          <span>✓</span>
                          <span>คำตอบถูกต้อง! ปลดล็อกขั้นตอนถัดไปแล้ว</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Completion Banner (Option 2: Guide user to select the main choice) */}
      {allCompleted && (
        <div className="p-4 rounded-xl bg-gradient-to-r from-emerald-950/80 to-indigo-950/80 border border-emerald-500/50 text-slate-100 space-y-2 animate-fade-in shadow-lg">
          <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
            <span>🎉</span>
            <span>ยอดเยี่ยมมาก! คุณได้ทำตามขั้นตอนย่อยครบถ้วนแล้ว</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            ขั้นตอนสุดท้ายนำไปสู่คำตอบสุทธิแล้ว! กรุณา <span className="text-amber-300 font-bold underline">คลิกเลือกตัวเลือกชอยส์หลักด้านบน</span> เพื่อบันทึกคะแนนข้อสอบจริงของข้อนี้ด้วยตนเอง
          </p>
        </div>
      )}
    </div>
  );
};
