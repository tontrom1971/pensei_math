import React from 'react';
import { IMathModule, IMathProblem, IValidationResult, IStepHint, DifficultyLevel } from '../../core/contracts/IMathModule';
import { SubtractionSolver, SubtractionState } from './engine/SubtractionSolver';
import { SubtractionBoard } from './components/SubtractionBoard';

export interface SubtractionData {
  minuend: number;
  subtrahend: number;
}

export class SubtractionModule implements IMathModule<SubtractionData, SubtractionState> {
  id = 'subtraction';
  name = 'การลบแนวตั้ง';
  nameEn = 'Vertical Subtraction';
  shortName = 'การลบ';
  shortNameEn = 'Subtraction';
  category = 'arithmetic' as const;
  icon = 'Minus';
  description = 'ฝึกการลบเลขแนวตั้ง การกระจายหลัก/การยืม และการลบผ่านเลข 0';
  descriptionEn = 'Master subtraction with place-value regrouping, borrowing & zeros';
  colorScheme = {
    primary: '#0284C7',
    light: '#F0F9FF',
    border: '#BAE6FD'
  };

  supportedLevels = [
    {
      level: 1 as DifficultyLevel,
      label: 'ระดับ 1: 2 หลัก ไม่มีการยืม',
      description: 'ปูพื้นฐานการลบเลขตามหลักตรงตำแหน่ง',
      example: '58 - 23'
    },
    {
      level: 2 as DifficultyLevel,
      label: 'ระดับ 2: 2 หลัก มีการยืม',
      description: 'ฝึกการกระจายหลักสิบไปให้หลักหน่วย',
      example: '52 - 28'
    },
    {
      level: 3 as DifficultyLevel,
      label: 'ระดับ 3: 3 หลัก มีการยืมต่อเนื่อง',
      description: 'ลบเลข 3 หลักที่มีการยืมหลายหลัก',
      example: '624 - 378'
    },
    {
      level: 4 as DifficultyLevel,
      label: 'ระดับ 4: การยืมข้ามเลข 0',
      description: 'เทคนิคการยืมข้ามหลักร้อยหรือหลักพันที่มีเลข 0',
      example: '502 - 167'
    }
  ];

