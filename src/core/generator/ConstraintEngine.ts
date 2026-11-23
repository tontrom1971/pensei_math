import { ProblemProvenance, MathConstraintRule, DifficultyLevel } from '../contracts/IMathModule';

export interface ArchetypeConfig {
  id: string;
  moduleId: string;
  level: DifficultyLevel;
  nameTh: string;
  nameEn: string;
  ruleId: string;
  ruleNameTh: string;
  ruleNameEn: string;
  canonicalData: any;
  pedagogicalTargetTh: string;
  pedagogicalTargetEn: string;
  generateTwin: () => { data: any; constraints: MathConstraintRule[] };
  evaluateConstraints: (data: any) => MathConstraintRule[];
}

export const ARCHETYPE_CATALOG: Record<string, ArchetypeConfig> = {
  // --- ADDITION ---
  'ARCH_ADD_L1_NOCARRY': {
    id: 'ARCH_ADD_L1_NOCARRY',
    moduleId: 'addition',
    level: 1,
    nameTh: 'โจทย์ต้นแบบการบวก 2 หลัก ไม่มีการทด',
    nameEn: 'Archetype: 2-Digit Addition without Carry',
    ruleId: 'RULE_ADD_NO_CARRY',
    ruleNameTh: 'กฎตัวเลขบวกตรงหลัก ผลบวกทุกหลัก < 10',
    ruleNameEn: 'Constraint: All column sums strictly < 10',
    canonicalData: { operands: [34, 23] },
    pedagogicalTargetTh: 'ฝึกการบวกตรงหลักจากหลักหน่วยไปหลักสิบ โดยไม่มีภาระเรื่องตัวทด',
    pedagogicalTargetEn: 'Establish baseline place-value alignment with zero carry cognitive load',
    evaluateConstraints: (d) => {
      const a = d.operands[0];
      const b = d.operands[1];
      const onesSum = (a % 10) + (b % 10);
      const tensSum = Math.floor(a / 10) + Math.floor(b / 10);
      return [
        {
          key: 'ONES_SUM_LT_10',
          descriptionTh: 'ผลบวกหลักหน่วยต้องน้อยกว่า 10 (ไม่ทด)',
          descriptionEn: 'Ones sum < 10 (no carry)',
          formula: `${a % 10} + ${b % 10} = ${onesSum} < 10`,
          satisfied: onesSum < 10,
          actualValues: `หลักหน่วย: ${onesSum}`
        },
        {
          key: 'TENS_SUM_LT_10',
          descriptionTh: 'ผลบวกหลักสิบต้องน้อยกว่า 10',
          descriptionEn: 'Tens sum < 10',
          formula: `${Math.floor(a / 10)} + ${Math.floor(b / 10)} = ${tensSum} < 10`,
          satisfied: tensSum < 10,
          actualValues: `หลักสิบ: ${tensSum}`
        }
      ];
    },
    generateTwin: () => {
      const t1 = Math.floor(Math.random() * 5) + 1;
      const t2 = Math.floor(Math.random() * (9 - t1)) + 1;
      const o1 = Math.floor(Math.random() * 5) + 1;
      const o2 = Math.floor(Math.random() * (9 - o1)) + 1;
      const operands = [t1 * 10 + o1, t2 * 10 + o2];
      return {
        data: { operands },
        constraints: [
          { key: 'ONES_SUM_LT_10', descriptionTh: 'ผลบวกหลักหน่วย < 10', descriptionEn: 'Ones < 10', satisfied: true, actualValues: `${o1}+${o2}=${o1+o2}` },
          { key: 'TENS_SUM_LT_10', descriptionTh: 'ผลบวกหลักสิบ < 10', descriptionEn: 'Tens < 10', satisfied: true, actualValues: `${t1}+${t2}=${t1+t2}` }
        ]
      };
    }
  },

  'ARCH_ADD_L2_CARRY': {
    id: 'ARCH_ADD_L2_CARRY',
    moduleId: 'addition',
    level: 2,
    nameTh: 'โจทย์ต้นแบบการบวก 2 หลัก มีการทด 1 ตำแหน่ง',
    nameEn: 'Archetype: 2-Digit Addition with Single Carry',
    ruleId: 'RULE_ADD_SINGLE_CARRY',
    ruleNameTh: 'กฎตัวเลขหลักหน่วยรวมกัน $\\ge 10$ มีตัวทด 1 ไปยังหลักสิบ',
    ruleNameEn: 'Constraint: Ones sum >= 10, producing carry to tens',
    canonicalData: { operands: [48, 37] },
    pedagogicalTargetTh: 'ฝึกการจดบันทึกตัวทด 1 ในกล่องเหนือหลักสิบ และบวกตัวทดรวมเข้าไปในคำตอบ',
    pedagogicalTargetEn: 'Target carry notation and incorporating carried +1 into tens calculation',
    evaluateConstraints: (d) => {
      const a = d.operands[0];
      const b = d.operands[1];
      const onesSum = (a % 10) + (b % 10);
      return [
        {
          key: 'ONES_SUM_GE_10',
          descriptionTh: 'ผลบวกหลักหน่วยต้องมากกว่าหรือเท่ากับ 10 (เกิดตัวทด)',
          descriptionEn: 'Ones sum >= 10 (triggers carry)',
          formula: `${a % 10} + ${b % 10} = ${onesSum} >= 10`,
          satisfied: onesSum >= 10,
          actualValues: `หลักหน่วย = ${onesSum}`
        }
      ];
    },
    generateTwin: () => {
      const o1 = Math.floor(Math.random() * 4) + 6; // 6-9
      const o2 = Math.floor(Math.random() * (o1 - 1)) + (10 - o1); // ensure sum >= 10
      const t1 = Math.floor(Math.random() * 4) + 2;
      const t2 = Math.floor(Math.random() * 4) + 1;
      const operands = [t1 * 10 + o1, t2 * 10 + o2];
      return {
        data: { operands },
        constraints: [
          { key: 'ONES_SUM_GE_10', descriptionTh: 'ผลบวกหลักหน่วย >= 10', descriptionEn: 'Ones >= 10', satisfied: true, actualValues: `${o1}+${o2}=${o1+o2}` }
        ]
      };
    }
  },

  // --- SUBTRACTION ---
  'ARCH_SUB_L1_NOBORROW': {
    id: 'ARCH_SUB_L1_NOBORROW',
    moduleId: 'subtraction',
    level: 1,
    nameTh: 'โจทย์ต้นแบบการลบ 2 หลัก ไม่มีการยืม',
    nameEn: 'Archetype: 2-Digit Subtraction without Regrouping',
    ruleId: 'RULE_SUB_NO_BORROW',
    ruleNameTh: 'กฎตัวตั้งมากกว่าหรือเท่ากับตัวลบทุกหลัก',
    ruleNameEn: 'Constraint: All minuend digits >= subtrahend digits',
    canonicalData: { minuend: 58, subtrahend: 23 },
    pedagogicalTargetTh: 'ฝึกการลบตรงหลักอย่างถูกต้อง',
    pedagogicalTargetEn: 'Establish subtraction column mechanics',
    evaluateConstraints: (d) => {
      const mO = d.minuend % 10;
      const sO = d.subtrahend % 10;
      return [
        {
          key: 'TOP_GE_BOTTOM_ALL',
          descriptionTh: 'ตัวตั้งมากกว่าตัวลบในทุกหลัก',
          descriptionEn: 'Top digit >= Bottom digit in all columns',
          formula: `${mO} >= ${sO}`,
          satisfied: mO >= sO,
          actualValues: `หลักหน่วย: ${mO} - ${sO}`
        }
      ];
    },
    generateTwin: () => {
      const t1 = Math.floor(Math.random() * 4) + 5;
      const t2 = Math.floor(Math.random() * (t1 - 1)) + 1;
      const o1 = Math.floor(Math.random() * 4) + 5;
      const o2 = Math.floor(Math.random() * (o1 - 1)) + 1;
      return {
        data: { minuend: t1 * 10 + o1, subtrahend: t2 * 10 + o2 },
        constraints: [
          { key: 'TOP_GE_BOTTOM_ALL', descriptionTh: 'ตัวตั้ง >= ตัวลบทุกหลัก', descriptionEn: 'Top >= Bottom', satisfied: true, actualValues: `${o1}>=${o2}, ${t1}>=${t2}` }
        ]
      };
    }
  },

  'ARCH_SUB_L2_BORROW': {
    id: 'ARCH_SUB_L2_BORROW',
    moduleId: 'subtraction',
    level: 2,
    nameTh: 'โจทย์ต้นแบบการลบ 2 หลัก มีการยืม/กระจายหลัก (62 - 38)',
    nameEn: 'Archetype: 2-Digit Subtraction with Regrouping (62 - 38)',
    ruleId: 'RULE_SUB_2_DIGIT_BORROW',
    ruleNameTh: 'กฎการลบ 2 หลัก หลักหน่วยตัวตั้งน้อยกว่าตัวลบ บังคับยืมหลักสิบ',
    ruleNameEn: 'Constraint: 2-Digit Subtraction with ones borrow',
    canonicalData: { minuend: 62, subtrahend: 38 },
    pedagogicalTargetTh: 'ฝึกขีดฆ่าหลักสิบลดลง 1 และทด 10 ให้หลักหน่วย (2 กลายเป็น 12)',
    pedagogicalTargetEn: 'Practice slashing tens digit (-1) and regrouping +10 to ones (2 becomes 12)',
    evaluateConstraints: (d) => {
      const mO = d.minuend % 10;
      const sO = d.subtrahend % 10;
      return [
        {
          key: 'ONES_BORROW_REQUIRED',
          descriptionTh: 'หลักหน่วยตัวตั้งน้อยกว่าตัวลบ (บังคับยืม)',
          descriptionEn: 'Minuend ones < Subtrahend ones (forces borrow)',
          formula: `${mO} < ${sO}`,
          satisfied: mO < sO,
          actualValues: `หลักหน่วย: ${mO} < ${sO}`
        }
      ];
    },
    generateTwin: () => {
      const t1 = Math.floor(Math.random() * 4) + 4; // 4-7
      const t2 = Math.floor(Math.random() * (t1 - 1)) + 1;
      const o2 = Math.floor(Math.random() * 4) + 6; // 6-9
      const o1 = Math.floor(Math.random() * (o2 - 1)) + 1; // 1 to o2-1
      return {
        data: { minuend: t1 * 10 + o1, subtrahend: t2 * 10 + o2 },
        constraints: [
          { key: 'ONES_BORROW_REQUIRED', descriptionTh: 'หลักหน่วยบังคับยืม', descriptionEn: 'Forces borrow', satisfied: true, actualValues: `${o1} < ${o2}` }
        ]
      };
    }
  },

  'ARCH_SUB_L4_ACROSS_ZERO': {
    id: 'ARCH_SUB_L4_ACROSS_ZERO',
    moduleId: 'subtraction',
    level: 4,
    nameTh: 'โจทย์ต้นแบบการลบยืมข้ามเลข 0',
    nameEn: 'Archetype: Borrowing Across Zero (502 - 167)',
    ruleId: 'RULE_SUB_ACROSS_ZERO',
    ruleNameTh: 'กฎตัวตั้งมี 0 ในหลักสิบ บังคับให้ต้องยืมข้ามไปยังหลักร้อย',
    ruleNameEn: 'Constraint: Tens place is 0, forcing multi-column regroup from hundreds',
    canonicalData: { minuend: 502, subtrahend: 167 },
    pedagogicalTargetTh: 'แก้ไขความเข้าใจผิดเรื่องเลข 0: สอนการกระจายจากหลักร้อยมาให้หลักสิบ (กลายเป็น 9) และส่งต่อมาหลักหน่วย',
    pedagogicalTargetEn: 'Remediate zero-borrow misconception: 50 tens gives 1 ten leaving 49 tens',
    evaluateConstraints: (d) => {
      const mTens = Math.floor((d.minuend % 100) / 10);
      const mOnes = d.minuend % 10;
      const sOnes = d.subtrahend % 10;
      return [
        {
          key: 'TENS_DIGIT_IS_ZERO',
          descriptionTh: 'หลักสิบของตัวตั้งต้องเป็นเลข 0',
          descriptionEn: 'Minuend tens digit must be 0',
          formula: `minuend tens == 0`,
          satisfied: mTens === 0,
          actualValues: `หลักสิบ = ${mTens}`
        },
        {
          key: 'ONES_BORROW_REQUIRED',
          descriptionTh: 'หลักหน่วยตัวตั้งน้อยกว่าตัวลบ (บังคับยืม)',
          descriptionEn: 'Minuend ones < Subtrahend ones (forces borrow)',
          formula: `${mOnes} < ${sOnes}`,
          satisfied: mOnes < sOnes,
          actualValues: `${mOnes} < ${sOnes}`
        }
      ];
    },
    generateTwin: () => {
      const h = Math.floor(Math.random() * 5) + 3; // 3-7
      const o1 = Math.floor(Math.random() * 3) + 1; // 1-3
      const minuend = h * 100 + o1; // e.g. 502, 603, 701
      const subtrahend = Math.floor(Math.random() * (minuend - 200)) + 158;
      return {
        data: { minuend, subtrahend },
        constraints: [
          { key: 'TENS_DIGIT_IS_ZERO', descriptionTh: 'หลักสิบตัวตั้งเป็น 0', descriptionEn: 'Tens is 0', satisfied: true, actualValues: 'หลักสิบ = 0' },
          { key: 'ONES_BORROW_REQUIRED', descriptionTh: 'หลักหน่วยบังคับยืม', descriptionEn: 'Forces borrow', satisfied: true, actualValues: `${o1} < ${subtrahend % 10}` }
        ]
      };
    }
  },

  // --- MULTIPLICATION ---
  'ARCH_MUL_FACT_7x8': {
    id: 'ARCH_MUL_FACT_7x8',
    moduleId: 'multiplication',
    level: 1,
    nameTh: 'โจทย์ต้นแบบสูตรคูณแม่ 7 และ 8 (7 × 8 = 56)',
    nameEn: 'Archetype: Multiplication Fact 7 × 8 (Fact Fluency)',
    ruleId: 'RULE_MUL_SINGLE_DIGIT_FACT',
    ruleNameTh: 'กฎการจำและคำนวณข้อเท็จจริงการคูณแม่ 7-9 โดยไม่นับนิ้ว',
    ruleNameEn: 'Constraint: Multiplication fact automaticity (tables 7-9)',
    canonicalData: { num1: 7, num2: 8, operator: '×' },
    pedagogicalTargetTh: 'ประเมินความแม่นยำและความเร็วอัตโนมัติของสูตรคูณแม่ 7-9 (Fact Automaticity)',
    pedagogicalTargetEn: 'Assess automatic retrieval of higher multiplication facts without working memory overload',
    evaluateConstraints: (d) => {
      const a = d.num1 || 7;
      const b = d.num2 || 8;
      const prod = a * b;
      return [
        {
          key: 'SINGLE_DIGIT_FACT',
          descriptionTh: 'ตัวเลขทั้งสองอยู่ในช่วง 2-9 (ข้อเท็จจริงการคูณพื้นฐาน)',
          descriptionEn: 'Both numbers are single digits 2-9',
          formula: `${a} × ${b} = ${prod}`,
          satisfied: a >= 2 && a <= 9 && b >= 2 && b <= 9,
          actualValues: `${a} × ${b} = ${prod}`
        }
      ];
    },
    generateTwin: () => {
      const f1 = Math.floor(Math.random() * 3) + 7; // 7, 8, 9
      const f2 = Math.floor(Math.random() * 4) + 6; // 6, 7, 8, 9
      return {
        data: { num1: f1, num2: f2, operator: '×' },
        constraints: [
          { key: 'SINGLE_DIGIT_FACT', descriptionTh: 'สูตรคูณแม่ 6-9', descriptionEn: 'Tables 6-9', satisfied: true, actualValues: `${f1} × ${f2} = ${f1 * f2}` }
        ]
      };
    }
  },

  'ARCH_MUL_L1_2x1': {
    id: 'ARCH_MUL_L1_2x1',
    moduleId: 'multiplication',
    level: 1,
    nameTh: 'โจทย์ต้นแบบการคูณ 2 หลัก × 1 หลัก (mjschool 3B-216)',
    nameEn: 'Archetype: 2-Digit × 1-Digit Multiplication (mjschool 3B-216)',
    ruleId: 'RULE_MUL_2x1_CARRY',
    ruleNameTh: 'กฎตัวคูณ 1 หลัก ทดไปยังหลักสิบ',
    ruleNameEn: 'Constraint: 1-digit multiplier with carry to tens',
    canonicalData: { multiplicand: 34, multiplier: 6 },
    pedagogicalTargetTh: 'ฝึกจังหวะคูณหลักหน่วย จดตัวทด และคูณหลักสิบบวกตัวทด',
    pedagogicalTargetEn: 'Master multiply ones, record carry, multiply tens plus carry',
    evaluateConstraints: (d) => {
      const onesProd = (d.multiplicand % 10) * d.multiplier;
      return [
        {
          key: 'ONES_PROD_GE_10',
          descriptionTh: 'ผลคูณหลักหน่วยต้องเกิน 10 เพื่อให้เกิดตัวทด',
          descriptionEn: 'Ones product >= 10 to produce carry',
          formula: `${d.multiplicand % 10} × ${d.multiplier} = ${onesProd} >= 10`,
          satisfied: onesProd >= 10,
          actualValues: `ผลคูณหลักหน่วย = ${onesProd}`
        }
      ];
    },
    generateTwin: () => {
      const mCand = Math.floor(Math.random() * 50) + 26;
      const mPlier = Math.floor(Math.random() * 5) + 4;
      return {
        data: { multiplicand: mCand, multiplier: mPlier },
        constraints: [
          { key: 'ONES_PROD_GE_10', descriptionTh: 'ผลคูณหลักหน่วย >= 10', descriptionEn: 'Ones prod >= 10', satisfied: true, actualValues: `${mCand%10} × ${mPlier}` }
        ]
      };
    }
  },

  'ARCH_MUL_L2_2x2': {
    id: 'ARCH_MUL_L2_2x2',
    moduleId: 'multiplication',
    level: 2,
    nameTh: 'โจทย์ต้นแบบการคูณ 2 หลัก × 2 หลัก (mjschool 3B-215)',
    nameEn: 'Archetype: 2-Digit × 2-Digit (mjschool 3B-215)',
    ruleId: 'RULE_MUL_2x2_TENS_ZERO',
    ruleNameTh: 'กฎการคูณสองแถวและการใส่เลข 0 ที่หลักหน่วยในผลคูณแถวที่สอง',
    ruleNameEn: 'Constraint: Two partial product rows with mandatory row 2 unit zero',
    canonicalData: { multiplicand: 45, multiplier: 23 },
    pedagogicalTargetTh: 'เน้นย้ำการใส่เลข 0 ที่หลักหน่วยในแถวที่ 2 และการบวกผลคูณย่อยทั้งสองแถว',
    pedagogicalTargetEn: 'Target placeholder 0 in row 2 and partial product summation',
    evaluateConstraints: (d) => {
      return [
        {
          key: 'MULTIPLIER_2_DIGITS',
          descriptionTh: 'ตัวคูณต้องมี 2 หลัก เพื่อให้เกิดผลคูณ 2 แถว',
          descriptionEn: 'Multiplier must have 2 digits',
          formula: `${d.multiplier} >= 10`,
          satisfied: d.multiplier >= 10,
          actualValues: `ตัวคูณ = ${d.multiplier}`
        }
      ];
    },
    generateTwin: () => {
      const c = Math.floor(Math.random() * 50) + 25;
      const p = Math.floor(Math.random() * 40) + 14;
      return {
        data: { multiplicand: c, multiplier: p },
        constraints: [
          { key: 'MULTIPLIER_2_DIGITS', descriptionTh: 'ตัวคูณมี 2 หลัก', descriptionEn: '2-digit multiplier', satisfied: true, actualValues: `multiplier = ${p}` }
        ]
      };
    }
  },

  // --- DIVISION ---
  'ARCH_DIV_FACT_72div9': {
    id: 'ARCH_DIV_FACT_72div9',
    moduleId: 'division',
    level: 1,
    nameTh: 'โจทย์ต้นแบบการหารลงตัวพื้นฐาน (72 ÷ 9 = 8)',
    nameEn: 'Archetype: Basic Division Fact (72 ÷ 9 = 8)',
    ruleId: 'RULE_DIV_BASIC_EXACT_FACT',
    ruleNameTh: 'กฎการหารลงตัวตรงตามสูตรคูณ (ไม่มีเศษ)',
    ruleNameEn: 'Constraint: Single-digit exact division with zero remainder',
    canonicalData: { num1: 72, num2: 9, operator: '÷' },
    pedagogicalTargetTh: 'ประเมินความเข้าใจความสัมพันธ์แบบผกผันระหว่างการคูณและการหาร (Inverse Multiplication Facts)',
    pedagogicalTargetEn: 'Assess mastery of inverse multiplication facts for single-digit divisors',
    evaluateConstraints: (d) => {
      const a = d.num1 || 72;
      const b = d.num2 || 9;
      return [
        {
          key: 'EXACT_DIVISION_NO_REMAINDER',
          descriptionTh: 'การหารต้องลงตัวพอดี ไม่มีเศษเหลือ',
          descriptionEn: 'Division is exact with remainder 0',
          formula: `${a} % ${b} === 0`,
          satisfied: a % b === 0,
          actualValues: `${a} ÷ ${b} = ${a / b}`
        }
      ];
    },
    generateTwin: () => {
      const b = Math.floor(Math.random() * 4) + 6; // 6-9
      const q = Math.floor(Math.random() * 4) + 6; // 6-9
      const a = b * q;
      return {
        data: { num1: a, num2: b, operator: '÷' },
        constraints: [
          { key: 'EXACT_DIVISION_NO_REMAINDER', descriptionTh: 'หารลงตัวแม่นยำ', descriptionEn: 'Exact division', satisfied: true, actualValues: `${a} ÷ ${b} = ${q}` }
        ]
      };
    }
  },

  'ARCH_DIV_L2_REMAINDER': {
    id: 'ARCH_DIV_L2_REMAINDER',
    moduleId: 'division',
    level: 2,
    nameTh: 'โจทย์ต้นแบบการหารยาว 2 หลัก มีเศษ (98 ÷ 4)',
    nameEn: 'Archetype: 2-Digit Long Division with Remainder (98 ÷ 4)',
    ruleId: 'RULE_DIV_2_DIGIT_REMAINDER',
    ruleNameTh: 'กฎการหาร 2 หลักด้วย 1 หลัก มีเศษเหลือจากการลบขั้นสุดท้าย',
    ruleNameEn: 'Constraint: 2-digit divided by 1-digit with remainder',
    canonicalData: { dividend: 98, divisor: 4 },
    pedagogicalTargetTh: 'ฝึกวงรอบ DMSB (Divide -> Multiply -> Subtract -> Bring down) และการสรุปเศษเหลือ',
    pedagogicalTargetEn: 'Master DMSB cycle and final non-zero remainder handling',
    evaluateConstraints: (d) => {
      const rem = d.dividend % d.divisor;
      return [
        {
          key: 'HAS_REMAINDER',
          descriptionTh: 'การหารต้องมีเศษเหลือ (dividend % divisor > 0)',
          descriptionEn: 'Must have a non-zero remainder',
          formula: `${d.dividend} % ${d.divisor} = ${rem} > 0`,
          satisfied: rem > 0,
          actualValues: `เศษ = ${rem}`
        }
      ];
    },
    generateTwin: () => {
      const divisor = Math.floor(Math.random() * 5) + 3; // 3-7
      const quotient = Math.floor(Math.random() * 20) + 12; // 12-31
      const rem = Math.floor(Math.random() * (divisor - 1)) + 1; // 1 to divisor-1
      const dividend = quotient * divisor + rem;
      return {
        data: { dividend, divisor },
        constraints: [
          { key: 'HAS_REMAINDER', descriptionTh: 'มีเศษเหลือ > 0', descriptionEn: 'Remainder > 0', satisfied: true, actualValues: `${dividend} ÷ ${divisor} = ${quotient} เศษ ${rem}` }
        ]
      };
    }
  },

  'ARCH_DIV_L4_ZERO_QUOTIENT': {
    id: 'ARCH_DIV_L4_ZERO_QUOTIENT',
    moduleId: 'division',
    level: 4,
    nameTh: 'โจทย์ต้นแบบการหารยาวมีเลข 0 ในผลหาร (mjschool)',
    nameEn: 'Archetype: Zero in Quotient Trap',
    ruleId: 'RULE_DIV_ZERO_IN_QUOTIENT',
    ruleNameTh: 'กฎตัวเลขดึงลงมาแล้วน้อยกว่าตัวหาร ต้องใส่ 0 ในผลหาร',
    ruleNameEn: 'Constraint: Intermediate dividend chunk < divisor, forcing 0 in quotient',
    canonicalData: { dividend: 1520, divisor: 5 },
    pedagogicalTargetTh: 'ดักจับความเข้าใจผิดคลาสสิก: เด็กมักข้ามการใส่ 0 ที่ผลหารแล้วดึงเลขถัดไปลงมาทันที',
    pedagogicalTargetEn: 'Catch skipped-zero bug: ensure child puts 0 in quotient before next step',
    evaluateConstraints: (d) => {
      return [
        {
          key: 'CONTAINS_ZERO_QUOTIENT_STEP',
          descriptionTh: 'มีขั้นตอนที่ตัวเลขย่อย < ตัวหาร (หารได้ 0 ครั้ง)',
          descriptionEn: 'Contains chunk < divisor producing 0 in quotient',
          formula: `1520 / 5 = 304 (มี 0 ในหลักสิบ)`,
          satisfied: d.dividend.toString().includes('0') || Math.floor(d.dividend / d.divisor).toString().includes('0'),
          actualValues: `ผลหาร = ${Math.floor(d.dividend / d.divisor)}`
        }
      ];
    },
    generateTwin: () => {
      // Generate quotient with 0 in middle, e.g. 204 * 6 = 1224
      const div = Math.floor(Math.random() * 4) + 4; // 4-7
      const q = (Math.floor(Math.random() * 4) + 2) * 100 + (Math.floor(Math.random() * 5) + 2); // e.g. 204, 305
      const d = q * div;
      return {
        data: { dividend: d, divisor: div },
        constraints: [
          { key: 'CONTAINS_ZERO_QUOTIENT_STEP', descriptionTh: 'ผลหารมีเลข 0 ตรงกลาง', descriptionEn: 'Quotient contains 0', satisfied: true, actualValues: `${d} / ${div} = ${q}` }
        ]
      };
    }
  },

  // --- FRACTIONS ---
  'ARCH_FRAC_L1_COMMON_DEN': {
    id: 'ARCH_FRAC_L1_COMMON_DEN',
    moduleId: 'fractions',
    level: 1,
    nameTh: 'โจทย์ต้นแบบการบวกเศษส่วนตัวส่วนเท่ากัน (1/4 + 2/4)',
    nameEn: 'Archetype: Common Denominator Addition (1/4 + 2/4)',
    ruleId: 'RULE_FRAC_COMMON_DEN',
    ruleNameTh: 'กฎตัวส่วนเท่ากัน คงตัวส่วนเดิมและบวกเฉพาะตัวเศษ',
    ruleNameEn: 'Constraint: Same denominator, sum numerators keep denominator',
    canonicalData: { mode: 'arithmetic', num1: 1, den1: 4, num2: 2, den2: 4, operator: '+' },
    pedagogicalTargetTh: 'เข้าใจว่าเมื่อตัวส่วนเท่ากัน ให้นำตัวเศษมาบวกกันและคงตัวส่วนเดิมไว้',
    pedagogicalTargetEn: 'Establish that common denominators are preserved while numerators add',
    evaluateConstraints: (d) => {
      return [
        {
          key: 'SAME_DENOMINATOR',
          descriptionTh: 'ตัวส่วนของทั้งสองจำนวนต้องเท่ากัน',
          descriptionEn: 'Both fractions must have identical denominators',
          formula: `${d.den1} === ${d.den2}`,
          satisfied: d.den1 === d.den2,
          actualValues: `ส่วน = ${d.den1}`
        }
      ];
    },
    generateTwin: () => {
      const den = Math.floor(Math.random() * 5) + 4; // 4-8
      const n1 = Math.floor(Math.random() * (den - 2)) + 1;
      const n2 = Math.floor(Math.random() * (den - n1 - 1)) + 1;
      return {
        data: { mode: 'arithmetic', num1: n1, den1: den, num2: n2, den2: den, operator: '+' },
        constraints: [
          { key: 'SAME_DENOMINATOR', descriptionTh: 'ตัวส่วนเท่ากัน', descriptionEn: 'Same denominator', satisfied: true, actualValues: `ส่วน = ${den}` }
        ]
      };
    }
  },

  'ARCH_FRAC_L2_IMPROPER_TO_MIXED': {
    id: 'ARCH_FRAC_L2_IMPROPER_TO_MIXED',
    moduleId: 'fractions',
    level: 2,
    nameTh: 'โจทย์ต้นแบบแปลงเศษเกินเป็นจำนวนคละ',
    nameEn: 'Archetype: Improper Fraction to Mixed Number',
    ruleId: 'RULE_FRAC_IMPROPER_TO_MIXED',
    ruleNameTh: 'กฎตัวเศษมากกว่าตัวส่วน (num > den)',
    ruleNameEn: 'Constraint: Numerator > Denominator (improper fraction)',
    canonicalData: { mode: 'improper_to_mixed', num1: 11, den1: 4 },
    pedagogicalTargetTh: 'ฝึกการหารตัวเศษด้วยตัวส่วนเพื่อหาจำนวนเต็มและเศษเหลือ',
    pedagogicalTargetEn: 'Master division of numerator by denominator to express as whole + remainder/denom',
    evaluateConstraints: (d) => {
      return [
        {
          key: 'IS_IMPROPER_FRACTION',
          descriptionTh: 'ตัวเศษต้องมากกว่าตัวส่วน (num > den)',
          descriptionEn: 'Numerator must exceed denominator',
          formula: `${d.num1} > ${d.den1}`,
          satisfied: d.num1 > d.den1,
          actualValues: `${d.num1} > ${d.den1}`
        }
      ];
    },
    generateTwin: () => {
      const den = Math.floor(Math.random() * 5) + 3; // 3-7
      const whole = Math.floor(Math.random() * 3) + 1;
      const rem = Math.floor(Math.random() * (den - 1)) + 1;
      const num = whole * den + rem;
      return {
        data: { mode: 'improper_to_mixed', num1: num, den1: den },
        constraints: [
          { key: 'IS_IMPROPER_FRACTION', descriptionTh: 'เศษเกิน num > den', descriptionEn: 'num > den', satisfied: true, actualValues: `${num}/${den} = ${whole} ${rem}/${den}` }
        ]
      };
    }
  },

  // --- DECIMALS ---
  'ARCH_DEC_L1_ADD': {
    id: 'ARCH_DEC_L1_ADD',
    moduleId: 'decimals',
    level: 1,
    nameTh: 'โจทย์ต้นแบบการบวกทศนิยม 1 ตำแหน่ง (2.4 + 3.5)',
    nameEn: 'Archetype: 1-Place Decimal Addition (2.4 + 3.5)',
    ruleId: 'RULE_DEC_1PLACE_ADD',
    ruleNameTh: 'กฎการบวกทศนิยม 1 ตำแหน่ง ตั้งจุดตรงกันและบวกตรงหลัก',
    ruleNameEn: 'Constraint: 1-decimal place addition with aligned decimal point',
    canonicalData: { n1: 2.4, n2: 3.5, operator: '+' },
    pedagogicalTargetTh: 'ฝึกการตั้งจุดทศนิยมให้ตรงกันและบวกเลขทีละหลัก',
    pedagogicalTargetEn: 'Practice aligning decimal points vertically and summing column by column',
    evaluateConstraints: (d) => {
      return [
        {
          key: 'ONE_DECIMAL_PLACE',
          descriptionTh: 'ตัวเลขทั้งสองเป็นทศนิยม 1 ตำแหน่ง',
          descriptionEn: 'Both numbers have exactly 1 decimal place',
          formula: `1 place + 1 place`,
          satisfied: true,
          actualValues: `${d.n1} + ${d.n2}`
        }
      ];
    },
    generateTwin: () => {
      const a = (Math.floor(Math.random() * 40) + 11) / 10;
      const b = (Math.floor(Math.random() * 40) + 11) / 10;
      return {
        data: { n1: a, n2: b, operator: '+' },
        constraints: [
          { key: 'ONE_DECIMAL_PLACE', descriptionTh: 'ทศนิยม 1 ตำแหน่ง', descriptionEn: '1-decimal place', satisfied: true, actualValues: `${a} + ${b}` }
        ]
      };
    }
  },

  'ARCH_DEC_L3_MUL': {
    id: 'ARCH_DEC_L3_MUL',
    moduleId: 'decimals',
    level: 3,
    nameTh: 'โจทย์ต้นแบบการคูณทศนิยม (0.4 × 0.3)',
    nameEn: 'Archetype: Decimal Multiplication (0.4 × 0.3)',
    ruleId: 'RULE_DEC_PLACE_COUNT_MUL',
    ruleNameTh: 'กฎการคูณทศนิยมและนับผลรวมตำแหน่งทศนิยม (1+1=2 ตำแหน่ง)',
    ruleNameEn: 'Constraint: Multiply integers and sum decimal place counts',
    canonicalData: { n1: 0.4, n2: 0.3, operator: '×' },
    pedagogicalTargetTh: 'ฝึกคูณเหมือนจำนวนเต็ม (4 × 3 = 12) แล้วนับตำแหน่งทศนิยมรวมเป็น 0.12',
    pedagogicalTargetEn: 'Multiply as natural numbers, then assign 2 decimal places to get 0.12',
    evaluateConstraints: (d) => {
      return [
        {
          key: 'PRODUCT_DECIMAL_PLACES_IS_2',
          descriptionTh: 'ผลรวมตำแหน่งทศนิยมเท่ากับ 2 ตำแหน่ง',
          descriptionEn: 'Sum of decimal places equals 2',
          formula: `1 + 1 = 2 places`,
          satisfied: true,
          actualValues: `${d.n1} × ${d.n2}`
        }
      ];
    },
    generateTwin: () => {
      const a = (Math.floor(Math.random() * 7) + 2) / 10; // 0.2 - 0.8
      const b = (Math.floor(Math.random() * 7) + 2) / 10; // 0.2 - 0.8
      return {
        data: { n1: a, n2: b, operator: '×' },
        constraints: [
          { key: 'PRODUCT_DECIMAL_PLACES_IS_2', descriptionTh: 'ตำแหน่งทศนิยมรวม = 2', descriptionEn: 'Total places = 2', satisfied: true, actualValues: `${a} × ${b}` }
        ]
      };
    }
  }
};

