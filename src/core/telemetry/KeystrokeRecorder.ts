export interface KeystrokeEvent {
  key: string;
  timestamp: number;
  relativeMs: number;
}

export interface StepTelemetry {
  stepId: string;
  startTime: number;
  firstKeystrokeMs: number | null;
  totalDurationMs: number;
  backspaceCount: number;
  keystrokeCount: number;
  inputHistory: KeystrokeEvent[];
}

export class KeystrokeRecorder {
  private stepStartTime: number = 0;
  private firstKeystrokeTime: number | null = null;
  private currentStepId: string = '';
  private backspaceCount: number = 0;
  private inputHistory: KeystrokeEvent[] = [];

  startStep(stepId: string) {
    this.currentStepId = stepId;
    this.stepStartTime = performance.now();
    this.firstKeystrokeTime = null;
    this.backspaceCount = 0;
    this.inputHistory = [];
  }

  recordKey(key: string) {
    const now = performance.now();
    if (this.firstKeystrokeTime === null) {
      this.firstKeystrokeTime = now;
    }

    if (key === 'Backspace' || key === 'DEL') {
      this.backspaceCount++;
    }

    this.inputHistory.push({
      key,
      timestamp: now,
      relativeMs: Math.round(now - this.stepStartTime)
    });
  }

  endStep(): StepTelemetry {
    const now = performance.now();
    const firstKeystrokeMs = this.firstKeystrokeTime !== null 
      ? Math.round(this.firstKeystrokeTime - this.stepStartTime) 
      : null;
    const totalDurationMs = Math.round(now - this.stepStartTime);

    return {
      stepId: this.currentStepId,
      startTime: this.stepStartTime,
      firstKeystrokeMs,
      totalDurationMs,
      backspaceCount: this.backspaceCount,
      keystrokeCount: this.inputHistory.length,
      inputHistory: [...this.inputHistory]
    };
  }
}

export const keystrokeRecorder = new KeystrokeRecorder();
