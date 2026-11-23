export interface DivisionStep {
  stepIndex: number;
  cellId: string;
  stepType: 'quotient' | 'product' | 'difference' | 'bring_down' | 'remainder';
  expectedValue: string;
  instructionTh: string;
  formulaTh: string;
  sliceValue?: number;
}

export interface DivisionSubRow {
  rowId: string;
  type: 'product' | 'difference';
  digits: Record<number, string>; // colIndex -> digit
}

export interface LongDivisionState {
  dividend: number;
  divisor: number;
  cellValues: Record<string, string>;
  activeStepIndex: number;
  steps: DivisionStep[];
  isComplete: boolean;
  quotientDigits: string[];
  finalQuotient: number;
  finalRemainder: number;
}

export class LongDivisionSolver {
  static solve(dividend: number, divisor: number): { steps: DivisionStep[]; quotient: number; remainder: number } {
    const steps: DivisionStep[] = [];
    let stepCounter = 0;

    const dividendStr = dividend.toString();
    const dividendDigits = dividendStr.split('').map(Number);
    const quotient = Math.floor(dividend / divisor);
    const remainder = dividend % divisor;

    let currentWorkingNum = 0;
    let hasStartedQuotient = false;
    let subRowIndex = 0;

    for (let i = 0; i < dividendDigits.length; i++) {
      currentWorkingNum = currentWorkingNum * 10 + dividendDigits[i];
      const qDigit = Math.floor(currentWorkingNum / divisor);

      // Skip initial zeroes if hasn't started yet and qDigit == 0
      if (!hasStartedQuotient && qDigit === 0 && i < dividendDigits.length - 1) {
        continue;
      }

      hasStartedQuotient = true;

      // 1. DIVIDE step: Enter quotient digit on top bar at column i
      steps.push({
        stepIndex: stepCounter++,
        cellId: `quotient_${i}`,
        stepType: 'quotient',
        expectedValue: qDigit.toString(),
        instructionTh: `นำ ${currentWorkingNum} ÷ ${divisor} = ได้ ${qDigit}`,
        formulaTh: `${currentWorkingNum} ÷ ${divisor} ≈ ${qDigit}`,
        sliceValue: currentWorkingNum
      });

      // 2. MULTIPLY step: divisor * qDigit
      const prod = divisor * qDigit;
      const prodStr = prod.toString();

      // For each digit of product (from right to left)
      for (let p = 0; p < prodStr.length; p++) {
        const prodDigit = prodStr[p];
        const targetCol = i - (prodStr.length - 1 - p);
        steps.push({
          stepIndex: stepCounter++,
          cellId: `row_${subRowIndex}_col_${targetCol}`,
          stepType: 'product',
          expectedValue: prodDigit,
          instructionTh: `คูณกลับ: ${divisor} × ${qDigit} = ${prod}`,
          formulaTh: `${divisor} × ${qDigit} = ${prod}`
        });
      }
      subRowIndex++;

      // 3. SUBTRACT step: difference = currentWorkingNum - prod
      const diff = currentWorkingNum - prod;
      const diffStr = diff.toString();

      for (let d = 0; d < diffStr.length; d++) {
        const diffDigit = diffStr[d];
        const targetCol = i - (diffStr.length - 1 - d);
        steps.push({
          stepIndex: stepCounter++,
          cellId: `row_${subRowIndex}_col_${targetCol}`,
          stepType: 'difference',
          expectedValue: diffDigit,
          instructionTh: `ลบ: ${currentWorkingNum} - ${prod} = ${diff}`,
          formulaTh: `${currentWorkingNum} - ${prod} = ${diff}`
        });
      }

      currentWorkingNum = diff;

      // 4. BRING DOWN step (if there are more digits in dividend)
      if (i < dividendDigits.length - 1) {
        const nextDigit = dividendDigits[i + 1].toString();
        steps.push({
          stepIndex: stepCounter++,
          cellId: `row_${subRowIndex}_col_${i + 1}`,
          stepType: 'bring_down',
          expectedValue: nextDigit,
          instructionTh: `ดึงตัวเลข ${nextDigit} ในหลักถัดไปลงมาต่อท้าย`,
          formulaTh: `ดึง ${nextDigit} ลงมา`
        });
      }
      subRowIndex++;
    }

    return { steps, quotient, remainder };
  }
}
