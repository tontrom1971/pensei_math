/**
 * MJ 3B Advance Multiplication & Division Authentic Datasets
 * Extracted directly from MJ School (Assignment 23397)
 */

export interface IMJAdvanceProblem {
  id: string;
  sheetCode: string;
  type: 'multiplication' | 'division';
  operands: { num1: number; num2: number };
  expectedResult: number;
  remainder?: number;
  instructionTh: string;
  didacticFocus: 'quotient_estimation' | 'subtraction_accuracy' | 'partial_product_shift' | 'carry_coordination';
}

/**
 * 3B-202 to 3B-220 Core Benchmark Problems
 */
export const MJ_3B_BENCHMARK_PROBLEMS: IMJAdvanceProblem[] = [
  // Multi-digit Multiplication (2-digit x 2-digit & 3-digit x 2-digit)
  {
    id: '3b_202_01',
    sheetCode: '3B-202',
    type: 'multiplication',
    operands: { num1: 88, num2: 42 },
    expectedResult: 3696,
    instructionTh: 'จงหาผลคูณ 88 × 42',
    didacticFocus: 'partial_product_shift'
  },
  {
    id: '3b_202_02',
    sheetCode: '3B-202',
    type: 'multiplication',
    operands: { num1: 213, num2: 31 },
    expectedResult: 6603,
    instructionTh: 'จงหาผลคูณ 213 × 31',
    didacticFocus: 'partial_product_shift'
  },
  {
    id: '3b_202_03',
    sheetCode: '3B-202',
    type: 'multiplication',
    operands: { num1: 43, num2: 27 },
    expectedResult: 1161,
    instructionTh: 'จงหาผลคูณ 43 × 27',
    didacticFocus: 'carry_coordination'
  },
  {
    id: '3b_202_04',
    sheetCode: '3B-202',
    type: 'multiplication',
    operands: { num1: 24, num2: 72 },
    expectedResult: 1728,
    instructionTh: 'จงหาผลคูณ 24 × 72',
    didacticFocus: 'partial_product_shift'
  },

  // Multi-digit Long Division (3-digit & 2-digit Divisors with Quotient Estimation)
  {
    id: '3b_div_01',
    sheetCode: '3B-207',
    type: 'division',
    operands: { num1: 61249, num2: 719 },
    expectedResult: 85,
    remainder: 134,
    instructionTh: 'จงหาผลหารและเศษของ 61,249 ÷ 719',
    didacticFocus: 'quotient_estimation'
  },
  {
    id: '3b_div_02',
    sheetCode: '3B-209',
    type: 'division',
    operands: { num1: 4324, num2: 74 },
    expectedResult: 58,
    remainder: 32,
    instructionTh: 'จงหาผลหารและเศษของ 4,324 ÷ 74',
    didacticFocus: 'subtraction_accuracy'
  },
  {
    id: '3b_div_03',
    sheetCode: '3B-214',
    type: 'division',
    operands: { num1: 1895, num2: 33 },
    expectedResult: 57,
    remainder: 14,
    instructionTh: 'จงหาผลหารและเศษของ 1,895 ÷ 33',
    didacticFocus: 'quotient_estimation'
  }
];
