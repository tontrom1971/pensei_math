import React, { useState, useEffect, useRef } from 'react';
import {
  PRETEST_QUESTION_BATTERY,
  PretestQuestion,
  PretestStudentAnswer,
  ComprehensivePretestEngine,
  PretestPlacementResult
} from '../core/pretest/ComprehensivePretestEngine';
import { moduleRegistry } from '../core/registry/ModuleRegistry';
import { IMathProblem } from '../core/contracts/IMathModule';
import { UniversalKeypad } from '../core/keypad/UniversalKeypad';
import { soundEffects } from '../core/audio/SoundEffects';
import { keystrokeRecorder } from '../core/telemetry/KeystrokeRecorder';
import { cognitiveTelemetry } from '../core/telemetry/CognitiveTelemetryService';
import { PerfectDiagnosticEngine } from '../core/diagnostics/PerfectDiagnosticEngine';
import { useI18n } from '../core/i18n/useI18n';
import { LanguageToggle } from '../components/common/LanguageToggle';
import { DigitalScratchpad } from '../components/common/DigitalScratchpad';
import { AdminBadgeOverlay } from '../components/admin/AdminBadgeOverlay';
import { AdminInspectorModal } from '../components/admin/AdminInspectorModal';
import { AdminQuickUnlockModal } from '../components/admin/AdminQuickUnlockModal';
import { useAdminStore } from '../core/admin/useAdminStore';
import {
  StructuredFractionInput,
  FractionValue
} from '../components/pretest/StructuredFractionInput';
import {
  StructuredDecimalInput,
  DecimalValue
} from '../components/common/StructuredDecimalInput';
import {
  StructuredDivisionInput,
  DivisionRemainderValue
} from '../components/pretest/StructuredDivisionInput';
import {
  StructuredPlaceValueInput,
  PlaceValueDigits
} from '../components/pretest/StructuredPlaceValueInput';
import { assemblePlaceValueString } from '../core/helpers/directAnswerEvaluator';
import { SkipForward, Sparkles, Cpu, Undo2 } from 'lucide-react';

interface PretestViewProps {
  onComplete: (result: PretestPlacementResult) => void;
  onBack: () => void;
}

const createProblemForQuestion = (q: PretestQuestion): IMathProblem | null => {
  const mod = moduleRegistry.get(q.pillar);
  if (!mod) return null;
  const prob = mod.generateProblem(q.moduleLevel || 1, q.moduleCustomData);
  prob.id = `pretest_${q.id}`;
  if (q.provenance) prob.provenance = q.provenance;
  return prob;
};

