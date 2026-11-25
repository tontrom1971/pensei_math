import { describe, it, expect } from 'vitest';
import { CHULABHORN_NOV25_PROBLEMS } from '../data/chulabhorn/chulabhornNov25Problems';

describe('Chulabhorn Advance Math Exam Dataset (25 Nov 2569)', () => {
  it('should have exactly 20 exam questions', () => {
    expect(CHULABHORN_NOV25_PROBLEMS).toHaveLength(20);
  });

  it('each question should have 4 choices, valid correctChoiceIndex, and at least 2 scaffolded steps', () => {
    CHULABHORN_NOV25_PROBLEMS.forEach((prob, idx) => {
      expect(prob.number).toBe(idx + 1);
      expect(prob.choices).toHaveLength(4);
      expect(prob.correctChoiceIndex).toBeGreaterThanOrEqual(0);
      expect(prob.correctChoiceIndex).toBeLessThan(4);
      expect(prob.steps.length).toBeGreaterThanOrEqual(2);
      expect(prob.questionTh.length).toBeGreaterThan(10);
      expect(prob.topic.length).toBeGreaterThan(2);
    });
  });

  it('should verify correct answer index for Question 1 (Arithmetic progression digit sum = 330, Choice 3)', () => {
    const q1 = CHULABHORN_NOV25_PROBLEMS[0];
    expect(q1.number).toBe(1);
    expect(q1.correctChoiceIndex).toBe(2); // Choice 3 is index 2
    expect(q1.choices[2]).toBe('330');
    // Ensure arithmetic progression formula is taught in steps
    const stepWithFormula = q1.steps.find(s => s.detail?.includes('ท้าย − แรก') || s.detail?.includes('ท้าย - แรก'));
    expect(stepWithFormula).toBeDefined();
  });

  it('should verify correct answer index for Question 17 (Clover shaded area = 2016, Choice 4)', () => {
    const q17 = CHULABHORN_NOV25_PROBLEMS[16];
    expect(q17.number).toBe(17);
    expect(q17.correctChoiceIndex).toBe(3); // Choice 4 is index 3
    expect(q17.choices[3]).toContain('2,016');
  });

  it('should verify mirror problems exist and are well-formed', () => {
    const mirrorProblems = CHULABHORN_NOV25_PROBLEMS.filter(p => p.mirrorProblem !== undefined);
    expect(mirrorProblems.length).toBeGreaterThanOrEqual(4);

    mirrorProblems.forEach(p => {
      const mirror = p.mirrorProblem!;
      expect(mirror.questionTh.length).toBeGreaterThan(10);
      expect(mirror.choices).toHaveLength(4);
      expect(mirror.correctChoiceIndex).toBeGreaterThanOrEqual(0);
      expect(mirror.correctChoiceIndex).toBeLessThan(4);
    });
  });
});
