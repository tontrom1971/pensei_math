// Helper GCD & LCM
export function gcd(a: number, b: number): number {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) {
    const t = b;
    b = a % b;
    a = t;
  }
  return a;
}

export function lcm(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return Math.abs((a * b) / gcd(a, b));
}

export type FractionOperator = '+' | '-' | '×' | '÷';
export type FractionMode = 'arithmetic' | 'improper_to_mixed' | 'mixed_to_improper';

export interface FractionStep {
  stepIndex: number;
  cellId: string;
  expectedValue: string;
  instructionTh: string;
  instructionEn: string;
  formulaTh: string;
  formulaEn: string;
  highlightCells?: string[];
}

export interface FractionData {
  mode: FractionMode;
  num1: number;
  den1: number;
  num2?: number;
  den2?: number;
  whole1?: number;
  whole2?: number;
  operator?: FractionOperator;
  slotIndex?: number;
}

export interface FractionState {
  data: FractionData;
  cellValues: Record<string, string>;
  activeStepIndex: number;
  steps: FractionStep[];
  isComplete: boolean;
  commonDen?: number;
  resNum?: number;
  resDen?: number;
  simpNum?: number;
  simpDen?: number;
  mixedWhole?: number;
  mixedNum?: number;
  mixedDen?: number;
  finalDisplay: string;
}

