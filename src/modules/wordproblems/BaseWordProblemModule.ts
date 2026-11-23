import React from 'react';
import {
  IMathModule,
  IMathProblem,
  IValidationResult,
  IStepHint,
  DifficultyLevel
} from '../../core/contracts/IMathModule';
import { WordProblemEngine } from '../../core/wordproblem/WordProblemEngine';
import { WordProblemPolyaBoard } from '../../components/wordproblem/WordProblemPolyaBoard';
import { useMathGameStore } from '../../core/state/useMathGameStore';
import { useI18n } from '../../core/i18n/useI18n';
import { soundEffects } from '../../core/audio/SoundEffects';

export interface WordProblemState {
  inputValue: string;
  attemptCount: number;
  isComplete: boolean;
  isHintOpen: boolean;
  activeHintTab: 'barmodel' | 'polya';
  steps: Array<{ id: string; expectedValue: string }>;
  activeStepIndex: number;
  cellValues: Record<string, string>;
}

const WordProblemBoardContainer: React.FC<{
  problem: IMathProblem<any, WordProblemState>;
  currentState: WordProblemState;
  isShaking: boolean;
}> = ({ problem, currentState, isShaking }) => {
  const { lang } = useI18n();

  const handleInputChange = (val: string) => {
    useMathGameStore.getState().updateState({
      ...currentState,
      inputValue: val,
      cellValues: { ...currentState.cellValues, final_answer: val }
    });
  };

  const handleSubmit = () => {
    const val = (currentState.inputValue || '').trim();
    if (!val) return;

    const check = WordProblemEngine.checkAnswer(problem, val, lang);
    if (check.isCorrect) {
      soundEffects.playCorrect();
      const nextState = { ...currentState, isComplete: true };
      useMathGameStore.getState().updateState(nextState);
      useMathGameStore.getState().handleProblemComplete(currentState.attemptCount === 0);
    } else {
      soundEffects.playError();
      useMathGameStore.getState().triggerShake();
      const nextAttempts = (currentState.attemptCount || 0) + 1;
      useMathGameStore.getState().updateState({
        ...currentState,
        attemptCount: nextAttempts,
        isHintOpen: nextAttempts >= 2 ? true : currentState.isHintOpen
      });
      useMathGameStore.getState().setFeedback(
        nextAttempts >= 2
          ? (lang === 'th'
              ? '💡 ยังไม่ตรงนะจ๊ะ ระบบเปิด Bar Model ช่วยวิเคราะห์ให้แล้ว ลองคิดอีกครั้ง!'
              : '💡 Not quite right yet. Bar Model has been opened to help you visualize!')
          : (lang === 'th'
              ? '💡 ยังไม่ถูกต้อง ลองตรวจสอบประโยคสัญลักษณ์และคำนวณอีกครั้งนะ'
              : '💡 Not quite right yet. Check your number sentence and try again.')
      );
    }
  };

  return React.createElement(WordProblemPolyaBoard, {
    problem,
    lang,
    inputValue: currentState.inputValue || '',
    onInputChange: handleInputChange,
    onSubmit: handleSubmit,
    isShaking,
    attemptCount: currentState.attemptCount || 0,
    initialHintOpen: currentState.isHintOpen || false
  });
};

export abstract class BaseWordProblemModule implements IMathModule<any, WordProblemState> {
  abstract id: string;
  abstract name: string;
  abstract nameEn: string;
  abstract shortName: string;
  abstract shortNameEn: string;
  abstract category: 'arithmetic' | 'fractions' | 'decimals';
  abstract icon: string;
  abstract description: string;
  abstract descriptionEn: string;
  abstract colorScheme: {
    primary: string;
    light: string;
    border: string;
  };
  abstract supportedLevels: {
    level: DifficultyLevel;
    label: string;
    labelEn?: string;
    description: string;
    descriptionEn?: string;
    example: string;
  }[];

