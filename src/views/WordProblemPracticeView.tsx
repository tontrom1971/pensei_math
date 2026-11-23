import React, { useState, useEffect, useMemo } from 'react';
import { WordProblemEngine } from '../core/wordproblem/WordProblemEngine';
import { IMathProblem, IWordProblemArchetype } from '../core/contracts/IMathModule';
import { WordProblemPolyaBoard } from '../components/wordproblem/WordProblemPolyaBoard';
import { UniversalKeypad } from '../core/keypad/UniversalKeypad';
import { useI18n } from '../core/i18n/useI18n';
import { LanguageToggle } from '../components/common/LanguageToggle';
import { soundEffects } from '../core/audio/SoundEffects';
import {
  ArrowLeft,
  Sparkles,
  RotateCcw,
  BookOpen,
  Filter,
  CheckCircle2,
  Layers,
  Dices
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface WordProblemPracticeViewProps {
  onBack: () => void;
  initialModuleId?: string;
  initialGradeLevel?: number;
}

export const WordProblemPracticeView: React.FC<WordProblemPracticeViewProps> = ({
  onBack,
  initialModuleId = 'all',
  initialGradeLevel = 5
}) => {
  const { lang } = useI18n();

  const [selectedModule, setSelectedModule] = useState<string>(initialModuleId);
  const [selectedGrade, setSelectedGrade] = useState<number>(initialGradeLevel);
  const [activeArchetypeIndex, setActiveArchetypeIndex] = useState<number>(0);
  const [currentProblem, setCurrentProblem] = useState<IMathProblem | null>(null);
  const [inputValue, setInputValue] = useState('');
  const [isShaking, setIsShaking] = useState(false);
  const [feedback, setFeedback] = useState<{ isCorrect: boolean; msg: string } | null>(null);
  const [variantCounter, setVariantCounter] = useState(1);

  // Strict format detection: ONLY if finalAnswer is genuinely a fraction (contains '/')
  // If finalAnswer is an integer, it is a single answer box!
  const isFractionProblem = Boolean(
    currentProblem &&
    typeof currentProblem.finalAnswer === 'string' &&
    currentProblem.finalAnswer.includes('/')
  );

  const isDecimalProblem = Boolean(
    currentProblem &&
    !isFractionProblem &&
    ((typeof currentProblem.finalAnswer === 'string' && currentProblem.finalAnswer.includes('.')) ||
      (typeof currentProblem.finalAnswer === 'number' && !Number.isInteger(currentProblem.finalAnswer)))
  );

  // Filter available archetypes by selected domain and grade level
  const availableArchetypes = useMemo<IWordProblemArchetype[]>(() => {
    return WordProblemEngine.getArchetypesByModule(selectedModule, selectedGrade, 'grade');
  }, [selectedModule, selectedGrade]);

  const activeArchetype = availableArchetypes[activeArchetypeIndex] || availableArchetypes[0];

  // Generate current problem when active archetype or variant counter changes
  useEffect(() => {
    if (!activeArchetype) {
      setCurrentProblem(null);
      return;
    }

    try {
      const prob = WordProblemEngine.generateProblem(activeArchetype);
      setCurrentProblem(prob);
      setInputValue('');
      setFeedback(null);
    } catch (err) {
      console.error('Error generating word problem:', err);
    }
  }, [activeArchetype, variantCounter]);

  // Handle generating a new parametric twin variant
  const handleGenerateNewTwin = () => {
    soundEffects.playClick();
    setVariantCounter((prev) => prev + 1);
  };

  // Submit Answer
  const handleSubmitAnswer = () => {
    if (!currentProblem || !inputValue.trim()) return;

    const result = WordProblemEngine.checkAnswer(currentProblem, inputValue, lang);

    if (result.isCorrect) {
      soundEffects.playCorrect();
      confetti({ particleCount: 70, spread: 60 });
      setFeedback({
        isCorrect: true,
        msg: lang === 'th' ? result.feedbackTh : result.feedbackEn
      });
    } else {
      soundEffects.playError();
      setIsShaking(true);
      setTimeout(() => setIsShaking(false), 350);
      setFeedback({
        isCorrect: false,
        msg: lang === 'th' ? result.feedbackTh : result.feedbackEn
      });
    }
  };

  const gradeOptions = [
    { grade: 3, labelTh: 'ป.3', labelEn: 'Grade 3' },
    { grade: 4, labelTh: 'ป.4', labelEn: 'Grade 4' },
    { grade: 5, labelTh: 'ป.5', labelEn: 'Grade 5' },
    { grade: 6, labelTh: 'ป.6', labelEn: 'Grade 6' }
  ];

  const moduleOptions = [
    { id: 'all', labelTh: 'ทุกวิชา', labelEn: 'All Domains' },
    { id: 'fractions', labelTh: 'เศษส่วน', labelEn: 'Fractions' },
    { id: 'decimals', labelTh: 'ทศนิยม', labelEn: 'Decimals' },
    { id: 'multiplication', labelTh: 'การคูณ/ร้อยละ/บัญญัติไตรยางศ์', labelEn: 'Multiplication / %' },
    { id: 'division', labelTh: 'การหาร/อัตราส่วน', labelEn: 'Division / Ratio' }
  ];

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 text-slate-800">
      {/* Top Header */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200/80 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="w-9 h-9 flex items-center justify-center rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
            title="กลับหน้าหลัก"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h2 className="text-sm sm:text-base font-bold text-slate-900 leading-tight flex items-center gap-2">
              <span>📚</span>
              <span>{lang === 'th' ? 'ห้องฝึกโจทย์ปัญหามาตรฐาน สสวท.' : 'IPST Word Problem Studio'}</span>
            </h2>
            <p className="text-xs text-slate-500">
              {lang === 'th'
                ? 'กระบวนการคิด 4 ขั้นตอนของโพลยา (Polya) ร่วมกับแบบจำลองแท่งภาพ (Bar Model)'
                : "Polya's 4-step method integrated with Singapore Bar Models"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <LanguageToggle />
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-2xl w-full mx-auto p-4 sm:p-6 flex flex-col gap-5">
        {/* Filter Controls: Grade & Domain Selection */}
        <div className="p-4 bg-white rounded-3xl border border-slate-200 shadow-sm flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 flex items-center gap-1.5">
              <Filter className="w-3.5 h-3.5 text-sky-600" />
              <span>{lang === 'th' ? 'เลือกระดับชั้นและหัวข้อ:' : 'Select Grade & Topic:'}</span>
            </span>

            {/* Random Twin Button */}
            <button
              onClick={handleGenerateNewTwin}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-amber-400 to-yellow-400 hover:brightness-105 text-slate-950 font-black text-xs rounded-xl shadow-xs transition-all active:scale-95 cursor-pointer"
              title="สุ่มตัวแปรโจทย์แฝดใหม่"
            >
              <Dices className="w-3.5 h-3.5" />
              <span>{lang === 'th' ? 'สุ่มโจทย์แฝดตัวแปรใหม่ 🎲' : 'Generate Twin Variant 🎲'}</span>
            </button>
          </div>

          {/* Grade Level Pills */}
          <div className="flex items-center gap-1.5">
            {gradeOptions.map((g) => (
              <button
                key={`grade_${g.grade}`}
                onClick={() => {
                  setSelectedGrade(g.grade);
                  setActiveArchetypeIndex(0);
                }}
                className={`flex-1 py-1.5 text-xs font-bold rounded-xl transition-all cursor-pointer border ${
                  selectedGrade === g.grade
                    ? 'bg-sky-600 text-white border-sky-700 shadow-xs'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {lang === 'th' ? g.labelTh : g.labelEn}
              </button>
            ))}
          </div>

          {/* Domain Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            {moduleOptions.map((m) => (
              <button
                key={`mod_${m.id}`}
                onClick={() => {
                  setSelectedModule(m.id);
                  setActiveArchetypeIndex(0);
                }}
                className={`px-3 py-1 text-[11px] font-bold rounded-xl transition-all cursor-pointer border ${
                  selectedModule === m.id
                    ? 'bg-indigo-600 text-white border-indigo-700 shadow-xs'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {lang === 'th' ? m.labelTh : m.labelEn}
              </button>
            ))}
          </div>
        </div>

        {/* Archetype Carousel / Selector if multiple in this category */}
        {availableArchetypes.length > 1 && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {availableArchetypes.map((arch, idx) => (
              <button
                key={arch.archetypeId}
                onClick={() => setActiveArchetypeIndex(idx)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all border cursor-pointer ${
                  activeArchetypeIndex === idx
                    ? 'bg-emerald-600 text-white border-emerald-700 shadow-xs'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {lang === 'th' ? `รูปแบบที่ ${idx + 1}: ${arch.ipstIndicator}` : `Type ${idx + 1}: ${arch.ipstIndicator}`}
              </button>
            ))}
          </div>
        )}

        {/* The Word Problem Polya Board */}
        {currentProblem ? (
          <WordProblemPolyaBoard
            problem={currentProblem}
            lang={lang}
            inputValue={inputValue}
            onInputChange={setInputValue}
            onSubmit={handleSubmitAnswer}
            isShaking={isShaking}
          />
        ) : (
          <div className="p-8 text-center bg-white rounded-3xl border border-slate-200 text-slate-400 text-xs">
            {lang === 'th'
              ? 'ไม่พบโจทย์ปัญหาในหมวดหมู่นี้ กรุณาเลือกระดับชั้นหรือหมวดอื่น'
              : 'No word problems found for this filter. Please choose another grade or topic.'}
          </div>
        )}

        {/* Feedback / Encouragement Card */}
        {feedback && (
          <div
            className={`p-4 rounded-3xl border text-sm font-semibold flex items-center gap-3 animate-fade-in ${
              feedback.isCorrect
                ? 'bg-emerald-50 text-emerald-900 border-emerald-200'
                : 'bg-rose-50 text-rose-900 border-rose-200'
            }`}
          >
            <span className="text-2xl">{feedback.isCorrect ? '🎉' : '💡'}</span>
            <div className="flex-1">
              <span className="font-bold block mb-0.5">
                {feedback.isCorrect
                  ? lang === 'th' ? 'ถูกต้อง ยอดเยี่ยมมาก!' : 'Correct! Excellent!'
                  : lang === 'th' ? 'ยังไม่ถูกต้อง' : 'Not quite right yet'}
              </span>
              <p className="text-xs leading-relaxed">{feedback.msg}</p>
            </div>
            {feedback.isCorrect && (
              <button
                onClick={handleGenerateNewTwin}
                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition-all active:scale-95 cursor-pointer whitespace-nowrap"
              >
                {lang === 'th' ? 'ทำข้อถัดไป ➔' : 'Next Problem ➔'}
              </button>
            )}
          </div>
        )}
      </main>

      {/* Universal Keypad at the bottom */}
      {currentProblem && !feedback?.isCorrect && (
        <footer className="sticky bottom-0 z-20">
          <UniversalKeypad
            onKeyPress={(key) => window.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }))}
            onBackspace={() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Backspace', bubbles: true }))}
            onSubmit={handleSubmitAnswer}
            extraKeys={
              isDecimalProblem
                ? [{ key: '.', label: '.', color: 'text-violet-700 bg-violet-50 border-violet-200 hover:bg-violet-100' }]
                : isFractionProblem
                ? [{ key: 'NEXT_FIELD', label: lang === 'th' ? 'ถัดไป ➔' : 'Next ➔', color: 'text-amber-700 bg-amber-50 border-amber-200 hover:bg-amber-100' }]
                : []
            }
            accessoryKeys={
              isDecimalProblem
                ? [{ key: 'NEXT_FIELD', label: lang === 'th' ? 'ถัดไป ➔' : 'Next ➔', color: 'text-violet-700 bg-violet-50 border-violet-200 hover:bg-violet-100' }]
                : []
            }
          />
        </footer>
      )}
    </div>
  );
};
