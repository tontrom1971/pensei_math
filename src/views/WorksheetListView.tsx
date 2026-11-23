import React, { useState, useMemo, useEffect } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { mathDb, IWeeklyWorksheetPack } from '../core/db/isolatedDb';
import { moduleRegistry } from '../core/registry/ModuleRegistry';
import { DifficultyLevel } from '../core/contracts/IMathModule';
import { PretestPlacementResult } from '../core/pretest/ComprehensivePretestEngine';
import { WeeklyCurriculumEngine } from '../core/progression/WeeklyCurriculumEngine';
import { WeeklyPackAdminModal } from '../components/admin/WeeklyPackAdminModal';
import { useAdminStore } from '../core/admin/useAdminStore';
import {
  ArrowLeft,
  Sparkles,
  FileText,
  Wrench,
  Award,
  Star,
  Clock,
  CheckCircle2,
  RotateCcw,
  BookOpen,
  Calendar,
  Cpu,
  ChevronRight,
  History,
  ShieldCheck,
  Play
} from 'lucide-react';
import { useI18n } from '../core/i18n/useI18n';
import { LanguageToggle } from '../components/common/LanguageToggle';
import {
  getLocalizedWeekLabel,
  getLocalizedWorksheetTitle
} from '../core/i18n/localizedHelpers';
import confetti from 'canvas-confetti';

interface WorksheetListViewProps {
  pretestResult?: PretestPlacementResult | null;
  initialModuleId?: string;
  onBack: () => void;
  onStartWorksheet: (
    moduleId: string,
    level: DifficultyLevel,
    weeklyPackId?: string,
    weeklySheetId?: string
  ) => void;
  onSelectPracticeModule?: (moduleId: string, level: DifficultyLevel) => void;
}