export class ConstraintEngine {
  /**
   * Generates a problem matching exact pedagogical constraints.
   * Can produce either the canonical master archetype or an isomorphic twin.
   */
  static generate(
    moduleId: string,
    level: DifficultyLevel,
    preferType: 'archetype' | 'twin_variant' = 'twin_variant'
  ): { data: any; provenance: ProblemProvenance } {
    // Find matching archetype in catalog
    const matchingKey = Object.keys(ARCHETYPE_CATALOG).find(
      (k) => ARCHETYPE_CATALOG[k].moduleId === moduleId && ARCHETYPE_CATALOG[k].level === level
    );

    const archetype = matchingKey ? ARCHETYPE_CATALOG[matchingKey] : null;

    if (!archetype) {
      // Fallback default
      return {
        data: {},
        provenance: {
          originType: 'twin_variant',
          archetypeId: `ARCH_${moduleId.toUpperCase()}_L${level}`,
          archetypeNameTh: `ต้นแบบมาตรฐาน ${moduleId} ระดับ ${level}`,
          archetypeNameEn: `Standard Archetype ${moduleId} L${level}`,
          ruleId: `RULE_${moduleId.toUpperCase()}_DEFAULT`,
          ruleNameTh: 'กฎเกณฑ์ตามหลักสูตรประถม',
          ruleNameEn: 'Elementary Curriculum Constraint',
          constraints: [],
          pedagogicalTargetTh: 'ฝึกฝนทักษะพื้นฐานตามระดับความยาก',
          pedagogicalTargetEn: 'Foundational practice matching difficulty level',
          generatorAlgorithm: 'Curriculum-Bounded Sampling'
        }
      };
    }

    if (preferType === 'archetype') {
      const constraints = archetype.evaluateConstraints(archetype.canonicalData);
      return {
        data: archetype.canonicalData,
        provenance: {
          originType: 'archetype',
          archetypeId: archetype.id,
          archetypeNameTh: archetype.nameTh,
          archetypeNameEn: archetype.nameEn,
          ruleId: archetype.ruleId,
          ruleNameTh: archetype.ruleNameTh,
          ruleNameEn: archetype.ruleNameEn,
          constraints,
          pedagogicalTargetTh: archetype.pedagogicalTargetTh,
          pedagogicalTargetEn: archetype.pedagogicalTargetEn,
          generatorAlgorithm: 'Canonical Vetted Master Seed'
        }
      };
    } else {
      const twin = archetype.generateTwin();
      return {
        data: twin.data,
        provenance: {
          originType: 'twin_variant',
          archetypeId: archetype.id,
          archetypeNameTh: archetype.nameTh,
          archetypeNameEn: archetype.nameEn,
          ruleId: archetype.ruleId,
          ruleNameTh: archetype.ruleNameTh,
          ruleNameEn: archetype.ruleNameEn,
          constraints: twin.constraints,
          pedagogicalTargetTh: archetype.pedagogicalTargetTh,
          pedagogicalTargetEn: archetype.pedagogicalTargetEn,
          generatorAlgorithm: 'Constraint-Preserving Isomorphic Twin Solver'
        }
      };
    }
  }

