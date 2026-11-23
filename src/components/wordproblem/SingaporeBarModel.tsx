import React from 'react';
import {
  ISingaporeBarModelSpec,
  ISingaporeBar,
  ISingaporeBarSegment
} from '../../core/contracts/IMathModule';

interface Props {
  spec?: ISingaporeBarModelSpec | any;
  lang: 'th' | 'en';
  visibleBarsCount?: number;
}

/**
 * Path generator for a smooth mathematical curly brace
 */
function getHorizontalBracePath(x1: number, x2: number, y: number, direction: 'down' | 'up'): string {
  const minX = Math.min(x1, x2);
  const maxX = Math.max(x1, x2);
  const w = maxX - minX;
  if (w < 8) return '';
  const xm = minX + w / 2;
  const r = Math.min(6, w / 4);
  const d = direction === 'down' ? 10 : -10;
  const h = d / 2;

  // Cubic bezier curly brace
  return [
    `M ${minX} ${y}`,
    `C ${minX} ${y + h}, ${minX + r} ${y + h}, ${minX + 2 * r} ${y + h}`,
    `L ${xm - 2 * r} ${y + h}`,
    `C ${xm - r} ${y + h}, ${xm} ${y + h}, ${xm} ${y + d}`,
    `C ${xm} ${y + h}, ${xm + r} ${y + h}, ${xm + 2 * r} ${y + h}`,
    `L ${maxX - 2 * r} ${y + h}`,
    `C ${maxX - r} ${y + h}, ${maxX} ${y + h}, ${maxX} ${y}`
  ].join(' ');
}

function getVerticalBracePath(x: number, y1: number, y2: number, direction: 'right' | 'left'): string {
  const minY = Math.min(y1, y2);
  const maxY = Math.max(y1, y2);
  const h = maxY - minY;
  if (h < 8) return '';
  const ym = minY + h / 2;
  const r = Math.min(6, h / 4);
  const d = direction === 'right' ? 10 : -10;
  const w = d / 2;

  return [
    `M ${x} ${minY}`,
    `C ${x + w} ${minY}, ${x + w} ${minY + r}, ${x + w} ${minY + 2 * r}`,
    `L ${x + w} ${ym - 2 * r}`,
    `C ${x + w} ${ym - r}, ${x + w} ${ym}, ${x + d} ${ym}`,
    `C ${x + w} ${ym}, ${x + w} ${ym + r}, ${x + w} ${ym + 2 * r}`,
    `L ${x + w} ${maxY - 2 * r}`,
    `C ${x + w} ${maxY - r}, ${x + w} ${maxY}, ${x} ${maxY}`
  ].join(' ');
}

/**
 * Ensures values and units are formatted accurately per language without residual Thai
 */
function formatDisplayValue(val: any, valEn: any, lang: 'th' | 'en'): string {
  if (lang === 'en' && valEn !== undefined && valEn !== null && valEn !== '') {
    return String(valEn);
  }
  if (val === undefined || val === null || val === '') return '';
  let str = String(val);
  if (lang === 'en') {
    str = str
      .replace(/\s*บ\./g, ' Baht')
      .replace(/\s*บาท/g, ' Baht')
      .replace(/\s*ม\./g, ' m')
      .replace(/\s*เมตร/g, ' meters')
      .replace(/\s*กม\./g, ' km')
      .replace(/\s*กิโลเมตร/g, ' km')
      .replace(/\s*ล\./g, ' L')
      .replace(/\s*ลิตร/g, ' liters')
      .replace(/\s*กก\./g, ' kg')
      .replace(/\s*กิโลกรัม/g, ' kg')
      .replace(/\s*คน/g, ' students')
      .replace(/\s*แก้ว/g, ' glasses')
      .replace(/\s*กล่อง/g, ' boxes')
      .replace(/\s*คัน/g, ' vans')
      .replace(/\s*ฟอง/g, ' eggs')
      .replace(/\s*ผล/g, ' limes')
      .replace(/\s*แท่ง/g, ' pencils')
      .replace(/\s*ขวด/g, ' bottles')
      .replace(/\s*ส่วน/g, ' units');
  }
  return str;
}

/**
 * Expands unitCount into N identical unit blocks if configured
 */