export const PretestView: React.FC<PretestViewProps> = ({ onComplete, onBack }) => {
  const { lang } = useI18n();
  const { isAdminMode, openInspector } = useAdminStore();
  const [isAdminUnlockModalOpen, setIsAdminUnlockModalOpen] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);

  // Question mode: 'direct' (independent calculation default) vs 'scaffolded' (adaptive guided board)
  const [questionMode, setQuestionMode] = useState<'direct' | 'scaffolded'>('direct');
  const [attemptCount, setAttemptCount] = useState(0);
  const [attemptHint, setAttemptHint] = useState<string | null>(null);

  // Direct Input States
  const [inputValue, setInputValue] = useState('');
  const [fractionValue, setFractionValue] = useState<FractionValue>({ whole: '', num: '', den: '' });
  const [activeFractionField, setActiveFractionField] = useState<'whole' | 'num' | 'den'>('num');
  const [divisionValue, setDivisionValue] = useState<DivisionRemainderValue>({ quotient: '', remainder: '' });
  const [activeDivisionField, setActiveDivisionField] = useState<'quotient' | 'remainder'>('quotient');
  const [decimalValue, setDecimalValue] = useState<DecimalValue>({ whole: '', decimal: '' });
  const [activeDecimalField, setActiveDecimalField] = useState<'whole' | 'decimal'>('whole');
  const [placeValueDigits, setPlaceValueDigits] = useState<PlaceValueDigits>({});
  const [activePlaceIndex, setActivePlaceIndex] = useState<number>(0);

  const [answers, setAnswers] = useState<PretestStudentAnswer[]>([]);
  const [isShaking, setIsShaking] = useState(false);
  const [isScratchpadOpen, setIsScratchpadOpen] = useState(false);

  // Synchronous vertical board problem and state for adaptive scaffolding fallback
  const [boardProblem, setBoardProblem] = useState<IMathProblem | null>(() =>
    createProblemForQuestion(PRETEST_QUESTION_BATTERY[0])
  );
  const [boardState, setBoardState] = useState<any>(() =>
    createProblemForQuestion(PRETEST_QUESTION_BATTERY[0])?.initialState
  );
  const [activeCellId, setActiveCellId] = useState<string | null>(null);
  const [hasErrorInCurrentQuestion, setHasErrorInCurrentQuestion] = useState(false);
  const [mistakeCountInCurrentStep, setMistakeCountInCurrentStep] = useState(0);

  // Invisible background latency measurement (ZERO visible timer on UI)
  const questionStartTimeRef = useRef<number>(performance.now());

  const currentQuestion = PRETEST_QUESTION_BATTERY[currentIndex];

  const isMultiDigitMultiplier = React.useMemo(() => {
    if (currentQuestion.pillar !== 'multiplication') return false;
    const m2 = currentQuestion.num2;
    return m2 !== undefined && Math.abs(m2) >= 10;
  }, [currentQuestion]);

  const isPlaceValueQuestion = React.useMemo(() => {
    if (currentQuestion.pillar === 'multiplication' && isMultiDigitMultiplier) {
      return false;
    }
    return ['subtraction', 'addition', 'multiplication', 'decimals'].includes(currentQuestion.pillar);
  }, [currentQuestion.pillar, isMultiDigitMultiplier]);

  const placeValueConfig = React.useMemo(() => {
    if (!isPlaceValueQuestion) {
      return { totalWholePlaces: 2, decimalPlaces: 0, top: undefined, bottom: undefined, operator: '−' };
    }

    const ansStr = currentQuestion.correctAnswer.toString();
    const hasDecimal = currentQuestion.answerType === 'decimal' || ansStr.includes('.');
    const decimalPlaces = hasDecimal ? (ansStr.split('.')[1]?.length || 1) : 0;
    const wholePlaces = Math.max(
      (ansStr.split('.')[0] || '').length,
      currentQuestion.num1 ? Math.floor(currentQuestion.num1).toString().length : 0,
      currentQuestion.num2 ? Math.floor(currentQuestion.num2).toString().length : 0,
      2
    );

    return {
      totalWholePlaces: wholePlaces,
      decimalPlaces,
      top: currentQuestion.num1,
      bottom: currentQuestion.num2,
      operator: currentQuestion.operator || (currentQuestion.pillar === 'addition' ? '+' : currentQuestion.pillar === 'multiplication' ? '×' : '−')
    };
  }, [currentQuestion, isPlaceValueQuestion]);

  useEffect(() => {
    setPlaceValueDigits({});
    const initIdx = placeValueConfig.decimalPlaces > 0 ? -placeValueConfig.decimalPlaces : 0;
    setActivePlaceIndex(initIdx);
  }, [currentIndex, currentQuestion.id, placeValueConfig.decimalPlaces]);

  const scratchpadProblemText = React.useMemo(() => {
    if (!currentQuestion) return '';
    const qText = lang === 'th' ? currentQuestion.questionTextTh : currentQuestion.questionTextEn;
    if (qText) {
      return qText.includes('=') ? qText : `${qText} = ?`;
    }
    if (currentQuestion.num1 !== undefined && currentQuestion.num2 !== undefined) {
      const op = currentQuestion.operator || (currentQuestion.pillar === 'addition' ? '+' : currentQuestion.pillar === 'multiplication' ? '×' : '−');
      return `${currentQuestion.num1} ${op} ${currentQuestion.num2} = ?`;
    }
    return '';
  }, [currentQuestion, lang]);

  const scratchpadProblemSubtext = React.useMemo(() => {
    return lang === 'th'
      ? `ข้อที่ ${currentIndex + 1} จาก ${PRETEST_QUESTION_BATTERY.length}`
      : `Question ${currentIndex + 1} of ${PRETEST_QUESTION_BATTERY.length}`;
  }, [currentIndex, lang]);

  const advancePretest = (answerRecord: PretestStudentAnswer) => {
    const nextAnswers = [...answers, answerRecord];
    setAnswers(nextAnswers);

    // Knowledge frontier check (2 errors in a row for the same pillar early-exits to avoid stress)
    const recentErrors = nextAnswers.filter(
      (a) => a.pillar === currentQuestion.pillar && !a.isCorrect
    ).length;

    const nextIndex = currentIndex + 1;
    const isFinished = nextIndex >= PRETEST_QUESTION_BATTERY.length || recentErrors >= 2;

    if (isFinished) {
      soundEffects.playFanfare();
      const finalResult = ComprehensivePretestEngine.evaluate(nextAnswers);
      onComplete(finalResult);
    } else {
      const nextQ = PRETEST_QUESTION_BATTERY[nextIndex];
      const nextProb = createProblemForQuestion(nextQ);
      setBoardProblem(nextProb);
      setBoardState(nextProb?.initialState || null);
      setCurrentIndex(nextIndex);

      // Reset direct input state
      setQuestionMode('direct');
      setAttemptCount(0);
      setAttemptHint(null);
      setInputValue('');
      setPlaceValueDigits({});
      setFractionValue({ whole: '', num: '', den: '' });
      setActiveFractionField(nextQ.structuredAnswer?.whole !== undefined ? 'whole' : 'num');
      setDecimalValue({ whole: '', decimal: '' });
      setActiveDecimalField('whole');
      setDivisionValue({ quotient: '', remainder: '' });
      setActiveDivisionField('quotient');

      setHasErrorInCurrentQuestion(false);
      setMistakeCountInCurrentStep(0);
      setActiveCellId(null);
      questionStartTimeRef.current = performance.now();
      keystrokeRecorder.startStep(`pretest_${nextQ.id}_step_0`);
    }
  };

  // Skip question action for children who haven't encountered this concept yet
  const handleSkipQuestion = () => {
    soundEffects.playClick();
    const hesitationMs = Math.round(performance.now() - questionStartTimeRef.current);
    const answerRecord: PretestStudentAnswer = {
      questionId: currentQuestion.id,
      pillar: currentQuestion.pillar,
      studentAnswer: 'SKIPPED',
      isCorrect: false,
      hesitationMs,
      timestamp: Date.now()
    };
    advancePretest(answerRecord);
  };

  // Check if direct input is populated enough to submit
  const isDirectInputValid = () => {
    if (currentQuestion.answerType === 'fraction') {
      const isMixed = currentQuestion.structuredAnswer?.whole !== undefined;
      if (isMixed) {
        return Boolean(fractionValue.whole && fractionValue.num && fractionValue.den);
      }
      return Boolean(fractionValue.num && fractionValue.den);
    }
    if (currentQuestion.answerType === 'decimal' && !isPlaceValueQuestion) {
      return Boolean(decimalValue.whole.length > 0 && decimalValue.decimal.length > 0);
    }
    if (currentQuestion.answerType === 'division_remainder') {
      return Boolean(divisionValue.quotient && divisionValue.remainder);
    }
    if (isPlaceValueQuestion) {
      return Object.keys(placeValueDigits).length > 0;
    }
    return Boolean(inputValue.trim());
  };

  // Format student's direct answer for logging
  const formatStudentDirectAnswer = (): string => {
    if (currentQuestion.answerType === 'fraction') {
      const isMixed = currentQuestion.structuredAnswer?.whole !== undefined;
      return isMixed
        ? `${fractionValue.whole} ${fractionValue.num}/${fractionValue.den}`
        : `${fractionValue.num}/${fractionValue.den}`;
    }
    if (currentQuestion.answerType === 'decimal' && !isPlaceValueQuestion) {
      return `${decimalValue.whole || '0'}.${decimalValue.decimal}`;
    }
    if (currentQuestion.answerType === 'division_remainder') {
      return `${divisionValue.quotient} เศษ ${divisionValue.remainder}`;
    }
    if (isPlaceValueQuestion) {
      return assemblePlaceValueString(placeValueDigits, placeValueConfig.decimalPlaces > 0, placeValueConfig.decimalPlaces);
    }
    return inputValue.trim();
  };

  // Direct Answer Submission
  const submitDirectAnswer = () => {
    if (!isDirectInputValid()) return;

    const hesitationMs = Math.round(performance.now() - questionStartTimeRef.current);
    const isCorrect = ComprehensivePretestEngine.checkDirectAnswer(currentQuestion, {
      singleValue: inputValue,
      fraction: fractionValue,
      decimal: decimalValue,
      divisionRemainder: divisionValue,
      placeValueDigits: isPlaceValueQuestion ? placeValueDigits : undefined
    });
    const formattedAnswer = formatStudentDirectAnswer();
    const telemetry = keystrokeRecorder.endStep();

    if (isCorrect) {
      soundEffects.playCorrect();
      cognitiveTelemetry.recordStepEvent({
        moduleId: currentQuestion.pillar,
        problemId: currentQuestion.id,
        stepKey: 'direct_answer',
        expectedValue: currentQuestion.correctAnswer.toString(),
        enteredValue: formattedAnswer,
        isCorrect: true,
        telemetry,
        factorA: currentQuestion.num1,
        factorB: currentQuestion.num2,
        exampleContext: `Pretest ข้อ ${currentIndex + 1} (${currentQuestion.questionTextTh})`
      });

      const answerRecord: PretestStudentAnswer = {
        questionId: currentQuestion.id,
        pillar: currentQuestion.pillar,
        studentAnswer: formattedAnswer,
        isCorrect: true,
        hesitationMs,
        timestamp: Date.now()
      };
      advancePretest(answerRecord);
    } else {
      soundEffects.playError();
      setIsShaking(true);
      setTimeout(() => setIsShaking(false), 500);
      setHasErrorInCurrentQuestion(true);

      const nextAttempts = attemptCount + 1;
      setAttemptCount(nextAttempts);

      // Cognitive Diagnostic bug deduction on erroneous direct input
      const diagnosis = PerfectDiagnosticEngine.diagnose({
        moduleId: currentQuestion.pillar,
        expectedValue: currentQuestion.correctAnswer.toString(),
        actualInput: formattedAnswer,
        stepContext: {
          problem: currentQuestion,
          num1: currentQuestion.num1,
          num2: currentQuestion.num2,
          operator: currentQuestion.operator,
          isDirectAnswer: true
        },
        telemetry
      });

      cognitiveTelemetry.recordStepEvent({
        moduleId: currentQuestion.pillar,
        problemId: currentQuestion.id,
        stepKey: 'direct_answer',
        expectedValue: currentQuestion.correctAnswer.toString(),
        enteredValue: formattedAnswer,
        isCorrect: false,
        telemetry,
        diagnosis,
        factorA: currentQuestion.num1,
        factorB: currentQuestion.num2,
        exampleContext: `Pretest ข้อ ${currentIndex + 1} (${currentQuestion.questionTextTh})`
      });

      // ADAPTIVE SCAFFOLDING TRIGGER:
      // If 2nd error, transition immediately into the guided vertical board
      if (nextAttempts >= 2) {
        setAttemptHint(
          lang === 'th'
            ? '💡 ลองมาทำบนกระดานช่วยคิดทีละขั้นไปด้วยกันนะจ๊ะ'
            : '💡 Let’s solve this step-by-step together on the guided board.'
        );
        setTimeout(() => {
          setQuestionMode('scaffolded');
        }, 600);
      } else {
        setAttemptHint(
          lang === 'th'
            ? '💡 คำตอบยังไม่ตรงนะจ๊ะ ลองคิดอีกที หรือเปิดกระดาษทดช่วยคิดได้นะ'
            : '💡 Not quite yet. Try checking your work or use the scratchpad.'
        );
      }
    }
  };

  // Keypad dispatcher for Direct Calculation Mode
  const handleDirectKeyPress = (key: string) => {
    soundEffects.playClick();
    keystrokeRecorder.recordKey(key);

    if (key === 'NEXT_FIELD') {
      if (currentQuestion.answerType === 'fraction') {
        const isMixed = currentQuestion.structuredAnswer?.whole !== undefined;
        if (activeFractionField === 'whole') setActiveFractionField('num');
        else if (activeFractionField === 'num') setActiveFractionField('den');
        else setActiveFractionField(isMixed ? 'whole' : 'num');
      } else if (currentQuestion.answerType === 'decimal' && !isPlaceValueQuestion) {
        setActiveDecimalField((prev) => (prev === 'whole' ? 'decimal' : 'whole'));
      }
      return;
    }

    if (key === 'ENTER') {
      submitDirectAnswer();
      return;
    }

    if (currentQuestion.answerType === 'fraction') {
      const isMixed = currentQuestion.structuredAnswer?.whole !== undefined;
      if (key === 'CLEAR') {
        setFractionValue((prev) => ({ ...prev, [activeFractionField]: '' }));
      } else if (key === 'DEL' || key === 'Backspace') {
        setFractionValue((prev) => ({
          ...prev,
          [activeFractionField]: (prev[activeFractionField] || '').slice(0, -1)
        }));
      } else if (/^\d$/.test(key)) {
        setFractionValue((prev) => {
          const currentVal = prev[activeFractionField] || '';
          if (currentVal.length >= 3) return prev;
          const nextVal = currentVal + key;

          // Auto-advance logic for pleasant UX:
          // If in 'whole' and typed 1 digit, if num is empty, switch to 'num'
          if (activeFractionField === 'whole' && isMixed && nextVal.length >= 1 && !prev.num) {
            setTimeout(() => setActiveFractionField('num'), 150);
          }
          // If in 'num' and typed 1 digit, if den is empty, switch to 'den'
          if (activeFractionField === 'num' && nextVal.length >= 1 && !prev.den) {
            setTimeout(() => setActiveFractionField('den'), 150);
          }

          return { ...prev, [activeFractionField]: nextVal };
        });
      }
      return;
    }

    if (currentQuestion.answerType === 'decimal' && !isPlaceValueQuestion) {
      if (key === 'CLEAR') {
        setDecimalValue({ whole: '', decimal: '' });
        setActiveDecimalField('whole');
      } else if (key === 'DEL' || key === 'Backspace') {
        const cur = decimalValue[activeDecimalField] || '';
        if (cur.length > 0) {
          setDecimalValue((prev) => ({ ...prev, [activeDecimalField]: cur.slice(0, -1) }));
        } else if (activeDecimalField === 'decimal') {
          setActiveDecimalField('whole');
        }
      } else if (key === '.') {
        setActiveDecimalField('decimal');
      } else if (/^\d$/.test(key)) {
        setDecimalValue((prev) => {
          const cur = prev[activeDecimalField] || '';
          if (cur.length >= 5) return prev;
          const nextVal = cur + key;
          const expWholeLen = currentQuestion.correctAnswer.toString().includes('.')
            ? currentQuestion.correctAnswer.toString().split('.')[0].length
            : 2;
          if (activeDecimalField === 'whole' && nextVal.length >= expWholeLen) {
            setTimeout(() => setActiveDecimalField('decimal'), 150);
          }
          return { ...prev, [activeDecimalField]: nextVal };
        });
      }
      return;
    }

    if (currentQuestion.answerType === 'division_remainder') {
      if (key === 'CLEAR') {
        setDivisionValue((prev) => ({ ...prev, [activeDivisionField]: '' }));
      } else if (key === 'DEL' || key === 'Backspace') {
        setDivisionValue((prev) => ({
          ...prev,
          [activeDivisionField]: (prev[activeDivisionField] || '').slice(0, -1)
        }));
      } else if (/^\d$/.test(key)) {
        setDivisionValue((prev) => {
          const currentVal = prev[activeDivisionField] || '';
          if (currentVal.length >= 4) return prev;
          const nextVal = currentVal + key;

          // Auto-advance quotient to remainder if remainder is empty
          if (activeDivisionField === 'quotient' && nextVal.length >= 2 && !prev.remainder) {
            setTimeout(() => setActiveDivisionField('remainder'), 150);
          }

          return { ...prev, [activeDivisionField]: nextVal };
        });
      }
      return;
    }

    if (isPlaceValueQuestion) {
      if (key === 'CLEAR') {
        setPlaceValueDigits({});
        setActivePlaceIndex(placeValueConfig.decimalPlaces > 0 ? -placeValueConfig.decimalPlaces : 0);
      } else if (key === 'DEL' || key === 'Backspace') {
        const curVal = placeValueDigits[activePlaceIndex.toString()];
        if (curVal) {
          setPlaceValueDigits((prev) => {
            const next = { ...prev };
            delete next[activePlaceIndex.toString()];
            return next;
          });
        } else {
          const minIndex = placeValueConfig.decimalPlaces > 0 ? -placeValueConfig.decimalPlaces : 0;
          if (activePlaceIndex > minIndex) {
            const nextIdx = activePlaceIndex - 1;
            setActivePlaceIndex(nextIdx);
            setPlaceValueDigits((prev) => {
              const next = { ...prev };
              delete next[nextIdx.toString()];
              return next;
            });
          }
        }
      } else if (/^\d$/.test(key)) {
        setPlaceValueDigits((prev) => ({
          ...prev,
          [activePlaceIndex.toString()]: key
        }));

        // AUTO-ADVANCE RIGHT-TO-LEFT (หลักหน่วย ➔ หลักสิบ ➔ หลักร้อย)
        if (activePlaceIndex < 0) {
          setActivePlaceIndex(activePlaceIndex + 1);
        } else if (activePlaceIndex < placeValueConfig.totalWholePlaces - 1) {
          setActivePlaceIndex(activePlaceIndex + 1);
        }
      }
      return;
    }

    // Default Numeric (Integer or Decimal)
    if (key === 'CLEAR') {
      setInputValue('');
    } else if (key === 'DEL' || key === 'Backspace') {
      setInputValue((prev) => prev.slice(0, -1));
    } else if (key === '.') {
      if (currentQuestion.answerType === 'decimal' && !inputValue.includes('.')) {
        setInputValue((prev) => (prev === '' ? '0.' : prev + '.'));
      }
    } else if (/^\d$/.test(key)) {
      if (inputValue.length < 8) {
        setInputValue((prev) => prev + key);
      }
    }
  };

  // Keypad dispatcher for Adaptive Scaffolded Board
  const handleVerticalBoardKeyPress = (key: string) => {
    const mod = moduleRegistry.get(currentQuestion.pillar);
    if (!mod || !boardProblem || !boardState || boardProblem.moduleId !== currentQuestion.pillar) return;

    keystrokeRecorder.recordKey(key);

    const result = mod.validateStep(boardProblem, boardState, {
      key,
      cellId: activeCellId || undefined
    });

    if (result.isValid) {
      soundEffects.playStepCorrect();
      setBoardState(result.nextState);
      setMistakeCountInCurrentStep(0);

      const currentStep = boardState.steps?.[boardState.activeStepIndex];
      const telemetry = keystrokeRecorder.endStep();
      cognitiveTelemetry.recordStepEvent({
        moduleId: currentQuestion.pillar,
        problemId: currentQuestion.id,
        stepKey: `step_${boardState.activeStepIndex}`,
        expectedValue: currentStep?.expectedValue || '',
        enteredValue: key,
        isCorrect: true,
        telemetry,
        factorA: currentQuestion.num1,
        factorB: currentQuestion.num2,
        exampleContext: `Pretest ข้อ ${currentIndex + 1} (${currentQuestion.questionTextTh})`
      });

      if (result.isComplete) {
        soundEffects.playCorrect();
        const hesitationMs = Math.round(performance.now() - questionStartTimeRef.current);
        const answerRecord: PretestStudentAnswer = {
          questionId: currentQuestion.id,
          pillar: currentQuestion.pillar,
          studentAnswer: `GUIDED (${boardProblem.finalAnswer})`,
          isCorrect: !hasErrorInCurrentQuestion,
          hesitationMs,
          timestamp: Date.now()
        };
        setTimeout(() => {
          advancePretest(answerRecord);
        }, 500);
      } else {
        keystrokeRecorder.startStep(`pretest_${currentQuestion.id}_step_${result.nextState.activeStepIndex}`);
      }
    } else {
      soundEffects.playError();
      setIsShaking(true);
      setTimeout(() => setIsShaking(false), 400);
      setHasErrorInCurrentQuestion(true);
      setMistakeCountInCurrentStep((prev) => prev + 1);

      const currentStep = boardState.steps?.[boardState.activeStepIndex];
      const telemetry = keystrokeRecorder.endStep();
      const diagnosis = PerfectDiagnosticEngine.diagnose({
        moduleId: currentQuestion.pillar,
        expectedValue: currentStep?.expectedValue || '',
        actualInput: key,
        stepContext: currentStep,
        telemetry
      });

      cognitiveTelemetry.recordStepEvent({
        moduleId: currentQuestion.pillar,
        problemId: currentQuestion.id,
        stepKey: `step_${boardState.activeStepIndex}`,
        expectedValue: currentStep?.expectedValue || '',
        enteredValue: key,
        isCorrect: false,
        telemetry,
        diagnosis,
        factorA: currentQuestion.num1,
        factorB: currentQuestion.num2,
        exampleContext: `Pretest ข้อ ${currentIndex + 1} (${currentQuestion.questionTextTh})`
      });
    }
  };

  const handleKeyPress = (key: string) => {
    if (questionMode === 'scaffolded') {
      handleVerticalBoardKeyPress(key);
    } else {
      handleDirectKeyPress(key);
    }
  };

  const mod = moduleRegistry.get(currentQuestion.pillar);

  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-b from-sky-50/50 via-white to-indigo-50/30">
      {/* Top Header Bar */}
      <header className="flex items-center justify-between p-3.5 sm:p-4 bg-white/90 backdrop-blur-md border-b border-slate-100 sticky top-0 z-20">
        <button
          onClick={onBack}
          className="px-3.5 py-1.5 text-xs sm:text-sm font-semibold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
        >
          ✕ {lang === 'th' ? 'ออก' : 'Exit'}
        </button>

        <div className="flex items-center gap-2">
          {/* Admin Mode Toggle Button */}
          <button
            onClick={() => {
              if (isAdminMode) {
                if (boardProblem) openInspector(boardProblem);
              } else {
                setIsAdminUnlockModalOpen(true);
              }
            }}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all border ${
              isAdminMode
                ? 'bg-amber-400 text-slate-950 border-amber-500 shadow-sm'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-600 border-slate-200'
            }`}
            title={isAdminMode ? 'คลิกดูที่มาและอัลกอริทึมของโจทย์ (ADMIN INSPECTOR)' : 'คลิกเพื่อใส่รหัส Admin (ADMIN2026)'}
          >
            <Cpu className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{isAdminMode ? 'ADMIN ON' : 'ADMIN'}</span>
          </button>

          {/* Digital Scratchpad Toggle Button */}
          <button
            onClick={() => {
              soundEffects.playClick();
              setIsScratchpadOpen(true);
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-amber-900 bg-amber-100/90 hover:bg-amber-200 border border-amber-300/80 rounded-xl transition-all shadow-sm active:scale-95"
            title="เปิดกระดาษทดดิจิทัล (ขีดเขียนด้วยนิ้วหรือปากกา Stylus ได้)"
          >
            <span>📝</span>
            <span className="hidden sm:inline">{lang === 'th' ? 'กระดาษทด' : 'Scratchpad'}</span>
          </button>

          <span className="text-xs font-bold text-sky-700 bg-sky-100 px-3 py-1.5 rounded-xl">
            {lang === 'th' ? 'จัดระดับความรู้' : 'Placement Test'} ({currentIndex + 1}/
            {PRETEST_QUESTION_BATTERY.length})
          </span>

          <LanguageToggle />
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col items-center justify-between max-w-lg w-full mx-auto p-3 sm:p-4">
        {/* Progress Bar & Dots Indicator */}
        <div className="w-full mb-2 flex items-center justify-center gap-1.5">
          {PRETEST_QUESTION_BATTERY.map((q, idx) => (
            <div
              key={q.id}
              className={`h-2 rounded-full transition-all duration-300 ${
                idx === currentIndex
                  ? 'w-7 bg-sky-500'
                  : idx < currentIndex
                  ? 'w-2 bg-emerald-400'
                  : 'w-2 bg-slate-200'
              }`}
            />
          ))}
        </div>

        {/* Admin Badge Overlay (Appears when ADMIN2026 is unlocked) */}
        <AdminBadgeOverlay problem={boardProblem} />

        {/* Question Area Card */}
        <div className="w-full bg-white rounded-3xl p-4 sm:p-6 shadow-xl border border-slate-100 flex flex-col items-center my-auto transition-all">
          {/* Benchmark Badge & Mode Indicator */}
          <div className="flex items-center justify-between w-full mb-3">
            <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100">
              {lang === 'th' ? currentQuestion.curriculumBenchmarkTh : currentQuestion.curriculumBenchmarkEn}
            </span>

            {/* Mode Pill: Direct Calculation vs Adaptive Guided Board */}
            <span
              className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full transition-colors ${
                questionMode === 'scaffolded'
                  ? 'bg-amber-100 text-amber-800'
                  : 'bg-emerald-100 text-emerald-800'
              }`}
            >
              {questionMode === 'scaffolded'
                ? lang === 'th'
                  ? '🧩 กระดานช่วยคิด'
                  : 'Guided Board'
                : lang === 'th'
                ? '🎯 คำนวณอิสระ'
                : 'Direct Calculation'}
            </span>
          </div>

          {/* DUAL RENDERER: Adaptive Scaffolded Board vs Independent Direct Calculation */}
          {questionMode === 'scaffolded' ? (
            /* Mode 1: Step-by-Step Guided Board (Triggered upon errors or student request) */
            <div className="w-full flex flex-col items-center">
              {/* Back to direct input button header banner */}
              <div className="w-full mb-3 flex items-center justify-between px-3.5 py-2 bg-amber-50/80 border border-amber-200/90 rounded-2xl text-xs font-semibold text-amber-900">
                <div className="flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>
                    {lang === 'th'
                      ? 'ทำตามขั้นตอนบนกระดานเพื่อหาคำตอบ'
                      : 'Follow the steps on the board'}
                  </span>
                </div>
                <button
                  onClick={() => {
                    soundEffects.playClick();
                    setQuestionMode('direct');
                  }}
                  className="flex items-center gap-1 text-[11px] font-bold text-amber-800 hover:text-amber-950 bg-amber-200/60 hover:bg-amber-200 px-2 py-1 rounded-lg transition-colors"
                >
                  <Undo2 className="w-3 h-3" />
                  <span>{lang === 'th' ? 'กลับไปตอบตรง' : 'Direct input'}</span>
                </button>
              </div>

              {mod && boardProblem && boardState && boardProblem.moduleId === currentQuestion.pillar ? (
                <div className="w-full flex flex-col items-center justify-center py-1">
                  {mod.renderBoard({
                    problem: boardProblem,
                    currentState: boardState,
                    activeCellId,
                    isShaking,
                    onCellClick: (cellId: string) => setActiveCellId(cellId)
                  })}

                  {mistakeCountInCurrentStep >= 2 && (
                    <div className="mt-3 text-xs text-amber-800 bg-amber-50 px-3 py-1.5 rounded-xl border border-amber-200 text-center animate-fade-in">
                      {lang === 'th'
                        ? '💡 ยังไม่เคยเรียนบทเรียนนี้ใช่ไหม? กด "ข้ามข้อนี้" เพื่อไปข้อต่อไปได้เลยนะ'
                        : "💡 Haven't learned this topic yet? You can skip to the next question."}
                    </div>
                  )}
                </div>
              ) : (
                <div className="p-8 text-center text-slate-400 font-sans">กำลังเตรียมกระดาน...</div>
              )}
            </div>
          ) : (
            /* Mode 2: Direct Independent Calculation Mode (Fast, Clean, Frictionless) */
            <div className="w-full flex flex-col items-center py-2">
              {/* Dynamic Math Problem Header Display */}
              {currentQuestion.answerType === 'fraction' ? (
                /* Fraction Problem Display */
                currentQuestion.moduleCustomData?.mode === 'improper_to_mixed' ? (
                  <div className="flex items-center gap-3 my-4">
                    <span className="text-sm font-bold text-slate-500">
                      {lang === 'th' ? 'แปลงเศษเกินเป็นจำนวนคละ:' : 'Convert improper fraction:'}
                    </span>
                    <div className="flex flex-col items-center font-mono">
                      <span className="text-3xl font-black text-slate-800">{currentQuestion.num1}</span>
                      <div className="w-12 h-1 bg-slate-800 rounded-full my-0.5" />
                      <span className="text-3xl font-black text-slate-800">{currentQuestion.num2}</span>
                    </div>
                    <span className="text-3xl font-black text-slate-400">=</span>
                    <span className="text-2xl font-bold text-amber-600">?</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-4 my-4 font-mono">
                    <div className="flex flex-col items-center">
                      <span className="text-3xl font-black text-slate-800">{currentQuestion.num1}</span>
                      <div className="w-12 h-1 bg-slate-800 rounded-full my-0.5" />
                      <span className="text-3xl font-black text-slate-800">4</span>
                    </div>
                    <span className="text-5xl sm:text-6xl font-black text-amber-600 font-sans leading-none px-2 drop-shadow-2xs select-none">{currentQuestion.operator}</span>
                    <div className="flex flex-col items-center">
                      <span className="text-3xl font-black text-slate-800">{currentQuestion.num2}</span>
                      <div className="w-12 h-1 bg-slate-800 rounded-full my-0.5" />
                      <span className="text-3xl font-black text-slate-800">4</span>
                    </div>
                    <span className="text-3xl font-black text-slate-400 font-sans">=</span>
                    <span className="text-2xl font-bold text-amber-600 font-sans">?</span>
                  </div>
                )
              ) : isPlaceValueQuestion ? (
                <div className="my-2">
                  <StructuredPlaceValueInput
                    digits={placeValueDigits}
                    activePlaceIndex={activePlaceIndex}
                    totalWholePlaces={placeValueConfig.totalWholePlaces}
                    decimalPlaces={placeValueConfig.decimalPlaces}
                    onSelectPlace={setActivePlaceIndex}
                    isShaking={isShaking}
                    operandTop={placeValueConfig.top}
                    operandBottom={placeValueConfig.bottom}
                    operator={placeValueConfig.operator}
                    lang={lang}
                  />
                </div>
              ) : isMultiDigitMultiplier ? (
                /* Vertical Multi-Digit Multiplication with Single Answer Box */
                <div className="flex flex-col items-center my-3 select-none animate-fade-in">
                  <div className="flex flex-col items-end font-mono min-w-[200px] sm:min-w-[220px]">
                    {/* Multiplicand (Top) */}
                    <div className="text-4xl sm:text-5xl font-black text-slate-800 tracking-wider pr-3">
                      {currentQuestion.num1}
                    </div>

                    {/* Multiplier with × operator (Bottom) */}
                    <div className="flex items-center justify-end gap-3 sm:gap-4 text-4xl sm:text-5xl font-black text-slate-800 tracking-wider">
                      <span className="text-5xl sm:text-6xl font-black text-amber-600 font-sans leading-none drop-shadow-2xs select-none pr-1">×</span>
                      <span className="pr-3">{currentQuestion.num2}</span>
                    </div>

                    {/* Divider Line */}
                    <div className="w-full h-1 bg-slate-800 rounded-full my-2.5" />

                    {/* Single Answer Input Box directly under the divider */}
                    <div
                      className={`w-full h-16 rounded-2xl border-3 flex items-center justify-end px-4 text-3xl sm:text-4xl font-black tracking-wider transition-all shadow-inner my-1 font-mono ${
                        isShaking
                          ? 'animate-shake border-rose-500 bg-rose-50 text-rose-700'
                          : 'border-blue-500 bg-blue-50 text-blue-900 ring-4 ring-blue-100'
                      }`}
                    >
                      {inputValue ? (
                        <span>{inputValue}</span>
                      ) : (
                        <span className="text-slate-300 font-normal text-2xl">?</span>
                      )}
                    </div>

                    {/* Double accounting underline under the answer box */}
                    <div className="w-full flex flex-col gap-0.5 mt-1.5">
                      <div className="w-full h-0.5 bg-slate-300 rounded-full" />
                      <div className="w-full h-0.5 bg-slate-300 rounded-full" />
                    </div>
                  </div>
                </div>
              ) : currentQuestion.pillar === 'division' ? (
                /* Vertical Long Division Layout */
                <div className="flex flex-col items-center my-3 select-none animate-fade-in font-mono">
                  {/* For exact division, display quotient answer box sitting on top of the long division roof */}
                  {currentQuestion.answerType !== 'division_remainder' && (
                    <div className="flex items-center justify-center pl-10 sm:pl-12 mb-1.5">
                      <div
                        className={`w-44 sm:w-48 h-15 rounded-2xl border-3 flex items-center justify-center text-3xl sm:text-4xl font-black transition-all shadow-inner font-mono ${
                          isShaking
                            ? 'animate-shake border-rose-500 bg-rose-50 text-rose-700'
                            : 'border-blue-500 bg-blue-50 text-blue-900 ring-4 ring-blue-100'
                        }`}
                      >
                        {inputValue ? (
                          <span>{inputValue}</span>
                        ) : (
                          <span className="text-slate-300 font-normal text-2xl">?</span>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Divisor and Long Division House */}
                  <div className="flex items-center justify-center">
                    {/* Divisor */}
                    <span className="text-3xl sm:text-4xl font-black text-slate-800 pr-2.5 select-none">
                      {currentQuestion.num2}
                    </span>

                    {/* Long Division House & Dividend */}
                    <div className="relative flex items-center pt-2 pl-3.5 pr-3">
                      <svg
                        className="absolute top-0 left-0 w-full h-full pointer-events-none text-slate-800"
                        style={{ overflow: 'visible' }}
                      >
                        {/* Right-curving bracket ')' */}
                        <path
                          d="M 3 4 C 8 14, 8 28, 3 38"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="3.5"
                          strokeLinecap="round"
                        />
                        {/* Top horizontal roof line */}
                        <line
                          x1="3"
                          y1="4"
                          x2="100%"
                          y2="4"
                          stroke="currentColor"
                          strokeWidth="3.5"
                          strokeLinecap="round"
                        />
                      </svg>
                      <span className="text-4xl sm:text-5xl font-black text-slate-900 tracking-wider py-1 pl-1">
                        {currentQuestion.num1}
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                /* Standard Math Problem Display */
                currentQuestion.num1 !== undefined &&
                currentQuestion.operator &&
                currentQuestion.num2 !== undefined ? (
                  <div className="flex items-center justify-center gap-3 sm:gap-4 my-2 font-mono text-center select-none">
                    <span className="text-4xl sm:text-5xl font-black text-slate-800 tracking-tight">{currentQuestion.num1}</span>
                    <span className="text-5xl sm:text-6xl font-black text-amber-600 font-sans leading-none px-1.5 drop-shadow-2xs">
                      {currentQuestion.operator}
                    </span>
                    <span className="text-4xl sm:text-5xl font-black text-slate-800 tracking-tight">{currentQuestion.num2}</span>
                    <span className="text-4xl sm:text-5xl font-black text-slate-400 font-sans">=</span>
                    <span className="text-3xl sm:text-4xl font-bold text-amber-600 font-sans">?</span>
                  </div>
                ) : (
                  <h2 className="text-4xl sm:text-5xl font-black text-slate-800 tracking-tight my-4 font-mono text-center">
                    {lang === 'th' ? currentQuestion.questionTextTh : currentQuestion.questionTextEn}
                  </h2>
                )
              )}

              {/* STRUCTURED DIRECT INPUT BOXES ACCORDING TO PILLAR */}
              {currentQuestion.answerType === 'fraction' ? (
                <StructuredFractionInput
                  value={fractionValue}
                  activeField={activeFractionField}
                  onFieldSelect={setActiveFractionField}
                  isMixed={currentQuestion.structuredAnswer?.whole !== undefined}
                  isShaking={isShaking}
                  lang={lang}
                />
              ) : currentQuestion.answerType === 'decimal' && !isPlaceValueQuestion ? (
                <StructuredDecimalInput
                  value={decimalValue}
                  activeField={activeDecimalField}
                  onFieldSelect={setActiveDecimalField}
                  isShaking={isShaking}
                  lang={lang}
                />
              ) : currentQuestion.answerType === 'division_remainder' ? (
                <StructuredDivisionInput
                  value={divisionValue}
                  activeField={activeDivisionField}
                  onFieldSelect={setActiveDivisionField}
                  isShaking={isShaking}
                  lang={lang}
                />
              ) : !isPlaceValueQuestion && !isMultiDigitMultiplier && currentQuestion.pillar !== 'division' ? (
                /* Single Numeric/Decimal Input Box */
                <div
                  className={`w-48 h-16 rounded-2xl border-3 flex items-center justify-center text-3xl font-extrabold transition-all shadow-inner my-2 font-mono ${
                    isShaking
                      ? 'animate-shake border-rose-500 bg-rose-50 text-rose-700'
                      : 'border-sky-500 bg-sky-50 text-sky-900 ring-4 ring-sky-100'
                  }`}
                >
                  {inputValue ? (
                    <span>{inputValue}</span>
                  ) : (
                    <span className="text-slate-300 font-normal text-2xl">?</span>
                  )}
                </div>
              ) : null}

              {/* Gentle Encouragement Hint Banner when incorrect */}
              {attemptHint && (
                <div className="mt-2 text-xs font-semibold text-rose-700 bg-rose-50 px-3.5 py-1.5 rounded-xl border border-rose-200 text-center animate-fade-in">
                  {attemptHint}
                </div>
              )}

              {/* Submit Answer Button */}
              <button
                onClick={submitDirectAnswer}
                disabled={!isDirectInputValid()}
                className={`mt-4 w-full py-3 rounded-2xl font-bold text-base transition-all shadow-md active:scale-95 ${
                  isDirectInputValid()
                    ? 'bg-gradient-to-r from-sky-500 to-indigo-600 text-white shadow-sky-200 hover:brightness-105'
                    : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                }`}
              >
                {lang === 'th' ? 'ตอบข้อนี้ ➔' : 'Submit Answer ➔'}
              </button>

              {/* Option to Open Step-by-Step Guided Board on demand */}
              <button
                type="button"
                onClick={() => {
                  soundEffects.playClick();
                  setQuestionMode('scaffolded');
                }}
                className="mt-3 flex items-center justify-center gap-1.5 text-xs font-bold text-amber-800 hover:text-amber-950 bg-amber-50 hover:bg-amber-100/80 px-3.5 py-2 rounded-xl border border-amber-200 transition-all active:scale-95"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                <span>
                  {lang === 'th'
                    ? '💡 ขอคำแนะนำ / เปิดกระดานช่วยคิดทีละขั้น'
                    : '💡 Show step-by-step guided board'}
                </span>
              </button>
            </div>
          )}

          {/* Skip Button for Placement Comfort */}
          <div className="w-full mt-3 flex justify-end">
            <button
              onClick={handleSkipQuestion}
              className="flex items-center gap-1 text-xs font-semibold text-slate-400 hover:text-slate-600 hover:bg-slate-100 px-3 py-1.5 rounded-xl transition-colors"
            >
              <SkipForward className="w-3.5 h-3.5" />
              <span>{lang === 'th' ? 'ยังไม่ได้เรียน / ข้ามข้อนี้' : 'Skip this question'}</span>
            </button>
          </div>
        </div>

        {/* Universal Tactile Keypad */}
        <div className="w-full mt-2">
          <UniversalKeypad
            onKeyPress={handleKeyPress}
            onBackspace={() => handleKeyPress('Backspace')}
            extraKeys={
              currentQuestion.answerType === 'decimal' || currentQuestion.pillar === 'decimals'
                ? [{ key: '.', label: '.', color: 'text-violet-700 bg-violet-50 border-violet-200 hover:bg-violet-100' }]
                : currentQuestion.answerType === 'fraction'
                ? [{ key: 'NEXT_FIELD', label: lang === 'th' ? 'ถัดไป ➔' : 'Next ➔', color: 'text-amber-700 bg-amber-50 border-amber-200 hover:bg-amber-100' }]
                : []
            }
            accessoryKeys={
              currentQuestion.answerType === 'decimal' || currentQuestion.pillar === 'decimals'
                ? [{ key: 'NEXT_FIELD', label: lang === 'th' ? 'ถัดไป ➔' : 'Next ➔', color: 'text-violet-700 bg-violet-50 border-violet-200 hover:bg-violet-100' }]
                : []
            }
          />
        </div>
      </main>

      {/* Persistent Digital Scratchpad Canvas */}
      <DigitalScratchpad
        isOpen={isScratchpadOpen}
        onClose={() => setIsScratchpadOpen(false)}
        problemText={scratchpadProblemText}
        problemSubtext={scratchpadProblemSubtext}
      />

      {/* Admin Inspector Modal */}
      <AdminInspectorModal />

      {/* Admin Quick Unlock Modal */}
      <AdminQuickUnlockModal
        isOpen={isAdminUnlockModalOpen}
        onClose={() => setIsAdminUnlockModalOpen(false)}
        onSuccess={() => {
          if (boardProblem) openInspector(boardProblem);
        }}
      />
    </div>
  );
};
