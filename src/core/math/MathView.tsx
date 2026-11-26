import React, { useMemo } from 'react';
import katex from 'katex';

export interface MathExpressionProps {
  math: string;
  displayMode?: boolean;
  className?: string;
  fallback?: string;
}

/**
 * High-precision KaTeX Math Expression renderer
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
  steps?: EquationLine[];
  latex?: string;
  className?: string;
}

/**
 * Aligns equations vertically on the "=" sign
 */
export const MathEquation: React.FC<MathEquationProps> = ({
  steps,
  latex,
  className = ''
}) => {
  const alignedLatex = useMemo(() => {
    if (latex) return latex;
    if (!steps || steps.length === 0) return '';

    const lines = steps.map((s) => {
      const leftPart = s.left !== undefined ? s.left : '';
      const rightPart = s.right;
      const annotationPart = s.annotation ? `\\quad \\text{(${s.annotation})}` : '';

      if (!leftPart) {
        return `& = ${rightPart} ${annotationPart}`;
      }
      return `${leftPart} &= ${rightPart} ${annotationPart}`;
    });

    return `\\begin{aligned}\n${lines.join(' \\\\\n')}\n\\end{aligned}`;
  }, [steps, latex]);

  return (
    <div className={`my-3 p-4 bg-slate-950/90 rounded-2xl border border-indigo-500/30 overflow-x-auto text-slate-100 ${className}`}>
      <MathExpression math={alignedLatex} displayMode={true} />
    </div>
  );
};

/**
 * Continued fraction renderer (เศษส่วนพวงองุ่น)
 */
export const ContinuedFractionRenderer: React.FC<{
  numerator: number | string;
  denominator: number | string;
  latexOverride?: string;
}> = ({ numerator, denominator, latexOverride }) => {
  const formula = useMemo(() => {
    if (latexOverride) return latexOverride;
    return `\\cfrac{${numerator}}{${denominator}} = \\cfrac{1}{a + \\cfrac{1}{b + \\cfrac{1}{c + \\cfrac{1}{2}}}}`;
  }, [numerator, denominator, latexOverride]);

  return (
    <div className="bg-slate-950/90 p-5 rounded-2xl border border-indigo-500/30 flex items-center justify-center my-3 overflow-x-auto shadow-inner text-base md:text-lg">
      <MathExpression math={formula} displayMode={true} />
    </div>
  );
};

/**
 * Converts a math expression chunk (like "(2 × 120)", "1.5x + 360 = 2250", "45 × 5 = 225")
 * into valid KaTeX LaTeX syntax.
 */
export const convertMathExpressionToLatex = (expr: string): string => {
  let s = expr.trim();

  // Replace multiplication signs with \times
  s = s.replace(/\s*×\s*/g, ' \\times ');
  // Replace division signs with \div
  s = s.replace(/\s*÷\s*/g, ' \\div ');
  // Replace minus signs with standard -
  s = s.replace(/\s*−\s*/g, ' - ');
  // Replace standalone fractions like 16/23 or 1/3 with \frac{16}{23}
  s = s.replace(/(\d+)\s*\/\s*(\d+)/g, '\\frac{$1}{$2}');
  // Replace powers like R^2 or r^2
  s = s.replace(/\^2/g, '^2');

  return s;
};

/**
 * Intelligently parses mixed Thai text and mathematical formulas.
 * Detects:
 * 1. Explicit LaTeX: $$...$$ or $...$
 * 2. Parenthesized math calculations: e.g. "(2 × 120)", "(45 × 5)", "((แรก + ท้าย) / 2)"
 * 3. Math equations: e.g. "3.5x + 360 = 2,250", "d = 198 × 7 ÷ 22"
 * 4. Standalone fractions: "1/3", "4/5", "16/23"
 *
 * Automatically renders ALL of them through KaTeX so:
 * - Multiplication is a genuine mathematical \times, never a squashed unicode asterisk/cross
 * - Numbers and variables (x, y, z) follow international mathematical typesetting
 * - Fractions are true stacked vertical fractions
 */
