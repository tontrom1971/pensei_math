import React from 'react';

interface FractionProps {
  numerator: React.ReactNode;
  denominator: React.ReactNode;
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

/**
 * Renders a clean, clear stacked fraction with a solid horizontal fraction bar (Vinculum).
 * Uses standard proportional typography so numbers look natural and legible.
 */
export const MathFraction: React.FC<FractionProps> = ({
  numerator,
  denominator,
  className = '',
  size = 'md'
}) => {
  const sizeClasses = {
    sm: 'text-xs',
    md: 'text-sm md:text-base font-semibold',
    lg: 'text-base md:text-lg font-bold',
    xl: 'text-lg md:text-xl font-bold'
  }[size];

  const barClasses = {
    sm: 'border-t my-0.5 border-slate-300',
    md: 'border-t-[1.5px] my-0.5 border-slate-200',
    lg: 'border-t-2 my-1 border-slate-200',
    xl: 'border-t-2 my-1.5 border-slate-200'
  }[size];

  return (
    <span className={`inline-flex flex-col items-center justify-center align-middle mx-1.5 leading-none ${sizeClasses} ${className}`}>
      <span className="px-1 text-center">{numerator}</span>
      <span className={`w-full ${barClasses}`} />
      <span className="px-1 text-center">{denominator}</span>
    </span>
  );
};

interface ContinuedFractionProps {
  a?: string;
  b?: string;
  c?: string;
}

/**
 * Dedicated visualizer for Question 4: Continued Fractions
 * 16/23 = 1 / (a + 1 / (b + 1 / (c + 1/2)))
 * Clean layout with clear, natural mathematical signs.
 */
export const ContinuedFractionVisualizer: React.FC<ContinuedFractionProps> = ({
  a = 'a',
  b = 'b',
  c = 'c'
}) => {
  return (
    <div className="bg-slate-950 p-5 rounded-2xl border border-indigo-500/30 flex items-center justify-center text-slate-100 text-base md:text-lg overflow-x-auto shadow-inner my-4">
      <div className="flex items-center gap-2.5">
        <MathFraction numerator="16" denominator="23" size="xl" className="text-amber-300" />
        <span className="text-xl font-bold text-slate-300 mx-2">=</span>
        <MathFraction
          size="xl"
          numerator="1"
          denominator={
            <div className="flex items-center gap-2 py-2">
              <span className="text-sky-300 font-bold text-lg">{a}</span>
              <span className="text-lg font-bold text-slate-300">+</span>
              <MathFraction
                size="lg"
                numerator="1"
                denominator={
                  <div className="flex items-center gap-2 py-1.5">
                    <span className="text-emerald-300 font-bold text-base">{b}</span>
                    <span className="text-base font-bold text-slate-300">+</span>
                    <MathFraction
                      size="md"
                      numerator="1"
                      denominator={
                        <div className="flex items-center gap-1.5 py-1">
                          <span className="text-purple-300 font-bold">{c}</span>
                          <span className="text-base font-bold text-slate-300">+</span>
                          <MathFraction numerator="1" denominator="2" size="sm" className="text-amber-300" />
                        </div>
                      }
                    />
                  </div>
                }
              />
            </div>
          }
        />
      </div>
    </div>
  );
};

/**
 * Format mathematical operators to make them clearly legible, naturally spaced,
 * without distracting harsh colors, blending seamlessly with Thai typography.
 */
export const renderMathSymbols = (str: string): React.ReactNode[] => {
  // Regex to split by math symbols: +, −, -, ×, *, ÷, =, ≤, ≥, ≠
  const tokens = str.split(/([\+\−\-\×\*\÷\=\≤\≥\≠])/g);

  return tokens.map((token, idx) => {
    switch (token) {
      case '+':
        return (
          <span key={idx} className="inline-block text-amber-300 font-bold text-base md:text-lg mx-1.5 align-baseline select-none">
            +
          </span>
        );
      case '-':
      case '−':
        return (
          <span key={idx} className="inline-block text-amber-300 font-bold text-base md:text-lg mx-1.5 align-baseline select-none">
            −
          </span>
        );
      case '×':
      case '*':
        return (
          <span key={idx} className="inline-block text-emerald-300 font-bold text-base md:text-lg mx-1.5 align-baseline select-none">
            ×
          </span>
        );
      case '÷':
        return (
          <span key={idx} className="inline-block text-sky-300 font-bold text-base md:text-lg mx-1.5 align-baseline select-none">
            ÷
          </span>
        );
      case '=':
        return (
          <span key={idx} className="inline-block text-slate-200 font-bold text-base md:text-lg mx-1.5 align-baseline select-none">
            =
          </span>
        );
      case '≠':
        return (
          <span key={idx} className="inline-block text-rose-300 font-bold text-base md:text-lg mx-1.5 align-baseline select-none">
            ≠
          </span>
        );
      case '≤':
        return (
          <span key={idx} className="inline-block text-slate-200 font-bold text-base md:text-lg mx-1.5 align-baseline select-none">
            ≤
          </span>
        );
      case '≥':
        return (
          <span key={idx} className="inline-block text-slate-200 font-bold text-base md:text-lg mx-1.5 align-baseline select-none">
            ≥
          </span>
        );
      default:
        return <span key={idx}>{token}</span>;
    }
  });
};

/**
 * Helper component that parses strings containing fractions and multi-step lines.
 * Splits equations into separate lines instead of chaining with "->", ">" or "-->".
 */
export const MathFormattedText: React.FC<{ text: string; className?: string; fractionSize?: 'sm' | 'md' | 'lg' | 'xl' }> = ({
  text,
  className = '',
  fractionSize = 'md'
}) => {
  if (!text) return null;

  // Pre-process text: replace " -> ", " --> ", " => " with newline indentation for clear step-by-step lines
  // rather than inline chaining.
  const processedText = text
    .replace(/\s*(?:->|-->|=>|>)\s*/g, '\n  ↳ ')
    .replace(/\\n/g, '\n');

  // Split text by lines
  const lines = processedText.split('\n');

  return (
    <div className={`space-y-1.5 leading-relaxed ${className}`}>
      {lines.map((line, lIdx) => {
        if (!line.trim()) return <div key={lIdx} className="h-1" />;

        const isSubStep = line.startsWith('  ↳ ') || line.startsWith('↳ ');

        // Regex to match standalone numeric fractions like 16/23, 1/3, 4/5, 7/16, 2/7, 3/2, 1/2
        const parts = line.split(/(\b\d+\s*\/\s*\d+\b)/g);

        return (
          <div
            key={lIdx}
            className={`flex flex-wrap items-center ${
              isSubStep ? 'pl-4 sm:pl-6 text-indigo-300/90 font-medium' : ''
            }`}
          >
            {parts.map((part, pIdx) => {
              const fractionMatch = part.match(/^(\d+)\s*\/\s*(\d+)$/);
              if (fractionMatch) {
                const [, num, den] = fractionMatch;
                return (
                  <MathFraction
                    key={pIdx}
                    numerator={num}
                    denominator={den}
                    size={fractionSize}
                    className="text-amber-300"
                  />
                );
              }
              // Render text with natural math symbols
              return <React.Fragment key={pIdx}>{renderMathSymbols(part)}</React.Fragment>;
            })}
          </div>
        );
      })}
    </div>
  );
};
