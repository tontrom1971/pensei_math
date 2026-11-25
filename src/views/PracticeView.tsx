import React, { useState, useEffect } from 'react';
import { useMathGameStore } from '../core/state/useMathGameStore';
import { moduleRegistry } from '../core/registry/ModuleRegistry';
import { UniversalKeypad } from '../core/keypad/UniversalKeypad';
import { soundEffects } from '../core/audio/SoundEffects';
import { keystrokeRecorder } from '../core/telemetry/KeystrokeRecorder';
import { cognitiveTelemetry } from '../core/telemetry/CognitiveTelemetryService';
import { PerfectDiagnosticEngine, DiagnosisResult } from '../core/diagnostics/PerfectDiagnosticEngine';
import { SmartDiagnosticHelpModal } from '../components/hints/SmartDiagnosticHelpModal';
import { ConstraintEngine } from '../core/generator/ConstraintEngine';
import { AdminBadgeOverlay } from '../components/admin/AdminBadgeOverlay';
import { AdminInspectorModal } from '../components/admin/AdminInspectorModal';
import { useI18n } from '../core/i18n/useI18n';
import { LanguageToggle } from '../components/common/LanguageToggle';
import {
  ArrowLeft,
  Lightbulb,
  Volume2,
  VolumeX,
  RotateCcw,
  Star,
  ArrowRight
} from 'lucide-react';

interface PracticeViewProps {
  onBack: () => void;
}

