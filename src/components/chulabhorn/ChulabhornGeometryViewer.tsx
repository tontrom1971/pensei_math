import React, { useState } from 'react';
import { ContinuedFractionRenderer, MathExpression } from '../../core/math';
import { IProblemVisualSpec } from '../../core/problems/advanceProblemTypes';

interface DynamicProblemVisualProps {
  visualSpec?: IProblemVisualSpec | null;
  spareImageUrl?: string | null;
  questionNumber?: number; // Legacy fallback only
}

export const DynamicProblemVisual: React.FC<DynamicProblemVisualProps> = ({
  visualSpec,
  spareImageUrl,
  questionNumber,
}) => {
  const [showSpare, setShowSpare] = useState(false);

  // If no visualSpec and no spareImageUrl, fall back to legacy questionNumber only if provided
  if (!visualSpec && !spareImageUrl) {
    if (questionNumber) {
      return <LegacyGeometrySwitch questionNumber={questionNumber} />;
    }
    return null;
  }

  // If user toggled Spare OR there is no visualSpec (only spareImageUrl)
  if ((showSpare || !visualSpec) && spareImageUrl) {
    return (
      <div className="bg-slate-900 border border-amber-500/30 rounded-xl p-4 text-slate-100 flex flex-col items-center">
        <div className="w-full flex items-center justify-between mb-3">
          <span className="text-xs font-semibold text-amber-300">
            📷 ภาพต้นฉบับจากเอกสาร PDF (Spare Image)
          </span>
          {visualSpec && (
            <button
              onClick={() => setShowSpare(false)}
              className="text-xs px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-indigo-300 border border-indigo-500/30 transition"
            >
              ✨ กลับไปดูภาพเวกเตอร์ (SVG)
            </button>
          )}
        </div>
        <img
          src={spareImageUrl}
          alt="ภาพประกอบโจทย์ต้นฉบับ"
          className="max-h-72 rounded-lg border border-slate-700 bg-white p-2 object-contain"
        />
      </div>
    );
  }

  const toggleBtn = spareImageUrl ? (
    <div className="w-full flex justify-end mb-2">
      <button
        onClick={() => setShowSpare(true)}
        className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-300 border border-amber-500/30 transition"
      >
        📷 ดูภาพต้นฉบับจาก PDF (Spare)
      </button>
    </div>
  ) : null;

  if (!visualSpec) return null;

  switch (visualSpec.type) {
    case 'image_asset':
      return (
        <div className="bg-slate-900 border border-indigo-500/30 rounded-xl p-4 text-slate-100 flex flex-col items-center">
          {visualSpec.titleTh && (
            <div className="text-sm font-semibold text-indigo-400 mb-2">{visualSpec.titleTh}</div>
          )}
          <img
            src={visualSpec.srcUrl}
            alt={visualSpec.titleTh || 'ภาพประกอบโจทย์'}
            className="max-h-72 rounded-lg border border-slate-700 bg-white p-2 object-contain"
          />
          {visualSpec.captionTh && (
            <div className="text-xs text-slate-400 mt-2 text-center">{visualSpec.captionTh}</div>
          )}
        </div>
      );

    case 'custom_svg':
      return (
        <div className="bg-slate-900 border border-indigo-500/30 rounded-xl p-4 text-slate-100 flex flex-col items-center">
          {toggleBtn}
          {visualSpec.titleTh && (
            <div className="text-sm font-semibold text-indigo-400 mb-2">{visualSpec.titleTh}</div>
          )}
          <div
            className="max-w-full overflow-x-auto"
            dangerouslySetInnerHTML={{ __html: visualSpec.svgMarkup }}
          />
          {visualSpec.captionTh && (
            <div className="text-xs text-slate-400 mt-2 text-center">{visualSpec.captionTh}</div>
          )}
        </div>
      );

    case 'formula_cards':
      return (
        <div className="bg-slate-900 border border-indigo-500/30 rounded-xl p-4 text-slate-100 flex flex-col items-center">
          {toggleBtn}
          <div className="text-sm font-semibold text-indigo-400 mb-2">💡 {visualSpec.titleTh}</div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full max-w-lg text-xs">
            {visualSpec.cards.map((c, idx) => (
              <div key={idx} className="bg-indigo-950/60 p-3 rounded-lg border border-indigo-500/40 text-center">
                <div className="text-indigo-300 font-bold mb-2">{c.label}</div>
                <div className="my-1">
                  <MathExpression math={c.latex} displayMode={true} />
                </div>
                {c.note && <div className="text-slate-400 mt-2">{c.note}</div>}
              </div>
            ))}
          </div>
          {visualSpec.summaryTh && (
            <div className="mt-3 text-xs bg-slate-800/80 px-3 py-2 rounded border border-slate-700 w-full text-center">
              {visualSpec.summaryTh}
            </div>
          )}
        </div>
      );

    case 'continued_fraction_ladder':
      return (
        <div className="bg-slate-900 border border-indigo-500/30 rounded-xl p-4 text-slate-100 flex flex-col items-center">
          {toggleBtn}
          <div className="text-sm font-semibold text-indigo-400 mb-1">
            🔢 {visualSpec.titleTh || 'แผนภาพเศษส่วนพวงองุ่น (Continued Fraction)'}
          </div>
          <ContinuedFractionRenderer
            numerator={visualSpec.numerator}
            denominator={visualSpec.denominator}
            latexOverride={visualSpec.latexFormula}
          />
          {visualSpec.captionTh && (
            <div className="text-xs text-slate-400 text-center mt-1">{visualSpec.captionTh}</div>
          )}
        </div>
      );

    case 'geometry_2d_shape':
      return (
        <div className="w-full">
          {toggleBtn}
          <LegacyGeometrySwitch questionNumber={5} />
        </div>
      );

    case 'prism_3d_euler':
      return (
        <div className="w-full">
          {toggleBtn}
          <LegacyGeometrySwitch questionNumber={15} />
        </div>
      );

    case 'annulus_circle':
      return (
        <div className="w-full">
          {toggleBtn}
          <LegacyGeometrySwitch questionNumber={16} />
        </div>
      );

    case 'composite_clover_grid':
      return (
        <div className="w-full">
          {toggleBtn}
          <LegacyGeometrySwitch questionNumber={17} />
        </div>
      );

    case 'tank_3d_cutaway':
      return (
        <div className="bg-slate-900 border border-sky-500/30 rounded-xl p-4 text-slate-100 flex flex-col items-center">
          {toggleBtn}
          <div className="text-sm font-semibold text-sky-400 mb-2">
            📦 แผนภาพถังทรงสี่เหลี่ยมมุมฉาก (หักความหนาผนัง {visualSpec.wallThickness} {visualSpec.unitTh})
          </div>
          <div className="text-xs text-slate-300 bg-slate-950/70 px-4 py-2.5 rounded-lg border border-slate-800">
            ขนาดภายนอก: {visualSpec.outerWidth} × {visualSpec.outerLength} × {visualSpec.outerHeight} {visualSpec.unitTh}
            {' • '}
            {visualSpec.hasTopLid ? 'มีฝาปิด' : 'ไม่มีฝาบน (หักก้นถังด้านเดียว)'}
          </div>
        </div>
      );

    default:
      return null;
  }
};

