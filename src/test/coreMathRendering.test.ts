import { describe, it, expect } from 'vitest';
import katex from 'katex';

describe('Core Math Typography & Rendering Engine', () => {
  it('should render mathematical variables x, y, z in italic font via KaTeX', () => {
    const html = katex.renderToString('x + y = z', { throwOnError: false });
    expect(html).toContain('mathnormal');
    expect(html).toContain('x');
    expect(html).toContain('y');
    expect(html).toContain('z');
  });

  it('should render stacked fractions with vinculum horizontal bar correctly', () => {
    const html = katex.renderToString('\\frac{16}{23}', { throwOnError: false });
    expect(html).toContain('frac-line');
    expect(html).toContain('16');
    expect(html).toContain('23');
  });

  it('should render continued fractions (เศษส่วนพวงองุ่น) with nested \\cfrac layers', () => {
    const grapeFraction = '\\cfrac{16}{23} = \\cfrac{1}{a + \\cfrac{1}{b + \\cfrac{1}{c + \\cfrac{1}{2}}}}';
    const html = katex.renderToString(grapeFraction, { displayMode: true, throwOnError: false });
    expect(html).toContain('katex-display');
    expect(html).toContain('frac-line');
  });

  it('should align equations vertically on = signs in \\begin{aligned} environment', () => {
    const equationSteps = `\\begin{aligned}
3.5x + 360 &= 2250 \\\\
3.5x &= 1890 \\\\
x &= 540
\\end{aligned}`;
    const html = katex.renderToString(equationSteps, { displayMode: true, throwOnError: false });
    expect(html).toContain('col-align-r');
    expect(html).toContain('col-align-l');
  });

  it('should render powers and superscripts correctly', () => {
    const html = katex.renderToString('A = \\pi(R^2 - r^2)', { throwOnError: false });
    expect(html).toContain('msupsub');
    expect(html).toContain('2');
  });
});
