import React from 'react';
import { IMathModule, IMathProblem, IValidationResult, IStepHint, DifficultyLevel } from '../../core/contracts/IMathModule';
import { FractionSolver, FractionState, FractionData, FractionOperator, FractionMode } from './engine/FractionSolver';
import { FractionBoard } from './components/FractionBoard';

export class FractionModule implements IMathModule<FractionData, FractionState> {
  id = 'fractions';
  name = 'เศษส่วน';
  nameEn = 'Fractions';
  shortName = 'เศษส่วน';
  shortNameEn = 'Fractions';
  category = 'fractions' as const;
  icon = 'Divide';
  description = 'การบวกลบคูณหารเศษส่วน เศษเกิน เศษส่วนอย่างต่ำ และจำนวนคละ';
  descriptionEn = 'Fraction operations, improper fractions, mixed numbers, and simplifying';
  colorScheme = {
    primary: '#F59E0B',
    light: '#FEF3C7',
    border: '#FCD34D'
  };

  supportedLevels = [
    {
      level: 1 as DifficultyLevel,
      label: 'ระดับ 1: บวก-ลบ และทอนเป็นเศษส่วนอย่างต่ำ',
      description: 'ตอบทั้งตัวเศษและตัวส่วน พร้อมฝึกตัดทอนเป็นเศษส่วนอย่างต่ำ',
      example: '2/8 + 4/8 = 6/8 = 3/4'
    },
    {
      level: 2 as DifficultyLevel,
      label: 'ระดับ 2: เศษเกินและจำนวนคละ',
      description: 'ฝึกแปลงเศษเกินเป็นจำนวนคละ และแปลงจำนวนคละเป็นเศษเกิน',
      example: '11/4 = 2 3/4 หรือ 2 3/5 = 13/5'
    },
    {
      level: 3 as DifficultyLevel,
      label: 'ระดับ 3: ตัวส่วนไม่เท่ากัน (ค.ร.น.)',
      description: 'หา ค.ร.น. ปรับตัวส่วน และตอบคำตอบสุดท้ายเป็นจำนวนคละ',
      example: '3/4 + 2/3 = 17/12 = 1 5/12'
    },
    {
      level: 4 as DifficultyLevel,
      label: 'ระดับ 4: การคูณและการหารเศษส่วน',
      description: 'คูณเศษและส่วน หารด้วยการกลับเศษเป็นส่วน และตัดทอนอย่างต่ำ',
      example: '5/6 × 4/3 = 20/18 = 10/9 = 1 1/9'
    }
  ];

