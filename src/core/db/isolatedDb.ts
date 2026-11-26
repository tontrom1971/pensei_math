import Dexie, { type Table } from 'dexie';
import { IWordProblemArchetype } from '../contracts/IMathModule';
import { IExamSetRecord, IAdvanceProblemRecord } from '../problems/advanceProblemTypes';

/**
 * STRICT DATABASE ISOLATION NOTICE:
 * This database is strictly isolated for Pensei Math (pensei_math_local_v1).
 * It runs exclusively client-side in the user's browser IndexedDB.
 * Under NO circumstances should this connect to or interact with 'vocab_game' or 'penseiapp.com'.
 */

export interface ICompletedProblem {
  id?: number;
  problemId: string;
  moduleId: string;
  level: number;
  isCorrect: boolean;
  attemptsCount: number;
  durationSeconds: number;
  completedAt: Date;
}

export interface ICompletedWorksheet {
  id?: number;
  worksheetTitle: string;
  moduleId: string;
  level: number;
  totalQuestions: number;
  correctCount: number;
  totalDurationSeconds: number;
  starsEarned: number;
  ratingGrade: 'S' | 'A' | 'B' | 'C';
  completedAt: Date;
}

export interface IUserProgress {
  id: string; // moduleId e.g. 'multiplication'
  totalCompleted: number;
  totalCorrect: number;
  starsCount: number;
  currentStreak: number;
  bestStreak: number;
  lastPlayedAt: Date;
}

export interface IBadge {
  id: string; // e.g. 'first_win', 'streak_5', 'speed_demon'
  title: string;
  description: string;
  icon: string;
  unlockedAt: Date | null;
}

export interface IUserSettings {
  id: string; // 'current_user'
  soundEnabled: boolean;
  voiceEnabled: boolean;
  vibrationEnabled: boolean;
  theme: 'light' | 'dark';
  studentName: string;
}

export interface ICognitiveEvent {
  id?: number;
  sessionId: string;
  problemId: string;
  moduleId: string;
  stepKey: string;
  expectedValue: string;
  finalEnteredValue: string;
  keystrokeHistory?: string;
  hesitationMs: number;
  totalDurationMs: number;
  backspaceCount: number;
  isCorrect: boolean;
  cognitiveErrorCode?: string;
  confidenceScore?: number;
  factorA?: number;
  factorB?: number;
  timestamp: Date;
  isSynced?: boolean;
}

export interface IStudentMisconception {
  id?: number;
  bugCode: string;
  domain: string;
  titleTh: string;
  titleEn: string;
  descriptionTh: string;
  descriptionEn?: string;
  adviceTh: string;
  adviceEn?: string;
  exampleTh: string;
  exampleEn?: string;
  occurrenceCount: number;
  remediatedCount: number;
  severity: 'low' | 'medium' | 'high' | 'critical';
  status: 'active' | 'improving' | 'resolved';
  firstDetectedAt: Date;
  lastDetectedAt: Date;
}

export interface IFluencyEntry {
  factorPair: string; // e.g. "7x8"
  factorA: number;
  factorB: number;
  avgHesitationMs: number;
  totalAttempts: number;
  correctAttempts: number;
  status: 'mastered' | 'hesitant' | 'struggling' | 'untested';
  lastTestedAt: Date;
}

export interface IWeeklyWorksheetItem {
  sheetId: string;
  titleTh: string;
  titleEn: string;
  moduleId: string;
  level: number;
  sheetType: 'remediation' | 'core' | 'review' | 'challenge';
  remediationBugCode?: string;
  status: 'not_started' | 'in_progress' | 'completed';
  ratingGrade?: 'S' | 'A' | 'B' | 'C';
  starsEarned?: number;
  durationSeconds?: number;
  completedAt?: Date;
}

export interface IWeeklyWorksheetPack {
  id: string; // e.g. "wp_usr_default_w1_20261121"
  userId: string;
  weekNumber: number; // 1, 2, 3...
  weekLabelTh: string; // "สัปดาห์ที่ 1 (17 พ.ย. - 23 พ.ย.)"
  weekLabelEn?: string; // "Week 1 (17 Nov - 23 Nov)"
  startDate: Date;
  endDate: Date;
  status: 'active' | 'completed' | 'archived';
  approvalStatus: 'auto_approved' | 'admin_approved' | 'pending_review';
  approvedBy?: string;
  approvedAt?: Date;
  worksheets: IWeeklyWorksheetItem[];
  totalStarsEarned: number;
  completionPercentage: number;
  createdAt: Date;
  updatedAt: Date;
}

