export interface AdditionStep {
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
}

export interface AdditionState {
  operands: number[];
  cellValues: Record<string, string>;
  activeStepIndex: number;
  steps: AdditionStep[];
  isComplete: boolean;
}

export class AdditionSolver {
  static solve(operands: number[]): AdditionStep[] {
    const steps: AdditionStep[] = [];
    let stepCounter = 0;

    const opStrings = operands.map(n => n.toString());
    const maxLen = Math.max(...opStrings.map(s => s.length));
    
    // Reversed digits per operand: [[ones, tens, ...], [ones, tens, ...]]
    const reversedOperands = operands.map(n => 
      n.toString().split('').map(Number).reverse()
    );

    let carry = 0;
    const colNamesTh = ['หลักหน่วย', 'หลักสิบ', 'หลักร้อย', 'หลักพัน', 'หลักหมื่น'];
    const colNamesEn = ['Ones column', 'Tens column', 'Hundreds column', 'Thousands column', 'Ten-thousands column'];

    for (let col = 0; col < maxLen; col++) {
      const colDigits = reversedOperands.map(op => op[col] || 0);
      const sumCol = colDigits.reduce((acc, d) => acc + d, 0);
      const totalCol = sumCol + carry;
      const writeDigit = totalCol % 10;
      const nextCarry = Math.floor(totalCol / 10);

      const colNameTh = colNamesTh[col] || `หลักที่ ${col + 1}`;
      const colNameEn = colNamesEn[col] || `Column ${col + 1}`;

      // Highlight source operand digits and carry
      const highlightCells: string[] = [];
      operands.forEach((_, opIdx) => {
        highlightCells.push(`op_${opIdx}_col${col}`);
      });
      if (carry > 0) {
        highlightCells.push(`carry_col${col}`);
      }

      // Step: Child writes the sum digit for this column
      const carryTextTh = carry > 0 ? ` บวกตัวทด ${carry}` : '';
      const carryTextEn = carry > 0 ? ` plus carry ${carry}` : '';
      const operandSumFormula = colDigits.join(' + ');

      steps.push({
        stepIndex: stepCounter++,
        cellId: `res_col${col}`,
        expectedValue: writeDigit.toString(),
        instructionTh: `${colNameTh}: นำ ${operandSumFormula}${carryTextTh} = ${totalCol} (ใส่ ${writeDigit}${nextCarry > 0 ? ` ทด ${nextCarry}` : ''})`,
        instructionEn: `${colNameEn}: ${operandSumFormula}${carryTextEn} = ${totalCol} (Write ${writeDigit}${nextCarry > 0 ? `, carry ${nextCarry}` : ''})`,
        formulaTh: `${operandSumFormula}${carry > 0 ? ` + ${carry}` : ''} = ${totalCol}`,
        formulaEn: `${operandSumFormula}${carry > 0 ? ` + ${carry}` : ''} = ${totalCol}`,
        highlightCells,
        columnNameTh: colNameTh,
        columnNameEn: colNameEn
      });

      // If next carry > 0
      if (nextCarry > 0) {
        if (col < maxLen - 1) {
          // Carry to next column top box
          steps.push({
            stepIndex: stepCounter++,
            cellId: `carry_col${col + 1}`,
            expectedValue: nextCarry.toString(),
            instructionTh: `ใส่ตัวทด ${nextCarry} ที่${colNamesTh[col + 1] || 'หลักถัดไป'}`,
            instructionEn: `Write carry ${nextCarry} in the ${colNamesEn[col + 1] || 'next column'}`,
            formulaTh: `ทด = ${nextCarry}`,
            formulaEn: `Carry = ${nextCarry}`,
            highlightCells: [`carry_col${col + 1}`],
            columnNameTh: colNamesTh[col + 1] || 'หลักถัดไป',
            columnNameEn: colNamesEn[col + 1] || 'Next column'
          });
        } else {
          // Final leftmost carry directly in result row
          steps.push({
            stepIndex: stepCounter++,
            cellId: `res_col${col + 1}`,
            expectedValue: nextCarry.toString(),
            instructionTh: `ใส่เลขทด ${nextCarry} ที่คำตอบด้านหน้าสุด`,
            instructionEn: `Write carry ${nextCarry} in the front of answer`,
            formulaTh: `ใส่ ${nextCarry}`,
            formulaEn: `Write ${nextCarry}`,
            highlightCells: [`res_col${col + 1}`],
            columnNameTh: colNamesTh[col + 1] || 'หลักหน้าสุด',
            columnNameEn: colNamesEn[col + 1] || 'Front column'
          });
        }
      }

      carry = nextCarry;
    }

    return steps;
  }
}
