export type DecimalOperator = '+' | '-' | '×' | '÷';

export interface DecimalStep {
  stepIndex: number;
  cellId: string;
  expectedValue: string;
  instructionTh: string;
  formulaTh: string;
  highlightCells?: string[];
}

export interface DecimalState {
  num1Str: string;
  num2Str: string;
  operator: DecimalOperator;
  cellValues: Record<string, string>;
  activeStepIndex: number;
  steps: DecimalStep[];
  isComplete: boolean;
  finalAnswerStr: string;
  alignedCols: number;
  decPointIndex: number; // column where decimal point is located
}

export class DecimalSolver {
  static solve(
    n1: number,
    n2: number,
    operator: DecimalOperator
  ): { steps: DecimalStep[]; finalAnswerStr: string; alignedCols: number; decPointIndex: number } {
    const steps: DecimalStep[] = [];
    let stepCounter = 0;

    let ans = 0;
    if (operator === '+') ans = n1 + n2;
    else if (operator === '-') ans = n1 - n2;
    else if (operator === '×') ans = n1 * n2;
    else if (operator === '÷') ans = n1 / n2;

    // Format with max 3 decimal places without rounding errors
    const finalAnswerStr = (Math.round(ans * 1000) / 1000).toString();

    // For vertical addition & subtraction: align by decimal point
    const s1 = n1.toString();
    const s2 = n2.toString();

    // Count decimal places
    const dec1 = s1.includes('.') ? s1.split('.')[1].length : 0;
    const dec2 = s2.includes('.') ? s2.split('.')[1].length : 0;
    const maxDec = Math.max(dec1, dec2);

    // Normalize with trailing zeroes if needed
    const fixed1 = n1.toFixed(maxDec);
    const fixed2 = n2.toFixed(maxDec);

    const int1 = Math.round(n1 * Math.pow(10, maxDec));
    const int2 = Math.round(n2 * Math.pow(10, maxDec));

    const totalDigits = Math.max(fixed1.length, fixed2.length, finalAnswerStr.length) + 1;
    const decPointIndex = maxDec; // from the right

    if (operator === '+') {
      let carry = 0;
      const str1Rev = fixed1.replace('.', '').split('').reverse();
      const str2Rev = fixed2.replace('.', '').split('').reverse();
      const maxLen = Math.max(str1Rev.length, str2Rev.length);

      for (let i = 0; i < maxLen; i++) {
        const d1 = i < str1Rev.length ? parseInt(str1Rev[i]) : 0;
        const d2 = i < str2Rev.length ? parseInt(str2Rev[i]) : 0;
        const sum = d1 + d2 + carry;
        const writeDigit = sum % 10;
        const nextCarry = Math.floor(sum / 10);

        const isDecimalPlace = i < maxDec;
        const posDesc = isDecimalPlace
          ? `ทศนิยมตำแหน่งที่ ${maxDec - i}`
          : `หลักที่ ${i - maxDec + 1}`;

        steps.push({
          stepIndex: stepCounter++,
          cellId: `ans_col${i}`,
          expectedValue: writeDigit.toString(),
          instructionTh: `บวก${posDesc}: ${d1} + ${d2}${carry > 0 ? ` + ตัวทด ${carry}` : ''} = ${sum} (ใส่ ${writeDigit}${nextCarry > 0 ? ` ทด ${nextCarry}` : ''})`,
          formulaTh: `${d1} + ${d2}${carry > 0 ? ` + ${carry}` : ''} = ${sum}`
        });

        if (nextCarry > 0) {
          steps.push({
            stepIndex: stepCounter++,
            cellId: `carry_col${i + 1}`,
            expectedValue: nextCarry.toString(),
            instructionTh: `ใส่ตัวทด ${nextCarry} ที่หลักด้านบน`,
            formulaTh: `ตัวทด = ${nextCarry}`
          });
        }
        carry = nextCarry;
      }

      if (carry > 0) {
        steps.push({
          stepIndex: stepCounter++,
          cellId: `ans_col${maxLen}`,
          expectedValue: carry.toString(),
          instructionTh: `ใส่ตัวทดที่เหลือ ${carry} ด้านหน้าสุด`,
          formulaTh: `ใส่ ${carry}`
        });
      }
    } else if (operator === '-') {
      // Subtraction
      const diffInt = int1 - int2;
      const diffStrRev = diffInt.toString().padStart(maxDec + 1, '0').split('').reverse();

      const str1Rev = fixed1.replace('.', '').split('').reverse();
      const str2Rev = fixed2.replace('.', '').split('').reverse();

      for (let i = 0; i < diffStrRev.length; i++) {
        const d1 = i < str1Rev.length ? parseInt(str1Rev[i]) : 0;
        const d2 = i < str2Rev.length ? parseInt(str2Rev[i]) : 0;
        const expectedDigit = diffStrRev[i];

        steps.push({
          stepIndex: stepCounter++,
          cellId: `ans_col${i}`,
          expectedValue: expectedDigit,
          instructionTh: `ลบในหลักนี้ (ดึง/ยืมตัวเลขถ้าตัวตั้งน้อยกว่า): ได้ ${expectedDigit}`,
          formulaTh: `ลบหลักนี้ = ${expectedDigit}`
        });
      }
    } else if (operator === '×') {
      // Multiplication of decimals
      // Step 1: Multiply as integers
      const intProd = Math.round(n1 * Math.pow(10, dec1)) * Math.round(n2 * Math.pow(10, dec2));
      const totalDec = dec1 + dec2;

      steps.push({
        stepIndex: stepCounter++,
        cellId: 'int_prod',
        expectedValue: intProd.toString(),
        instructionTh: `คูณตัวเลขเสมือนไม่มีจุดทศนิยม: ${Math.round(n1 * Math.pow(10, dec1))} × ${Math.round(n2 * Math.pow(10, dec2))} = ${intProd}`,
        formulaTh: `ผลคูณจำนวนเต็ม = ${intProd}`
      });

      steps.push({
        stepIndex: stepCounter++,
        cellId: 'dec_places',
        expectedValue: totalDec.toString(),
        instructionTh: `นับตำแหน่งทศนิยมรวม: ${dec1} ตำแหน่ง + ${dec2} ตำแหน่ง = ${totalDec} ตำแหน่ง`,
        formulaTh: `${dec1} + ${dec2} = ${totalDec}`
      });

      steps.push({
        stepIndex: stepCounter++,
        cellId: 'final_ans',
        expectedValue: finalAnswerStr,
        instructionTh: `ใส่จุดทศนิยมให้มี ${totalDec} ตำแหน่ง: ได้ ${finalAnswerStr}`,
        formulaTh: `คำตอบ = ${finalAnswerStr}`
      });
    } else if (operator === '÷') {
      // Division of decimal by integer
      // Step 1: Divide quotient digits
      steps.push({
        stepIndex: stepCounter++,
        cellId: 'final_ans',
        expectedValue: finalAnswerStr,
        instructionTh: `หารตามลำดับ และใส่จุดทศนิยมที่ผลลัพธ์ให้ตรงกับตำแหน่งตัวตั้ง`,
        formulaTh: `${n1} ÷ ${n2} = ${finalAnswerStr}`
      });
    }

    return {
      steps,
      finalAnswerStr,
      alignedCols: totalDigits,
      decPointIndex
    };
  }
}
