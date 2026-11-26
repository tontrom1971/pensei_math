import { describe, it, expect } from 'vitest';
import { formatAlignedEquations, isEquationLine, cleanMathToLatex } from '../core/math';
import katex from 'katex';

describe('Aligned Equations & Math Variable Typography', () => {
  it('should detect equation lines containing equal sign and variables', () => {
    expect(isEquationLine('ผลรวม: 1.5x + (x + 120) + (x + 240) = 2,250')).toBe(true);
    expect(isEquationLine('ดังนั้น 3.5x + 360 = 2,250')).toBe(true);
    expect(isEquationLine('ดังนั้น 3.5x = 1,890')).toBe(true);
    expect(isEquationLine('ให้เงินที่เหลือคนละ x บาท')).toBe(false);
  });

  it('should format multiple equations into a KaTeX aligned block with vertically aligned = signs', () => {
    const lines = [
      'ผลรวม: 1.5x + (x + 120) + (x + 240) = 2,250',
      'ดังนั้น 3.5x + 360 = 2,250',
      'ดังนั้น 3.5x = 1,890'
    ];
    const alignedLatex = formatAlignedEquations(lines);
    expect(alignedLatex).toContain('\\begin{aligned}');
    expect(alignedLatex).toContain('&=');
    expect(alignedLatex).toContain('\\end{aligned}');

    const html = katex.renderToString(alignedLatex, { displayMode: true, throwOnError: false });
    expect(html).toContain('katex-display');
    // Ensure all x are properly italicized math variables
    expect(html).toContain('mathnormal');
  });

  it('should clean math numbers and prevent space in decimals like 1.5x', () => {
    const res = cleanMathToLatex('1.5x');
    expect(res).toBe('1.5x');
    expect(res).not.toContain('1. 5');
  });
});
