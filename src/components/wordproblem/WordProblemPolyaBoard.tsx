import React, { useState, useEffect } from 'react';
import { IMathProblem } from '../../core/contracts/IMathModule';
import { SingaporeBarModel } from './SingaporeBarModel';
import { TieredBarModelScaffold } from './TieredBarModelScaffold';
import { StructuredFractionInput, FractionValue } from '../pretest/StructuredFractionInput';
import { StructuredDecimalInput, DecimalValue } from '../common/StructuredDecimalInput';
import {
  Sparkles,
  ChevronDown,
  ChevronUp,
  Layers
} from 'lucide-react';

interface WordProblemPolyaBoardProps {
  problem: IMathProblem;
  lang: 'th' | 'en';
  inputValue: string;
  onInputChange: (val: string) => void;
  onSubmit: () => void;
  isShaking?: boolean;
  attemptCount?: number;
  initialHintOpen?: boolean;
  onOpenScratchpad?: () => void;
}

export const WordProblemPolyaBoard: React.FC<WordProblemPolyaBoardProps> = ({
  problem,
  lang,
  inputValue,
  onInputChange,
  onSubmit,
  isShaking = false,
  attemptCount = 0,
  initialHintOpen = false,
  onOpenScratchpad
}) => {
  const [isHintOpen, setIsHintOpen] = useState(initialHintOpen);
  const [activeHintTab, setActiveHintTab] = useState<'barmodel' | 'polya'>('barmodel');

  // Automatic trigger on 2nd wrong attempt: Immediately expand Bar Model!
  useEffect(() => {
    if (attemptCount >= 2 && !isHintOpen) {
      setIsHintOpen(true);
      setActiveHintTab('barmodel');
    }
  }, [attemptCount]);

  const wp = problem.wordProblemContext;
  if (!wp) {
    return null;
  }

  const story = lang === 'th' ? wp.storyTh : wp.storyEn;
  const question = lang === 'th' ? wp.questionTh : wp.questionEn;
  const unit = lang === 'th' ? wp.unitTh : wp.unitEn;
  const numberSentence = lang === 'th' ? wp.numberSentenceTh : wp.numberSentenceEn;
  const polya = wp.polyaGuidance;

  // Problem Type Detection:
  // Strictly check expected answer format. If the final answer is an integer (e.g. 6 glasses, 100 Baht),
  // it MUST render a single numeric input box!
  // ONLY when finalAnswer is a fraction (contains '/') should it render structured fraction input.
  const isFractionProblem = Boolean(
    typeof problem.finalAnswer === 'string' && problem.finalAnswer.includes('/')
  );

  const isDecimalProblem = Boolean(
    !isFractionProblem &&
    ((typeof problem.finalAnswer === 'string' && problem.finalAnswer.includes('.')) ||
      (typeof problem.finalAnswer === 'number' && !Number.isInteger(problem.finalAnswer)))
  );

  const isMixedFraction = Boolean(
    isFractionProblem &&
    ((problem.data as any)?.mode === 'improper_to_mixed' ||
      (typeof problem.finalAnswer === 'string' && problem.finalAnswer.includes(' ')))
  );

  // Local structured states
  const [fractionVal, setFractionVal] = useState<FractionValue>(() => {
    if (inputValue && inputValue.includes('/')) {
      if (inputValue.includes(' ')) {
        const [w, frac] = inputValue.split(' ');
        const [n, d] = (frac || '').split('/');
        return { whole: w, num: n, den: d };
      }
      const [n, d] = inputValue.split('/');
      return { whole: '', num: n, den: d };
    }
    return { whole: '', num: '', den: '' };
  });
  const [activeFractionField, setActiveFractionField] = useState<'whole' | 'num' | 'den'>(
    isMixedFraction ? 'whole' : 'num'
  );

  const [decimalVal, setDecimalVal] = useState<DecimalValue>(() => {
    if (inputValue && inputValue.includes('.')) {
      const [w, dec] = inputValue.split('.');
      return { whole: w, decimal: dec };
    }
    return { whole: '', decimal: '' };
  });
  const [activeDecimalField, setActiveDecimalField] = useState<'whole' | 'decimal'>('whole');

  // Synchronize initial input if problem changes
  useEffect(() => {
    setFractionVal({ whole: '', num: '', den: '' });
    setActiveFractionField(isMixedFraction ? 'whole' : 'num');
    setDecimalVal({ whole: '', decimal: '' });
    setActiveDecimalField('whole');
  }, [problem.id]);

  const handleFractionFieldChange = (digit: string) => {
    setFractionVal((prev) => {
      const cur = prev[activeFractionField] || '';
      if (cur.length >= 4) return prev;
      const nextVal = cur + digit;
      const next = { ...prev, [activeFractionField]: nextVal };

      const formatted = next.whole
        ? `${next.whole.trim()} ${next.num?.trim() || ''}/${next.den?.trim() || ''}`
        : `${next.num?.trim() || ''}/${next.den?.trim() || ''}`;
      onInputChange(formatted.trim());

      // Auto-advance
      if (activeFractionField === 'whole' && isMixedFraction && nextVal.length >= 1) {
        setTimeout(() => setActiveFractionField('num'), 100);
      } else if (activeFractionField === 'num' && nextVal.length >= 1) {
        setTimeout(() => setActiveFractionField('den'), 100);
      }

      return next;
    });
  };

  const handleDecimalFieldChange = (digit: string) => {
    setDecimalVal((prev) => {
      const cur = prev[activeDecimalField] || '';
      if (cur.length >= 5) return prev;
      const nextVal = cur + digit;
      const next = { ...prev, [activeDecimalField]: nextVal };

      const formatted = `${next.whole || '0'}.${next.decimal || ''}`;
      onInputChange(formatted);

      // Auto-advance if whole number reaches expected length
      const expectedStr = problem.finalAnswer?.toString().trim() || '';
      const expWholeLen = expectedStr.includes('.') ? expectedStr.split('.')[0].length : 2;
      if (activeDecimalField === 'whole' && nextVal.length >= expWholeLen) {
        setTimeout(() => setActiveDecimalField('decimal'), 100);
      }

      return next;
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      if (isInputReady) onSubmit();
      return;
    }

    if (isFractionProblem) {
      if (e.key === 'Tab' || e.key === '/') {
        e.preventDefault();
        if (activeFractionField === 'whole') setActiveFractionField('num');
        else if (activeFractionField === 'num') setActiveFractionField('den');
        else setActiveFractionField(isMixedFraction ? 'whole' : 'num');
        return;
      }
      if (e.key === 'Backspace') {
        e.preventDefault();
        setFractionVal((prev) => {
          const cur = prev[activeFractionField] || '';
          if (cur.length > 0) {
            const next = { ...prev, [activeFractionField]: cur.slice(0, -1) };
            const formatted = next.whole
              ? `${next.whole.trim()} ${next.num?.trim() || ''}/${next.den?.trim() || ''}`
              : `${next.num?.trim() || ''}/${next.den?.trim() || ''}`;
            onInputChange(formatted.trim());
            return next;
          } else {
            if (activeFractionField === 'den') setActiveFractionField('num');
            else if (activeFractionField === 'num' && isMixedFraction) setActiveFractionField('whole');
            return prev;
          }
        });
        return;
      }
      if (/^\d$/.test(e.key)) {
        e.preventDefault();
        handleFractionFieldChange(e.key);
      }
    } else if (isDecimalProblem) {
      if (e.key === 'Tab' || e.key === '.') {
        e.preventDefault();
        setActiveDecimalField((prev) => (prev === 'whole' ? 'decimal' : 'whole'));
        return;
      }
      if (e.key === 'Backspace') {
        e.preventDefault();
        setDecimalVal((prev) => {
          const cur = prev[activeDecimalField] || '';
          if (cur.length > 0) {
            const next = { ...prev, [activeDecimalField]: cur.slice(0, -1) };
            const formatted = `${next.whole || '0'}.${next.decimal || ''}`;
            onInputChange(formatted);
            return next;
          } else {
            if (activeDecimalField === 'decimal') setActiveDecimalField('whole');
            return prev;
          }
        });
        return;
      }
      if (/^\d$/.test(e.key)) {
        e.preventDefault();
        handleDecimalFieldChange(e.key);
      }
    } else {
      // Single numeric input (for whole numbers / integers)
      if (e.key === 'Backspace') {
        e.preventDefault();
        onInputChange(inputValue.slice(0, -1));
      } else if (e.key === 'CLEAR') {
        e.preventDefault();
        onInputChange('');
      } else if (/^\d$/.test(e.key)) {
        e.preventDefault();
        if (inputValue.length < 8) {
          onInputChange(inputValue + e.key);
        }
      }
    }
  };

  const isInputReady = isFractionProblem
    ? isMixedFraction
      ? Boolean(fractionVal.whole && fractionVal.num && fractionVal.den)
      : Boolean(fractionVal.num && fractionVal.den)
    : isDecimalProblem
    ? Boolean(decimalVal.whole && decimalVal.decimal)
    : Boolean(inputValue.trim());

  // Global Keydown Listener (supports on-screen UniversalKeypad and physical keyboard)
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      handleKeyDown(e as unknown as React.KeyboardEvent);
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [isFractionProblem, isDecimalProblem, activeFractionField, activeDecimalField, fractionVal, decimalVal, isInputReady, inputValue]);

  return (
    <div className="w-full max-w-xl mx-auto flex flex-col gap-4 animate-fade-in select-none">
      {/* 1. Authentic Word Problem Story Card */}
      <div className="p-5 sm:p-6 bg-white rounded-3xl border border-slate-200 shadow-md">
        <div className="flex items-center justify-between mb-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200">
            <span>📖</span>
            <span>
              {lang === 'th'
                ? `โจทย์ปัญหา (${problem.provenance?.archetypeNameTh || 'สสวท.'})`
                : `Word Problem (${problem.provenance?.archetypeNameEn || 'IPST'})`}
            </span>
          </span>
          <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">
            {lang === 'th' ? 'ระดับ ' + problem.level : 'Level ' + problem.level}
          </span>
        </div>

        {/* Story Text */}
        <p className="text-base sm:text-lg font-medium text-slate-800 leading-relaxed mb-3">
          {story}
        </p>

        {/* Question Text Highlight */}
        <div className="p-3.5 bg-sky-50/80 rounded-2xl border border-sky-200 flex items-start gap-2.5">
          <span className="text-xl">❓</span>
          <div>
            <span className="text-xs font-bold text-sky-700 block mb-0.5">
              {lang === 'th' ? 'สิ่งที่โจทย์ถาม:' : 'Question asked:'}
            </span>
            <p className="text-sm sm:text-base font-extrabold text-sky-950 leading-snug">
              {question}
            </p>
          </div>
        </div>
      </div>

      {/* 2. Unified Collapsible Scaffolding: Bar Model & Polya Behind Hint Button */}
      {!isHintOpen ? (
        <button
          type="button"
          onClick={() => setIsHintOpen(true)}
          className={`w-full py-3.5 px-4 bg-gradient-to-r from-amber-50 via-orange-50 to-amber-50 hover:from-amber-100 hover:to-orange-100 border border-amber-300/80 rounded-3xl text-amber-900 font-bold text-xs sm:text-sm shadow-xs flex items-center justify-between transition-all cursor-pointer group ${
            attemptCount >= 1 ? 'ring-2 ring-amber-400 animate-pulse' : ''
          }`}
        >
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-2xl bg-amber-400 text-white flex items-center justify-center text-base shadow-xs group-hover:scale-105 transition-transform">
              💡
            </span>
            <div className="text-left">
              <span className="block font-black text-amber-950">
                {lang === 'th' ? 'ขอคำแนะนำ 💡' : 'Need a Hint? 💡'}
              </span>
              <span className="text-[11px] font-medium text-amber-700 block">
                {lang === 'th'
                  ? 'คลิกเพื่อเปิดดูแผนภาพ Bar Model และแนวคิด 4 ขั้นตอน'
                  : 'Click to view Bar Model visual and 4-step analysis'}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-1 text-xs text-amber-800 font-extrabold bg-white/80 px-2.5 py-1.5 rounded-xl border border-amber-200 shadow-2xs">
            <span>{lang === 'th' ? 'เปิดดู' : 'Open'}</span>
            <ChevronDown className="w-4 h-4 text-amber-700 group-hover:translate-y-0.5 transition-transform" />
          </div>
        </button>
      ) : (
        <div className="p-4 sm:p-5 bg-gradient-to-b from-amber-50/70 via-white to-amber-50/40 rounded-3xl border border-amber-200 shadow-md flex flex-col gap-3.5 animate-fade-in">
          {/* Automatic 2nd attempt notice */}
          {attemptCount >= 2 && (
            <div className="p-3 bg-amber-100/90 border border-amber-300 rounded-2xl text-xs font-bold text-amber-950 flex items-center gap-2 shadow-xs">
              <span className="text-base">💡</span>
              <span>
                {lang === 'th'
                  ? 'ตอบยังไม่ตรง 2 ครั้ง: ระบบเปิด Bar Model ช่วยวิเคราะห์ให้แล้วนะจ๊ะ ลองดูแผนภาพประกอบแล้วคำนวณอีกครั้ง!'
                  : '2nd Attempt: Bar Model is now open to help you visualize the problem. Take a look and try again!'}
              </span>
            </div>
          )}

          {/* Hint Navigation Header */}
          <div className="flex items-center justify-between gap-2 border-b border-amber-200/80 pb-2.5">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveHintTab('barmodel')}
                className={`py-1.5 px-3 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer border ${
                  activeHintTab === 'barmodel'
                    ? 'bg-indigo-600 text-white border-indigo-700 shadow-xs'
                    : 'bg-white text-indigo-700 border-indigo-200 hover:bg-indigo-50'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>{lang === 'th' ? 'แท่งโมเดล (Bar Model) 📊' : 'Bar Model 📊'}</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveHintTab('polya')}
                className={`py-1.5 px-3 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer border ${
                  activeHintTab === 'polya'
                    ? 'bg-amber-500 text-white border-amber-600 shadow-xs'
                    : 'bg-white text-amber-800 border-amber-200 hover:bg-amber-50'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{lang === 'th' ? 'แนวคิด 4 ขั้น (Polya) 💡' : 'Polya Steps 💡'}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setIsHintOpen(false)}
              className="py-1 px-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer"
            >
              <ChevronUp className="w-3.5 h-3.5" />
              <span>{lang === 'th' ? 'ซ่อนคำแนะนำ' : 'Hide Hint'}</span>
            </button>
          </div>

          {/* Tab 1: Singapore Bar Model (with Stepped Tier Scaffolding) */}
          {activeHintTab === 'barmodel' && wp.barModelSpec && (
            <div className="flex flex-col gap-3 animate-fade-in">
              <TieredBarModelScaffold
                problem={problem}
                spec={wp.barModelSpec}
                lang={lang}
                onComplete={(ans) => {
                  onInputChange(ans);
                }}
              />

              {numberSentence && (
                <div className="p-3 bg-gradient-to-r from-indigo-50/80 via-white to-indigo-50/80 rounded-2xl border border-indigo-200 text-center shadow-xs">
                  <span className="text-[11px] font-bold text-slate-500 block mb-0.5">
                    {lang === 'th' ? 'ประโยคสัญลักษณ์ (Number Sentence)' : 'Number Sentence'}
                  </span>
                  <span className="text-base font-black text-indigo-900 font-mono">
                    {numberSentence}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Tab 2: Polya 4-Step Analysis */}
          {activeHintTab === 'polya' && polya && (
            <div className="p-4 bg-white/90 rounded-2xl border border-amber-200 shadow-xs flex flex-col gap-3 animate-fade-in text-xs">
              {/* Step 1: Understand */}
              <div className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-amber-200 text-amber-900 flex items-center justify-center font-bold shrink-0 mt-0.5">
                  1
                </span>
                <div>
                  <span className="font-bold text-amber-950 block">
                    {lang === 'th' ? 'ขั้นที่ 1: ทำความเข้าใจโจทย์ (Understand)' : 'Step 1: Understand the Problem'}
                  </span>
                  <p className="text-slate-600 mt-0.5 leading-relaxed">
                    {lang === 'th' ? polya.understandTh : polya.understandEn}
                  </p>
                </div>
              </div>

              {/* Step 2: Plan */}
              <div className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-amber-200 text-amber-900 flex items-center justify-center font-bold shrink-0 mt-0.5">
                  2
                </span>
                <div>
                  <span className="font-bold text-amber-950 block">
                    {lang === 'th' ? 'ขั้นที่ 2: วางแผนแก้ปัญหา (Plan)' : 'Step 2: Devise a Plan'}
                  </span>
                  <p className="text-slate-600 mt-0.5 leading-relaxed">
                    {lang === 'th' ? polya.planTh : polya.planEn}
                  </p>
                </div>
              </div>

              {/* Step 3: Solve */}
              <div className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-amber-200 text-amber-900 flex items-center justify-center font-bold shrink-0 mt-0.5">
                  3
                </span>
                <div>
                  <span className="font-bold text-amber-950 block">
                    {lang === 'th' ? 'ขั้นที่ 3: ดำเนินการตามแผน (Solve)' : 'Step 3: Carry Out the Plan'}
                  </span>
                  <p className="text-slate-600 mt-0.5 leading-relaxed">
                    {lang === 'th' ? polya.solveTh : polya.solveEn}
                  </p>
                </div>
              </div>

              {/* Step 4: Check */}
              <div className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-amber-200 text-amber-900 flex items-center justify-center font-bold shrink-0 mt-0.5">
                  4
                </span>
                <div>
                  <span className="font-bold text-amber-950 block">
                    {lang === 'th' ? 'ขั้นที่ 4: ตรวจสอบคำตอบ (Check)' : 'Step 4: Look Back & Check'}
                  </span>
                  <p className="text-slate-600 mt-0.5 leading-relaxed">
                    {lang === 'th' ? polya.checkTh : polya.checkEn}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 3. Answer Input Box with Contextual Unit Badge */}
      <div 
        className="p-4 sm:p-5 bg-white rounded-3xl border border-slate-200 shadow-md flex flex-col items-center outline-none"
        tabIndex={0}
        onKeyDown={handleKeyDown}
      >
        <div className="flex items-center justify-between w-full mb-2">
          <span className="text-xs font-bold text-slate-500">
            {lang === 'th' ? 'ใส่คำตอบสุดท้าย:' : 'Enter final answer:'}
          </span>
          {onOpenScratchpad && (
            <button
              type="button"
              onClick={onOpenScratchpad}
              className="text-xs font-bold text-sky-600 hover:text-sky-800 flex items-center gap-1 cursor-pointer"
            >
              <span>📝</span>
              <span>{lang === 'th' ? 'เปิดกระดาษทด' : 'Scratchpad'}</span>
            </button>
          )}
        </div>

        {/* Dynamic Structured Answer Input based on problem domain */}
        {isFractionProblem ? (
          <div className="flex items-center justify-center gap-2.5 my-1">
            <StructuredFractionInput
              value={fractionVal}
              activeField={activeFractionField}
              onFieldSelect={setActiveFractionField}
              isMixed={isMixedFraction}
              isShaking={isShaking}
              lang={lang}
            />
            {unit && (
              <span className="px-3.5 py-3 rounded-2xl bg-slate-100 text-slate-700 font-extrabold text-sm sm:text-base border border-slate-200 shadow-2xs self-center">
                {unit}
              </span>
            )}
          </div>
        ) : isDecimalProblem ? (
          <div className="flex items-center justify-center gap-2.5 my-1">
            <StructuredDecimalInput
              value={decimalVal}
              activeField={activeDecimalField}
              onFieldSelect={setActiveDecimalField}
              isShaking={isShaking}
              lang={lang}
            />
            {unit && (
              <span className="px-3.5 py-3 rounded-2xl bg-slate-100 text-slate-700 font-extrabold text-sm sm:text-base border border-slate-200 shadow-2xs self-center">
                {unit}
              </span>
            )}
          </div>
        ) : (
          <div className="flex items-center justify-center gap-2.5 my-1">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => onInputChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && inputValue.trim()) {
                  onSubmit();
                }
              }}
              placeholder="?"
              className={`w-36 sm:w-44 h-14 sm:h-16 text-center text-2xl sm:text-3xl font-mono font-black rounded-2xl border-2 transition-all outline-none ${
                isShaking
                  ? 'animate-shake border-rose-500 bg-rose-50 text-rose-700'
                  : 'border-sky-500 bg-sky-50 text-sky-950 focus:ring-4 focus:ring-sky-200'
              }`}
            />
            {unit && (
              <span className="px-3.5 py-3 rounded-2xl bg-slate-100 text-slate-700 font-extrabold text-sm sm:text-base border border-slate-200 shadow-2xs">
                {unit}
              </span>
            )}
          </div>
        )}

        <button
          type="button"
          onClick={onSubmit}
          disabled={!isInputReady}
          className={`mt-4 w-full py-3.5 rounded-2xl font-black text-sm sm:text-base transition-all shadow-md active:scale-95 cursor-pointer ${
            isInputReady
              ? 'bg-gradient-to-r from-sky-600 to-indigo-600 text-white shadow-sky-200 hover:brightness-105'
              : 'bg-slate-100 text-slate-400 cursor-not-allowed'
          }`}
        >
          {lang === 'th' ? 'ตรวจคำตอบ ➔' : 'Check Answer ➔'}
        </button>
      </div>
    </div>
  );
};
