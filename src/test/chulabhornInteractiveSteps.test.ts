import { describe, it, expect } from 'vitest';
import { CHULABHORN_NOV25_PROBLEMS } from '../data/chulabhorn/chulabhornNov25Problems';

describe('Chulabhorn Interactive Step-by-Step Scaffolding', () => {
  it('all 20 questions should have interactive scaffolding steps with inputLabel and expectedAnswer', () => {
    expect(CHULABHORN_NOV25_PROBLEMS).toHaveLength(20);

    CHULABHORN_NOV25_PROBLEMS.forEach((prob) => {
      expect(prob.steps.length).toBeGreaterThanOrEqual(2);

      prob.steps.forEach((step) => {
        expect(step.inputLabel).toBeDefined();
        expect(step.inputLabel!.length).toBeGreaterThan(3);
        expect(step.expectedAnswer).toBeDefined();
        expect(step.hintOnWrong).toBeDefined();
      });
    });
  });

  it('Question 1 steps should verify arithmetic progression numbers: 45 -> 225 -> 100 -> 330', () => {
    const q1 = CHULABHORN_NOV25_PROBLEMS[0];
    expect(q1.steps[0].expectedAnswer).toBe(45);
    expect(q1.steps[1].expectedAnswer).toBe(225);
    expect(q1.steps[2].expectedAnswer).toBe(100);
    expect(q1.steps[3].expectedAnswer).toBe(330);
  });

  it('Question 17 steps should verify clover area calculations: 196 -> 308 -> 504 -> 2016', () => {
    const q17 = CHULABHORN_NOV25_PROBLEMS[16];
    expect(q17.steps[0].expectedAnswer).toBe(196);
    expect(q17.steps[1].expectedAnswer).toBe(308);
    expect(q17.steps[2].expectedAnswer).toBe(504);
    expect(q17.steps[3].expectedAnswer).toBe(2016);
  });

  it('all 20 questions should have clearly defined variableDefinitions stating what each variable represents', () => {
    CHULABHORN_NOV25_PROBLEMS.forEach((prob) => {
      expect(prob.variableDefinitions).toBeDefined();
      expect(prob.variableDefinitions!.length).toBeGreaterThanOrEqual(2);
      prob.variableDefinitions!.forEach(v => {
        expect(v.symbol.length).toBeGreaterThan(0);
        expect(v.meaning.length).toBeGreaterThan(2);
      });
    });
  });
});
