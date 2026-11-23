import React, { useState, useEffect } from 'react';
import { IMathProblem, ISingaporeBarModelSpec } from '../../core/contracts/IMathModule';
import { SingaporeBarModel } from './SingaporeBarModel';
import { soundEffects } from '../../core/audio/SoundEffects';
import confetti from 'canvas-confetti';
import { CheckCircle2, Sparkles, AlertCircle, ArrowRight, Lock } from 'lucide-react';

interface Props {
  problem: IMathProblem;
  spec?: ISingaporeBarModelSpec | any;
  lang: 'th' | 'en';
  onComplete?: (finalAnswer: string) => void;
}

export const TieredBarModelScaffold: React.FC<Props> = ({
  problem,
  spec,
  lang,
  onComplete
}) => {
  if (!spec) return null;

  const res = problem.data?.resolvedVariables || {};
  const isFractionRemainder =
    spec.modelType === 'fraction_remainder' ||
    problem.data?.archetypeId === 'wp_frac_remainder_p5' ||
    problem.data?.archetypeId === 'wp_frac_combined_l4' ||
    Boolean(spec.branching);

  // If not a 2-tier problem, render standard Bar Model directly
  if (!isFractionRemainder || !spec.bars || spec.bars.length < 2) {
    return <SingaporeBarModel spec={spec} lang={lang} />;
  }

  // Extract variables for 2-tier remainder calculation
  const isMoney = problem.data?.archetypeId === 'wp_frac_remainder_p5' || res.totalMoney !== undefined;
  const isLand = problem.data?.archetypeId === 'wp_frac_combined_l4' || res.totalLand !== undefined;

  const total1 = isMoney
    ? Number(String(res.totalMoney).replace(/,/g, ''))
    : isLand
    ? Number(res.totalLand)
    : Number(res.total || 100);

  const num1 = Number(res.num1 || 1);
  const den1 = Number(res.den1 || 4);
  const spent1 = isMoney
    ? Number(String(res.spent1).replace(/,/g, ''))
    : isLand
    ? Number(res.land1)
    : (total1 * num1) / den1;
  const rem1 = isMoney
    ? Number(String(res.rem1).replace(/,/g, ''))
    : isLand
    ? Number(res.rem1)
    : total1 - spent1;

  const num2 = Number(res.num2 || 1);
  const den2 = Number(res.den2 || 2);
  const spent2 = isMoney
    ? Number(String(res.spent2).replace(/,/g, ''))
    : isLand
    ? Number(res.land2)
    : (rem1 * num2) / den2;
  const finalAns = isMoney
    ? Number(String(res.finalAns).replace(/,/g, ''))
    : isLand
    ? Number(res.finalLand)
    : rem1 - spent2;

  const unit =
    (lang === 'th' ? problem.wordProblemContext?.unitTh : problem.wordProblemContext?.unitEn) ||
    (isMoney ? (lang === 'th' ? 'บาท' : 'Baht') : (lang === 'th' ? 'ไร่' : 'rai'));

  const item1 =
    res.item1 ||
    (isLand
      ? lang === 'th'
        ? `ปลูก${res.crop1 || 'พืชที่ 1'}`
        : `grow ${res.crop1 || 'crop 1'}`
      : lang === 'th'
      ? 'วันแรก'
      : 'Day 1');

  const item2 =
    res.item2 ||
    (isLand
      ? lang === 'th'
        ? `ปลูก${res.crop2 || 'พืชที่ 2'}`
        : `grow ${res.crop2 || 'crop 2'}`
      : lang === 'th'
      ? 'วันที่สอง'
      : 'Day 2');

  // Multi-tier Step States
  const [currentTier, setCurrentTier] = useState<number>(1);

  // Tier 1 inputs
  const [t1Base, setT1Base] = useState('');
  const [t1Num, setT1Num] = useState('');
  const [t1Den, setT1Den] = useState('');
  const [t1Res, setT1Res] = useState('');
  const [t1RemTotal, setT1RemTotal] = useState('');
  const [t1RemSpent, setT1RemSpent] = useState('');
  const [t1RemRes, setT1RemRes] = useState('');
  const [isT1Passed, setIsT1Passed] = useState(false);
  const [t1Error, setT1Error] = useState<string | null>(null);

  // Tier 2 inputs
  const [t2Base, setT2Base] = useState('');
  const [t2Num, setT2Num] = useState('');
  const [t2Den, setT2Den] = useState('');
  const [t2Res, setT2Res] = useState('');
  const [t2RemTotal, setT2RemTotal] = useState('');
  const [t2RemSpent, setT2RemSpent] = useState('');
  const [t2RemRes, setT2RemRes] = useState('');
  const [isT2Passed, setIsT2Passed] = useState(false);
  const [t2Error, setT2Error] = useState<string | null>(null);

  // Reset inputs when problem changes
  useEffect(() => {
    setCurrentTier(1);
    setT1Base('');
    setT1Num('');
    setT1Den('');
    setT1Res('');
    setT1RemTotal('');
    setT1RemSpent('');
    setT1RemRes('');
    setIsT1Passed(false);
    setT1Error(null);

    setT2Base('');
    setT2Num('');
    setT2Den('');
    setT2Res('');
    setT2RemTotal('');
    setT2RemSpent('');
    setT2RemRes('');
    setIsT2Passed(false);
    setT2Error(null);
  }, [problem.id]);

  // Handle auto-advance
  const handleDigitChange = (
    val: string,
    setter: (v: string) => void,
    expectedLen: number,
    nextId?: string
  ) => {
    const clean = val.replace(/\D/g, '');
    setter(clean);
    if (clean.length >= expectedLen && nextId) {
      setTimeout(() => {
        const nextElem = document.getElementById(nextId);
        if (nextElem) nextElem.focus();
      }, 50);
    }
  };

  // Validate Tier 1
  const handleCheckTier1 = () => {
    const isBaseOk = Number(t1Base) === total1;
    const isNumOk = Number(t1Num) === num1;
    const isDenOk = Number(t1Den) === den1;
    const isResOk = Number(t1Res) === spent1;
    const isRemTotalOk = Number(t1RemTotal) === total1;
    const isRemSpentOk = Number(t1RemSpent) === spent1;
    const isRemResOk = Number(t1RemRes) === rem1;

    if (isBaseOk && isNumOk && isDenOk && isResOk && isRemTotalOk && isRemSpentOk && isRemResOk) {
      soundEffects.playStepCorrect();
      setIsT1Passed(true);
      setT1Error(null);
      setCurrentTier(2);
    } else {
      soundEffects.playError();
      if (!isBaseOk || !isNumOk || !isDenOk || !isResOk) {
        setT1Error(
          lang === 'th'
            ? `ทบทวนการคำนวณขั้นแรก: ${total1} × ${num1}/${den1} = ${spent1}`
            : `Review first step: ${total1} × ${num1}/${den1} = ${spent1}`
        );
      } else {
        setT1Error(
          lang === 'th'
            ? `ทบทวนการลบหาเงินที่เหลือ: ${total1} - ${spent1} = ${rem1}`
            : `Review remainder subtraction: ${total1} - ${spent1} = ${rem1}`
        );
      }
    }
  };

  // Validate Tier 2
  const handleCheckTier2 = () => {
    const isBaseOk = Number(t2Base) === rem1;
    const isNumOk = Number(t2Num) === num2;
    const isDenOk = Number(t2Den) === den2;
    const isResOk = Number(t2Res) === spent2;
    const isRemTotalOk = Number(t2RemTotal) === rem1;
    const isRemSpentOk = Number(t2RemSpent) === spent2;
    const isRemResOk = Number(t2RemRes) === finalAns;

    if (isBaseOk && isNumOk && isDenOk && isResOk && isRemTotalOk && isRemSpentOk && isRemResOk) {
      soundEffects.playCompleteFanfare();
      setIsT2Passed(true);
      setT2Error(null);

      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });

      if (onComplete) {
        onComplete(String(finalAns));
      }
    } else {
      soundEffects.playError();
      if (!isBaseOk || !isNumOk || !isDenOk || !isResOk) {
        setT2Error(
          lang === 'th'
            ? `ทบทวนการคำนวณจากส่วนที่เหลือ: ${rem1} × ${num2}/${den2} = ${spent2}`
            : `Review fraction from remainder: ${rem1} × ${num2}/${den2} = ${spent2}`
        );
      } else {
        setT2Error(
          lang === 'th'
            ? `ทบทวนการลบหาคำตอบสุดท้าย: ${rem1} - ${spent2} = ${finalAns}`
            : `Review final subtraction: ${rem1} - ${spent2} = ${finalAns}`
        );
      }
    }
  };

  const isT1Ready = Boolean(
    t1Base && t1Num && t1Den && t1Res && t1RemTotal && t1RemSpent && t1RemRes
  );

  const isT2Ready = Boolean(
    t2Base && t2Num && t2Den && t2Res && t2RemTotal && t2RemSpent && t2RemRes
  );

  return (
    <div className="flex flex-col gap-4 animate-fade-in">
      {/* 1. Dynamic Singapore Bar Model (Shows only current visible tiers) */}
      <SingaporeBarModel spec={spec} lang={lang} visibleBarsCount={currentTier} />

      {/* 2. Stepped Guided Scaffolding Cards */}
      <div className="flex flex-col gap-4 mt-1">
        {/* ===================== TIER 1 SECTION ===================== */}
        <div
          className={`p-4 sm:p-5 rounded-2xl border-2 transition-all ${
            isT1Passed
              ? 'bg-emerald-50/60 border-emerald-300 shadow-xs'
              : 'bg-white border-indigo-200 shadow-md ring-2 ring-indigo-100'
          }`}
        >
          {/* Header Tier 1 */}
          <div className="flex items-center justify-between mb-3 border-b border-indigo-100 pb-2.5">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-indigo-600 text-white flex items-center justify-center font-black text-xs">
                1
              </span>
              <span className="font-extrabold text-sm sm:text-base text-indigo-950">
                {lang === 'th'
                  ? `ชั้นที่ 1: คำนวณส่วนที่ใช้ (${item1}) และหาส่วนที่เหลือ`
                  : `Tier 1: Calculate used part (${item1}) & Remainder`}
              </span>
            </div>
            {isT1Passed && (
              <span className="inline-flex items-center gap-1 text-xs font-black text-emerald-700 bg-emerald-100/80 px-2.5 py-1 rounded-full">
                <CheckCircle2 className="w-4 h-4" />
                <span>{lang === 'th' ? 'ชั้นที่ 1 สำเร็จ' : 'Tier 1 Solved'}</span>
              </span>
            )}
          </div>

          {/* Step 1A: Base × (Num / Den) = Result */}
          <div className="mb-4">
            <span className="text-xs font-bold text-slate-600 block mb-2">
              {lang === 'th'
                ? `1.1 หาจำนวนที่ใช้สำหรับ "${item1}" (${num1}/${den1} ของจำนวนทั้งหมด):`
                : `1.1 Find amount used for "${item1}" (${num1}/${den1} of total):`}
            </span>
            <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 bg-slate-50/80 p-3 rounded-xl border border-slate-200 justify-center">
              {/* Total Base Slot */}
              <input
                id="t1_base"
                type="text"
                inputMode="numeric"
                disabled={isT1Passed}
                value={t1Base}
                onChange={(e) =>
                  handleDigitChange(e.target.value, setT1Base, String(total1).length, 't1_num')
                }
                placeholder="?"
                className={`w-16 sm:w-20 h-11 text-center font-mono font-black text-lg rounded-xl border-2 transition-all outline-none ${
                  isT1Passed
                    ? 'border-emerald-400 bg-emerald-50 text-emerald-900'
                    : 'border-indigo-300 bg-white text-indigo-950 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-200'
                }`}
              />

              <span className="text-xl font-black text-slate-500 font-mono">×</span>

              {/* Fraction Boxes */}
              <div className="flex flex-col items-center">
                <input
                  id="t1_num"
                  type="text"
                  inputMode="numeric"
                  disabled={isT1Passed}
                  value={t1Num}
                  onChange={(e) =>
                    handleDigitChange(e.target.value, setT1Num, String(num1).length, 't1_den')
                  }
                  placeholder="?"
                  className={`w-12 sm:w-14 h-9 text-center font-mono font-black text-base rounded-lg border-2 transition-all outline-none ${
                    isT1Passed
                      ? 'border-emerald-400 bg-emerald-50 text-emerald-900'
                      : 'border-indigo-300 bg-white text-indigo-950 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-200'
                  }`}
                />
                <div className="w-full h-0.5 bg-slate-400 my-1"></div>
                <input
                  id="t1_den"
                  type="text"
                  inputMode="numeric"
                  disabled={isT1Passed}
                  value={t1Den}
                  onChange={(e) =>
                    handleDigitChange(e.target.value, setT1Den, String(den1).length, 't1_res')
                  }
                  placeholder="?"
                  className={`w-12 sm:w-14 h-9 text-center font-mono font-black text-base rounded-lg border-2 transition-all outline-none ${
                    isT1Passed
                      ? 'border-emerald-400 bg-emerald-50 text-emerald-900'
                      : 'border-indigo-300 bg-white text-indigo-950 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-200'
                  }`}
                />
              </div>

              <span className="text-xl font-black text-slate-500 font-mono">=</span>

              {/* Result Slot */}
              <input
                id="t1_res"
                type="text"
                inputMode="numeric"
                disabled={isT1Passed}
                value={t1Res}
                onChange={(e) =>
                  handleDigitChange(e.target.value, setT1Res, String(spent1).length, 't1_rem_total')
                }
                placeholder="?"
                className={`w-16 sm:w-20 h-11 text-center font-mono font-black text-lg rounded-xl border-2 transition-all outline-none ${
                  isT1Passed
                    ? 'border-emerald-400 bg-emerald-50 text-emerald-900'
                    : 'border-amber-400 bg-amber-50/50 text-amber-950 focus:border-amber-600 focus:ring-2 focus:ring-amber-200'
                }`}
              />

              <span className="px-2.5 py-1.5 rounded-lg bg-slate-200 text-slate-700 font-bold text-xs">
                {unit}
              </span>
            </div>
          </div>

          {/* Step 1B: Base - Result = Remainder */}
          <div className="mb-3">
            <span className="text-xs font-bold text-slate-600 block mb-2">
              {lang === 'th' ? `1.2 หาส่วนที่เหลือจากขั้นแรก:` : `1.2 Find remaining amount:`}
            </span>
            <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 bg-slate-50/80 p-3 rounded-xl border border-slate-200 justify-center">
              <input
                id="t1_rem_total"
                type="text"
                inputMode="numeric"
                disabled={isT1Passed}
                value={t1RemTotal}
                onChange={(e) =>
                  handleDigitChange(e.target.value, setT1RemTotal, String(total1).length, 't1_rem_spent')
                }
                placeholder="?"
                className={`w-16 sm:w-20 h-11 text-center font-mono font-black text-lg rounded-xl border-2 transition-all outline-none ${
                  isT1Passed
                    ? 'border-emerald-400 bg-emerald-50 text-emerald-900'
                    : 'border-indigo-300 bg-white text-indigo-950 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-200'
                }`}
              />

              <span className="text-xl font-black text-slate-500 font-mono">−</span>

              <input
                id="t1_rem_spent"
                type="text"
                inputMode="numeric"
                disabled={isT1Passed}
                value={t1RemSpent}
                onChange={(e) =>
                  handleDigitChange(e.target.value, setT1RemSpent, String(spent1).length, 't1_rem_res')
                }
                placeholder="?"
                className={`w-16 sm:w-20 h-11 text-center font-mono font-black text-lg rounded-xl border-2 transition-all outline-none ${
                  isT1Passed
                    ? 'border-emerald-400 bg-emerald-50 text-emerald-900'
                    : 'border-indigo-300 bg-white text-indigo-950 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-200'
                }`}
              />

              <span className="text-xl font-black text-slate-500 font-mono">=</span>

              <input
                id="t1_rem_res"
                type="text"
                inputMode="numeric"
                disabled={isT1Passed}
                value={t1RemRes}
                onChange={(e) =>
                  handleDigitChange(e.target.value, setT1RemRes, String(rem1).length)
                }
                placeholder="?"
                className={`w-16 sm:w-20 h-11 text-center font-mono font-black text-lg rounded-xl border-2 transition-all outline-none ${
                  isT1Passed
                    ? 'border-emerald-400 bg-emerald-50 text-emerald-900'
                    : 'border-amber-400 bg-amber-50/50 text-amber-950 focus:border-amber-600 focus:ring-2 focus:ring-amber-200'
                }`}
              />

              <span className="px-2.5 py-1.5 rounded-lg bg-slate-200 text-slate-700 font-bold text-xs">
                {unit}
              </span>
            </div>
          </div>

          {/* Feedback & Error */}
          {t1Error && (
            <div className="p-2.5 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs font-semibold flex items-center gap-1.5 my-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
              <span>{t1Error}</span>
            </div>
          )}

          {/* Action Button Tier 1 */}
          {!isT1Passed ? (
            <button
              type="button"
              onClick={handleCheckTier1}
              disabled={!isT1Ready}
              className={`w-full py-3 rounded-xl font-black text-sm transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer ${
                isT1Ready
                  ? 'bg-indigo-600 text-white hover:bg-indigo-700 active:scale-95 shadow-indigo-200'
                  : 'bg-slate-100 text-slate-400 cursor-not-allowed'
              }`}
            >
              <span>{lang === 'th' ? 'ตรวจคำตอบชั้นที่ 1' : 'Check Tier 1'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <div className="p-3 bg-emerald-100/70 border border-emerald-300 rounded-xl text-emerald-900 text-xs font-bold text-center">
              {lang === 'th'
                ? `✓ เยี่ยมมาก! ได้ผลลัพธ์ส่วนที่เหลือ ${rem1} ${unit} แล้ว Bar Model ชั้นที่ 2 เปิดแล้วด้านบน`
                : `✓ Great! Remainder is ${rem1} ${unit}. Tier 2 Bar Model is now open above.`}
            </div>
          )}
        </div>

        {/* ===================== TIER 2 SECTION ===================== */}
        <div
          className={`p-4 sm:p-5 rounded-2xl border-2 transition-all ${
            !isT1Passed
              ? 'bg-slate-50/60 border-slate-200 opacity-60 pointer-events-none'
              : isT2Passed
              ? 'bg-emerald-50/60 border-emerald-300 shadow-xs'
              : 'bg-white border-purple-300 shadow-md ring-2 ring-purple-100 animate-fade-in'
          }`}
        >
          {/* Header Tier 2 */}
          <div className="flex items-center justify-between mb-3 border-b border-purple-100 pb-2.5">
            <div className="flex items-center gap-2">
              <span
                className={`w-6 h-6 rounded-full flex items-center justify-center font-black text-xs ${
                  isT1Passed ? 'bg-purple-600 text-white' : 'bg-slate-300 text-slate-600'
                }`}
              >
                {!isT1Passed ? <Lock className="w-3.5 h-3.5" /> : '2'}
              </span>
              <span className="font-extrabold text-sm sm:text-base text-purple-950">
                {lang === 'th'
                  ? `ชั้นที่ 2: คำนวณส่วนที่ใช้ (${item2}) จากส่วนที่เหลือ และหาคำตอบสุดท้าย`
                  : `Tier 2: Calculate used part (${item2}) from remainder & final answer`}
              </span>
            </div>
            {isT2Passed && (
              <span className="inline-flex items-center gap-1 text-xs font-black text-emerald-700 bg-emerald-100/80 px-2.5 py-1 rounded-full">
                <CheckCircle2 className="w-4 h-4" />
                <span>{lang === 'th' ? 'ได้คำตอบแล้ว' : 'Solved'}</span>
              </span>
            )}
          </div>

          {!isT1Passed ? (
            <div className="py-6 text-center text-slate-400 font-bold text-xs flex items-center justify-center gap-2">
              <Lock className="w-4 h-4" />
              <span>
                {lang === 'th'
                  ? 'ทำขั้นตอนชั้นที่ 1 ให้ถูกต้องเพื่อเปิดชั้นที่ 2'
                  : 'Solve Tier 1 correctly to unlock Tier 2'}
              </span>
            </div>
          ) : (
            <>
              {/* Step 2A: Rem1 × (Num2 / Den2) = Result2 */}
              <div className="mb-4">
                <span className="text-xs font-bold text-slate-600 block mb-2">
                  {lang === 'th'
                    ? `2.1 หาจำนวนที่ใช้สำหรับ "${item2}" (${num2}/${den2} ของส่วนที่เหลือ ${rem1} ${unit}):`
                    : `2.1 Find amount used for "${item2}" (${num2}/${den2} of remaining ${rem1} ${unit}):`}
                </span>
                <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 bg-slate-50/80 p-3 rounded-xl border border-slate-200 justify-center">
                  {/* Remainder Base Slot */}
                  <input
                    id="t2_base"
                    type="text"
                    inputMode="numeric"
                    disabled={isT2Passed}
                    value={t2Base}
                    onChange={(e) =>
                      handleDigitChange(e.target.value, setT2Base, String(rem1).length, 't2_num')
                    }
                    placeholder="?"
                    className={`w-16 sm:w-20 h-11 text-center font-mono font-black text-lg rounded-xl border-2 transition-all outline-none ${
                      isT2Passed
                        ? 'border-emerald-400 bg-emerald-50 text-emerald-900'
                        : 'border-purple-300 bg-white text-purple-950 focus:border-purple-600 focus:ring-2 focus:ring-purple-200'
                    }`}
                  />

                  <span className="text-xl font-black text-slate-500 font-mono">×</span>

                  {/* Fraction Boxes */}
                  <div className="flex flex-col items-center">
                    <input
                      id="t2_num"
                      type="text"
                      inputMode="numeric"
                      disabled={isT2Passed}
                      value={t2Num}
                      onChange={(e) =>
                        handleDigitChange(e.target.value, setT2Num, String(num2).length, 't2_den')
                      }
                      placeholder="?"
                      className={`w-12 sm:w-14 h-9 text-center font-mono font-black text-base rounded-lg border-2 transition-all outline-none ${
                        isT2Passed
                          ? 'border-emerald-400 bg-emerald-50 text-emerald-900'
                          : 'border-purple-300 bg-white text-purple-950 focus:border-purple-600 focus:ring-2 focus:ring-purple-200'
                      }`}
                    />
                    <div className="w-full h-0.5 bg-slate-400 my-1"></div>
                    <input
                      id="t2_den"
                      type="text"
                      inputMode="numeric"
                      disabled={isT2Passed}
                      value={t2Den}
                      onChange={(e) =>
                        handleDigitChange(e.target.value, setT2Den, String(den2).length, 't2_res')
                      }
                      placeholder="?"
                      className={`w-12 sm:w-14 h-9 text-center font-mono font-black text-base rounded-lg border-2 transition-all outline-none ${
                        isT2Passed
                          ? 'border-emerald-400 bg-emerald-50 text-emerald-900'
                          : 'border-purple-300 bg-white text-purple-950 focus:border-purple-600 focus:ring-2 focus:ring-purple-200'
                      }`}
                    />
                  </div>

                  <span className="text-xl font-black text-slate-500 font-mono">=</span>

                  {/* Result Slot */}
                  <input
                    id="t2_res"
                    type="text"
                    inputMode="numeric"
                    disabled={isT2Passed}
                    value={t2Res}
                    onChange={(e) =>
                      handleDigitChange(e.target.value, setT2Res, String(spent2).length, 't2_rem_total')
                    }
                    placeholder="?"
                    className={`w-16 sm:w-20 h-11 text-center font-mono font-black text-lg rounded-xl border-2 transition-all outline-none ${
                      isT2Passed
                        ? 'border-emerald-400 bg-emerald-50 text-emerald-900'
                        : 'border-amber-400 bg-amber-50/50 text-amber-950 focus:border-amber-600 focus:ring-2 focus:ring-amber-200'
                    }`}
                  />

                  <span className="px-2.5 py-1.5 rounded-lg bg-slate-200 text-slate-700 font-bold text-xs">
                    {unit}
                  </span>
                </div>
              </div>

              {/* Step 2B: Rem1 - Spent2 = FinalAns */}
              <div className="mb-3">
                <span className="text-xs font-bold text-slate-600 block mb-2">
                  {lang === 'th'
                    ? `2.2 หาคำตอบสุดท้าย (ส่วนที่เหลือทั้งหมด):`
                    : `2.2 Find final remaining amount (Answer):`}
                </span>
                <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 bg-slate-50/80 p-3 rounded-xl border border-slate-200 justify-center">
                  <input
                    id="t2_rem_total"
                    type="text"
                    inputMode="numeric"
                    disabled={isT2Passed}
                    value={t2RemTotal}
                    onChange={(e) =>
                      handleDigitChange(e.target.value, setT2RemTotal, String(rem1).length, 't2_rem_spent')
                    }
                    placeholder="?"
                    className={`w-16 sm:w-20 h-11 text-center font-mono font-black text-lg rounded-xl border-2 transition-all outline-none ${
                      isT2Passed
                        ? 'border-emerald-400 bg-emerald-50 text-emerald-900'
                        : 'border-purple-300 bg-white text-purple-950 focus:border-purple-600 focus:ring-2 focus:ring-purple-200'
                    }`}
                  />

                  <span className="text-xl font-black text-slate-500 font-mono">−</span>

                  <input
                    id="t2_rem_spent"
                    type="text"
                    inputMode="numeric"
                    disabled={isT2Passed}
                    value={t2RemSpent}
                    onChange={(e) =>
                      handleDigitChange(e.target.value, setT2RemSpent, String(spent2).length, 't2_rem_res')
                    }
                    placeholder="?"
                    className={`w-16 sm:w-20 h-11 text-center font-mono font-black text-lg rounded-xl border-2 transition-all outline-none ${
                      isT2Passed
                        ? 'border-emerald-400 bg-emerald-50 text-emerald-900'
                        : 'border-purple-300 bg-white text-purple-950 focus:border-purple-600 focus:ring-2 focus:ring-purple-200'
                    }`}
                  />

                  <span className="text-xl font-black text-slate-500 font-mono">=</span>

                  <input
                    id="t2_rem_res"
                    type="text"
                    inputMode="numeric"
                    disabled={isT2Passed}
                    value={t2RemRes}
                    onChange={(e) =>
                      handleDigitChange(e.target.value, setT2RemRes, String(finalAns).length)
                    }
                    placeholder="?"
                    className={`w-16 sm:w-20 h-11 text-center font-mono font-black text-lg rounded-xl border-2 transition-all outline-none ${
                      isT2Passed
                        ? 'border-emerald-400 bg-emerald-50 text-emerald-900'
                        : 'border-amber-400 bg-amber-50/50 text-amber-950 focus:border-amber-600 focus:ring-2 focus:ring-amber-200'
                    }`}
                  />

                  <span className="px-2.5 py-1.5 rounded-lg bg-slate-200 text-slate-700 font-bold text-xs">
                    {unit}
                  </span>
                </div>
              </div>

              {/* Feedback & Error */}
              {t2Error && (
                <div className="p-2.5 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs font-semibold flex items-center gap-1.5 my-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
                  <span>{t2Error}</span>
                </div>
              )}

              {/* Action Button Tier 2 */}
              {!isT2Passed ? (
                <button
                  type="button"
                  onClick={handleCheckTier2}
                  disabled={!isT2Ready}
                  className={`w-full py-3 rounded-xl font-black text-sm transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer ${
                    isT2Ready
                      ? 'bg-purple-600 text-white hover:bg-purple-700 active:scale-95 shadow-purple-200'
                      : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{lang === 'th' ? 'ตรวจคำตอบชั้นที่ 2 (คำตอบสุดท้าย)' : 'Check Tier 2 (Final)'}</span>
                </button>
              ) : (
                <div className="p-3 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-xl text-xs sm:text-sm font-black text-center shadow-md animate-bounce-short">
                  {lang === 'th'
                    ? `🎉 สมบูรณ์แบบ! ได้คำตอบสุดท้ายคือ ${finalAns} ${unit} (ระบบใส่ในช่องคำตอบให้แล้ว)`
                    : `🎉 Perfect! Final answer is ${finalAns} ${unit} (Auto-filled into answer slot)`}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
