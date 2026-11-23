import { mathDb, IStudentMisconception } from '../db/isolatedDb';
import { cognitiveTelemetry } from '../telemetry/CognitiveTelemetryService';
import { ConstraintEngine, ARCHETYPE_CATALOG } from '../generator/ConstraintEngine';
import { IMathModule, IMathProblem, DifficultyLevel } from '../contracts/IMathModule';

export interface BugRemediationTarget {
  bugCode: string;
  archetypeId: string;
  labelTh: string;
  labelEn: string;
  pedagogicalAdviceTh: string;
  pedagogicalAdviceEn: string;
}

export const BUG_REMEDIATION_MAP: Record<string, BugRemediationTarget> = {
  // Addition
  'ADD_FORGOT_CARRY': {
    bugCode: 'ADD_FORGOT_CARRY',
    archetypeId: 'ARCH_ADD_L2_CARRY',
    labelTh: 'ซ่อมแซม: การบวกแบบมีตัวทด',
    labelEn: 'Remediation: Addition with Regrouping',
    pedagogicalAdviceTh: 'ฝึกการบวกโดยให้บวกตัวทดเป็นตัวแรกเสมอ',
    pedagogicalAdviceEn: 'Add carry first to prevent omission'
  },
  'ADD_DOUBLE_CARRY': {
    bugCode: 'ADD_DOUBLE_CARRY',
    archetypeId: 'ARCH_ADD_L2_CARRY',
    labelTh: 'ซ่อมแซม: การบวกตัวทดเพียงครั้งเดียว',
    labelEn: 'Remediation: Single Carry Addition',
    pedagogicalAdviceTh: 'ขีดฆ่าตัวทดทันทีเมื่อบวกเสร็จแล้ว',
    pedagogicalAdviceEn: 'Cross off carry immediately'
  },
  'ADD_COL_ALIGNMENT_ERROR': {
    bugCode: 'ADD_COL_ALIGNMENT_ERROR',
    archetypeId: 'ARCH_ADD_L1_NOCARRY',
    labelTh: 'ซ่อมแซม: การบวกตรงหลัก',
    labelEn: 'Remediation: Column Alignment',
    pedagogicalAdviceTh: 'ใช้ตารางกั้นหลักเพื่อความแม่นยำ',
    pedagogicalAdviceEn: 'Align place values strictly'
  },

  // Subtraction
  'SUB_REVERSED_DIGITS': {
    bugCode: 'SUB_REVERSED_DIGITS',
    archetypeId: 'ARCH_SUB_L2_BORROW',
    labelTh: 'ซ่อมแซม: การลบแบบกระจายหลัก (ห้ามสลับตัวเลข)',
    labelEn: 'Remediation: Minuend Borrowing (Never Flip Digits)',
    pedagogicalAdviceTh: 'ตัวบนน้อยกว่าตัวลบ ห้ามสลับลบ ต้องกระจายจากหลักหน้า',
    pedagogicalAdviceEn: 'Minuend < subtrahend: borrow from left neighbor'
  },
  'SUB_FORGOT_TO_DECREMENT_BORROW': {
    bugCode: 'SUB_FORGOT_TO_DECREMENT_BORROW',
    archetypeId: 'ARCH_SUB_L2_BORROW',
    labelTh: 'ซ่อมแซม: การลดค่าหลักที่ถูกยืม (-1)',
    labelEn: 'Remediation: Decrement Borrowed Digit',
    pedagogicalAdviceTh: 'ขีดฆ่าตัวเลขที่ถูกยืม แล้วเขียนตัวเลขใหม่ที่ลดลง 1',
    pedagogicalAdviceEn: 'Slash borrowed digit and decrement by 1'
  },
  'SUB_BORROW_ACROSS_ZERO_CONFUSION': {
    bugCode: 'SUB_BORROW_ACROSS_ZERO_CONFUSION',
    archetypeId: 'ARCH_SUB_L4_ACROSS_ZERO',
    labelTh: 'ซ่อมแซม: การยืมข้ามเลข 0',
    labelEn: 'Remediation: Borrowing Across Zero',
    pedagogicalAdviceTh: 'มองเป็นกลุ่มสิบ หรือยืมจากหลักร้อยมาให้หลักสิบกลายเป็น 9',
    pedagogicalAdviceEn: 'Borrow across 0: tens becomes 9'
  },

  // Multiplication
  'MUL_TIMES_TABLE_INCORRECT': {
    bugCode: 'MUL_TIMES_TABLE_INCORRECT',
    archetypeId: 'ARCH_MUL_FACT_7x8',
    labelTh: 'ซ่อมแซม: แม่สูตรคูณความเร็วแม่นยำ',
    labelEn: 'Remediation: Times Table Recall',
    pedagogicalAdviceTh: 'ฝึกท่องสูตรคูณคู่แม่นยำและเชื่อมโยงกับกลุ่มตัวเลข',
    pedagogicalAdviceEn: 'Anchor to known multiplication facts'
  },
  'AUTOMATICITY_HESITATION_HIGH': {
    bugCode: 'AUTOMATICITY_HESITATION_HIGH',
    archetypeId: 'ARCH_MUL_FACT_7x8',
    labelTh: 'ซ่อมแซม: ความคล่องแคล่วในการนึกเลข',
    labelEn: 'Remediation: Fact Automaticity',
    pedagogicalAdviceTh: 'ฝึกการตอบสูตรคูณแบบรวดเร็วและมั่นใจ',
    pedagogicalAdviceEn: 'Drill rapid retrieval facts'
  },
  'MUL_FORGOT_CARRY': {
    bugCode: 'MUL_FORGOT_CARRY',
    archetypeId: 'ARCH_MUL_L1_2x1',
    labelTh: 'ซ่อมแซม: การบวกตัวทดของการคูณ',
    labelEn: 'Remediation: Multiplication with Carry',
    pedagogicalAdviceTh: 'คูณเสร็จแล้ว ต้องบวกตัวทดทันทีก่อนเขียนผลลัพธ์',
    pedagogicalAdviceEn: 'Multiply then immediately add carry'
  },
  'MUL_MULTIPLIED_INSTEAD_OF_ADDED_CARRY': {
    bugCode: 'MUL_MULTIPLIED_INSTEAD_OF_ADDED_CARRY',
    archetypeId: 'ARCH_MUL_L1_2x1',
    labelTh: 'ซ่อมแซม: ตัวทดมีไว้บวกเสมอ (ห้ามคูณ)',
    labelEn: 'Remediation: Add Carry Never Multiply',
    pedagogicalAdviceTh: 'ตัวทดบวกเสมอ ไม่เคยเอาไปคูณ',
    pedagogicalAdviceEn: 'Carries are strictly additive'
  },
  'MUL_FORGOT_SHIFT_ZERO_ROW2': {
    bugCode: 'MUL_FORGOT_SHIFT_ZERO_ROW2',
    archetypeId: 'ARCH_MUL_L2_2x2',
    labelTh: 'ซ่อมแซม: เติม 0 ในแถวที่ 2 เมื่อคูณหลักสิบ',
    labelEn: 'Remediation: Row 2 Shift Zero',
    pedagogicalAdviceTh: 'ก่อนเริ่มคูณหลักสิบ ต้องใส่เลข 0 ในหลักหน่วยเสมอ',
    pedagogicalAdviceEn: 'Place placeholder 0 before multiplying by tens'
  },

  // Division
  'DIV_ZERO_QUOTIENT_SKIPPED': {
    bugCode: 'DIV_ZERO_QUOTIENT_SKIPPED',
    archetypeId: 'ARCH_DIV_L4_ZERO_QUOTIENT',
    labelTh: 'ซ่อมแซม: การใส่ 0 ที่ผลหารเมื่อหารไม่ถึง',
    labelEn: 'Remediation: Zero in Quotient Trap',
    pedagogicalAdviceTh: 'ดึงเลขลงมาแล้วน้อยกว่าตัวหาร ต้องใส่ 0 ที่ผลหารก่อน',
    pedagogicalAdviceEn: 'Put 0 in quotient if intermediate dividend < divisor'
  },
  'DIV_UNDERESTIMATED_QUOTIENT': {
    bugCode: 'DIV_UNDERESTIMATED_QUOTIENT',
    archetypeId: 'ARCH_DIV_L2_REMAINDER',
    labelTh: 'ซ่อมแซม: การประมาณผลหาร (เศษต้องน้อยกว่าตัวหาร)',
    labelEn: 'Remediation: Quotient Estimation (Remainder < Divisor)',
    pedagogicalAdviceTh: 'เศษที่ได้หลังลบ ต้องน้อยกว่าตัวหารเสมอ',
    pedagogicalAdviceEn: 'Remainder must strictly be less than divisor'
  },
  'DIV_OVERESTIMATED_QUOTIENT': {
    bugCode: 'DIV_OVERESTIMATED_QUOTIENT',
    archetypeId: 'ARCH_DIV_L2_REMAINDER',
    labelTh: 'ซ่อมแซม: ผลคูณเกินตัวตั้ง (ลดผลหารลง 1)',
    labelEn: 'Remediation: Overestimated Quotient Adjustment',
    pedagogicalAdviceTh: 'ลดตัวเลขผลหารลง 1 แล้วทดลองคูณใหม่',
    pedagogicalAdviceEn: 'Reduce trial quotient by 1'
  },
  'DIV_SUBTRACTION_ERROR': {
    bugCode: 'DIV_SUBTRACTION_ERROR',
    archetypeId: 'ARCH_DIV_L2_REMAINDER',
    labelTh: 'ซ่อมแซม: การลบเลขในขั้นตอนหารยาว',
    labelEn: 'Remediation: Division Subtraction Accuracy',
    pedagogicalAdviceTh: 'ตรวจสอบผลลบแนวตั้งให้ถูกต้อง',
    pedagogicalAdviceEn: 'Verify vertical subtraction accuracy'
  },

  // Fractions
  'FRAC_ADD_ACROSS_DENOMINATOR': {
    bugCode: 'FRAC_ADD_ACROSS_DENOMINATOR',
    archetypeId: 'ARCH_FRAC_L1_COMMON_DEN',
    labelTh: 'ซ่อมแซม: ห้ามบวกตัวส่วนเศษส่วน',
    labelEn: 'Remediation: Never Add Denominators',
    pedagogicalAdviceTh: 'ตัวส่วนคือขนาดชิ้น ทำส่วนให้เท่ากันก่อนบวกเฉพาะตัวเศษ',
    pedagogicalAdviceEn: 'Find common denominator, add numerators only'
  },
  'FRAC_FORGOT_RECIPROCAL_DIVISION': {
    bugCode: 'FRAC_FORGOT_RECIPROCAL_DIVISION',
    archetypeId: 'ARCH_FRAC_L2_IMPROPER_TO_MIXED',
    labelTh: 'ซ่อมแซม: การหารเศษส่วน (กลับเศษเป็นส่วน)',
    labelEn: 'Remediation: Fraction Division Reciprocal',
    pedagogicalAdviceTh: 'เปลี่ยนหารเป็นคูณ แล้วกลับเศษเป็นส่วนของตัวหาร',
    pedagogicalAdviceEn: 'Multiply by reciprocal of divisor'
  },

  // Decimals
  'DEC_ADD_MISALIGNED_DECIMAL_POINT': {
    bugCode: 'DEC_ADD_MISALIGNED_DECIMAL_POINT',
    archetypeId: 'ARCH_DEC_L1_ADD',
    labelTh: 'ซ่อมแซม: วางจุดทศนิยมตรงหลัก',
    labelEn: 'Remediation: Decimal Point Alignment',
    pedagogicalAdviceTh: 'จุดทศนิยมต้องตรงกันในแนวตั้งเสมอ',
    pedagogicalAdviceEn: 'Align decimal points vertically'
  },
  'DEC_MUL_INCORRECT_DECIMAL_PLACES': {
    bugCode: 'DEC_MUL_INCORRECT_DECIMAL_PLACES',
    archetypeId: 'ARCH_DEC_L3_MUL',
    labelTh: 'ซ่อมแซม: นับตำแหน่งทศนิยมในผลคูณ',
    labelEn: 'Remediation: Decimal Place Counting',
    pedagogicalAdviceTh: 'คูณเหมือนจำนวนเต็มแล้วรวมจำนวนตำแหน่งทศนิยม',
    pedagogicalAdviceEn: 'Sum decimal place counts of both factors'
  }
};

