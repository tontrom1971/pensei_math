import React from 'react';
import { IMathModule, IMathProblem, IValidationResult, IStepHint, DifficultyLevel } from '../../core/contracts/IMathModule';
import { AdditionSolver, AdditionState } from './engine/AdditionSolver';
import { AdditionBoard } from './components/AdditionBoard';

export interface AdditionData {
  operands: number[];
}

export class AdditionModule implements IMathModule<AdditionData, AdditionState> {
  id = 'addition';
  name = 'การบวกแนวตั้ง';
  nameEn = 'Vertical Addition';
  shortName = 'การบวก';
  shortNameEn = 'Addition';
  category = 'arithmetic' as const;
  icon = 'Plus';
  description = 'ฝึกบวกเลขแนวตั้งทีละหลัก การใส่ตัวทด และการบวกหลายจำนวน';
  descriptionEn = 'Master column addition with single/multi carries and regrouping';
  colorScheme = {
    primary: '#059669',
    light: '#ECFDF5',
    border: '#A7F3D0'
  };

  supportedLevels = [
    {
      level: 1 as DifficultyLevel,
      label: 'ระดับ 1: 2 หลัก ไม่มีการทด',
      description: 'ปูพื้นฐานการบวกตรงหลักจากหลักหน่วยไปหลักสิบ',
      example: '34 + 23'
    },
    {
      level: 2 as DifficultyLevel,
      label: 'ระดับ 2: 2 หลัก มีการทด',
      description: 'การบวกที่มีผลรวมเกิน 10 และการเขียนตัวทด',
      example: '48 + 37'
    },
    {
      level: 3 as DifficultyLevel,
      label: 'ระดับ 3: 3 หลัก มีการทดซ้ำ',
      description: 'บวกจำนวน 3 หลักที่มีการทดต่อเนื่อง',
      example: '468 + 375'
    },
    {
      level: 4 as DifficultyLevel,
      label: 'ระดับ 4: บวก 3 จำนวน',
      description: 'การบวกตัวเลข 3 แถวพร้อมกันและการทดสะสม',
      example: '145 + 289 + 372'
    }
  ];

  generateProblem(level: DifficultyLevel, custom?: Partial<AdditionData>): IMathProblem<AdditionData, AdditionState> {
    let operands: number[] = [34, 23];

    if (custom?.operands && custom.operands.length >= 2) {
      operands = custom.operands;
    } else {
      switch (level) {
        case 1: {
          // No carry: digit sum < 10 for each column
          const d1_tens = Math.floor(Math.random() * 5) + 1; // 1-5
          const d2_tens = Math.floor(Math.random() * (9 - d1_tens)) + 1;
          const d1_ones = Math.floor(Math.random() * 5) + 1;
          const d2_ones = Math.floor(Math.random() * (9 - d1_ones)) + 1;
          operands = [d1_tens * 10 + d1_ones, d2_tens * 10 + d2_ones];
          break;
        }
        case 2: {
          // 2-digit with carry in ones
          const n1 = Math.floor(Math.random() * 60) + 20; // 20-79
          const ones1 = n1 % 10;
          const ones2 = Math.floor(Math.random() * (9 - (10 - ones1))) + (10 - ones1); // ensure ones1 + ones2 >= 10
          const tens2 = Math.floor(Math.random() * 4) + 1;
          operands = [n1, tens2 * 10 + (ones2 % 10 || 5)];
          break;
        }
        case 3: {
          // 3-digit with multi carry
          const a = Math.floor(Math.random() * 500) + 250;
          const b = Math.floor(Math.random() * 400) + 180;
          operands = [a, b];
          break;
        }
        case 4: {
          // 3 operands
          const a = Math.floor(Math.random() * 300) + 120;
          const b = Math.floor(Math.random() * 300) + 120;
          const c = Math.floor(Math.random() * 300) + 120;
          operands = [a, b, c];
          break;
        }
      }
    }

    const steps = AdditionSolver.solve(operands);
    const sum = operands.reduce((a, b) => a + b, 0);

    const initialState: AdditionState = {
      operands,
      cellValues: {},
      activeStepIndex: 0,
      steps,
      isComplete: false
    };

    const problemTitle = operands.join(' + ');

    return {
      id: `add_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      moduleId: this.id,
      level,
      title: problemTitle,
      titleTh: problemTitle,
      titleEn: problemTitle,
      instruction: 'จงคำนวณผลบวกแนวตั้งทีละหลัก:',
      instructionTh: 'จงคำนวณผลบวกแนวตั้งทีละหลัก:',
      instructionEn: 'Add column by column starting from the ones place:',
      data: { operands },
      initialState,
      finalAnswer: sum
    };
  }

  validateStep(
    problem: IMathProblem<AdditionData, AdditionState>,
    currentState: AdditionState,
    input: { key: string; cellId?: string }
  ): IValidationResult<AdditionState> {
    const currentStep = currentState.steps[currentState.activeStepIndex];
    if (!currentStep) {
      return {
        isValid: true,
        isComplete: true,
        nextState: { ...currentState, isComplete: true }
      };
    }

    const isCorrect = input.key === currentStep.expectedValue;

    if (isCorrect) {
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
        feedbackMessage: isComplete ? 'ยอดเยี่ยมมาก! บวกถูกต้องครบถ้วน' : 'ถูกต้อง! คิดหลักถัดไป',
        autoAdvances: true
      };
    } else {
      return {
        isValid: false,
        isComplete: false,
        nextState: currentState,
        errorMessage: 'ยังไม่ถูกต้อง ลองนับหรือตรวจตัวทดใหม่อีกครั้งนะ'
      };
    }
  }

  getHint(problem: IMathProblem<AdditionData, AdditionState>, currentState: AdditionState): IStepHint {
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
    problem: IMathProblem<AdditionData, AdditionState>;
    currentState: AdditionState;
    activeCellId: string | null;
    isShaking: boolean;
    onCellClick: (cellId: string) => void;
  }): React.ReactNode {
    return React.createElement(AdditionBoard, {
      operands: props.problem.data.operands,
      state: props.currentState,
      activeCellId: props.activeCellId,
      isShaking: props.isShaking,
      onCellClick: props.onCellClick
    });
  }
}
