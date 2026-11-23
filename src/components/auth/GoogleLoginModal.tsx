import React, { useState } from 'react';
import { useI18n } from '../../core/i18n/useI18n';

interface GoogleLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: any;
  onLoginSuccess: (user: any) => void;
}

export const GoogleLoginModal: React.FC<GoogleLoginModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onLoginSuccess
}) => {
  const { lang, t } = useI18n();
  const [isLoading, setIsLoading] = useState(false);

  if (!isOpen) return null;

  const handleSimulateGoogleLogin = () => {
    setIsLoading(true);
    setTimeout(() => {
      const demoUser = {
        id: 'usr_g_demo99',
        email: 'tony.parent@gmail.com',
        displayName: 'Tony (ผู้ปกครอง)',
        avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&q=80',
        membershipTier: 'trial',
        registrationDate: new Date().toISOString(),
        trialExpiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        vipExpiresAt: null
      };
      setIsLoading(false);
      onLoginSuccess(demoUser);
      onClose();
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-sm bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden animate-scale-up">
        {/* Header */}
        <div className="p-6 bg-gradient-to-r from-sky-600 to-indigo-600 text-white text-center">
          <div className="w-14 h-14 bg-white/20 backdrop-blur-md rounded-2xl mx-auto flex items-center justify-center text-3xl mb-3 shadow-inner">
            👤
          </div>
          <h3 className="text-xl font-bold">
            {currentUser
              ? (lang === 'th' ? 'ข้อมูลสมาชิกของคุณ' : 'Account & Membership')
              : (lang === 'th' ? 'เข้าสู่ระบบ / สมัครสมาชิก' : 'Sign in / Register')}
          </h3>
          <p className="text-xs text-sky-100 mt-1">
            {lang === 'th'
              ? 'บันทึกประวัติการเรียน Datalog และคะแนนสะสมข้ามอุปกรณ์'
              : 'Sync cognitive datalogs and progress across all devices'}
          </p>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          {currentUser ? (
            <div className="space-y-3">
              <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-2xl border border-slate-100">
                <img
                  src={currentUser.avatarUrl}
                  alt={currentUser.displayName}
                  className="w-12 h-12 rounded-full border border-sky-300"
                />
                <div>
                  <h4 className="text-sm font-bold text-slate-800">{currentUser.displayName}</h4>
                  <p className="text-xs text-slate-500">{currentUser.email}</p>
                </div>
              </div>

              <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl">
                <div className="flex items-center justify-between text-xs font-bold text-emerald-800 mb-1">
                  <span>สถานะสมาชิก</span>
                  <span className="uppercase px-2 py-0.5 rounded bg-emerald-200 text-emerald-900 text-[10px]">
                    {currentUser.membershipTier}
                  </span>
                </div>
                <p className="text-xs text-emerald-700">
                  {currentUser.vipExpiresAt
                    ? `VIP หมดอายุ: ${new Date(currentUser.vipExpiresAt).toLocaleDateString()}`
                    : `ทดลองใช้งานฟรีเหลืออีก 7 วัน`}
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-4 text-center">
              <p className="text-xs text-slate-500 leading-relaxed">
                {lang === 'th'
                  ? 'เข้าสู่ระบบด้วย Google เพื่อเริ่มต้นสิทธิ์ทดลองใช้งานฟรี 7 วันเต็มโดยไม่มีเงื่อนไขผูกมัด'
                  : 'Sign in with Google to activate your full 7-day free trial with zero obligations'}
              </p>

              <button
                onClick={handleSimulateGoogleLogin}
                disabled={isLoading}
                className="w-full py-3.5 px-4 bg-white hover:bg-slate-50 text-slate-700 font-bold text-sm rounded-2xl border-2 border-slate-200 shadow-sm flex items-center justify-center gap-3 transition-all active:scale-95"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  />
                </svg>
                <span>{isLoading ? 'กำลังเข้าสู่ระบบ...' : 'Sign in with Google'}</span>
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end">
          <button
            onClick={onClose}
            className="w-full py-2.5 text-slate-600 hover:text-slate-900 font-bold text-xs rounded-xl"
          >
            {lang === 'th' ? 'ปิดหน้าต่าง' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
};
