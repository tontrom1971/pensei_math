import { describe, it, expect } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { formatAlignedEquations, isEquationLine, isSubstitutionLine, cleanMathToLatex, UniversalMathText } from '../core/math';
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

  it('should separate substitution callouts and properly handle Unicode minus in aligned equations', () => {
    expect(isSubstitutionLine('[แทนค่า] แทน $x = 2y - 4$ ลงในสมการ')).toBe(true);
    expect(isEquationLine('[แทนค่า] แทน $x = 2y - 4$ ลงในสมการ')).toBe(false);
    expect(isEquationLine('ให้ a = 12x, b = 12y')).toBe(false);

    const aligned = formatAlignedEquations([
      'ดังนั้น 2x − y = 79',
      'ดังนั้น 4y − 8 − y = 79'
    ]);
    expect(aligned).toContain('\\text{ดังนั้น} \\quad 2x - y &= 79');
    expect(aligned).toContain('\\text{ดังนั้น} \\quad 4y - 8 - y &= 79');
  });

  it('should render UniversalMathText with substitution callout without recursion', () => {
    const detail = 'ตอนแม่อายุ 79 ปี ลูกมีอายุเท่าแม่ในปัจจุบัน:\nx + (x − y) = 79\nดังนั้น 2x − y = 79\n[แทนค่า] แทน $x = 2y - 4$ ลงในสมการ\n2(2y − 4) − y = 79\nดังนั้น 4y − 8 − y = 79\nดังนั้น 3y = 87';
    const html = renderToStaticMarkup(React.createElement(UniversalMathText, { text: detail }));
    expect(html).toContain('แทนค่า');
    expect(html).toContain('katex-display');
  });
});
