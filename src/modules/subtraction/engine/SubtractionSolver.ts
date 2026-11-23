export interface SubtractionStep {
  stepIndex: number;
  cellId: string;
  expectedValue: string;
  instructionTh: string;
  instructionEn: string;
  formulaTh: string;
  formulaEn: string;
  highlightCells: string[];
  columnNameTh: string;
  columnNameEn: string;
  isBorrowStep?: boolean;
}

export interface SubtractionState {
  minuend: number;
  subtrahend: number;
  cellValues: Record<string, string>;
  activeStepIndex: number;
  steps: SubtractionStep[];
  isComplete: boolean;
  borrowHistory: Record<string, number>; // records slashed digits
}

export class SubtractionSolver {
  static solve(minuend: number, subtrahend: number): SubtractionStep[] {
    const steps: SubtractionStep[] = [];
    let stepCounter = 0;

    const minDigits = minuend.toString().split('').map(Number).reverse(); // [ones, tens, ...]
    const subDigits = subtrahend.toString().split('').map(Number).reverse();

    const maxLen = minDigits.length;
    // Working copy of minuend digits to track borrowing changes
    const workingDigits = [...minDigits];

    const colNamesTh = ['หลักหน่วย', 'หลักสิบ', 'หลักร้อย', 'หลักพัน', 'หลักหมื่น'];
    const colNamesEn = ['Ones column', 'Tens column', 'Hundreds column', 'Thousands column', 'Ten-thousands column'];

    for (let col = 0; col < maxLen; col++) {
      let topDigit = workingDigits[col];
      const bottomDigit = subDigits[col] || 0;
      const colNameTh = colNamesTh[col] || `หลักที่ ${col + 1}`;
      const colNameEn = colNamesEn[col] || `Column ${col + 1}`;

      // If top < bottom, we must borrow from the left!
      if (topDigit < bottomDigit) {
        // Find the nearest left digit that is > 0
        let borrowSourceCol = col + 1;
        while (borrowSourceCol < maxLen && workingDigits[borrowSourceCol] === 0) {
          borrowSourceCol++;
        }

        // Borrow backwards from borrowSourceCol down to col + 1
        for (let bCol = borrowSourceCol; bCol > col; bCol--) {
          const oldVal = workingDigits[bCol];
          const newVal = oldVal - 1;
          workingDigits[bCol] = newVal;

          // Next column to the right gets 10 added
          workingDigits[bCol - 1] += 10;

          const sourceColNameTh = colNamesTh[bCol] || `หลักที่ ${bCol + 1}`;
          const sourceColNameEn = colNamesEn[bCol] || `Column ${bCol + 1}`;

          steps.push({
            stepIndex: stepCounter++,
            cellId: `slash_col${bCol}`,
            expectedValue: newVal.toString(),
            instructionTh: `👀 ${colNameTh}: ${minDigits[col]} น้อยกว่า ${bottomDigit} (ลบไม่ได้) ➔ ต้องยืมจาก${sourceColNameTh} (${oldVal} ถูกยืมไป 1 จึงเหลือ ${newVal})`,
            instructionEn: `Notice ${colNameEn}: ${minDigits[col]} < ${bottomDigit} ➔ Borrow from ${sourceColNameEn} (${oldVal} becomes ${newVal})`,
            formulaTh: `${oldVal} - 1 = ${newVal}`,
            formulaEn: `${oldVal} - 1 = ${newVal}`,
            highlightCells: [`min_col${bCol}`, `slash_col${bCol}`],
            columnNameTh: sourceColNameTh,
            columnNameEn: sourceColNameEn,
            isBorrowStep: true
          });
        }

        topDigit = workingDigits[col]; // now >= bottomDigit (e.g. 12 >= 8)

        // Show the regrouped value at current col
        steps.push({
          stepIndex: stepCounter++,
          cellId: `top_borrow_col${col}`,
          expectedValue: topDigit.toString(),
          instructionTh: `🪙 ${colNameTh}: นำ 10 ที่ยืมมา รวมกับของเดิม ${minDigits[col]} กลายเป็น ${topDigit} (พิมพ์ ${topDigit} ในกล่องบน)`,
          instructionEn: `${colNameEn}: Add borrowed 10 to ${minDigits[col]} to get ${topDigit} (Type ${topDigit})`,
          formulaTh: `${minDigits[col]} + 10 = ${topDigit}`,
          formulaEn: `${minDigits[col]} + 10 = ${topDigit}`,
          highlightCells: [`min_col${col}`, `top_borrow_col${col}`],
          columnNameTh: colNameTh,
          columnNameEn: colNameEn,
          isBorrowStep: true
        });
      }

      // Now subtract: topDigit - bottomDigit
      const diff = topDigit - bottomDigit;

      steps.push({
        stepIndex: stepCounter++,
        cellId: `res_col${col}`,
        expectedValue: diff.toString(),
        instructionTh: `${colNameTh}: นำ ${topDigit} - ${bottomDigit} = ${diff}`,
        instructionEn: `${colNameEn}: Calculate ${topDigit} - ${bottomDigit} = ${diff}`,
        formulaTh: `${topDigit} - ${bottomDigit} = ${diff}`,
        formulaEn: `${topDigit} - ${bottomDigit} = ${diff}`,
        highlightCells: [
          `res_col${col}`,
          `sub_col${col}`,
          workingDigits[col] > (minDigits[col] || 0) ? `top_borrow_col${col}` : `min_col${col}`
        ],
        columnNameTh: colNameTh,
        columnNameEn: colNameEn
      });
    }

    return steps;
  }
}
