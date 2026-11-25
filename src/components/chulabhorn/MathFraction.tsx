import React from 'react';

interface FractionProps {
  numerator: React.ReactNode;
  denominator: React.ReactNode;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

/**
 * Renders a stacked mathematical fraction with a horizontal fraction bar (Vinculum)
 * like \frac{num}{den} without using the "/" slash.
 */
export const MathFraction: React.FC<FractionProps> = ({
  numerator,
  denominator,
  className = '',
  size = 'md'
}) => {
  const sizeClasses = {
    sm: 'text-xs',
    md: 'text-sm md:text-base',
    lg: 'text-base md:text-lg font-bold'
  }[size];

  const barClasses = {
    sm: 'border-t my-0.5',
    md: 'border-t-2 my-0.5',
    lg: 'border-t-2 my-1'
  }[size];

  return (
    <span className={`inline-flex flex-col items-center justify-center align-middle mx-1 font-mono leading-none ${sizeClasses} ${className}`}>
      <span className="px-1 text-center font-semibold">{numerator}</span>
      <span className={`w-full border-current ${barClasses}`} />
      <span className="px-1 text-center font-semibold">{denominator}</span>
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
 */
export const ContinuedFractionVisualizer: React.FC<ContinuedFractionProps> = ({
  a = 'a',
  b = 'b',
  c = 'c'
}) => {
  return (
    <div className="bg-slate-950 p-4 rounded-xl border border-indigo-500/30 flex items-center justify-center font-mono text-slate-100 text-sm md:text-base overflow-x-auto shadow-inner my-3">
      <div className="flex items-center gap-2">
        <MathFraction numerator="16" denominator="23" size="lg" className="text-amber-400" />
        <span className="text-xl font-bold mx-2">=</span>
        <MathFraction
          size="lg"
          numerator="1"
          denominator={
            <div className="flex items-center gap-1.5 py-1">
              <span className="text-sky-300 font-bold">{a}</span>
              <span className="text-slate-400">+</span>
              <MathFraction
                numerator="1"
                denominator={
                  <div className="flex items-center gap-1.5 py-1">
                    <span className="text-emerald-300 font-bold">{b}</span>
                    <span className="text-slate-400">+</span>
                    <MathFraction
                      numerator="1"
                      denominator={
                        <div className="flex items-center gap-1.5 py-1">
                          <span className="text-purple-300 font-bold">{c}</span>
                          <span className="text-slate-400">+</span>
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
 * Helper component that parses strings containing fractions like "1/3", "4/5", "2/7", "7/16", "16/23"
 * or LaTeX-like \frac{a}{b} and renders them with stacked fraction bars.
 */
export const MathFormattedText: React.FC<{ text: string; className?: string }> = ({
  text,
  className = ''
}) => {
  if (!text) return null;

  // Split text by lines
  const lines = text.split('\n');

  return (
    <span className={`inline-block leading-relaxed ${className}`}>
      {lines.map((line, lIdx) => {
        // Regex to match standalone numeric fractions like 16/23, 1/3, 4/5, 7/16, 2/7, 3/2, 1/2
        // Match numbers separated by '/' with optional spaces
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
                    className="text-amber-300"
                  />
                );
              }
              return <span key={pIdx}>{part}</span>;
            })}
            {lIdx < lines.length - 1 && <br />}
          </React.Fragment>
        );
      })}
    </span>
  );
};
