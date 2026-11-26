import { mathDb } from '../db/isolatedDb';
import { IExamPackBundle, IExamSetRecord, IAdvanceProblemRecord } from './advanceProblemTypes';
import defaultPack from '../../data/examPacks/pcshs_2569_nov25.pack.json';

const API_BASE = '/api/advance';

export class AdvanceProblemRepository {
  /**
   * Fetch all published exam sets from MySQL API, falling back to Dexie / bundled pack if offline.
   */
  static async getExamSets(): Promise<IExamSetRecord[]> {
    try {
      const res = await fetch(`${API_BASE}/sets`);
      if (res.ok) {
        const data = await res.json();
        if (data.success && Array.isArray(data.sets) && data.sets.length > 0) {
          await mathDb.advanceExamSets.bulkPut(data.sets).catch(() => {});
          return data.sets;
        }
      }
    } catch {
      // Offline or MySQL server not started yet -> fallback to Dexie / bundled pack
    }

    const cached = await mathDb.advanceExamSets.toArray().catch(() => []);
    if (cached.length > 0) return cached;

    const fallbackSet = (defaultPack as IExamPackBundle).examSet;
    return [{ ...fallbackSet, problemCount: (defaultPack as IExamPackBundle).problems.length }];
  }

  /**
   * Fetch problems for a given setId (or filter by patternId / difficulty) from MySQL API,
   * with automatic Dexie / bundled pack fallback.
   */
  static async getProblems(filters: {
    setId?: string;
    patternId?: string;
    difficulty?: number;
    search?: string;
  }): Promise<IAdvanceProblemRecord[]> {
    try {
      const params = new URLSearchParams();
      if (filters.setId) params.set('setId', filters.setId);
      if (filters.patternId && filters.patternId !== 'all') params.set('patternId', filters.patternId);
      if (filters.difficulty) params.set('difficulty', String(filters.difficulty));
      if (filters.search) params.set('search', filters.search);

      const res = await fetch(`${API_BASE}/problems?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        if (data.success && Array.isArray(data.problems) && data.problems.length > 0) {
          await mathDb.advanceProblems.bulkPut(data.problems).catch(() => {});
          return data.problems;
        }
      }
    } catch {
      // Fallback below
    }

    let list = await mathDb.advanceProblems.toArray().catch(() => []);
    if (list.length === 0) {
      list = (defaultPack as IExamPackBundle).problems;
    }

    return list
      .filter((p) => {
        if (filters.setId && filters.setId !== 'all' && p.setId !== filters.setId) return false;
        if (filters.patternId && filters.patternId !== 'all' && p.patternId !== filters.patternId) return false;
        if (filters.difficulty && p.difficulty !== filters.difficulty) return false;
        if (filters.search) {
          const q = filters.search.toLowerCase();
          if (!p.questionTh.toLowerCase().includes(q) && !p.topicTh.toLowerCase().includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => a.orderInSet - b.orderInSet);
  }

  /**
   * Local-Only: Ingest an AI-generated JSON Pack into XAMPP MySQL.
   */
  static async ingestExamPack(bundle: IExamPackBundle): Promise<{ success: boolean; setId?: string; problemCount?: number; errors?: string[]; error?: string }> {
    const res = await fetch(`${API_BASE}/ingest-pack`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(bundle),
    });
    const data = await res.json();
    if (res.ok && data.success) {
      await mathDb.advanceExamSets.put(bundle.examSet).catch(() => {});
      await mathDb.advanceProblems.bulkPut(bundle.problems).catch(() => {});
    }
    return data;
  }

  /**
   * Persist student attempt to MySQL.
   */
  static async saveAttempt(payload: {
    userId?: number;
    problemId: string;
    isMirror?: boolean;
    selectedChoiceIndex?: number | null;
    numericAnswerEntered?: string | null;
    isCorrect: boolean;
    stepProgress?: Record<number, string>;
  }): Promise<void> {
    try {
      await fetch(`${API_BASE}/attempts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
    } catch {
      // Ignore offline attempt sync error
    }
  }

  static getSqlPatchUrl(setId?: string): string {
    return `${API_BASE}/export-patch${setId ? `?setId=${encodeURIComponent(setId)}` : ''}`;
  }
}
