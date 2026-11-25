import React, { useState, useEffect, useMemo } from 'react';
import { moduleRegistry } from '../core/registry/ModuleRegistry';
import { IMathProblem, DifficultyLevel } from '../core/contracts/IMathModule';
import { UniversalKeypad } from '../core/keypad/UniversalKeypad';
import { soundEffects } from '../core/audio/SoundEffects';
import { speechFeedback } from '../core/audio/SpeechFeedback';
import { mathDb } from '../core/db/isolatedDb';
import { MultiplicationTableModal } from '../core/helpers/MultiplicationTableModal';
import { keystrokeRecorder } from '../core/telemetry/KeystrokeRecorder';
import { cognitiveTelemetry } from '../core/telemetry/CognitiveTelemetryService';
import { PerfectDiagnosticEngine, DiagnosisResult } from '../core/diagnostics/PerfectDiagnosticEngine';
import { SmartDiagnosticHelpModal } from '../components/hints/SmartDiagnosticHelpModal';
import { useI18n } from '../core/i18n/useI18n';
import { LanguageToggle } from '../components/common/LanguageToggle';
import { InterleavedWorksheetEngine } from '../core/progression/InterleavedWorksheetEngine';
import { AdminBadgeOverlay } from '../components/admin/AdminBadgeOverlay';
import { AdminInspectorModal } from '../components/admin/AdminInspectorModal';
import { DigitalScratchpad } from '../components/common/DigitalScratchpad';
import { StructuredFractionInput, FractionValue } from '../components/pretest/StructuredFractionInput';
import { StructuredDecimalInput, DecimalValue } from '../components/common/StructuredDecimalInput';
import { StructuredDivisionInput, DivisionRemainderValue } from '../components/pretest/StructuredDivisionInput';
import { StructuredPlaceValueInput, PlaceValueDigits } from '../components/pretest/StructuredPlaceValueInput';
import { evaluateProblemDirectAnswer, formatStudentDirectInput } from '../core/helpers/directAnswerEvaluator';
import { WeeklyCurriculumEngine } from '../core/progression/WeeklyCurriculumEngine';
import {
  getLocalizedModuleName,
  getLocalizedProblemTitle,
  getLocalizedProblemInstruction
} from '../core/i18n/localizedHelpers';
import {
  ArrowLeft,
  Star,
  CheckCircle2,
  Award,
  Sparkles,
  RotateCcw,
  BookOpen,
  ArrowRight,
  Lightbulb,
  Undo2
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface WorksheetSessionViewProps {
  moduleId: string;
  level: DifficultyLevel;
  onBack: () => void;
  weeklyPackId?: string;
  weeklySheetId?: string;
}

export const WorksheetSessionView: React.FC<WorksheetSessionViewProps> = ({
  moduleId,
  level,
  onBack,
  weeklyPackId,
  weeklySheetId
}) => {
  const { lang, t } = useI18n();
  const mod = moduleRegistry.get(moduleId);

  const TOTAL_QUESTIONS = 5;

  const [currentIndex, setCurrentIndex] = useState(0);
  const [questions, setQuestions] = useState<IMathProblem[]>([]);
  const [states, setStates] = useState<any[]>([]);
  const [activeCellId, setActiveCellId] = useState<string | null>(null);
  const [isShaking, setIsShaking] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  // Dual Mode: Starts in 'direct' independent mode; unfolds 'scaffolded' on 2 wrong attempts or request
  const [questionMode, setQuestionMode] = useState<'direct' | 'scaffolded'>('direct');

  // Direct Calculation State
  const [inputValue, setInputValue] = useState('');
  const [fractionValue, setFractionValue] = useState<FractionValue>({ whole: '', num: '', den: '' });
  const [activeFractionField, setActiveFractionField] = useState<'whole' | 'num' | 'den'>('num');
  const [divisionValue, setDivisionValue] = useState<DivisionRemainderValue>({ quotient: '', remainder: '' });
  const [activeDivisionField, setActiveDivisionField] = useState<'quotient' | 'remainder'>('quotient');
  const [decimalValue, setDecimalValue] = useState<DecimalValue>({ whole: '', decimal: '' });
  const [activeDecimalField, setActiveDecimalField] = useState<'whole' | 'decimal'>('whole');
  const [attemptCount, setAttemptCount] = useState(0);
  const [attemptHint, setAttemptHint] = useState<string | null>(null);
  const [isScratchpadOpen, setIsScratchpadOpen] = useState(false);

  // Cognitive Diagnosis & Help Modal
  const [currentDiagnosis, setCurrentDiagnosis] = useState<DiagnosisResult | null>(null);
  const [isHelpModalOpen, setIsHelpModalOpen] = useState(false);

  // Stats tracking for this session (invisible to the child)
  const [questionResults, setQuestionResults] = useState<{ isFirstTry: boolean; duration: number }[]>([]);
  const [questionStartTime, setQuestionStartTime] = useState<number>(performance.now());
  const [worksheetStartTime] = useState<number>(performance.now());
  const [hasMadeErrorInCurrent, setHasMadeErrorInCurrent] = useState(false);
  const [isWorksheetCompleted, setIsWorksheetCompleted] = useState(false);

  // Helper modals
  const [isMultTableOpen, setIsMultTableOpen] = useState(false);

  // Initialize 5 questions with Adaptive Interleaved Remediation Engine (2:3 Formula)
  useEffect(() => {
    let isCancelled = false;
    async function loadInterleavedWorksheet() {
      if (!mod) return;

      const { questions: qList } = await InterleavedWorksheetEngine.composeInterleavedWorksheet(
        moduleId,
        level,
        mod
      );

      if (isCancelled) return;

      const sList = qList.map((q) => q.initialState);
      setQuestions(qList);
      setStates(sList);
      setCurrentIndex(0);
      setQuestionResults([]);
      setQuestionStartTime(performance.now());
      setHasMadeErrorInCurrent(false);
      setIsWorksheetCompleted(false);
      setCurrentDiagnosis(null);
      setQuestionMode('direct');
      setInputValue('');
      setFractionValue({ whole: '', num: '', den: '' });
      setDecimalValue({ whole: '', decimal: '' });
      setActiveDecimalField('whole');
      setDivisionValue({ quotient: '', remainder: '' });
      setAttemptCount(0);
      setAttemptHint(null);
      keystrokeRecorder.startStep('ws_q0_direct');
    }

    loadInterleavedWorksheet();
    return () => {
      isCancelled = true;
    };
  }, [moduleId, level, mod]);

  // Place-Value Digits Input State (for Subtraction, Addition, Multiplication, Decimals)
  const [placeValueDigits, setPlaceValueDigits] = useState<PlaceValueDigits>({});
  const [activePlaceIndex, setActivePlaceIndex] = useState<number>(0);

  const currentProblem = questions[currentIndex] as IMathProblem | undefined;
  const currentState = states[currentIndex];

  const isDivisionRemainderProblem = Boolean(
    currentProblem &&
    currentProblem.moduleId === 'division' &&
    currentProblem.data?.dividend !== undefined &&
    currentProblem.data?.divisor !== undefined &&
    currentProblem.data.dividend % currentProblem.data.divisor > 0
  );

  // Strict format detection: ONLY when finalAnswer is genuinely a fraction (contains '/')
  // If finalAnswer is an integer (e.g. 6 glasses, 100 Baht, or integer quotient), render single numeric input box!
  const isCurrentProblemFraction = Boolean(
    currentProblem &&
    typeof currentProblem.finalAnswer === 'string' &&
    currentProblem.finalAnswer.includes('/')
  );

  const isCurrentProblemDecimal = Boolean(
    currentProblem &&
    !isCurrentProblemFraction &&
    ((typeof currentProblem.finalAnswer === 'string' && currentProblem.finalAnswer.includes('.')) ||
      (typeof currentProblem.finalAnswer === 'number' && !Number.isInteger(currentProblem.finalAnswer)))
  );

  const isMixedFractionProblem = Boolean(
    isCurrentProblemFraction &&
    currentProblem &&
    ((currentProblem.data as any)?.mode === 'improper_to_mixed' ||
      currentProblem.finalAnswer?.toString().includes(' '))
  );

  // Synchronize fraction and decimal initial focus
  useEffect(() => {
    if (isCurrentProblemFraction) {
      setActiveFractionField(isMixedFractionProblem ? 'whole' : 'num');
    }
    if (isCurrentProblemDecimal) {
      setActiveDecimalField('whole');
    }
  }, [currentIndex, currentProblem?.id, isMixedFractionProblem, isCurrentProblemFraction, isCurrentProblemDecimal]);

  // Multi-digit multiplier check (multiplier >= 10, e.g. 2+ digits)
  // For 2+ digit multipliers, student enters all digits at once in a single input field rather than place-value boxes
  const isMultiDigitMultiplier = useMemo(() => {
    if (!currentProblem || currentProblem.moduleId !== 'multiplication') return false;
    const m2 = currentProblem.data?.multiplier ?? currentProblem.data?.factors?.[1] ?? (currentProblem.data as any)?.num2;
    if (m2 !== undefined) {
      return Math.abs(Number(m2)) >= 10;
    }
    const parts = (currentProblem.title || '').split(/×|\*/);
    if (parts.length === 2) {
      const secondFactor = parseInt(parts[1].trim(), 10);
      if (!isNaN(secondFactor) && secondFactor >= 10) return true;
    }
    return false;
  }, [currentProblem]);

  // Multiplication operands for vertical rendering
  const multOperands = useMemo(() => {
    if (!currentProblem || currentProblem.moduleId !== 'multiplication') {
      return { multiplicand: undefined, multiplier: undefined };
    }
    const m1 = currentProblem.data?.multiplicand ?? currentProblem.data?.factors?.[0] ?? (currentProblem.data as any)?.num1;
    const m2 = currentProblem.data?.multiplier ?? currentProblem.data?.factors?.[1] ?? (currentProblem.data as any)?.num2;
    if (m1 !== undefined && m2 !== undefined) {
      return { multiplicand: m1, multiplier: m2 };
    }
    const parts = (currentProblem.title || '').split(/×|\*/);
    if (parts.length === 2) {
      return {
        multiplicand: parseInt(parts[0].trim(), 10),
        multiplier: parseInt(parts[1].trim(), 10)
      };
    }
    return { multiplicand: undefined, multiplier: undefined };
  }, [currentProblem]);

  // Division operands for vertical long division rendering
  const divOperands = useMemo(() => {
    if (!currentProblem || currentProblem.moduleId !== 'division') {
      return { dividend: undefined, divisor: undefined };
    }
    const d = currentProblem.data as any;
    let dividend = d?.dividend;
    let divisor = d?.divisor;
    if (dividend === undefined || divisor === undefined) {
      const parts = (currentProblem.title || '').split(/÷|\//);
      if (parts.length === 2) {
        dividend = parseInt(parts[0].trim(), 10);
        divisor = parseInt(parts[1].trim(), 10);
      }
    }
    return { dividend, divisor };
  }, [currentProblem]);

  const isPlaceValueProblem = Boolean(
    currentProblem &&
    (currentProblem.moduleId === 'subtraction' ||
      currentProblem.moduleId === 'addition' ||
      (currentProblem.moduleId === 'multiplication' && !isMultiDigitMultiplier))
  );

  const placeValueConfig = useMemo(() => {
    if (!currentProblem || !isPlaceValueProblem) {
      return { totalWholePlaces: 2, decimalPlaces: 0, top: undefined, bottom: undefined, operator: '−' };
    }

    const modId = currentProblem.moduleId;
    const finalAnsStr = currentProblem.finalAnswer?.toString() || '';

    if (modId === 'decimals') {
      const num1 = currentProblem.data?.num1;
      const num2 = currentProblem.data?.num2;
      const op = currentProblem.data?.operator || '+';
      const wholeLen1 = num1?.toString().split('.')[0]?.length || 1;
      const wholeLen2 = num2?.toString().split('.')[0]?.length || 1;
      const wholeAnsLen = finalAnsStr.split('.')[0]?.length || 1;
      const maxWhole = Math.max(wholeLen1, wholeLen2, wholeAnsLen, 1);
      return {
        totalWholePlaces: maxWhole,
        decimalPlaces: 1,
        top: num1,
        bottom: num2,
        operator: op === '-' ? '−' : op
      };
    }

    if (modId === 'subtraction') {
      const minuend = currentProblem.data?.minuend;
      const subtrahend = currentProblem.data?.subtrahend;
      const wholePlaces = Math.max(
        minuend?.toString().length || 2,
        finalAnsStr.length || 2
      );
      return {
        totalWholePlaces: wholePlaces,
        decimalPlaces: 0,
        top: minuend,
        bottom: subtrahend,
        operator: '−'
      };
    }

    if (modId === 'addition') {
      const ops = currentProblem.data?.operands || [34, 23];
      const maxOpLen = Math.max(...ops.map((o: number) => o.toString().length));
      const wholePlaces = Math.max(maxOpLen, finalAnsStr.length, 2);
      return {
        totalWholePlaces: wholePlaces,
        decimalPlaces: 0,
        top: ops[0],
        bottom: ops[1],
        operator: '+'
      };
    }

    if (modId === 'multiplication') {
      const m1 = currentProblem.data?.multiplicand ?? currentProblem.data?.factors?.[0] ?? (currentProblem.data as any)?.num1;
      const m2 = currentProblem.data?.multiplier ?? currentProblem.data?.factors?.[1] ?? (currentProblem.data as any)?.num2;
      const wholePlaces = Math.max(finalAnsStr.length, 2);
      return {
        totalWholePlaces: wholePlaces,
        decimalPlaces: 0,
        top: m1,
        bottom: m2,
        operator: '×'
      };
    }

    return { totalWholePlaces: 2, decimalPlaces: 0, top: undefined, bottom: undefined, operator: '−' };
  }, [currentProblem, isPlaceValueProblem]);

  // Reset place value input when question advances
  useEffect(() => {
    setPlaceValueDigits({});
    const initIdx = placeValueConfig.decimalPlaces > 0 ? -placeValueConfig.decimalPlaces : 0;
    setActivePlaceIndex(initIdx);
  }, [currentIndex, currentProblem?.id, placeValueConfig.decimalPlaces]);

  // Formatted problem text for scratchpad banner
  const scratchpadProblemText = useMemo(() => {
    if (!currentProblem) return '';
    if (currentProblem.wordProblemContext) {
      return lang === 'th'
        ? currentProblem.wordProblemContext.questionTh
        : currentProblem.wordProblemContext.questionEn;
    }
    if (currentProblem.moduleId === 'fractions') {
      const d = currentProblem.data as any;
      if (d?.mode === 'improper_to_mixed') {
        return `${d?.num1}/${d?.den1} = ?`;
      }
      if (d?.num1 && d?.den1 && d?.num2 && d?.den2) {
        return `${d.num1}/${d.den1} ${d.operator || '+'} ${d.num2}/${d.den2} = ?`;
      }
    }
    const title = getLocalizedProblemTitle(currentProblem, lang);
    if (title) {
      return title.includes('=') ? title : `${title} = ?`;
    }
    return `${currentProblem.id} = ?`;
  }, [currentProblem, lang]);

  const scratchpadProblemSubtext = useMemo(() => {
    if (!currentProblem) return '';
    return lang === 'th'
      ? `ข้อที่ ${currentIndex + 1} จาก ${TOTAL_QUESTIONS}`
      : `Question ${currentIndex + 1} of ${TOTAL_QUESTIONS}`;
  }, [currentProblem, currentIndex, TOTAL_QUESTIONS, lang]);

  // Render arithmetic horizontal equation with prominent, enlarged operator (+, −, ×, ÷)
  const renderFormattedEquation = (title: string) => {
    const cleanTitle = title.replace(/\s*=\s*\??$/, '');
    const match = cleanTitle.match(/^(.+?)\s*([+\-−×*÷/])\s*(.+)$/);
    if (match) {
      const left = match[1].trim();
      const rawOp = match[2].trim();
      const right = match[3].trim();
      let displayOp = rawOp;
      if (rawOp === '*') displayOp = '×';
      if (rawOp === '-') displayOp = '−';
      if (rawOp === '/') displayOp = '÷';

      return (
        <div className="flex items-center justify-center gap-3 sm:gap-4 my-2 font-mono text-center select-none">
          <span className="text-4xl sm:text-5xl font-black text-slate-800 tracking-tight">{left}</span>
          <span className="text-5xl sm:text-6xl font-black text-amber-600 font-sans leading-none px-1.5 drop-shadow-2xs">
            {displayOp}
          </span>
          <span className="text-4xl sm:text-5xl font-black text-slate-800 tracking-tight">{right}</span>
          <span className="text-4xl sm:text-5xl font-black text-slate-400 font-sans">=</span>
          <span className="text-3xl sm:text-4xl font-bold text-amber-600 font-sans">?</span>
        </div>
      );
    }
    return (
      <h2 className="text-4xl sm:text-5xl font-black text-slate-800 tracking-tight my-4 font-mono text-center">
        {title.includes('=') ? title : `${title} = ?`}
      </h2>
    );
  };

  if (!mod || questions.length === 0 || !currentProblem) {
    return (
      <div className="p-8 text-center text-slate-500">
        {lang === 'th' ? 'กำลังเตรียมชุดใบงาน...' : 'Preparing worksheet...'}
      </div>
    );
  }

  const isDirectInputValid = (): boolean => {
    if (isCurrentProblemFraction) {
      if (isMixedFractionProblem) {
        return !!(fractionValue.whole && fractionValue.num && fractionValue.den);
      }
      return !!(fractionValue.num && fractionValue.den);
    }
    if (isCurrentProblemDecimal) {
      return !!(decimalValue.whole.length > 0 && decimalValue.decimal.length > 0);
    }
    if (currentProblem.moduleId === 'division' && isDivisionRemainderProblem) {
      return !!(divisionValue.quotient && divisionValue.remainder !== undefined && divisionValue.remainder !== '');
    }
    if (isPlaceValueProblem) {
      return Object.keys(placeValueDigits).length > 0;
    }
    return !!inputValue.trim();
  };

  // Direct Keypress Handler
  const handleDirectKeyPress = (key: string) => {
    if (isWorksheetCompleted) return;

    // Handle extra key: cycle fraction fields Whole -> Num -> Den, or toggle decimal whole <-> decimal
    if (key === 'NEXT_FIELD') {
      soundEffects.playClick();
      if (isCurrentProblemFraction) {
        if (activeFractionField === 'whole') {
          setActiveFractionField('num');
        } else if (activeFractionField === 'num') {
          setActiveFractionField('den');
        } else if (activeFractionField === 'den') {
          setActiveFractionField(isMixedFractionProblem ? 'whole' : 'num');
        }
      } else if (isCurrentProblemDecimal) {
        setActiveDecimalField((prev) => (prev === 'whole' ? 'decimal' : 'whole'));
      }
      return;
    }

    if (key === '.') {
      if (isCurrentProblemDecimal) {
        soundEffects.playClick();
        setActiveDecimalField('decimal');
        return;
      }
    }

    if (key === '/') {
      if (isCurrentProblemFraction) {
        soundEffects.playClick();
        setActiveFractionField('den');
        return;
      }
    }

    if (key === 'Backspace') {
      soundEffects.playClick();
      if (isCurrentProblemFraction) {
        const curVal = fractionValue[activeFractionField] || '';
        if (curVal.length > 0) {
          setFractionValue((prev) => ({
            ...prev,
            [activeFractionField]: curVal.slice(0, -1)
          }));
        } else {
          // Field is empty: step backward naturally
          if (activeFractionField === 'den') {
            setActiveFractionField('num');
          } else if (activeFractionField === 'num' && isMixedFractionProblem) {
            setActiveFractionField('whole');
          }
        }
      } else if (isCurrentProblemDecimal) {
        const curVal = decimalValue[activeDecimalField] || '';
        if (curVal.length > 0) {
          setDecimalValue((prev) => ({
            ...prev,
            [activeDecimalField]: curVal.slice(0, -1)
          }));
        } else {
          if (activeDecimalField === 'decimal') {
            setActiveDecimalField('whole');
          }
        }
      } else if (currentProblem.moduleId === 'division' && isDivisionRemainderProblem) {
        setDivisionValue((prev) => ({
          ...prev,
          [activeDivisionField]: (prev[activeDivisionField] || '').slice(0, -1)
        }));
      } else if (isPlaceValueProblem) {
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
      } else {
        setInputValue((prev) => prev.slice(0, -1));
      }
      return;
    }

    soundEffects.playKeyClick();
    if (isCurrentProblemFraction) {
      if (!/^\d$/.test(key)) return;

      // Calculate target lengths for sequence: whole -> num -> den
      const ansStr = currentProblem.finalAnswer?.toString().trim() || '';
      let expectedWholeLen = 1;
      let expectedNumLen = 1;

      if (isMixedFractionProblem && ansStr.includes(' ')) {
        const [wP, fP] = ansStr.split(' ');
        expectedWholeLen = wP ? wP.length : 1;
        if (fP && fP.includes('/')) {
          const [nP] = fP.split('/');
          expectedNumLen = nP ? nP.length : 1;
        }
      } else if (ansStr.includes('/')) {
        const [nP] = ansStr.split('/');
        expectedNumLen = nP ? nP.length : 1;
      }

      setFractionValue((prev) => {
        const cur = prev[activeFractionField] || '';
        if (cur.length >= 4) return prev;
        const nextVal = cur + key;

        // Auto-advance sequence: whole -> num -> den
        if (activeFractionField === 'whole' && isMixedFractionProblem) {
          if (nextVal.length >= expectedWholeLen) {
            setTimeout(() => setActiveFractionField('num'), 80);
          }
        } else if (activeFractionField === 'num') {
          if (nextVal.length >= expectedNumLen) {
            setTimeout(() => setActiveFractionField('den'), 80);
          }
        }

        return { ...prev, [activeFractionField]: nextVal };
      });
    } else if (isCurrentProblemDecimal) {
      if (!/^\d$/.test(key)) return;
      setDecimalValue((prev) => {
        const cur = prev[activeDecimalField] || '';
        if (cur.length >= 5) return prev;
        const nextVal = cur + key;

        // Auto-advance whole -> decimal if whole length reaches expected
        const ansStr = currentProblem.finalAnswer?.toString().trim() || '';
        const expectedWholeLen = ansStr.includes('.') ? ansStr.split('.')[0].length : 2;

        if (activeDecimalField === 'whole' && nextVal.length >= expectedWholeLen) {
          setTimeout(() => setActiveDecimalField('decimal'), 80);
        }

        return { ...prev, [activeDecimalField]: nextVal };
      });
    } else if (currentProblem.moduleId === 'division' && isDivisionRemainderProblem) {
      if (!/^\d$/.test(key)) return;
      setDivisionValue((prev) => {
        const cur = prev[activeDivisionField] || '';
        if (cur.length >= 4) return prev;
        return { ...prev, [activeDivisionField]: cur + key };
      });
    } else if (isPlaceValueProblem) {
      if (!/^\d$/.test(key)) return;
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
    } else {
      if (key === '.') {
        if (inputValue.includes('.')) return;
        setInputValue((prev) => prev + '.');
      } else if (/^\d$/.test(key)) {
        if (inputValue.length >= 9) return;
        setInputValue((prev) => prev + key);
      }
    }
  };

  // Scaffolded Keypress Handler (Vertical Board)
  const handleScaffoldedKeyPress = (digit: string) => {
    if (isWorksheetCompleted) return;

    keystrokeRecorder.recordKey(digit);

    const result = mod.validateStep(currentProblem, currentState, {
      key: digit,
      cellId: activeCellId || undefined
    });

    if (result.isValid) {
      soundEffects.playStepCorrect();
      const updatedStates = [...states];
      updatedStates[currentIndex] = result.nextState;
      setStates(updatedStates);
      setFeedbackMsg(null);
      setCurrentDiagnosis(null);

      const currentStep = currentState.steps?.[currentState.activeStepIndex];
      const telemetry = keystrokeRecorder.endStep();
      cognitiveTelemetry.recordStepEvent({
        moduleId,
        problemId: currentProblem.id,
        stepKey: `ws_q${currentIndex}_s${currentState.activeStepIndex}`,
        expectedValue: currentStep?.expectedValue || '',
        enteredValue: digit,
        isCorrect: true,
        telemetry,
        factorA: (currentProblem.data as any)?.num1 ?? (currentProblem.data as any)?.factors?.[0],
        factorB: (currentProblem.data as any)?.num2 ?? (currentProblem.data as any)?.factors?.[1],
        exampleContext: `ใบงาน ${mod.name} (ระดับ ${level}) ข้อ ${currentIndex + 1}`
      });

      if (result.isComplete) {
        handleQuestionComplete();
      } else {
        keystrokeRecorder.startStep(`ws_q${currentIndex}_s${result.nextState.activeStepIndex}`);
      }
    } else {
      soundEffects.playError();
      setIsShaking(true);
      setTimeout(() => setIsShaking(false), 350);
      setHasMadeErrorInCurrent(true);

      const currentStep = currentState.steps?.[currentState.activeStepIndex];
      const telemetry = keystrokeRecorder.endStep();

      const diagnosis = PerfectDiagnosticEngine.diagnose({
        moduleId,
        expectedValue: currentStep?.expectedValue || '',
        actualInput: digit,
        stepContext: currentStep,
        telemetry
      });

      cognitiveTelemetry.recordStepEvent({
        moduleId,
        problemId: currentProblem.id,
        stepKey: `ws_q${currentIndex}_s${currentState.activeStepIndex}`,
        expectedValue: currentStep?.expectedValue || '',
        enteredValue: digit,
        isCorrect: false,
        telemetry,
        diagnosis,
        factorA: (currentProblem.data as any)?.num1 ?? (currentProblem.data as any)?.factors?.[0],
        factorB: (currentProblem.data as any)?.num2 ?? (currentProblem.data as any)?.factors?.[1],
        exampleContext: `ใบงาน ${mod.name} (ระดับ ${level}) ข้อ ${currentIndex + 1}`
      });

      setCurrentDiagnosis(diagnosis);
      setFeedbackMsg(result.errorMessage || (lang === 'th' ? 'ยังไม่ถูกต้องนะ' : 'Try again!'));
    }
  };

  // Submit Direct Answer
  const submitDirectAnswer = () => {
    if (!isDirectInputValid()) return;

    const isCorrect = evaluateProblemDirectAnswer(currentProblem, {
      singleValue: inputValue,
      fraction: isCurrentProblemFraction ? fractionValue : undefined,
      decimal: isCurrentProblemDecimal ? decimalValue : undefined,
      divisionRemainder: divisionValue,
      placeValueDigits: isPlaceValueProblem ? placeValueDigits : undefined
    });
    const formattedAnswer = formatStudentDirectInput(currentProblem, {
      singleValue: inputValue,
      fraction: isCurrentProblemFraction ? fractionValue : undefined,
      decimal: isCurrentProblemDecimal ? decimalValue : undefined,
      divisionRemainder: divisionValue,
      placeValueDigits: isPlaceValueProblem ? placeValueDigits : undefined
    });
    const telemetry = keystrokeRecorder.endStep();

    if (isCorrect) {
      soundEffects.playCorrect();
      cognitiveTelemetry.recordStepEvent({
        moduleId,
        problemId: currentProblem.id,
        stepKey: 'ws_direct_answer',
        expectedValue: currentProblem.finalAnswer?.toString() || '',
        enteredValue: formattedAnswer,
        isCorrect: true,
        telemetry,
        factorA:
          (currentProblem.data as any)?.num1 ??
          (currentProblem.data as any)?.factors?.[0] ??
          (currentProblem.data as any)?.dividend,
        factorB:
          (currentProblem.data as any)?.num2 ??
          (currentProblem.data as any)?.factors?.[1] ??
          (currentProblem.data as any)?.divisor,
        exampleContext: `ใบงาน ${mod.name} (ระดับ ${level}) ข้อ ${currentIndex + 1}`
      });

      handleQuestionComplete();
    } else {
      soundEffects.playError();
      setIsShaking(true);
      setTimeout(() => setIsShaking(false), 400);
      setHasMadeErrorInCurrent(true);

      const nextAttempts = attemptCount + 1;
      setAttemptCount(nextAttempts);

      const diagnosis = PerfectDiagnosticEngine.diagnose({
        moduleId,
        expectedValue: currentProblem.finalAnswer?.toString() || '',
        actualInput: formattedAnswer,
        stepContext: {
          problem: currentProblem,
          data: currentProblem.data,
          isDirectAnswer: true
        },
        telemetry
      });

      cognitiveTelemetry.recordStepEvent({
        moduleId,
        problemId: currentProblem.id,
        stepKey: 'ws_direct_answer',
        expectedValue: currentProblem.finalAnswer?.toString() || '',
        enteredValue: formattedAnswer,
        isCorrect: false,
        telemetry,
        diagnosis,
        factorA:
          (currentProblem.data as any)?.num1 ??
          (currentProblem.data as any)?.factors?.[0] ??
          (currentProblem.data as any)?.dividend,
        factorB:
          (currentProblem.data as any)?.num2 ??
          (currentProblem.data as any)?.factors?.[1] ??
          (currentProblem.data as any)?.divisor,
        exampleContext: `ใบงาน ${mod.name} (ระดับ ${level}) ข้อ ${currentIndex + 1}`
      });

      setCurrentDiagnosis(diagnosis);

      // Adaptive Scaffolding Trigger:
      // If 2nd error, transition immediately into the guided vertical board
      if (nextAttempts >= 2) {
        setAttemptHint(
          lang === 'th'
            ? '💡 ยังไม่ถูกต้อง ลองมาทำบนกระดานช่วยคิดทีละขั้นไปด้วยกันนะจ๊ะ'
            : '💡 Let’s try step-by-step on the guided board together!'
        );
        setTimeout(() => {
          setQuestionMode('scaffolded');
        }, 500);
      } else {
        setAttemptHint(
          lang === 'th'
            ? '💡 คำตอบยังไม่ตรงนะจ๊ะ ลองคิดอีกที หรือเปิดกระดาษทดช่วยคิดได้นะ'
            : '💡 Not quite right yet. Try checking your work or open the scratchpad.'
        );
      }
    }
  };

  const handleKeyPress = (key: string) => {
    if (questionMode === 'scaffolded') {
      handleScaffoldedKeyPress(key);
    } else {
      handleDirectKeyPress(key);
    }
  };

  const handleQuestionComplete = () => {
    const isFirstTry = !hasMadeErrorInCurrent;
    const duration = Math.round((performance.now() - questionStartTime) / 1000);
    const updatedResults = [...questionResults, { isFirstTry, duration }];
    setQuestionResults(updatedResults);

    // If this question was a remediation twin and student solved it on first try, mark progress!
    if (currentProblem?.isRemediationSlot && currentProblem?.remediationBugCode && isFirstTry) {
      InterleavedWorksheetEngine.recordRemediationSuccess(currentProblem.remediationBugCode);
    }

    speechFeedback.praiseCorrect();

    if (currentIndex + 1 < TOTAL_QUESTIONS) {
      // Advance to next question
      setTimeout(() => {
        setCurrentIndex(currentIndex + 1);
        setQuestionStartTime(performance.now());
        setHasMadeErrorInCurrent(false);
        setActiveCellId(null);
        setCurrentDiagnosis(null);
        setQuestionMode('direct');
        setInputValue('');
        setPlaceValueDigits({});
        const nextQ = questions[currentIndex + 1];
        const nextIsMixed = Boolean(
          nextQ &&
          typeof nextQ.finalAnswer === 'string' &&
          nextQ.finalAnswer.includes('/') &&
          ((nextQ.data as any)?.mode === 'improper_to_mixed' || nextQ.finalAnswer.includes(' '))
        );
        setFractionValue({ whole: '', num: '', den: '' });
        setActiveFractionField(nextIsMixed ? 'whole' : 'num');
        setDecimalValue({ whole: '', decimal: '' });
        setActiveDecimalField('whole');
        setDivisionValue({ quotient: '', remainder: '' });
        setActiveDivisionField('quotient');
        setAttemptCount(0);
        setAttemptHint(null);
        keystrokeRecorder.startStep(`ws_q${currentIndex + 1}_direct`);
      }, 400);
    } else {
      finalizeWorksheet(updatedResults);
    }
  };

  const finalizeWorksheet = async (results: { isFirstTry: boolean; duration: number }[]) => {
    setIsWorksheetCompleted(true);
    soundEffects.playCompleteFanfare();
    speechFeedback.praiseComplete();

    confetti({
      particleCount: 120,
      spread: 90,
      origin: { y: 0.55 }
    });

    const correctCount = results.filter((r) => r.isFirstTry).length;
    const totalDuration = Math.round((performance.now() - worksheetStartTime) / 1000);
    const starsEarned = correctCount * 3 + (TOTAL_QUESTIONS - correctCount);

    let ratingGrade: 'S' | 'A' | 'B' | 'C' = 'C';
    if (correctCount === 5) ratingGrade = 'S';
    else if (correctCount >= 4) ratingGrade = 'A';
    else if (correctCount >= 3) ratingGrade = 'B';

    // Record in local Dexie database
    await mathDb.completedWorksheets.add({
      worksheetTitle: `ใบงาน ${mod.name} (ระดับ ${level})`,
      moduleId,
      level,
      totalQuestions: TOTAL_QUESTIONS,
      correctCount,
      totalDurationSeconds: totalDuration,
      starsEarned,
      ratingGrade,
      completedAt: new Date()
    });

    // Update userProgress in Dexie DB
    const prog = await mathDb.userProgress.get(moduleId);
    if (prog) {
      await mathDb.userProgress.put({
        ...prog,
        totalCompleted: (prog.totalCompleted || 0) + 1,
        totalCorrect: (prog.totalCorrect || 0) + correctCount,
        starsCount: (prog.starsCount || 0) + starsEarned,
        currentStreak: (prog.currentStreak || 0) + 1,
        bestStreak: Math.max(prog.bestStreak || 0, (prog.currentStreak || 0) + 1),
        lastPlayedAt: new Date()
      });
    } else {
      await mathDb.userProgress.put({
        id: moduleId,
        totalCompleted: 1,
        totalCorrect: correctCount,
        starsCount: starsEarned,
        currentStreak: 1,
        bestStreak: 1,
        lastPlayedAt: new Date()
      });
    }

    // Update Weekly Pack Progress if launched from weekly pack
    if (weeklyPackId && weeklySheetId) {
      await WeeklyCurriculumEngine.completeWorksheetInPack(weeklyPackId, weeklySheetId, {
        ratingGrade,
        starsEarned,
        durationSeconds: totalDuration
      });
    }

    // Check Badge unlocks
    await mathDb.badges.where('id').equals('first_win').modify({ unlockedAt: new Date() });
    if (correctCount === 5) {
      await mathDb.badges.where('id').equals('worksheet_ace').modify({ unlockedAt: new Date() });
    }
    if (totalDuration < 45) {
      await mathDb.badges.where('id').equals('speed_master').modify({ unlockedAt: new Date() });
    }
  };

  const correctCount = questionResults.filter((r) => r.isFirstTry).length;
  const totalDuration = Math.round((performance.now() - worksheetStartTime) / 1000);

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 text-slate-800">
      {/* Top Header */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200/80 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="w-9 h-9 flex items-center justify-center rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
            title="กลับหน้ารายการใบงาน"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h2 className="text-sm font-bold text-slate-900 leading-tight">
              {lang === 'th'
                ? `ชุดใบงาน: ${getLocalizedModuleName(mod.id, 'th')} (ระดับ ${level})`
                : `Worksheet: ${getLocalizedModuleName(mod.id, 'en')} (Level ${level})`}
            </h2>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-xs text-slate-500">
                {lang === 'th'
                  ? `ข้อที่ ${Math.min(currentIndex + 1, TOTAL_QUESTIONS)} จาก ${TOTAL_QUESTIONS}`
                  : `Question ${Math.min(currentIndex + 1, TOTAL_QUESTIONS)} of ${TOTAL_QUESTIONS}`}
              </span>
            </div>
          </div>
        </div>

        {/* Action Controls & Language Toggle */}
        <div className="flex items-center gap-2">
          {/* Digital Scratchpad Toggle Button */}
          <button
            onClick={() => {
              soundEffects.playClick();
              setIsScratchpadOpen(true);
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-amber-900 bg-amber-100/90 hover:bg-amber-200 border border-amber-300/80 rounded-xl transition-all shadow-sm active:scale-95 cursor-pointer"
            title="เปิดกระดาษทดดิจิทัล (ขีดเขียนด้วยนิ้วหรือปากกา Stylus ได้)"
          >
            <span>📝</span>
            <span className="hidden sm:inline">{lang === 'th' ? 'กระดาษทด' : 'Scratchpad'}</span>
          </button>

          {/* Multiplication Table helper button */}
          <button
            onClick={() => setIsMultTableOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200 rounded-xl text-xs font-semibold transition-all active:scale-95 shadow-sm cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>{lang === 'th' ? 'สูตรคูณ' : 'Table'}</span>
          </button>

          <LanguageToggle />
        </div>
      </header>

      {/* Progress Dots Bar */}
      <div className="bg-white border-b border-slate-100 px-4 py-2">
        <div className="max-w-md mx-auto flex items-center justify-between gap-2">
          {Array.from({ length: TOTAL_QUESTIONS }).map((_, idx) => {
            const res = questionResults[idx];
            const isCurrent = idx === currentIndex && !isWorksheetCompleted;

            return (
              <div
                key={`dot_${idx}`}
                className={`flex-1 h-2 rounded-full transition-all ${
                  res
                    ? res.isFirstTry
                      ? 'bg-emerald-500'
                      : 'bg-amber-400'
                    : isCurrent
                    ? 'bg-sky-500 animate-pulse'
                    : 'bg-slate-200'
                }`}
              />
            );
          })}
        </div>
      </div>

      {/* Main Area */}
      <main className="flex-1 flex flex-col justify-center items-center p-3 sm:p-4 overflow-y-auto">
        {/* Child-Friendly Adaptive Remediation Banner */}
        {!isWorksheetCompleted && currentProblem?.isRemediationSlot && (
          <div className="w-full max-w-sm mb-2 flex items-center justify-center animate-fade-in">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-50 text-amber-800 border border-amber-200/80 rounded-full text-xs font-semibold shadow-xs">
              <span>🛠️</span>
              <span>
                {lang === 'th'
                  ? currentProblem.remediationLabelTh || 'ทบทวนจุดสำคัญเพื่อความมั่นใจ'
                  : currentProblem.remediationLabelEn || 'Targeted Practice & Reinforcement'}
              </span>
            </span>
          </div>
        )}

        {/* Admin HUD Overlay (Visible only when Admin Mode is ON) */}
        {!isWorksheetCompleted && <AdminBadgeOverlay problem={currentProblem} />}

        {isWorksheetCompleted ? (
          /* Official Worksheet Result Card */
          <div className="w-full max-w-sm mx-auto p-6 bg-white rounded-3xl shadow-xl border border-slate-100 flex flex-col items-center text-center animate-pop">
            <div className="w-16 h-16 rounded-3xl bg-gradient-to-tr from-amber-400 to-yellow-300 text-white flex items-center justify-center text-3xl font-extrabold shadow-lg mb-3">
              {correctCount === 5 ? 'S' : correctCount >= 4 ? 'A' : correctCount >= 3 ? 'B' : 'C'}
            </div>

            <h3 className="text-xl font-black text-slate-800">
              {correctCount === 5
                ? lang === 'th'
                  ? 'ยอดเยี่ยมระดับสูงสุด! (Grade S)'
                  : 'Outstanding! (Grade S)'
                : correctCount >= 4
                ? lang === 'th'
                  ? 'ผลงานดีมาก! (Grade A)'
                  : 'Great Job! (Grade A)'
                : lang === 'th'
                ? 'ทำได้ดี ฝึกต่อไปนะ!'
                : 'Well done! Keep practicing!'}
            </h3>

            {/* Score Stats */}
            <div className="grid grid-cols-2 gap-3 w-full my-5">
              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
                <span className="text-xs text-slate-400 font-medium block">
                  {lang === 'th' ? 'ความถูกต้องรอบแรก' : 'First-try Accuracy'}
                </span>
                <span className="text-xl font-bold text-slate-800">
                  {correctCount} / {TOTAL_QUESTIONS}
                </span>
              </div>
              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
                <span className="text-xs text-slate-400 font-medium block">
                  {lang === 'th' ? 'เวลาที่ใช้ทั้งหมด' : 'Total Time'}
                </span>
                <span className="text-xl font-bold text-slate-800">
                  {Math.floor(totalDuration / 60)}:{(totalDuration % 60).toString().padStart(2, '0')}
                </span>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex flex-col gap-2.5 w-full">
              <button
                onClick={() => {
                  const qList: IMathProblem[] = [];
                  const sList: any[] = [];
                  for (let i = 0; i < TOTAL_QUESTIONS; i++) {
                    const q = mod.generateProblem(level);
                    qList.push(q);
                    sList.push(q.initialState);
                  }
                  setQuestions(qList);
                  setStates(sList);
                  setCurrentIndex(0);
                  setQuestionResults([]);
                  setQuestionStartTime(performance.now());
                  setHasMadeErrorInCurrent(false);
                  setIsWorksheetCompleted(false);
                  setCurrentDiagnosis(null);
                  setQuestionMode('direct');
                  setInputValue('');
                  const firstIsMixed = Boolean(
                    qList[0] &&
                    typeof qList[0].finalAnswer === 'string' &&
                    qList[0].finalAnswer.includes('/') &&
                    ((qList[0].data as any)?.mode === 'improper_to_mixed' || qList[0].finalAnswer.includes(' '))
                  );
                  setFractionValue({ whole: '', num: '', den: '' });
                  setActiveFractionField(firstIsMixed ? 'whole' : 'num');
                  setDivisionValue({ quotient: '', remainder: '' });
                  setActiveDivisionField('quotient');
                  setAttemptCount(0);
                  setAttemptHint(null);
                }}
                className="w-full py-3 bg-sky-600 hover:bg-sky-500 text-white font-bold rounded-2xl shadow-md transition-all active:scale-95 flex items-center justify-center gap-2 text-sm cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>{lang === 'th' ? 'ทำชุดใหม่อีกครั้ง' : 'Try Another Set'}</span>
              </button>
              <button
                onClick={onBack}
                className="w-full py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-2xl transition-all active:scale-95 text-sm cursor-pointer"
              >
                {lang === 'th' ? 'กลับหน้ารายการใบงาน' : 'Back to Worksheets'}
              </button>
            </div>
          </div>
        ) : questionMode === 'scaffolded' ? (
          /* Mode 1: Step-by-Step Guided Board (Adaptive Unfolded after repeated errors or help click) */
          <div className="w-full max-w-sm flex flex-col items-center animate-fade-in">
            {/* Header banner to return to direct calculation if student wants */}
            <div className="w-full mb-3 flex items-center justify-between px-3.5 py-2 bg-amber-50/90 border border-amber-200 rounded-2xl text-xs font-semibold text-amber-900 shadow-xs">
              <div className="flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-600 shrink-0" />
                <span>{lang === 'th' ? '🧩 กระดานช่วยคิดทีละขั้น' : '🧩 Step-by-Step Guided Board'}</span>
              </div>
              <button
                onClick={() => {
                  soundEffects.playClick();
                  setQuestionMode('direct');
                }}
                className="flex items-center gap-1 text-[11px] font-bold text-amber-800 hover:text-amber-950 bg-amber-200/60 hover:bg-amber-200 px-2 py-1 rounded-lg transition-colors cursor-pointer"
              >
                <Undo2 className="w-3 h-3" />
                <span>{lang === 'th' ? 'กลับไปตอบตรง' : 'Direct input'}</span>
              </button>
            </div>

            <div className="w-full flex justify-center">
              {mod.renderBoard({
                problem: currentProblem,
                currentState,
                activeCellId,
                isShaking,
                onCellClick: (cellId) => setActiveCellId(cellId)
              })}
            </div>

            {/* Smart Cognitive Help Button when error occurs on the guided board */}
            {currentDiagnosis && (
              <div className="w-full mt-3 animate-bounce">
                <button
                  onClick={() => setIsHelpModalOpen(true)}
                  className="w-full py-2.5 px-4 bg-gradient-to-r from-amber-400 to-orange-400 hover:from-amber-500 hover:to-orange-500 text-white font-bold text-xs rounded-2xl shadow-md flex items-center justify-center gap-2 transition-transform active:scale-95 cursor-pointer"
                >
                  <Lightbulb className="w-4 h-4 fill-white" />
                  <span>{lang === 'th' ? 'ขอตัวช่วย 💡 (ดูแนวคิดทีละขั้น)' : 'Need a Hint? 💡'}</span>
                </button>
              </div>
            )}
          </div>
        ) : (
          /* Mode 2: Independent Direct Calculation Mode (Initial clean screen with no step scaffolding) */
          <div className="w-full max-w-sm flex flex-col items-center bg-white rounded-3xl p-5 sm:p-6 shadow-xl border border-slate-100 my-auto animate-fade-in">
            {/* Header / Mode Indicator */}
            <div className="flex items-center justify-between w-full mb-2">
              <span className="text-xs font-bold text-slate-400">
                {lang === 'th' ? `ข้อที่ ${currentIndex + 1} จาก ${TOTAL_QUESTIONS}` : `Question ${currentIndex + 1} of ${TOTAL_QUESTIONS}`}
              </span>
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                {lang === 'th' ? '🎯 คำนวณอิสระ' : 'Independent Mode'}
              </span>
            </div>

            {/* Dynamic Problem Display */}
            {currentProblem.wordProblemContext || currentProblem.moduleId.startsWith('wp_') ? (
              <div className="w-full flex flex-col gap-3 my-2 animate-fade-in">
                {/* Story & Question card */}
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-left">
                  <p className="text-sm sm:text-base font-medium text-slate-800 leading-relaxed mb-2.5">
                    {lang === 'th'
                      ? currentProblem.wordProblemContext?.storyTh
                      : currentProblem.wordProblemContext?.storyEn}
                  </p>
                  <div className="p-3 bg-sky-50 rounded-xl border border-sky-200 flex items-start gap-2">
                    <span className="text-base shrink-0">❓</span>
                    <p className="text-xs sm:text-sm font-extrabold text-sky-950">
                      {lang === 'th'
                        ? currentProblem.wordProblemContext?.questionTh
                        : currentProblem.wordProblemContext?.questionEn}
                    </p>
                  </div>
                </div>

                {/* Dynamic Structured Answer Input based on problem domain */}
                {isCurrentProblemFraction ? (
                  <div className="flex items-center justify-center gap-2.5 my-1">
                    <StructuredFractionInput
                      value={fractionValue}
                      activeField={activeFractionField}
                      onFieldSelect={setActiveFractionField}
                      isMixed={isMixedFractionProblem}
                      isShaking={isShaking}
                      lang={lang}
                    />
                    {(currentProblem.wordProblemContext?.unitTh || currentProblem.wordProblemContext?.unitEn) && (
                      <span className="px-3.5 py-3 rounded-2xl bg-slate-100 text-slate-700 font-extrabold text-sm sm:text-base border border-slate-200 shadow-2xs self-center">
                        {lang === 'th'
                          ? currentProblem.wordProblemContext?.unitTh
                          : currentProblem.wordProblemContext?.unitEn}
                      </span>
                    )}
                  </div>
                ) : isCurrentProblemDecimal ? (
                  <div className="flex items-center justify-center gap-2.5 my-1">
                    <StructuredDecimalInput
                      value={decimalValue}
                      activeField={activeDecimalField}
                      onFieldSelect={setActiveDecimalField}
                      isShaking={isShaking}
                      lang={lang}
                    />
                    {(currentProblem.wordProblemContext?.unitTh || currentProblem.wordProblemContext?.unitEn) && (
                      <span className="px-3.5 py-3 rounded-2xl bg-slate-100 text-slate-700 font-extrabold text-sm sm:text-base border border-slate-200 shadow-2xs self-center">
                        {lang === 'th'
                          ? currentProblem.wordProblemContext?.unitTh
                          : currentProblem.wordProblemContext?.unitEn}
                      </span>
                    )}
                  </div>
                ) : (
                  <div className="flex items-center justify-center gap-2.5 my-1">
                    <div
                      className={`w-36 sm:w-44 h-14 rounded-2xl border-2 flex items-center justify-center text-2xl font-mono font-black transition-all shadow-inner ${
                        isShaking
                          ? 'animate-shake border-rose-500 bg-rose-50 text-rose-700'
                          : 'border-sky-500 bg-sky-50 text-sky-950'
                      }`}
                    >
                      {inputValue ? (
                        <span>{inputValue}</span>
                      ) : (
                        <span className="text-slate-300 font-normal text-xl">?</span>
                      )}
                    </div>
                    {(currentProblem.wordProblemContext?.unitTh || currentProblem.wordProblemContext?.unitEn) && (
                      <span className="px-3 py-2.5 rounded-xl bg-slate-100 text-slate-700 font-extrabold text-sm border border-slate-200 shadow-2xs">
                        {lang === 'th'
                          ? currentProblem.wordProblemContext?.unitTh
                          : currentProblem.wordProblemContext?.unitEn}
                      </span>
                    )}
                  </div>
                )}

                {/* Hint Button */}
                <button
                  type="button"
                  onClick={() => {
                    soundEffects.playClick();
                    setQuestionMode('scaffolded');
                  }}
                  className="w-full py-2.5 px-3 bg-gradient-to-r from-amber-50 to-orange-50 hover:from-amber-100 hover:to-orange-100 border border-amber-300/80 rounded-2xl text-amber-900 font-bold text-xs shadow-xs flex items-center justify-between transition-all cursor-pointer group"
                >
                  <div className="flex items-center gap-2">
                    <span className="p-1 rounded-lg bg-amber-400 text-white text-xs">
                      💡
                    </span>
                    <span>
                      {lang === 'th'
                        ? 'ขอคำแนะนำ (เปิดดู Bar Model และแนวคิด 4 ขั้นตอน)'
                        : 'Need a Hint? (Show Bar Model & 4 Steps)'}
                    </span>
                  </div>
                  <span className="text-[11px] text-amber-800 font-extrabold bg-white/80 px-2 py-1 rounded-lg border border-amber-200">
                    {lang === 'th' ? 'เปิดดู' : 'Open'}
                  </span>
                </button>
              </div>
            ) : currentProblem.moduleId === 'fractions' ? (
              (currentProblem.data as any)?.mode === 'improper_to_mixed' ? (
                <div className="flex items-center gap-3 my-4">
                  <span className="text-sm font-bold text-slate-500">
                    {lang === 'th' ? 'แปลงเศษเกินเป็นจำนวนคละ:' : 'Convert improper fraction:'}
                  </span>
                  <div className="flex flex-col items-center font-mono">
                    <span className="text-3xl font-black text-slate-800">{(currentProblem.data as any)?.num1}</span>
                    <div className="w-12 h-1 bg-slate-800 rounded-full my-0.5" />
                    <span className="text-3xl font-black text-slate-800">{(currentProblem.data as any)?.den1}</span>
                  </div>
                  <span className="text-3xl font-black text-slate-400">=</span>
                  <span className="text-2xl font-bold text-amber-600">?</span>
                </div>
              ) : (
                <div className="flex items-center gap-4 my-4 font-mono">
                  <div className="flex flex-col items-center">
                    <span className="text-3xl font-black text-slate-800">{(currentProblem.data as any)?.num1}</span>
                    <div className="w-12 h-1 bg-slate-800 rounded-full my-0.5" />
                    <span className="text-3xl font-black text-slate-800">{(currentProblem.data as any)?.den1}</span>
                  </div>
                  <span className="text-5xl sm:text-6xl font-black text-amber-600 font-sans leading-none px-2 drop-shadow-2xs select-none">
                    {(currentProblem.data as any)?.operator || '+'}
                  </span>
                  <div className="flex flex-col items-center">
                    <span className="text-3xl font-black text-slate-800">{(currentProblem.data as any)?.num2}</span>
                    <div className="w-12 h-1 bg-slate-800 rounded-full my-0.5" />
                    <span className="text-3xl font-black text-slate-800">{(currentProblem.data as any)?.den2}</span>
                  </div>
                  <span className="text-3xl font-black text-slate-400 font-sans">=</span>
                  <span className="text-2xl font-bold text-amber-600 font-sans">?</span>
                </div>
              )
            ) : currentProblem.moduleId === 'measurement' ? (
              /* Measurement & Practical Units: Render Ruler and Vector Object with Unified Answer Box */
              <div className="w-full flex flex-col items-center my-1 select-none animate-fade-in">
                <div className="w-full">
                  {mod.renderBoard({
                    problem: currentProblem,
                    currentState,
                    activeCellId,
                    isShaking,
                    onCellClick: (cellId: string) => setActiveCellId(cellId),
                    inputValue
                  } as any)}
                </div>
              </div>
            ) : isPlaceValueProblem ? (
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
                    {multOperands.multiplicand ?? (currentProblem.data as any)?.num1}
                  </div>

                  {/* Multiplier with × operator (Bottom) */}
                  <div className="flex items-center justify-end gap-3 sm:gap-4 text-4xl sm:text-5xl font-black text-slate-800 tracking-wider">
                    <span className="text-5xl sm:text-6xl font-black text-amber-600 font-sans leading-none drop-shadow-2xs select-none pr-1">×</span>
                    <span className="pr-3">{multOperands.multiplier ?? (currentProblem.data as any)?.num2}</span>
                  </div>

                  {/* Divider Line */}
                  <div className="w-full h-1 bg-slate-800 rounded-full my-2.5" />

                  {/* Single Answer Input Box directly under the divider */}
                  <div
                    className={`w-full h-16 rounded-2xl border-3 flex items-center justify-end px-4 text-3xl sm:text-4xl font-black tracking-wider transition-all shadow-inner my-1 font-mono ${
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

                  {/* Double accounting underline under the answer box */}
                  <div className="w-full flex flex-col gap-0.5 mt-1.5">
                    <div className="w-full h-0.5 bg-slate-300 rounded-full" />
                    <div className="w-full h-0.5 bg-slate-300 rounded-full" />
                  </div>
                </div>
              </div>
            ) : currentProblem.moduleId === 'division' ? (
              /* Vertical Long Division Layout */
              <div className="flex flex-col items-center my-3 select-none animate-fade-in font-mono">
                {/* For exact division, display quotient answer box sitting on top of the long division roof */}
                {!isDivisionRemainderProblem && (
                  <div className="flex items-center justify-center pl-10 sm:pl-12 mb-1.5">
                    <div
                      className={`w-44 sm:w-48 h-15 rounded-2xl border-3 flex items-center justify-center text-3xl sm:text-4xl font-black transition-all shadow-inner font-mono ${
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
                  </div>
                )}

                {/* Divisor and Long Division House */}
                <div className="flex items-center justify-center">
                  {/* Divisor */}
                  <span className="text-3xl sm:text-4xl font-black text-slate-800 pr-2.5 select-none">
                    {divOperands.divisor ?? (currentProblem.data as any)?.divisor}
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
                      {divOperands.dividend ?? (currentProblem.data as any)?.dividend}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="my-2">
                {renderFormattedEquation(getLocalizedProblemTitle(currentProblem, lang) || currentProblem.id)}
              </div>
            )}

            {/* Direct Structured Input Component */}
            {isCurrentProblemFraction ? (
              <StructuredFractionInput
                value={fractionValue}
                activeField={activeFractionField}
                onFieldSelect={setActiveFractionField}
                isMixed={isMixedFractionProblem}
                isShaking={isShaking}
                lang={lang}
              />
            ) : isCurrentProblemDecimal ? (
              <StructuredDecimalInput
                value={decimalValue}
                activeField={activeDecimalField}
                onFieldSelect={setActiveDecimalField}
                isShaking={isShaking}
                lang={lang}
              />
            ) : isDivisionRemainderProblem ? (
              <StructuredDivisionInput
                value={divisionValue}
                activeField={activeDivisionField}
                onFieldSelect={setActiveDivisionField}
                isShaking={isShaking}
                lang={lang}
              />
            ) : !isPlaceValueProblem && !isMultiDigitMultiplier && currentProblem.moduleId !== 'division' && currentProblem.moduleId !== 'measurement' ? (
              /* Single Numeric Input Box fallback */
              <div
                className={`w-48 h-16 rounded-2xl border-3 flex items-center justify-center text-3xl font-extrabold transition-all shadow-inner my-2 font-mono ${
                  isShaking
                    ? 'animate-shake border-rose-500 bg-rose-50 text-rose-700'
                    : 'border-sky-500 bg-sky-50 text-sky-900 ring-4 ring-sky-100'
                }`}
              >
                {inputValue ? <span>{inputValue}</span> : <span className="text-slate-300 font-normal text-2xl">?</span>}
              </div>
            ) : null}

            {/* Gentle Feedback / Encouragement Hint Banner */}
            {attemptHint && (
              <div className="mt-2 text-xs font-semibold text-rose-700 bg-rose-50 px-3.5 py-1.5 rounded-xl border border-rose-200 text-center animate-fade-in">
                {attemptHint}
              </div>
            )}

            {/* Submit Answer Button */}
            <button
              onClick={submitDirectAnswer}
              disabled={!isDirectInputValid()}
              className={`mt-4 w-full py-3.5 rounded-2xl font-black text-base transition-all shadow-md active:scale-95 cursor-pointer ${
                isDirectInputValid()
                  ? 'bg-gradient-to-r from-sky-500 to-indigo-600 text-white shadow-sky-200 hover:brightness-105'
                  : 'bg-slate-100 text-slate-400 cursor-not-allowed'
              }`}
            >
              {lang === 'th' ? 'ตรวจคำตอบ ➔' : 'Check Answer ➔'}
            </button>

            {/* On-Demand Adaptive Scaffolding Button */}
            <button
              type="button"
              onClick={() => {
                soundEffects.playClick();
                setQuestionMode('scaffolded');
              }}
              className="mt-3 flex items-center justify-center gap-1.5 text-xs font-bold text-amber-800 hover:text-amber-950 bg-amber-50 hover:bg-amber-100/80 px-3.5 py-2 rounded-xl border border-amber-200 transition-all active:scale-95 cursor-pointer"
            >
              <Lightbulb className="w-3.5 h-3.5 text-amber-600" />
              <span>
                {lang === 'th'
                  ? '💡 ขอคำแนะนำ / เปิดกระดานช่วยคิดทีละขั้น'
                  : '💡 Need help? Open guided board'}
              </span>
            </button>
          </div>
        )}
      </main>

      {/* Keypad */}
      {!isWorksheetCompleted && (
        <footer className="sticky bottom-0 z-20">
          <UniversalKeypad
            onKeyPress={handleKeyPress}
            onBackspace={() => handleKeyPress('Backspace')}
            extraKeys={
              isCurrentProblemDecimal
                ? [{ key: '.', label: '.', color: 'text-violet-700 bg-violet-50 border-violet-200 hover:bg-violet-100' }]
                : isCurrentProblemFraction
                ? [{ key: 'NEXT_FIELD', label: lang === 'th' ? 'ถัดไป ➔' : 'Next ➔', color: 'text-amber-700 bg-amber-50 border-amber-200 hover:bg-amber-100' }]
                : []
            }
            accessoryKeys={
              isCurrentProblemDecimal
                ? [{ key: 'NEXT_FIELD', label: lang === 'th' ? 'ถัดไป ➔' : 'Next ➔', color: 'text-violet-700 bg-violet-50 border-violet-200 hover:bg-violet-100' }]
                : []
            }
          />
        </footer>
      )}

      {/* Persistent Digital Scratchpad Canvas */}
      <DigitalScratchpad
        isOpen={isScratchpadOpen}
        onClose={() => setIsScratchpadOpen(false)}
        problemText={scratchpadProblemText}
        problemSubtext={scratchpadProblemSubtext}
      />

      {/* Multiplication Helper Modal */}
      <MultiplicationTableModal
        isOpen={isMultTableOpen}
        onClose={() => setIsMultTableOpen(false)}
      />

      {/* Smart Cognitive Help Modal */}
      <SmartDiagnosticHelpModal
        isOpen={isHelpModalOpen}
        diagnosis={currentDiagnosis}
        onClose={() => setIsHelpModalOpen(false)}
        lang={lang}
      />

      {/* Admin Constraint Inspector Modal */}
      <AdminInspectorModal />
    </div>
  );
};