export const ChulabhornGeometryViewer: React.FC<{ questionNumber: number }> = ({ questionNumber }) => (
  <LegacyGeometrySwitch questionNumber={questionNumber} />
);

const LegacyGeometrySwitch: React.FC<{
  questionNumber: number;
  highlightPart?: 'all' | 'formula' | 'diagram' | 'step';
}> = ({
  questionNumber
}) => {
  switch (questionNumber) {
    case 1: {
      // Digit sum formula visualization (AP formula)
      return (
        <div className="bg-slate-900 border border-indigo-500/30 rounded-xl p-4 text-slate-100 flex flex-col items-center">
          <div className="text-sm font-semibold text-indigo-400 mb-2">
            💡 แผนภาพสูตรลำดับเลขคณิต (Arithmetic Progression)
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full max-w-lg text-xs">
            <div className="bg-indigo-950/60 p-3 rounded-lg border border-indigo-500/40 text-center">
              <div className="text-indigo-300 font-bold mb-2">สูตรหาจำนวนตัว</div>
              <div className="my-1">
                <MathExpression math="n = \frac{\text{ท้าย} - \text{แรก}}{\text{ห่าง}} + 1" displayMode={true} />
              </div>
              <div className="text-slate-400 mt-2">เลข 1 ถึง 9: <MathExpression math="n = \frac{9 - 1}{1} + 1 = 9" /> ตัว</div>
            </div>
            <div className="bg-indigo-950/60 p-3 rounded-lg border border-indigo-500/40 text-center">
              <div className="text-indigo-300 font-bold mb-2">สูตรหาผลบวก</div>
              <div className="my-1">
                <MathExpression math="S_n = \left(\frac{\text{แรก} + \text{ท้าย}}{2}\right) \times n" displayMode={true} />
              </div>
              <div className="text-slate-400 mt-2">1 ถึง 9: <MathExpression math="S_9 = \frac{1 + 9}{2} \times 9 = 45" /></div>
            </div>
          </div>
          <div className="mt-3 text-xs bg-slate-800/80 px-3 py-2 rounded border border-slate-700 w-full text-center">
            <span className="text-amber-400 font-semibold">สรุปภาพรวม 1-50:</span> หลักหน่วยวน 5 รอบ (45 × 5 = 225) + หลักสิบ (10+20+30+40 = 100) + เลข 50 (5+0 = 5) = <span className="text-emerald-400 font-bold">330</span>
          </div>
        </div>
      );
    }

    case 4: {
      // Continued Fraction Visualization (เศษส่วนพวงองุ่น)
      return (
        <div className="bg-slate-900 border border-indigo-500/30 rounded-xl p-4 text-slate-100 flex flex-col items-center">
          <div className="text-sm font-semibold text-indigo-400 mb-1">
            🔢 แผนภาพเศษส่วนพวงองุ่น (Continued Fraction)
          </div>
          <ContinuedFractionRenderer numerator={16} denominator={23} />
          <div className="text-xs text-slate-400 text-center mt-1">
            แก้ทีละชั้น: กลับเศษเป็นส่วน <MathExpression math="a = 1" />, <MathExpression math="b = 2" />, <MathExpression math="c = 3" />
          </div>
        </div>
      );
    }

    case 5: {
      // Kite quadrilateral properties
      return (
        <div className="bg-slate-900 border border-sky-500/30 rounded-xl p-4 text-slate-100 flex flex-col items-center">
          <div className="text-sm font-semibold text-sky-400 mb-2">
            📐 สมบัติของรูปสี่เหลี่ยมรูปว่าว (Kite Quadrilateral)
          </div>
          <svg viewBox="0 0 240 220" className="w-56 h-52">
            {/* Grid background */}
            <defs>
              <pattern id="grid5" width="20" height="20" patternUnits="userSpaceOnUse">
                <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#334155" strokeWidth="0.5" />
              </pattern>
            </defs>
            <rect width="240" height="220" fill="url(#grid5)" rx="8" />

            {/* Kite ABCD: Top A(120, 20), Right B(190, 90), Bottom C(120, 200), Left D(50, 90) */}
            <polygon
              points="120,20 190,90 120,200 50,90"
              fill="rgba(56, 189, 248, 0.15)"
              stroke="#38bdf8"
              strokeWidth="2.5"
            />

            {/* Diagonals AC and BD */}
            <line x1="120" y1="20" x2="120" y2="200" stroke="#f43f5e" strokeWidth="2" strokeDasharray="4,3" />
            <line x1="50" y1="90" x2="190" y2="90" stroke="#10b981" strokeWidth="2" strokeDasharray="4,3" />

            {/* Right angle indicator at (120, 90) */}
            <path d="M 120 78 L 132 78 L 132 90" fill="none" stroke="#f59e0b" strokeWidth="1.5" />

            {/* Vertices */}
            <circle cx="120" cy="20" r="4" fill="#38bdf8" />
            <circle cx="190" cy="90" r="4" fill="#38bdf8" />
            <circle cx="120" cy="200" r="4" fill="#38bdf8" />
            <circle cx="50" cy="90" r="4" fill="#38bdf8" />

            <text x="120" y="14" fill="#e2e8f0" fontSize="11" fontWeight="bold" textAnchor="middle">A</text>
            <text x="200" y="94" fill="#e2e8f0" fontSize="11" fontWeight="bold">B</text>
            <text x="120" y="214" fill="#e2e8f0" fontSize="11" fontWeight="bold" textAnchor="middle">C</text>
            <text x="38" y="94" fill="#e2e8f0" fontSize="11" fontWeight="bold">D</text>

            {/* Angle markers at B and D (Opposite equal angle pair) */}
            <path d="M 175 75 A 20 20 0 0 1 175 105" fill="none" stroke="#f59e0b" strokeWidth="2" />
            <path d="M 65 75 A 20 20 0 0 0 65 105" fill="none" stroke="#f59e0b" strokeWidth="2" />

            <text x="126" y="130" fill="#f43f5e" fontSize="9" fontWeight="bold">แกนสมมาตร 1 แกน (AC)</text>
          </svg>
          <div className="text-xs text-slate-300 mt-2 text-center">
            มุมตรงข้ามมีขนาดเท่ากัน 1 คู่ (<span className="text-amber-400">∠B = ∠D</span>) • เส้นทแยงมุมตัดกันเป็นมุมฉาก • มีแกนสมมาตร 1 เส้น
          </div>
        </div>
      );
    }

    case 15: {
      // 3D Prism Euler characteristics
      return (
        <div className="bg-slate-900 border border-purple-500/30 rounded-xl p-4 text-slate-100 flex flex-col items-center">
          <div className="text-sm font-semibold text-purple-400 mb-2">
            🧊 เรขาคณิตสามมิติ: ปริซึมฐาน n เหลี่ยม
          </div>
          <div className="grid grid-cols-3 gap-2 w-full max-w-md text-center text-xs mb-3">
            <div className="bg-purple-950/60 p-2.5 rounded-xl border border-purple-500/40">
              <div className="text-slate-400">จำนวนหน้า (F)</div>
              <div className="text-lg font-bold text-amber-300 my-1">
                <MathExpression math="F = n + 2" />
              </div>
              <div className="text-[10px] text-slate-400">ฐาน 2 หน้า + ด้านข้าง n หน้า</div>
            </div>
            <div className="bg-purple-950/60 p-2.5 rounded-xl border border-purple-500/40">
              <div className="text-slate-400">จำนวนเส้นขอบ (E)</div>
              <div className="text-lg font-bold text-emerald-400 my-1">
                <MathExpression math="E = 3n" />
              </div>
              <div className="text-[10px] text-slate-400">ฐานบน n + ฐานล่าง n + เสา n</div>
            </div>
            <div className="bg-purple-950/60 p-2.5 rounded-xl border border-purple-500/40">
              <div className="text-slate-400">จำนวนจุดยอด (V)</div>
              <div className="text-lg font-bold text-sky-400 my-1">
                <MathExpression math="V = 2n" />
              </div>
              <div className="text-[10px] text-slate-400">จุดยอดบน n + ล่าง n</div>
            </div>
          </div>
          <div className="bg-slate-800/80 px-3 py-2 rounded text-xs text-slate-200 border border-slate-700 w-full text-center">
            ผลต่าง เส้นขอบ กับ จุดยอด = <span className="text-emerald-400 font-bold"><MathExpression math="3n - 2n = n" /></span> (เท่ากับจำนวนเหลี่ยมฐานเสมอ)
          </div>
        </div>
      );
    }

    case 16: {
      // Annulus cross section (Vase rim)
      return (
        <div className="bg-slate-900 border border-teal-500/30 rounded-xl p-4 text-slate-100 flex flex-col items-center">
          <div className="text-sm font-semibold text-teal-400 mb-2">
            ⭕ พื้นที่หน้าตัดปากแจกัน (วงแหวน)
          </div>
          <svg viewBox="0 0 220 220" className="w-52 h-52">
            {/* Outer Circle R=60 px (scaled from R=6) */}
            <circle cx="110" cy="110" r="70" fill="rgba(20, 184, 166, 0.4)" stroke="#14b8a6" strokeWidth="2.5" />
            {/* Inner Circle r=55 px (scaled from r=5.5) */}
            <circle cx="110" cy="110" r="56" fill="#0f172a" stroke="#0ea5e9" strokeWidth="2" strokeDasharray="3,3" />

            {/* Radii lines */}
            <line x1="110" y1="110" x2="180" y2="110" stroke="#f59e0b" strokeWidth="1.5" />
            <line x1="110" y1="110" x2="110" y2="54" stroke="#38bdf8" strokeWidth="1.5" />

            <circle cx="110" cy="110" r="3" fill="#e2e8f0" />
            <text x="145" y="105" fill="#f59e0b" fontSize="10" fontWeight="bold">R = 6</text>
            <text x="114" y="82" fill="#38bdf8" fontSize="10" fontWeight="bold">r = 5.5</text>
          </svg>
          <div className="text-xs text-slate-300 mt-2 text-center">
            พื้นที่ปากแจกัน = <MathExpression math="A = \pi(R^2 - r^2) = 3.14 \times (6^2 - 5.5^2) = 3.14 \times (36 - 30.25) \approx 18.06 \text{ ตร.นิ้ว}" />
          </div>
        </div>
      );
    }

    case 17: {
      // Shaded clover composite geometry (Exact representation of exam diagram)
      return (
        <div className="bg-slate-900 border border-emerald-500/30 rounded-xl p-4 text-slate-100 flex flex-col items-center">
          <div className="text-sm font-semibold text-emerald-400 mb-2">
            🍀 แผนภาพพื้นที่แรเงารูปกลีบโค้ง (ข้อ 17)
          </div>
          <svg viewBox="0 0 240 240" className="w-60 h-60 bg-slate-950 rounded-lg p-1 border border-slate-800">
            {/* 4 Cells: Each 100x100 within 200x200 centered at (120,120) */}
            {/* Center is (120, 120), Outer boundary is 20 to 220 */}
            
            {/* Outer large square */}
            <rect x="20" y="20" width="200" height="200" fill="none" stroke="#64748b" strokeWidth="1.5" />
            
            {/* Grid dividers (cross) */}
            <line x1="120" y1="20" x2="120" y2="220" stroke="#64748b" strokeWidth="1.5" strokeDasharray="3,3" />
            <line x1="20" y1="120" x2="220" y2="120" stroke="#64748b" strokeWidth="1.5" strokeDasharray="3,3" />

            {/* Shaded Semicircles on 4 outer edges */}
            {/* Top edge semicircles: centers (70, 20) and (170, 20), radius 25 */}
            <path d="M 45 20 A 25 25 0 0 0 95 20 Z" fill="rgba(16, 185, 129, 0.45)" stroke="#10b981" strokeWidth="1.5" />
            <path d="M 145 20 A 25 25 0 0 0 195 20 Z" fill="rgba(16, 185, 129, 0.45)" stroke="#10b981" strokeWidth="1.5" />

            {/* Bottom edge semicircles */}
            <path d="M 45 220 A 25 25 0 0 1 95 220 Z" fill="rgba(16, 185, 129, 0.45)" stroke="#10b981" strokeWidth="1.5" />
            <path d="M 145 220 A 25 25 0 0 1 195 220 Z" fill="rgba(16, 185, 129, 0.45)" stroke="#10b981" strokeWidth="1.5" />

            {/* Left edge semicircles */}
            <path d="M 20 45 A 25 25 0 0 1 20 95 Z" fill="rgba(16, 185, 129, 0.45)" stroke="#10b981" strokeWidth="1.5" />
            <path d="M 20 145 A 25 25 0 0 1 20 195 Z" fill="rgba(16, 185, 129, 0.45)" stroke="#10b981" strokeWidth="1.5" />

            {/* Right edge semicircles */}
            <path d="M 220 45 A 25 25 0 0 0 220 95 Z" fill="rgba(16, 185, 129, 0.45)" stroke="#10b981" strokeWidth="1.5" />
            <path d="M 220 145 A 25 25 0 0 0 220 195 Z" fill="rgba(16, 185, 129, 0.45)" stroke="#10b981" strokeWidth="1.5" />

            {/* Interior shaded small squares */}
            <rect x="45" y="45" width="50" height="50" fill="rgba(16, 185, 129, 0.4)" stroke="#10b981" strokeWidth="1" />
            <rect x="145" y="45" width="50" height="50" fill="rgba(16, 185, 129, 0.4)" stroke="#10b981" strokeWidth="1" />
            <rect x="45" y="145" width="50" height="50" fill="rgba(16, 185, 129, 0.4)" stroke="#10b981" strokeWidth="1" />
            <rect x="145" y="145" width="50" height="50" fill="rgba(16, 185, 129, 0.4)" stroke="#10b981" strokeWidth="1" />

            {/* Dimension labels */}
            <text x="70" y="75" fill="#f8fafc" fontSize="11" fontWeight="bold" textAnchor="middle">14 ซม.</text>
            <text x="170" y="75" fill="#f8fafc" fontSize="11" fontWeight="bold" textAnchor="middle">14 ซม.</text>
            <text x="120" y="235" fill="#38bdf8" fontSize="10" textAnchor="middle">สี่เหลี่ยมจัตุรัส 4 ช่องเท่ากัน</text>
          </svg>
          <div className="text-xs text-slate-300 mt-2 text-center max-w-sm">
            <span className="text-emerald-400 font-semibold">1 ช่องย่อย:</span> จัตุรัส (14×14 = 196) + ครึ่งวงกลม 4 รูป (= วงกลมเต็ม 2 วง รัศมี 7 = 308) = <span className="text-amber-400 font-bold">504 ตร.ซม.</span>
            <br />
            <span className="text-emerald-300 font-bold">รวม 4 ช่อง = 4 × 504 = 2,016 ตร.ซม.</span>
          </div>
        </div>
      );
    }

    default:
      return null;
  }
};
