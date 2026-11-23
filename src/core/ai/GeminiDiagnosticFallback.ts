import { DiagnosisResult } from '../diagnostics/PerfectDiagnosticEngine';

export interface GeminiFallbackRequest {
  problemTitle: string;
  moduleId: string;
  currentStepDescription: string;
  expectedValue: string;
  actualInput: string;
  hesitationMs?: number;
}

export class GeminiDiagnosticFallback {
  private static apiKey: string =
    (typeof import.meta !== 'undefined' && (import.meta as any).env?.VITE_GEMINI_API_KEY) ||
    'AIzaSyDpc_tXU6x-y7SDhI9DL4ijny2zdswcHLw';

  static setApiKey(key: string) {
    this.apiKey = key;
  }

  static hasApiKey(): boolean {
    return Boolean(this.apiKey && this.apiKey.trim().length > 5);
  }

  /**
   * Invokes Gemini Flash API to perform deep cognitive reasoning on unclassified math bugs.
   */
  static async analyzeError(req: GeminiFallbackRequest): Promise<DiagnosisResult | null> {
    if (!this.hasApiKey()) {
      return null;
    }

    const prompt = `You are an expert elementary mathematics cognitive diagnostic system.
A child made an error on an interactive math problem. Analyze their input to diagnose the psychological or conceptual root cause.

Context:
- Module: ${req.moduleId}
- Problem: ${req.problemTitle}
- Current Step: ${req.currentStepDescription}
- Expected Correct Value: "${req.expectedValue}"
- Student's Erroneous Input: "${req.actualInput}"
- Hesitation Time: ${req.hesitationMs ? `${req.hesitationMs} ms` : 'unknown'}

Respond strictly in valid JSON matching this schema:
{
  "bugCode": "GEMINI_COGNITIVE_REASONING",
  "confidence": 0.85,
  "titleTh": "ชื่อข้อผิดพลาดภาษาไทย (สั้น กระชับ)",
  "titleEn": "English Error Title",
  "descriptionTh": "คำอธิบายว่าทำไมเด็กถึงคิดเช่นนั้น",
  "descriptionEn": "Cognitive explanation of why the child made this choice",
  "remediationAdviceTh": "คำแนะนำสำหรับผู้ปกครอง/ครูเพื่อซ่อมแซมจุดอ่อนนี้",
  "remediationAdviceEn": "Remediation advice for parents/educators",
  "didacticHintTh": "คำใบ้เชิงแนวคิดให้เด็ก (ห้ามบอกคำตอบเป็นตัวเลขตรงๆ)",
  "didacticHintEn": "Conceptual hint for child (never reveal the direct answer digit)"
}`;

    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${this.apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: 'application/json' }
          })
        }
      );

      if (!response.ok) {
        console.warn('Gemini API call failed:', response.statusText);
        return null;
      }

      const data = await response.json();
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!rawText) return null;

      const parsed = JSON.parse(rawText);

      // Asynchronously stage candidate for teacher/admin curation (non-blocking)
      this.stageCandidate(req, parsed).catch(() => {});

      return {
        bugCode: parsed.bugCode || 'GEMINI_AI_DIAGNOSIS',
        confidence: parsed.confidence || 0.85,
        isDeterministic: false,
        titleTh: parsed.titleTh || 'ข้อวินิจฉัยจากระบบอัจฉริยะ',
        titleEn: parsed.titleEn || 'AI Cognitive Diagnosis',
        descriptionTh: parsed.descriptionTh || '',
        descriptionEn: parsed.descriptionEn || '',
        remediationAdviceTh: parsed.remediationAdviceTh || '',
        remediationAdviceEn: parsed.remediationAdviceEn || '',
        didacticHintTh: parsed.didacticHintTh || 'ลองทบทวนดูอีกครั้งนะ',
        didacticHintEn: parsed.didacticHintEn || 'Try reviewing your steps once more',
        contextData: { ...req, aiGenerated: true }
      };
    } catch (err) {
      console.warn('Gemini diagnostic fallback error:', err);
      return null;
    }
  }

  private static async stageCandidate(
    req: GeminiFallbackRequest,
    parsed: any
  ): Promise<void> {
    try {
      await fetch('/api/telemetry/ai-candidate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          candidateCode: parsed.bugCode || `CAND_${req.moduleId.toUpperCase()}_${Date.now().toString(36)}`,
          moduleId: req.moduleId,
          problemContext: `${req.problemTitle} (${req.currentStepDescription})`,
          expectedValue: req.expectedValue,
          studentEnteredValue: req.actualInput,
          aiTitleTh: parsed.titleTh || 'ข้อวินิจฉัยจาก AI',
          aiDescriptionTh: parsed.descriptionTh || '',
          aiRemediationAdviceTh: parsed.remediationAdviceTh || '',
          aiDidacticHintTh: parsed.didacticHintTh || '',
          confidenceScore: parsed.confidence || 0.85
        })
      });
    } catch (err) {
      console.warn('[GeminiDiagnosticFallback] Failed to stage candidate:', err);
    }
  }
}
