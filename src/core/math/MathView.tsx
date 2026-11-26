import React, { useMemo } from 'react';
import katex from 'katex';

export interface MathExpressionProps {
  /**
   * LaTeX math string, e.g. "x^2 + y^2 = z^2", "\frac{16}{23}", "\sqrt{x}"
   */
  math: string;
  /**
   * Display mode: block (displayMode: true) or inline (displayMode: false)
   */
  displayMode?: boolean;
  className?: string;
  /**
   * Fallback text if rendering fails
   */
  fallback?: string;
}

/**
 * Standard Mathematical Formula Renderer using KaTeX.
 * Renders mathematical typography (italicized variables x, y, z, superscripts/powers, fractions, roots)
 * according to international math typesetting standards.
 */
export const MathExpression: React.FC<MathExpressionProps> = ({
  math,
  displayMode = false,
  className = '',
  fallback
}) => {
  const html = useMemo(() => {
    try {
      return katex.renderToString(math.trim(), {
        displayMode,
        throwOnError: false,
        strict: false
      });
    } catch (e) {
      console.warn('KaTeX render error:', e);
      return fallback || math;
    }
  }, [math, displayMode, fallback]);

  return (
    <span
      className={`inline-block align-middle ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};

export interface EquationLine {
  left?: string;
  right: string;
  annotation?: string;
}

export interface MathEquationProps {
  /**
   * Lines of equation where "=" signs are aligned vertically.
   * Can be provided as:
   * 1. Array of objects: [{ left: "3.5x + 360", right: "2,250" }, { left: "3.5x", right: "1,890" }, { left: "x", right: "540" }]
   * 2. Single multi-line LaTeX string using & = & or \\
   */
  steps?: EquationLine[];
  latex?: string;
  className?: string;
}

/**
 * Aligns equations vertically on the "=" sign (or relation sign)
 * so students can follow algebraic steps cleanly.
 *
 * Example:
 *   3.5x + 360 = 2,250
 *         3.5x = 1,890
 *            x = 540
 */
export const MathEquation: React.FC<MathEquationProps> = ({
  steps,
  latex,
  className = ''
}) => {
  const alignedLatex = useMemo(() => {
    if (latex) return latex;
    if (!steps || steps.length === 0) return '';

    // Build LaTeX aligned environment: \begin{aligned} left &= right \end{aligned}
    const lines = steps.map((s, idx) => {
      const leftPart = s.left !== undefined ? s.left : '';
      const rightPart = s.right;
      const annotationPart = s.annotation ? `\\quad \\text{(${s.annotation})}` : '';

      // If left is empty, align to the equal sign directly
      if (!leftPart) {
        return `& = ${rightPart} ${annotationPart}`;
      }
      return `${leftPart} &= ${rightPart} ${annotationPart}`;
    });

    return `\\begin{aligned}\n${lines.join(' \\\\\n')}\n\\end{aligned}`;
  }, [steps, latex]);

  return (
    <div className={`my-3 p-3.5 bg-slate-950/80 rounded-xl border border-indigo-500/20 overflow-x-auto text-slate-100 ${className}`}>
      <MathExpression math={alignedLatex} displayMode={true} />
    </div>
  );
};

/**
 * Visualizer for Continued Fractions (เศษส่วนพวงองุ่น / เศษส่วนต่อเนื่องหลายชั้น)
 * Example:
 *   16/23 = \cfrac{1}{a + \cfrac{1}{b + \cfrac{1}{c + \frac{1}{2}}}}
 */
export const ContinuedFractionRenderer: React.FC<{
  numerator: number | string;
  denominator: number | string;
  layers?: Array<{ whole: string | number; nextNum?: number | string }>;
  latexOverride?: string;
}> = ({ numerator, denominator, layers, latexOverride }) => {
  const formula = useMemo(() => {
    if (latexOverride) return latexOverride;

    // Default question 4 continued fraction:
    return `\\cfrac{${numerator}}{${denominator}} = \\cfrac{1}{a + \\cfrac{1}{b + \\cfrac{1}{c + \\cfrac{1}{2}}}}`;
  }, [numerator, denominator, latexOverride]);

  return (
    <div className="bg-slate-950/90 p-5 rounded-2xl border border-indigo-500/30 flex items-center justify-center my-3 overflow-x-auto shadow-inner text-base md:text-lg">
      <MathExpression math={formula} displayMode={true} />
    </div>
  );
};

/**
 * Universal text formatter that detects LaTeX math blocks:
 * - $math$ for inline math
 * - $$math$$ for block/display math
 * - fractions a/b
 * and renders Thai prose smoothly alongside international math typography.
 */
export const UniversalMathText: React.FC<{
  text: string;
  className?: string;
}> = ({ text, className = '' }) => {
  if (!text) return null;

  // Split lines
  const lines = text.split('\n');

  return (
    <div className={`space-y-1.5 leading-relaxed ${className}`}>
      {lines.map((line, lIdx) => {
        if (!line.trim()) return <div key={lIdx} className="h-1" />;

        // Tokenize line by $$...$$ or $...$ or (\\b\\d+\\/\\d+\\b)
        const parts = line.split(/(\$\$[\s\S]+?\$\$|\$[\s\S]+?\$|\b\d+\s*\/\s*\d+\b)/g);

        return (
          <div key={lIdx} className="flex flex-wrap items-baseline gap-x-1">
            {parts.map((part, pIdx) => {
              if (part.startsWith('$$') && part.endsWith('$$')) {
                const math = part.slice(2, -2);
                return (
                  <div key={pIdx} className="w-full my-1">
                    <MathExpression math={math} displayMode={true} />
                  </div>
                );
              }
              if (part.startsWith('$') && part.endsWith('$')) {
                const math = part.slice(1, -1);
                return <MathExpression key={pIdx} math={math} displayMode={false} />;
              }
              const fracMatch = part.match(/^(\d+)\s*\/\s*(\d+)$/);
              if (fracMatch) {
                const [, n, d] = fracMatch;
                return <MathExpression key={pIdx} math={`\\frac{${n}}{${d}}`} displayMode={false} />;
              }
              return <span key={pIdx}>{part}</span>;
            })}
          </div>
        );
      })}
    </div>
  );
};
