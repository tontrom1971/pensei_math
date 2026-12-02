import React, { useState, useEffect } from 'react';
import { HomeView } from './views/HomeView';
import { WorksheetListView } from './views/WorksheetListView';
import { PracticeView } from './views/PracticeView';
import { WorksheetSessionView } from './views/WorksheetSessionView';
import { ProgressView } from './views/ProgressView';
import { PretestView } from './views/PretestView';
import { PlacementReportView } from './views/PlacementReportView';
import { StudentDataLogView } from './views/StudentDataLogView';
import { WordProblemPracticeView } from './views/WordProblemPracticeView';
import { ChulabhornExamView } from './views/ChulabhornExamView';
import { useMathGameStore } from './core/state/useMathGameStore';
import { DifficultyLevel } from './core/contracts/IMathModule';
import { PretestPlacementResult, ComprehensivePretestEngine } from './core/pretest/ComprehensivePretestEngine';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { initializeWordProblemArchetypes } from './core/db/isolatedDb';

type AppView =
  | 'chulabhorn-exam'
  | 'home'
  | 'worksheets'
  | 'practice'
  | 'worksheet-session'
  | 'progress'
  | 'pretest'
  | 'placement-report'
  | 'datalog'
  | 'word-problems';

export const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<AppView>('home');
  const [selectedModuleId, setSelectedModuleId] = useState<string>('multiplication');
  const [selectedLevel, setSelectedLevel] = useState<DifficultyLevel>(1);
  const [currentWeeklyPackId, setCurrentWeeklyPackId] = useState<string | undefined>(undefined);
  const [currentWeeklySheetId, setCurrentWeeklySheetId] = useState<string | undefined>(undefined);
  const [pretestResult, setPretestResult] = useState<PretestPlacementResult | null>(() => {
    try {
      const saved = localStorage.getItem('pensei_math_placement');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [uiMode, setUiMode] = useState<'serious' | 'monster'>('serious');

  const { setActiveModule, setLevel } = useMathGameStore();

  useEffect(() => {
    initializeWordProblemArchetypes();

    const handleHash = () => {
      const hash = window.location.hash.toLowerCase();
      if (hash.includes('chulabhorn')) setCurrentView('chulabhorn-exam');
      else if (hash.includes('word-problems')) setCurrentView('word-problems');
      else if (hash.includes('worksheets')) setCurrentView('worksheets');
      else if (hash.includes('pretest')) setCurrentView('pretest');
      else if (hash.includes('placement')) setCurrentView('placement-report');
      else if (hash.includes('datalog')) setCurrentView('datalog');
      else if (hash.includes('progress')) setCurrentView('progress');
      else if (hash === '#/home') setCurrentView('home');
      else if (hash === '' || hash === '#' || hash === '#/') setCurrentView('home');
    };
    handleHash();
    window.addEventListener('hashchange', handleHash);
    return () => window.removeEventListener('hashchange', handleHash);
  }, []);

  const handleSelectLearnModule = (moduleId: string) => {
    setSelectedModuleId(moduleId);
    setActiveModule(moduleId);
    setSelectedLevel(1);
    setLevel(1);
    setCurrentView('practice');
  };

  const handleOpenWorksheetsHub = () => {
    setCurrentView('worksheets');
  };

  const handleSelectModule = (moduleId: string) => {
    setSelectedModuleId(moduleId);
    setActiveModule(moduleId);
    setCurrentView('worksheets');
  };

  const handleSelectLevel = (level: DifficultyLevel) => {
    setLevel(level);
    setSelectedLevel(level);
    setCurrentView('practice');
  };

  const handleStartWorksheet = (level: DifficultyLevel) => {
    setSelectedLevel(level);
    setCurrentView('worksheet-session');
  };

  const handlePretestComplete = (result: PretestPlacementResult) => {
    setPretestResult(result);
    try {
      localStorage.setItem('pensei_math_placement', JSON.stringify(result));
    } catch {}
    setCurrentView('placement-report');
  };

  const handleStartFromPlacement = (moduleId: string, level: number, chosenUiMode: 'serious' | 'monster') => {
    setUiMode(chosenUiMode);
    setSelectedModuleId(moduleId);
    setActiveModule(moduleId);
    const validLevel = (Math.max(1, Math.min(4, level))) as DifficultyLevel;
    setSelectedLevel(validLevel);
    setLevel(validLevel);
    setCurrentView('practice');
  };

  return (
    <ErrorBoundary>
      <div className={`min-h-screen font-sans text-slate-900 ${
        uiMode === 'monster' ? 'bg-indigo-950/5' : 'bg-slate-50'
      }`}>
        {currentView === 'chulabhorn-exam' && (
        <ChulabhornExamView
          onBackToNormalHub={() => setCurrentView('home')}
        />
      )}

      {currentView === 'home' && (
          <HomeView
            pretestResult={pretestResult}
            onSelectModule={handleSelectModule}
            onSelectLearnModule={handleSelectLearnModule}
            onOpenWorksheetsHub={handleOpenWorksheetsHub}
            onOpenProgress={() => setCurrentView('progress')}
            onOpenPretest={() => setCurrentView('pretest')}
            onOpenPlacementReport={() => setCurrentView('placement-report')}
            onStartRecommendedWorksheet={(moduleId, level) => {
              setSelectedModuleId(moduleId);
              setActiveModule(moduleId);
              const validLevel = Math.max(1, Math.min(4, level)) as DifficultyLevel;
              setSelectedLevel(validLevel);
              setLevel(validLevel);
              setCurrentView('worksheet-session');
            }}
            onOpenDatalog={() => setCurrentView('datalog')}
            onOpenWordProblems={() => setCurrentView('word-problems')}
            onOpenChulabhorn={() => setCurrentView('chulabhorn-exam')}
          />
        )}

        {currentView === 'word-problems' && (
          <WordProblemPracticeView
            onBack={() => setCurrentView('home')}
          />
        )}

        {currentView === 'pretest' && (
          <PretestView
            onComplete={handlePretestComplete}
            onBack={() => setCurrentView('home')}
          />
        )}

        {currentView === 'placement-report' && (
          <PlacementReportView
            result={pretestResult || ComprehensivePretestEngine.evaluate([])}
            onStartWorksheet={(moduleId, level, chosenUiMode) => {
              setUiMode(chosenUiMode);
              setSelectedModuleId(moduleId);
              setActiveModule(moduleId);
              const validLevel = Math.max(1, Math.min(4, level)) as DifficultyLevel;
              setSelectedLevel(validLevel);
              setLevel(validLevel);
              setCurrentView('worksheet-session');
            }}
            onStartPractice={(moduleId, level, chosenUiMode) => {
              setUiMode(chosenUiMode);
              setSelectedModuleId(moduleId);
              setActiveModule(moduleId);
              const validLevel = Math.max(1, Math.min(4, level)) as DifficultyLevel;
              setSelectedLevel(validLevel);
              setLevel(validLevel);
              setCurrentView('practice');
            }}
            onViewWorksheetsList={(moduleId) => {
              setSelectedModuleId(moduleId);
              setActiveModule(moduleId);
              setCurrentView('worksheets');
            }}
            onHome={() => setCurrentView('home')}
          />
        )}

      {currentView === 'datalog' && (
        <StudentDataLogView
          onBack={() => setCurrentView('home')}
        />
      )}

      {currentView === 'worksheets' && (
        <WorksheetListView
          pretestResult={pretestResult}
          initialModuleId={selectedModuleId}
          onBack={() => setCurrentView('home')}
          onStartWorksheet={(moduleId, level, weeklyPackId, weeklySheetId) => {
            setSelectedModuleId(moduleId);
            setActiveModule(moduleId);
            const validLevel = Math.max(1, Math.min(4, level)) as DifficultyLevel;
            setSelectedLevel(validLevel);
            setLevel(validLevel);
            setCurrentWeeklyPackId(weeklyPackId);
            setCurrentWeeklySheetId(weeklySheetId);
            setCurrentView('worksheet-session');
          }}
          onSelectPracticeModule={(moduleId, level) => {
            setSelectedModuleId(moduleId);
            setActiveModule(moduleId);
            const validLevel = Math.max(1, Math.min(4, level)) as DifficultyLevel;
            setSelectedLevel(validLevel);
            setLevel(validLevel);
            setCurrentView('practice');
          }}
        />
      )}

      {currentView === 'practice' && (
        <PracticeView
          onBack={() => setCurrentView('home')}
        />
      )}

      {currentView === 'worksheet-session' && (
        <WorksheetSessionView
          moduleId={selectedModuleId}
          level={selectedLevel}
          weeklyPackId={currentWeeklyPackId}
          weeklySheetId={currentWeeklySheetId}
          onBack={() => setCurrentView('worksheets')}
        />
      )}

      {currentView === 'progress' && (
        <ProgressView
          onBack={() => setCurrentView('home')}
        />
      )}
    </div>
  </ErrorBoundary>
  );
};

export default App;
