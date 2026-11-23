import { IMathProblem } from '../contracts/IMathModule';
import { FractionValue } from '../../components/pretest/StructuredFractionInput';
import { DecimalValue } from '../../components/common/StructuredDecimalInput';
import { DivisionRemainderValue } from '../../components/pretest/StructuredDivisionInput';
import { PlaceValueDigits } from '../../components/pretest/StructuredPlaceValueInput';
import { WordProblemEngine } from '../wordproblem/WordProblemEngine';

export interface StudentDirectInput {
  singleValue?: string;
  fraction?: FractionValue;
  decimal?: DecimalValue;
  divisionRemainder?: DivisionRemainderValue;
  placeValueDigits?: PlaceValueDigits;
}

// Helper to parse fractions or numbers into numerical values for equivalence checks
function parseFractionNumeric(val: string): number | null {
  const v = val.trim();
  if (!v) return null;
  if (!isNaN(Number(v))) return Number(v);
  if (v.includes('/')) {
    if (v.includes(' ')) {
      const [whole, frac] = v.split(/\s+/);
      const [num, den] = (frac || '').split('/');
      const w = Number(whole);
      const n = Number(num);
      const d = Number(den);
      if (!isNaN(w) && !isNaN(n) && !isNaN(d) && d !== 0) {
        return w + n / d;
      }
    } else {
      const [num, den] = v.split('/');
      const n = Number(num);
      const d = Number(den);
      if (!isNaN(n) && !isNaN(d) && d !== 0) {
        return n / d;
      }
    }
  }
  return null;
}

export function assemblePlaceValueString(
  digits?: PlaceValueDigits,
  hasDecimal = false,
  decimalPlaces = 0
): string {
  if (!digits) return '';

  const wholeKeys = Object.keys(digits)
    .map(Number)
    .filter((k) => k >= 0)
    .sort((a, b) => b - a);

  let wholeStr = '';
  if (wholeKeys.length > 0) {
    const maxPlace = Math.max(...wholeKeys);
    for (let p = maxPlace; p >= 0; p--) {
      wholeStr += digits[p.toString()] || '0';
    }
    wholeStr = wholeStr.replace(/^0+(?=\d)/, '');
  }

  if (hasDecimal && decimalPlaces > 0) {
    let decStr = '';
    for (let d = 1; d <= decimalPlaces; d++) {
      decStr += digits[(-d).toString()] || '0';
    }
    return `${wholeStr || '0'}.${decStr}`;
  }

  return wholeStr;
}

