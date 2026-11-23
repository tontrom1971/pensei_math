import { DifficultyLevel, ProblemProvenance } from '../contracts/IMathModule';
import { ARCHETYPE_CATALOG } from '../generator/ConstraintEngine';
import { assemblePlaceValueString } from '../helpers/directAnswerEvaluator';

export type PretestDisplayFormat = 'mental_fast' | 'vertical_board';
export type PretestAnswerType = 'integer' | 'decimal' | 'fraction' | 'division_remainder';

export interface PretestStructuredAnswer {
  whole?: number;
  num?: number;
  den?: number;
  quotient?: number;
  remainder?: number;
}

export interface PretestQuestion {
  id: string;
  pillar: 'addition' | 'subtraction' | 'multiplication' | 'division' | 'fractions' | 'decimals';
  gradeLevel: 'G1-G2' | 'G2-G3' | 'G3-G4' | 'G4-G5' | 'G5-G6';
  difficultyRank: number; // 1 to 12
  questionTextTh: string;
  questionTextEn: string;
  displayFormat: PretestDisplayFormat;
  answerType: PretestAnswerType;
  num1?: number;
  num2?: number;
  operator?: '+' | '-' | '×' | '÷';
  correctAnswer: number | string;
  structuredAnswer?: PretestStructuredAnswer;
  expectedHesitationThresholdMs: number;
  curriculumBenchmarkTh: string;
  curriculumBenchmarkEn: string;
  moduleLevel?: DifficultyLevel;
  moduleCustomData?: any;
  provenance?: ProblemProvenance;
}

export interface PretestStudentAnswer {
  questionId: string;
  pillar: string;
  studentAnswer: string;
  isCorrect: boolean;
  hesitationMs: number;
  timestamp: number;
}

export interface PretestPlacementResult {
  recommendedModuleId: string;
  recommendedLevel: number;
  assessedGradeLevel: string;
  masteryPercentage: number;
  totalQuestions: number;
  correctCount: number;
  averageHesitationMs: number;
  identifiedGaps: string[];
  summaryTh: string;
  summaryEn: string;
}

const getProvenanceForArchetype = (archetypeId: string): ProblemProvenance | undefined => {
  const arch = ARCHETYPE_CATALOG[archetypeId];
  if (!arch) return undefined;
  return {
    originType: 'archetype',
    archetypeId: arch.id,
    archetypeNameTh: arch.nameTh,
    archetypeNameEn: arch.nameEn,
    ruleId: arch.ruleId,
    ruleNameTh: arch.ruleNameTh,
    ruleNameEn: arch.ruleNameEn,
    constraints: arch.evaluateConstraints(arch.canonicalData),
    pedagogicalTargetTh: arch.pedagogicalTargetTh,
    pedagogicalTargetEn: arch.pedagogicalTargetEn,
    generatorAlgorithm: 'Canonical Vetted Master Seed'
  };
};

