import { describe, it, expect } from 'vitest';
import { convertMathExpressionToLatex } from '../core/math';
import katex from 'katex';

describe('Universal Mathematical Expressions & Operator Parsing', () => {
  it('should convert (2 × 120) to genuine KaTeX LaTeX (2 \\times 120)', () => {
    const latex = convertMathExpressionToLatex('2 × 120');
    expect(latex).toBe('2 \\times 120');

    const html = katex.renderToString(latex, { throwOnError: false });
    expect(html).toContain('times');
  });

  it('should convert division (1,890 ÷ 3.5) to genuine KaTeX LaTeX (1,890 \\div 3.5)', () => {
    const latex = convertMathExpressionToLatex('1890 ÷ 3.5');
    expect(latex).toBe('1890 \\div 3.5');

    const html = katex.renderToString(latex, { throwOnError: false });
    expect(html).toContain('÷');
  });

  it('should convert fractions like 16/23 into true vertical stacked fraction LaTeX \\frac{16}{23}', () => {
    const latex = convertMathExpressionToLatex('16/23');
    expect(latex).toBe('\\frac{16}{23}');

    const html = katex.renderToString(latex, { throwOnError: false });
    expect(html).toContain('frac-line');
  });
});
