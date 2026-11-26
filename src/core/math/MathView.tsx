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
 * Aligns equations vertically on the "=" sign using KaTeX \begin{aligned} ... \end{aligned}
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
 * Normalizes plain math equation text into proper KaTeX LaTeX format.
 * Ensures:
 * - All variable x, y, z are genuine math variables ($x$, $y$, $z$)
 * - Fractions like 1/3 or 2/3 become \frac{1}{3} or \frac{2}{3}
 * - Signs like × and ÷ become \times and \div
 * - Numbers like 1.5x become 1.5x (not "1. 5x")
 */
export const cleanMathToLatex = (str: string): string => {
  let s = str.trim();

  s = s.replace(/\s*×\s*/g, ' \\times ');
  s = s.replace(/\s*÷\s*/g, ' \\div ');
  s = s.replace(/\s*−\s*/g, ' - ');
  
  // Continued / complex fractions like "1 / (23/16)" -> "\frac{1}{\frac{23}{16}}"
  s = s.replace(/(\d+)\s*\/\s*\(\s*(\d+)\s*\/\s*(\d+)\s*\)/g, '\\frac{$1}{\\frac{$2}{$3}}');
  s = s.replace(/(\d+)\s*\/\s*(\d+)/g, '\\frac{$1}{$2}');
  s = s.replace(/(\d+)\s*,\s*(\d+)/g, '$1{,} $2'); // LaTeX thousands comma
  // Fix accidental decimal space like "1. 5x" -> "1.5x"
  s = s.replace(/(\d+)\.\s+(\d+)/g, '$1.$2');

  return s;
};

/**
 * Checks if a string line is a substitution/callout line (e.g. "[แทนค่า] ...", "แทน x = ...")
 * These must be rendered in a separate framed callout box and never mixed into aligned equations.
 */
export const isSubstitutionLine = (line: string): boolean => {
  const trimmed = line.trim();
  return /^(\[แทนค่า\]|แทนค่า\s|แทน\s)/.test(trimmed);
};

/**
 * Checks if a string line is a mathematical equation (contains '=' and variables/numbers)
 */
export const isEquationLine = (line: string): boolean => {
  const trimmed = line.trim();
  if (!trimmed.includes('=')) return false;
  // Exclude bullet items, variable setup ("ให้ ..."), substitution lines, or heading lines ending with ":"
  if (
    trimmed.startsWith('-') ||
    trimmed.startsWith('•') ||
    trimmed.startsWith('ให้ ') ||
    trimmed.endsWith(':') ||
    isSubstitutionLine(trimmed)
  ) {
    return false;
  }

  return /[\dxyzabcXYZABC]/.test(trimmed);
};

/**
 * Parses consecutive equation lines into an aligned KaTeX block:
 * \begin{aligned}
 *   \text{ผลรวม: } 1.5x + (x + 120) + (x + 240) &= 2{,}250 \\
 *   \text{ดังนั้น } 3.5x + 360 &= 2{,}250 \\
 *   \text{ดังนั้น } 3.5x &= 1{,}890 \\
 *   \text{ดังนั้น } x &= 540
 * \end{aligned}
 */
export const formatAlignedEquations = (equationLines: string[]): string => {
  const formattedLines = equationLines.map(line => {
    let raw = line.trim();
    let prefix = '';
    let suffix = '';

    // Extract Thai prefix like "ผลรวม: ", "ดังนั้น ", "จาก "
    const prefixMatch = raw.match(/^([ก-๙\s:()0-9]+?)\s+([0-9a-zA-Z\\/()+\-−×÷=,\s.^²³π]+)$/);
    if (prefixMatch && prefixMatch[1].trim().length > 0 && prefixMatch[2].includes('=')) {
      prefix = `\\text{${prefixMatch[1].trim()}} \\quad `;
      raw = prefixMatch[2].trim();
    }

    // Extract Thai trailing suffix like " ดังนั้น a เป็นจำนวนเต็ม"
    const suffixMatch = raw.match(/^(.+?)\s+([ก-๙][ก-๙\s0-9a-zA-Z]*)$/);
    if (suffixMatch && suffixMatch[1].includes('=')) {
      raw = suffixMatch[1].trim();
      suffix = ` \\quad \\text{${suffixMatch[2].trim()}}`;
    }

    // Split on the '=' sign
    const eqIdx = raw.indexOf('=');
    if (eqIdx !== -1) {
      const left = cleanMathToLatex(raw.substring(0, eqIdx));
      const right = cleanMathToLatex(raw.substring(eqIdx + 1));
      return `${prefix}${left} &= ${right}${suffix}`;
    }
    return `${prefix}${cleanMathToLatex(raw)}${suffix}`;
  });

  return `\\begin{aligned}\n${formattedLines.join(' \\\\\n')}\n\\end{aligned}`;
};

/**
 * Universal text formatter that detects LaTeX math blocks, consecutive equation derivations,
 * substitution callout boxes, and renders Thai prose alongside perfectly aligned KaTeX equations.
 */
