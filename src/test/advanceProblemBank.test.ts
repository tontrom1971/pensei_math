import { describe, it, expect } from 'vitest';
import pack from '../data/examPacks/pcshs_2569_nov25.pack.json';
// @ts-ignore CommonJS module
import { validateExamPackBundle } from '../../server/validators/advanceProblemValidator';

describe('Smart & Dynamic Advance Problem Bank', () => {
  it('validates all 20 Session 1 problems against MATH_DISPLAY_STANDARD.md and schema', () => {
    const result = validateExamPackBundle(pack);
    expect(result.errors).toEqual([]);
    expect(result.valid).toBe(true);
    expect(pack.problems.length).toBe(20);
  });

  it('supports visual_choice and numeric_input problem formats', () => {
    const customBundle = {
      examSet: { setId: 'test_set_2', titleTh: 'ชุดทดสอบ 2' },
      problems: [
        {
          id: 'test_vis_choice',
          patternId: 'geometry_3d_nets_volume',
          questionFormat: 'visual_choice',
          questionTh: 'ข้อใดไม่ใช่รูปคลี่ของพีระมิดฐานห้าเหลี่ยม',
          choices: [
            { key: '1', labelTh: '', visualSpec: { type: 'image_asset', srcUrl: '/assets/test1.png' } },
            { key: '2', labelTh: '', visualSpec: { type: 'image_asset', srcUrl: '/assets/test2.png' } },
          ],
          correctChoiceIndex: 1,
          stepsAlgorithm: [{ stepOrder: 1, title: 'นับจำนวนหน้า', detail: 'ฐาน 1 หน้า + ข้าง 5 หน้า' }],
        },
        {
          id: 'test_numeric',
          patternId: 'age_word_problem',
          questionFormat: 'numeric_input',
          questionTh: 'อีกกี่ปีพ่อจะมีอายุเป็น 4 เท่าของลูก',
          choices: [],
          correctChoiceIndex: null,
          numericExpectedAnswer: '11',
          stepsAlgorithm: [{ stepOrder: 1, title: 'ตั้งสมการ', detail: '45 + x = 4(3 + x)\n3x = 33\nx = 11' }],
        },
      ],
    };

    const result = validateExamPackBundle(customBundle);
    expect(result.errors).toEqual([]);
    expect(result.valid).toBe(true);
  });

  it('rejects -> chaining and unseparated multiple = signs in stepsAlgorithm', () => {
    const badBundle = {
      examSet: { setId: 'bad_set', titleTh: 'ชุดผิดมาตรฐาน' },
      problems: [
        {
          id: 'bad_1',
          patternId: 'algebra_linear_nested',
          questionFormat: 'multiple_choice',
          questionTh: 'จงหาค่า x',
          choices: [{ key: '1', labelTh: '5' }, { key: '2', labelTh: '6' }],
          correctChoiceIndex: 0,
          stepsAlgorithm: [
            {
              stepOrder: 1,
              title: 'แก้สมการ',
              detail: '2x + 1 = 11 -> x = 5\n2x = 10 = 2(5)',
            },
          ],
        },
      ],
    };

    const result = validateExamPackBundle(badBundle);
    expect(result.valid).toBe(false);
    expect(result.errors.length).toBeGreaterThanOrEqual(2);
  });
});
