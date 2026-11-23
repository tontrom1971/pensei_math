import React, { useState } from 'react';
import { useI18n } from '../../core/i18n/useI18n';
import { useAdminStore } from '../../core/admin/useAdminStore';
import confetti from 'canvas-confetti';

interface PromoCodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRedeemSuccess: (daysAdded: number, code: string) => void;
}

export const PromoCodeModal: React.FC<PromoCodeModalProps> = ({
  isOpen,
  onClose,
  onRedeemSuccess
}) => {
  const { lang } = useI18n();
  const [code, setCode] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  if (!isOpen) return null;

  const validPromoCodes: Record<string, number> = {
    PENSEI30: 30,
    MJSCHOOL: 60,
    EARLYBIRD: 90,
    FREEVIP: 14
  };

  const handleRedeem = () => {
    setErrorMsg('');
    setSuccessMsg('');
    const cleanCode = code.trim().toUpperCase();

    if (!cleanCode) {
      setErrorMsg(lang === 'th' ? 'กรุณากรอกรหัสโปรโมชั่น' : 'Please enter a promo code');
      return;
    }

    // Check Secret Admin Code
    if (cleanCode === 'ADMIN' || cleanCode === 'ADMIN2026' || cleanCode === 'PENSEI_DEV' || cleanCode === 'PENSEI_ADMIN') {
      useAdminStore.getState().setAdminMode(true);
      setSuccessMsg(
        lang === 'th'
          ? '🎉 สำเร็จ! ปลดล็อคโหมดผู้ดูแลระบบ (Admin Mode) เรียบร้อยแล้ว'
          : '🎉 Success! Admin Mode Unlocked'
      );
      confetti({ particleCount: 100, spread: 80 });
      setTimeout(() => {
        onClose();
      }, 1200);
      return;
    }

    const days = validPromoCodes[cleanCode];
    if (days) {
      setSuccessMsg(
        lang === 'th'
          ? `🎉 สำเร็จ! ได้รับสิทธิ์ VIP เพิ่ม ${days} วัน`
          : `🎉 Success! Added ${days} days of VIP access`
      );
      confetti({ particleCount: 80, spread: 60 });
      setTimeout(() => {
        onRedeemSuccess(days, cleanCode);
        onClose();
      }, 1200);
    } else {
      setErrorMsg(
        lang === 'th'
          ? 'รหัสโปรโมชั่นไม่ถูกต้องหรือหมดอายุแล้ว'
          : 'Invalid or expired promotional code'
      );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-sm bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden animate-scale-up">
        {/* Header */}
        <div className="p-6 bg-gradient-to-r from-amber-500 to-orange-500 text-white text-center">
          <div className="w-14 h-14 bg-white/20 backdrop-blur-md rounded-2xl mx-auto flex items-center justify-center text-3xl mb-3 shadow-inner">
            🎁
          </div>
          <h3 className="text-xl font-bold">
            {lang === 'th' ? 'ใส่รหัสโปรโมชั่น' : 'Redeem Promo Code'}
          </h3>
          <p className="text-xs text-amber-100 mt-1">
            {lang === 'th' ? 'รับสิทธิ์ใช้งาน VIP ฟรี หรือขยายวันทดลองเล่น' : 'Unlock full VIP access or extend your trial'}
          </p>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1.5 uppercase tracking-wider">
              {lang === 'th' ? 'รหัสคูปอง / โค้ดโปรโมชั่น' : 'Promo / Coupon Code'}
            </label>
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="e.g. PENSEI30"
              className="w-full px-4 py-3 text-center text-lg font-mono font-bold tracking-widest uppercase rounded-2xl border-2 border-slate-200 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 outline-none transition-all"
            />
          </div>

          {errorMsg && (
            <p className="text-xs text-rose-600 font-semibold text-center bg-rose-50 py-1.5 px-3 rounded-xl border border-rose-200">
              {errorMsg}
            </p>
          )}

          {successMsg && (
            <p className="text-xs text-emerald-700 font-bold text-center bg-emerald-50 py-1.5 px-3 rounded-xl border border-emerald-200">
              {successMsg}
            </p>
          )}

          <div className="p-3 bg-slate-50 rounded-2xl text-[11px] text-slate-500 space-y-1">
            <p className="font-semibold text-slate-700">💡 โค้ดทดลองใช้:</p>
            <p className="font-mono">PENSEI30 (30 วัน) • MJSCHOOL (60 วัน)</p>
          </div>

          <button
            onClick={handleRedeem}
            className="w-full py-3.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-extrabold text-sm rounded-2xl shadow-md transition-all active:scale-95 text-center"
          >
            {lang === 'th' ? 'เปิดใช้งานรหัส ➔' : 'Activate Code ➔'}
          </button>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end">
          <button
            onClick={onClose}
            className="w-full py-2 text-slate-600 hover:text-slate-900 font-bold text-xs"
          >
            {lang === 'th' ? 'ยกเลิก' : 'Cancel'}
          </button>
        </div>
      </div>
    </div>
  );
};