export const UniversalMathText: React.FC<{
  text: string;
  className?: string;
  nested?: boolean;
}> = ({ text, className = '', nested = false }) => {
  if (!text) return null;

  // Split lines
  const rawLines = text.split('\n');

  // Group lines into prose paragraphs, substitution callouts, or consecutive equation blocks
  const blocks: Array<{ type: 'prose' | 'equation_block' | 'substitution'; lines: string[] }> = [];
  let currentEquationLines: string[] = [];

  rawLines.forEach(line => {
    const trimmed = line.trim();
    if (!nested && isSubstitutionLine(trimmed)) {
      if (currentEquationLines.length > 0) {
        blocks.push({ type: 'equation_block', lines: [...currentEquationLines] });
        currentEquationLines = [];
      }
      blocks.push({ type: 'substitution', lines: [trimmed.replace(/^\[แทนค่า\]\s*/, '')] });
    } else if (!nested && isEquationLine(trimmed)) {
      currentEquationLines.push(trimmed);
    } else {
      if (currentEquationLines.length > 0) {
        blocks.push({ type: 'equation_block', lines: [...currentEquationLines] });
        currentEquationLines = [];
      }
      blocks.push({ type: 'prose', lines: [line] });
    }
  });

  if (currentEquationLines.length > 0) {
    blocks.push({ type: 'equation_block', lines: [...currentEquationLines] });
  }

  return (
    <div className={`space-y-2 leading-relaxed ${className}`}>
      {blocks.map((block, bIdx) => {
        if (block.type === 'equation_block') {
          // Render as a clean, beautifully aligned KaTeX equation box where all '=' signs align vertically!
          const alignedLatex = formatAlignedEquations(block.lines);
          return (
            <div
              key={bIdx}
              className="my-3 p-4 bg-slate-950/80 rounded-2xl border border-indigo-500/30 overflow-x-auto shadow-inner"
            >
              <MathExpression math={alignedLatex} displayMode={true} />
            </div>
          );
        }

        if (block.type === 'substitution') {
          return (
            <div
              key={bIdx}
              className="my-2.5 px-3.5 py-2.5 bg-amber-950/30 border border-amber-500/40 rounded-xl flex flex-wrap items-center gap-2 text-amber-100 shadow-sm"
            >
              <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-300 border border-amber-400/30 shrink-0">
                🔄 แทนค่า
              </span>
              <UniversalMathText text={block.lines[0]} nested={true} className="!space-y-0 text-amber-100" />
            </div>
          );
        }

        // Prose block
        const line = block.lines[0];
        if (!line.trim()) return <div key={bIdx} className="h-1" />;

        // Tokenize by inline math $...$, parenthesized math "(2 × 120)", equations in parentheses "(จาก 23/16 = 1 + 7/16)", fractions "16/23", variables "x"
        const parts = line.split(/(\$\$[\s\S]+?\$\$|\$[\s\S]+?\$|\([^)]*[\dxyzabc+−\-×*÷=][^)]*\)|\b\d+x\b|\b[xyz]\b|\b\d+\s*\/\s*\d+\b)/g);

        return (
          <div key={bIdx} className="flex flex-wrap items-baseline gap-x-1">
            {parts.map((part, pIdx) => {
              if (!part) return null;

              if (part.startsWith('$$') && part.endsWith('$$')) {
                return (
                  <div key={pIdx} className="w-full my-1">
                    <MathExpression math={part.slice(2, -2)} displayMode={true} />
                  </div>
                );
              }

              if (part.startsWith('$') && part.endsWith('$')) {
                return <MathExpression key={pIdx} math={part.slice(1, -1)} displayMode={false} />;
              }

              // Parenthesized segment like "(จาก 23/16 = 1 + 7/16)" or "(2 × 120)" or "(x + 120)"
              if (part.startsWith('(') && part.endsWith(')')) {
                const inner = part.slice(1, -1);
                // Check if it has Thai intro like "จาก 23/16 = 1 + 7/16 ได้ a = 1"
                const thaiMatch = inner.match(/^([ก-๙\s]+)\s+([\dxyzabc+−\-×*÷=\s\/,.]+?)(?:\s+([ก-๙]+.*))?$/);
                if (thaiMatch) {
                  const lead = thaiMatch[1].trim();
                  const formula = thaiMatch[2].trim();
                  const trail = thaiMatch[3] ? thaiMatch[3].trim() : '';
                  return (
                    <span key={pIdx} className="inline-flex items-baseline gap-1.5 ml-1">
                      <span>({lead}</span>
                      <MathExpression math={cleanMathToLatex(formula)} displayMode={false} />
                      {trail ? (
                        <>
                          <span>{trail.split(' ')[0]}</span>
                          {trail.includes('=') && (
                            <MathExpression math={cleanMathToLatex(trail.substring(trail.indexOf(' ')).trim())} displayMode={false} />
                          )}
                        </>
                      ) : null}
                      <span>)</span>
                    </span>
                  );
                }

                const hasThai = /[ก-๙]/.test(inner);
                if (!hasThai && /[\dxyzabc+−\-×*÷=/\\]/.test(inner)) {
                  const latex = `(${cleanMathToLatex(inner)})`;
                  return <MathExpression key={pIdx} math={latex} displayMode={false} />;
                }
              }

              // Standalone fraction like "16/23" or "2/3"
              const fracMatch = part.match(/^(\d+)\s*\/\s*(\d+)$/);
              if (fracMatch) {
                const [, n, d] = fracMatch;
                return <MathExpression key={pIdx} math={`\\frac{${n}}{${d}}`} displayMode={false} />;
              }

              // Expressions like "1.5x" or standalone math variable "x"
              if (/^\d*\.?\d*x$/i.test(part.trim()) || /^[xyz]$/i.test(part.trim())) {
                return <MathExpression key={pIdx} math={cleanMathToLatex(part)} displayMode={false} />;
              }

              return <span key={pIdx}>{part}</span>;
            })}
          </div>
        );
      })}
    </div>
  );
};
