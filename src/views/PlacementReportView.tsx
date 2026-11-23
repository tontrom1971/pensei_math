import React, { useState } from 'react';
import { PretestPlacementResult } from '../core/pretest/ComprehensivePretestEngine';
import { useI18n } from '../core/i18n/useI18n';
import { LanguageToggle } from '../components/common/LanguageToggle';

interface PlacementReportViewProps {
  result: PretestPlacementResult;
  onStartWorksheet?: (moduleId: string, level: number, uiMode: 'serious' | 'monster') => void;
  onStartPractice?: (moduleId: string, level: number, uiMode: 'serious' | 'monster') => void;
  onViewWorksheetsList?: (moduleId: string) => void;
  onStartLearning?: (moduleId: string, level: number, uiMode: 'serious' | 'monster') => void;
  onHome: () => void;
}

export const PlacementReportView: React.FC<PlacementReportViewProps> = ({
  result,
  onStartWorksheet,
  onStartPractice,
  onViewWorksheetsList,
  onStartLearning,
  onHome
}) => {
  const { lang } = useI18n();
  const [selectedUIMode, setSelectedUIMode] = useState<'serious' | 'monster'>('serious');

  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-b from-sky-50 via-white to-indigo-50/50 p-4">
      {/* Header */}
      <header className="flex items-center justify-between max-w-lg w-full mx-auto mb-4">
        <button
          onClick={onHome}
          className="px-3.5 py-1.5 text-sm font-semibold text-slate-600 bg-white rounded-xl shadow-sm border border-slate-200 hover:bg-slate-50 transition-colors"
        >
          ✕ {lang === 'th' ? 'หน้าหลัก' : 'Home'}
        </button>
        <LanguageToggle />
      </header>

      {/* Main Placement Card */}
      <div className="max-w-lg w-full mx-auto bg-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-sky-100 flex flex-col items-center">
        {/* Celebration Badge */}
        <div className="w-20 h-20 bg-gradient-to-tr from-amber-400 to-yellow-300 rounded-3xl flex items-center justify-center text-4xl shadow-lg shadow-amber-200/50 mb-4 animate-bounce">
          🏆
        </div>

        <h1 className="text-2xl sm:text-3xl font-black text-slate-800 text-center tracking-tight">
          {lang === 'th' ? 'ผลการประเมินจุดเริ่มต้นของคุณ' : 'Your Learning Placement Report'}
        </h1>
        <p className="text-sm text-slate-500 text-center mt-1 mb-6">
          {lang === 'th' ? 'ระบบได้วิเคราะห์จุดแข็งและจุดที่ต้องเสริมสร้างให้คุณแล้ว' : 'We analyzed your strengths and optimal starting frontier'}
        </p>

        {/* Assessed Level Box */}
        <div className="w-full bg-gradient-to-r from-sky-500 to-indigo-600 rounded-2xl p-5 text-white text-center shadow-md mb-6">
          <p className="text-xs uppercase tracking-wider font-semibold text-sky-100 mb-1">
            {lang === 'th' ? 'ระดับความพร้อมปัจจุบัน' : 'Current Assessed Benchmark'}
          </p>
          <p className="text-2xl font-black">{result.assessedGradeLevel}</p>
          <div className="flex justify-center gap-6 mt-3 text-xs text-sky-100 border-t border-white/20 pt-3">
            <div>
              <span className="block font-bold text-white text-base">{result.masteryPercentage}%</span>
              <span>{lang === 'th' ? 'ความแม่นยำ' : 'Accuracy'}</span>
            </div>
            <div>
              <span className="block font-bold text-white text-base">{(result.averageHesitationMs / 1000).toFixed(1)}s</span>
              <span>{lang === 'th' ? 'ความเร็วเฉลี่ย' : 'Avg Latency'}</span>
            </div>
          </div>
        </div>

        {/* Recommended Starting Point */}
        <div className="w-full bg-emerald-50 border border-emerald-200 rounded-2xl p-4 mb-6">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-lg">🎯</span>
            <span className="text-xs font-bold text-emerald-800 uppercase tracking-wider">
              {lang === 'th' ? 'จุดเริ่มต้นที่เหมาะสมที่สุด' : 'Recommended Starting Point'}
            </span>
          </div>
          <p className="text-base font-extrabold text-emerald-950">
            {lang === 'th'
              ? `โมดูล ${result.recommendedModuleId} (ระดับ ${result.recommendedLevel})`
              : `Module: ${result.recommendedModuleId} (Level ${result.recommendedLevel})`}
          </p>
          <p className="text-xs text-emerald-700 mt-1">
            {lang === 'th'
              ? 'เริ่มจากจุดนี้เพื่อสร้างความมั่นใจสูงสุด และปิดช่องว่างความเข้าใจอย่างถาวร'
              : 'Starting here builds rock-solid foundation and eliminates hesitation'}
          </p>
        </div>

        {/* Identified Gaps to Address */}
        {result.identifiedGaps.length > 0 && (
          <div className="w-full mb-6">
            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
              {lang === 'th' ? 'หัวข้อที่ต้องฝึกฝนเพิ่มเติม' : 'Focus Topics Identified'}
            </h4>
            <div className="space-y-1.5">
              {result.identifiedGaps.map((gap, idx) => (
                <div key={idx} className="flex items-center gap-2 text-xs text-slate-700 bg-slate-50 py-1.5 px-3 rounded-xl border border-slate-100">
                  <span className="text-amber-500 font-bold">⚠️</span>
                  <span>{gap}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Dual UI Mode Selector (Child's Choice!) */}
        <div className="w-full mb-6">
          <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 text-center">
            {lang === 'th' ? 'เลือกรูปแบบการเรียนรู้ที่ชอบ (เปลี่ยนได้ตลอดเวลา)' : 'Choose Your Learning Style (Change anytime)'}
          </h4>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => setSelectedUIMode('serious')}
              className={`p-3.5 rounded-2xl border-2 text-left transition-all ${
                selectedUIMode === 'serious'
                  ? 'border-sky-500 bg-sky-50/70 shadow-sm ring-2 ring-sky-200'
                  : 'border-slate-200 hover:border-slate-300 bg-white'
              }`}
            >
              <div className="text-2xl mb-1">📚</div>
              <div className="font-bold text-sm text-slate-800">
                {lang === 'th' ? 'โฟกัสจริงจัง' : 'Serious Study'}
              </div>
              <div className="text-[11px] text-slate-500">
                {lang === 'th' ? 'เหมือนใบงานมาตรฐาน มีสมาธิเต็มที่' : 'Clean worksheet style'}
              </div>
            </button>

            <button
              onClick={() => setSelectedUIMode('monster')}
              className={`p-3.5 rounded-2xl border-2 text-left transition-all ${
                selectedUIMode === 'monster'
                  ? 'border-indigo-500 bg-indigo-50/70 shadow-sm ring-2 ring-indigo-200'
                  : 'border-slate-200 hover:border-slate-300 bg-white'
              }`}
            >
              <div className="text-2xl mb-1">👾</div>
              <div className="font-bold text-sm text-slate-800">
                {lang === 'th' ? 'เกมผจญภัยมอนสเตอร์' : 'Monster Quest'}
              </div>
              <div className="text-[11px] text-slate-500">
                {lang === 'th' ? 'พิชิตบอส สะสมดาว เลเวลอัป' : 'Gamified boss battles'}
              </div>
            </button>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="w-full flex flex-col gap-3">
          {/* Primary Action: Start Worksheet Session */}
          <button
            onClick={() => {
              if (onStartWorksheet) {
                onStartWorksheet(result.recommendedModuleId, result.recommendedLevel, selectedUIMode);
              } else if (onStartLearning) {
                onStartLearning(result.recommendedModuleId, result.recommendedLevel, selectedUIMode);
              }
            }}
            className="w-full py-4 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-black text-lg rounded-2xl shadow-lg shadow-emerald-200 active:scale-95 transition-all text-center flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>📝</span>
            <span>{lang === 'th' ? 'เริ่มทำใบงานชุดแรกทันที ➔' : 'Start First Worksheet Now ➔'}</span>
          </button>

          {/* Secondary Actions Grid */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              onClick={() => {
                if (onStartPractice) {
                  onStartPractice(result.recommendedModuleId, result.recommendedLevel, selectedUIMode);
                } else if (onStartLearning) {
                  onStartLearning(result.recommendedModuleId, result.recommendedLevel, selectedUIMode);
                }
              }}
              className="py-3 px-3 bg-sky-50 hover:bg-sky-100 text-sky-800 font-bold text-xs sm:text-sm rounded-xl border border-sky-200 active:scale-95 transition-all text-center flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>🎯</span>
              <span>{lang === 'th' ? 'ฝึกฝนทีละข้อ' : 'Step Practice'}</span>
            </button>

            <button
              onClick={() => {
                if (onViewWorksheetsList) {
                  onViewWorksheetsList(result.recommendedModuleId);
                } else {
                  onHome();
                }
              }}
              className="py-3 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs sm:text-sm rounded-xl border border-slate-200 active:scale-95 transition-all text-center flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>📋</span>
              <span>{lang === 'th' ? 'ดูรายการใบงาน' : 'Worksheets List'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
