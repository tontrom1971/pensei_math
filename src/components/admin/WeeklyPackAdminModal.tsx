import React, { useState, useEffect } from 'react';
import { IWeeklyWorksheetPack, IWeeklyWorksheetItem } from '../../core/db/isolatedDb';
import { moduleRegistry } from '../../core/registry/ModuleRegistry';
import { DifficultyLevel } from '../../core/contracts/IMathModule';
import { WeeklyCurriculumEngine } from '../../core/progression/WeeklyCurriculumEngine';
import {
  X,
  Calendar,
  Sparkles,
  CheckCircle2,
  RotateCcw,
  Save,
  ShieldCheck,
  AlertCircle
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface WeeklyPackAdminModalProps {
  isOpen: boolean;
  onClose: () => void;
  activePack?: IWeeklyWorksheetPack | null;
  onPackUpdated?: () => void;
}

export const WeeklyPackAdminModal: React.FC<WeeklyPackAdminModalProps> = ({
  isOpen,
  onClose,
  activePack,
  onPackUpdated
}) => {
  const allModules = moduleRegistry.getAll();
  const [worksheets, setWorksheets] = useState<IWeeklyWorksheetItem[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (activePack?.worksheets) {
      setWorksheets(JSON.parse(JSON.stringify(activePack.worksheets)));
    }
  }, [activePack]);

  if (!isOpen || !activePack) return null;

  const handleModuleChange = (index: number, newModuleId: string) => {
    const updated = [...worksheets];
    const mod = moduleRegistry.get(newModuleId);
    updated[index].moduleId = newModuleId;
    updated[index].titleTh = `${updated[index].titleTh.split(':')[0]}: ${mod?.name || newModuleId} (ระดับ ${updated[index].level})`;
    setWorksheets(updated);
  };

  const handleLevelChange = (index: number, newLevel: number) => {
    const updated = [...worksheets];
    const mod = moduleRegistry.get(updated[index].moduleId);
    updated[index].level = newLevel as DifficultyLevel;
    updated[index].titleTh = `${updated[index].titleTh.split(':')[0]}: ${mod?.name || updated[index].moduleId} (ระดับ ${newLevel})`;
    setWorksheets(updated);
  };

  const handleSaveOverride = async () => {
    setIsSaving(true);
    await WeeklyCurriculumEngine.overridePack(activePack.id, worksheets, 'Admin');
    setIsSaving(false);
    setSuccessMsg('บันทึกการปรับปรุงใบงานเรียบร้อยแล้ว');
    confetti({ particleCount: 50, spread: 60 });
    setTimeout(() => setSuccessMsg(null), 3000);
    if (onPackUpdated) onPackUpdated();
  };

  const handleApprove = async () => {
    setIsSaving(true);
    await WeeklyCurriculumEngine.approvePack(activePack.id, 'Admin');
    setIsSaving(false);
    setSuccessMsg('อนุมัติชุดใบงานเรียบร้อยแล้ว');
    confetti({ particleCount: 50, spread: 60 });
    setTimeout(() => setSuccessMsg(null), 3000);
    if (onPackUpdated) onPackUpdated();
  };

  const handleRegenerate = async () => {
    if (window.confirm('คุณต้องการให้ระบบวิเคราะห์จุดอ่อนล่าสุดและสร้างชุดใบงานใหม่สำหรับสัปดาห์นี้ใช่หรือไม่?')) {
      setIsSaving(true);
      await WeeklyCurriculumEngine.regeneratePack(activePack.id);
      setIsSaving(false);
      setSuccessMsg('สร้างชุดใบงานสัปดาห์ใหม่สำเร็จ');
      confetti({ particleCount: 70, spread: 80 });
      setTimeout(() => setSuccessMsg(null), 3000);
      if (onPackUpdated) onPackUpdated();
    }
  };

  const getSheetTypeBadge = (type: string) => {
    switch (type) {
      case 'remediation':
        return { label: '🛠️ ซ่อมแซมจุดอ่อน (สูตร 2:3)', color: 'bg-amber-100 text-amber-800 border-amber-300' };
      case 'core':
        return { label: '📚 ทักษะหลักประจำระดับ', color: 'bg-sky-100 text-sky-800 border-sky-300' };
      case 'review':
        return { label: '🔄 ทบทวนผสมผสาน (Spaced Review)', color: 'bg-emerald-100 text-emerald-800 border-emerald-300' };
      case 'challenge':
        return { label: '🏆 ท้าทายประจำสัปดาห์ (Boss Sheet)', color: 'bg-purple-100 text-purple-800 border-purple-300' };
      default:
        return { label: '📝 ใบงาน', color: 'bg-slate-100 text-slate-800 border-slate-300' };
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-fade-in">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 max-w-lg w-full overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-slate-900 to-indigo-950 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center font-bold">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm sm:text-base leading-tight">
                จัดการชุดใบงานประจำสัปดาห์ (Admin)
              </h3>
              <p className="text-[11px] text-slate-300 mt-0.5">
                {activePack.weekLabelTh} • ผู้เรียน: {activePack.userId}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors text-slate-300 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 overflow-y-auto flex flex-col gap-4">
          {/* Status Overview Card */}
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between text-xs">
            <div>
              <span className="text-slate-400 block text-[11px]">สถานะการอนุมัติ:</span>
              <span className="font-bold flex items-center gap-1 mt-0.5">
                {activePack.approvalStatus === 'auto_approved' ? (
                  <span className="text-emerald-700 bg-emerald-100 border border-emerald-300 px-2 py-0.5 rounded-full text-[10px]">
                    🤖 อนุมัติอัตโนมัติ (AI Engine)
                  </span>
                ) : activePack.approvalStatus === 'admin_approved' ? (
                  <span className="text-sky-700 bg-sky-100 border border-sky-300 px-2 py-0.5 rounded-full text-[10px]">
                    ✅ แอดมินอนุมัติแล้ว ({activePack.approvedBy || 'Admin'})
                  </span>
                ) : (
                  <span className="text-amber-700 bg-amber-100 border border-amber-300 px-2 py-0.5 rounded-full text-[10px]">
                    ⏳ รอแอดมินอนุมัติ
                  </span>
                )}
              </span>
            </div>

            <div className="text-right">
              <span className="text-slate-400 block text-[11px]">ความคืบหน้ารวม:</span>
              <span className="font-bold text-slate-800 text-sm">
                {activePack.completionPercentage}% ({activePack.worksheets.filter((w) => w.status === 'completed').length}/
                {activePack.worksheets.length} ใบงาน)
              </span>
            </div>
          </div>

          {/* Success Message Banner */}
          {successMsg && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs font-semibold flex items-center gap-2 animate-fade-in">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* List of 4 Worksheets with Admin Override Dropdowns */}
          <div className="flex flex-col gap-3">
            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              รายการใบงานในสัปดาห์ (สามารถสลับปรับเปลี่ยนได้):
            </h4>

            {worksheets.map((sheet, idx) => {
              const badge = getSheetTypeBadge(sheet.sheetType);

              return (
                <div
                  key={sheet.sheetId || `sheet_${idx}`}
                  className="p-3.5 bg-white border border-slate-200 rounded-2xl shadow-2xs flex flex-col gap-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${badge.color}`}>
                      {badge.label}
                    </span>
                    <span className="text-[11px] font-semibold text-slate-500">
                      {sheet.status === 'completed' ? (
                        <span className="text-emerald-600 font-bold">
                          ✓ สำเร็จแล้ว ({sheet.ratingGrade} ⭐ {sheet.starsEarned})
                        </span>
                      ) : (
                        <span className="text-slate-400">ยังไม่เริ่ม</span>
                      )}
                    </span>
                  </div>

                  {/* Module and Level Selectors */}
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 block mb-1">
                        บทเรียนคณิตศาสตร์:
                      </label>
                      <select
                        value={sheet.moduleId}
                        onChange={(e) => handleModuleChange(idx, e.target.value)}
                        className="w-full text-xs font-semibold p-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-sky-400 focus:outline-none"
                      >
                        {allModules.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-slate-500 block mb-1">
                        ระดับความยาก (1-4):
                      </label>
                      <select
                        value={sheet.level}
                        onChange={(e) => handleLevelChange(idx, parseInt(e.target.value, 10))}
                        className="w-full text-xs font-semibold p-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-sky-400 focus:outline-none"
                      >
                        <option value={1}>ระดับ 1: พื้นฐาน</option>
                        <option value={2}>ระดับ 2: ปานกลาง</option>
                        <option value={3}>ระดับ 3: ท้าทาย</option>
                        <option value={4}>ระดับ 4: ขั้นสูง</option>
                      </select>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2">
          <button
            onClick={handleRegenerate}
            disabled={isSaving}
            className="px-3.5 py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer active:scale-95"
            title="ให้ AI วิเคราะห์จุดบกพร่องล่าสุดและสร้างชุดสัปดาห์ใหม่"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>สร้างชุดใหม่ (Re-generate)</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={handleApprove}
              disabled={isSaving}
              className="px-3.5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shadow-sm active:scale-95"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>อนุมัติทันที</span>
            </button>

            <button
              onClick={handleSaveOverride}
              disabled={isSaving}
              className="px-4 py-2.5 bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shadow-sm active:scale-95"
            >
              <Save className="w-4 h-4" />
              <span>{isSaving ? 'กำลังบันทึก...' : 'บันทึกการแก้ไข'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