function expandBarSegments(bar: any): ISingaporeBar {
  if (bar.unitCount && (!bar.segments || bar.segments.length === 0)) {
    const count = parseInt(String(bar.unitCount), 10) || 1;
    const unitSegments: ISingaporeBarSegment[] = Array.from({ length: count }, (_, i) => ({
      id: `${bar.id}_u_${i}`,
      labelTh: bar.unitLabelTh || '1 u',
      labelEn: bar.unitLabelEn || '1 u',
      value: bar.unitValue,
      proportion: 1,
      color: bar.color || '#3b82f6'
    }));
    return {
      ...bar,
      segments: unitSegments
    };
  }
  return {
    ...bar,
    segments: bar.segments || []
  };
}

/**
 * Normalizes legacy or raw barModelSpec into ISingaporeBarModelSpec
 */
function normalizeSpec(raw: any): ISingaporeBarModelSpec {
  if (!raw) {
    return { modelType: 'part_whole', bars: [] };
  }
  // If standard ISingaporeBarModelSpec with modelType and bars
  if (raw.modelType && Array.isArray(raw.bars)) {
    return {
      ...raw,
      bars: raw.bars.map((b: any) => expandBarSegments(b))
    };
  }

  // Handle legacy format { type, bars: [{ labelTh, labelEn, value, color }] }
  const legacyType = raw.type || raw.modelType || 'part_whole';
  const legacyBars = raw.bars || [];

  if (legacyType === 'comparison') {
    return {
      modelType: 'comparison',
      titleTh: raw.titleTh,
      titleEn: raw.titleEn,
      bars: legacyBars.map((b: any, idx: number) => {
        const valNum = parseFloat(String(b.value).replace(/[^0-9.]/g, '')) || 1;
        return {
          id: `bar_${idx}`,
          labelTh: b.labelTh || '',
          labelEn: b.labelEn || '',
          segments: [
            {
              labelTh: b.labelTh || '',
              labelEn: b.labelEn || '',
              value: b.value,
              proportion: valNum,
              color: b.color || (idx === 0 ? '#38bdf8' : '#818cf8'),
              isUnknown: String(b.value).includes('?')
            }
          ]
        };
      })
    };
  }

  // Default legacy: combine all bars into a single Part-Whole bar
  const totalVal = legacyBars.reduce((sum: number, b: any) => {
    const val = parseFloat(String(b.value).replace(/[^0-9.]/g, '')) || 1;
    return sum + val;
  }, 0) || 1;

  return {
    modelType: 'part_whole',
    titleTh: raw.titleTh,
    titleEn: raw.titleEn,
    bars: [
      {
        id: 'main_bar',
        labelTh: raw.totalLabelTh || 'ทั้งหมด',
        labelEn: raw.totalLabelEn || 'Total',
        segments: legacyBars.map((b: any, idx: number) => {
          const valNum = parseFloat(String(b.value).replace(/[^0-9.]/g, '')) || 1;
          return {
            id: `seg_${idx}`,
            labelTh: b.labelTh || '',
            labelEn: b.labelEn || '',
            value: b.value,
            proportion: valNum / totalVal,
            color: b.color || (idx % 2 === 0 ? '#60a5fa' : '#34d399'),
            isUnknown: String(b.value).includes('?')
          };
        }),
        totalBracket: raw.totalLabelTh || raw.totalLabelEn ? {
          labelTh: raw.totalLabelTh || '',
          labelEn: raw.totalLabelEn || '',
          value: '',
          position: 'bottom'
        } : undefined
      }
    ]
  };
}

