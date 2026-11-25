import { describe, it, expect } from 'vitest';
import { MeasurementModule } from '../modules/measurement';
import { evaluateProblemDirectAnswer } from '../core/helpers/directAnswerEvaluator';
import { WORKSHEET_3C_1 } from '../data/worksheets/practicalUnitsWorksheets';

describe('MeasurementModule Multi-digit Keypad Support', () => {
  it('handles 2-digit answer (15 cm for toothbrush) sequentially via validateStep', () => {
    const mod = new MeasurementModule();
    const toothbrushItem = WORKSHEET_3C_1.find(i => i.answer === 15)!;
    expect(toothbrushItem).toBeDefined();

    const problem = mod.generateProblem(1, { item: toothbrushItem });
    expect(problem.finalAnswer).toBe('15');

    // Step 1: Type '1'
    let state = problem.initialState;
    const res1 = mod.validateStep(problem, state, { key: '1' });
    expect(res1.isValid).toBe(true);
    expect(res1.isComplete).toBe(false);
    expect(res1.nextState.currentInput).toBe('1');
    state = res1.nextState;

    // Step 2: Type '5'
    const res2 = mod.validateStep(problem, state, { key: '5' });
    expect(res2.isValid).toBe(true);
    expect(res2.isComplete).toBe(true);
    expect(res2.nextState.currentInput).toBe('15');
    expect(res2.nextState.userValue).toBe(15);
  });

  it('handles Backspace when typing multi-digit input', () => {
    const mod = new MeasurementModule();
    const glueItem = WORKSHEET_3C_1.find(i => i.answer === 10)!;
    const problem = mod.generateProblem(2, { item: glueItem });

    let state = problem.initialState;
    // Type '1'
    state = mod.validateStep(problem, state, { key: '1' }).nextState;
    expect(state.currentInput).toBe('1');

    // Backspace
    state = mod.validateStep(problem, state, { key: 'Backspace' }).nextState;
    expect(state.currentInput).toBe('');
  });

  it('supports direct answer submission of 2-digit numbers (e.g. 15, 12, 10)', () => {
    const mod = new MeasurementModule();
    const spoonItem = WORKSHEET_3C_1.find(i => i.answer === 12)!;
    const problem = mod.generateProblem(1, { item: spoonItem });

    const isCorrect = evaluateProblemDirectAnswer(problem, {
      singleValue: '12'
    });
    expect(isCorrect).toBe(true);
  });
});
