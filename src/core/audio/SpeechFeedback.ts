class SpeechFeedbackEngine {
  public enabled: boolean = true;
  private voice: SpeechSynthesisVoice | null = null;

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.onvoiceschanged = () => {
        const voices = window.speechSynthesis.getVoices();
        // Try finding Thai voice
        this.voice = voices.find((v) => v.lang.startsWith('th')) || null;
      };
    }
  }

  speak(text: string) {
    if (!this.enabled || typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    window.speechSynthesis.cancel(); // Stop prior speech
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'th-TH';
    utter.rate = 1.05;
    utter.pitch = 1.1;
    if (this.voice) {
      utter.voice = this.voice;
    }
    window.speechSynthesis.speak(utter);
  }

  praiseCorrect() {
    const praises = ['ถูกต้องครับ!', 'เก่งมาก!', 'ยอดเยี่ยมเลย!', 'สุดยอดครับ!', 'ถูกต้องแล้ว'];
    const p = praises[Math.floor(Math.random() * praises.length)];
    this.speak(p);
  }

  praiseComplete() {
    const completes = [
      'ยินดีด้วยครับ ผ่านข้อนี้แล้ว!',
      'ทำสำเร็จแล้ว เก่งมากๆ เลยครับ!',
      'สุดยอดฝีมือ คำนวณถูกต้องครบถ้วน'
    ];
    const c = completes[Math.floor(Math.random() * completes.length)];
    this.speak(c);
  }
}

export const speechFeedback = new SpeechFeedbackEngine();