export class PenseiMathDatabase extends Dexie {
  completedProblems!: Table<ICompletedProblem, number>;
  completedWorksheets!: Table<ICompletedWorksheet, number>;
  userProgress!: Table<IUserProgress, string>;
  badges!: Table<IBadge, string>;
  userSettings!: Table<IUserSettings, string>;
  cognitiveEvents!: Table<ICognitiveEvent, number>;
  studentMisconceptions!: Table<IStudentMisconception, number>;
  fluencyMatrix!: Table<IFluencyEntry, string>;
  weeklyWorksheetPacks!: Table<IWeeklyWorksheetPack, string>;
  wordProblemArchetypes!: Table<IWordProblemArchetype, string>;
  advanceExamSets!: Table<IExamSetRecord, string>;
  advanceProblems!: Table<IAdvanceProblemRecord, string>;

  constructor() {
    super('pensei_math_local_v1');
    this.version(2).stores({
      completedProblems: '++id, problemId, moduleId, level, completedAt',
      completedWorksheets: '++id, moduleId, level, completedAt',
      userProgress: 'id, starsCount, currentStreak',
      badges: 'id, unlockedAt',
      userSettings: 'id'
    });

    this.version(3).stores({
      cognitiveEvents: '++id, sessionId, moduleId, problemId, isCorrect, cognitiveErrorCode, timestamp, isSynced',
      studentMisconceptions: '++id, bugCode, domain, status, lastDetectedAt',
      fluencyMatrix: 'factorPair, factorA, factorB, status, lastTestedAt'
    });

    this.version(4).stores({
      weeklyWorksheetPacks: 'id, userId, weekNumber, status, approvalStatus, createdAt'
    });

    this.version(5).stores({
      wordProblemArchetypes: 'archetypeId, moduleId, gradeLevel, difficultyLevel, ipstIndicator, problemCategory'
    });

    this.version(6).stores({
      advanceExamSets: 'setId, sourceInstitution, curriculumTrack, sessionType, examDate',
      advanceProblems: 'id, setId, orderInSet, patternId, difficulty, *tags'
    });
  }
}

export const mathDb = new PenseiMathDatabase();

// Pre-populate default badges
export async function initializeBadges() {
  const count = await mathDb.badges.count();
  if (count === 0) {
    await mathDb.badges.bulkAdd([
      {
        id: 'first_win',
        title: 'ก้าวแรกสู่อัจฉริยะ',
        description: 'แก้โจทย์ข้อแรกได้สำเร็จ',
        icon: '🌟',
        unlockedAt: null
      },
      {
        id: 'streak_5',
        title: 'ไฟติดเครื่องแรง (Streak 5)',
        description: 'ตอบถูกติดต่อกัน 5 ข้อโดยไม่ผิดเลย',
        icon: '🔥',
        unlockedAt: null
      },
      {
        id: 'speed_master',
        title: 'สปีดมาสเตอร์',
        description: 'ทำโจทย์เสร็จสมบูรณ์ภายในเวลาไม่เกิน 25 วินาที',
        icon: '⚡',
        unlockedAt: null
      },
      {
        id: 'worksheet_ace',
        title: 'เซียนใบงาน 100%',
        description: 'ทำชุดใบงาน 5 ข้อได้คะแนนเต็ม 100%',
        icon: '👑',
        unlockedAt: null
      },
      {
        id: 'math_explorer',
        title: 'นักสำรวจคณิตศาสตร์',
        description: 'ฝึกทำครบทั้ง 4 บทเรียน (คูณ, หาร, เศษส่วน, ทศนิยม)',
        icon: '🏆',
        unlockedAt: null
      }
    ]);
  }
}

// Pre-populate default IPST Word Problem Archetypes into IndexedDB
export async function initializeWordProblemArchetypes() {
  try {
    const { IPST_WORD_PROBLEM_CATALOG } = await import('../wordproblem/ipstWordProblemCatalog');
    await mathDb.wordProblemArchetypes.bulkPut(IPST_WORD_PROBLEM_CATALOG);
  } catch (err) {
    console.warn('[DB] Failed to pre-populate word problem archetypes:', err);
  }
}