export interface IQueuedRemediation {
  misconception: IStudentMisconception;
  target: BugRemediationTarget;
  priorityScore: number;
}

export class InterleavedWorksheetEngine {
  /**
   * Retrieves active or improving student misconceptions queued for remediation,
   * sorted by severity and occurrence count.
   */
  static async getQueuedRemediations(moduleId?: string): Promise<IQueuedRemediation[]> {
    try {
      let list = await mathDb.studentMisconceptions.toArray();
      if (moduleId) {
        list = list.filter((m) => m.domain === moduleId);
      }

      // Filter to unresolved items
      const unresolved = list.filter((m) => m.status !== 'resolved');

      const severityWeights: Record<string, number> = {
        critical: 100,
        high: 70,
        medium: 40,
        low: 10
      };

      const queued: IQueuedRemediation[] = [];

      for (const m of unresolved) {
        const target = BUG_REMEDIATION_MAP[m.bugCode];
        if (target && ARCHETYPE_CATALOG[target.archetypeId]) {
          const sWeight = severityWeights[m.severity] || 30;
          const oWeight = Math.min(50, (m.occurrenceCount || 1) * 10);
          const recencyWeight = Math.max(0, 20 - Math.round((Date.now() - new Date(m.lastDetectedAt).getTime()) / (1000 * 60 * 60 * 24)));
          const priorityScore = sWeight + oWeight + recencyWeight;

          queued.push({
            misconception: m,
            target,
            priorityScore
          });
        }
      }

      queued.sort((a, b) => b.priorityScore - a.priorityScore);
      return queued;
    } catch (err) {
      console.warn('[InterleavedWorksheetEngine] Failed to get queued remediations:', err);
      return [];
    }
  }