export const PRETEST_QUESTION_BATTERY: PretestQuestion[] = [
  // --- Addition (Pillar 1) ---
  {
    id: 'pt_add_1',
    pillar: 'addition',
    gradeLevel: 'G1-G2',
    difficultyRank: 1,
    displayFormat: 'mental_fast',
    answerType: 'integer',
    questionTextTh: '24 + 13 = ?',
    questionTextEn: '24 + 13 = ?',
    num1: 24,
    num2: 13,
    operator: '+',
    correctAnswer: 37,
    expectedHesitationThresholdMs: 4000,
    curriculumBenchmarkTh: 'การบวก 2 หลัก ไม่มีการทด (คิดเร็วในใจ)',
    curriculumBenchmarkEn: '2-digit Addition without carry (Mental Fact)',
    provenance: getProvenanceForArchetype('ARCH_ADD_L1_NOCARRY')
  },
  {
    id: 'pt_add_2',
    pillar: 'addition',
    gradeLevel: 'G2-G3',
    difficultyRank: 2,
    displayFormat: 'vertical_board',
    answerType: 'integer',
    questionTextTh: '48 + 37 = ?',
    questionTextEn: '48 + 37 = ?',
    num1: 48,
    num2: 37,
    operator: '+',
    correctAnswer: 85,
    expectedHesitationThresholdMs: 5000,
    curriculumBenchmarkTh: 'การบวก 2 หลัก มีการทด (กระดานแนวตั้ง)',
    curriculumBenchmarkEn: '2-digit Addition with carry (Vertical Board)',
    moduleLevel: 2,
    moduleCustomData: { operands: [48, 37] },
    provenance: getProvenanceForArchetype('ARCH_ADD_L2_CARRY')
  },
  // --- Subtraction (Pillar 2) ---
  {
    id: 'pt_sub_1',
    pillar: 'subtraction',
    gradeLevel: 'G1-G2',
    difficultyRank: 3,
    displayFormat: 'mental_fast',
    answerType: 'integer',
    questionTextTh: '58 - 23 = ?',
    questionTextEn: '58 - 23 = ?',
    num1: 58,
    num2: 23,
    operator: '-',
    correctAnswer: 35,
    expectedHesitationThresholdMs: 4500,
    curriculumBenchmarkTh: 'การลบ 2 หลัก ไม่มีการยืม (คิดเร็วในใจ)',
    curriculumBenchmarkEn: '2-digit Subtraction without regrouping (Mental Fact)',
    provenance: getProvenanceForArchetype('ARCH_SUB_L1_NOBORROW')
  },
  {
    id: 'pt_sub_2',
    pillar: 'subtraction',
    gradeLevel: 'G2-G3',
    difficultyRank: 4,
    displayFormat: 'vertical_board',
    answerType: 'integer',
    questionTextTh: '62 - 38 = ?',
    questionTextEn: '62 - 38 = ?',
    num1: 62,
    num2: 38,
    operator: '-',
    correctAnswer: 24,
    expectedHesitationThresholdMs: 6000,
    curriculumBenchmarkTh: 'การลบ 2 หลัก มีการยืม/กระจายหลัก (กระดานแนวตั้ง)',
    curriculumBenchmarkEn: '2-digit Subtraction with regrouping (Vertical Board)',
    moduleLevel: 2,
    moduleCustomData: { minuend: 62, subtrahend: 38 },
    provenance: getProvenanceForArchetype('ARCH_SUB_L2_BORROW')
  },
  // --- Multiplication (Pillar 3) ---
  {
    id: 'pt_mul_1',
    pillar: 'multiplication',
    gradeLevel: 'G2-G3',
    difficultyRank: 5,
    displayFormat: 'mental_fast',
    answerType: 'integer',
    questionTextTh: '7 × 8 = ?',
    questionTextEn: '7 × 8 = ?',
    num1: 7,
    num2: 8,
    operator: '×',
    correctAnswer: 56,
    expectedHesitationThresholdMs: 3500,
    curriculumBenchmarkTh: 'ความแม่นยำสูตรคูณแม่ 7-9 (คิดเร็วในใจ)',
    curriculumBenchmarkEn: 'Multiplication Fact Automaticity (Mental Fast)',
    provenance: getProvenanceForArchetype('ARCH_MUL_FACT_7x8')
  },
  {
    id: 'pt_mul_2',
    pillar: 'multiplication',
    gradeLevel: 'G3-G4',
    difficultyRank: 6,
    displayFormat: 'vertical_board',
    answerType: 'integer',
    questionTextTh: '34 × 6 = ?',
    questionTextEn: '34 × 6 = ?',
    num1: 34,
    num2: 6,
    operator: '×',
    correctAnswer: 204,
    expectedHesitationThresholdMs: 7000,
    curriculumBenchmarkTh: 'การคูณ 2 หลัก × 1 หลัก พร้อมตัวทด (กระดานแนวตั้ง)',
    curriculumBenchmarkEn: '2-digit × 1-digit Multiplication with carry (Vertical Board)',
    moduleLevel: 1,
    moduleCustomData: { multiplicand: 34, multiplier: 6 },
    provenance: getProvenanceForArchetype('ARCH_MUL_L1_2x1')
  },
  // --- Division (Pillar 4) ---
  {
    id: 'pt_div_1',
    pillar: 'division',
    gradeLevel: 'G3-G4',
    difficultyRank: 7,
    displayFormat: 'mental_fast',
    answerType: 'integer',
    questionTextTh: '72 ÷ 9 = ?',
    questionTextEn: '72 ÷ 9 = ?',
    num1: 72,
    num2: 9,
    operator: '÷',
    correctAnswer: 8,
    expectedHesitationThresholdMs: 4000,
    curriculumBenchmarkTh: 'การหารลงตัวขั้นพื้นฐาน (คิดเร็วในใจ)',
    curriculumBenchmarkEn: 'Basic Division Facts (Mental Fast)',
    provenance: getProvenanceForArchetype('ARCH_DIV_FACT_72div9')
  },
  {
    id: 'pt_div_2',
    pillar: 'division',
    gradeLevel: 'G3-G4',
    difficultyRank: 8,
    displayFormat: 'vertical_board',
    answerType: 'division_remainder',
    questionTextTh: '98 ÷ 4 = ?',
    questionTextEn: '98 ÷ 4 = ?',
    num1: 98,
    num2: 4,
    operator: '÷',
    correctAnswer: '24 เศษ 2',
    structuredAnswer: { quotient: 24, remainder: 2 },
    expectedHesitationThresholdMs: 9000,
    curriculumBenchmarkTh: 'การหารยาว 2 หลัก มีเศษ (กระดานแนวตั้ง)',
    curriculumBenchmarkEn: 'Long Division with Remainder (Vertical Board)',
    moduleLevel: 2,
    moduleCustomData: { dividend: 98, divisor: 4 },
    provenance: getProvenanceForArchetype('ARCH_DIV_L2_REMAINDER')
  },
  // --- Fractions (Pillar 5) ---
  {
    id: 'pt_frac_1',
    pillar: 'fractions',
    gradeLevel: 'G4-G5',
    difficultyRank: 9,
    displayFormat: 'vertical_board',
    answerType: 'fraction',
    questionTextTh: '1/4 + 2/4 = ?',
    questionTextEn: '1/4 + 2/4 = ?',
    num1: 1,
    num2: 2,
    operator: '+',
    correctAnswer: '3/4',
    structuredAnswer: { num: 3, den: 4 },
    expectedHesitationThresholdMs: 6000,
    curriculumBenchmarkTh: 'บวกเศษส่วนตัวส่วนเท่ากัน (กระดานเศษส่วน)',
    curriculumBenchmarkEn: 'Fraction Addition (Fraction Board)',
    moduleLevel: 1,
    moduleCustomData: { mode: 'arithmetic', num1: 1, den1: 4, num2: 2, den2: 4, operator: '+' },
    provenance: getProvenanceForArchetype('ARCH_FRAC_L1_COMMON_DEN')
  },
  {
    id: 'pt_frac_2',
    pillar: 'fractions',
    gradeLevel: 'G5-G6',
    difficultyRank: 10,
    displayFormat: 'vertical_board',
    answerType: 'fraction',
    questionTextTh: '7/4 แปลงเป็นจำนวนคละ',
    questionTextEn: 'Convert 7/4 to a mixed number',
    num1: 7,
    num2: 4,
    operator: '÷',
    correctAnswer: '1 3/4',
    structuredAnswer: { whole: 1, num: 3, den: 4 },
    expectedHesitationThresholdMs: 8000,
    curriculumBenchmarkTh: 'เศษเกินและจำนวนคละ (กระดานเศษส่วน)',
    curriculumBenchmarkEn: 'Improper Fractions & Mixed Numbers (Fraction Board)',
    moduleLevel: 2,
    moduleCustomData: { mode: 'improper_to_mixed', num1: 7, den1: 4 },
    provenance: getProvenanceForArchetype('ARCH_FRAC_L2_IMPROPER_TO_MIXED')
  },
  // --- Decimals (Pillar 6) ---
  {
    id: 'pt_dec_1',
    pillar: 'decimals',
    gradeLevel: 'G4-G5',
    difficultyRank: 11,
    displayFormat: 'vertical_board',
    answerType: 'decimal',
    questionTextTh: '2.4 + 3.5 = ?',
    questionTextEn: '2.4 + 3.5 = ?',
    num1: 2.4,
    num2: 3.5,
    operator: '+',
    correctAnswer: '5.9',
    expectedHesitationThresholdMs: 6000,
    curriculumBenchmarkTh: 'การบวกทศนิยม 1 ตำแหน่ง ตั้งจุดตรงกัน (กระดานแนวตั้ง)',
    curriculumBenchmarkEn: '1-place Decimal Addition (Vertical Board)',
    moduleLevel: 1,
    moduleCustomData: { n1: 2.4, n2: 3.5, operator: '+' },
    provenance: getProvenanceForArchetype('ARCH_DEC_L1_ADD')
  },
  {
    id: 'pt_dec_2',
    pillar: 'decimals',
    gradeLevel: 'G5-G6',
    difficultyRank: 12,
    displayFormat: 'vertical_board',
    answerType: 'decimal',
    questionTextTh: '0.4 × 0.3 = ?',
    questionTextEn: '0.4 × 0.3 = ?',
    num1: 0.4,
    num2: 0.3,
    operator: '×',
    correctAnswer: '0.12',
    expectedHesitationThresholdMs: 7000,
    curriculumBenchmarkTh: 'การคูณทศนิยมและนับตำแหน่งทศนิยม (กระดานแนวตั้ง)',
    curriculumBenchmarkEn: 'Decimal Multiplication and Place Counting (Vertical Board)',
    moduleLevel: 3,
    moduleCustomData: { n1: 0.4, n2: 0.3, operator: '×' },
    provenance: getProvenanceForArchetype('ARCH_DEC_L3_MUL')
  }
];