  generateProblem(level: DifficultyLevel, custom?: Partial<FractionData>): IMathProblem<FractionData, FractionState> {
    let mode: FractionMode = 'arithmetic';
    let num1 = 1;
    let den1 = 4;
    let num2: number | undefined = 2;
    let den2: number | undefined = 4;
    let whole1: number | undefined = undefined;
    let operator: FractionOperator = '+';

    if (custom?.mode) {
      mode = custom.mode;
      num1 = custom.num1 || 1;
      den1 = custom.den1 || 4;
      num2 = custom.num2;
      den2 = custom.den2;
      whole1 = custom.whole1;
      operator = custom.operator || '+';
    } else {
      switch (level) {
        case 1: {
          // Same denominators: Progression from no simplification -> simplification -> subtraction -> multi-step
          mode = 'arithmetic';
          const slot = custom?.slotIndex ?? Math.floor(Math.random() * 5);
          if (slot === 0) {
            // Q1: Very simple addition, no simplification needed (e.g. 1/5 + 2/5 = 3/5)
            den1 = [5, 7, 9][Math.floor(Math.random() * 3)];
            den2 = den1;
            operator = '+';
            num1 = 1;
            num2 = 2;
          } else if (slot === 1) {
            // Q2: Addition with simplification (e.g. 1/6 + 2/6 = 3/6 = 1/2)
            den1 = [6, 8, 10][Math.floor(Math.random() * 3)];
            den2 = den1;
            operator = '+';
            num1 = 1;
            num2 = den1 === 6 ? 2 : den1 === 8 ? 3 : 3;
          } else if (slot === 2) {
            // Q3: Simple subtraction (e.g. 4/5 - 2/5 = 2/5)
            den1 = [5, 7, 8][Math.floor(Math.random() * 3)];
            den2 = den1;
            operator = '-';
            num1 = den1 - 1;
            num2 = 2;
          } else if (slot === 3) {
            // Q4: Subtraction with simplification (e.g. 5/8 - 1/8 = 4/8 = 1/2)
            den1 = [8, 10, 12][Math.floor(Math.random() * 3)];
            den2 = den1;
            operator = '-';
            num1 = den1 === 8 ? 5 : den1 === 10 ? 7 : 7;
            num2 = 1;
          } else {
            // Q5: Denominator 12 with simplification (e.g. 7/12 + 3/12 = 10/12 = 5/6)
            den1 = 12;
            den2 = 12;
            operator = '+';
            num1 = 7;
            num2 = 3;
          }
          break;
        }

        case 2: {
          // Improper to Mixed & Mixed to Improper: Progressive difficulty
          const slot = custom?.slotIndex ?? Math.floor(Math.random() * 5);
          if (slot === 0) {
            // Q1: Gentle improper to mixed with small numbers (e.g. 5/3 = 1 2/3)
            mode = 'improper_to_mixed';
            den1 = 3;
            num1 = 5;
            num2 = undefined;
            den2 = undefined;
          } else if (slot === 1) {
            // Q2: Improper to mixed with whole number 2 (e.g. 11/4 = 2 3/4)
            mode = 'improper_to_mixed';
            den1 = 4;
            num1 = 11;
            num2 = undefined;
            den2 = undefined;
          } else if (slot === 2) {
            // Q3: Mixed to improper with whole number 1 (e.g. 1 2/5 = 7/5)
            mode = 'mixed_to_improper';
            whole1 = 1;
            den1 = 5;
            num1 = 2;
            num2 = undefined;
            den2 = undefined;
          } else if (slot === 3) {
            // Q4: Mixed to improper with whole number 2 or 3 (e.g. 2 3/4 = 11/4)
            mode = 'mixed_to_improper';
            whole1 = 2;
            den1 = 4;
            num1 = 3;
            num2 = undefined;
            den2 = undefined;
          } else {
            // Q5: Challenge improper to mixed with larger numbers (e.g. 17/5 = 3 2/5)
            mode = 'improper_to_mixed';
            den1 = 5;
            num1 = 17;
            num2 = undefined;
            den2 = undefined;
          }
          break;
        }

        case 3: {
          // Unlike denominators (LCM) with progressive LCM complexity
          mode = 'arithmetic';
          operator = '+';
          const slot = custom?.slotIndex ?? Math.floor(Math.random() * 5);
          if (slot === 0) {
            // Q1: One denominator is a multiple of the other (e.g. 1/2 + 1/4 = 3/4)
            den1 = 2;
            den2 = 4;
            num1 = 1;
            num2 = 1;
          } else if (slot === 1) {
            // Q2: Friendly coprimes (e.g. 1/2 + 1/3 = 5/6)
            den1 = 2;
            den2 = 3;
            num1 = 1;
            num2 = 1;
          } else if (slot === 2) {
            // Q3: Sum exceeds 1 -> improper fraction -> mixed number (e.g. 2/3 + 3/4 = 17/12 = 1 5/12)
            den1 = 3;
            den2 = 4;
            num1 = 2;
            num2 = 3;
          } else if (slot === 3) {
            // Q4: LCM is not simply product (e.g. 4 and 6, LCM = 12: 3/4 + 5/6 = 19/12 = 1 7/12)
            den1 = 4;
            den2 = 6;
            num1 = 3;
            num2 = 5;
          } else {
            // Q5: Challenge coprime denominators with larger LCM (e.g. 4/5 + 5/6 = 49/30 = 1 19/30)
            den1 = 5;
            den2 = 6;
            num1 = 4;
            num2 = 5;
          }
          break;
        }

        case 4: {
          // Level 4 Didactic Progression: Easy Multiplication -> Cross Cancellation -> Mixed Number Multiplication -> Basic Division -> Multi-step Division
          mode = 'arithmetic';
          const slot = custom?.slotIndex ?? Math.floor(Math.random() * 5);

          switch (slot) {
            case 0: {
              // Q1 (Easiest): Gentle proper fraction multiplication with small numbers, no complicated simplification
              // Concept: "เศษคูณเศษ ส่วนคูณส่วน"
              operator = '×';
              const smallPairs = [
                { n1: 1, d1: 2, n2: 3, d2: 5 }, // 3/10
                { n1: 2, d1: 3, n2: 1, d2: 5 }, // 2/15
                { n1: 1, d1: 3, n2: 2, d2: 7 }, // 2/21
                { n1: 3, d1: 4, n2: 1, d2: 5 }, // 3/20
                { n1: 1, d1: 4, n2: 3, d2: 5 }  // 3/20
              ];
              const p = smallPairs[Math.floor(Math.random() * smallPairs.length)];
              num1 = p.n1;
              den1 = p.d1;
              num2 = p.n2;
              den2 = p.d2;
              break;
            }

            case 1: {
              // Q2 (Easy-Moderate): Multiplication with cross-cancellation (ตัดทอนได้ลงตัว)
              // Concept: Simplifying before or after multiplying
              operator = '×';
              const cancelPairs = [
                { n1: 2, d1: 3, n2: 3, d2: 4 }, // 6/12 = 1/2
                { n1: 3, d1: 5, n2: 5, d2: 6 }, // 15/30 = 1/2
                { n1: 2, d1: 5, n2: 5, d2: 8 }, // 10/40 = 1/4
                { n1: 3, d1: 4, n2: 2, d2: 3 }, // 6/12 = 1/2
                { n1: 4, d1: 7, n2: 7, d2: 8 }  // 28/56 = 1/2
              ];
              const p = cancelPairs[Math.floor(Math.random() * cancelPairs.length)];
              num1 = p.n1;
              den1 = p.d1;
              num2 = p.n2;
              den2 = p.d2;
              break;
            }

            case 2: {
              // Q3 (Moderate): Multiplication yielding an improper fraction -> mixed number
              // Concept: Multiplying and converting improper fraction to mixed number
              operator = '×';
              const mixedMulPairs = [
                { n1: 4, d1: 3, n2: 5, d2: 2 }, // 20/6 = 10/3 = 3 1/3
                { n1: 3, d1: 2, n2: 5, d2: 4 }, // 15/8 = 1 7/8
                { n1: 5, d1: 3, n2: 4, d2: 3 }, // 20/9 = 2 2/9
                { n1: 3, d1: 2, n2: 4, d2: 5 }, // 12/10 = 6/5 = 1 1/5
                { n1: 5, d1: 4, n2: 3, d2: 2 }  // 15/8 = 1 7/8
              ];
              const p = mixedMulPairs[Math.floor(Math.random() * mixedMulPairs.length)];
              num1 = p.n1;
              den1 = p.d1;
              num2 = p.n2;
              den2 = p.d2;
              break;
            }

            case 3: {
              // Q4 (Upper-Moderate): Basic Fraction Division (Invert and Multiply)
              // Concept: "เปลี่ยนหารเป็นคูณ แล้วกลับเศษเป็นส่วน"
              operator = '÷';
              const basicDivPairs = [
                { n1: 2, d1: 3, n2: 1, d2: 2 }, // 2/3 ÷ 1/2 = 2/3 × 2/1 = 4/3 = 1 1/3
                { n1: 3, d1: 5, n2: 2, d2: 3 }, // 3/5 ÷ 2/3 = 3/5 × 3/2 = 9/10
                { n1: 1, d1: 2, n2: 3, d2: 4 }, // 1/2 ÷ 3/4 = 1/2 × 4/3 = 4/6 = 2/3
                { n1: 3, d1: 4, n2: 2, d2: 5 }, // 3/4 ÷ 2/5 = 3/4 × 5/2 = 15/8 = 1 7/8
                { n1: 2, d1: 5, n2: 1, d2: 3 }  // 2/5 ÷ 1/3 = 2/5 × 3/1 = 6/5 = 1 1/5
              ];
              const p = basicDivPairs[Math.floor(Math.random() * basicDivPairs.length)];
              num1 = p.n1;
              den1 = p.d1;
              num2 = p.n2;
              den2 = p.d2;
              break;
            }

            case 4:
            default: {
              // Q5 (Challenge / Stretch): Advanced Division with Reciprocal + Simplification + Mixed Number
              // Concept: Multi-step division, cancellation, and mixed number output
              operator = '÷';
              const advDivPairs = [
                { n1: 5, d1: 6, n2: 2, d2: 3 }, // 5/6 ÷ 2/3 = 5/6 × 3/2 = 15/12 = 5/4 = 1 1/4
                { n1: 7, d1: 4, n2: 3, d2: 2 }, // 7/4 ÷ 3/2 = 7/4 × 2/3 = 14/12 = 7/6 = 1 1/6
                { n1: 8, d1: 5, n2: 4, d2: 3 }, // 8/5 ÷ 4/3 = 8/5 × 3/4 = 24/20 = 6/5 = 1 1/5
                { n1: 9, d1: 4, n2: 3, d2: 2 }, // 9/4 ÷ 3/2 = 9/4 × 2/3 = 18/12 = 3/2 = 1 1/2
                { n1: 6, d1: 5, n2: 3, d2: 4 }  // 6/5 ÷ 3/4 = 6/5 × 4/3 = 24/15 = 8/5 = 1 3/5
              ];
              const p = advDivPairs[Math.floor(Math.random() * advDivPairs.length)];
              num1 = p.n1;
              den1 = p.d1;
              num2 = p.n2;
              den2 = p.d2;
              break;
            }
          }
          break;
        }
      }
    }

    const data: FractionData = {
      mode,
      num1,
      den1,
      num2,
      den2,
      whole1,
      operator
    };

    const solution = FractionSolver.solve(data);

    const initialState: FractionState = {
      data,
      cellValues: {},
      activeStepIndex: 0,
      steps: solution.steps,
      isComplete: false,
      commonDen: solution.commonDen,
      resNum: solution.resNum,
      resDen: solution.resDen,
      simpNum: solution.simpNum,
      simpDen: solution.simpDen,
      mixedWhole: solution.mixedWhole,
      mixedNum: solution.mixedNum,
      mixedDen: solution.mixedDen,
      finalDisplay: solution.finalDisplay
    };

    let title = `${num1}/${den1} ${operator} ${num2}/${den2}`;
    let titleTh = title;
    let titleEn = title;
    let instructionTh = 'จงคำนวณเศษส่วนและตอบทั้งเศษและส่วน:';
    let instructionEn = 'Calculate the fraction and enter both numerator and denominator:';

    if (mode === 'improper_to_mixed') {
      title = `${num1}/${den1} -> จำนวนคละ`;
      titleTh = `${num1}/${den1} ➔ แปลงเป็นจำนวนคละ`;
      titleEn = `${num1}/${den1} ➔ Convert to mixed number`;
      instructionTh = 'แปลงเศษเกินเป็นจำนวนคละ (จำนวนเต็ม เศษ ส่วน):';
      instructionEn = 'Convert improper fraction to mixed number (whole, numerator, denominator):';
    } else if (mode === 'mixed_to_improper') {
      title = `${whole1} ${num1}/${den1} -> เศษเกิน`;
      titleTh = `${whole1} ${num1}/${den1} ➔ แปลงเป็นเศษเกิน`;
      titleEn = `${whole1} ${num1}/${den1} ➔ Convert to improper fraction`;
      instructionTh = 'แปลงจำนวนคละเป็นเศษเกิน:';
      instructionEn = 'Convert mixed number to improper fraction:';
    }

    return {
      id: `frac_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      moduleId: this.id,
      level,
      title,
      titleTh,
      titleEn,
      instruction: instructionTh,
      instructionTh,
      instructionEn,
      data,
      initialState,
      finalAnswer: solution.finalDisplay
    };
  }

  validateStep(
    problem: IMathProblem<FractionData, FractionState>,
    currentState: FractionState,
    input: { key: string; cellId?: string }
  ): IValidationResult<FractionState> {
    const currentStep = currentState.steps[currentState.activeStepIndex];
    if (!currentStep) {
      return {
        isValid: true,
        isComplete: true,
        nextState: { ...currentState, isComplete: true }
      };
    }

    // Handle Backspace
    if (input.key === 'Backspace' || input.key === 'DEL') {
      const currentVal = currentState.cellValues[currentStep.cellId] || '';
      const newVal = currentVal.slice(0, -1);
      return {
        isValid: true,
        isComplete: false,
        nextState: {
          ...currentState,
          cellValues: {
            ...currentState.cellValues,
            [currentStep.cellId]: newVal
          }
        }
      };
    }

    // Support multi-digit input (e.g. 12, 17, 24)
    const currentVal = currentState.cellValues[currentStep.cellId] || '';
    const nextVal = currentVal + input.key;
    const targetVal = currentStep.expectedValue;

    if (nextVal === targetVal) {
      // Completed current cell!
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
        feedbackMessage: isComplete ? 'ยอดเยี่ยมมาก! คำนวณเศษส่วนถูกต้องครบถ้วน' : 'ถูกต้อง! ใส่ค่าในช่องถัดไป',
        autoAdvances: true
      };
    } else if (targetVal.startsWith(nextVal)) {
      // Valid prefix (e.g. target="12", nextVal="1")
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
    } else {
      // Incorrect input
      return {
        isValid: false,
        isComplete: false,
        nextState: currentState,
        errorMessage: 'ยังไม่ถูกต้องนะ ลองคำนวณใหม่อีกครั้ง'
      };
    }
  }

  getHint(problem: IMathProblem<FractionData, FractionState>, currentState: FractionState): IStepHint {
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
    problem: IMathProblem<FractionData, FractionState>;
    currentState: FractionState;
    activeCellId: string | null;
    isShaking: boolean;
    onCellClick: (cellId: string) => void;
  }): React.ReactNode {
    return React.createElement(FractionBoard, {
      data: props.currentState.data,
      state: props.currentState,
      activeCellId: props.activeCellId,
      isShaking: props.isShaking,
      onCellClick: props.onCellClick
    });
  }
}
