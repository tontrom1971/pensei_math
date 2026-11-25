import React from 'react';
import { IMathModule, IMathProblem, IValidationResult, IStepHint, DifficultyLevel } from '../../core/contracts/IMathModule';
import { LongDivisionSolver, LongDivisionState } from './engine/LongDivisionSolver';
import { LongDivisionBoard } from './components/LongDivisionBoard';

export interface DivisionData {
  dividend: number;
  divisor: number;
}

export class DivisionModule implements IMathModule<DivisionData, LongDivisionState> {
  id = 'division';
  name = 'การหารยาว';
  nameEn = 'Long Division';
  shortName = 'การหาร';
  shortNameEn = 'Division';
  category = 'arithmetic' as const;
  icon = 'Divide';
  description = 'ฝึกหารยาวทีละสเต็ป (หาร -> คูณ -> ลบ -> ดึงตัวเลขลงมา) และการหาเศษ';
  descriptionEn = 'The 4-step DMSB cycle: Divide, Multiply, Subtract, Bring down';
  colorScheme = {
    primary: '#10B981',
    light: '#ECFDF5',
    border: '#6EE7B7'
  };

  supportedLevels = [
    {
      level: 1 as DifficultyLevel,
      label: 'ระดับ 1: หารด้วย 1 หลัก (ลงตัว)',
      description: 'ฝึกวงรอบการหารพื้นฐาน ไม่มีเศษ',
      example: '728 ÷ 4 = 182'
    },
    {
      level: 2 as DifficultyLevel,
      label: 'ระดับ 2: หารด้วย 1 หลัก (มีเศษ)',
      description: 'เข้าใจการลบหาเศษและเศษที่เหลือในแต่ละขั้น',
      example: '875 ÷ 6 = 145 เศษ 5'
    },
    {
      level: 3 as DifficultyLevel,
      label: 'ระดับ 3: หารด้วย 2 หลัก',
      description: 'การประมาณค่าผลหารและการคูณตัวหาร 2 หลัก',
      example: '1,895 ÷ 33 = 57 เศษ 14'
    },
    {
      level: 4 as DifficultyLevel,
      label: 'ระดับ 4: จำนวนหลายหลักขั้นสูง',
      description: 'ตัวตั้ง 4-5 หลัก ท้าทายทักษะคณิตศาสตร์',
      example: '4,324 ÷ 74 = 58 เศษ 32'
    }
  ];

