import { create } from 'zustand';
import { IMathProblem, DifficultyLevel } from '../contracts/IMathModule';
import { soundEffects } from '../audio/SoundEffects';
import { mathDb } from '../db/isolatedDb';
import confetti from 'canvas-confetti';

interface MathGameState {
  activeModuleId: string;
  currentLevel: DifficultyLevel;
  currentProblem: IMathProblem | null;
  currentState: any;
  activeCellId: string | null;
  isShaking: boolean;
  feedbackMessage: string | null;
  hintVisible: boolean;
  isComplete: boolean;
  sessionStars: number;
  streak: number;
  soundEnabled: boolean;
  startTime: number;

  // Actions
  setActiveModule: (moduleId: string) => void;
  setLevel: (level: DifficultyLevel) => void;
  setProblem: (problem: IMathProblem) => void;
  setActiveCell: (cellId: string | null) => void;
  setFeedback: (msg: string | null) => void;
  toggleHint: () => void;
  toggleSound: () => void;
  triggerShake: () => void;
  updateState: (newState: any) => void;
  handleProblemComplete: (isFirstTry: boolean) => void;
}

export const useMathGameStore = create<MathGameState>((set, get) => ({
  activeModuleId: 'multiplication',
  currentLevel: 1,
  currentProblem: null,
  currentState: null,
  activeCellId: null,
  isShaking: false,
  feedbackMessage: null,
  hintVisible: false,
  isComplete: false,
  sessionStars: 0,
  streak: 0,
  soundEnabled: true,
  startTime: Date.now(),

  setActiveModule: (moduleId) => set({ activeModuleId: moduleId }),
  setLevel: (level) => set({ currentLevel: level }),
  setProblem: (problem) =>
    set({
      currentProblem: problem,
      currentState: problem.initialState,
      activeCellId: null,
      feedbackMessage: null,
      hintVisible: false,
      isComplete: false,
      startTime: Date.now()
    }),
  setActiveCell: (cellId) => set({ activeCellId: cellId }),
  setFeedback: (msg) => set({ feedbackMessage: msg }),
  toggleHint: () => set((state) => ({ hintVisible: !state.hintVisible })),
  toggleSound: () => {
    const nextVal = !get().soundEnabled;
    soundEffects.enabled = nextVal;
    set({ soundEnabled: nextVal });
  },
  triggerShake: () => {
    set({ isShaking: true });
    setTimeout(() => set({ isShaking: false }), 400);
  },
  updateState: (newState) => set({ currentState: newState }),

  handleProblemComplete: async (isFirstTry: boolean) => {
    const { currentProblem, currentLevel, activeModuleId, streak, sessionStars, startTime } = get();
    soundEffects.playCompleteFanfare();
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 }
    });

    const earnedStars = isFirstTry ? 3 : 1;
    const newStreak = isFirstTry ? streak + 1 : 0;
    const duration = Math.round((Date.now() - startTime) / 1000);

    set({
      isComplete: true,
      sessionStars: sessionStars + earnedStars,
      streak: newStreak
    });

    // Record progress to isolated Dexie DB
    if (currentProblem) {
      await mathDb.completedProblems.add({
        problemId: currentProblem.id,
        moduleId: activeModuleId,
        level: currentLevel,
        isCorrect: isFirstTry,
        attemptsCount: isFirstTry ? 1 : 2,
        durationSeconds: duration,
        completedAt: new Date()
      });

      const prog = await mathDb.userProgress.get(activeModuleId);
      if (prog) {
        await mathDb.userProgress.put({
          ...prog,
          totalCompleted: prog.totalCompleted + 1,
          totalCorrect: isFirstTry ? prog.totalCorrect + 1 : prog.totalCorrect,
          starsCount: prog.starsCount + earnedStars,
          currentStreak: newStreak,
          bestStreak: Math.max(prog.bestStreak, newStreak),
          lastPlayedAt: new Date()
        });
      } else {
        await mathDb.userProgress.put({
          id: activeModuleId,
          totalCompleted: 1,
          totalCorrect: isFirstTry ? 1 : 0,
          starsCount: earnedStars,
          currentStreak: newStreak,
          bestStreak: newStreak,
          lastPlayedAt: new Date()
        });
      }
    }
  }
}));