export function evaluateProblemDirectAnswer(
  problem: IMathProblem,
  input: StudentDirectInput
): boolean {
  if (!problem) return false;

  const expectedStr = problem.finalAnswer?.toString().trim() || '';

  // If placeValueDigits provided, assemble it as resolved single value
  let effectiveSingleValue = input.singleValue?.trim() || '';
  if (input.placeValueDigits && Object.keys(input.placeValueDigits).length > 0) {
    const isDecimal = problem.moduleId === 'decimals';
    effectiveSingleValue = assemblePlaceValueString(
      input.placeValueDigits,
      isDecimal,
      isDecimal ? 1 : 0
    );
  }

  // If decimal input provided, assemble it as resolved single value
  if (input.decimal && (input.decimal.whole || input.decimal.decimal)) {
    effectiveSingleValue = `${input.decimal.whole || '0'}.${input.decimal.decimal || '0'}`;
  }

  // If fraction input provided, assemble it as string
  if (input.fraction && (input.fraction.num || input.fraction.den)) {
    const f = input.fraction;
    effectiveSingleValue = f.whole
      ? `${f.whole.trim()} ${f.num?.trim() || ''}/${f.den?.trim() || ''}`
      : `${f.num?.trim() || ''}/${f.den?.trim() || ''}`;
  }

  // 0. Word Problems Evaluation
  if (problem.moduleId?.startsWith('wp_') || problem.wordProblemContext) {
    const stuVal = effectiveSingleValue || '';
    if (!stuVal) return false;
    const check = WordProblemEngine.checkAnswer(problem, stuVal, 'th');
    return check.isCorrect;
  }

  // 1. Fractions Evaluation (only when expected answer is genuinely a fraction with '/')
  if (typeof problem.finalAnswer === 'string' && problem.finalAnswer.includes('/')) {
    if (!input.fraction && !effectiveSingleValue.includes('/')) return false;
    
    let studentStr = effectiveSingleValue;
    if (input.fraction) {
      const f = input.fraction;
      const studentWhole = f.whole?.trim();
      const studentNum = f.num?.trim();
      const studentDen = f.den?.trim();

      if (!studentNum || !studentDen) return false;

      studentStr = studentWhole
        ? `${studentWhole} ${studentNum}/${studentDen}`
        : `${studentNum}/${studentDen}`;
    }

    // Direct string match
    if (studentStr.replace(/\s+/g, ' ').trim() === expectedStr.replace(/\s+/g, ' ').trim()) {
      return true;
    }

    // Numerical equivalence (e.g. 2/4 === 1/2)
    const sVal = parseFractionNumeric(studentStr);
    const eVal = parseFractionNumeric(expectedStr);
    if (sVal !== null && eVal !== null) {
      return Math.abs(sVal - eVal) < 0.0001;
    }
    return false;
  }

  // 2. Division with Remainder Evaluation
  if (problem.moduleId === 'division') {
    const dividend = problem.data?.dividend;
    const divisor = problem.data?.divisor;

    if (dividend !== undefined && divisor !== undefined) {
      const expQ = Math.floor(dividend / divisor);
      const expR = dividend % divisor;

      if (expR > 0) {
        if (!input.divisionRemainder) return false;
        const stuQ = parseInt(input.divisionRemainder.quotient || '0', 10);
        const stuR = parseInt(input.divisionRemainder.remainder || '0', 10);
        return stuQ === expQ && stuR === expR;
      } else {
        // No remainder
        if (input.divisionRemainder && input.divisionRemainder.quotient) {
          const stuQ = parseInt(input.divisionRemainder.quotient, 10);
          const stuR = parseInt(input.divisionRemainder.remainder || '0', 10);
          return stuQ === expQ && stuR === 0;
        }
        const stuVal = parseInt(effectiveSingleValue || '0', 10);
        return stuVal === expQ;
      }
    }
  }

  // 3. Decimals Evaluation
  if (problem.moduleId === 'decimals' || (typeof problem.finalAnswer === 'string' && problem.finalAnswer.includes('.')) || (typeof problem.finalAnswer === 'number' && !Number.isInteger(problem.finalAnswer))) {
    const stuVal = parseFloat(effectiveSingleValue || '');
    const expVal = parseFloat(expectedStr);
    if (isNaN(stuVal) || isNaN(expVal)) return false;
    return Math.abs(stuVal - expVal) < 0.0001;
  }

  // 4. Integers Evaluation (Addition, Subtraction, Multiplication, Basic Division)
  const stuVal = parseInt(effectiveSingleValue || '', 10);
  const expVal = parseInt(expectedStr, 10);
  if (isNaN(stuVal) || isNaN(expVal)) return false;
  return stuVal === expVal;
}

export function formatStudentDirectInput(
  problem: IMathProblem,
  input: StudentDirectInput
): string {
  if (input.decimal && (input.decimal.whole || input.decimal.decimal)) {
    return `${input.decimal.whole || '0'}.${input.decimal.decimal || '0'}`;
  }
  if (input.fraction && (input.fraction.num || input.fraction.den)) {
    const f = input.fraction;
    return f.whole ? `${f.whole} ${f.num}/${f.den}` : `${f.num}/${f.den}`;
  }
  if (problem.moduleId === 'division' && problem.data?.dividend && problem.data?.divisor) {
    const rem = problem.data.dividend % problem.data.divisor;
    if (rem > 0 && input.divisionRemainder) {
      return `${input.divisionRemainder.quotient} เศษ ${input.divisionRemainder.remainder}`;
    }
  }
  if (input.placeValueDigits && Object.keys(input.placeValueDigits).length > 0) {
    const isDecimal = problem.moduleId === 'decimals';
    return assemblePlaceValueString(input.placeValueDigits, isDecimal, isDecimal ? 1 : 0);
  }
  return input.singleValue?.trim() || '';
}
