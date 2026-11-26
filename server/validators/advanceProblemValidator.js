/**
 * Validates Advance Math Problem JSON Packs against:
 * 1. Required schema fields (set, problems, patternId, stepsAlgorithm)
 * 2. MATH_DISPLAY_STANDARD.md rules (no '->' or '>' equation chaining,
 *    no multiple '=' on a single equation line without [แทนค่า] separation)
 */

const VALID_PATTERNS = new Set([
  'number_pattern_theory',
  'factors_gcd_lcm',
  'continued_fraction',
  'diophantine_repeating_decimal',
  'exponent_scientific',
  'custom_operator',
  'algebra_linear_nested',
  'age_word_problem',
  'ratio_rate_work',
  'finance_percentage',
  'combinatorics_probability',
  'logic_statements',
  'geometry_2d_angles_area',
  'geometry_3d_nets_volume',
  'statistics_charts',
]);

const VALID_FORMATS = new Set([
  'multiple_choice',
  'visual_choice',
  'numeric_input',
  'fraction_input',
  'text_input',
  'statement_evaluation',
]);

function validateMathTextStandard(text, contextLabel, errors) {
  if (!text || typeof text !== 'string') return;

  // Rule: No '->' or '=>' chaining in equations
  if (/->|=>/.test(text)) {
    errors.push(`${contextLabel}: ห้ามใช้ '->' หรือ '=>' แทนลำดับการแก้สมการ ให้ขึ้นบรรทัดใหม่ทีละขั้น`);
  }

  const lines = text.split('\n');
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith('-') || line.startsWith('•') || line.startsWith('ให้ ') || line.startsWith('[แทนค่า]')) {
      continue;
    }
    const eqCount = (line.match(/=/g) || []).length;
    if (eqCount > 1 && /[0-9xyzabc]/i.test(line)) {
      errors.push(`${contextLabel}: บรรทัด "${line}" มีเครื่องหมาย '=' มากกว่า 1 ตัว (ควรแยกบรรทัดหรือใช้ [แทนค่า] ตาม MATH_DISPLAY_STANDARD.md)`);
    }
  }
}

function validateProblemRecord(prob, idx, errors) {
  const label = `Problem[${idx}] (${prob.id || 'no-id'})`;

  if (!prob.id || typeof prob.id !== 'string') {
    errors.push(`${label}: ขาดฟิลด์ id`);
  }
  if (!prob.patternId || !VALID_PATTERNS.has(prob.patternId)) {
    errors.push(`${label}: patternId "${prob.patternId}" ไม่อยู่ในทะเบียน Pattern มาตรฐาน`);
  }
  if (!prob.questionTh || typeof prob.questionTh !== 'string') {
    errors.push(`${label}: ขาดฟิลด์ questionTh`);
  }
  const format = prob.questionFormat || 'multiple_choice';
  if (!VALID_FORMATS.has(format)) {
    errors.push(`${label}: questionFormat "${format}" ไม่ถูกต้อง`);
  }

  if (format === 'multiple_choice' || format === 'visual_choice' || format === 'statement_evaluation') {
    if (!Array.isArray(prob.choices) || prob.choices.length < 2) {
      errors.push(`${label}: ต้องมี choices อย่างน้อย 2 ตัวเลือก`);
    } else if (
      typeof prob.correctChoiceIndex !== 'number' ||
      prob.correctChoiceIndex < 0 ||
      prob.correctChoiceIndex >= prob.choices.length
    ) {
      errors.push(`${label}: correctChoiceIndex (${prob.correctChoiceIndex}) อยู่นอกขอบเขต choices`);
    }
  } else if (format === 'numeric_input' || format === 'fraction_input' || format === 'text_input') {
    if (prob.numericExpectedAnswer === undefined || prob.numericExpectedAnswer === null || String(prob.numericExpectedAnswer).trim() === '') {
      errors.push(`${label}: โจทย์อัตนัย (${format}) ต้องระบุ numericExpectedAnswer`);
    }
  }

  if (!Array.isArray(prob.stepsAlgorithm) || prob.stepsAlgorithm.length === 0) {
    errors.push(`${label}: ต้องมี stepsAlgorithm อย่างน้อย 1 ขั้นตอน`);
  } else {
    prob.stepsAlgorithm.forEach((st, sIdx) => {
      if (!st.title || !st.detail) {
        errors.push(`${label} Step[${sIdx + 1}]: ขาด title หรือ detail`);
      }
      validateMathTextStandard(st.detail, `${label} Step[${sIdx + 1}].detail`, errors);
    });
  }
}

function validateExamPackBundle(bundle) {
  const errors = [];
  if (!bundle || typeof bundle !== 'object') {
    return { valid: false, errors: ['Payload ต้องเป็น JSON Object'] };
  }
  if (!bundle.examSet || !bundle.examSet.setId || !bundle.examSet.titleTh) {
    errors.push('ขาด examSet.setId หรือ examSet.titleTh');
  }
  if (!Array.isArray(bundle.problems) || bundle.problems.length === 0) {
    errors.push('problems ต้องเป็น Array ที่มีอย่างน้อย 1 ข้อ');
  } else {
    bundle.problems.forEach((p, idx) => validateProblemRecord(p, idx, errors));
  }
  return { valid: errors.length === 0, errors };
}

module.exports = {
  VALID_PATTERNS,
  VALID_FORMATS,
  validateProblemRecord,
  validateExamPackBundle,
};
