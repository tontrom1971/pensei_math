import { mathDb, ICognitiveEvent, IStudentMisconception, IFluencyEntry } from '../db/isolatedDb';
import { StepTelemetry } from './KeystrokeRecorder';
import { DiagnosisResult } from '../diagnostics/PerfectDiagnosticEngine';

export interface StepEventParams {
  moduleId: string;
  problemId: string;
  stepKey: string;
  expectedValue: string;
  enteredValue: string;
  isCorrect: boolean;
  telemetry: StepTelemetry;
  diagnosis?: DiagnosisResult | null;
  factorA?: number;
  factorB?: number;
  exampleContext?: string;
}

class CognitiveTelemetryService {
  private sessionId: string;
  private syncTimeout: any = null;
  private isSyncing: boolean = false;

  constructor() {
    this.sessionId = `sess_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
  }

  getSessionId(): string {
    return this.sessionId;
  }

  /**
   * Records a user's single step attempt into local IndexedDB immediately,
   * updates the student's aggregate misconception and fluency matrix,
   * and queues an asynchronous background sync to MySQL.
   */
  async recordStepEvent(params: StepEventParams): Promise<void> {
    try {
      const {
        moduleId,
        problemId,
        stepKey,
        expectedValue,
        enteredValue,
        isCorrect,
        telemetry,
        diagnosis,
        factorA,
        factorB,
        exampleContext
      } = params;

      const hesitationMs = telemetry?.firstKeystrokeMs ?? telemetry?.totalDurationMs ?? 2000;
      const totalDurationMs = telemetry?.totalDurationMs ?? 2000;
      const backspaceCount = telemetry?.backspaceCount ?? 0;
      const keystrokeHistory = JSON.stringify(telemetry?.inputHistory ?? []);

      // 1. Insert into local cognitiveEvents stream
      const event: ICognitiveEvent = {
        sessionId: this.sessionId,
        problemId,
        moduleId,
        stepKey,
        expectedValue,
        finalEnteredValue: enteredValue,
        keystrokeHistory,
        hesitationMs,
        totalDurationMs,
        backspaceCount,
        isCorrect,
        cognitiveErrorCode: diagnosis?.bugCode || undefined,
        confidenceScore: diagnosis?.confidence || (isCorrect ? 1.0 : 0.8),
        factorA,
        factorB,
        timestamp: new Date(),
        isSynced: false
      };

      await mathDb.cognitiveEvents.add(event);

      // 2. If an error was diagnosed, update studentMisconceptions table
      if (!isCorrect && diagnosis) {
        await this.recordMisconception(diagnosis, moduleId, exampleContext || `โจทย์ ${problemId} (ขั้นตอน ${stepKey})`);
      }

      // 3. If this step involves a multiplication fact (factorA and factorB), update fluencyMatrix
      if (factorA && factorB && factorA >= 1 && factorA <= 12 && factorB >= 1 && factorB <= 12) {
        await this.updateFluencyEntry(factorA, factorB, isCorrect, hesitationMs);
        if (factorA !== factorB) {
          // Commutative property update
          await this.updateFluencyEntry(factorB, factorA, isCorrect, hesitationMs);
        }
      }

      // 4. Queue debounced server sync (every 3 seconds)
      this.scheduleServerSync();
    } catch (err) {
      console.warn('[CognitiveTelemetryService] Error recording telemetry:', err);
    }
  }

  private async recordMisconception(
    diagnosis: DiagnosisResult,
    domain: string,
    exampleContext: string
  ): Promise<void> {
    try {
      const existing = await mathDb.studentMisconceptions
        .where('bugCode')
        .equals(diagnosis.bugCode)
        .first();

      if (existing && existing.id) {
        await mathDb.studentMisconceptions.update(existing.id, {
          occurrenceCount: existing.occurrenceCount + 1,
          lastDetectedAt: new Date(),
          status: existing.status === 'resolved' ? 'active' : existing.status,
          exampleTh: exampleContext
        });
      } else {
        const newMisconception: IStudentMisconception = {
          bugCode: diagnosis.bugCode,
          domain,
          titleTh: diagnosis.titleTh,
          titleEn: diagnosis.titleEn,
          descriptionTh: diagnosis.descriptionTh,
          descriptionEn: diagnosis.descriptionEn,
          adviceTh: diagnosis.remediationAdviceTh,
          adviceEn: diagnosis.remediationAdviceEn,
          exampleTh: exampleContext,
          occurrenceCount: 1,
          remediatedCount: 0,
          severity: diagnosis.confidence >= 0.9 ? 'high' : 'medium',
          status: 'active',
          firstDetectedAt: new Date(),
          lastDetectedAt: new Date()
        };
        await mathDb.studentMisconceptions.add(newMisconception);
      }
    } catch (err) {
      console.warn('[CognitiveTelemetryService] Error upserting misconception:', err);
    }
  }

  private async updateFluencyEntry(
    factorA: number,
    factorB: number,
    isCorrect: boolean,
    hesitationMs: number
  ): Promise<void> {
    try {
      const factorPair = `${factorA}x${factorB}`;
      const existing = await mathDb.fluencyMatrix.get(factorPair);

      if (existing) {
        const newTotal = existing.totalAttempts + 1;
        const newCorrect = isCorrect ? existing.correctAttempts + 1 : existing.correctAttempts;
        const newAvg = Math.round((existing.avgHesitationMs * existing.totalAttempts + hesitationMs) / newTotal);

        let status: 'mastered' | 'hesitant' | 'struggling' = 'mastered';
        if (!isCorrect || newAvg > 4500) {
          status = 'struggling';
        } else if (newAvg > 2800) {
          status = 'hesitant';
        }

        await mathDb.fluencyMatrix.put({
          factorPair,
          factorA,
          factorB,
          avgHesitationMs: newAvg,
          totalAttempts: newTotal,
          correctAttempts: newCorrect,
          status,
          lastTestedAt: new Date()
        });
      } else {
        let status: 'mastered' | 'hesitant' | 'struggling' = 'mastered';
        if (!isCorrect || hesitationMs > 4500) {
          status = 'struggling';
        } else if (hesitationMs > 2800) {
          status = 'hesitant';
        }

        await mathDb.fluencyMatrix.put({
          factorPair,
          factorA,
          factorB,
          avgHesitationMs: hesitationMs,
          totalAttempts: 1,
          correctAttempts: isCorrect ? 1 : 0,
          status,
          lastTestedAt: new Date()
        });
      }
    } catch (err) {
      console.warn('[CognitiveTelemetryService] Error updating fluency:', err);
    }
  }

  public scheduleServerSync() {
    if (this.syncTimeout) clearTimeout(this.syncTimeout);
    this.syncTimeout = setTimeout(() => {
      this.syncUnsentEvents();
    }, 2500);
  }

  /**
   * Syncs unsent events to backend MySQL API
   */
  async syncUnsentEvents(): Promise<void> {
    if (this.isSyncing) return;
    this.isSyncing = true;

    try {
      const unsent = await mathDb.cognitiveEvents
        .filter(ev => ev.isSynced !== true)
        .limit(40)
        .toArray();

      if (unsent.length === 0) {
        this.isSyncing = false;
        return;
      }

      // Read current logged in user if any from localStorage or anonymous id 1
      const storedUser = localStorage.getItem('pensei_user');
      let userId = 1;
      if (storedUser) {
        try {
          const parsed = JSON.parse(storedUser);
          if (parsed?.id) userId = parsed.id;
        } catch (_) {}
      }

      const payload = {
        userId,
        events: unsent.map(ev => ({
          sessionId: ev.sessionId,
          problemId: ev.problemId,
          moduleId: ev.moduleId,
          stepKey: ev.stepKey,
          expectedValue: ev.expectedValue,
          enteredValue: ev.finalEnteredValue,
          keystrokeHistory: ev.keystrokeHistory,
          hesitationMs: ev.hesitationMs,
          totalDurationMs: ev.totalDurationMs,
          backspaceCount: ev.backspaceCount,
          isCorrect: ev.isCorrect,
          diagnosedBugCode: ev.cognitiveErrorCode,
          confidenceScore: ev.confidenceScore,
          factorA: ev.factorA,
          factorB: ev.factorB
        }))
      };

      const res = await fetch('/api/telemetry/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        const ids = unsent.map(e => e.id).filter((id): id is number => typeof id === 'number');
        for (const id of ids) {
          await mathDb.cognitiveEvents.update(id, { isSynced: true });
        }
      }
    } catch (err) {
      // Quiet fail if offline; events will remain isSynced=false and sync next time
      console.debug('[CognitiveTelemetryService] Sync deferred (offline or server standby)');
    } finally {
      this.isSyncing = false;
    }
  }
}

export const cognitiveTelemetry = new CognitiveTelemetryService();
