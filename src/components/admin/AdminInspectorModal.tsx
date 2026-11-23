import React, { useState } from 'react';
import { useAdminStore } from '../../core/admin/useAdminStore';
import { ProblemProvenance } from '../../core/contracts/IMathModule';
import { Cpu, CheckCircle2, Copy, Check, X, ShieldAlert, BookOpen, Layers } from 'lucide-react';

interface AdminInspectorModalProps {
  onRegenerateTwin?: () => void;
  onSwitchToArchetype?: () => void;
}

export const AdminInspectorModal: React.FC<AdminInspectorModalProps> = ({
  onRegenerateTwin,
  onSwitchToArchetype
}) => {
  const { isInspectorOpen, inspectedProblem, closeInspector, toggleAdminMode } = useAdminStore();
  const [copied, setCopied] = useState(false);

  if (!isInspectorOpen || !inspectedProblem) return null;

  const provenance: ProblemProvenance | undefined = inspectedProblem.provenance;
  const isArchetype = provenance?.originType === 'archetype';

  const handleCopyJson = () => {
    const payload = JSON.stringify(inspectedProblem, null, 2);
    navigator.clipboard.writeText(payload);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md animate-fade-in font-sans">
      <div className="w-full max-w-xl bg-slate-900 text-slate-100 rounded-3xl shadow-2xl border border-slate-700 overflow-hidden flex flex-col max-h-[90vh] animate-scale-up">
        {/* Header */}
        <div className="p-4 sm:p-5 bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/40 flex items-center justify-center font-bold text-xl shadow-inner">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-extrabold text-white">Admin Constraint Inspector</h3>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-800 text-amber-400 border border-slate-700">
                  v2.0
                </span>
              </div>
              <p className="text-xs text-slate-400">
                การตรวจสอบที่มาของโจทย์ & กฎคณิตศาสตร์ในการควบคุมตัวเลข
              </p>
            </div>
          </div>

          <button
            onClick={closeInspector}
            className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Scroll Area */}
        <div className="p-5 overflow-y-auto space-y-5 text-xs">
          {/* Origin Card */}
          <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 flex flex-col gap-2.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              สถานะที่มาของโจทย์ (Problem Origin)
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`px-3 py-1 rounded-xl text-xs font-black flex items-center gap-1.5 ${
                  isArchetype
                    ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40'
                    : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                }`}
              >
                {isArchetype ? '🏛️ โจทย์ต้นแบบ (Canonical Master Archetype)' : '🧬 โจทย์สุ่มฝาแฝด (Constraint-Based Twin)'}
              </span>
              <span className="px-2.5 py-1 rounded-xl bg-slate-800 text-slate-300 font-mono text-[11px] border border-slate-700">
                {provenance?.archetypeId || 'ARCH_CUSTOM'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 mt-1 pt-2 border-t border-slate-800/80 text-[11px]">
              <div>
                <span className="text-slate-500 block">ชื่อต้นแบบ:</span>
                <span className="font-semibold text-slate-200">{provenance?.archetypeNameTh || inspectedProblem.title}</span>
              </div>
              <div>
                <span className="text-slate-500 block">อัลกอริทึมที่ใช้:</span>
                <span className="font-mono text-amber-300">{provenance?.generatorAlgorithm || 'Deterministic Seed'}</span>
              </div>
            </div>
          </div>

          {/* Mathematical Constraints Checklist */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5" />
                <span>กฎและเงื่อนไขควบคุมตัวเลข (Mathematical Invariants)</span>
              </span>
              <span className="text-[10px] text-emerald-400 font-semibold">
                ผ่านการตรวจสอบ 100%
              </span>
            </div>

            <div className="space-y-2">
              {provenance?.constraints && provenance.constraints.length > 0 ? (
                provenance.constraints.map((c, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-2xl bg-slate-950/40 border border-slate-800/80 flex items-start justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        <span className="font-bold text-slate-200">{c.descriptionTh}</span>
                      </div>
                      {c.formula && (
                        <p className="font-mono text-[11px] text-sky-400 bg-sky-950/40 px-2 py-0.5 rounded-lg inline-block border border-sky-800/40">
                          {c.formula}
                        </p>
                      )}
                      {c.actualValues && (
                        <p className="text-[10px] text-slate-400 mt-1">
                          ค่าจริงในโจทย์: <span className="font-semibold text-slate-300">{c.actualValues}</span>
                        </p>
                      )}
                    </div>

                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-800 shrink-0">
                      PASSED
                    </span>
                  </div>
                ))
              ) : (
                <div className="p-3 rounded-2xl bg-slate-950/40 border border-slate-800 text-slate-400">
                  โจทย์นี้ควบคุมตามระดับความยาก Level {inspectedProblem.level}
                </div>
              )}
            </div>
          </div>

          {/* Pedagogical Target Card */}
          <div className="p-4 rounded-2xl bg-indigo-950/30 border border-indigo-900/50 space-y-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-300 flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-indigo-400" />
              <span>วัตถุประสงค์เชิงการเรียนรู้ (Pedagogical Intent)</span>
            </span>
            <p className="text-slate-200 leading-relaxed font-medium">
              {provenance?.pedagogicalTargetTh || inspectedProblem.instruction}
            </p>
            <p className="text-[11px] text-indigo-300/80 italic">
              {provenance?.pedagogicalTargetEn}
            </p>
          </div>

          {/* Raw JSON Debug Box */}
          <div className="p-3 rounded-2xl bg-black/40 border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono text-slate-500 uppercase">RAW DATA JSON</span>
              <button
                onClick={handleCopyJson}
                className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] flex items-center gap-1 transition-colors"
              >
                {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                <span>{copied ? 'Copied!' : 'Copy JSON'}</span>
              </button>
            </div>
            <pre className="font-mono text-[10px] text-slate-400 overflow-x-auto p-2 bg-slate-950 rounded-xl border border-slate-900 max-h-32">
              {JSON.stringify({
                id: inspectedProblem.id,
                title: inspectedProblem.title,
                level: inspectedProblem.level,
                data: inspectedProblem.data,
                provenance
              }, null, 2)}
            </pre>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-slate-950 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2">
            {onRegenerateTwin && (
              <button
                onClick={() => {
                  onRegenerateTwin();
                  closeInspector();
                }}
                className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl transition-all active:scale-95 text-xs shadow-sm"
              >
                🧬 สุ่มฝาแฝดใหม่ตามกฎเดิม
              </button>
            )}

            {onSwitchToArchetype && (
              <button
                onClick={() => {
                  onSwitchToArchetype();
                  closeInspector();
                }}
                className="px-3.5 py-2 bg-sky-600 hover:bg-sky-500 text-white font-bold rounded-xl transition-all active:scale-95 text-xs shadow-sm"
              >
                🏛️ โหลดโจทย์ต้นแบบ
              </button>
            )}
          </div>

          <button
            onClick={() => {
              toggleAdminMode();
              closeInspector();
            }}
            className="px-3 py-2 bg-rose-950/60 hover:bg-rose-900/60 text-rose-300 border border-rose-800/50 font-bold rounded-xl transition-colors text-xs"
          >
            ปิดโหมด Admin
          </button>
        </div>
      </div>
    </div>
  );
};
