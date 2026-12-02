import React, { useState, useRef, useMemo } from 'react';
import { moduleRegistry } from '../core/registry/ModuleRegistry';
import { useMathGameStore } from '../core/state/useMathGameStore';
import {
  Star,
  Flame,
  Volume2,
  VolumeX,
  Sparkles,
  BookOpen,
  ArrowRight,
  UserCheck,
  Gift,
  Cpu,
  CheckCircle2,
  FileText,
  Play,
  RotateCcw
} from 'lucide-react';
import { useLiveQuery } from 'dexie-react-hooks';
import { mathDb } from '../core/db/isolatedDb';
import { useI18n } from '../core/i18n/useI18n';
import { useAdminStore } from '../core/admin/useAdminStore';
import { LanguageToggle } from '../components/common/LanguageToggle';
import { getLocalizedModuleName } from '../core/i18n/localizedHelpers';
import { GoogleLoginModal } from '../components/auth/GoogleLoginModal';
import { PromoCodeModal } from '../components/auth/PromoCodeModal';
import { AdminQuickUnlockModal } from '../components/admin/AdminQuickUnlockModal';
import { ResetHistoryConfirmModal } from '../components/admin/ResetHistoryConfirmModal';
import { PretestPlacementResult } from '../core/pretest/ComprehensivePretestEngine';
import confetti from 'canvas-confetti';