  /**
   * Composes a 5-question interleaved worksheet following the 2:3 pedagogical formula:
   * - Slot 1 (Q1): Remediation Twin targeting primary active misconception
   * - Slot 2 (Q2): Remediation Twin targeting secondary misconception (or reinforcement twin of Q1)
   * - Slots 3-4 (Q3-Q4): Progressive Curriculum Problems for the current difficulty level
   * - Slot 5 (Q5): Stretch Challenge Problem
   */
  static async composeInterleavedWorksheet(
    moduleId: string,
    level: DifficultyLevel,
    mod: IMathModule
  ): Promise<{
    questions: IMathProblem[];
    remediationsApplied: IQueuedRemediation[];
  }> {
    const queued = await this.getQueuedRemediations(moduleId);
    const questions: IMathProblem[] = [];
    const applied: IQueuedRemediation[] = [];

    // --- SLOTS 1 & 2: REMEDIATION TWINS (40% quota) ---
    for (let slot = 0; slot < 2; slot++) {
      let targetRemediation: IQueuedRemediation | null = null;

      if (slot === 0 && queued.length > 0) {
        targetRemediation = queued[0];
      } else if (slot === 1) {
        if (queued.length > 1) {
          targetRemediation = queued[1];
        } else if (queued.length === 1) {
          // Re-target primary bug with an isomorphic twin for spaced practice
          targetRemediation = queued[0];
        }
      }

      if (targetRemediation) {
        const archetypeId = targetRemediation.target.archetypeId;
        const generated = ConstraintEngine.generateByArchetypeId(archetypeId, 'twin_variant');

        if (generated) {
          const q = mod.generateProblem(level, generated.data);
          q.provenance = generated.provenance;
          q.isRemediationSlot = true;
          q.remediationBugCode = targetRemediation.misconception.bugCode;
          q.remediationLabelTh = targetRemediation.target.labelTh;
          q.remediationLabelEn = targetRemediation.target.labelEn;
          questions.push(q);
          applied.push(targetRemediation);
          continue;
        }
      }

      // Default fallback for slots 1-2 if no remediation is queued
      const preferType = slot === 0 ? 'archetype' : 'twin_variant';
      const { data, provenance } = ConstraintEngine.generate(moduleId, level, preferType);
      const q = mod.generateProblem(level, { ...data, slotIndex: slot });
      q.provenance = provenance;
      q.isRemediationSlot = false;
      questions.push(q);
    }

    // --- SLOTS 3 & 4: PROGRESSIVE NORMAL LEVEL (40% quota) ---
    for (let slot = 2; slot < 4; slot++) {
      const { data, provenance } = ConstraintEngine.generate(moduleId, level, 'twin_variant');
      const q = mod.generateProblem(level, { ...data, slotIndex: slot });
      q.provenance = provenance;
      q.isRemediationSlot = false;
      questions.push(q);
    }

    // --- SLOT 5: STRETCH / CHALLENGE PROBLEM (20% quota) ---
    const challengeLevel = Math.min(4, level + 1) as DifficultyLevel;
    const { data: cData, provenance: cProv } = ConstraintEngine.generate(moduleId, challengeLevel, 'twin_variant');
    const qChallenge = mod.generateProblem(challengeLevel, { ...cData, slotIndex: 4 });
    qChallenge.provenance = cProv;
    qChallenge.isRemediationSlot = false;
    questions.push(qChallenge);

    return {
      questions,
      remediationsApplied: applied
    };
  }

  /**
   * Called when a student solves a remediation twin problem correctly on their first try.
   * Increments remediatedCount and progresses status ('active' -> 'improving' -> 'resolved').
   */
  static async recordRemediationSuccess(bugCode: string): Promise<boolean> {
    try {
      const existing = await mathDb.studentMisconceptions
        .where('bugCode')
        .equals(bugCode)
        .first();

      if (!existing || !existing.id) return false;

      const newRemediatedCount = (existing.remediatedCount || 0) + 1;
      const newStatus = newRemediatedCount >= 2 ? 'resolved' : 'improving';

      await mathDb.studentMisconceptions.update(existing.id, {
        remediatedCount: newRemediatedCount,
        status: newStatus,
        lastDetectedAt: new Date()
      });

      // Trigger background sync to MySQL
      cognitiveTelemetry.scheduleServerSync();
      return true;
    } catch (err) {
      console.warn('[InterleavedWorksheetEngine] Failed to record remediation success:', err);
      return false;
    }
  }
}