export const WorksheetListView: React.FC<WorksheetListViewProps> = ({
  pretestResult,
  initialModuleId,
  onBack,
  onStartWorksheet,
  onSelectPracticeModule
}) => {
  const { lang } = useI18n();
  const allModules = moduleRegistry.getAll();
  const { isAdminMode } = useAdminStore();

  const [isAdminPackModalOpen, setIsAdminPackModalOpen] = useState(false);

  // Active placement from props or local storage
  const activePlacement = useMemo<PretestPlacementResult | null>(() => {
    if (pretestResult) return pretestResult;
    try {
      const stored = localStorage.getItem('pensei_math_placement');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  }, [pretestResult]);

  // Active student misconceptions (for Formula 2:3 targeted remediation)
  const activeBugs = useLiveQuery(
    () => mathDb.studentMisconceptions.filter((m) => m.status !== 'resolved').toArray(),
    []
  );

  // History of completed individual worksheets
  const completedHistory = useLiveQuery(
    () => mathDb.completedWorksheets.reverse().toArray(),
    []
  );

  // Weekly Worksheet Packs
  const weeklyPacks = useLiveQuery(
    () => mathDb.weeklyWorksheetPacks.orderBy('weekNumber').reverse().toArray(),
    []
  );

  const activeWeeklyPack = useMemo<IWeeklyWorksheetPack | null>(() => {
    if (!weeklyPacks || weeklyPacks.length === 0) return null;
    return weeklyPacks.find((p) => p.status === 'active') || weeklyPacks[0];
  }, [weeklyPacks]);

  // Ensure current week pack is initialized
  useEffect(() => {
    WeeklyCurriculumEngine.ensureCurrentWeekPack('default_student');
  }, []);

  const handleStartNextWeek = async () => {
    if (!activeWeeklyPack) return;
    const nextWeekNum = activeWeeklyPack.weekNumber + 1;
    await WeeklyCurriculumEngine.generateWeeklyPack(
      activeWeeklyPack.userId,
      nextWeekNum,
      activePlacement,
      activeBugs || []
    );
    confetti({ particleCount: 80, spread: 90 });
  };

  const getGradeStyle = (grade: string) => {
    switch (grade) {
      case 'S':
        return 'bg-gradient-to-tr from-amber-400 to-yellow-300 text-slate-950 font-black shadow-amber-200';
      case 'A':
        return 'bg-gradient-to-tr from-violet-600 to-purple-500 text-white font-black shadow-violet-200';
      case 'B':
        return 'bg-gradient-to-tr from-emerald-600 to-teal-500 text-white font-bold shadow-emerald-200';
      default:
        return 'bg-slate-200 text-slate-700 font-bold';
    }
  };

  const getSheetTypeBadge = (type: string) => {
    switch (type) {
      case 'remediation':
        return {
          label: lang === 'th' ? '🛠️ ซ่อมแซมจุดอ่อน' : '🛠️ Targeted Remediation',
          color: 'bg-amber-100 text-amber-900 border-amber-300'
        };
      case 'core':
        return {
          label: lang === 'th' ? '📚 ทักษะหลักประจำระดับ' : '📚 Core Mastery',
          color: 'bg-sky-100 text-sky-900 border-sky-300'
        };
      case 'review':
        return {
          label: lang === 'th' ? '🔄 ทบทวนผสมผสาน' : '🔄 Spaced Review',
          color: 'bg-emerald-100 text-emerald-900 border-emerald-300'
        };
      case 'challenge':
        return {
          label: lang === 'th' ? '🏆 ท้าทายประจำสัปดาห์' : '🏆 Weekly Challenge',
          color: 'bg-purple-100 text-purple-900 border-purple-300'
        };
      default:
        return {
          label: lang === 'th' ? '📝 ใบงาน' : 'Worksheet',
          color: 'bg-slate-100 text-slate-900 border-slate-300'
        };
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 text-slate-800">
      {/* Top Header */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200/80 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="w-10 h-10 flex items-center justify-center rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
            title="กลับหน้าแรก"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <span>📋</span>
              <span>{lang === 'th' ? 'ศูนย์รวมใบงานเฉพาะบุคคล' : 'Personalized Worksheets Hub'}</span>
            </h2>
            <p className="text-xs text-slate-500">
              {lang === 'th'
                ? 'แผนการเรียนรู้รายสัปดาห์ พร้อมระบบวิเคราะห์จุดบกพร่องและซ่อมแซมจุดอ่อน'
                : 'Weekly learning curriculum with adaptive cognitive remediation'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {isAdminMode && (
            <button
              onClick={() => setIsAdminPackModalOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-amber-400 hover:bg-amber-300 text-slate-950 border border-amber-300 transition-all shadow-sm active:scale-95 cursor-pointer"
              title="เปิดหน้าต่างจัดการใบงานสัปดาห์สำหรับแอดมิน"
            >
              <Cpu className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{lang === 'th' ? 'จัดการสัปดาห์' : 'Manage Week'}</span>
            </button>
          )}
          <LanguageToggle />
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-lg w-full mx-auto p-4 sm:p-6 flex flex-col gap-6">
        {/* SECTION 1: WEEKLY LEARNING PACK (แผนใบงานประจำสัปดาห์) */}
        {activeWeeklyPack ? (
          <section className="bg-gradient-to-br from-indigo-950 via-slate-900 to-sky-950 rounded-3xl p-5 sm:p-6 text-white shadow-xl relative overflow-hidden">
            <div className="relative z-10">
              {/* Week Header & Approval Status Badge */}
              <div className="flex items-center justify-between mb-3">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-white/10 text-sky-200 border border-sky-400/30 backdrop-blur-xs">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>{getLocalizedWeekLabel(activeWeeklyPack, lang)}</span>
                </span>

                <span className="text-[11px] font-bold px-2.5 py-1 rounded-full border border-emerald-400/30 bg-emerald-950/40 text-emerald-300">
                  {activeWeeklyPack.approvalStatus === 'auto_approved'
                    ? lang === 'th'
                      ? '🤖 อนุมัติอัตโนมัติ (AI Engine)'
                      : '🤖 Auto-Approved'
                    : lang === 'th'
                    ? `✅ ครูอนุมัติแล้ว (${activeWeeklyPack.approvedBy || 'Admin'})`
                    : '✅ Admin Approved'}
                </span>
              </div>

              {/* Title & Weekly Progress Stats */}
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-xl sm:text-2xl font-black">
                  {lang === 'th' ? 'ภารกิจประจำสัปดาห์' : 'Weekly Mission'}
                </h3>
                <span className="text-xs font-bold text-amber-300 flex items-center gap-1">
                  <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                  <span>{activeWeeklyPack.totalStarsEarned} {lang === 'th' ? 'ดาวสะสม' : 'Stars'}</span>
                </span>
              </div>

              <p className="text-xs text-sky-200/90 leading-relaxed mb-3">
                {lang === 'th'
                  ? `สัปดาห์นี้มีทั้งหมด ${activeWeeklyPack.worksheets.length} ใบงาน ที่ออกแบบเฉพาะตามระดับความสามารถของคุณ`
                  : `Your curriculum for this week features ${activeWeeklyPack.worksheets.length} tailored worksheets.`}
              </p>

              {/* Weekly Progress Bar */}
              <div className="w-full bg-white/10 rounded-full h-2.5 mb-5 overflow-hidden">
                <div
                  className="bg-gradient-to-r from-teal-400 to-emerald-400 h-2.5 rounded-full transition-all duration-500"
                  style={{ width: `${activeWeeklyPack.completionPercentage}%` }}
                />
              </div>

              {/* The 4 Worksheets List */}
              <div className="flex flex-col gap-2.5">
                {activeWeeklyPack.worksheets.map((sheet, idx) => {
                  const typeBadge = getSheetTypeBadge(sheet.sheetType);
                  const isCompleted = sheet.status === 'completed';

                  return (
                    <div
                      key={sheet.sheetId || `ws_${idx}`}
                      className={`p-3 sm:p-4 rounded-2xl border transition-all flex items-center justify-between ${
                        isCompleted
                          ? 'bg-white/10 border-emerald-400/40 text-white'
                          : 'bg-white/95 text-slate-800 border-white shadow-md'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm shrink-0 ${
                            isCompleted
                              ? getGradeStyle(sheet.ratingGrade || 'B')
                              : 'bg-sky-100 text-sky-800'
                          }`}
                        >
                          {isCompleted ? sheet.ratingGrade || 'B' : idx + 1}
                        </div>

                        <div>
                          <div className="flex items-center gap-2 mb-0.5">
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${typeBadge.color}`}
                            >
                              {typeBadge.label}
                            </span>
                          </div>
                          <h4
                            className={`text-xs sm:text-sm font-bold leading-tight ${
                              isCompleted ? 'text-white' : 'text-slate-900'
                            }`}
                          >
                            {lang === 'en' ? (sheet.titleEn || sheet.titleTh) : sheet.titleTh}
                          </h4>
                          {isCompleted && (
                            <p className="text-[11px] text-emerald-200 mt-0.5 flex items-center gap-2">
                              <span>{lang === 'th' ? '✓ สำเร็จแล้ว' : '✓ Completed'}</span>
                              <span>•</span>
                              <span>⭐ {sheet.starsEarned} {lang === 'th' ? 'ดาว' : 'stars'}</span>
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Action Button */}
                      <button
                        onClick={() =>
                          onStartWorksheet(
                            sheet.moduleId,
                            sheet.level as DifficultyLevel,
                            activeWeeklyPack.id,
                            sheet.sheetId
                          )
                        }
                        className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all active:scale-95 flex items-center gap-1.5 cursor-pointer shrink-0 ${
                          isCompleted
                            ? 'bg-white/15 hover:bg-white/25 text-white border border-white/20'
                            : 'bg-gradient-to-r from-sky-600 to-indigo-600 hover:brightness-105 text-white shadow-md'
                        }`}
                      >
                        {isCompleted ? (
                          <>
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>{lang === 'th' ? 'ทำซ้ำ' : 'Retry'}</span>
                          </>
                        ) : (
                          <>
                            <Play className="w-3.5 h-3.5 fill-white" />
                            <span>{lang === 'th' ? 'เริ่มทำ' : 'Start'}</span>
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Weekly Pack All Completed Celebration */}
              {activeWeeklyPack.completionPercentage === 100 && (
                <div className="mt-5 p-4 bg-gradient-to-r from-amber-400/20 via-emerald-400/20 to-teal-400/20 border border-amber-300/40 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-3 animate-fade-in">
                  <div className="flex items-center gap-2.5">
                    <span className="text-2xl">🎉</span>
                    <div>
                      <h4 className="text-sm font-black text-amber-200">
                        {lang === 'th' ? 'ยอดเยี่ยม! ทำครบทุกใบงานในสัปดาห์นี้แล้ว' : 'Week Completed!'}
                      </h4>
                      <p className="text-xs text-sky-100">
                        {lang === 'th'
                          ? 'คุณได้รับเหรียญเกียรติยศประจำสัปดาห์ พร้อมปลดล็อกสัปดาห์ถัดไป'
                          : 'You earned the weekly trophy and unlocked next week.'}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={handleStartNextWeek}
                    className="w-full sm:w-auto px-4 py-2.5 bg-gradient-to-r from-amber-400 to-yellow-300 hover:from-amber-300 hover:to-yellow-200 text-slate-950 font-black text-xs rounded-xl shadow-md transition-all active:scale-95 cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap"
                  >
                    <span>🚀</span>
                    <span>{lang === 'th' ? 'เริ่มสัปดาห์ถัดไป ➔' : 'Start Next Week ➔'}</span>
                  </button>
                </div>
              )}
            </div>

            <div className="absolute -right-10 -bottom-10 w-44 h-44 bg-sky-400/10 rounded-full blur-2xl pointer-events-none" />
          </section>
        ) : (
          <div className="p-8 text-center bg-white rounded-3xl border border-slate-200 text-slate-400 text-xs">
            {lang === 'th' ? 'กำลังจัดเตรียมชุดใบงานประจำสัปดาห์...' : 'Preparing weekly worksheet pack...'}
          </div>
        )}

        {/* SECTION 2: COMPLETED WORKSHEETS HISTORY */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <History className="w-4 h-4 text-sky-600" />
              <span>{lang === 'th' ? 'ประวัติใบงานที่สำเร็จแล้ว' : 'Completed Worksheets History'}</span>
            </h3>
            {completedHistory && completedHistory.length > 0 && (
              <span className="text-xs text-slate-500 font-semibold">
                {completedHistory.length} {lang === 'th' ? 'ชุด' : 'sets'}
              </span>
            )}
          </div>

          {completedHistory && completedHistory.length > 0 ? (
            <div className="flex flex-col gap-2.5 max-h-56 overflow-y-auto pr-1">
              {completedHistory.map((item, idx) => {
                const durationMin = Math.floor((item.totalDurationSeconds || 0) / 60);
                const durationSec = (item.totalDurationSeconds || 0) % 60;
                const formattedTime = `${durationMin}:${durationSec.toString().padStart(2, '0')}`;
                const dateStr = item.completedAt
                  ? new Date(item.completedAt).toLocaleDateString(lang === 'th' ? 'th-TH' : 'en-US')
                  : '';

                return (
                  <div
                    key={item.id || `comp_${idx}`}
                    className="p-3.5 bg-white rounded-2xl border border-slate-200/90 shadow-2xs flex items-center justify-between hover:border-sky-300 transition-all"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-11 h-11 rounded-xl flex items-center justify-center text-lg shadow-sm shrink-0 ${getGradeStyle(
                          item.ratingGrade || 'C'
                        )}`}
                      >
                        {item.ratingGrade || 'C'}
                      </div>
                      <div>
                        <h4 className="text-xs sm:text-sm font-bold text-slate-900 leading-tight">
                          {getLocalizedWorksheetTitle(item, lang)}
                        </h4>
                        <div className="flex items-center gap-2.5 mt-1 text-[11px] text-slate-500 font-medium">
                          <span className="flex items-center gap-0.5 text-amber-600">
                            <Star className="w-3 h-3 fill-amber-400 text-amber-500" />
                            {item.starsEarned} {lang === 'th' ? 'ดาว' : 'stars'}
                          </span>
                          <span>•</span>
                          <span>{item.correctCount}/5 {lang === 'th' ? 'ถูกต้อง' : 'correct'}</span>
                          <span>•</span>
                          <span className="flex items-center gap-0.5">
                            <Clock className="w-3 h-3 text-slate-400" />
                            {formattedTime}
                          </span>
                          {dateStr && (
                            <>
                              <span>•</span>
                              <span>{dateStr}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() =>
                        onStartWorksheet(
                          item.moduleId,
                          Math.max(1, Math.min(4, item.level)) as DifficultyLevel
                        )
                      }
                      className="px-2.5 py-1.5 bg-slate-50 hover:bg-sky-50 text-sky-700 font-bold text-xs rounded-xl border border-slate-200 hover:border-sky-200 transition-all active:scale-95 flex items-center gap-1 cursor-pointer"
                      title="ทำชุดนี้ซ้ำ"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">{lang === 'th' ? 'ทำซ้ำ' : 'Retry'}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="p-4 bg-white rounded-2xl border border-dashed border-slate-300 text-center text-slate-400 text-xs">
              <Award className="w-8 h-8 text-slate-300 mx-auto mb-1.5" />
              <p className="font-semibold text-slate-600">
                {lang === 'th' ? 'ยังไม่มีประวัติใบงานที่สำเร็จ' : 'No completed worksheets yet'}
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                {lang === 'th'
                  ? 'เริ่มทำใบงานชุดแรกในภารกิจประจำสัปดาห์ด้านบนเพื่อสะสมเกรด S, A, B และดาวความแม่นยำ!'
                  : 'Start your weekly worksheets above to earn Grade S, A, B and stars!'}
              </p>
            </div>
          )}
        </section>
      </main>

      {/* Admin Weekly Pack Management Modal */}
      <WeeklyPackAdminModal
        isOpen={isAdminPackModalOpen}
        onClose={() => setIsAdminPackModalOpen(false)}
        activePack={activeWeeklyPack}
      />
    </div>
  );
};