export const SingaporeBarModel: React.FC<Props> = ({ spec: rawSpec, lang, visibleBarsCount }) => {
  if (!rawSpec) return null;

  const spec = normalizeSpec(rawSpec);
  const { modelType, bars } = spec;

  const effectiveVisibleCount = visibleBarsCount !== undefined
    ? Math.max(1, Math.min(bars.length, visibleBarsCount))
    : bars.length;

  // Layout parameters for responsive SVG
  const svgWidth = 640;
  const labelColWidth = 140; // Left column reserved for Bar labels
  const barStartX = labelColWidth + 10;
  const availableBarWidth = svgWidth - barStartX - 30; // 460px
  const barHeight = 44;

  // Calculate layout per bar
  // Base spacing:
  // Each bar takes:
  // top bracket space (if any): 28px
  // bar: 44px
  // bottom bracket space (if any): 32px
  // inter-bar gap: 24px

  let currentY = 20;
  const barLayouts = bars.map((bar, barIdx) => {
    const hasTopBracket = bar.totalBracket?.position === 'top';
    const hasBottomBracket = bar.totalBracket?.position !== 'top' && !!bar.totalBracket;
    const topPadding = hasTopBracket ? 32 : 12;
    const barY = currentY + topPadding;
    const bottomPadding = hasBottomBracket ? 36 : 16;
    currentY = barY + barHeight + bottomPadding;

    // Segment widths calculation
    const barSegments = bar.segments || [];
    const totalProp = barSegments.reduce((acc, s) => acc + (s.proportion || 1), 0) || 1;
    let segX = barStartX;

    // For comparison model, scale bars relative to max bar length
    let barScale = 1.0;
    if (modelType === 'comparison' && bars.length > 1) {
      const allProps = bars.map(b => (b.segments || []).reduce((acc, s) => acc + (s.proportion || 1), 0));
      const maxProp = Math.max(...allProps, 1);
      barScale = totalProp / maxProp;
    }

    const currentBarWidth = availableBarWidth * barScale;

    const segmentsWithCoords = barSegments.map((seg, sIdx) => {
      const segWidth = ((seg.proportion || 1) / totalProp) * currentBarWidth;
      const x = segX;
      segX += segWidth;
      return {
        ...seg,
        x,
        y: barY,
        width: segWidth,
        height: barHeight
      };
    });

    return {
      bar,
      barIdx,
      barY,
      barWidth: currentBarWidth,
      segments: segmentsWithCoords,
      hasTopBracket,
      hasBottomBracket
    };
  });

  // Calculate comparison difference if comparison model has >= 2 bars
  let comparisonDiffLayout: {
    x1: number;
    x2: number;
    y: number;
    dashedLineY1: number;
    dashedLineY2: number;
    label: string;
    value: string;
    isUnknown: boolean;
  } | null = null;

  if (modelType === 'comparison' && barLayouts.length >= 2) {
    const bar0 = barLayouts[0];
    const bar1 = barLayouts[1];
    const shorter = bar0.barWidth < bar1.barWidth ? bar0 : bar1;
    const longer = bar0.barWidth < bar1.barWidth ? bar1 : bar0;

    if (longer.barWidth - shorter.barWidth > 15) {
      const diffSpec = spec.comparisonDiff;
      const x1 = barStartX + shorter.barWidth;
      const x2 = barStartX + longer.barWidth;
      const y = longer.barY + barHeight + 6;
      const label = diffSpec ? (lang === 'th' ? diffSpec.labelTh : diffSpec.labelEn) : (lang === 'th' ? 'ผลต่าง' : 'Diff');
      const rawVal = diffSpec ? (lang === 'en' && diffSpec.valueEn !== undefined ? diffSpec.valueEn : diffSpec.value) : '';
      const value = formatDisplayValue(rawVal, diffSpec?.valueEn, lang);
      const isUnknown = diffSpec?.isUnknown || value.includes('?');

      comparisonDiffLayout = {
        x1,
        x2,
        y,
        dashedLineY1: shorter.barY,
        dashedLineY2: longer.barY + barHeight + 4,
        label,
        value,
        isUnknown
      };
      currentY = Math.max(currentY, y + 40);
    }
  }

  // Branching layout for Fraction Remainder Model (ป.5-ป.6)
  let branchingLayout: {
    fromX1: number;
    fromX2: number;
    fromY: number;
    toX1: number;
    toX2: number;
    toY: number;
    label: string;
  } | null = null;

  const visibleBarLayouts = barLayouts.slice(0, effectiveVisibleCount);

  if (modelType === 'fraction_remainder' && barLayouts.length >= 2 && spec.branching && effectiveVisibleCount >= 2) {
    const topBar = barLayouts[0];
    const bottomBar = barLayouts[1];
    const indices = spec.branching.fromSegmentIndices || [1];
    const targetSegments = topBar.segments.filter((_, idx) => indices.includes(idx));

    if (targetSegments.length > 0) {
      const fromX1 = Math.min(...targetSegments.map(s => s.x));
      const fromX2 = Math.max(...targetSegments.map(s => s.x + s.width));
      const fromY = topBar.barY + barHeight + 4;
      const toX1 = barStartX;
      const toX2 = barStartX + bottomBar.barWidth;
      const toY = bottomBar.barY - 8;
      const label = lang === 'th'
        ? (spec.branching.labelTh || 'ส่วนที่เหลือแตกเป็นหน่วยใหม่')
        : (spec.branching.labelEn || 'Remainder branched into new units');

      branchingLayout = {
        fromX1,
        fromX2,
        fromY,
        toX1,
        toX2,
        toY,
        label
      };
    }
  }

  const isTierLocked = effectiveVisibleCount < bars.length;
  const totalSvgHeight = isTierLocked && visibleBarLayouts.length > 0
    ? visibleBarLayouts[visibleBarLayouts.length - 1].barY + barHeight + 85
    : Math.max(currentY + 20, 160);

  return (
    <div className="w-full overflow-x-auto bg-white rounded-2xl border border-slate-200/80 shadow-xs p-3 sm:p-4">
      {/* Title / Header Bar */}
      <div className="flex items-center justify-between mb-2 px-1">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-indigo-600 animate-pulse"></span>
          <span className="text-xs sm:text-sm font-bold text-slate-800">
            {lang === 'th' ? (
              spec.titleTh || (
                modelType === 'part_whole' ? 'แบบจำลองส่วนย่อย-ส่วนรวม (Part-Whole Model)' :
                modelType === 'comparison' ? 'แบบจำลองการเปรียบเทียบ (Comparison Model)' :
                modelType === 'equal_units' ? 'แบบจำลองหน่วยเท่ากัน (Equal Units Model)' :
                'แบบจำลองเศษส่วนของส่วนที่เหลือ (Fraction Remainder Model)'
              )
            ) : (
              spec.titleEn || (
                modelType === 'part_whole' ? 'Part-Whole Model' :
                modelType === 'comparison' ? 'Comparison Model' :
                modelType === 'equal_units' ? 'Equal Units Model' :
                'Fraction Remainder Branching Model'
              )
            )}
          </span>
        </div>
        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
          Singapore Math Standard
        </span>
      </div>

      <svg
        viewBox={`0 0 ${svgWidth} ${totalSvgHeight}`}
        className="w-full h-auto select-none font-sans"
        style={{ minWidth: '480px' }}
      >
        <defs>
          {/* Arrow marker for branching */}
          <marker
            id="bar-arrow"
            viewBox="0 0 10 10"
            refX="6"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 8 5 L 0 9 z" fill="#6366f1" />
          </marker>

          {/* Striped pattern for used/shaded parts */}
          <pattern id="diagonal-stripe" width="8" height="8" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
            <line x1="0" y1="0" x2="0" y2="8" stroke="#cbd5e1" strokeWidth="2.5" />
          </pattern>

          {/* Target unknown glowing filter */}
          <filter id="target-glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* 1. Comparison dashed vertical alignment line */}
        {comparisonDiffLayout && (
          <g className="comparison-guidelines">
            <line
              x1={comparisonDiffLayout.x1}
              y1={comparisonDiffLayout.dashedLineY1}
              x2={comparisonDiffLayout.x1}
              y2={comparisonDiffLayout.dashedLineY2}
              stroke="#64748b"
              strokeWidth="2"
              strokeDasharray="4 3"
            />
            {/* Difference Bracket */}
            <path
              d={getHorizontalBracePath(comparisonDiffLayout.x1, comparisonDiffLayout.x2, comparisonDiffLayout.y, 'down')}
              fill="none"
              stroke="#ea580c"
              strokeWidth="2"
            />
            {/* Difference Label and Target '?' */}
            <g transform={`translate(${(comparisonDiffLayout.x1 + comparisonDiffLayout.x2) / 2}, ${comparisonDiffLayout.y + 22})`}>
              <rect
                x="-55"
                y="-13"
                width="110"
                height="22"
                rx="6"
                fill={comparisonDiffLayout.isUnknown ? '#fef3c7' : '#ffedd5'}
                stroke={comparisonDiffLayout.isUnknown ? '#d97706' : '#ea580c'}
                strokeWidth={comparisonDiffLayout.isUnknown ? '1.5' : '1'}
              />
              <text
                x="0"
                y="3"
                textAnchor="middle"
                className={`text-[11px] font-bold ${comparisonDiffLayout.isUnknown ? 'fill-amber-900 font-extrabold' : 'fill-orange-900'}`}
              >
                {comparisonDiffLayout.label}: {comparisonDiffLayout.value || '?'}
              </text>
            </g>
          </g>
        )}

        {/* 2. Branching connectors for Fraction Remainder Model */}
        {branchingLayout && (
          <g className="fraction-branching">
            {/* Bracket over remainder */}
            <path
              d={getHorizontalBracePath(branchingLayout.fromX1, branchingLayout.fromX2, branchingLayout.fromY, 'down')}
              fill="none"
              stroke="#6366f1"
              strokeWidth="2"
            />
            {/* Connector lines dropping down */}
            <path
              d={`M ${(branchingLayout.fromX1 + branchingLayout.fromX2) / 2} ${branchingLayout.fromY + 10} L ${(branchingLayout.toX1 + branchingLayout.toX2) / 2} ${branchingLayout.toY - 4}`}
              fill="none"
              stroke="#6366f1"
              strokeWidth="2"
              strokeDasharray="4 3"
              markerEnd="url(#bar-arrow)"
            />
            <text
              x={(branchingLayout.fromX1 + branchingLayout.fromX2) / 2}
              y={branchingLayout.fromY + 24}
              textAnchor="middle"
              className="text-[10px] font-bold fill-indigo-700"
            >
              {branchingLayout.label}
            </text>
          </g>
        )}

        {/* 3. Render Each Bar & Segments */}
        {visibleBarLayouts.map(layout => {
          const { bar, barY, barWidth, segments, hasTopBracket, hasBottomBracket } = layout;
          const barLabel = lang === 'th' ? bar.labelTh : bar.labelEn;

          return (
            <g key={bar.id} className="bar-row">
              {/* Left Column Label */}
              <text
                x={labelColWidth}
                y={barY + barHeight / 2 + 4}
                textAnchor="end"
                className="text-xs font-bold fill-slate-700"
              >
                {barLabel}
              </text>

              {/* Baseline marker at x = barStartX */}
              <line
                x1={barStartX}
                y1={barY - 4}
                x2={barStartX}
                y2={barY + barHeight + 4}
                stroke="#94a3b8"
                strokeWidth="2"
              />

              {/* Segments of this Bar */}
              {segments.map((seg, sIdx) => {
                const segLabel = lang === 'th' ? seg.labelTh : seg.labelEn;
                const segVal = formatDisplayValue(seg.value, (seg as any).valueEn, lang);
                const isTarget = !!seg.isUnknown || String(seg.value).includes('?');
                const isShort = seg.width < 50;

                return (
                  <g key={seg.id || `seg_${sIdx}`} className="segment-group">
                    {/* Box Rectangle */}
                    <rect
                      x={seg.x}
                      y={seg.y}
                      width={seg.width}
                      height={seg.height}
                      fill={seg.color || '#3b82f6'}
                      stroke={isTarget ? '#f59e0b' : '#334155'}
                      strokeWidth={isTarget ? '2.5' : '1.5'}
                      className="transition-all duration-300"
                    />

                    {/* Striped overlay if striped */}
                    {seg.striped && (
                      <rect
                        x={seg.x}
                        y={seg.y}
                        width={seg.width}
                        height={seg.height}
                        fill="url(#diagonal-stripe)"
                        stroke="none"
                      />
                    )}

                    {/* Target Unknown Highlight Badge */}
                    {isTarget && (
                      <rect
                        x={seg.x + 2}
                        y={seg.y + 2}
                        width={seg.width - 4}
                        height={seg.height - 4}
                        fill="#fef08a"
                        fillOpacity="0.4"
                        className="animate-pulse"
                      />
                    )}

                    {/* Inside Text Label */}
                    {!isShort && (
                      <text
                        x={seg.x + seg.width / 2}
                        y={seg.y + seg.height / 2 + 4}
                        textAnchor="middle"
                        className={`text-xs font-bold ${isTarget ? 'fill-amber-950 font-extrabold' : 'fill-white'}`}
                        style={{ textShadow: isTarget ? 'none' : '0 1px 2px rgba(0,0,0,0.6)' }}
                      >
                        {isTarget ? (
                          `${segLabel ? `${segLabel} ` : ''}(?)`
                        ) : (
                          `${segLabel} ${segVal ? `(${segVal})` : ''}`
                        )}
                      </text>
                    )}

                    {/* If segment is too narrow for text inside, show label above */}
                    {isShort && (
                      <text
                        x={seg.x + seg.width / 2}
                        y={seg.y - 4}
                        textAnchor="middle"
                        className={`text-[10px] font-bold ${isTarget ? 'fill-amber-700' : 'fill-slate-600'}`}
                      >
                        {isTarget ? '?' : segVal || segLabel}
                      </text>
                    )}
                  </g>
                );
              })}

              {/* Total Bracket on Top (if configured) */}
              {hasTopBracket && bar.totalBracket && (
                <g className="total-bracket-top">
                  <path
                    d={getHorizontalBracePath(barStartX, barStartX + barWidth, barY - 4, 'up')}
                    fill="none"
                    stroke="#475569"
                    strokeWidth="1.75"
                  />
                  <text
                    x={barStartX + barWidth / 2}
                    y={barY - 18}
                    textAnchor="middle"
                    className="text-xs font-bold fill-slate-800"
                  >
                    {lang === 'th' ? bar.totalBracket.labelTh : bar.totalBracket.labelEn}
                    {bar.totalBracket.value ? ` (${formatDisplayValue(bar.totalBracket.value, (bar.totalBracket as any).valueEn, lang)})` : ''}
                    {bar.totalBracket.isUnknown ? ' = ?' : ''}
                  </text>
                </g>
              )}

              {/* Total Bracket on Bottom (if configured) */}
              {hasBottomBracket && bar.totalBracket && (
                <g className="total-bracket-bottom">
                  <path
                    d={getHorizontalBracePath(barStartX, barStartX + barWidth, barY + barHeight + 4, 'down')}
                    fill="none"
                    stroke="#475569"
                    strokeWidth="1.75"
                  />
                  <g transform={`translate(${barStartX + barWidth / 2}, ${barY + barHeight + 24})`}>
                    {bar.totalBracket.isUnknown ? (
                      <g>
                        <rect
                          x="-45"
                          y="-12"
                          width="90"
                          height="20"
                          rx="6"
                          fill="#fef3c7"
                          stroke="#d97706"
                          strokeWidth="1.5"
                        />
                        <text
                          x="0"
                          y="2"
                          textAnchor="middle"
                          className="text-[11px] font-extrabold fill-amber-900"
                        >
                          {lang === 'th' ? bar.totalBracket.labelTh : bar.totalBracket.labelEn}: (?)
                        </text>
                      </g>
                    ) : (
                      <text
                        x="0"
                        y="0"
                        textAnchor="middle"
                        className="text-xs font-bold fill-slate-800"
                      >
                        {lang === 'th' ? bar.totalBracket.labelTh : bar.totalBracket.labelEn}
                        {bar.totalBracket.value ? ` = ${formatDisplayValue(bar.totalBracket.value, (bar.totalBracket as any).valueEn, lang)}` : ''}
                      </text>
                    )}
                  </g>
                </g>
              )}
            </g>
          );
        })}

        {/* Locked Tier Placeholder if only Tier 1 is shown */}
        {isTierLocked && visibleBarLayouts.length > 0 && (
          <g className="locked-tier-placeholder" transform={`translate(${barStartX}, ${visibleBarLayouts[visibleBarLayouts.length - 1].barY + barHeight + 32})`}>
            <rect
              x="0"
              y="0"
              width={availableBarWidth}
              height={barHeight - 6}
              rx="12"
              fill="#f8fafc"
              stroke="#cbd5e1"
              strokeWidth="1.5"
              strokeDasharray="6 4"
            />
            <text
              x={availableBarWidth / 2}
              y={(barHeight - 6) / 2 + 4}
              textAnchor="middle"
              className="text-xs font-bold fill-slate-400"
            >
              🔒 {lang === 'th' ? 'แท่งโมเดลชั้นที่ 2 (จะเปิดเมื่อคำนวณขั้นที่ 1 สำเร็จ)' : 'Tier 2 Bar Model (Unlocks after solving Tier 1)'}
            </text>
          </g>
        )}

        {/* 4. Overall Bracket combining multiple bars (e.g. Ratio Total) */}
        {spec.overallBracket && (
          <g className="overall-bracket">
            <path
              d={getVerticalBracePath(
                svgWidth - 20,
                barLayouts[0].barY,
                barLayouts[barLayouts.length - 1].barY + barHeight,
                'right'
              )}
              fill="none"
              stroke="#334155"
              strokeWidth="2"
            />
            <text
              x={svgWidth - 6}
              y={(barLayouts[0].barY + barLayouts[barLayouts.length - 1].barY + barHeight) / 2 + 4}
              textAnchor="start"
              className="text-xs font-bold fill-slate-800"
            >
              {lang === 'th' ? spec.overallBracket.labelTh : spec.overallBracket.labelEn}
              {spec.overallBracket.value ? ` = ${formatDisplayValue(spec.overallBracket.value, (spec.overallBracket as any).valueEn, lang)}` : ''}
            </text>
          </g>
        )}
      </svg>
    </div>
  );
};
