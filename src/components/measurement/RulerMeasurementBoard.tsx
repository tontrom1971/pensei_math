import React from 'react';
import { IMeasurementItem } from '../../data/worksheets/practicalUnitsWorksheets';

interface RulerMeasurementBoardProps {
  item: IMeasurementItem;
  userValue?: string;
  isCorrect?: boolean | null;
  isShaking?: boolean;
}

export const RulerMeasurementBoard: React.FC<RulerMeasurementBoardProps> = ({
  item,
  userValue = '',
  isCorrect = null,
  isShaking = false
}) => {
  // Ruler coordinate geometry:
  // Ruler spans 0 to 18 cm
  const maxCm = 18;
  const svgWidth = 720;
  const svgHeight = 200;
  const rulerLeft = 60;
  const rulerRight = 660;
  const rulerWidth = rulerRight - rulerLeft;
  const cmStep = rulerWidth / maxCm; // pixels per cm

  const startX = rulerLeft + item.startCm * cmStep;
  const endX = rulerLeft + item.endCm * cmStep;
  const objectWidth = Math.max(endX - startX, 20);

  // Render object vector icon based on item.type
  const renderObjectVector = () => {
    const objY = 40;
    const objHeight = 36;

    switch (item.type) {
      case 'pencil':
        return (
          <g transform={`translate(${startX}, ${objY})`}>
            {/* Pencil Body */}
            <rect x="0" y="8" width={objectWidth - 25} height="20" rx="3" fill="#f59e0b" stroke="#d97706" strokeWidth="1.5" />
            <line x1="0" y1="18" x2={objectWidth - 25} y2="18" stroke="#fbbf24" strokeWidth="2" strokeDasharray="4 2" />
            {/* Eraser End (left) */}
            <rect x="0" y="8" width="12" height="20" rx="2" fill="#f43f5e" />
            <rect x="12" y="8" width="6" height="20" fill="#94a3b8" />
            {/* Pencil Tip (right) */}
            <polygon
              points={`${objectWidth - 25},8 ${objectWidth},18 ${objectWidth - 25},28`}
              fill="#fed7aa"
              stroke="#d97706"
              strokeWidth="1.5"
            />
            {/* Graphite point */}
            <polygon
              points={`${objectWidth - 10},14 ${objectWidth},18 ${objectWidth - 10},22`}
              fill="#334155"
            />
          </g>
        );

      case 'paperclip':
        return (
          <g transform={`translate(${startX}, ${objY + 6})`}>
            <rect
              x="2"
              y="2"
              width={objectWidth - 4}
              height="24"
              rx="12"
              fill="none"
              stroke="#0284c7"
              strokeWidth="4"
            />
            <path
              d={`M ${objectWidth - 12} 8 L 14 8 A 6 6 0 0 0 14 20 L ${objectWidth - 18} 20`}
              fill="none"
              stroke="#0284c7"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
          </g>
        );

      case 'eraser':
        return (
          <g transform={`translate(${startX}, ${objY + 4})`}>
            <polygon
              points={`0,26 12,2 ${objectWidth},2 ${objectWidth - 12},26`}
              fill="#ec4899"
              stroke="#be185d"
              strokeWidth="2"
            />
            <polygon
              points={`0,26 12,2 ${objectWidth * 0.4},2 ${objectWidth * 0.4 - 12},26`}
              fill="#3b82f6"
              stroke="#1d4ed8"
              strokeWidth="1.5"
            />
            <text x={objectWidth * 0.55} y="18" fontSize="10" fontWeight="bold" fill="#ffffff" textAnchor="middle">
              ERASER
            </text>
          </g>
        );

      case 'key':
        return (
          <g transform={`translate(${startX}, ${objY + 8})`}>
            {/* Key head */}
            <circle cx="12" cy="12" r="10" fill="#eab308" stroke="#ca8a04" strokeWidth="2" />
            <circle cx="12" cy="12" r="4" fill="#ffffff" stroke="#ca8a04" strokeWidth="1.5" />
            {/* Key shaft */}
            <rect x="22" y="9" width={objectWidth - 24} height="6" fill="#eab308" stroke="#ca8a04" strokeWidth="1.5" />
            {/* Key teeth */}
            <rect x={objectWidth - 14} y="15" width="4" height="6" fill="#eab308" />
            <rect x={objectWidth - 6} y="15" width="4" height="8" fill="#eab308" />
          </g>
        );

      default:
        // Generic clean stylized item bar
        return (
          <g transform={`translate(${startX}, ${objY + 6})`}>
            <rect
              x="0"
              y="0"
              width={objectWidth}
              height={objHeight - 12}
              rx="6"
              fill="#6366f1"
              stroke="#4338ca"
              strokeWidth="2"
            />
            <text
              x={objectWidth / 2}
              y={objHeight / 2}
              fontSize="12"
              fontWeight="bold"
              fill="#ffffff"
              textAnchor="middle"
              dominantBaseline="middle"
            >
              {item.nameTh}
            </text>
          </g>
        );
    }
  };

  return (
    <div className="w-full flex flex-col items-center">
      {/* Responsive SVG Graphic Display */}
      <div className="relative w-full overflow-x-auto bg-slate-50/80 rounded-2xl p-2 sm:p-4 border border-slate-200 flex justify-center shadow-xs">
        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          className="w-full max-w-2xl h-auto select-none"
          style={{ minWidth: '420px' }}
        >
          <defs>
            <linearGradient id="rulerGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fef3c7" />
              <stop offset="50%" stopColor="#fde68a" />
              <stop offset="100%" stopColor="#fef3c7" />
            </linearGradient>
            <filter id="rulerShadow" x="-2%" y="-10%" width="104%" height="130%">
              <feDropShadow dx="0" dy="3" stdDeviation="3" floodOpacity="0.15" />
            </filter>
          </defs>

          {/* Guidelines from Object to Ruler */}
          <line
            x1={startX}
            y1="35"
            x2={startX}
            y2="100"
            stroke="#ef4444"
            strokeWidth="1.5"
            strokeDasharray="3 3"
          />
          <line
            x1={endX}
            y1="35"
            x2={endX}
            y2="100"
            stroke="#ef4444"
            strokeWidth="1.5"
            strokeDasharray="3 3"
          />

          {/* Render Object Vector */}
          {renderObjectVector()}

          {/* Ruler Body */}
          <rect
            x={rulerLeft - 15}
            y="95"
            width={rulerWidth + 30}
            height="70"
            rx="6"
            fill="url(#rulerGradient)"
            stroke="#d97706"
            strokeWidth="2"
            filter="url(#rulerShadow)"
          />

          {/* Ruler mm & cm ticks */}
          {Array.from({ length: maxCm * 10 + 1 }).map((_, mmIndex) => {
            const currentX = rulerLeft + (mmIndex * cmStep) / 10;
            const isCm = mmIndex % 10 === 0;
            const isHalfCm = mmIndex % 5 === 0 && !isCm;

            let tickHeight = 8;
            if (isCm) tickHeight = 22;
            else if (isHalfCm) tickHeight = 14;

            return (
              <g key={`tick-${mmIndex}`}>
                <line
                  x1={currentX}
                  y1="95"
                  x2={currentX}
                  y2={95 + tickHeight}
                  stroke="#78350f"
                  strokeWidth={isCm ? 1.8 : 0.9}
                />
                {isCm && (
                  <text
                    x={currentX}
                    y="135"
                    fontSize="13"
                    fontWeight="600"
                    fill="#78350f"
                    textAnchor="middle"
                  >
                    {mmIndex / 10}
                  </text>
                )}
              </g>
            );
          })}

          {/* Ruler Label */}
          <text
            x={rulerRight + 4}
            y="135"
            fontSize="12"
            fontWeight="bold"
            fill="#92400e"
          >
            cm
          </text>
        </svg>
      </div>

      {/* Structured Answer Slot for Measurement */}
      <div className="flex items-center justify-center gap-2.5 mt-5 mb-2">
        <div
          className={`w-32 h-16 rounded-2xl border-3 flex items-center justify-center text-3xl font-black font-mono transition-all shadow-inner ${
            isShaking
              ? 'animate-shake border-rose-500 bg-rose-50 text-rose-700'
              : isCorrect === true
              ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
              : 'border-amber-500 bg-amber-50/50 text-amber-950 ring-4 ring-amber-100'
          }`}
        >
          {userValue ? (
            <span>{userValue}</span>
          ) : (
            <span className="text-slate-300 font-normal text-2xl">?</span>
          )}
        </div>
        <span className="px-3.5 py-3 rounded-2xl bg-slate-100 text-slate-700 font-extrabold text-base border border-slate-200 shadow-2xs self-center">
          {item.unit}
        </span>
      </div>
    </div>
  );
};
