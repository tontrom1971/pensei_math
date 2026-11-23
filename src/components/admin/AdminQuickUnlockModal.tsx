import React, { useState } from 'react';
import { useAdminStore } from '../../core/admin/useAdminStore';
import { soundEffects } from '../../core/audio/SoundEffects';
import { useI18n } from '../../core/i18n/useI18n';
import { Cpu, KeyRound, X, CheckCircle2, ShieldAlert } from 'lucide-react';
import confetti from 'canvas-confetti';

interface AdminQuickUnlockModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export const AdminQuickUnlockModal: React.FC<AdminQuickUnlockModalProps> = ({
  isOpen,
  onClose,
  onSuccess
}) => {
  const { lang } = useI18n();
  const { verifyAndUnlock, setAdminMode, isAdminMode } = useAdminStore();
  const [code, setCode] = useState('ADMIN2026');
  const [error, setError] = useState(false);

  if (!isOpen) return null;

  const handleUnlock = (codeToTry?: string) => {
    soundEffects.playClick();
    const finalCode = (codeToTry || code).trim();
    const success = verifyAndUnlock(finalCode);

    if (success) {
      soundEffects.playFanfare();
      confetti({ particleCount: 80, spread: 70 });
      setError(false);
      onClose();
      if (onSuccess) onSuccess();
    } else {
      soundEffects.playError();
      setError(true);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-sm bg-slate-900 border border-slate-700 rounded-3xl p-5 shadow-2xl text-slate-100 flex flex-col gap-4">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/40 flex items-center justify-center font-bold">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">
                {lang === 'th' ? 'เข้าสู่โหมดแอดมิน (Admin Mode)' : 'Admin Mode Access'}
              </h3>
              <p className="text-[11px] text-slate-400">
                {lang === 'th' ? 'ตรวจสอบที่มาและกฎตัวเลขของโจทย์' : 'Inspect problem origins & constraints'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Input Form */}
        <div className="flex flex-col gap-2">
          <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
            <KeyRound className="w-3.5 h-3.5 text-amber-400" />
            <span>{lang === 'th' ? 'ใส่รหัสแอดมิน:' : 'Enter Admin Code:'}</span>
          </label>
          <input
            type="text"
            value={code}
            onChange={(e) => {
              setCode(e.target.value);
              setError(false);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleUnlock();
            }}
            placeholder="เช่น ADMIN2026"
            className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-amber-300 font-mono text-center tracking-wider font-bold focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/30"
          />

          {error && (
            <p className="text-[11px] text-rose-400 text-center font-semibold animate-shake">
              {lang === 'th' ? 'รหัสไม่ถูกต้อง (ลองใช้ ADMIN2026)' : 'Invalid code (try ADMIN2026)'}
            </p>
          )}
        </div>

        {/* Quick 1-Click Button */}
        <button
          onClick={() => handleUnlock('ADMIN2026')}
          className="text-[11px] text-amber-400/90 hover:text-amber-300 bg-amber-950/40 hover:bg-amber-950/70 border border-amber-800/60 py-1.5 px-3 rounded-xl transition-all text-center flex items-center justify-center gap-1.5"
        >
          <span>⚡</span>
          <span>{lang === 'th' ? 'คลิกเดียวปลดล็อกด้วย ADMIN2026' : '1-Click Unlock with ADMIN2026'}</span>
        </button>

        {/* Actions */}
        <div className="flex items-center gap-2 pt-1">
          <button
            onClick={onClose}
            className="flex-1 py-2 rounded-xl text-xs font-bold text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            {lang === 'th' ? 'ยกเลิก' : 'Cancel'}
          </button>
          <button
            onClick={() => handleUnlock()}
            className="flex-1 py-2 rounded-xl text-xs font-black bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 shadow-md shadow-amber-950 transition-all active:scale-95"
          >
            {lang === 'th' ? 'ปลดล็อกทันที ➔' : 'Unlock Now ➔'}
          </button>
        </div>
      </div>
    </div>
  );
};
