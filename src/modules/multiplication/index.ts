import React from 'react';
import { IMathModule, IMathProblem, IValidationResult, IStepHint, DifficultyLevel } from '../../core/contracts/IMathModule';
import { MultiplicationSolver, MultiplicationState } from './engine/MultiplicationSolver';
import { MultiplicationBoard } from './components/MultiplicationBoard';

export interface MultiplicationData {
  multiplicand: number;
  multiplier: number;
}

export class MultiplicationModule implements IMathModule<MultiplicationData, MultiplicationState> {
  id = 'multiplication';
  name = 'การคูณแนวตั้ง';
  nameEn = 'Vertical Multiplication';
  shortName = 'การคูณ';
  shortNameEn = 'Multiplication';
  category = 'arithmetic' as const;
  icon = 'Multiply';
  description = 'ฝึกคูณเลขแนวตั้งทีละหลัก การใส่ตัวทด และการบวกผลคูณย่อย';
  descriptionEn = 'Step-by-step partial products, carry boxes, and multi-digit multiplication';
  colorScheme = {
    primary: '#1C75BC',
    light: '#E0F2FE',
    border: '#7DD3FC'
  };

  supportedLevels = [
    {
      level: 1 as DifficultyLevel,
      label: 'ระดับ 1: 2 หลัก × 1 หลัก',
      description: 'ปูพื้นฐานการคูณทีละหลักและการทด',
      example: '34 × 6'
    },
    {
      level: 2 as DifficultyLevel,
      label: 'ระดับ 2: 2 หลัก × 2 หลัก',
      description: 'การคูณสองแถวและการบวกผลลัพธ์ย่อย',
      example: '45 × 23'
    },
    {
      level: 3 as DifficultyLevel,
      label: 'ระดับ 3: 3 หลัก × 2 หลัก',
      description: 'การคูณจำนวนหลายหลักและตัวทดซ้อน',
      example: '456 × 34'
    },
    {
      level: 4 as DifficultyLevel,
      label: 'ระดับ 4: ท้าทายพิเศษ',
      description: 'โจทย์ผสมตัวเลข 0 และการทดหลายตำแหน่ง',
      example: '508 × 76'
    }
  ];

  generateProblem(level: DifficultyLevel, custom?: Partial<MultiplicationData>): IMathProblem<MultiplicationData, MultiplicationState> {
    let multiplicand = 32;
    let multiplier = 4;

    if (custom?.multiplicand && custom?.multiplier) {
      multiplicand = custom.multiplicand;
      multiplier = custom.multiplier;
    } else {
      switch (level) {
        case 1:
          multiplicand = Math.floor(Math.random() * 70) + 20; // 20-89
          multiplier = Math.floor(Math.random() * 7) + 3; // 3-9
          break;
        case 2:
          multiplicand = Math.floor(Math.random() * 60) + 25; // 25-84
          multiplier = Math.floor(Math.random() * 50) + 14; // 14-63
          break;
        case 3:
          multiplicand = Math.floor(Math.random() * 600) + 150; // 150-749
          multiplier = Math.floor(Math.random() * 70) + 20; // 20-89
          break;
        case 4:
          multiplicand = (Math.floor(Math.random() * 8) + 2) * 100 + (Math.floor(Math.random() * 9) + 1); // e.g. 508, 703
          multiplier = Math.floor(Math.random() * 80) + 19;
          break;
      }
    }

    const steps = MultiplicationSolver.solve(multiplicand, multiplier);
    const initialState: MultiplicationState = {
      multiplicand,
      multiplier,
      cellValues: {},
      activeStepIndex: 0,
      steps,
      isComplete: false
    };

    const problemTitle = `${multiplicand} × ${multiplier}`;

    return {
      id: `mul_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      moduleId: this.id,
      level,
      title: problemTitle,
      titleTh: problemTitle,
      titleEn: problemTitle,
      instruction: 'จงคำนวณการคูณแนวตั้งทีละหลัก:',
      instructionTh: 'จงคำนวณการคูณแนวตั้งทีละหลัก:',
      instructionEn: 'Multiply column by column starting from the ones place:',
      data: { multiplicand, multiplier },
      initialState,
      finalAnswer: multiplicand * multiplier
    };
  }

  validateStep(
    problem: IMathProblem<MultiplicationData, MultiplicationState>,
    currentState: MultiplicationState,
    input: { key: string; cellId?: string }
  ): IValidationResult<MultiplicationState> {
    const currentStep = currentState.steps[currentState.activeStepIndex];
    if (!currentStep) {
      return {
        isValid: true,
        isComplete: true,
        nextState: { ...currentState, isComplete: true }
      };
    }

    // Check if input matches expected digit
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
        feedbackMessage: isComplete ? 'ยอดเยี่ยมมาก! คำนวณถูกต้องครบถ้วน' : 'ถูกต้อง! ไปขั้นตอนถัดไป',
        autoAdvances: true
      };
    } else {
      // Diagnostic Feedback (MJ 3B Multi-digit Multiplication Alignment & Carries):
      let diagnosticMessage = 'ยังไม่ถูกต้อง ลองใหม่อีกครั้งนะ';

      if (currentStep.cellId === 'p2_col0' && currentStep.expectedValue === '0') {
        diagnosticMessage = '💡 อย่าลืมเติม 0: เมื่อเริ่มคูณด้วยตัวคูณหลักสิบ จะต้องเติม 0 ในหลักหน่วยของแถวที่สองเสมอนะครับ';
      } else if (currentStep.cellId.startsWith('carry')) {
        diagnosticMessage = `💡 ตรวจสอบตัวทด: ตัวทดเกิดจากหลักสิบของผลคูณขั้นก่อนหน้า (${currentStep.instructionTh})`;
      } else if (currentStep.cellId.startsWith('sum_')) {
        diagnosticMessage = `💡 ตรวจสอบการบวกผลคูณย่อย: บวกตัวเลขในหลักนี้จากแถวที่ 1 และ 2 (${currentStep.instructionTh})`;
      } else {
        diagnosticMessage = `💡 ตรวจสอบผลคูณ: ${currentStep.instructionTh}`;
      }

      return {
        isValid: false,
        isComplete: false,
        nextState: currentState,
        errorMessage: diagnosticMessage
      };
    }
  }

  getHint(problem: IMathProblem<MultiplicationData, MultiplicationState>, currentState: MultiplicationState): IStepHint {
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
    problem: IMathProblem<MultiplicationData, MultiplicationState>;
    currentState: MultiplicationState;
    activeCellId: string | null;
    isShaking: boolean;
    onCellClick: (cellId: string) => void;
  }): React.ReactNode {
    return React.createElement(MultiplicationBoard, {
      multiplicand: props.problem.data.multiplicand,
      multiplier: props.problem.data.multiplier,
      state: props.currentState,
      activeCellId: props.activeCellId,
      isShaking: props.isShaking,
      onCellClick: props.onCellClick
    });
  }
}
