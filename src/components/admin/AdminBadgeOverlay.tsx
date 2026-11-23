import React, { useState } from 'react';
import { useAdminStore } from '../../core/admin/useAdminStore';
import { IMathProblem } from '../../core/contracts/IMathModule';
import { AdminQuickUnlockModal } from './AdminQuickUnlockModal';
import { Cpu, Eye, Sparkles } from 'lucide-react';

interface AdminBadgeOverlayProps {
  problem: IMathProblem | null;
  onRegenerateTwin?: () => void;
  onSwitchToArchetype?: () => void;
}

export const AdminBadgeOverlay: React.FC<AdminBadgeOverlayProps> = ({
  problem,
  onRegenerateTwin,
  onSwitchToArchetype
}) => {
  const { isAdminMode, openInspector } = useAdminStore();
  const [isUnlockModalOpen, setIsUnlockModalOpen] = useState(false);

  if (!problem) return null;

  const provenance = problem.provenance;
  const isArchetype = provenance?.originType === 'archetype';

  if (!isAdminMode) {
    return (
      <>
        <div className="w-full max-w-sm sm:max-w-md mx-auto mb-2 px-1 flex justify-center">
          <button
            onClick={() => setIsUnlockModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 rounded-full text-[11px] font-semibold border border-slate-200 transition-all active:scale-95"
            title="คลิกเพื่อปลดล็อกสิทธิ์แอดมิน (ใส่ ADMIN2026)"
          >
            <Cpu className="w-3 h-3 text-slate-400" />
            <span>🛠️ สิทธิ์แอดมิน: ดูที่มาของโจทย์ & อัลกอริทึม</span>
            <span className="text-[10px] text-amber-600 bg-amber-50 px-1.5 rounded-full border border-amber-200 font-mono">
              ADMIN2026
            </span>
          </button>
        </div>

        <AdminQuickUnlockModal
          isOpen={isUnlockModalOpen}
          onClose={() => setIsUnlockModalOpen(false)}
          onSuccess={() => {
            if (problem) openInspector(problem);
          }}
        />
      </>
    );
  }

  return (
    <div className="w-full max-w-sm sm:max-w-md mx-auto mb-2 px-1">
      <div
        onClick={() => openInspector(problem)}
        className="cursor-pointer group flex items-center justify-between p-2 px-3 bg-slate-900/95 hover:bg-slate-950 backdrop-blur-md text-white rounded-2xl shadow-xl border border-slate-700 transition-all active:scale-[0.98] ring-1 ring-amber-500/30"
        title="คลิกเพื่อเปิด Admin Constraint Inspector"
      >
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1 text-[11px] font-black uppercase tracking-wider text-amber-400 bg-amber-950/90 px-2 py-0.5 rounded-lg border border-amber-500/50">
            <Cpu className="w-3 h-3 text-amber-400" />
            ADMIN
          </span>

          <span
            className={`text-xs font-bold px-2 py-0.5 rounded-lg flex items-center gap-1 shadow-sm ${
              isArchetype
                ? 'bg-sky-950 text-sky-300 border border-sky-500/50'
                : 'bg-emerald-950 text-emerald-300 border border-emerald-500/50'
            }`}
          >
            {isArchetype ? '🏛️ โจทย์ต้นแบบ (ตายตัว)' : '🧬 สุ่มฝาแฝด (อัลกอริทึม)'}
          </span>
        </div>

        <div className="flex items-center gap-2 text-[11px] font-mono text-slate-300 group-hover:text-amber-300 transition-colors">
          <span className="truncate max-w-[120px] font-semibold text-slate-200">
            {provenance?.ruleId || problem.id}
          </span>
          <span className="text-amber-400 font-bold flex items-center gap-0.5 bg-amber-950/60 px-2 py-0.5 rounded-lg border border-amber-600/40">
            <Eye className="w-3 h-3" />
            <span>ส่องดูที่มา</span>
          </span>
        </div>
      </div>
    </div>
  );
};
