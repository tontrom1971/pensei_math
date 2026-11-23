import React, { useState } from 'react';
import { useI18n } from '../../core/i18n/useI18n';
import { soundEffects } from '../../core/audio/SoundEffects';
import { resetLearningHistory } from '../../core/admin/resetLearningHistory';
import { Trash2, AlertTriangle, CheckCircle2, X, RefreshCw, ShieldCheck } from 'lucide-react';
import confetti from 'canvas-confetti';

interface ResetHistoryConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export const ResetHistoryConfirmModal: React.FC<ResetHistoryConfirmModalProps> = ({
  isOpen,
  onClose,
  onSuccess
}) => {
  const { lang } = useI18n();
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  if (!isOpen) return null;

  const handleConfirmReset = async () => {
    soundEffects.playClick();
    setIsLoading(true);

    const res = await resetLearningHistory();
    setIsLoading(false);

    if (res.success) {
      soundEffects.playFanfare();
      setIsSuccess(true);
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });

      setTimeout(() => {
        setIsSuccess(false);
        onClose();
        if (onSuccess) {
          onSuccess();
        } else {
          window.location.reload();
        }
      }, 1200);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 max-w-md w-full overflow-hidden transition-all duration-300">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 bg-gradient-to-r from-rose-50 to-orange-50 border-b border-rose-100">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center shadow-inner">
              <Trash2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-rose-950">
                {lang === 'th' ? 'เคลียร์ประวัติการเรียน (Reset History)' : 'Reset Learning History'}
              </h3>
              <p className="text-xs text-rose-800/80">
                {lang === 'th' ? 'เริ่มต้นใหม่เหมือนพึ่งสมัครเข้าใช้งาน' : 'Start fresh as a newly enrolled student'}
              </p>
            </div>
          </div>

          {!isLoading && !isSuccess && (
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-white/80 rounded-xl transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Content Body */}
        <div className="p-5 flex flex-col gap-4 text-sm text-slate-600">
          {isSuccess ? (
            <div className="py-6 flex flex-col items-center justify-center text-center gap-2 animate-scaleUp">
              <CheckCircle2 className="w-14 h-14 text-emerald-500 animate-bounce" />
              <h4 className="text-lg font-bold text-slate-900">
                {lang === 'th' ? 'เคลียร์ประวัติเรียบร้อยแล้ว!' : 'History Cleared Successfully!'}
              </h4>
              <p className="text-xs text-slate-500">
                {lang === 'th' ? 'กำลังรีเฟรชระบบเพื่อเริ่มต้นใหม่...' : 'Refreshing application state...'}
              </p>
            </div>
          ) : (
            <>
              <div className="flex items-start gap-2.5 p-3.5 bg-rose-50/70 border border-rose-200/80 rounded-2xl text-xs text-rose-900 font-medium">
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <span>
                  {lang === 'th'
                    ? 'คุณกำลังจะล้างข้อมูลการเล่นและประวัติการเรียนทั้งหมดของคุณ เพื่อทดสอบระบบใหม่ตั้งแต่ต้น'
                    : 'This will reset your gameplay history so you can experience the app from scratch.'}
                </span>
              </div>

              {/* What will be deleted */}
              <div className="bg-slate-50 rounded-2xl p-3 border border-slate-200 text-xs flex flex-col gap-1.5">
                <span className="font-bold text-slate-700">
                  {lang === 'th' ? '🗑️ ข้อมูลที่จะถูกล้างให้เป็นศูนย์:' : '🗑️ Items that will be reset to zero:'}
                </span>
                <ul className="list-disc list-inside space-y-1 text-slate-600 pl-1">
                  <li>{lang === 'th' ? 'ดวงดาว (Stars), Streak และความก้าวหน้าทั้งหมด' : 'Stars, streaks, and mastery progress'}</li>
                  <li>{lang === 'th' ? 'ประวัติการทำโจทย์และใบงานย้อนหลัง' : 'Past problem & worksheet attempts'}</li>
                  <li>{lang === 'th' ? 'บันทึก Cognitive Telemetry, Misconceptions และแม่สูตรคูณ' : 'Cognitive telemetry, misconceptions, and fluency matrices'}</li>
                  <li>{lang === 'th' ? 'ผลการทดสอบ Pretest (สามารถเริ่มวัดระดับใหม่ได้ทันที)' : 'Pretest placement status (ready to re-test)'}</li>
                </ul>
              </div>

              {/* What is preserved */}
              <div className="bg-emerald-50/60 rounded-2xl p-3 border border-emerald-200/70 text-xs flex items-center gap-2 text-emerald-800">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>
                  {lang === 'th'
                    ? 'คลังโจทย์หลัก, กฎ Archetype และ Didactic Catalog ที่อนุมัติแล้วจะยังคงปลอดภัย ไม่สูญหาย'
                    : 'Core problem banks, archetypes, and approved Didactic Catalog are safely preserved.'}
                </span>
              </div>
            </>
          )}
        </div>

        {/* Footer Actions */}
        {!isSuccess && (
          <div className="flex items-center justify-end gap-2.5 px-5 py-3.5 bg-slate-50 border-t border-slate-100">
            <button
              onClick={onClose}
              disabled={isLoading}
              className="px-4 py-2 text-xs font-bold text-slate-600 hover:text-slate-800 hover:bg-slate-200/60 rounded-xl transition-colors"
            >
              {lang === 'th' ? 'ยกเลิก' : 'Cancel'}
            </button>

            <button
              onClick={handleConfirmReset}
              disabled={isLoading}
              className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 active:scale-95 rounded-xl shadow-md shadow-rose-200 transition-all disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>{lang === 'th' ? 'กำลังเคลียร์ข้อมูล...' : 'Clearing data...'}</span>
                </>
              ) : (
                <>
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{lang === 'th' ? 'ยืนยันล้างข้อมูลทั้งหมด' : 'Confirm Reset All'}</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
