import { COGNITIVE_BUG_CATALOG, CognitiveBugDefinition } from './CognitiveBugCatalog';
import { StepTelemetry } from '../telemetry/KeystrokeRecorder';

export interface DiagnosisResult {
  bugCode: string;
  confidence: number; // 0.0 - 1.0
  isDeterministic: boolean;
  titleTh: string;
  titleEn: string;
  descriptionTh: string;
  descriptionEn: string;
  remediationAdviceTh: string;
  remediationAdviceEn: string;
  didacticHintTh: string;
  didacticHintEn: string;
  contextData: Record<string, any>;
  telemetrySignals?: {
    isHesitant: boolean;
    hasBackspaces: boolean;
    hesitationMs: number | null;
  };
}

export class PerfectDiagnosticEngine {
  /**
   * Evaluates student's erroneous input and deduces the exact cognitive misconception.
   */
  static diagnose(params: {
    moduleId: string;
    expectedValue: string;
    actualInput: string;
    stepContext: any;
    telemetry?: StepTelemetry;
  }): DiagnosisResult {
    const { moduleId, expectedValue, actualInput, stepContext, telemetry } = params;

    const inputNum = parseInt(actualInput, 10);
    const expectedNum = parseInt(expectedValue, 10);

    let detectedBug: CognitiveBugDefinition | null = null;
    let confidence = 0.5;
    let contextData: Record<string, any> = { ...stepContext, actualInput, expectedValue };

    // --- 1. ADDITION DIAGNOSTICS ---
    if (moduleId === 'addition') {
      const { carry = 0, colDigits = [], colNameTh, colNameEn } = stepContext || {};
      const sumWithoutCarry = colDigits.reduce((acc: number, d: number) => acc + d, 0);

      if (carry > 0 && inputNum === sumWithoutCarry % 10) {
        // Omitting carry entirely
        detectedBug = COGNITIVE_BUG_CATALOG.ADD_FORGOT_CARRY;
        confidence = 1.0;
        contextData.carry = carry;
        contextData.colName = colNameTh;
      } else if (carry > 0 && inputNum === (sumWithoutCarry + carry * 2) % 10) {
        // Doubled carry
        detectedBug = COGNITIVE_BUG_CATALOG.ADD_DOUBLE_CARRY;
        confidence = 0.95;
        contextData.carry = carry;
      }
    }

    // --- 2. SUBTRACTION DIAGNOSTICS ---
    if (moduleId === 'subtraction') {
      const { topDigit, bottomDigit, originalDigit } = stepContext || {};

      if (topDigit !== undefined && bottomDigit !== undefined) {
        // Check smaller minus larger reversed (e.g. top=3, bottom=8, input=5)
        if (topDigit < bottomDigit && inputNum === bottomDigit - topDigit) {
          detectedBug = COGNITIVE_BUG_CATALOG.SUB_REVERSED_DIGITS;
          confidence = 1.0;
          contextData.top = topDigit;
          contextData.bottom = bottomDigit;
        } else if (stepContext.isBorrowStep && originalDigit !== undefined) {
          // Forgot to decrement neighbor
          if (inputNum === originalDigit) {
            detectedBug = COGNITIVE_BUG_CATALOG.SUB_FORGOT_TO_DECREMENT_BORROW;
            confidence = 1.0;
            contextData.original = originalDigit;
            contextData.expected = expectedNum;
          }
        }
      }
    }

    // --- 3. MULTIPLICATION DIAGNOSTICS ---
    if (moduleId === 'multiplication') {
      const { factor1, factor2, carry = 0, isRow2ZeroStep } = stepContext || {};

      if (isRow2ZeroStep && actualInput !== '0') {
        detectedBug = COGNITIVE_BUG_CATALOG.MUL_FORGOT_SHIFT_ZERO_ROW2;
        confidence = 1.0;
      } else if (factor1 !== undefined && factor2 !== undefined) {
        const rawProd = factor1 * factor2;
        const prodMod = rawProd % 10;

        if (carry > 0 && inputNum === prodMod) {
          // Forgot to add carry
          detectedBug = COGNITIVE_BUG_CATALOG.MUL_FORGOT_CARRY;
          confidence = 1.0;
          contextData.prod = rawProd;
          contextData.carry = carry;
        } else if (carry > 0 && (inputNum === ((factor1 + carry) * factor2) % 10)) {
          // Multiplied carry
          detectedBug = COGNITIVE_BUG_CATALOG.MUL_MULTIPLIED_INSTEAD_OF_ADDED_CARRY;
          confidence = 0.95;
          contextData.prod = rawProd;
          contextData.carry = carry;
        } else {
          // Check adjacent multiplication table errors (factor1 ± 1 or factor2 ± 1)
          const adjacentProducts = [
            (factor1 - 1) * factor2,
            (factor1 + 1) * factor2,
            factor1 * (factor2 - 1),
            factor1 * (factor2 + 1)
          ];
          const hasAdjacentMatch = adjacentProducts.some(p => (p + carry) % 10 === inputNum);

          if (hasAdjacentMatch || Math.abs(inputNum - expectedNum) <= 3) {
            detectedBug = COGNITIVE_BUG_CATALOG.MUL_TIMES_TABLE_INCORRECT;
            confidence = 0.90;
            contextData.factor1 = factor1;
            contextData.factor2 = factor2;
          }
        }
      }
    }

    // --- 4. DIVISION DIAGNOSTICS ---
    if (moduleId === 'division') {
      const { currentChunk, divisor, stepType } = stepContext || {};

      if (stepType === 'quotient') {
        if (currentChunk !== undefined && divisor !== undefined && currentChunk < divisor && actualInput !== '0') {
          detectedBug = COGNITIVE_BUG_CATALOG.DIV_ZERO_QUOTIENT_SKIPPED;
          confidence = 1.0;
          contextData.val = currentChunk;
          contextData.divisor = divisor;
        } else if (currentChunk !== undefined && divisor !== undefined) {
          const trialProd = inputNum * divisor;
          if (trialProd > currentChunk) {
            detectedBug = COGNITIVE_BUG_CATALOG.DIV_OVERESTIMATED_QUOTIENT;
            confidence = 1.0;
            contextData.val = currentChunk;
            contextData.divisor = divisor;
          } else if (currentChunk - trialProd >= divisor) {
            detectedBug = COGNITIVE_BUG_CATALOG.DIV_UNDERESTIMATED_QUOTIENT;
            confidence = 1.0;
            contextData.rem = currentChunk - trialProd;
            contextData.divisor = divisor;
          }
        }
      } else if (stepType === 'subtract') {
        detectedBug = COGNITIVE_BUG_CATALOG.DIV_SUBTRACTION_ERROR;
        confidence = 0.85;
      }
    }

    // --- 5. FRACTION DIAGNOSTICS ---
    if (moduleId === 'fractions') {
      const cellId = stepContext?.cellId || '';
      if (cellId === 'res_den' && stepContext?.den1 && stepContext?.den2) {
        if (inputNum === stepContext.den1 + stepContext.den2) {
          detectedBug = COGNITIVE_BUG_CATALOG.FRAC_ADD_ACROSS_DENOMINATOR;
          confidence = 1.0;
        }
      } else if (cellId === 'recip_den' && actualInput === stepContext?.den2?.toString()) {
        detectedBug = COGNITIVE_BUG_CATALOG.FRAC_FORGOT_RECIPROCAL_DIVISION;
        confidence = 0.95;
      } else if (cellId === 'mixed_whole' || cellId === 'mixed_num') {
        detectedBug = COGNITIVE_BUG_CATALOG.FRAC_IMPROPER_TO_MIXED_ERROR;
        confidence = 0.90;
        contextData.num = stepContext.num1 || expectedNum;
        contextData.den = stepContext.den1 || 4;
        contextData.whole = Math.floor((stepContext.num1 || expectedNum) / (stepContext.den1 || 4));
        contextData.rem = (stepContext.num1 || expectedNum) % (stepContext.den1 || 4);
      } else if (cellId === 'simp_num' || cellId === 'simp_den') {
        detectedBug = COGNITIVE_BUG_CATALOG.FRAC_OMITTED_SIMPLIFICATION;
        confidence = 0.85;
        contextData.gcd = stepContext?.g || 2;
      }
    }

    // --- 6. DECIMAL DIAGNOSTICS ---
    if (moduleId === 'decimals') {
      if (stepContext.isDecimalCountStep) {
        detectedBug = COGNITIVE_BUG_CATALOG.DEC_MUL_INCORRECT_DECIMAL_PLACES;
        confidence = 0.95;
        contextData.dp1 = stepContext.dp1 || 1;
        contextData.dp2 = stepContext.dp2 || 1;
      }
    }

    // Telemetry Signals
    const isHesitant = (telemetry?.firstKeystrokeMs ?? 0) > 4500;
    const hasBackspaces = (telemetry?.backspaceCount ?? 0) >= 2;

    // Fallback if no specific cognitive pattern matched
    if (!detectedBug) {
      if (isHesitant) {
        detectedBug = COGNITIVE_BUG_CATALOG.AUTOMATICITY_HESITATION_HIGH;
        confidence = 0.70;
      } else {
        detectedBug = {
          code: 'GENERIC_CALCULATION_ERROR',
          category: 'arithmetic',
          severity: 'medium',
          titleTh: 'ข้อผิดพลาดในการคำนวณตัวเลข',
          titleEn: 'Calculation Inaccuracy',
          descriptionTh: 'ตัวเลขที่ป้อนไม่ตรงกับผลลัพธ์ที่ถูกต้อง',
          descriptionEn: 'The entered digit does not match the computed answer',
          remediationAdviceTh: 'ทบทวนการนับและคำนวณทีละขั้นอย่างรอบคอบ',
          remediationAdviceEn: 'Review the arithmetic step carefully',
          didacticHintTemplateTh: () => 'ลองคำนวณขั้นตอนนี้ใหม่อีกครั้งอย่างช้าๆ นะจ๊ะ',
          didacticHintTemplateEn: () => 'Try recalculating this step slowly and carefully.'
        };
        confidence = 0.60;
      }
    }

    return {
      bugCode: detectedBug.code,
      confidence,
      isDeterministic: confidence >= 0.90,
      titleTh: detectedBug.titleTh,
      titleEn: detectedBug.titleEn,
      descriptionTh: detectedBug.descriptionTh,
      descriptionEn: detectedBug.descriptionEn,
      remediationAdviceTh: detectedBug.remediationAdviceTh,
      remediationAdviceEn: detectedBug.remediationAdviceEn,
      didacticHintTh: detectedBug.didacticHintTemplateTh(contextData),
      didacticHintEn: detectedBug.didacticHintTemplateEn(contextData),
      contextData,
      telemetrySignals: {
        isHesitant,
        hasBackspaces,
        hesitationMs: telemetry?.firstKeystrokeMs ?? null
      }
    };
  }
}
