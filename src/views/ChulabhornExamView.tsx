import React, { useState, useEffect } from 'react';
import { DynamicProblemVisual } from '../components/chulabhorn/ChulabhornGeometryViewer';
import { InteractiveStepScaffolding } from '../components/chulabhorn/InteractiveStepScaffolding';
import { UniversalMathText } from '../core/math';
import { AdvanceProblemRepository } from '../core/problems/AdvanceProblemRepository';
import { IAdvanceProblemRecord, IExamSetRecord } from '../core/problems/advanceProblemTypes';

interface ChulabhornExamViewProps {
  onBackToNormalHub?: () => void;
}

export const ChulabhornExamView: React.FC<ChulabhornExamViewProps> = ({
  onBackToNormalHub
}) => {
  const [examSets, setExamSets] = useState<IExamSetRecord[]>([]);
  const [selectedSetId, setSelectedSetId] = useState<string>('pcshs_2569_nov25_class');
  const [selectedPattern, setSelectedPattern] = useState<string>('all');
  const [problems, setProblems] = useState<IAdvanceProblemRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const [selectedQuestionIndex, setSelectedQuestionIndex] = useState<number>(0);
  const [userAnswers, setUserAnswers] = useState<Record<string, number>>({});
  const [numericAnswers, setNumericAnswers] = useState<Record<string, string>>({});
  const [showMirrorProblem, setShowMirrorProblem] = useState<boolean>(false);
  const [mirrorAnswers, setMirrorAnswers] = useState<Record<string, number>>({});
  const [mode, setMode] = useState<'guided' | 'exam'>('guided');
  const [showScratchpad, setShowScratchpad] = useState<boolean>(false);
  const [scratchNotes, setScratchNotes] = useState<string>('');

  // Local-only Admin Ingestion Studio
  const isLocalhost = typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
  const [showAdminModal, setShowAdminModal] = useState<boolean>(false);
  const [ingestJsonText, setIngestJsonText] = useState<string>('');
  const [ingestStatus, setIngestStatus] = useState<string | null>(null);

  useEffect(() => {
    AdvanceProblemRepository.getExamSets().then((sets) => {
      setExamSets(sets);
      if (sets.length > 0 && !sets.some((s) => s.setId === selectedSetId)) {
        setSelectedSetId(sets[0].setId);
      }
    });
  }, []);

  useEffect(() => {
    setLoading(true);
    AdvanceProblemRepository.getProblems({
      setId: selectedSetId,
      patternId: selectedPattern,
    }).then((list) => {
      setProblems(list);
      setSelectedQuestionIndex(0);
      setShowMirrorProblem(false);
      setLoading(false);
    });
  }, [selectedSetId, selectedPattern]);

  const currentSet = examSets.find((s) => s.setId === selectedSetId);
  const currentProblem = problems[selectedQuestionIndex];

  const handleSelectChoice = (choiceIndex: number) => {
    if (!currentProblem) return;
    if (showMirrorProblem && currentProblem.mirrorProblem) {
      setMirrorAnswers(prev => ({
        ...prev,
        [currentProblem.id]: choiceIndex
      }));
    } else {
      setUserAnswers(prev => ({
        ...prev,
        [currentProblem.id]: choiceIndex
      }));
      AdvanceProblemRepository.saveAttempt({
        problemId: currentProblem.id,
        selectedChoiceIndex: choiceIndex,
        isCorrect: choiceIndex === currentProblem.correctChoiceIndex,
      });
    }
  };

  // Calculate scores
  const totalAnswered = Object.keys(userAnswers).length;
  const totalCorrect = Object.entries(userAnswers).filter(([idStr, ans]) => {
    const q = problems.find(p => p.id === idStr);
    return q && q.correctChoiceIndex === ans;
  }).length;

  const activeAnswer = currentProblem
    ? (showMirrorProblem ? mirrorAnswers[currentProblem.id] : userAnswers[currentProblem.id])
    : undefined;

  const isCurrentAnswerCorrect = currentProblem
    ? (showMirrorProblem
        ? currentProblem.mirrorProblem && activeAnswer === currentProblem.mirrorProblem.correctChoiceIndex
        : activeAnswer === currentProblem.correctChoiceIndex)
    : false;

  const hasAnsweredCurrent = activeAnswer !== undefined;

  const handleIngestPack = async () => {
    try {
      const parsed = JSON.parse(ingestJsonText);
      const res = await AdvanceProblemRepository.ingestExamPack(parsed);
      if (res.success) {
        setIngestStatus(`✅ นำเข้าชุด "${res.setId}" (${res.problemCount} ข้อ) ลง MySQL สำเร็จ!`);
        const sets = await AdvanceProblemRepository.getExamSets();
        setExamSets(sets);
        if (res.setId) setSelectedSetId(res.setId);
      } else {
        setIngestStatus(`❌ ไม่ผ่านการตรวจสอบ:\n${(res.errors || [res.error]).join('\n')}`);
      }
    } catch (e: any) {
      setIngestStatus(`❌ JSON ไม่ถูกต้อง: ${e.message}`);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      {/* Top Banner Header */}
      <header className="bg-slate-900 border-b border-indigo-500/30 px-4 py-3 sticky top-0 z-30 shadow-lg">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-sky-500 flex items-center justify-center font-black text-xl text-white shadow-md shadow-indigo-500/20">
              จภ
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 font-semibold border border-indigo-500/30">
                  ADVANCE MATH
                </span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-semibold border border-amber-500/30">
                  สอบเข้า ม.1 โรงเรียนวิทยาศาสตร์จุฬาภรณราชวิทยาลัย
                </span>
              </div>
              <h1 className="text-lg md:text-xl font-bold text-white tracking-wide">
                {currentSet?.titleTh || 'คลังข้อสอบคณิตศาสตร์ขั้นสูง'}
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 md:gap-3">
            {/* Exam Set Selector */}
            {examSets.length > 0 && (
              <select
                value={selectedSetId}
                onChange={(e) => setSelectedSetId(e.target.value)}
                className="bg-slate-800 border border-slate-700 text-slate-200 text-xs rounded-xl px-3 py-1.5 focus:outline-none focus:border-indigo-500"
              >
                {examSets.map((s) => (
                  <option key={s.setId} value={s.setId}>
                    {s.titleTh} ({s.problemCount ?? 0} ข้อ)
                  </option>
                ))}
              </select>
            )}

            {/* Local-Only Admin Studio Button */}
            {isLocalhost && (
              <button
                onClick={() => setShowAdminModal(true)}
                className="text-xs px-3 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 font-semibold transition"
              >
                🛠️ Local Ingest & Patch
              </button>
            )}
            {/* Mode Switcher */}
            <div className="flex bg-slate-800 p-1 rounded-xl border border-slate-700 text-xs">
              <button
                onClick={() => setMode('guided')}
                className={`px-3 py-1.5 rounded-lg font-medium transition ${
                  mode === 'guided'
                    ? 'bg-indigo-600 text-white shadow'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                🧭 โหมดพาทำทีละขั้น
              </button>
              <button
                onClick={() => setMode('exam')}
                className={`px-3 py-1.5 rounded-lg font-medium transition ${
                  mode === 'exam'
                    ? 'bg-amber-600 text-white shadow'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                ⏱️ โหมดจับเวลาสอบ
              </button>
            </div>

            {/* Score Tracker */}
            <div className="hidden sm:flex items-center bg-slate-900 border border-slate-700 px-3 py-1 rounded-xl text-xs space-x-2">
              <span className="text-slate-400">ทำแล้ว:</span>
              <span className="font-bold text-sky-400">{totalAnswered}/{problems.length}</span>
              <span className="text-slate-600">|</span>
              <span className="text-slate-400">คะแนน:</span>
              <span className="font-bold text-emerald-400">{totalCorrect}</span>
            </div>

            {/* Switch to normal curriculum */}
            {onBackToNormalHub && (
              <button
                onClick={onBackToNormalHub}
                className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 px-3 py-1.5 rounded-lg transition"
              >
                ← สลับไป Pensei ทั่วไป
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto w-full p-4 grid grid-cols-1 lg:grid-cols-12 gap-6 flex-1">
        {/* Left Side: Question Navigation & Filters (lg:col-span-3) */}
        <aside className="lg:col-span-3 bg-slate-900/80 border border-slate-800 rounded-2xl p-4 flex flex-col h-fit">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-bold text-slate-200">เลือกข้อสอบ ({problems.length} ข้อ)</h2>
            <span className="text-xs text-slate-400">
              ความยาก: <span className="text-rose-400 font-semibold">Advance</span>
            </span>
          </div>

          <div className="grid grid-cols-5 gap-2 mb-4">
            {problems.map((prob, idx) => {
              const ans = userAnswers[prob.id];
              const isSelected = selectedQuestionIndex === idx;
              const isAnswered = ans !== undefined;
              const isRight = isAnswered && ans === prob.correctChoiceIndex;

              let btnStyle = 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700';
              if (isSelected) {
                btnStyle = 'ring-2 ring-indigo-400 bg-indigo-950 text-indigo-200 border-indigo-500';
              } else if (isAnswered) {
                btnStyle = isRight
                  ? 'bg-emerald-950/70 text-emerald-300 border-emerald-600/60'
                  : 'bg-rose-950/70 text-rose-300 border-rose-600/60';
              }

              return (
                <button
                  key={prob.id}
                  onClick={() => {
                    setSelectedQuestionIndex(idx);
                    setShowMirrorProblem(false);
                  }}
                  className={`h-10 rounded-xl text-sm font-bold border transition flex flex-col items-center justify-center relative ${btnStyle}`}
                >
                  <span>{prob.orderInSet}</span>
                  {isAnswered && (
                    <span
                      className={`w-1.5 h-1.5 rounded-full absolute bottom-1 ${
                        isRight ? 'bg-emerald-400' : 'bg-rose-400'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Quick Concept Tag Badge for Current Question */}
          {currentProblem && (
            <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">สาระและ Pattern:</span>
                <span className="px-1.5 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-500/30 font-mono text-[10px]">
                  {currentProblem.patternId}
                </span>
              </div>
              <div className="font-semibold text-indigo-300">
                ข้อ {currentProblem.orderInSet}: {currentProblem.topicTh}
              </div>
              <div className="text-[11px] text-slate-400 leading-relaxed">
                {currentProblem.commonTrapTh}
              </div>
            </div>
          )}

          {/* Scratchpad Toggle Button */}
          <div className="mt-4 pt-3 border-t border-slate-800">
            <button
              onClick={() => setShowScratchpad(!showScratchpad)}
              className="w-full py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-300 border border-slate-700 flex items-center justify-center gap-2 transition"
            >
              <span>📝</span>
              <span>{showScratchpad ? 'ปิดกระดาษทดเลข' : 'เปิดกระดาษทดเลข (Scratchpad)'}</span>
            </button>
            {showScratchpad && (
              <textarea
                value={scratchNotes}
                onChange={e => setScratchNotes(e.target.value)}
                placeholder="พิมพ์ทดเลขหรือโน้ตสมการตรงนี้..."
                rows={6}
                className="w-full mt-2 p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-emerald-400 focus:outline-none focus:border-indigo-500 resize-none"
              />
            )}
          </div>
        </aside>

        {/* Right Side: Active Question, Visual Aid, Choices, Scaffolding (lg:col-span-9) */}
        <main className="lg:col-span-9 space-y-6">
          {loading || !currentProblem ? (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-10 text-center text-slate-400">
              กำลังโหลดคลังข้อสอบจากฐานข้อมูล...
            </div>
          ) : (
          <>
          {/* Problem Display Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
            {/* Mirror Twin Toggle Banner */}
            {currentProblem.mirrorProblem && (
              <div className="flex items-center justify-between bg-slate-950 p-2.5 px-4 rounded-xl border border-indigo-500/20 mb-4">
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-indigo-400 font-bold">✨ ระบบโจทย์คู่ขนาน (Twin Mirror):</span>
                  <span className="text-slate-400">
                    {showMirrorProblem ? 'กำลังทำโจทย์คู่ขนานเพื่อทดสอบความเข้าใจ' : 'มีโจทย์คู่ขนานพร้อมให้ลองทำ'}
                  </span>
                </div>
                <button
                  onClick={() => setShowMirrorProblem(!showMirrorProblem)}
                  className={`text-xs px-3 py-1 rounded-lg font-bold border transition ${
                    showMirrorProblem
                      ? 'bg-indigo-600 text-white border-indigo-400 shadow'
                      : 'bg-slate-800 text-indigo-300 border-indigo-500/40 hover:bg-indigo-950'
                  }`}
                >
                  {showMirrorProblem ? '↩️ กลับโจทย์จริงข้อ ' + currentProblem.orderInSet : '🎯 ลองทำโจทย์คู่ขนาน'}
                </button>
              </div>
            )}

            {/* Question Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
              <div className="flex items-center gap-3">
                <span className="px-3 py-1 bg-indigo-500/20 text-indigo-400 font-mono font-bold text-sm rounded-lg border border-indigo-500/30">
                  {showMirrorProblem
                    ? `โจทย์คู่ขนานของข้อ ${currentProblem.orderInSet}`
                    : `ข้อที่ ${currentProblem.orderInSet}`}
                </span>
                <span className="text-sm font-semibold text-slate-300">
                  {currentProblem.topicTh}
                </span>
              </div>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-400 border border-slate-700">
                คะแนนเต็ม 1 คะแนน
              </span>
            </div>

            {/* Question Text */}
            <div className="text-base md:text-lg text-slate-100 font-normal leading-relaxed mb-6">
              <UniversalMathText
                text={
                  showMirrorProblem && currentProblem.mirrorProblem
                    ? currentProblem.mirrorProblem.questionTh
                    : currentProblem.questionTh
                }
              />
            </div>

            {/* Geometry / Didactic Visualization (Dynamic from visualSpec + Spare PDF Image) */}
            <div className="mb-6">
              <DynamicProblemVisual
                visualSpec={currentProblem.visualSpec}
                spareImageUrl={currentProblem.spareImageUrl}
                questionNumber={currentProblem.orderInSet}
              />
            </div>

            {/* Choices Grid or Numeric Input */}
            {(currentProblem.questionFormat === 'numeric_input' || currentProblem.questionFormat === 'fraction_input') && !showMirrorProblem ? (
              <div className="mb-6 p-4 rounded-xl bg-slate-950 border border-slate-800 flex flex-wrap items-center gap-3">
                <input
                  type="text"
                  value={numericAnswers[currentProblem.id] || ''}
                  onChange={(e) => setNumericAnswers((prev) => ({ ...prev, [currentProblem.id]: e.target.value }))}
                  placeholder="กรอกคำตอบ (เช่น 29 หรือ 3/5)..."
                  className="px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-100 text-sm font-mono focus:outline-none focus:border-indigo-500 w-64"
                />
                <button
                  onClick={() => {
                    const entered = (numericAnswers[currentProblem.id] || '').trim();
                    const expected = String(currentProblem.numericExpectedAnswer ?? '').trim();
                    const ok = entered.toLowerCase() === expected.toLowerCase();
                    setUserAnswers((prev) => ({ ...prev, [currentProblem.id]: ok ? 0 : -1 }));
                    AdvanceProblemRepository.saveAttempt({
                      problemId: currentProblem.id,
                      numericAnswerEntered: entered,
                      isCorrect: ok,
                    });
                  }}
                  className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition"
                >
                  ตรวจคำตอบ
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-6">
                {(showMirrorProblem && currentProblem.mirrorProblem
                  ? currentProblem.mirrorProblem.choices.map((c, idx) => ({ key: String(idx + 1), labelTh: c, visualSpec: null }))
                  : currentProblem.choices
                ).map((choice, cIdx) => {
                  const isSelected = activeAnswer === cIdx;
                  const correctIdx = showMirrorProblem && currentProblem.mirrorProblem
                    ? currentProblem.mirrorProblem.correctChoiceIndex
                    : currentProblem.correctChoiceIndex;
                  const isCorrect = correctIdx === cIdx;

                  let cardStyle = 'bg-slate-950 border-slate-800 hover:border-slate-700 hover:bg-slate-900/50';
                  if (hasAnsweredCurrent) {
                    if (isSelected && isCorrect) {
                      cardStyle = 'bg-emerald-950/70 border-emerald-500 text-emerald-200 ring-1 ring-emerald-400';
                    } else if (isSelected && !isCorrect) {
                      cardStyle = 'bg-rose-950/70 border-rose-500 text-rose-200 ring-1 ring-rose-400';
                    } else if (isCorrect && mode === 'guided') {
                      cardStyle = 'bg-emerald-950/40 border-emerald-600/60 text-emerald-300';
                    }
                  }

                  return (
                    <button
                      key={cIdx}
                      onClick={() => handleSelectChoice(cIdx)}
                      className={`p-4 rounded-xl border text-left flex items-start gap-3 transition ${cardStyle}`}
                    >
                      <span className="w-7 h-7 rounded-lg bg-slate-800 flex items-center justify-center font-bold text-xs text-slate-300 shrink-0 border border-slate-700">
                        {choice.key || cIdx + 1}
                      </span>
                      <div className="text-sm font-medium leading-relaxed pt-0.5 flex-1">
                        {choice.labelTh && <UniversalMathText text={choice.labelTh} />}
                        {choice.visualSpec && (
                          <div className="mt-2">
                            <DynamicProblemVisual visualSpec={choice.visualSpec} />
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Answer Feedback Banner */}
            {hasAnsweredCurrent && (
              <div
                className={`p-4 rounded-xl border mb-6 flex items-start gap-3 ${
                  isCurrentAnswerCorrect
                    ? 'bg-emerald-950/40 border-emerald-500/50 text-emerald-200'
                    : 'bg-rose-950/40 border-rose-500/50 text-rose-200'
                }`}
              >
                <span className="text-xl">{isCurrentAnswerCorrect ? '🎉' : '❌'}</span>
                <div>
                  <div className="font-bold text-sm">
                    {isCurrentAnswerCorrect
                      ? 'ยอดเยี่ยม! ตอบถูกต้อง'
                      : 'ยังไม่ถูกต้อง ลองตรวจดูคำแนะนำแบบพาทำทีละขั้นด้านล่าง'}
                  </div>
                  {currentProblem.commonTrapTh && !isCurrentAnswerCorrect && (
                    <div className="text-xs text-amber-300 mt-1">
                      ⚠️ <span className="font-semibold">ข้อควรระวัง/กับดักข้อนี้:</span> {currentProblem.commonTrapTh}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Navigation buttons: Prev / Next */}
            <div className="flex items-center justify-between pt-4 border-t border-slate-800">
              <button
                disabled={selectedQuestionIndex === 0}
                onClick={() => {
                  setSelectedQuestionIndex(prev => Math.max(0, prev - 1));
                  setShowMirrorProblem(false);
                }}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 disabled:pointer-events-none text-xs font-semibold text-slate-300 transition"
              >
                ← ข้อก่อนหน้า
              </button>

              <div className="text-xs text-slate-400">
                ข้อ {currentProblem.orderInSet} จาก {problems.length} ข้อ
              </div>

              <button
                disabled={selectedQuestionIndex >= problems.length - 1}
                onClick={() => {
                  setSelectedQuestionIndex(prev => Math.min(problems.length - 1, prev + 1));
                  setShowMirrorProblem(false);
                }}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:pointer-events-none text-xs font-semibold text-white transition shadow"
              >
                ข้อถัดไป →
              </button>
            </div>
          </div>

          {/* Guided Step-by-Step Scaffolding Section (โหมดพาทำทีละขั้นแบบ Interactive) */}
          {(mode === 'guided' || hasAnsweredCurrent) && (
            <InteractiveStepScaffolding
              questionNumber={currentProblem.orderInSet}
              steps={currentProblem.stepsAlgorithm.map((st) => ({
                step: st.stepOrder,
                title: st.title,
                detail: st.detail,
                formula: st.formula,
                inputLabel: st.inputConfig?.label,
                expectedAnswer: st.inputConfig?.expectedAnswer,
                unit: st.inputConfig?.unit,
                hintOnWrong: st.inputConfig?.hintOnWrong,
              }))}
              variableDefinitions={currentProblem.variableDefinitions}
            />
          )}
          </>
          )}
        </main>
      </div>

      {/* Local-Only Admin Studio Modal */}
      {isLocalhost && showAdminModal && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-amber-500/40 rounded-2xl max-w-2xl w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-amber-300">🛠️ Local Admin Studio (MySQL Ingest & Plesk Patch)</h3>
              <button onClick={() => setShowAdminModal(false)} className="text-slate-400 hover:text-white text-sm">✕ ปิด</button>
            </div>
            <p className="text-xs text-slate-400">
              วาง JSON Exam Pack ที่ AI สกัดจาก PDF เพื่อตรวจสอบมาตรฐานคณิตศาสตร์และบันทึกลง XAMPP MySQL (<code className="text-sky-400">pensei_math_db</code>) หรือกดส่งออก SQL Patch สำหรับอัปเดตขึ้น Plesk Server
            </p>
            <textarea
              rows={8}
              value={ingestJsonText}
              onChange={(e) => setIngestJsonText(e.target.value)}
              placeholder='{ "examSet": { "setId": "...", "titleTh": "..." }, "problems": [ ... ] }'
              className="w-full p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-slate-200 focus:outline-none focus:border-amber-500"
            />
            {ingestStatus && (
              <pre className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs whitespace-pre-wrap text-amber-200 max-h-36 overflow-y-auto">
                {ingestStatus}
              </pre>
            )}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
              <a
                href={AdvanceProblemRepository.getSqlPatchUrl(selectedSetId)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-sky-300 border border-sky-500/30 text-xs font-bold transition"
              >
                📦 ดาวน์โหลด SQL Patch สำหรับ Plesk
              </a>
              <button
                onClick={handleIngestPack}
                className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold transition"
              >
                นำเข้า JSON Pack ลง MySQL
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