export class FractionSolver {
  /**
   * Generates step-by-step resolution for fractions covering:
   * - Both numerator and denominator
   * - Simplification to lowest terms (เศษส่วนอย่างต่ำ)
   * - Conversion of improper fractions to mixed numbers (เศษเกิน -> จำนวนคละ)
   * - Conversion of mixed numbers to improper fractions (จำนวนคละ -> เศษเกิน)
   */
  static solve(data: FractionData): {
    steps: FractionStep[];
    resNum?: number;
    resDen?: number;
    simpNum?: number;
    simpDen?: number;
    mixedWhole?: number;
    mixedNum?: number;
    mixedDen?: number;
    commonDen?: number;
    finalDisplay: string;
  } {
    const steps: FractionStep[] = [];
    let stepCounter = 0;

    // --- MODE 1: Improper Fraction to Mixed Number (แปลงเศษเกินเป็นจำนวนคละ) ---
    if (data.mode === 'improper_to_mixed') {
      const num = data.num1;
      const den = data.den1;
      const whole = Math.floor(num / den);
      const rem = num % den;

      // Step 1: Divide numerator by denominator to find whole number
      steps.push({
        stepIndex: stepCounter++,
        cellId: 'mixed_whole',
        expectedValue: whole.toString(),
        instructionTh: `นำตัวเศษ หารด้วย ตัวส่วน: ${num} ÷ ${den} = ได้จำนวนเต็ม ${whole} (เศษ ${rem})`,
        instructionEn: `Divide numerator by denominator: ${num} ÷ ${den} = whole ${whole} (rem ${rem})`,
        formulaTh: `${num} ÷ ${den} = ${whole} เศษ ${rem}`,
        formulaEn: `${num} ÷ ${den} = ${whole} rem ${rem}`
      });

      if (rem > 0) {
        // Step 2: Remainder becomes new numerator
        steps.push({
          stepIndex: stepCounter++,
          cellId: 'mixed_num',
          expectedValue: rem.toString(),
          instructionTh: `ใส่เศษที่เหลือ (${rem}) เป็นตัวเศษด้านบน`,
          instructionEn: `Place remainder (${rem}) as numerator`,
          formulaTh: `เศษ = ${rem}`,
          formulaEn: `Remainder = ${rem}`
        });

        // Step 3: Keep the same denominator
        steps.push({
          stepIndex: stepCounter++,
          cellId: 'mixed_den',
          expectedValue: den.toString(),
          instructionTh: `คงตัวส่วนเดิมไว้ คือ ${den}`,
          instructionEn: `Keep original denominator: ${den}`,
          formulaTh: `ตัวส่วน = ${den}`,
          formulaEn: `Denominator = ${den}`
        });
      }

      const finalDisplay = rem > 0 ? `${whole} ${rem}/${den}` : `${whole}`;
      return {
        steps,
        mixedWhole: whole,
        mixedNum: rem,
        mixedDen: den,
        finalDisplay
      };
    }

    // --- MODE 2: Mixed Number to Improper Fraction (แปลงจำนวนคละเป็นเศษเกิน) ---
    if (data.mode === 'mixed_to_improper') {
      const whole = data.whole1 || 1;
      const num = data.num1;
      const den = data.den1;
      const improperNum = whole * den + num;

      // Step 1: Multiply whole by denominator and add numerator
      steps.push({
        stepIndex: stepCounter++,
        cellId: 'res_num',
        expectedValue: improperNum.toString(),
        instructionTh: `หาตัวเศษ: นำ (${whole} × ${den}) + ${num} = ${improperNum}`,
        instructionEn: `Calculate numerator: (${whole} × ${den}) + ${num} = ${improperNum}`,
        formulaTh: `(${whole} × ${den}) + ${num} = ${improperNum}`,
        formulaEn: `(${whole} × ${den}) + ${num} = ${improperNum}`
      });

      // Step 2: Keep denominator
      steps.push({
        stepIndex: stepCounter++,
        cellId: 'res_den',
        expectedValue: den.toString(),
        instructionTh: `คงตัวส่วนเดิมไว้ คือ ${den}`,
        instructionEn: `Keep original denominator: ${den}`,
        formulaTh: `ตัวส่วน = ${den}`,
        formulaEn: `Denominator = ${den}`
      });

      const finalDisplay = `${improperNum}/${den}`;
      return {
        steps,
        resNum: improperNum,
        resDen: den,
        finalDisplay
      };
    }

    // --- MODE 3: Arithmetic Operations (+, -, ×, ÷) ---
    const { num1, den1, num2 = 1, den2 = 1, operator = '+' } = data;
    let resNum = 0;
    let resDen = 1;
    let commonDen: number | undefined;

    if (operator === '+' || operator === '-') {
      if (den1 === den2) {
        // Same Denominator
        commonDen = den1;
        resDen = den1;
        resNum = operator === '+' ? num1 + num2 : num1 - num2;

        steps.push({
          stepIndex: stepCounter++,
          cellId: 'res_num',
          expectedValue: resNum.toString(),
          instructionTh: `ตัวส่วนเท่ากัน (${den1}) นำตัวเศษมา${operator === '+' ? 'บวก' : 'ลบ'}กัน: ${num1} ${operator} ${num2} = ${resNum}`,
          instructionEn: `Same denominator (${den1}): calculate numerators ${num1} ${operator} ${num2} = ${resNum}`,
          formulaTh: `${num1} ${operator} ${num2} = ${resNum}`,
          formulaEn: `${num1} ${operator} ${num2} = ${resNum}`
        });

        steps.push({
          stepIndex: stepCounter++,
          cellId: 'res_den',
          expectedValue: resDen.toString(),
          instructionTh: `ใส่ตัวส่วนเดิม คือ ${resDen}`,
          instructionEn: `Enter denominator: ${resDen}`,
          formulaTh: `ตัวส่วน = ${resDen}`,
          formulaEn: `Denominator = ${resDen}`
        });
      } else {
        // Unlike Denominators: Find LCM
        commonDen = lcm(den1, den2);
        const m1 = commonDen / den1;
        const m2 = commonDen / den2;
        const adjNum1 = num1 * m1;
        const adjNum2 = num2 * m2;

        steps.push({
          stepIndex: stepCounter++,
          cellId: 'lcm_den',
          expectedValue: commonDen.toString(),
          instructionTh: `หา ค.ร.น. ของตัวส่วน ${den1} และ ${den2} เพื่อทำส่วนให้เท่ากัน`,
          instructionEn: `Find LCM of ${den1} and ${den2} for common denominator`,
          formulaTh: `ค.ร.น.(${den1}, ${den2}) = ${commonDen}`,
          formulaEn: `LCM(${den1}, ${den2}) = ${commonDen}`
        });

        steps.push({
          stepIndex: stepCounter++,
          cellId: 'adj_num1',
          expectedValue: adjNum1.toString(),
          instructionTh: `ปรับเศษส่วนที่ 1: ${num1} × ${m1} = ${adjNum1}`,
          instructionEn: `Adjust fraction 1: ${num1} × ${m1} = ${adjNum1}`,
          formulaTh: `${num1} × ${m1} = ${adjNum1}`,
          formulaEn: `${num1} × ${m1} = ${adjNum1}`
        });

        steps.push({
          stepIndex: stepCounter++,
          cellId: 'adj_num2',
          expectedValue: adjNum2.toString(),
          instructionTh: `ปรับเศษส่วนที่ 2: ${num2} × ${m2} = ${adjNum2}`,
          instructionEn: `Adjust fraction 2: ${num2} × ${m2} = ${adjNum2}`,
          formulaTh: `${num2} × ${m2} = ${adjNum2}`,
          formulaEn: `${num2} × ${m2} = ${adjNum2}`
        });

        resNum = operator === '+' ? adjNum1 + adjNum2 : adjNum1 - adjNum2;
        resDen = commonDen;

        steps.push({
          stepIndex: stepCounter++,
          cellId: 'res_num',
          expectedValue: resNum.toString(),
          instructionTh: `นำตัวเศษใหม่มา${operator === '+' ? 'บวก' : 'ลบ'}กัน: ${adjNum1} ${operator} ${adjNum2} = ${resNum}`,
          instructionEn: `Combine numerators: ${adjNum1} ${operator} ${adjNum2} = ${resNum}`,
          formulaTh: `${adjNum1} ${operator} ${adjNum2} = ${resNum}`,
          formulaEn: `${adjNum1} ${operator} ${adjNum2} = ${resNum}`
        });

        steps.push({
          stepIndex: stepCounter++,
          cellId: 'res_den',
          expectedValue: resDen.toString(),
          instructionTh: `ใส่ตัวส่วนร่วม คือ ${resDen}`,
          instructionEn: `Enter common denominator: ${resDen}`,
          formulaTh: `ตัวส่วน = ${resDen}`,
          formulaEn: `Denominator = ${resDen}`
        });
      }
    } else if (operator === '×') {
      resNum = num1 * num2;
      resDen = den1 * den2;

      steps.push({
        stepIndex: stepCounter++,
        cellId: 'res_num',
        expectedValue: resNum.toString(),
        instructionTh: `คูณตัวเศษด้วยตัวเศษ: ${num1} × ${num2} = ${resNum}`,
        instructionEn: `Multiply numerators: ${num1} × ${num2} = ${resNum}`,
        formulaTh: `${num1} × ${num2} = ${resNum}`,
        formulaEn: `${num1} × ${num2} = ${resNum}`
      });

      steps.push({
        stepIndex: stepCounter++,
        cellId: 'res_den',
        expectedValue: resDen.toString(),
        instructionTh: `คูณตัวส่วนด้วยตัวส่วน: ${den1} × ${den2} = ${resDen}`,
        instructionEn: `Multiply denominators: ${den1} × ${den2} = ${resDen}`,
        formulaTh: `${den1} × ${den2} = ${resDen}`,
        formulaEn: `${den1} × ${den2} = ${resDen}`
      });
    } else if (operator === '÷') {
      // Invert divisor fraction
      steps.push({
        stepIndex: stepCounter++,
        cellId: 'recip_num',
        expectedValue: den2.toString(),
        instructionTh: `เปลี่ยนหารเป็นคูณ แล้วกลับเศษเป็นส่วน: สลับ ${den2} ขึ้นมาเป็นตัวเศษ`,
        instructionEn: `Keep, Change, Flip: invert divisor fraction, put ${den2} as numerator`,
        formulaTh: `ตัวเศษใหม่ = ${den2}`,
        formulaEn: `New numerator = ${den2}`
      });

      steps.push({
        stepIndex: stepCounter++,
        cellId: 'recip_den',
        expectedValue: num2.toString(),
        instructionTh: `สลับ ${num2} ลงไปเป็นตัวส่วน`,
        instructionEn: `Put ${num2} as denominator`,
        formulaTh: `ตัวส่วนใหม่ = ${num2}`,
        formulaEn: `New denominator = ${num2}`
      });

      resNum = num1 * den2;
      resDen = den1 * num2;

      steps.push({
        stepIndex: stepCounter++,
        cellId: 'res_num',
        expectedValue: resNum.toString(),
        instructionTh: `คูณตัวเศษ: ${num1} × ${den2} = ${resNum}`,
        instructionEn: `Multiply numerators: ${num1} × ${den2} = ${resNum}`,
        formulaTh: `${num1} × ${den2} = ${resNum}`,
        formulaEn: `${num1} × ${den2} = ${resNum}`
      });

      steps.push({
        stepIndex: stepCounter++,
        cellId: 'res_den',
        expectedValue: resDen.toString(),
        instructionTh: `คูณตัวส่วน: ${den1} × ${num2} = ${resDen}`,
        instructionEn: `Multiply denominators: ${den1} × ${num2} = ${resDen}`,
        formulaTh: `${den1} × ${num2} = ${resDen}`,
        formulaEn: `${den1} × ${num2} = ${resDen}`
      });
    }

    // Step B: Simplification (เศษส่วนอย่างต่ำ)
    const g = gcd(resNum, resDen);
    let workingNum = resNum;
    let workingDen = resDen;
    let simpNum: number | undefined;
    let simpDen: number | undefined;

    if (g > 1 && resNum > 0) {
      simpNum = resNum / g;
      simpDen = resDen / g;
      workingNum = simpNum;
      workingDen = simpDen;

      steps.push({
        stepIndex: stepCounter++,
        cellId: 'simp_num',
        expectedValue: simpNum.toString(),
        instructionTh: `ตัดทอนเป็นเศษส่วนอย่างต่ำ (หารด้วย ห.ร.ม. คือ ${g}): ${resNum} ÷ ${g} = ${simpNum}`,
        instructionEn: `Reduce to simplest form (divide by GCD ${g}): ${resNum} ÷ ${g} = ${simpNum}`,
        formulaTh: `${resNum} ÷ ${g} = ${simpNum}`,
        formulaEn: `${resNum} ÷ ${g} = ${simpNum}`
      });

      steps.push({
        stepIndex: stepCounter++,
        cellId: 'simp_den',
        expectedValue: simpDen.toString(),
        instructionTh: `ตัดทอนตัวส่วน: ${resDen} ÷ ${g} = ${simpDen}`,
        instructionEn: `Reduce denominator: ${resDen} ÷ ${g} = ${simpDen}`,
        formulaTh: `${resDen} ÷ ${g} = ${simpDen}`,
        formulaEn: `${resDen} ÷ ${g} = ${simpDen}`
      });
    }

    // Step C: Improper Fraction to Mixed Number (แปลงเศษเกินเป็นจำนวนคละ)
    let mixedWhole: number | undefined;
    let mixedNum: number | undefined;
    let mixedDen: number | undefined;

    if (workingNum > workingDen && workingDen > 1) {
      mixedWhole = Math.floor(workingNum / workingDen);
      mixedNum = workingNum % workingDen;
      mixedDen = workingDen;

      steps.push({
        stepIndex: stepCounter++,
        cellId: 'mixed_whole',
        expectedValue: mixedWhole.toString(),
        instructionTh: `เนื่องจากเป็นเศษเกิน ให้แปลงเป็นจำนวนคละ: ${workingNum} ÷ ${workingDen} = ได้จำนวนเต็ม ${mixedWhole}`,
        instructionEn: `Improper fraction: convert to mixed number. Whole = ${workingNum} ÷ ${workingDen} = ${mixedWhole}`,
        formulaTh: `${workingNum} ÷ ${workingDen} = ${mixedWhole} เศษ ${mixedNum}`,
        formulaEn: `${workingNum} ÷ ${workingDen} = ${mixedWhole} rem ${mixedNum}`
      });

      if (mixedNum > 0) {
        steps.push({
          stepIndex: stepCounter++,
          cellId: 'mixed_num',
          expectedValue: mixedNum.toString(),
          instructionTh: `ใส่เศษที่เหลือ (${mixedNum}) ที่ตัวเศษ`,
          instructionEn: `Enter remainder (${mixedNum}) as numerator`,
          formulaTh: `เศษ = ${mixedNum}`,
          formulaEn: `Remainder = ${mixedNum}`
        });

        steps.push({
          stepIndex: stepCounter++,
          cellId: 'mixed_den',
          expectedValue: mixedDen.toString(),
          instructionTh: `ใส่ตัวส่วนเดิม (${mixedDen})`,
          instructionEn: `Enter denominator (${mixedDen})`,
          formulaTh: `ตัวส่วน = ${mixedDen}`,
          formulaEn: `Denominator = ${mixedDen}`
        });
      }
    }

    // Determine final display string
    let finalDisplay = `${workingNum}/${workingDen}`;
    if (mixedWhole !== undefined) {
      finalDisplay = mixedNum && mixedNum > 0 ? `${mixedWhole} ${mixedNum}/${mixedDen}` : `${mixedWhole}`;
    }

    return {
      steps,
      resNum,
      resDen,
      simpNum,
      simpDen,
      mixedWhole,
      mixedNum,
      mixedDen,
      commonDen,
      finalDisplay
    };
  }
}