  generateProblem(level: DifficultyLevel, custom?: Partial<DivisionData>): IMathProblem<DivisionData, LongDivisionState> {
    let dividend = 728;
    let divisor = 4;

    if (custom?.dividend && custom?.divisor) {
      dividend = custom.dividend;
      divisor = custom.divisor;
    } else {
      switch (level) {
        case 1: {
          divisor = Math.floor(Math.random() * 6) + 3; // 3-8
          const q = Math.floor(Math.random() * 80) + 120; // 120-199
          dividend = divisor * q; // perfectly divisible
          break;
        }
        case 2: {
          divisor = Math.floor(Math.random() * 6) + 4; // 4-9
          const q = Math.floor(Math.random() * 90) + 110;
          const r = Math.floor(Math.random() * (divisor - 1)) + 1; // has remainder
          dividend = divisor * q + r;
          break;
        }
        case 3: {
          divisor = Math.floor(Math.random() * 40) + 18; // 18-57
          const q = Math.floor(Math.random() * 60) + 25;
          const r = Math.floor(Math.random() * (divisor - 1));
          dividend = divisor * q + r;
          break;
        }
        case 4: {
          divisor = Math.floor(Math.random() * 60) + 35; // 35-94
          const q = Math.floor(Math.random() * 50) + 50;
          const r = Math.floor(Math.random() * (divisor - 1));
          dividend = divisor * q + r;
          break;
        }
      }
    }

    const { steps, quotient, remainder } = LongDivisionSolver.solve(dividend, divisor);
    const initialState: LongDivisionState = {
      dividend,
      divisor,
      cellValues: {},
      activeStepIndex: 0,
      steps,
      isComplete: false,
      quotientDigits: quotient.toString().split(''),
      finalQuotient: quotient,
      finalRemainder: remainder
    };

    const problemTitle = `${dividend} ÷ ${divisor}`;

    return {
      id: `div_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      moduleId: this.id,
      level,
      title: problemTitle,
      titleTh: problemTitle,
      titleEn: problemTitle,
      instruction: 'จงคำนวณการหารยาวตามขั้นตอน:',
      instructionTh: 'จงคำนวณการหารยาวตามขั้นตอน (หาร คูณ ลบ ดึง):',
      instructionEn: 'Solve long division using the 4-step cycle (Divide, Multiply, Subtract, Bring down):',
      data: { dividend, divisor },
      initialState,
      finalAnswer: remainder > 0 ? `${quotient} เศษ ${remainder}` : `${quotient}`
    };
  }

  validateStep(
    problem: IMathProblem<DivisionData, LongDivisionState>,
    currentState: LongDivisionState,
    input: { key: string; cellId?: string }
  ): IValidationResult<LongDivisionState> {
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
        feedbackMessage: isComplete ? 'ยอดเยี่ยมมาก! การหารยาวถูกต้องครบถ้วน' : 'ถูกต้อง! ไปสเต็ปถัดไป',
        autoAdvances: true
      };
    } else {
      // Diagnostic Feedback (MJ 3B Long Division Error Detection):
      let diagnosticMessage = 'ยังไม่ถูกต้อง ลองคำนวณดูใหม่อีกครั้ง';
      const enteredNum = parseInt(input.key, 10);
      const expectedNum = parseInt(currentStep.expectedValue, 10);

      if (currentStep.stepType === 'quotient' && !isNaN(enteredNum) && !isNaN(expectedNum)) {
        const sliceVal = currentStep.sliceValue ?? 0;
        const trialProd = problem.data.divisor * enteredNum;

        if (trialProd > sliceVal) {
          diagnosticMessage = `💡 ผลหารสูงเกินไป: ${problem.data.divisor} × ${enteredNum} = ${trialProd} ซึ่งเกินกว่า ${sliceVal} (ลองลดตัวเลขลง)`;
        } else if (sliceVal - trialProd >= problem.data.divisor) {
          diagnosticMessage = `💡 ผลหารต่ำเกินไป: ${sliceVal} ลบด้วย (${problem.data.divisor} × ${enteredNum} = ${trialProd}) เหลือเศษ ${sliceVal - trialProd} ซึ่งยังมากกว่าตัวหาร ${problem.data.divisor} (ลองเพิ่มตัวเลขขึ้น)`;
        } else {
          diagnosticMessage = `💡 ตรวจสอบการประมาณผลหาร: ลองนำ ${sliceVal} ÷ ${problem.data.divisor} ดูใหม่อีกครั้ง`;
        }
      } else if (currentStep.stepType === 'difference') {
        diagnosticMessage = `💡 ข้อผิดพลาดในการลบเศษ: โปรดตรวจสอบการลบเลขในขั้นนี้อย่างละเอียด (${currentStep.instructionTh})`;
      } else if (currentStep.stepType === 'product') {
        diagnosticMessage = `💡 ข้อผิดพลาดในการคูณกลับ: โปรดตรวจสอบสูตรคูณ (${currentStep.instructionTh})`;
      }

      return {
        isValid: false,
        isComplete: false,
        nextState: currentState,
        errorMessage: diagnosticMessage
      };
    }
  }

  getHint(problem: IMathProblem<DivisionData, LongDivisionState>, currentState: LongDivisionState): IStepHint {
    const currentStep = currentState.steps[currentState.activeStepIndex];
    if (!currentStep) {
      return {
        title: 'เสร็จสิ้น',
        description: 'การหารยาวสมบูรณ์แล้ว'
      };
    }

    return {
      title: `ขั้นตอนที่ ${currentState.activeStepIndex + 1}`,
      description: currentStep.instructionTh,
      formula: currentStep.formulaTh
    };
  }

  renderBoard(props: {
    problem: IMathProblem<DivisionData, LongDivisionState>;
    currentState: LongDivisionState;
    activeCellId: string | null;
    isShaking: boolean;
    onCellClick: (cellId: string) => void;
  }): React.ReactNode {
    return React.createElement(LongDivisionBoard, {
      dividend: props.problem.data.dividend,
      divisor: props.problem.data.divisor,
      state: props.currentState,
      activeCellId: props.activeCellId,
      isShaking: props.isShaking,
      onCellClick: props.onCellClick
    });
  }
}