export const UniversalMathText: React.FC<{
  text: string;
  className?: string;
}> = ({ text, className = '' }) => {
  if (!text) return null;

  const lines = text.split('\n');

  return (
    <div className={`space-y-1.5 leading-relaxed ${className}`}>
      {lines.map((line, lIdx) => {
        if (!line.trim()) return <div key={lIdx} className="h-1" />;

        // Match math blocks:
        // 1. Explicit LaTeX: $$...$$ or $...$
        // 2. Math inside parentheses: \((?:[^)]*[\d+−\-×*÷=/^][^)]*)\)
        // 3. Equations or arithmetic: e.g. "1.5x + (x + 120) = 2,250" or "45 × 5 = 225"
        // 4. Standalone fractions: \d+/\d+
        const regex = /(\$\$[\s\S]+?\$\$|\$[\s\S]+?\$|\([^)]*[\dxyzabcXYZABC+−\-×*÷=][^)]*\)|\b\d+x\b|\b[xyz]\b\s*=\s*[\d.]+|\b\d+\s*\/\s*\d+\b)/g;

        const parts = line.split(regex);

        return (
          <div key={lIdx} className="flex flex-wrap items-baseline gap-x-1.5">
            {parts.map((part, pIdx) => {
              if (!part) return null;

              // Explicit block math
              if (part.startsWith('$$') && part.endsWith('$$')) {
                const math = part.slice(2, -2);
                return (
                  <div key={pIdx} className="w-full my-1.5">
                    <MathExpression math={math} displayMode={true} />
                  </div>
                );
              }

              // Explicit inline math
              if (part.startsWith('$') && part.endsWith('$')) {
                const math = part.slice(1, -1);
                return <MathExpression key={pIdx} math={math} displayMode={false} />;
              }

              // Parenthesized math like "(2 × 120)" or "(45 × 5)"
              if (part.startsWith('(') && part.endsWith(')')) {
                const inner = part.slice(1, -1);
                // Check if inner contains math operators or digits
                if (/[\dxyzabc+−\-×*÷=/\\]/.test(inner)) {
                  const latex = `(${convertMathExpressionToLatex(inner)})`;
                  return (
                    <span key={pIdx} className="inline-block text-base md:text-lg font-medium mx-1">
                      <MathExpression math={latex} displayMode={false} />
                    </span>
                  );
                }
              }

              // Standalone fraction like "16/23"
              const fracMatch = part.match(/^(\d+)\s*\/\s*(\d+)$/);
              if (fracMatch) {
                const [, n, d] = fracMatch;
                return <MathExpression key={pIdx} math={`\\frac{${n}}{${d}}`} displayMode={false} />;
              }

              // Variable equals number, e.g. "x = 540" or "3.5x = 1,890"
              if (/^[xyz]\s*=\s*[\d,.]+$/i.test(part.trim())) {
                const latex = convertMathExpressionToLatex(part.replace(/,/g, ''));
                return (
                  <span key={pIdx} className="inline-block text-base md:text-lg font-medium mx-1">
                    <MathExpression math={latex} displayMode={false} />
                  </span>
                );
              }

              // General Thai / Plain text with inline math operators replaced cleanly
              // If part contains standalone ×, ÷, +, −, =
              if (/[×÷+\−=]/.test(part)) {
                // Split sub-tokens to render operators via KaTeX
                const subTokens = part.split(/([×÷+\−=])/g);
                return (
                  <React.Fragment key={pIdx}>
                    {subTokens.map((tok, tIdx) => {
                      if (tok === '×') {
                        return (
                          <span key={tIdx} className="inline-block mx-1.5 align-middle">
                            <MathExpression math="\times" className="text-emerald-400 font-bold text-lg md:text-xl" />
                          </span>
                        );
                      }
                      if (tok === '÷') {
                        return (
                          <span key={tIdx} className="inline-block mx-1.5 align-middle">
                            <MathExpression math="\div" className="text-sky-400 font-bold text-lg md:text-xl" />
                          </span>
                        );
                      }
                      if (tok === '+') {
                        return (
                          <span key={tIdx} className="inline-block mx-1.5 align-middle">
                            <MathExpression math="+" className="text-amber-400 font-bold text-base md:text-lg" />
                          </span>
                        );
                      }
                      if (tok === '−' || tok === '-') {
                        return (
                          <span key={tIdx} className="inline-block mx-1.5 align-middle">
                            <MathExpression math="-" className="text-amber-400 font-bold text-base md:text-lg" />
                          </span>
                        );
                      }
                      if (tok === '=') {
                        return (
                          <span key={tIdx} className="inline-block mx-1.5 align-middle">
                            <MathExpression math="=" className="text-slate-100 font-bold text-base md:text-lg" />
                          </span>
                        );
                      }
                      return <span key={tIdx}>{tok}</span>;
                    })}
                  </React.Fragment>
                );
              }

              return <span key={pIdx}>{part}</span>;
            })}
          </div>
        );
      })}
    </div>
  );
};
