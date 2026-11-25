import React from 'react';

interface FractionProps {
  numerator: React.ReactNode;
  denominator: React.ReactNode;
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

/**
 * Renders a stacked mathematical fraction with a prominent horizontal fraction bar (Vinculum)
 * like \frac{num}{den} with clearly visible numbers and bar.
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
    sm: 'border-t-2 my-0.5 border-current',
    md: 'border-t-2 my-0.5 border-current',
    lg: 'border-t-[2.5px] my-1 border-current',
    xl: 'border-t-[3px] my-1.5 border-current'
  }[size];

  return (
    <span className={`inline-flex flex-col items-center justify-center align-middle mx-1.5 font-mono leading-none ${sizeClasses} ${className}`}>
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
 * with extra large, bold math operators (+, =)
 */
export const ContinuedFractionVisualizer: React.FC<ContinuedFractionProps> = ({
  a = 'a',
  b = 'b',
  c = 'c'
}) => {
  return (
    <div className="bg-slate-950 p-5 rounded-2xl border border-indigo-500/40 flex items-center justify-center font-mono text-slate-100 text-base md:text-lg overflow-x-auto shadow-inner my-4">
      <div className="flex items-center gap-3">
        <MathFraction numerator="16" denominator="23" size="xl" className="text-amber-400" />
        <span className="text-2xl font-black text-slate-200 mx-2">=</span>
        <MathFraction
          size="xl"
          numerator="1"
          denominator={
            <div className="flex items-center gap-2 py-2">
              <span className="text-sky-300 font-bold text-lg">{a}</span>
              <span className="text-xl font-black text-amber-400">+</span>
              <MathFraction
                size="lg"
                numerator="1"
                denominator={
                  <div className="flex items-center gap-2 py-1.5">
                    <span className="text-emerald-300 font-bold text-base">{b}</span>
                    <span className="text-lg font-black text-amber-400">+</span>
                    <MathFraction
                      size="md"
                      numerator="1"
                      denominator={
                        <div className="flex items-center gap-1.5 py-1">
                          <span className="text-purple-300 font-bold">{c}</span>
                          <span className="text-base font-black text-amber-400">+</span>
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
 * Format mathematical operators to make them clearly visible, bold, and well-spaced:
 * +, −, -, ×, *, ÷, =, →, ≤, ≥, ≠
 */
export const renderMathSymbols = (str: string): React.ReactNode[] => {
  // Regex to split by math symbols while keeping them
  const tokens = str.split(/([\+\−\-\×\*\÷\=\→\≤\≥\≠])/g);

  return tokens.map((token, idx) => {
    switch (token) {
      case '+':
        return (
          <span key={idx} className="inline-block text-amber-400 font-black text-base md:text-lg mx-1.5 align-baseline select-none">
            +
          </span>
        );
      case '-':
      case '−':
        return (
          <span key={idx} className="inline-block text-amber-400 font-black text-base md:text-lg mx-1.5 align-baseline select-none">
            −
          </span>
        );
      case '×':
      case '*':
        return (
          <span key={idx} className="inline-block text-emerald-400 font-black text-base md:text-lg mx-1.5 align-baseline select-none">
            ×
          </span>
        );
      case '÷':
        return (
          <span key={idx} className="inline-block text-sky-400 font-black text-base md:text-lg mx-1.5 align-baseline select-none">
            ÷
          </span>
        );
      case '=':
        return (
          <span key={idx} className="inline-block text-slate-100 font-black text-base md:text-lg mx-1.5 align-baseline select-none">
            =
          </span>
        );
      case '→':
        return (
          <span key={idx} className="inline-block text-indigo-400 font-black text-base md:text-lg mx-1.5 align-baseline select-none">
            →
          </span>
        );
      case '≠':
        return (
          <span key={idx} className="inline-block text-rose-400 font-black text-base md:text-lg mx-1.5 align-baseline select-none">
            ≠
          </span>
        );
      case '≤':
        return (
          <span key={idx} className="inline-block text-amber-300 font-black text-base md:text-lg mx-1.5 align-baseline select-none">
            ≤
          </span>
        );
      case '≥':
        return (
          <span key={idx} className="inline-block text-amber-300 font-black text-base md:text-lg mx-1.5 align-baseline select-none">
            ≥
          </span>
        );
      default:
        return <span key={idx}>{token}</span>;
    }
  });
};

/**
 * Helper component that parses strings containing fractions like "1/3", "4/5", "2/7", "7/16", "16/23"
 * and prominent, easily readable math operators (+, -, ×, ÷, =).
 */
export const MathFormattedText: React.FC<{ text: string; className?: string; fractionSize?: 'sm' | 'md' | 'lg' | 'xl' }> = ({
  text,
  className = '',
  fractionSize = 'md'
}) => {
  if (!text) return null;

  // Split text by lines
  const lines = text.split('\n');

  return (
    <span className={`inline-block leading-relaxed ${className}`}>
      {lines.map((line, lIdx) => {
        // Regex to match standalone numeric fractions like 16/23, 1/3, 4/5, 7/16, 2/7, 3/2, 1/2
        const parts = line.split(/(\b\d+\s*\/\s*\d+\b)/g);

        return (
          <React.Fragment key={lIdx}>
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
                    className="text-amber-300 drop-shadow-sm"
                  />
                );
              }
              // Render text with prominent math operators
              return <React.Fragment key={pIdx}>{renderMathSymbols(part)}</React.Fragment>;
            })}
            {lIdx < lines.length - 1 && <br />}
          </React.Fragment>
        );
      })}
    </span>
  );
};