  generateProblem(level: DifficultyLevel, customParams?: any): IMathProblem<any, WordProblemState> {
    const prob = WordProblemEngine.generateProblemByModule(this.id, level);

    const steps = [
      {
        id: 'final_answer',
        expectedValue: String(prob.finalAnswer)
      }
    ];

    const initialState: WordProblemState = {
      inputValue: '',
      attemptCount: 0,
      isComplete: false,
      isHintOpen: false,
      activeHintTab: 'barmodel',
      steps,
      activeStepIndex: 0,
      cellValues: {}
    };

    return {
      ...prob,
      moduleId: this.id,
      level,
      initialState
    };
  }

  validateStep(
    problem: IMathProblem<any, WordProblemState>,
    currentState: WordProblemState,
    input: { key: string; cellId?: string }
  ): IValidationResult<WordProblemState> {
    const lang = useI18n.getState().lang;

    // 1. Backspace handling
    if (input.key === 'Backspace' || input.key === 'DEL') {
      const nextInput = (currentState.inputValue || '').slice(0, -1);
      return {
        isValid: true,
        isComplete: false,
        nextState: {
          ...currentState,
          inputValue: nextInput,
          cellValues: { ...currentState.cellValues, final_answer: nextInput }
        }
      };
    }

    // 2. Submit or Enter validation
    if (input.key === 'Enter' || input.key === 'Submit') {
      const val = currentState.inputValue.trim();
      const check = WordProblemEngine.checkAnswer(problem, val, lang);

      if (check.isCorrect) {
        return {
          isValid: true,
          isComplete: true,
          nextState: {
            ...currentState,
            isComplete: true
          },
          feedbackMessage: lang === 'th' ? check.feedbackTh : check.feedbackEn,
          autoAdvances: true
        };
      } else {
        const nextAttempts = (currentState.attemptCount || 0) + 1;
        return {
          isValid: false,
          isComplete: false,
          nextState: {
            ...currentState,
            attemptCount: nextAttempts,
            isHintOpen: nextAttempts >= 2 ? true : currentState.isHintOpen
          },
          errorMessage: nextAttempts >= 2
            ? (lang === 'th'
                ? 'ยังไม่ตรงนะจ๊ะ ระบบเปิด Bar Model ช่วยวิเคราะห์ให้แล้ว ลองคิดอีกครั้ง!'
                : 'Not quite. Bar Model has been opened to help you visualize!')
            : (lang === 'th' ? check.feedbackTh : check.feedbackEn)
        };
      }
    }

    // 3. Keystroke typing (digits, decimal, slash for fraction)
    const nextInput = (currentState.inputValue || '') + input.key;
    return {
      isValid: true,
      isComplete: false,
      nextState: {
        ...currentState,
        inputValue: nextInput,
        cellValues: { ...currentState.cellValues, final_answer: nextInput }
      }
    };
  }

  getHint(problem: IMathProblem<any, WordProblemState>, currentState: WordProblemState): IStepHint {
    const lang = useI18n.getState().lang;
    const polya = problem.wordProblemContext?.polyaGuidance;
    return {
      title: lang === 'th'
        ? '💡 แนวคิดการแก้โจทย์ปัญหา (Polya & Bar Model)'
        : "💡 Problem Solving Strategy (Polya & Bar Model)",
      description: lang === 'th'
        ? (polya?.planTh || 'อ่านโจทย์และวิเคราะห์ความสัมพันธ์โดยใช้แท่งโมเดล (Bar Model)')
        : (polya?.planEn || 'Analyze relations and quantities using Singapore Bar Models'),
      formula: lang === 'th'
        ? problem.wordProblemContext?.numberSentenceTh
        : problem.wordProblemContext?.numberSentenceEn
    };
  }

  renderBoard(props: {
    problem: IMathProblem<any, WordProblemState>;
    currentState: WordProblemState;
    activeCellId: string | null;
    isShaking: boolean;
    onCellClick: (cellId: string) => void;
  }): React.ReactNode {
    return React.createElement(WordProblemBoardContainer, {
      problem: props.problem,
      currentState: props.currentState,
      isShaking: props.isShaking
    });
  }
}
