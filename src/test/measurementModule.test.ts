import { describe, it, expect } from 'vitest';
import { MeasurementModule } from '../modules/measurement';
import { evaluateProblemDirectAnswer } from '../core/helpers/directAnswerEvaluator';
import { moduleRegistry } from '../core/registry/ModuleRegistry';

describe('MeasurementModule & Direct Answer Progression', () => {
  it('is properly registered in moduleRegistry', () => {
    const mod = moduleRegistry.get('measurement');
    expect(mod).toBeDefined();
    expect(mod?.name).toContain('การวัดความยาว');
  });

  it('generates problems with unique IDs and valid answers', () => {
    const mod = new MeasurementModule();
    const p1 = mod.generateProblem(1);
    const p2 = mod.generateProblem(2);

    expect(p1.finalAnswer).toBeDefined();
    expect(Number(p1.finalAnswer)).toBeGreaterThan(0);
    expect(p2.finalAnswer).toBeDefined();
    expect(Number(p2.finalAnswer)).toBeGreaterThan(0);
    expect(p1.id).not.toBe(p2.id);
  });

  it('evaluates direct answer correctly via evaluateProblemDirectAnswer', () => {
    const mod = new MeasurementModule();
    const problem = mod.generateProblem(1);
    const expected = problem.finalAnswer.toString();

    // Correct input
    const isCorrect = evaluateProblemDirectAnswer(problem, {
      singleValue: expected
    });
    expect(isCorrect).toBe(true);

    // Incorrect input
    const isWrong = evaluateProblemDirectAnswer(problem, {
      singleValue: (Number(expected) + 99).toString()
    });
    expect(isWrong).toBe(false);
  });

  it('validates step in module correctly', () => {
    const mod = new MeasurementModule();
    const problem = mod.generateProblem(1);
    const expected = problem.finalAnswer.toString();

    const result = mod.validateStep(problem, problem.initialState, {
      key: expected
    });

    expect(result.isValid).toBe(true);
    expect(result.isComplete).toBe(true);
  });
});