export const PracticeView: React.FC<PracticeViewProps> = ({ onBack }) => {
  const { lang, t } = useI18n();
  const {
    activeModuleId,
    currentLevel,
    currentProblem,
    currentState,
    activeCellId,
    isShaking,
    feedbackMessage,
    isComplete,
    soundEnabled,
    setProblem,
    setActiveCell,
    setFeedback,
    toggleSound,
    triggerShake,
    updateState,
    handleProblemComplete
  } = useMathGameStore();

  const [hasMadeError, setHasMadeError] = useState(false);
  const [currentDiagnosis, setCurrentDiagnosis] = useState<DiagnosisResult | null>(null);
  const [isHelpModalOpen, setIsHelpModalOpen] = useState(false);

  const mod = moduleRegistry.get(activeModuleId);

  const loadProblemWithProvenance = (preferType: 'archetype' | 'twin_variant' = 'twin_variant') => {
    if (!mod) return;
    const { data, provenance } = ConstraintEngine.generate(activeModuleId, currentLevel, preferType);
    const prob = mod.generateProblem(currentLevel, data);
    prob.provenance = provenance;
    setProblem(prob);
    setHasMadeError(false);
    setCurrentDiagnosis(null);
    setIsHelpModalOpen(false);
    keystrokeRecorder.startStep('init');
  };

  // Generate problem on mount or level change
  useEffect(() => {
    loadProblemWithProvenance('twin_variant');
  }, [activeModuleId, currentLevel]);

  // Restart telemetry when active step advances
  useEffect(() => {
    if (currentState) {
      const stepId = `step_${currentState.activeStepIndex}`;
      keystrokeRecorder.startStep(stepId);
    }
  }, [currentState?.activeStepIndex]);

  if (!mod || !currentProblem || !currentState) {
    return <div className="p-6 text-center text-slate-500">{lang === 'th' ? 'กำลังโหลดบทเรียน...' : 'Loading module...'}</div>;
  }

  const handleKeyPress = (digit: string) => {
    if (isComplete) return;

    if (activeModuleId.startsWith('wp_')) {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: digit, bubbles: true }));
      return;
    }

    keystrokeRecorder.recordKey(digit);

    const result = mod.validateStep(currentProblem, currentState, {
      key: digit,
      cellId: activeCellId || undefined
    });

    if (result.isValid) {
      soundEffects.playStepCorrect();
      updateState(result.nextState);
      setFeedback(null);
      setCurrentDiagnosis(null); // Clear error on correct answer

      const currentStep = currentState.steps?.[currentState.activeStepIndex];
      const telemetry = keystrokeRecorder.endStep();
      cognitiveTelemetry.recordStepEvent({
        moduleId: activeModuleId,
        problemId: currentProblem.id,
        stepKey: `step_${currentState.activeStepIndex ?? 0}`,
        expectedValue: currentStep?.expectedValue || currentProblem.finalAnswer?.toString() || '',
        enteredValue: digit,
        isCorrect: true,
        telemetry,
        factorA: (currentProblem.data as any)?.num1 ?? (currentProblem.data as any)?.factors?.[0],
        factorB: (currentProblem.data as any)?.num2 ?? (currentProblem.data as any)?.factors?.[1],
        exampleContext: `${(currentProblem as any).displayEquation || currentProblem.title || currentProblem.id}`
      });

      if (result.isComplete) {
        handleProblemComplete(!hasMadeError);
      }
    } else {
      soundEffects.playError();
      triggerShake();
      setHasMadeError(true);

      // Perform Perfect Cognitive Error Diagnosis
      const currentStep = currentState.steps?.[currentState.activeStepIndex];
      const telemetry = keystrokeRecorder.endStep();

      const diagnosis = PerfectDiagnosticEngine.diagnose({
        moduleId: activeModuleId,
        expectedValue: currentStep?.expectedValue || currentProblem.finalAnswer?.toString() || '',
        actualInput: digit,
        stepContext: currentStep,
        telemetry
      });

      cognitiveTelemetry.recordStepEvent({
        moduleId: activeModuleId,
        problemId: currentProblem.id,
        stepKey: `step_${currentState.activeStepIndex ?? 0}`,
        expectedValue: currentStep?.expectedValue || currentProblem.finalAnswer?.toString() || '',
        enteredValue: digit,
        isCorrect: false,
        telemetry,
        diagnosis,
        factorA: (currentProblem.data as any)?.num1 ?? (currentProblem.data as any)?.factors?.[0],
        factorB: (currentProblem.data as any)?.num2 ?? (currentProblem.data as any)?.factors?.[1],
        exampleContext: `${(currentProblem as any).displayEquation || currentProblem.title || currentProblem.id}`
      });

      setCurrentDiagnosis(diagnosis);
      setFeedback(result.errorMessage || (lang === 'th' ? 'ยังไม่ถูกต้องนะ ลองตรวจดูอีกครั้ง' : 'Not quite. Check again!'));
    }
  };

  const handleNextProblem = () => {
    const nextProb = mod.generateProblem(currentLevel);
    setProblem(nextProb);
    setHasMadeError(false);
    setCurrentDiagnosis(null);
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 text-slate-800">
      {/* Top Practice Navigation Bar */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200/80 px-4 py-2.5 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <button
            onClick={onBack}
            className="w-9 h-9 flex items-center justify-center rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h2 className="text-sm font-bold text-slate-900 leading-tight">
              {lang === 'th' ? mod.name : (mod.nameEn || mod.shortNameEn || mod.id)}
            </h2>
            <span className="text-[11px] font-medium text-sky-600 bg-sky-50 px-2 py-0.5 rounded-full border border-sky-100">
              {lang === 'th' ? `ระดับ ${currentLevel}` : `Level ${currentLevel}`}
            </span>
          </div>
        </div>

        {/* Action Controls & Language Toggle */}
        <div className="flex items-center gap-2">
          {/* Sound Toggle */}
          <button
            onClick={toggleSound}
            className="w-9 h-9 flex items-center justify-center rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 text-sky-600" /> : <VolumeX className="w-4 h-4 text-slate-400" />}
          </button>

          {/* Reset Question Button */}
          <button
            onClick={handleNextProblem}
            className="w-9 h-9 flex items-center justify-center rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors"
            title={lang === 'th' ? 'เปลี่ยนโจทย์ใหม่' : 'New Problem'}
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <LanguageToggle />
        </div>
      </header>

      {/* Main Board Area */}
      <main className="flex-1 flex flex-col justify-center items-center p-3 sm:p-4 overflow-y-auto">
        {/* Admin HUD Overlay (Visible only when Admin Mode is ON) */}
        <AdminBadgeOverlay
          problem={currentProblem}
          onRegenerateTwin={() => loadProblemWithProvenance('twin_variant')}
          onSwitchToArchetype={() => loadProblemWithProvenance('archetype')}
        />

        {/* On-demand Smart Help Button Banner (Appears on error, child clicks to open modal) */}
        {currentDiagnosis && (
          <div className="w-full max-w-sm mb-3 animate-bounce">
            <button
              onClick={() => setIsHelpModalOpen(true)}
              className="w-full py-2.5 px-4 bg-gradient-to-r from-amber-400 to-orange-400 hover:from-amber-500 hover:to-orange-500 text-white font-bold text-sm rounded-2xl shadow-md flex items-center justify-center gap-2 transition-transform active:scale-95"
            >
              <Lightbulb className="w-4 h-4 fill-white" />
              <span>{lang === 'th' ? 'ขอตัวช่วย 💡 (คลิ๊กเพื่อดูแนวคิด)' : 'Need a Hint? 💡 (Click for insight)'}</span>
            </button>
          </div>
        )}

        {/* Error Feedback Message Toast */}
        {feedbackMessage && !currentDiagnosis && (
          <div className="w-full max-w-sm mb-2 py-1.5 px-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-center text-xs font-semibold animate-shake">
            {feedbackMessage}
          </div>
        )}

        {/* The Interactive Math Board */}
        <div className="w-full flex justify-center">
          {mod.renderBoard({
            problem: currentProblem,
            currentState,
            activeCellId,
            isShaking,
            onCellClick: (cellId) => setActiveCell(cellId)
          })}
        </div>
      </main>

      {/* Keypad or Completion Action Bar */}
      <footer className="sticky bottom-0 z-20">
        {isComplete ? (
          <div className="w-full max-w-sm mx-auto p-4 bg-white/95 backdrop-blur-md border border-slate-200 rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col items-center animate-pop">
            <div className="flex items-center gap-1.5 text-amber-500 mb-1">
              <Star className="w-6 h-6 fill-amber-400" />
              <Star className="w-8 h-8 fill-amber-400" />
              <Star className="w-6 h-6 fill-amber-400" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-0.5">
              {lang === 'th' ? 'ยอดเยี่ยมมาก!' : 'Great Job!'}
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              {hasMadeError
                ? (lang === 'th' ? 'เก่งมากที่พยายามจนแก้ได้สำเร็จ!' : 'Well done persevering through to the finish!')
                : (lang === 'th' ? 'ทำถูกต้องสมบูรณ์แบบโดยไม่ผิดเลย!' : 'Perfect solution without any mistakes!')}
            </p>
            <button
              onClick={handleNextProblem}
              className="w-full py-3 bg-gradient-to-r from-sky-600 to-blue-700 hover:from-sky-500 hover:to-blue-600 text-white font-bold text-sm rounded-2xl shadow-lg transition-all active:scale-95 flex items-center justify-center gap-2"
            >
              <span>{lang === 'th' ? 'ข้อถัดไป' : 'Next Problem'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <UniversalKeypad
            onKeyPress={handleKeyPress}
            onBackspace={() => handleKeyPress('Backspace')}
            extraKeys={
              activeModuleId === 'decimals' || activeModuleId === 'wp_decimals'
                ? [{ key: '.', label: '.', color: 'text-violet-700 bg-violet-50 border-violet-200 hover:bg-violet-100' }]
                : activeModuleId === 'fractions' || activeModuleId === 'wp_fractions'
                ? [{ key: 'NEXT_FIELD', label: lang === 'th' ? 'ถัดไป ➔' : 'Next ➔', color: 'text-amber-700 bg-amber-50 border-amber-200 hover:bg-amber-100' }]
                : []
            }
            accessoryKeys={
              activeModuleId === 'decimals' || activeModuleId === 'wp_decimals'
                ? [{ key: 'NEXT_FIELD', label: lang === 'th' ? 'ถัดไป ➔' : 'Next ➔', color: 'text-violet-700 bg-violet-50 border-violet-200 hover:bg-violet-100' }]
                : []
            }
          />
        )}
      </footer>

      {/* On-Demand Cognitive Diagnostic Help Modal */}
      <SmartDiagnosticHelpModal
        isOpen={isHelpModalOpen}
        diagnosis={currentDiagnosis}
        onClose={() => setIsHelpModalOpen(false)}
        lang={lang}
      />

      {/* Admin Constraint Inspector Modal */}
      <AdminInspectorModal
        onRegenerateTwin={() => loadProblemWithProvenance('twin_variant')}
        onSwitchToArchetype={() => loadProblemWithProvenance('archetype')}
      />
    </div>
  );
};
