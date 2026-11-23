import React from 'react';
import { IMathModule, IMathProblem, IValidationResult, IStepHint, DifficultyLevel } from '../../core/contracts/IMathModule';
import { DecimalSolver, DecimalState, DecimalOperator } from './engine/DecimalSolver';
import { DecimalBoard } from './components/DecimalBoard';

export interface DecimalData {
  n1: number;
  n2: number;
  operator: DecimalOperator;
}

export class DecimalModule implements IMathModule<DecimalData, DecimalState> {
  id = 'decimals';
  name = 'ทศนิยม';
  nameEn = 'Decimals';
  shortName = 'ทศนิยม';
  shortNameEn = 'Decimals';
  category = 'decimals' as const;
  icon = 'Dot';
  description = 'การบวก ลบ คูณ และหารทศนิยม การตั้งจุดให้ตรงกัน และการนับตำแหน่งทศนิยม';
  descriptionEn = 'Decimal alignment, operations, and decimal place counting rules';
  colorScheme = {
    primary: '#8B5CF6',
    light: '#EDE9FE',
    border: '#C4B5FD'
  };

  supportedLevels = [
    {
      level: 1 as DifficultyLevel,
      label: 'ระดับ 1: บวกทศนิยมแนวตั้ง',
      description: 'ตั้งจุดทศนิยมให้ตรงกัน และบวกทีละหลักพร้อมตัวทด',
      example: '24.75 + 18.6 = 43.35'
    },
    {
      level: 2 as DifficultyLevel,
      label: 'ระดับ 2: ลบทศนิยมแนวตั้ง',
      description: 'ตั้งจุดให้ตรงกัน ลบทีละหลักและมีการกระจายหลัก',
      example: '45.3 - 18.75 = 26.55'
    },
    {
      level: 3 as DifficultyLevel,
      label: 'ระดับ 3: การคูณทศนิยม',
      description: 'คูณเหมือนจำนวนเต็ม แล้วนับตำแหน่งทศนิยมรวมเพื่อใส่จุด',
      example: '3.4 × 1.2 = 4.08'
    },
    {
      level: 4 as DifficultyLevel,
      label: 'ระดับ 4: การหารทศนิยม',
      description: 'หารทศนิยมด้วยจำนวนนับ พร้อมใส่จุดที่ผลหาร',
      example: '46.8 ÷ 4 = 11.7'
    }
  ];

  generateProblem(level: DifficultyLevel, custom?: Partial<DecimalData>): IMathProblem<DecimalData, DecimalState> {
    let n1 = 12.5;
    let n2 = 4.3;
    let operator: DecimalOperator = '+';

    if (custom?.n1 && custom?.n2 && custom?.operator) {
      n1 = custom.n1;
      n2 = custom.n2;
      operator = custom.operator;
    } else {
      switch (level) {
        case 1: {
          operator = '+';
          n1 = Math.round((Math.random() * 40 + 10) * 10) / 10; // e.g. 24.5
          n2 = Math.round((Math.random() * 30 + 5) * 10) / 10;
          break;
        }
        case 2: {
          operator = '-';
          n1 = Math.round((Math.random() * 40 + 35) * 10) / 10;
          n2 = Math.round((Math.random() * 25 + 5) * 10) / 10;
          break;
        }
        case 3: {
          operator = '×';
          n1 = Math.round((Math.random() * 7 + 2) * 10) / 10; // e.g. 3.4
          n2 = Math.round((Math.random() * 5 + 1) * 10) / 10; // e.g. 1.2
          break;
        }
        case 4: {
          operator = '÷';
          const divisor = Math.floor(Math.random() * 6) + 3; // 3-8
          const quotient = Math.round((Math.random() * 20 + 5) * 10) / 10;
          n1 = Math.round(divisor * quotient * 10) / 10;
          n2 = divisor;
          break;
        }
      }
    }

    const { steps, finalAnswerStr, alignedCols, decPointIndex } = DecimalSolver.solve(n1, n2, operator);

    const initialState: DecimalState = {
      num1Str: n1.toString(),
      num2Str: n2.toString(),
      operator,
      cellValues: {},
      activeStepIndex: 0,
      steps,
      isComplete: false,
      finalAnswerStr,
      alignedCols,
      decPointIndex
    };

    const problemTitle = `${n1} ${operator} ${n2}`;

    return {
      id: `dec_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      moduleId: this.id,
      level,
      title: problemTitle,
      titleTh: problemTitle,
      titleEn: problemTitle,
      instruction: 'จงคำนวณทศนิยมทีละขั้นตอน:',
      instructionTh: 'จงคำนวณทศนิยมทีละขั้นตอน:',
      instructionEn: 'Calculate the decimal problem step by step:',
      data: { n1, n2, operator },
      initialState,
      finalAnswer: finalAnswerStr
    };
  }

  validateStep(
    problem: IMathProblem<DecimalData, DecimalState>,
    currentState: DecimalState,
    input: { key: string; cellId?: string }
  ): IValidationResult<DecimalState> {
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

    // Single-char target (e.g. single digit '5' or '.')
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
          feedbackMessage: isComplete ? 'ยอดเยี่ยมมาก! คำนวณทศนิยมถูกต้อง' : 'ถูกต้อง! ไปขั้นตอนต่อไป',
          autoAdvances: true
        };
      } else {
        return {
          isValid: false,
          isComplete: false,
          nextState: currentState,
          errorMessage: 'ยังไม่ถูกต้องนะ ลองตรวจดูอีกครั้ง'
        };
      }
    }

    // Multi-char target (e.g. '12', '0.12', '5.9')
    const nextVal = currentCellVal + input.key;

    // Exact match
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
        feedbackMessage: isComplete ? 'ยอดเยี่ยมมาก! คำนวณทศนิยมถูกต้อง' : 'ถูกต้อง! ไปขั้นตอนต่อไป',
        autoAdvances: true
      };
    }

    // Valid prefix (e.g. typed '1' for '12', or '0.' for '0.12')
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
        feedbackMessage: 'พิมพ์ตัวเลขถัดไป...'
      };
    }

    // Incorrect input
    return {
      isValid: false,
      isComplete: false,
      nextState: currentState,
      errorMessage: 'ยังไม่ถูกต้องนะ ลองตรวจดูอีกครั้ง'
    };
  }

  getHint(problem: IMathProblem<DecimalData, DecimalState>, currentState: DecimalState): IStepHint {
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
    problem: IMathProblem<DecimalData, DecimalState>;
    currentState: DecimalState;
    activeCellId: string | null;
    isShaking: boolean;
    onCellClick: (cellId: string) => void;
  }): React.ReactNode {
    return React.createElement(DecimalBoard, {
      num1Str: props.problem.data.n1.toString(),
      num2Str: props.problem.data.n2.toString(),
      operator: props.problem.data.operator,
      state: props.currentState,
      activeCellId: props.activeCellId,
      isShaking: props.isShaking,
      onCellClick: props.onCellClick
    });
  }
}