export class ComprehensivePretestEngine {
  static checkDirectAnswer(
    q: PretestQuestion,
    input: {
      singleValue?: string;
      fraction?: { whole?: string; num?: string; den?: string };
      decimal?: { whole?: string; decimal?: string };
      divisionRemainder?: { quotient?: string; remainder?: string };
      placeValueDigits?: Record<string, string>;
    }
  ): boolean {
    if (input.placeValueDigits && Object.keys(input.placeValueDigits).length > 0) {
      const decPlaces = q.answerType === 'decimal' ? (q.correctAnswer.toString().includes('.') ? q.correctAnswer.toString().split('.')[1].length : 0) : 0;
      const assembled = assemblePlaceValueString(input.placeValueDigits, decPlaces > 0, decPlaces);
      if (q.answerType === 'decimal') {
        return Math.abs(parseFloat(assembled) - parseFloat(q.correctAnswer.toString())) < 0.0001;
      }
      return parseInt(assembled, 10) === Number(q.correctAnswer);
    }

    if (q.answerType === 'fraction') {
      if (!input.fraction) return false;
      const expected = q.structuredAnswer;
      if (!expected) return false;
      const studentNum = parseInt(input.fraction.num || '0', 10);
      const studentDen = parseInt(input.fraction.den || '0', 10);
      if (expected.whole !== undefined) {
        const studentWhole = parseInt(input.fraction.whole || '0', 10);
        return studentWhole === expected.whole && studentNum === expected.num && studentDen === expected.den;
      }
      return studentNum === expected.num && studentDen === expected.den;
    }

    if (q.answerType === 'division_remainder') {
      if (!input.divisionRemainder) return false;
      const expected = q.structuredAnswer;
      if (!expected) return false;
      const studentQ = parseInt(input.divisionRemainder.quotient || '0', 10);
      const studentR = parseInt(input.divisionRemainder.remainder || '0', 10);
      return studentQ === expected.quotient && studentR === (expected.remainder || 0);
    }

    if (q.answerType === 'decimal') {
      const val = input.decimal
        ? `${input.decimal.whole || '0'}.${input.decimal.decimal || '0'}`
        : (input.singleValue || '').trim();
      const exp = q.correctAnswer.toString().trim();
      if (!val) return false;
      return Math.abs(parseFloat(val) - parseFloat(exp)) < 0.0001;
    }

    // Default integer
    const val = (input.singleValue || '').trim();
    if (!val) return false;
    return parseInt(val, 10) === Number(q.correctAnswer);
  }