interface HomeViewProps {
  pretestResult?: PretestPlacementResult | null;
  onSelectModule?: (moduleId: string) => void;
  onSelectLearnModule: (moduleId: string) => void;
  onOpenWorksheetsHub: () => void;
  onOpenProgress: () => void;
  onOpenPretest: () => void;
  onOpenPlacementReport?: () => void;
  onStartRecommendedWorksheet?: (moduleId: string, level: number) => void;
  onOpenDatalog: () => void;
  onOpenWordProblems?: () => void;
  onOpenChulabhorn?: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  pretestResult,
  onSelectModule,
  onSelectLearnModule,
  onOpenWorksheetsHub,
  onOpenProgress,
  onOpenPretest,
  onOpenPlacementReport,
  onStartRecommendedWorksheet,
  onOpenDatalog,
  onOpenWordProblems,
  onOpenChulabhorn
}) => {
  const { lang, t } = useI18n();
  const modules = moduleRegistry.getAll();
  const { sessionStars, streak, soundEnabled, toggleSound } = useMathGameStore();

  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isPromoModalOpen, setIsPromoModalOpen] = useState(false);
  const [isAdminUnlockModalOpen, setIsAdminUnlockModalOpen] = useState(false);
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);

  // Active placement result either from prop or persisted in localStorage
  const activePlacement = useMemo<PretestPlacementResult | null>(() => {
    if (pretestResult) return pretestResult;
    try {
      const stored = localStorage.getItem('pensei_math_placement');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  }, [pretestResult]);

  const getModuleName = (modId: string) => {
    return getLocalizedModuleName(modId, lang);
  };

  const progressData = useLiveQuery(() => mathDb.userProgress.toArray(), []);
  const completedWorksheetsData = useLiveQuery(() => mathDb.completedWorksheets.toArray(), []);

  const totalStars = useMemo(() => {
    let sum = 0;
    const allModulesList = moduleRegistry.getAll();
    for (const m of allModulesList) {
      const progStars = progressData?.find((p) => p.id === m.id)?.starsCount || 0;
      const wsStars =
        completedWorksheetsData
          ?.filter((w) => w.moduleId === m.id)
          ?.reduce((acc, w) => acc + (w.starsEarned || 0), 0) || 0;
      sum += Math.max(progStars, wsStars);
    }
    return sum + sessionStars;
  }, [progressData, completedWorksheetsData, sessionStars]);

  const getModuleBadge = (modId: string) => {
    switch (modId) {
      case 'addition':
        return {
          symbol: '+',
          className: 'bg-emerald-50 text-emerald-600 border border-emerald-100'
        };
      case 'subtraction':
        return {
          symbol: '−',
          className: 'bg-cyan-50 text-cyan-600 border border-cyan-100'
        };
      case 'wp_add_sub':
        return {
          symbol: '±📖',
          className: 'bg-teal-50 text-teal-700 border border-teal-200'
        };
      case 'multiplication':
        return {
          symbol: '×',
          className: 'bg-sky-50 text-sky-600 border border-sky-100'
        };
      case 'division':
        return {
          symbol: '÷',
          className: 'bg-indigo-50 text-indigo-600 border border-indigo-100'
        };
      case 'wp_mul_div':
        return {
          symbol: '✕📖',
          className: 'bg-blue-50 text-blue-700 border border-blue-200'
        };
      case 'fractions':
        return {
          symbol: '½',
          className: 'bg-amber-50 text-amber-600 border border-amber-100'
        };
      case 'wp_fractions':
        return {
          symbol: '½📖',
          className: 'bg-orange-50 text-orange-700 border border-orange-200'
        };
      case 'decimals':
        return {
          symbol: '.0',
          className: 'bg-violet-50 text-violet-600 border border-violet-100'
        };
      case 'wp_decimals':
        return {
          symbol: '.📖',
          className: 'bg-purple-50 text-purple-700 border border-purple-200'
        };
      default:
        return {
          symbol: '∑',
          className: 'bg-slate-50 text-slate-600 border border-slate-100'
        };
    }
  };

  const { isAdminMode, toggleAdminMode } = useAdminStore();
  const logoClicksRef = useRef(0);
  const lastLogoClickTimeRef = useRef(0);

  const handleLogoClick = () => {
    const now = Date.now();
    if (now - lastLogoClickTimeRef.current < 800) {
      logoClicksRef.current += 1;
    } else {
      logoClicksRef.current = 1;
    }
    lastLogoClickTimeRef.current = now;

    if (logoClicksRef.current >= 5) {
      toggleAdminMode();
      confetti({ particleCount: 70, spread: 60 });
      logoClicksRef.current = 0;
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 text-slate-800">
      {/* Top Header */}
      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-slate-200/80 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div
            onClick={handleLogoClick}
            title="Pensei Math Logo (เคาะ 5 ครั้งเพื่อเปิด/ปิด Admin Mode)"
            className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-sky-600 to-indigo-600 flex items-center justify-center text-white shadow-md font-bold text-xl cursor-pointer select-none active:scale-95 transition-transform"
          >
            ∑
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h1 className="text-base font-bold text-slate-900 leading-tight">Pensei Math</h1>
              {isAdminMode && (
                <span className="text-[10px] font-black uppercase tracking-wider text-amber-500 bg-amber-950/20 px-1.5 py-0.5 rounded border border-amber-500/40 animate-pulse">
                  ADMIN
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500">
              {lang === 'th' ? 'คณิตศาสตร์ประถมศึกษา ป.1 - ป.6' : 'Elementary Math (Grades 1-6)'}
            </p>
          </div>
        </div>

        {/* Stats, Language, and Controls */}
        <div className="flex items-center gap-2">
          {/* Star Counter */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-50 border border-amber-200/80 rounded-full text-amber-700 text-xs font-bold shadow-sm">
            <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
            <span>{totalStars}</span>
          </div>

          {/* Sound Toggle */}
          <button
            onClick={toggleSound}
            className="w-9 h-9 flex items-center justify-center rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors"
            aria-label="เปิดปิดเสียง"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 text-sky-600" /> : <VolumeX className="w-4 h-4 text-slate-400" />}
          </button>

          {/* Admin Mode Toggle Button */}
          <button
            onClick={() => {
              if (isAdminMode) {
                toggleAdminMode();
              } else {
                setIsAdminUnlockModalOpen(true);
              }
            }}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all border ${
              isAdminMode
                ? 'bg-amber-400 text-slate-950 border-amber-500 shadow-sm ring-2 ring-amber-300'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-600 border-slate-200'
            }`}
            title={isAdminMode ? 'โหมด Admin เปิดอยู่ (คลิกเพื่อปิด)' : 'คลิกเพื่อใส่รหัส Admin (ADMIN2026)'}
          >
            <Cpu className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{isAdminMode ? 'ADMIN ON' : 'ADMIN'}</span>
          </button>

          {/* Admin Quick Datalog Button (Appears ONLY in Admin Mode) */}
          {isAdminMode && (
            <>
              <button
                onClick={onOpenDatalog}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-900 text-amber-300 hover:bg-slate-800 border border-slate-700 transition-all shadow-sm active:scale-95"
                title="เปิดดู Cognitive Datalog (เฉพาะแอดมิน)"
              >
                <span>📊</span>
                <span className="hidden sm:inline">{lang === 'th' ? 'Datalog' : 'Datalog'}</span>
              </button>

              <button
                onClick={() => setIsResetModalOpen(true)}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold bg-rose-50 hover:bg-rose-100 text-rose-700 hover:text-rose-900 border border-rose-200 transition-all shadow-sm active:scale-95"
                title="เคลียร์ประวัติการเรียนทั้งหมดให้เหมือนพึ่งสมัครใหม่ (เฉพาะแอดมิน)"
              >
                <span>🗑️</span>
                <span className="hidden sm:inline">{lang === 'th' ? 'เคลียร์ประวัติ' : 'Reset'}</span>
              </button>
            </>
          )}

          <LanguageToggle />
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-lg w-full mx-auto p-4 sm:p-6 flex flex-col gap-5">
        {/* Account / Membership Bar */}
        <div className="flex items-center justify-between p-3.5 bg-white rounded-2xl border border-slate-200 shadow-sm text-xs">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center font-bold">
              👤
            </div>
            <div>
              <p className="font-bold text-slate-800">
                {currentUser ? currentUser.displayName : (lang === 'th' ? 'โหมดทดลองเล่นฟรี (7 วัน)' : 'Free Trial (7 days)')}
              </p>
              <p className="text-[11px] text-slate-500">
                {currentUser ? currentUser.email : (lang === 'th' ? 'เข้าสู่ระบบเพื่อบันทึกถาวร' : 'Sign in to sync progress')}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setIsPromoModalOpen(true)}
              className="px-2.5 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-700 font-bold rounded-xl border border-amber-200 transition-colors flex items-center gap-1"
            >
              <Gift className="w-3.5 h-3.5" />
              <span>{lang === 'th' ? 'โค้ด' : 'Code'}</span>
            </button>
            <button
              onClick={() => setIsLoginModalOpen(true)}
              className="px-3 py-1.5 bg-sky-600 hover:bg-sky-500 text-white font-bold rounded-xl shadow-sm transition-colors"
            >
              {currentUser ? (lang === 'th' ? 'บัญชี' : 'Account') : (lang === 'th' ? 'เข้าสู่ระบบ' : 'Sign In')}
            </button>
          </div>
        </div>

        {/* Dynamic Hero Banner: Placement Complete CTA vs Initial Pretest CTA */}
        {activePlacement ? (
          <div className="relative overflow-hidden bg-gradient-to-r from-emerald-600 via-teal-600 to-sky-700 rounded-3xl p-6 text-white shadow-xl animate-fade-in">
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-3">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 text-white text-xs font-bold backdrop-blur-sm">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-200" />
                  <span>{lang === 'th' ? 'ผ่านการประเมินวัดระดับแล้ว' : 'Placement Complete'}</span>
                </span>
                <span className="text-xs bg-emerald-950/30 border border-emerald-400/40 text-emerald-200 px-3 py-1 rounded-full font-bold">
                  {activePlacement.assessedGradeLevel} · {activePlacement.masteryPercentage}% {lang === 'th' ? 'แม่นยำ' : 'Accuracy'}
                </span>
              </div>

              <h2 className="text-xl sm:text-2xl font-black mb-1">
                {lang === 'th' ? '📋 ศูนย์รวมใบงานเฉพาะบุคคล' : 'Personalized Worksheets Hub'}
              </h2>
              <p className="text-emerald-100 text-xs sm:text-sm leading-relaxed mb-4">
                {lang === 'th'
                  ? `ระบบจัดใบงานเฉพาะบุคคล คัดสรรระดับและผสมโจทย์ซ่อมแซมจุดอ่อน (สูตร 2:3) ให้อัตโนมัติ: ${getModuleName(activePlacement.recommendedModuleId)} (ระดับ ${activePlacement.recommendedLevel})`
                  : `Your personalized worksheet curriculum is ready: ${getModuleName(activePlacement.recommendedModuleId)} (Level ${activePlacement.recommendedLevel})`}
              </p>

              <div className="flex flex-wrap items-center gap-2.5">
                {/* PRIMARY SINGLE WORKSHEET ENTRY POINT */}
                <button
                  onClick={onOpenWorksheetsHub}
                  className="px-5 py-3 bg-white text-emerald-900 hover:bg-emerald-50 font-black text-sm rounded-2xl shadow-lg shadow-emerald-950/20 transition-all active:scale-95 flex items-center gap-2 cursor-pointer"
                >
                  <span className="text-base">🚀</span>
                  <span>
                    {lang === 'th'
                      ? 'เข้าสู่ศูนย์รวมใบงานเฉพาะบุคคล ➔'
                      : 'Enter Personalized Worksheets Hub ➔'}
                  </span>
                </button>

                {/* Secondary CTA: View Placement Report */}
                {onOpenPlacementReport && (
                  <button
                    onClick={onOpenPlacementReport}
                    className="px-3.5 py-2.5 bg-emerald-700/80 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm rounded-xl border border-emerald-400/40 transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    <FileText className="w-4 h-4 text-emerald-200" />
                    <span>{lang === 'th' ? 'ดูรายงานผลประเมิน' : 'View Report'}</span>
                  </button>
                )}

                {/* Word Problems Practice Direct Button */}
                {onOpenWordProblems && (
                  <button
                    onClick={onOpenWordProblems}
                    className="px-3.5 py-2.5 bg-emerald-800/80 hover:bg-emerald-800 text-white font-bold text-xs sm:text-sm rounded-xl border border-emerald-400/40 transition-all flex items-center gap-1.5 cursor-pointer shadow-md active:scale-95"
                  >
                    <span>📖</span>
                    <span>{lang === 'th' ? 'โจทย์ปัญหา สสวท.' : 'Word Problems'}</span>
                  </button>
                )}
                {onOpenChulabhorn && (
                  <button
                    onClick={onOpenChulabhorn}
                    className="px-3.5 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs sm:text-sm rounded-xl border border-amber-300 transition-all flex items-center gap-1.5 cursor-pointer shadow-md active:scale-95"
                  >
                    <span>🎓</span>
                    <span>{lang === 'th' ? 'ติวสอบเข้า จภ. (Advance)' : 'PCSHS Advance Math'}</span>
                  </button>
                )}

                {/* Option to retake pretest */}
                <button
                  onClick={onOpenPretest}
                  className="px-3 py-2 text-xs font-semibold text-emerald-200 hover:text-white hover:underline transition-colors cursor-pointer"
                >
                  {lang === 'th' ? '🔄 ทำแบบทดสอบใหม่' : 'Retake Test'}
                </button>
              </div>
            </div>
            <div className="absolute -right-8 -bottom-8 w-44 h-44 bg-white/10 rounded-full blur-2xl pointer-events-none" />
          </div>
        ) : (
          /* Default Pretest / Worksheets Hub CTA Banner */
          <div className="relative overflow-hidden bg-gradient-to-r from-sky-600 via-indigo-600 to-blue-700 rounded-3xl p-6 text-white shadow-xl">
            <div className="relative z-10">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/20 text-white text-xs font-medium backdrop-blur-sm mb-3">
                <Sparkles className="w-3.5 h-3.5" />
                {lang === 'th' ? 'ศูนย์รวมการฝึกฝนและทำใบงาน' : 'Worksheets & Learning Hub'}
              </span>
              <h2 className="text-2xl font-black mb-1">
                {lang === 'th' ? '📋 ศูนย์รวมใบงานเฉพาะบุคคล' : 'Personalized Worksheets Hub'}
              </h2>
              <p className="text-sky-100 text-xs sm:text-sm leading-relaxed mb-4">
                {lang === 'th'
                  ? 'เริ่มทำใบงาน 5 ข้อแบบคำนวณอิสระ หรือทำแบบทดสอบจัดระดับ 12 ข้อ เพื่อให้ระบบวิเคราะห์จุดบกพร่องและออกแบบใบงานเฉพาะบุคคล'
                  : 'Start 5-problem independent worksheets or take the 12-question diagnostic placement test.'}
              </p>
              <div className="flex flex-wrap items-center gap-2.5">
                {/* PRIMARY SINGLE WORKSHEET ENTRY POINT */}
                <button
                  onClick={onOpenWorksheetsHub}
                  className="px-5 py-3 bg-white text-sky-800 hover:bg-sky-50 font-black text-sm rounded-2xl shadow-lg transition-all active:scale-95 flex items-center gap-2 cursor-pointer"
                >
                  <span className="text-base">🚀</span>
                  <span>{lang === 'th' ? 'เข้าสู่ศูนย์รวมใบงาน ➔' : 'Open Worksheets Hub ➔'}</span>
                </button>

                <button
                  onClick={onOpenPretest}
                  className="px-4 py-2.5 bg-sky-500/80 hover:bg-sky-500 text-white font-extrabold text-sm rounded-xl border border-sky-300/40 shadow-md transition-all active:scale-95 flex items-center gap-1.5 cursor-pointer"
                >
                  <span>{lang === 'th' ? '🎯 ทำแบบทดสอบจัดระดับ' : '🎯 Placement Test'}</span>
                </button>
                {onOpenWordProblems && (
                  <button
                    onClick={onOpenWordProblems}
                    className="px-4 py-2.5 bg-indigo-500/80 hover:bg-indigo-600 text-white font-extrabold text-sm rounded-xl border border-indigo-300/40 shadow-md transition-all active:scale-95 flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>📖</span>
                    <span>{lang === 'th' ? 'โจทย์ปัญหา สสวท.' : 'Word Problems'}</span>
                  </button>
                )}
                {onOpenChulabhorn && (
                  <button
                    onClick={onOpenChulabhorn}
                    className="px-4 py-2.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-sm rounded-xl border border-amber-300 shadow-md transition-all active:scale-95 flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>🎓</span>
                    <span>{lang === 'th' ? 'ติวสอบเข้า จภ. (Advance)' : 'PCSHS Advance Math'}</span>
                  </button>
                )}

                {isAdminMode && (
                  <button
                    onClick={onOpenDatalog}
                    className="px-3.5 py-2.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs sm:text-sm rounded-xl shadow-md transition-all flex items-center gap-1.5 border border-amber-300 active:scale-95"
                    title="ดูบันทึกการวินิจฉัยความคิดเชิงลึก (เฉพาะโหมดแอดมิน)"
                  >
                    <Cpu className="w-4 h-4 text-slate-950" />
                    <span>{lang === 'th' ? '🛠️ บันทึก Datalog (Admin)' : '🛠️ Cognitive Datalog (Admin)'}</span>
                  </button>
                )}
              </div>
            </div>
            <div className="absolute -right-8 -bottom-8 w-36 h-36 bg-white/10 rounded-full blur-xl pointer-events-none" />
          </div>
        )}


        {/* Section: Elementary Math Learning Classrooms (100% Guided Scaffolding) */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-sky-600" />
                <span>{lang === 'th' ? 'ห้องเรียนรู้วิธีทำทีละขั้นตอน' : 'Step-by-Step Learning Classrooms'}</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {lang === 'th'
                  ? 'สำหรับเด็กที่ยังไม่เคยเรียน หรือต้องการเรียนรู้วิธีทำทีละขั้นอย่างละเอียด (ระบบแนะนำขั้นตอนเต็มที่ 100%)'
                  : 'For beginners learning the methods step-by-step with 100% full guided scaffolding.'}
              </p>
            </div>
            <button
              onClick={onOpenProgress}
              className="text-xs font-semibold text-sky-600 hover:text-sky-800 whitespace-nowrap ml-2"
            >
              {lang === 'th' ? 'ดูเหรียญรางวัล ➔' : 'View Badges ➔'}
            </button>
          </div>

          {/* Module Cards Grid */}
          <div className="flex flex-col gap-3">
            {modules.map((mod) => {
              const modProgress = progressData?.find((p) => p.id === mod.id);
              const wsStars =
                completedWorksheetsData
                  ?.filter((w) => w.moduleId === mod.id)
                  ?.reduce((acc, w) => acc + (w.starsEarned || 0), 0) || 0;
              const stars = Math.max(modProgress?.starsCount || 0, wsStars);
              const badge = getModuleBadge(mod.id);
              const isRecommended = activePlacement?.recommendedModuleId === mod.id;

              return (
                <div
                  key={mod.id}
                  onClick={() => onSelectLearnModule(mod.id)}
                  className={`group p-4 sm:p-5 bg-white rounded-3xl border transition-all cursor-pointer active:scale-[0.99] flex items-center justify-between shadow-sm hover:shadow-md ${
                    isRecommended
                      ? 'border-emerald-300 ring-2 ring-emerald-200/80 bg-gradient-to-r from-emerald-50/20 via-white to-white'
                      : 'border-slate-200 hover:border-sky-300'
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <div
                      className={`w-13 h-13 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center text-2xl font-black shadow-inner ${badge.className}`}
                    >
                      {badge.symbol}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-base font-bold text-slate-900 group-hover:text-sky-600 transition-colors">
                          {getLocalizedModuleName(mod.id, lang)}
                        </h4>
                        {isRecommended && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center gap-1">
                            <span>⭐</span>
                            <span>
                              {lang === 'th'
                                ? `แนะนำเรียนรู้`
                                : `Recommended`}
                            </span>
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">
                        {lang === 'th' ? mod.description : (mod.descriptionEn || t(`${mod.id}Desc` as any) || mod.description)}
                      </p>
                      <div className="flex items-center gap-3 mt-2 text-xs text-slate-400">
                        <span>{lang === 'th' ? 'สอนทีละสเต็ป 100%' : '100% Step Scaffolding'}</span>
                        {stars > 0 && (
                          <span className="flex items-center gap-1 text-amber-600 font-semibold">
                            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                            {stars} {lang === 'th' ? 'ดาว' : 'stars'}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 group-hover:bg-emerald-600 group-hover:text-white transition-all shadow-xs">
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>{lang === 'th' ? 'เรียนรู้' : 'Learn'}</span>
                    </span>
                    <div className="w-9 h-9 rounded-full bg-slate-50 group-hover:bg-emerald-50 flex items-center justify-center text-slate-400 group-hover:text-emerald-600 transition-colors">
                      <ArrowRight className="w-5 h-5" />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </main>

      {/* Google Login & Promo Modals */}
      <GoogleLoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        currentUser={currentUser}
        onLoginSuccess={(user) => setCurrentUser(user)}
      />

      <PromoCodeModal
        isOpen={isPromoModalOpen}
        onClose={() => setIsPromoModalOpen(false)}
        onRedeemSuccess={(days, code) => {
          if (!currentUser) {
            setCurrentUser({
              displayName: 'สมาชิก VIP',
              email: 'vip.member@pensei.app',
              membershipTier: 'vip',
              vipExpiresAt: new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString()
            });
          }
        }}
      />

      <AdminQuickUnlockModal
        isOpen={isAdminUnlockModalOpen}
        onClose={() => setIsAdminUnlockModalOpen(false)}
      />

      <ResetHistoryConfirmModal
        isOpen={isResetModalOpen}
        onClose={() => setIsResetModalOpen(false)}
      />
    </div>
  );
};
