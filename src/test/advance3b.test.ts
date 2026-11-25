import { describe, it, expect } from 'vitest';
import { DivisionModule } from '../modules/division';
import { MultiplicationModule } from '../modules/multiplication';
import { LongDivisionSolver } from '../modules/division/engine/LongDivisionSolver';
import { MultiplicationSolver } from '../modules/multiplication/engine/MultiplicationSolver';

describe('MJ 3B Multi-digit Multiplication & Division Advance Engine', () => {
  it('solves multi-digit long division 61249 / 719 accurately', () => {
    const { steps, quotient, remainder } = LongDivisionSolver.solve(61249, 719);
    expect(quotient).toBe(85);
    expect(remainder).toBe(134);
    expect(steps.length).toBeGreaterThan(0);

    const firstQStep = steps.find(s => s.stepType === 'quotient');
    expect(firstQStep).toBeDefined();
    expect(firstQStep?.expectedValue).toBe('8');
  });

  it('provides diagnostic hint when quotient is overestimated', () => {
    const divMod = new DivisionModule();
    const problem = divMod.generateProblem(4, { dividend: 61249, divisor: 719 });

    // Step 0 expected quotient digit is '8'. Suppose student entered '9' (Overestimated)
    const res = divMod.validateStep(problem, problem.initialState, { key: '9' });
    expect(res.isValid).toBe(false);
    expect(res.errorMessage).toContain('ผลหารสูงเกินไป');
  });

  it('provides diagnostic hint when quotient is underestimated', () => {
    const divMod = new DivisionModule();
    const problem = divMod.generateProblem(4, { dividend: 61249, divisor: 719 });

    // Suppose student entered '5' (Underestimated)
    const res = divMod.validateStep(problem, problem.initialState, { key: '5' });
    expect(res.isValid).toBe(false);
    expect(res.errorMessage).toContain('ผลหารต่ำเกินไป');
  });

  it('solves 213 x 31 with two partial product rows and shift zero', () => {
    const steps = MultiplicationSolver.solve(213, 31);
    expect(steps.length).toBeGreaterThan(0);

    // Row 2 col 0 must be shift 0
    const shiftZeroStep = steps.find(s => s.cellId === 'p2_col0');
    expect(shiftZeroStep).toBeDefined();
    expect(shiftZeroStep?.expectedValue).toBe('0');
  });

  it('provides diagnostic hint when student forgets shift zero in row 2', () => {
    const mulMod = new MultiplicationModule();
    const problem = mulMod.generateProblem(3, { multiplicand: 213, multiplier: 31 });

    const shiftZeroIndex = problem.initialState.steps.findIndex(s => s.cellId === 'p2_col0');
    expect(shiftZeroIndex).toBeGreaterThan(-1);

    const stateAtShiftZero = {
      ...problem.initialState,
      activeStepIndex: shiftZeroIndex
    };

    // If student typed '3' instead of '0'
    const res = mulMod.validateStep(problem, stateAtShiftZero, { key: '3' });
    expect(res.isValid).toBe(false);
    expect(res.errorMessage).toContain('อย่าลืมเติม 0');
  });
});