  static evaluate(answers: PretestStudentAnswer[]): PretestPlacementResult {
    let correctCount = 0;
    let totalHesitation = 0;
    const gaps: string[] = [];

    // Map answers by pillar
    const pillarPerformance: Record<string, { correct: number; total: number; slow: number }> = {
      addition: { correct: 0, total: 0, slow: 0 },
      subtraction: { correct: 0, total: 0, slow: 0 },
      multiplication: { correct: 0, total: 0, slow: 0 },
      division: { correct: 0, total: 0, slow: 0 },
      fractions: { correct: 0, total: 0, slow: 0 },
      decimals: { correct: 0, total: 0, slow: 0 }
    };

    answers.forEach((ans) => {
      const q = PRETEST_QUESTION_BATTERY.find((q) => q.id === ans.questionId);
      if (!q) return;

      if (ans.isCorrect) correctCount++;
      totalHesitation += ans.hesitationMs;

      if (pillarPerformance[q.pillar]) {
        pillarPerformance[q.pillar].total++;
        if (ans.isCorrect) {
          pillarPerformance[q.pillar].correct++;
          if (ans.hesitationMs > q.expectedHesitationThresholdMs) {
            pillarPerformance[q.pillar].slow++;
          }
        } else {
          gaps.push(q.curriculumBenchmarkTh);
        }
      }
    });

    const totalQuestions = answers.length || 1;
    const masteryPercentage = Math.round((correctCount / totalQuestions) * 100);
    const avgHesitationMs = Math.round(totalHesitation / totalQuestions);

    // Deducing optimal placement point
    let recommendedModuleId = 'addition';
    let recommendedLevel = 1;
    let assessedGradeLevel = 'ป.1 - ป.2 (Grade 1-2)';

    if (pillarPerformance.addition.correct < pillarPerformance.addition.total) {
      recommendedModuleId = 'addition';
      recommendedLevel = pillarPerformance.addition.correct === 0 ? 1 : 2;
      assessedGradeLevel = 'ป.1 - ป.2 (Grade 1-2)';
    } else if (pillarPerformance.subtraction.correct < pillarPerformance.subtraction.total) {
      recommendedModuleId = 'subtraction';
      recommendedLevel = pillarPerformance.subtraction.correct === 0 ? 1 : 2;
      assessedGradeLevel = 'ป.2 - ป.3 (Grade 2-3)';
    } else if (pillarPerformance.multiplication.correct < pillarPerformance.multiplication.total) {
      recommendedModuleId = 'multiplication';
      recommendedLevel = pillarPerformance.multiplication.correct === 0 ? 1 : 2;
      assessedGradeLevel = 'ป.3 (Grade 3)';
    } else if (pillarPerformance.division.correct < pillarPerformance.division.total) {
      recommendedModuleId = 'division';
      recommendedLevel = pillarPerformance.division.correct === 0 ? 1 : 2;
      assessedGradeLevel = 'ป.3 - ป.4 (Grade 3-4)';
    } else if (pillarPerformance.fractions.correct < pillarPerformance.fractions.total) {
      recommendedModuleId = 'fractions';
      recommendedLevel = 1;
      assessedGradeLevel = 'ป.4 - ป.5 (Grade 4-5)';
    } else if (pillarPerformance.decimals.correct < pillarPerformance.decimals.total) {
      recommendedModuleId = 'decimals';
      recommendedLevel = 1;
      assessedGradeLevel = 'ป.5 - ป.6 (Grade 5-6)';
    } else {
      recommendedModuleId = 'fractions';
      recommendedLevel = 3;
      assessedGradeLevel = 'ป.6 ยอดเยี่ยม (Advanced Grade 6)';
    }

    const summaryTh = `ประเมินระดับพื้นฐาน: ${assessedGradeLevel} ความแม่นยำ ${masteryPercentage}% ความเร็วเฉลี่ย ${avgHesitationMs}ms ต่อข้อ จุดเริ่มต้นแนะนำ: โมดูล ${recommendedModuleId} ระดับ ${recommendedLevel}`;
    const summaryEn = `Assessed Level: ${assessedGradeLevel}, Accuracy: ${masteryPercentage}%, Avg Speed: ${avgHesitationMs}ms. Recommended start: ${recommendedModuleId} Level ${recommendedLevel}`;

    return {
      recommendedModuleId,
      recommendedLevel,
      assessedGradeLevel,
      masteryPercentage,
      totalQuestions,
      correctCount,
      averageHesitationMs: avgHesitationMs,
      identifiedGaps: gaps,
      summaryTh,
      summaryEn
    };
  }
}
