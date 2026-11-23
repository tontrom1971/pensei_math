import React from 'react';
import { DiagnosisResult } from '../../core/diagnostics/PerfectDiagnosticEngine';

interface SmartDiagnosticHelpModalProps {
  isOpen: boolean;
  diagnosis: DiagnosisResult | null;
  onClose: () => void;
  lang?: 'th' | 'en';
}

export const SmartDiagnosticHelpModal: React.FC<SmartDiagnosticHelpModalProps> = ({
  isOpen,
  diagnosis,
  onClose,
  lang = 'th'
}) => {
  if (!isOpen || !diagnosis) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-amber-200 overflow-hidden transform transition-all animate-scale-up">
        {/* Header with Warm Friendly Amber Glow */}
        <div className="bg-gradient-to-r from-amber-400 via-orange-400 to-amber-500 p-5 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-2xl shadow-inner">
              💡
            </div>
            <div>
              <h3 className="text-lg font-bold">
                {lang === 'th' ? 'เพื่อนคู่คิดช่วยแนะนำ' : 'Thinking Partner Hint'}
              </h3>
              <p className="text-xs text-amber-100 font-medium">
                {lang === 'th' ? diagnosis.titleTh : diagnosis.titleEn}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-black/10 hover:bg-black/20 flex items-center justify-center text-white text-base transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-4">
          {/* Conceptual Hint Card (Never Spoils Direct Answer) */}
          <div className="p-4 bg-amber-50/80 border border-amber-200/80 rounded-2xl">
            <p className="text-xs font-bold uppercase tracking-wider text-amber-700 mb-1">
              {lang === 'th' ? '🔍 ข้อสังเกตและแนวคิด' : '🔍 Conceptual Insight'}
            </p>
            <p className="text-base font-semibold text-slate-800 leading-relaxed">
              {lang === 'th' ? diagnosis.didacticHintTh : diagnosis.didacticHintEn}
            </p>
          </div>

          {/* Growth Mindset Encouragement */}
          <div className="flex items-start gap-3 p-3 bg-sky-50 rounded-2xl border border-sky-100 text-sky-800 text-xs">
            <span className="text-lg">🌱</span>
            <p>
              {lang === 'th'
                ? 'การคิดผิดเป็นส่วนหนึ่งของการเรียนรู้ ค่อยๆ นึกทีละขั้น แล้วลองใหม่อีกครั้งนะ!'
                : 'Mistakes are proof that you are learning! Take it step-by-step and try again.'}
            </p>
          </div>
        </div>

        {/* Action Button */}
        <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end">
          <button
            onClick={onClose}
            className="w-full py-3.5 px-6 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-bold rounded-2xl shadow-md active:scale-95 transition-all text-center text-base"
          >
            {lang === 'th' ? 'เข้าใจแล้ว ขอลองคิดอีกครั้ง! 💪' : 'Got it! Let me try again! 💪'}
          </button>
        </div>
      </div>
    </div>
  );
};