  generateProblem(level: DifficultyLevel, custom?: Partial<SubtractionData>): IMathProblem<SubtractionData, SubtractionState> {
    let minuend = 58;
    let subtrahend = 23;

    if (custom?.minuend && custom?.subtrahend) {
      minuend = custom.minuend;
      subtrahend = custom.subtrahend;
    } else {
      switch (level) {
        case 1: {
          // No borrow: top digits >= bottom digits
          const t1 = Math.floor(Math.random() * 5) + 4; // 4-8
          const t2 = Math.floor(Math.random() * (t1 - 1)) + 1;
          const o1 = Math.floor(Math.random() * 5) + 4;
          const o2 = Math.floor(Math.random() * (o1 - 1)) + 1;
          minuend = t1 * 10 + o1;
          subtrahend = t2 * 10 + o2;
          break;
        }
        case 2: {
          // 2-digit with 1 borrow: top ones < bottom ones
          const t1 = Math.floor(Math.random() * 5) + 3; // 3-7
          const t2 = Math.floor(Math.random() * (t1 - 1)) + 1;
          const o1 = Math.floor(Math.random() * 4) + 1; // 1-4
          const o2 = Math.floor(Math.random() * 4) + 6; // 6-9
          minuend = t1 * 10 + o1;
          subtrahend = t2 * 10 + o2;
          break;
        }
        case 3: {
          // 3-digit with multi borrow
          const m = Math.floor(Math.random() * 500) + 450;
          const s = Math.floor(Math.random() * 300) + 150;
          minuend = Math.max(m, s);
          subtrahend = Math.min(m, s);
          break;
        }
        case 4: {
          // Borrow across zeros (e.g. 502 - 167 or 1000 - 348)
          const base = (Math.floor(Math.random() * 5) + 2) * 100; // 200, 300, 400...
          const addOn = Math.floor(Math.random() * 4) + 1; // e.g. 503
          minuend = base + addOn;
          subtrahend = Math.floor(Math.random() * (minuend - 150)) + 120;
          break;
        }
      }
    }

    const steps = SubtractionSolver.solve(minuend, subtrahend);
    const diff = minuend - subtrahend;

    const initialState: SubtractionState = {
      minuend,
      subtrahend,
      cellValues: {},
      activeStepIndex: 0,
      steps,
      isComplete: false,
      borrowHistory: {}
    };

    const problemTitle = `${minuend} - ${subtrahend}`;

    return {
      id: `sub_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      moduleId: this.id,
      level,
      title: problemTitle,
      titleTh: problemTitle,
      titleEn: problemTitle,
      instruction: 'จงคำนวณการลบแนวตั้งทีละหลัก:',
      instructionTh: 'จงคำนวณการลบแนวตั้งทีละหลัก:',
      instructionEn: 'Subtract column by column starting from the ones place:',
      data: { minuend, subtrahend },
      initialState,
      finalAnswer: diff
    };
  }

  validateStep(
    problem: IMathProblem<SubtractionData, SubtractionState>,
    currentState: SubtractionState,
    input: { key: string; cellId?: string }
  ): IValidationResult<SubtractionState> {
    const currentStep = currentState.steps[currentState.activeStepIndex];
    if (!currentStep) {
      return {
        isValid: true,
        isComplete: true,
        nextState: { ...currentState, isComplete: true }
      };
    }

    const targetVal = currentStep.expectedValue;
    const currentCellVal = currentState.cellValues[currentStep.cellId] || '';

    // Handle Backspace / Delete
    if (input.key === 'Backspace' || input.key === 'DEL') {
      const nextVal = currentCellVal.slice(0, -1);
      return {
        isValid: true,
        isComplete: false,
        nextState: {
          ...currentState,
          cellValues: {
            ...currentState.cellValues,
            [currentStep.cellId]: nextVal
          }
        }
      };
    }

    // Handle Clear
    if (input.key === 'CLEAR') {
      return {
        isValid: true,
        isComplete: false,
        nextState: {
          ...currentState,
          cellValues: {
            ...currentState.cellValues,
            [currentStep.cellId]: ''
          }
        }
      };
    }

    // Handle Enter when '1' is entered in borrow box (alternative notation: borrow 1 ten)
    if (input.key === 'ENTER') {
      if (currentCellVal === '1' && targetVal.length > 1 && targetVal.startsWith('1')) {
        const nextStepIndex = currentState.activeStepIndex + 1;
        const isComplete = nextStepIndex >= currentState.steps.length;
        return {
          isValid: true,
          isComplete,
          nextState: {
            ...currentState,
            cellValues: {
              ...currentState.cellValues,
              [currentStep.cellId]: targetVal
            },
            activeStepIndex: nextStepIndex,
            isComplete
          },
          feedbackMessage: isComplete ? 'ยอดเยี่ยมมาก! ลบเลขถูกต้องครบถ้วน' : 'ถูกต้อง! ทำขั้นตอนถัดไป',
          autoAdvances: true
        };
      }
      return {
        isValid: false,
        isComplete: false,
        nextState: currentState,
        errorMessage: 'พิมพ์ตัวเลขให้ครบถ้วน'
      };
    }

    // If single-digit expected
    if (targetVal.length === 1) {
      if (input.key === targetVal) {
        const nextCellValues = {
          ...currentState.cellValues,
          [currentStep.cellId]: input.key
        };
        const nextStepIndex = currentState.activeStepIndex + 1;
        const isComplete = nextStepIndex >= currentState.steps.length;

        return {
          isValid: true,
          isComplete,
          nextState: {
            ...currentState,
            cellValues: nextCellValues,
            activeStepIndex: nextStepIndex,
            isComplete
          },
          feedbackMessage: isComplete ? 'ยอดเยี่ยมมาก! ลบเลขถูกต้องครบถ้วน' : 'ถูกต้อง! ทำขั้นตอนถัดไป',
          autoAdvances: true
        };
      } else {
        return {
          isValid: false,
          isComplete: false,
          nextState: currentState,
          errorMessage: 'ยังไม่ถูกต้อง ตรวจสอบการยืมหรือการลบใหม่อีกครั้งนะ'
        };
      }
    }

    // Multi-digit expected (e.g. '12', '15', '10')
    const nextVal = currentCellVal + input.key;

    // Exact match (e.g. typing '2' after '1' to complete '12')
    if (nextVal === targetVal) {
      const nextCellValues = {
        ...currentState.cellValues,
        [currentStep.cellId]: nextVal
      };
      const nextStepIndex = currentState.activeStepIndex + 1;
      const isComplete = nextStepIndex >= currentState.steps.length;

      return {
        isValid: true,
        isComplete,
        nextState: {
          ...currentState,
          cellValues: nextCellValues,
          activeStepIndex: nextStepIndex,
          isComplete
        },
        feedbackMessage: isComplete ? 'ยอดเยี่ยมมาก! ลบเลขถูกต้องครบถ้วน' : 'ถูกต้อง! ทำขั้นตอนถัดไป',
        autoAdvances: true
      };
    }

    // Prefix match (e.g. child typed '1' towards '12')
    if (targetVal.startsWith(nextVal)) {
      return {
        isValid: true,
        isComplete: false,
        nextState: {
          ...currentState,
          cellValues: {
            ...currentState.cellValues,
            [currentStep.cellId]: nextVal
          }
        },
        feedbackMessage: `พิมพ์อีกหนึ่งหลัก (เช่น ${targetVal})`,
        autoAdvances: false
      };
    }

    // Input does not match target prefix
    return {
      isValid: false,
      isComplete: false,
      nextState: currentState,
      errorMessage: `ยังไม่ถูกต้อง มีอยู่เดิมบวกกับ 10 กลายเป็น ${targetVal}`
    };
  }

  getHint(problem: IMathProblem<SubtractionData, SubtractionState>, currentState: SubtractionState): IStepHint {
    const currentStep = currentState.steps[currentState.activeStepIndex];
    if (!currentStep) {
      return {
        title: 'เสร็จสมบูรณ์',
        description: 'การคำนวณเสร็จสิ้นแล้ว'
      };
    }

    return {
      title: `ขั้นตอนที่ ${currentState.activeStepIndex + 1}`,
      description: currentStep.instructionTh,
      formula: currentStep.formulaTh
    };
  }

  renderBoard(props: {
    problem: IMathProblem<SubtractionData, SubtractionState>;
    currentState: SubtractionState;
    activeCellId: string | null;
    isShaking: boolean;
    onCellClick: (cellId: string) => void;
  }): React.ReactNode {
    return React.createElement(SubtractionBoard, {
      minuend: props.problem.data.minuend,
      subtrahend: props.problem.data.subtrahend,
      state: props.currentState,
      activeCellId: props.activeCellId,
      isShaking: props.isShaking,
      onCellClick: props.onCellClick
    });
  }
}
