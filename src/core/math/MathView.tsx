import React, { useMemo } from 'react';
import katex from 'katex';

export interface MathExpressionProps {
  math: string;
  displayMode?: boolean;
  className?: string;
  fallback?: string;
}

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

export const ContinuedFractionRenderer: React.FC<{
  numerator: number | string;
  denominator: number | string;
  layers?: Array<{ whole: string | number; nextNum?: number | string }>;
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
 * Enhanced Math Operator Badge Component:
 * Makes +, -, ×, ÷, = visually prominent, bold, beautifully colored, and perfectly sized
 * so students can clearly distinguish multiplication from 'x' and see all operations easily.
 */
export const MathOperatorBadge: React.FC<{ op: string }> = ({ op }) => {
  switch (op) {
    case '×':
    case '*':
      return (
        <span
          className="inline-flex items-center justify-center text-emerald-400 font-black text-2xl md:text-3xl mx-2 align-middle select-none leading-none drop-shadow-sm"
          style={{ verticalAlign: '-1px' }}
          title="คูณ"
        >
          ×
        </span>
      );
    case '÷':
    case '/':
      return (
        <span
          className="inline-flex items-center justify-center text-sky-400 font-black text-2xl md:text-3xl mx-2 align-middle select-none leading-none drop-shadow-sm"
          style={{ verticalAlign: '-1px' }}
          title="หาร"
        >
          ÷
        </span>
      );
    case '+':
      return (
        <span
          className="inline-flex items-center justify-center text-amber-400 font-black text-xl md:text-2xl mx-2 align-middle select-none leading-none drop-shadow-sm"
          title="บวก"
        >
          +
        </span>
      );
    case '−':
    case '-':
      return (
        <span
          className="inline-flex items-center justify-center text-amber-400 font-black text-xl md:text-2xl mx-2 align-middle select-none leading-none drop-shadow-sm"
          title="ลบ"
        >
          −
        </span>
      );
    case '=':
      return (
        <span
          className="inline-flex items-center justify-center text-slate-100 font-black text-xl md:text-2xl mx-2 align-middle select-none leading-none drop-shadow-sm"
          title="เท่ากับ"
        >
          =
        </span>
      );
    default:
      return <span>{op}</span>;
  }
};

/**
 * Splits text on operators: ×, *, ÷, +, −, -, =
 * and wraps every operator in an enlarged, clearly visible badge.
 */
export const renderProseWithMath = (text: string): React.ReactNode[] => {
  const tokens = text.split(/([×*÷+\−\-=])/g);

  return tokens.map((tok, idx) => {
    if (['×', '*', '÷', '+', '−', '-', '='].includes(tok)) {
      return <MathOperatorBadge key={idx} op={tok} />;
    }
    return <span key={idx}>{tok}</span>;
  });
};

/**
 * Universal text formatter that detects LaTeX math blocks ($math$, $$math$$, a/b)
 * and formats all math operators (+, -, ×, ÷, =) to be large and legible.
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

        // Match LaTeX display/inline math or numeric fractions like 16/23
        const parts = line.split(/(\$\$[\s\S]+?\$\$|\$[\s\S]+?\$|\b\d+\s*\/\s*\d+\b)/g);

        return (
          <div key={lIdx} className="flex flex-wrap items-center gap-y-1">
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
              return <React.Fragment key={pIdx}>{renderProseWithMath(part)}</React.Fragment>;
            })}
          </div>
        );
      })}
    </div>
  );
};