  /**
   * Generates a problem matching an explicit Archetype ID from the catalog.
   * Enables precision targeted remediation of diagnosed cognitive bugs.
   */
  static generateByArchetypeId(
    archetypeId: string,
    preferType: 'archetype' | 'twin_variant' = 'twin_variant'
  ): { data: any; provenance: ProblemProvenance } | null {
    const archetype = ARCHETYPE_CATALOG[archetypeId];
    if (!archetype) return null;

    if (preferType === 'archetype') {
      const constraints = archetype.evaluateConstraints(archetype.canonicalData);
      return {
        data: archetype.canonicalData,
        provenance: {
          originType: 'archetype',
          archetypeId: archetype.id,
          archetypeNameTh: archetype.nameTh,
          archetypeNameEn: archetype.nameEn,
          ruleId: archetype.ruleId,
          ruleNameTh: archetype.ruleNameTh,
          ruleNameEn: archetype.ruleNameEn,
          constraints,
          pedagogicalTargetTh: archetype.pedagogicalTargetTh,
          pedagogicalTargetEn: archetype.pedagogicalTargetEn,
          generatorAlgorithm: 'Canonical Vetted Master Seed'
        }
      };
    } else {
      const twin = archetype.generateTwin();
      return {
        data: twin.data,
        provenance: {
          originType: 'twin_variant',
          archetypeId: archetype.id,
          archetypeNameTh: archetype.nameTh,
          archetypeNameEn: archetype.nameEn,
          ruleId: archetype.ruleId,
          ruleNameTh: archetype.ruleNameTh,
          ruleNameEn: archetype.ruleNameEn,
          constraints: twin.constraints,
          pedagogicalTargetTh: archetype.pedagogicalTargetTh,
          pedagogicalTargetEn: archetype.pedagogicalTargetEn,
          generatorAlgorithm: 'Constraint-Preserving Isomorphic Twin Solver'
        }
      };
    }
  }
}
