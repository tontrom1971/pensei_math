import React, { useEffect, useState, useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { mathDb, initializeBadges } from '../core/db/isolatedDb';
import { ArrowLeft, Award, CheckCircle, Flame, ShieldCheck, Star, FileText } from 'lucide-react';
import { useI18n } from '../core/i18n/useI18n';
import { LanguageToggle } from '../components/common/LanguageToggle';
import { useAdminStore } from '../core/admin/useAdminStore';
import { ResetHistoryConfirmModal } from '../components/admin/ResetHistoryConfirmModal';
import { Trash2 } from 'lucide-react';

interface ProgressViewProps {
  onBack: () => void;
}

export const ProgressView: React.FC<ProgressViewProps> = ({ onBack }) => {
  const { lang } = useI18n();
  const { isAdminMode } = useAdminStore();
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);

  useEffect(() => {
    initializeBadges();
  }, []);

  const completedList = useLiveQuery(() => mathDb.completedProblems.orderBy('completedAt').reverse().limit(15).toArray(), []);
  const worksheetsList = useLiveQuery(() => mathDb.completedWorksheets.orderBy('completedAt').reverse().limit(10).toArray(), []);
  const allWorksheets = useLiveQuery(() => mathDb.completedWorksheets.toArray(), []);
  const badgesList = useLiveQuery(() => mathDb.badges.toArray(), []);
  const progressStats = useLiveQuery(() => mathDb.userProgress.toArray(), []);

  const totalProblems = completedList?.length || 0;
  const correctFirstTry = completedList?.filter((c) => c.isCorrect).length || 0;
  const accuracy = totalProblems > 0 ? Math.round((correctFirstTry / totalProblems) * 100) : 0;

  const totalStars = useMemo(() => {
    let sum = 0;
    const moduleIds = ['addition', 'subtraction', 'multiplication', 'division', 'fractions', 'decimals'];
    for (const m of moduleIds) {
      const pStars = progressStats?.find((p) => p.id === m)?.starsCount || 0;
      const wStars = allWorksheets?.filter((w) => w.moduleId === m)?.reduce((acc, w) => acc + (w.starsEarned || 0), 0) || 0;
      sum += Math.max(pStars, wStars);
    }
    return sum;
  }, [progressStats, allWorksheets]);
  const bestStreak = Math.max(0, ...(progressStats?.map((p) => p.bestStreak) || [0]));

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 text-slate-800">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-slate-200/80 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="w-10 h-10 flex items-center justify-center rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h2 className="text-base font-bold text-slate-900">
              {lang === 'th' ? 'ความก้าวหน้าและเหรียญรางวัล' : 'Progress & Achievements'}
            </h2>
            <p className="text-xs text-slate-500">
              {lang === 'th' ? 'บันทึกสถิติแบบออฟไลน์ (Client-Side Storage)' : 'Offline Local Dexie.js Storage'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {isAdminMode && (
            <button
              onClick={() => setIsResetModalOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-rose-700 hover:text-rose-900 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition-all shadow-sm active:scale-95"
              title="ล้างประวัติการเรียนของตนเองทั้งหมดให้เหมือนพึ่งสมัครใหม่"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{lang === 'th' ? 'เคลียร์ประวัติ' : 'Reset Data'}</span>
            </button>
          )}
          <LanguageToggle />
        </div>
      </header>

      {/* Main Stats Grid */}
      <main className="flex-1 max-w-lg w-full mx-auto p-4 sm:p-6 flex flex-col gap-6">
        {/* Top Cards */}
        <div className="grid grid-cols-3 gap-3">
          <div className="p-4 bg-white rounded-3xl border border-slate-200/80 shadow-sm flex flex-col items-center text-center">
            <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-500 flex items-center justify-center mb-2">
              <Star className="w-5 h-5 fill-amber-400" />
            </div>
            <span className="text-xl font-bold text-slate-900">{totalStars}</span>
            <span className="text-[11px] text-slate-400 font-medium">
              {lang === 'th' ? 'ดาวทั้งหมด' : 'Total Stars'}
            </span>
          </div>

          <div className="p-4 bg-white rounded-3xl border border-slate-200/80 shadow-sm flex flex-col items-center text-center">
            <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-2">
              <CheckCircle className="w-5 h-5" />
            </div>
            <span className="text-xl font-bold text-slate-900">{accuracy}%</span>
            <span className="text-[11px] text-slate-400 font-medium">
              {lang === 'th' ? 'ความแม่นยำ' : 'Accuracy'}
            </span>
          </div>

          <div className="p-4 bg-white rounded-3xl border border-slate-200/80 shadow-sm flex flex-col items-center text-center">
            <div className="w-10 h-10 rounded-2xl bg-orange-50 text-orange-500 flex items-center justify-center mb-2">
              <Flame className="w-5 h-5 fill-orange-500" />
            </div>
            <span className="text-xl font-bold text-slate-900">{bestStreak}</span>
            <span className="text-[11px] text-slate-400 font-medium">
              {lang === 'th' ? 'Streak สูงสุด' : 'Best Streak'}
            </span>
          </div>
        </div>

        {/* Badges / Trophy Section */}
        <div>
          <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
            <Award className="w-4 h-4 text-amber-500" />
            {lang === 'th' ? 'เหรียญเกียรติยศ (Badges)' : 'Unlocked Badges'}
          </h3>
          <div className="grid grid-cols-2 gap-2.5">
            {badgesList?.map((b) => {
              const isUnlocked = !!b.unlockedAt;
              return (
                <div
                  key={b.id}
                  className={`p-3.5 rounded-2xl border transition-all flex items-start gap-3 ${
                    isUnlocked
                      ? 'bg-gradient-to-br from-amber-50 to-yellow-50/50 border-amber-200 text-slate-800 shadow-sm'
                      : 'bg-slate-100/60 border-slate-200 text-slate-400 grayscale opacity-75'
                  }`}
                >
                  <span className="text-2xl select-none">{b.icon}</span>
                  <div>
                    <h4 className={`text-xs font-bold leading-tight ${isUnlocked ? 'text-amber-900' : 'text-slate-500'}`}>
                      {b.title}
                    </h4>
                    <p className="text-[10px] mt-0.5 leading-snug">{b.description}</p>
                    {isUnlocked && (
                      <span className="inline-block mt-1 text-[9px] font-bold text-amber-700 bg-amber-100/80 px-1.5 py-0.5 rounded-full">
                        {lang === 'th' ? 'ปลดล็อคแล้ว' : 'Unlocked'}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Completed Worksheets History */}
        {worksheetsList && worksheetsList.length > 0 && (
          <div>
            <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
              <FileText className="w-4 h-4 text-sky-600" />
              {lang === 'th' ? 'ผลงานชุดใบงาน (5 ข้อ)' : 'Completed Worksheets (5 Questions)'}
            </h3>
            <div className="flex flex-col gap-2">
              {worksheetsList.map((ws) => (
                <div
                  key={ws.id}
                  className="p-3 bg-white rounded-2xl border border-slate-200/80 flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center font-extrabold text-base ${
                        ws.ratingGrade === 'S'
                          ? 'bg-amber-100 text-amber-700 border border-amber-300'
                          : ws.ratingGrade === 'A'
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-sky-100 text-sky-700'
                      }`}
                    >
                      {ws.ratingGrade}
                    </div>
                    <div>
                      <p className="font-bold text-slate-800">{ws.worksheetTitle}</p>
                      <p className="text-[10px] text-slate-400">
                        {lang === 'th'
                          ? `ถูก ${ws.correctCount}/${ws.totalQuestions} ข้อ • เวลา ${ws.totalDurationSeconds} วินาที`
                          : `Score: ${ws.correctCount}/${ws.totalQuestions} • Time: ${ws.totalDurationSeconds}s`}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 font-bold text-amber-600">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                    <span>+{ws.starsEarned}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Security / Isolation Notice */}
        <div className="p-4 bg-emerald-50/80 border border-emerald-200 rounded-3xl flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          <div>
            <h4 className="text-xs font-bold text-emerald-800">Isolated Local Storage</h4>
            <p className="text-[11px] text-emerald-700 leading-relaxed mt-0.5">
              ข้อมูลทั้งหมดถูกจัดเก็บในเครื่องอย่างปลอดภัยผ่าน Dexie.js (pensei_math_local_v1)
              และ MySQL pensei_math_db แยกขาดจากฐานข้อมูลอื่น 100%
            </p>
          </div>
        </div>
      </main>

      {/* Admin Reset Learning History Modal */}
      <ResetHistoryConfirmModal
        isOpen={isResetModalOpen}
        onClose={() => setIsResetModalOpen(false)}
      />
    </div>
  );
};
