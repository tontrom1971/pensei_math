export interface MultiplicationStep {
  stepIndex: number;
  cellId: string;
  expectedValue: string;
  instructionTh: string;
  formulaTh: string;
  highlightCells: string[];
}

export interface MultiplicationState {
  multiplicand: number;
  multiplier: number;
  cellValues: Record<string, string>;
  activeStepIndex: number;
  steps: MultiplicationStep[];
  isComplete: boolean;
}

export class MultiplicationSolver {
  static solve(multiplicand: number, multiplier: number): MultiplicationStep[] {
    const steps: MultiplicationStep[] = [];
    let stepCounter = 0;

    const mCandStr = multiplicand.toString();
    const mPlierStr = multiplier.toString();

    const mCandDigits = mCandStr.split('').map(Number).reverse(); // [ones, tens, hundreds]
    const mPlierDigits = mPlierStr.split('').map(Number).reverse(); // [ones, tens]

    // --- Row 1: Multiply by Ones of Multiplier ---
    const onesPlier = mPlierDigits[0];
    let carry1 = 0;

    for (let i = 0; i < mCandDigits.length; i++) {
      const cDigit = mCandDigits[i];
      const prod = onesPlier * cDigit + carry1;
      const writeDigit = prod % 10;
      const nextCarry = Math.floor(prod / 10);

      // Current multiplication step
      steps.push({
        stepIndex: stepCounter++,
        cellId: `p1_col${i}`,
        expectedValue: writeDigit.toString(),
        instructionTh: `นำ ${onesPlier} × ${cDigit}${carry1 > 0 ? ` บวกตัวทด ${carry1}` : ''} = ${prod} (ใส่ ${writeDigit}${nextCarry > 0 ? ` ทด ${nextCarry}` : ''})`,
        formulaTh: `${onesPlier} × ${cDigit}${carry1 > 0 ? ` + ${carry1}` : ''} = ${prod}`,
        highlightCells: [`plier_0`, `cand_${i}`, ...(carry1 > 0 ? [`carry1_col${i}`] : [])]
      });

      // If there's a carry and not the last digit, enter carry
      if (nextCarry > 0 && i < mCandDigits.length - 1) {
        steps.push({
          stepIndex: stepCounter++,
          cellId: `carry1_col${i + 1}`,
          expectedValue: nextCarry.toString(),
          instructionTh: `ใส่ตัวทด ${nextCarry} ที่หลักด้านบน`,
          formulaTh: `ตัวทด = ${nextCarry}`,
          highlightCells: [`carry1_col${i + 1}`]
        });
      } else if (nextCarry > 0 && i === mCandDigits.length - 1) {
        // Last digit write the extra carry directly to the left
        steps.push({
          stepIndex: stepCounter++,
          cellId: `p1_col${i + 1}`,
          expectedValue: nextCarry.toString(),
          instructionTh: `ใส่เลข ${nextCarry} ด้านหน้า`,
          formulaTh: `ใส่ ${nextCarry}`,
          highlightCells: [`p1_col${i + 1}`]
        });
      }

      carry1 = nextCarry;
    }

    // --- If 2-digit multiplier, do Row 2 ---
    if (mPlierDigits.length > 1) {
      const tensPlier = mPlierDigits[1];
      let carry2 = 0;

      // First, place 0 in ones column
      steps.push({
        stepIndex: stepCounter++,
        cellId: `p2_col0`,
        expectedValue: '0',
        instructionTh: `คูณด้วยหลักสิบ (${tensPlier}) ให้ใส่ 0 ที่หลักหน่วย`,
        formulaTh: `${tensPlier} อยู่ในหลักสิบ -> เติม 0`,
        highlightCells: [`p2_col0`]
      });

      for (let i = 0; i < mCandDigits.length; i++) {
        const cDigit = mCandDigits[i];
        const prod = tensPlier * cDigit + carry2;
        const writeDigit = prod % 10;
        const nextCarry = Math.floor(prod / 10);
        const targetCol = i + 1; // shifted by 1 column

        steps.push({
          stepIndex: stepCounter++,
          cellId: `p2_col${targetCol}`,
          expectedValue: writeDigit.toString(),
          instructionTh: `นำ ${tensPlier} × ${cDigit}${carry2 > 0 ? ` บวกตัวทด ${carry2}` : ''} = ${prod} (ใส่ ${writeDigit}${nextCarry > 0 ? ` ทด ${nextCarry}` : ''})`,
          formulaTh: `${tensPlier} × ${cDigit}${carry2 > 0 ? ` + ${carry2}` : ''} = ${prod}`,
          highlightCells: [`plier_1`, `cand_${i}`, ...(carry2 > 0 ? [`carry2_col${targetCol}`] : [])]
        });

        if (nextCarry > 0 && i < mCandDigits.length - 1) {
          steps.push({
            stepIndex: stepCounter++,
            cellId: `carry2_col${targetCol + 1}`,
            expectedValue: nextCarry.toString(),
            instructionTh: `ใส่ตัวทด ${nextCarry} ในแถวทดที่สอง`,
            formulaTh: `ตัวทด = ${nextCarry}`,
            highlightCells: [`carry2_col${targetCol + 1}`]
          });
        } else if (nextCarry > 0 && i === mCandDigits.length - 1) {
          steps.push({
            stepIndex: stepCounter++,
            cellId: `p2_col${targetCol + 1}`,
            expectedValue: nextCarry.toString(),
            instructionTh: `ใส่เลข ${nextCarry} ด้านหน้า`,
            formulaTh: `ใส่ ${nextCarry}`,
            highlightCells: [`p2_col${targetCol + 1}`]
          });
        }

        carry2 = nextCarry;
      }

      // --- Row 3: Addition of P1 + P2 ---
      const totalProduct = multiplicand * multiplier;
      const totalStr = totalProduct.toString().split('').reverse();

      const p1Val = multiplicand * onesPlier;
      const p2Val = multiplicand * tensPlier * 10;

      let addCarry = 0;
      for (let c = 0; c < totalStr.length; c++) {
        const expectedTotalDigit = totalStr[c];
        steps.push({
          stepIndex: stepCounter++,
          cellId: `total_col${c}`,
          expectedValue: expectedTotalDigit,
          instructionTh: `บวกผลลัพธ์ย่อยในหลักนี้${addCarry > 0 ? ` (รวมตัวทด ${addCarry})` : ''}`,
          formulaTh: `ผลรวมหลักที่ ${c + 1} = ${expectedTotalDigit}`,
          highlightCells: [`p1_col${c}`, `p2_col${c}`, `total_col${c}`]
        });
      }
    }

    return steps;
  }
}
