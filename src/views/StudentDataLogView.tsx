import React, { useState, useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { mathDb, ICognitiveEvent, IStudentMisconception, IFluencyEntry } from '../core/db/isolatedDb';
import { useI18n } from '../core/i18n/useI18n';
import { LanguageToggle } from '../components/common/LanguageToggle';
import { useAdminStore } from '../core/admin/useAdminStore';
import { soundEffects } from '../core/audio/SoundEffects';
import { BUG_REMEDIATION_MAP } from '../core/progression/InterleavedWorksheetEngine';
import {
  Cpu,
  Lock,
  KeyRound,
  CheckCircle2,
  AlertTriangle,
  Lightbulb,
  Clock,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Copy,
  Check,
  Download,
  BookOpen,
  ArrowRight,
  ShieldCheck,
  TrendingUp,
  BarChart2,
  RefreshCw,
  Eye,
  Activity,
  Bot,
  Edit3,
  X,
  CheckCheck,
  BookmarkPlus
} from 'lucide-react';
import { ResetHistoryConfirmModal } from '../components/admin/ResetHistoryConfirmModal';
import confetti from 'canvas-confetti';

interface StudentDataLogViewProps {
  onBack: () => void;
}

export const StudentDataLogView: React.FC<StudentDataLogViewProps> = ({ onBack }) => {
  const { lang } = useI18n();
  const { isAdminMode, verifyAndUnlock } = useAdminStore();

  // Navigation tabs: 'insights', 'times_table', 'telemetry', 'ai_curation'
  const [activeTab, setActiveTab] = useState<'insights' | 'times_table' | 'telemetry' | 'ai_curation'>('insights');
  const [selectedCell, setSelectedCell] = useState<{ f1: number; f2: number } | null>(null);
  const [showFullHeatmap, setShowFullHeatmap] = useState(false);
  const [adminCodeInput, setAdminCodeInput] = useState('');
  const [adminError, setAdminError] = useState(false);
  const [jsonCopied, setJsonCopied] = useState(false);
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);

  // Toggle between real live database data vs sample demo data
  const [viewMode, setViewMode] = useState<'live' | 'demo'>('live');

  // AI Didactic Curation State
  const [aiCandidates, setAiCandidates] = useState<any[]>([]);
  const [approvedDynamicBugs, setApprovedDynamicBugs] = useState<any[]>([]);
  const [editingCandidate, setEditingCandidate] = useState<any | null>(null);
  const [editForm, setEditForm] = useState({
    titleTh: '',
    descriptionTh: '',
    remediationAdviceTh: '',
    didacticHintTh: ''
  });
  const [curationLoading, setCurationLoading] = useState(false);
  const [curationActionMsg, setCurationActionMsg] = useState<string | null>(null);

  // Fetch candidates from server
  const fetchAiCandidates = async () => {
    try {
      const res = await fetch('http://localhost:3001/api/admin/ai-candidates');
      if (res.ok) {
        const data = await res.json();
        setAiCandidates(data.candidates || []);
      }
      const resAppr = await fetch('http://localhost:3001/api/telemetry/approved-bugs');
      if (resAppr.ok) {
        const dataAppr = await resAppr.json();
        setApprovedDynamicBugs(dataAppr.bugs || []);
      }
    } catch (err) {
      console.warn('Failed to fetch AI candidates:', err);
    }
  };

  React.useEffect(() => {
    if (isAdminMode) {
      fetchAiCandidates();
    }
  }, [isAdminMode, activeTab]);

  // ==========================================
  // REAL-TIME REACTIVE LIVE QUERIES FROM INDEXEDDB
  // ==========================================
  const completedProblems = useLiveQuery(() => mathDb.completedProblems.toArray(), []);
  const completedWorksheets = useLiveQuery(() => mathDb.completedWorksheets.toArray(), []);
  const realMisconceptions = useLiveQuery(() => mathDb.studentMisconceptions.toArray(), []);
  const realFluencyEntries = useLiveQuery(() => mathDb.fluencyMatrix.toArray(), []);
  const realRecentEvents = useLiveQuery(
    () => mathDb.cognitiveEvents.orderBy('timestamp').reverse().limit(50).toArray(),
    []
  );

  const hasRealData = Boolean(
    (completedProblems && completedProblems.length > 0) ||
    (completedWorksheets && completedWorksheets.length > 0) ||
    (realRecentEvents && realRecentEvents.length > 0)
  );

  // Fallback demo misconceptions
  const demoMisconceptions = useMemo(() => [
    {
      code: 'MUL_FORGOT_CARRY',
      nameTh: 'ลืมบวกตัวทดในการคูณแนวตั้ง',
      nameEn: 'Multiplication Carry Omitted',
      severity: 'high',
      exampleTh: 'โจทย์ 34 × 6 : นักเรียนตอบ 184 (คำตอบที่ถูกคือ 204)',
      exampleEn: 'Problem 34 × 6 : Student answered 184 (Correct is 204)',
      causeTh: 'คูณ 6 × 3 = 18 แล้วนำไปเขียนทันที โดยลืมนำตัวทด 2 (จาก 6 × 4 = 24) ไปบวกเพิ่ม',
      causeEn: 'Multiplied 6 × 3 = 18 and wrote it directly, omitting the carried 2 from 6 × 4 = 24.',
      adviceTh: 'แนะนำให้เด็กใช้นิ้วชี้แตะที่ตัวทดเลข 2 บนหลักสิบก่อนคูณ หรือวงกลมตัวทดด้วยสีเด่น',
      adviceEn: 'Advise student to circle the carried digit and point to it before multiplying the tens column.',
      remediationStatusTh: 'ซ่อมแซมสำเร็จแล้ว 75%',
      remediationStatusEn: '75% Remediated',
      occurrences: 4
    },
    {
      code: 'SUB_REVERSED_DIGITS',
      nameTh: 'สลับเอาตัวล่างลบตัวบน เมื่อตัวตั้งน้อยกว่า',
      nameEn: 'Reversed Subtraction (Smaller - Larger)',
      severity: 'critical',
      exampleTh: 'โจทย์ 62 - 38 : ในหลักหน่วยเอา 8 - 2 = 6',
      exampleEn: 'Problem 62 - 38 : In ones column subtracted 8 - 2 = 6 instead of regrouping',
      causeTh: 'เด็กพยายามเลี่ยงการยืมหลัก เพราะตัวตั้ง 2 น้อยกว่า 8 จึงกลับเอา 8 - 2 แทนการกระจายหลักสิบ',
      causeEn: 'Avoiding regrouping because top digit 2 < bottom digit 8, flipping to 8 - 2 instead of borrowing.',
      adviceTh: 'จำลองเงินจริง: มี 62 บาท (เหรียญสิบ 6 เหรียญ + เหรียญบาท 2 เหรียญ) จะจ่าย 8 บาทแต่มีเหรียญบาทแค่ 2 เหรียญ จึงหยิบเหรียญสิบมา 1 เหรียญ (เหลือ 5 เหรียญ) แลกเป็นเหรียญบาทได้ 10 เหรียญ รวมกับของเดิม 2 เหรียญ กลายเป็น 12 บาท แล้วจึงลบออก 8 บาท (เหลือ 4 บาท)',
      adviceEn: 'Use real money model: 62 baht = six 10-baht coins + two 1-baht coins. To pay 8 baht when holding only 2 single coins, take one 10-baht coin (5 tens remain), exchange for ten 1-baht coins + original 2 coins = 12 coins, then pay 8 baht (4 remain).',
      remediationStatusTh: 'เตรียมโจทย์ซ่อมในชุดถัดไป',
      remediationStatusEn: 'Queued for next worksheet',
      occurrences: 2
    },
    {
      code: 'TIMES_TABLE_HESITATION_7x8',
      nameTh: 'ลังเลสูตรคูณแม่ 7 และแม่ 8 (เวลาคิดเกิน 4.5 วินาที)',
      nameEn: 'Times Table 7 & 8 Retrieval Latency',
      severity: 'medium',
      exampleTh: 'โจทย์ 7 × 8 = ? : ใช้เวลานึก 5.2 วินาทีก่อนกดคำตอบ',
      exampleEn: 'Problem 7 × 8 = ? : Took 5.2 seconds of retrieval latency before answering',
      causeTh: 'ยังไม่ได้เชื่อมโยง Fact อัตโนมัติ อาศัยการนับต่อทีละ 7 ในใจ ทำให้เปลืองพลังงานสมอง',
      causeEn: 'Relying on mental skip-counting by 7s instead of direct memory retrieval.',
      adviceTh: 'ฝึกด้วยเทคนิค 5-6-7-8 (56 = 7 × 8) และฝึกแฟลชการ์ดสปีด 60 วินาทีเฉพาะแม่ 7-8',
      adviceEn: 'Use mnemonic 56 = 7 × 8 and targeted 60-second automaticity flashcards.',
      remediationStatusTh: 'กำลังฝึกฝนอัตโนมัติ',
      remediationStatusEn: 'Active in speed drill',
      occurrences: 6
    }
  ], []);

  // Compute Active Misconceptions (Real vs Demo)
  const activeMisconceptions = useMemo(() => {
    if (viewMode === 'demo' || !hasRealData) {
      return demoMisconceptions;
    }
    if (!realMisconceptions || realMisconceptions.length === 0) {
      return [];
    }
    return realMisconceptions.map(m => ({
      code: m.bugCode,
      nameTh: m.titleTh,
      nameEn: m.titleEn || m.bugCode,
      severity: m.severity,
      exampleTh: m.exampleTh || `ตรวจพบในโมดูล ${m.domain}`,
      exampleEn: m.exampleEn || `Detected in ${m.domain}`,
      causeTh: m.descriptionTh,
      causeEn: m.descriptionEn || m.descriptionTh,
      adviceTh: m.adviceTh,
      adviceEn: m.adviceEn || m.adviceTh,
      remediationStatusTh: m.remediatedCount > 0 ? `ซ่อมสำเร็จแล้ว ${m.remediatedCount} ครั้ง` : 'กำลังติดตามผล',
      remediationStatusEn: m.remediatedCount > 0 ? `Remediated ${m.remediatedCount} times` : 'Active tracking',
      occurrences: m.occurrenceCount
    }));
  }, [viewMode, hasRealData, realMisconceptions, demoMisconceptions]);

  // Compute Queued Remediations for Next Interleaved Worksheet (Formula 2:3)
  const queuedRemediations = useMemo(() => {
    if (viewMode === 'demo' || !hasRealData) {
      return [
        {
          misconception: { bugCode: 'ADD_FORGOT_CARRY', severity: 'high', occurrenceCount: 2, remediatedCount: 0 } as any,
          target: BUG_REMEDIATION_MAP['ADD_FORGOT_CARRY']
        },
        {
          misconception: { bugCode: 'SUB_REVERSED_DIGITS', severity: 'critical', occurrenceCount: 1, remediatedCount: 0 } as any,
          target: BUG_REMEDIATION_MAP['SUB_REVERSED_DIGITS']
        }
      ];
    }
    if (!realMisconceptions || realMisconceptions.length === 0) return [];
    const unresolved = realMisconceptions.filter(m => m.status !== 'resolved');
    return unresolved
      .map(m => ({
        misconception: m,
        target: BUG_REMEDIATION_MAP[m.bugCode]
      }))
      .filter(item => !!item.target);
  }, [viewMode, hasRealData, realMisconceptions]);

  // Compute 6 Math Pillars Progress
  const pillarsSummary = useMemo(() => {
    if (viewMode === 'demo' || !hasRealData) {
      return [
        { nameTh: 'การบวกแนวตั้ง', nameEn: 'Addition', statusTh: 'คล่องแคล่วดีมาก', statusEn: 'Mastered', percent: 95, color: 'emerald' },
        { nameTh: 'การลบแนวตั้ง & ยืม', nameEn: 'Subtraction', statusTh: 'แม่นยำดี', statusEn: 'Proficient', percent: 88, color: 'emerald' },
        { nameTh: 'สูตรคูณคิดเร็ว', nameEn: 'Mental Multiplication', statusTh: 'ปานกลาง (ลังเลแม่ 7, 8)', statusEn: 'Developing (7, 8 hesitation)', percent: 74, color: 'amber' },
        { nameTh: 'การคูณแนวตั้ง & ทด', nameEn: 'Multiplication Board', statusTh: 'มีลืมบวกตัวทดบางครั้ง', statusEn: 'Carry slip detected', percent: 78, color: 'amber' },
        { nameTh: 'การหารยาวมีเศษ', nameEn: 'Long Division', statusTh: 'เข้าใจขั้นตอนดี', statusEn: 'Proficient steps', percent: 85, color: 'emerald' },
        { nameTh: 'เศษส่วนและทศนิยม', nameEn: 'Fractions & Decimals', statusTh: 'ผ่านเกณฑ์พื้นฐาน', statusEn: 'Foundational pass', percent: 82, color: 'emerald' }
      ];
    }

    const pillarDefs = [
      { key: 'addition', nameTh: 'การบวกแนวตั้ง', nameEn: 'Addition' },
      { key: 'subtraction', nameTh: 'การลบแนวตั้ง & ยืม', nameEn: 'Subtraction' },
      { key: 'multiplication_fact', nameTh: 'สูตรคูณคิดเร็ว', nameEn: 'Mental Multiplication' },
      { key: 'multiplication', nameTh: 'การคูณแนวตั้ง & ทด', nameEn: 'Multiplication Board' },
      { key: 'division', nameTh: 'การหารยาวมีเศษ', nameEn: 'Long Division' },
      { key: 'fractions_decimals', nameTh: 'เศษส่วนและทศนิยม', nameEn: 'Fractions & Decimals' }
    ];

    const events = realRecentEvents || [];
    const problems = completedProblems || [];

    return pillarDefs.map(p => {
      let attempts = 0;
      let corrects = 0;

      // Check in completed problems
      problems.forEach(prob => {
        if (p.key === 'fractions_decimals') {
          if (prob.moduleId === 'fractions' || prob.moduleId === 'decimals') {
            attempts++;
            if (prob.isCorrect) corrects++;
          }
        } else if (p.key === 'multiplication_fact') {
          // Handled via events
        } else if (prob.moduleId === p.key) {
          attempts++;
          if (prob.isCorrect) corrects++;
        }
      });

      // Check in events
      events.forEach(ev => {
        if (p.key === 'multiplication_fact' && ev.factorA && ev.factorB) {
          attempts++;
          if (ev.isCorrect) corrects++;
        } else if (p.key === 'fractions_decimals' && (ev.moduleId === 'fractions' || ev.moduleId === 'decimals')) {
          attempts++;
          if (ev.isCorrect) corrects++;
        } else if (ev.moduleId === p.key) {
          attempts++;
          if (ev.isCorrect) corrects++;
        }
      });

      if (attempts === 0) {
        return {
          nameTh: p.nameTh,
          nameEn: p.nameEn,
          statusTh: 'ยังไม่ได้ฝึกฝน',
          statusEn: 'Untested',
          percent: 0,
          color: 'slate'
        };
      }

      const percent = Math.min(100, Math.max(10, Math.round((corrects / attempts) * 100)));
      let statusTh = 'คล่องแคล่วดีมาก';
      let statusEn = 'Mastered';
      let color = 'emerald';

      if (percent < 60) {
        statusTh = 'ต้องฝึกฝนเร่งด่วน';
        statusEn = 'Needs Support';
        color = 'rose';
      } else if (percent < 80) {
        statusTh = 'กำลังพัฒนา (ปานกลาง)';
        statusEn = 'Developing';
        color = 'amber';
      }

      return {
        nameTh: p.nameTh,
        nameEn: p.nameEn,
        statusTh,
        statusEn,
        percent,
        color
      };
    });
  }, [viewMode, hasRealData, realRecentEvents, completedProblems]);

  // Compute Metrics Cards
  const computedMetrics = useMemo(() => {
    if (viewMode === 'demo' || !hasRealData) {
      return {
        thinkingTime: '2.1s',
        thinkingStatus: lang === 'th' ? 'คล่องแคล่วดี' : 'Good Speed',
        firstTryAccuracy: '89.4%',
        accuracyChange: lang === 'th' ? '+4% สัปดาห์นี้' : '+4% this week',
        remediatedCount: 14,
        totalDiagnosed: 17,
        totalPlayedText: lang === 'th' ? 'ข้อมูลสาธิตตัวอย่าง' : 'Demo Profile'
      };
    }

    const events = realRecentEvents || [];
    const problems = completedProblems || [];
    const totalEvents = events.length;

    let avgMs = 2100;
    if (totalEvents > 0) {
      const sum = events.reduce((acc, ev) => acc + (ev.hesitationMs || 2000), 0);
      avgMs = Math.round(sum / totalEvents);
    }
    const thinkingSec = (avgMs / 1000).toFixed(1);

    let correctEvents = events.filter(e => e.isCorrect).length;
    let accuracyVal = totalEvents > 0 ? Math.round((correctEvents / totalEvents) * 100) : 100;

    const totalProblemsCount = problems.length + events.filter(e => e.stepKey.includes('mental') || e.stepKey.includes('pretest')).length;
    const resolvedCount = realMisconceptions?.reduce((acc, m) => acc + (m.remediatedCount || 0), 0) || 0;
    const bugCount = realMisconceptions?.length || 0;

    return {
      thinkingTime: `${thinkingSec}s`,
      thinkingStatus: avgMs <= 2500 ? (lang === 'th' ? 'ตอบได้รวดเร็ว' : 'Fast Recall') : (lang === 'th' ? 'มีความลังเลปานกลาง' : 'Moderate Hesitation'),
      firstTryAccuracy: `${accuracyVal}%`,
      accuracyChange: lang === 'th' ? `จาก ${totalEvents} ครั้งกด` : `Over ${totalEvents} keystrokes`,
      remediatedCount: resolvedCount,
      totalDiagnosed: Math.max(resolvedCount, bugCount),
      totalPlayedText: lang === 'th' ? `ทำโจทย์ไปแล้ว ${totalProblemsCount} ข้อ` : `${totalProblemsCount} problems solved`
    };
  }, [viewMode, hasRealData, realRecentEvents, completedProblems, realMisconceptions, lang]);

  // Compute Times Table Summaries (แม่ 2-12)
  const timesTableSummaries = useMemo(() => {
    const defaultTables = [
      { table: 2, label: 'แม่ 2', avgMs: 1100, status: 'mastered', tagTh: 'คล่องมาก', tagEn: 'Instant' },
      { table: 3, label: 'แม่ 3', avgMs: 1250, status: 'mastered', tagTh: 'คล่องมาก', tagEn: 'Instant' },
      { table: 4, label: 'แม่ 4', avgMs: 1400, status: 'mastered', tagTh: 'คล่องมาก', tagEn: 'Instant' },
      { table: 5, label: 'แม่ 5', avgMs: 1050, status: 'mastered', tagTh: 'คล่องมาก', tagEn: 'Instant' },
      { table: 6, label: 'แม่ 6', avgMs: 2800, status: 'hesitant', tagTh: 'ปานกลาง', tagEn: 'Hesitant' },
      { table: 7, label: 'แม่ 7', avgMs: 4200, status: 'struggling', tagTh: 'ติดขัด (ต้องซ้ำ)', tagEn: 'Struggling' },
      { table: 8, label: 'แม่ 8', avgMs: 4500, status: 'struggling', tagTh: 'ติดขัด (ต้องซ้ำ)', tagEn: 'Struggling' },
      { table: 9, label: 'แม่ 9', avgMs: 2600, status: 'hesitant', tagTh: 'ปานกลาง', tagEn: 'Hesitant' },
      { table: 10, label: 'แม่ 10', avgMs: 950, status: 'mastered', tagTh: 'คล่องมาก', tagEn: 'Instant' },
      { table: 11, label: 'แม่ 11', avgMs: 1600, status: 'mastered', tagTh: 'คล่องมาก', tagEn: 'Instant' },
      { table: 12, label: 'แม่ 12', avgMs: 3100, status: 'hesitant', tagTh: 'ปานกลาง', tagEn: 'Hesitant' },
    ];

    if (viewMode === 'demo' || !hasRealData) {
      return defaultTables;
    }

    const entries = realFluencyEntries || [];
    return Array.from({ length: 11 }).map((_, idx) => {
      const t = idx + 2;
      const matching = entries.filter(e => e.factorA === t || e.factorB === t);

      if (matching.length === 0) {
        return {
          table: t,
          label: `แม่ ${t}`,
          avgMs: 0,
          status: 'untested',
          tagTh: 'ยังไม่ได้ทดสอบ',
          tagEn: 'Untested'
        };
      }

      const totalAttempts = matching.reduce((acc, m) => acc + m.totalAttempts, 0);
      const avgMs = Math.round(matching.reduce((acc, m) => acc + m.avgHesitationMs * m.totalAttempts, 0) / totalAttempts);
      const correctAttempts = matching.reduce((acc, m) => acc + m.correctAttempts, 0);
      const accPercent = totalAttempts > 0 ? Math.round((correctAttempts / totalAttempts) * 100) : 100;

      let status: 'mastered' | 'hesitant' | 'struggling' = 'mastered';
      let tagTh = 'คล่องมาก';
      let tagEn = 'Instant';

      if (accPercent < 70 || avgMs > 4500) {
        status = 'struggling';
        tagTh = 'ติดขัด (ต้องซ้ำ)';
        tagEn = 'Struggling';
      } else if (avgMs > 2800) {
        status = 'hesitant';
        tagTh = 'ปานกลาง';
        tagEn = 'Hesitant';
      }

      return {
        table: t,
        label: `แม่ ${t}`,
        avgMs,
        status,
        tagTh,
        tagEn
      };
    });
  }, [viewMode, hasRealData, realFluencyEntries]);

  // Fluency 12x12 map
  const fluencyMap = useMemo(() => {
    const map: Record<string, { avgMs: number; status: string }> = {};

    if (viewMode === 'demo' || !hasRealData) {
      for (let i = 1; i <= 12; i++) {
        for (let j = 1; j <= 12; j++) {
          const key = `${i}x${j}`;
          if (i <= 5 && j <= 5) {
            map[key] = { avgMs: 1400, status: 'mastered' };
          } else if ((i === 7 && j === 8) || (i === 8 && j === 7)) {
            map[key] = { avgMs: 5200, status: 'struggling' };
          } else if ((i === 6 && j === 8) || (i === 8 && j === 6) || (i === 9 && j === 7)) {
            map[key] = { avgMs: 3800, status: 'hesitant' };
          } else if (i <= 9 && j <= 9) {
            map[key] = { avgMs: 2200, status: 'mastered' };
          } else {
            map[key] = { avgMs: 2900, status: 'hesitant' };
          }
        }
      }
      return map;
    }

    // Populate from real entries
    (realFluencyEntries || []).forEach(e => {
      map[e.factorPair] = {
        avgMs: e.avgHesitationMs,
        status: e.status
      };
    });

    return map;
  }, [viewMode, hasRealData, realFluencyEntries]);

  const handleUnlockAdmin = (codeToTry?: string) => {
    soundEffects.playClick();
    const finalCode = (codeToTry || adminCodeInput).trim();
    const success = verifyAndUnlock(finalCode);
    if (success) {
      soundEffects.playFanfare();
      confetti({ particleCount: 70, spread: 60 });
      setAdminError(false);
    } else {
      soundEffects.playError();
      setAdminError(true);
    }
  };

  const handleCopyJson = () => {
    soundEffects.playClick();
    const exportData = {
      timestamp: new Date().toISOString(),
      studentProfile: {
        id: hasRealData ? 'STU_LIVE_ACCOUNT' : 'STU_DEMO_2026',
        mode: viewMode,
        databaseTarget: 'pensei_math_db'
      },
      metrics: computedMetrics,
      misconceptions: activeMisconceptions,
      pillars: pillarsSummary,
      recentKeystrokeEvents: realRecentEvents || []
    };
    navigator.clipboard.writeText(JSON.stringify(exportData, null, 2));
    setJsonCopied(true);
    setTimeout(() => setJsonCopied(false), 2000);
  };

  // AI Curation: display candidates (with demo fallback if empty)
  const displayCandidates = useMemo(() => {
    if (aiCandidates.length > 0) return aiCandidates;
    if (viewMode === 'demo' || !hasRealData) {
      return [
        {
          id: 991,
          candidate_code: 'CAND_DIV_SKIP_ZERO_MIDDLE',
          module_id: 'division',
          problem_context: 'โจทย์หารยาว 816 ÷ 4 (ขั้นตอนดึงเลข 1 ลงมา)',
          expected_value: '0',
          student_entered_value: '4',
          ai_title_th: 'ลืมใส่ 0 ในผลหารเมื่อดึงตัวเลขลงมาแล้วหารไม่ถึง',
          ai_description_th: 'เมื่อดึงเลข 1 ลงมาแล้ว 1 < 4 เด็กข้ามการใส่ 0 ที่ผลหารแล้วดึง 6 ลงมาทันที ทำให้ผลหารหลักเลื่อนไป 10 เท่ากลายเป็น 24 แทนที่จะเป็น 204',
          ai_remediation_advice_th: 'สอนกฎเหล็ก DMSB: "ดึงลงมาทุกครั้ง ต้องหารเสมอ ถ้าหารไม่ได้ต้องใส่ 0 ยึดหลักไว้ก่อน"',
          ai_didactic_hint_th: 'เลข 1 น้อยกว่าตัวหาร 4 หารได้ 0 ครั้ง อย่าลืมใส่ 0 ที่ผลหารนะ',
          occurrence_count: 5,
          confidence_score: 0.92,
          status: 'pending'
        },
        {
          id: 992,
          candidate_code: 'CAND_MUL_FORGOT_ADD_SECOND_CARRY',
          module_id: 'multiplication',
          problem_context: 'โจทย์การคูณ 348 × 6 (ขั้นตอนคูณหลักร้อย)',
          expected_value: '0',
          student_entered_value: '8',
          ai_title_th: 'ลืมนำตัวทดหลักร้อยไปรวมหลังการคูณ',
          ai_description_th: 'เด็กคำนวณ 6 × 3 = 18 แต่ลืมนำตัวทด 2 (จากหลักสิบ) มารวมเป็น 20',
          ai_remediation_advice_th: 'แนะนำให้เด็กใช้นิ้วชี้แตะตัวทดด้านบนก่อนคูณเพื่อเตือนความจำ',
          ai_didactic_hint_th: 'คูณได้ 18 แล้ว อย่าลืมบวกตัวทด 2 ที่อยู่ข้างบนด้วยนะ',
          occurrence_count: 3,
          confidence_score: 0.88,
          status: 'pending'
        }
      ];
    }
    return [];
  }, [aiCandidates, viewMode, hasRealData]);

  const handleApproveCandidate = async (candidate: any, overrideForm?: any) => {
    soundEffects.playClick();
    setCurationLoading(true);
    try {
      if (candidate.id >= 990) {
        soundEffects.playFanfare();
        confetti({ particleCount: 80, spread: 70 });
        setAiCandidates((prev) => prev.filter((c) => c.id !== candidate.id));
        setApprovedDynamicBugs((prev) => [
          {
            bug_code: candidate.candidate_code.replace('CAND_', 'PERM_'),
            module_id: candidate.module_id,
            title_th: overrideForm?.titleTh || candidate.ai_title_th,
            description_th: overrideForm?.descriptionTh || candidate.ai_description_th,
            remediation_advice_th: overrideForm?.remediationAdviceTh || candidate.ai_remediation_advice_th,
            approved_by: 'Admin',
            approved_at: new Date().toISOString()
          },
          ...prev
        ]);
        setCurationActionMsg(lang === 'th' ? '✅ อนุมัติและบรรจุเข้าคลังคำแนะนำถาวรสำเร็จ!' : 'Approved & Published to Catalog!');
        setTimeout(() => setCurationActionMsg(null), 3500);
        setEditingCandidate(null);
        setCurationLoading(false);
        return;
      }

      const res = await fetch(`http://localhost:3001/api/admin/ai-candidates/${candidate.id}/approve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          titleTh: overrideForm?.titleTh || candidate.ai_title_th,
          descriptionTh: overrideForm?.descriptionTh || candidate.ai_description_th,
          remediationAdviceTh: overrideForm?.remediationAdviceTh || candidate.ai_remediation_advice_th,
          didacticHintTh: overrideForm?.didacticHintTh || candidate.ai_didactic_hint_th,
          approvedBy: 'Admin'
        })
      });

      if (res.ok) {
        soundEffects.playFanfare();
        confetti({ particleCount: 80, spread: 70 });
        setCurationActionMsg(lang === 'th' ? '✅ อนุมัติและบรรจุเข้าคลังคำแนะนำถาวรสำเร็จ!' : 'Approved & Published to Catalog!');
        setTimeout(() => setCurationActionMsg(null), 3500);
        setEditingCandidate(null);
        fetchAiCandidates();
      }
    } catch (err) {
      console.warn('Approve error:', err);
    } finally {
      setCurationLoading(false);
    }
  };

  const handleRejectCandidate = async (candidateId: number) => {
    soundEffects.playClick();
    if (candidateId >= 990) {
      setAiCandidates((prev) => prev.filter((c) => c.id !== candidateId));
      return;
    }
    try {
      await fetch(`http://localhost:3001/api/admin/ai-candidates/${candidateId}/reject`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reviewedBy: 'Admin' })
      });
      fetchAiCandidates();
    } catch (err) {
      console.warn('Reject error:', err);
    }
  };

  // ==========================================
  // GATEKEEPER: ADMIN ACCESS ONLY
  // ==========================================
  if (!isAdminMode) {
    return (
      <div className="flex flex-col min-h-screen bg-slate-900 text-slate-100 items-center justify-center p-4 font-sans">
        <div className="w-full max-w-md bg-slate-950 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl flex flex-col items-center text-center">
          <div className="w-16 h-16 rounded-3xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center text-3xl mb-4 shadow-inner">
            <Lock className="w-8 h-8" />
          </div>

          <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-500/30 mb-2">
            ADMIN ONLY
          </span>

          <h2 className="text-xl sm:text-2xl font-black text-white mb-2">
            {lang === 'th' ? 'เข้าถึงได้เฉพาะโหมดแอดมิน' : 'Admin Mode Access Only'}
          </h2>

          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed mb-6">
            {lang === 'th'
              ? 'บันทึก Cognitive Datalog และการถอดรหัสความคิดนักเรียนเชิงลึก สงวนไว้สำหรับครูผู้สอนและผู้ดูแลระบบเท่านั้น เพื่อความถูกต้องและเป็นส่วนตัวของข้อมูลผู้เรียน'
              : 'Detailed cognitive datalogs and root-cause telemetry are strictly restricted to educators and administrators.'}
          </p>

          <div className="w-full flex flex-col gap-3">
            <button
              onClick={() => handleUnlockAdmin('ADMIN2026')}
              className="w-full py-3 px-4 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black rounded-2xl shadow-lg transition-all active:scale-95 flex items-center justify-center gap-2 text-sm"
            >
              <Cpu className="w-4 h-4 text-slate-950" />
              <span>{lang === 'th' ? '⚡ ปลดล็อกด้วยรหัสแอดมิน (ADMIN2026)' : '⚡ Unlock with Admin Code (ADMIN2026)'}</span>
            </button>

            <button
              onClick={onBack}
              className="w-full py-2.5 px-4 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-2xl transition-colors text-xs"
            >
              ← {lang === 'th' ? 'กลับสู่หน้าหลัก' : 'Back to Home'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // MAIN ADMIN DATALOG DASHBOARD
  // ==========================================
  return (
    <div className="flex flex-col min-h-screen bg-slate-50 font-sans">
      {/* Top Header */}
      <header className="flex items-center justify-between p-3.5 sm:p-4 bg-slate-900 text-white sticky top-0 z-20 border-b border-slate-800 shadow-md">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="px-3.5 py-1.5 text-xs sm:text-sm font-bold text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-xl transition-colors flex items-center gap-1"
          >
            ← {lang === 'th' ? 'หน้าหลัก' : 'Home'}
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm sm:text-base font-extrabold text-white flex items-center gap-1.5">
                <span>📊</span>
                <span>{lang === 'th' ? 'วิเคราะห์การเรียนรู้ Datalog' : 'Cognitive Datalog'}</span>
              </h1>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-400 text-slate-950 border border-amber-300">
                ADMIN ON
              </span>
            </div>
            <p className="text-[11px] text-slate-400 hidden sm:block">
              {lang === 'th' ? 'บันทึกพฤติกรรมและความเร็วทุกครั้งที่เล่นแบบเรียลไทม์' : 'Live real-time cognitive datalog & keystroke telemetry'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Toggle between Live Real Data and Demo Preview */}
          <button
            onClick={() => {
              soundEffects.playClick();
              setViewMode(viewMode === 'live' ? 'demo' : 'live');
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border flex items-center gap-1.5 ${
              viewMode === 'live' && hasRealData
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 hover:bg-emerald-500/30'
                : 'bg-amber-500/20 text-amber-300 border-amber-500/40 hover:bg-amber-500/30'
            }`}
            title="สลับโหมดข้อมูลจริง / ข้อมูลตัวอย่าง"
          >
            <Activity className="w-3.5 h-3.5" />
            <span>
              {viewMode === 'live' && hasRealData
                ? (lang === 'th' ? '🟢 ข้อมูลสดผู้เรียนจริง' : '🟢 Live Real Data')
                : (lang === 'th' ? '👁️ ดูโหมดตัวอย่าง (Demo)' : '👁️ Sample Demo Mode')}
            </span>
          </button>

          {/* Reset My Learning History Button */}
          <button
            onClick={() => {
              soundEffects.playClick();
              setIsResetModalOpen(true);
            }}
            className="px-2.5 py-1.5 rounded-xl text-xs font-bold bg-rose-950/40 hover:bg-rose-900/60 text-rose-300 hover:text-rose-100 border border-rose-800/60 transition-all flex items-center gap-1.5 shadow-sm active:scale-95"
            title="ล้างประวัติการเรียนของตนเองทั้งหมดให้เหมือนพึ่งสมัครใหม่"
          >
            <span>🗑️</span>
            <span className="hidden sm:inline">{lang === 'th' ? 'เคลียร์ประวัติ' : 'Reset History'}</span>
          </button>

          <button
            onClick={handleCopyJson}
            className="px-2.5 py-1.5 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition-all flex items-center gap-1"
            title="คัดลอกข้อมูล JSON"
          >
            {jsonCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span className="hidden md:inline">{jsonCopied ? (lang === 'th' ? 'คัดลอกแล้ว' : 'Copied') : (lang === 'th' ? 'คัดลอก JSON' : 'Copy JSON')}</span>
          </button>
          <LanguageToggle />
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-4xl w-full mx-auto p-4 sm:p-6 space-y-5">

        {/* First-Time User Notice (If no real data yet) */}
        {!hasRealData && viewMode === 'live' && (
          <div className="p-4 bg-amber-50 border border-amber-300 rounded-3xl flex items-start gap-3 shadow-sm animate-fade-in">
            <span className="text-2xl mt-0.5">🌟</span>
            <div className="flex-1">
              <h4 className="text-sm font-bold text-amber-900">
                {lang === 'th' ? 'ยินดีต้อนรับ! ยังไม่มีประวัติการทำโจทย์ในเครื่องนี้' : 'Welcome! No recorded attempts on this device yet'}
              </h4>
              <p className="text-xs text-amber-800 mt-0.5 leading-relaxed">
                {lang === 'th'
                  ? 'ระบบเตรียมพร้อมบันทึกทุกจังหวะการกดปุ่ม (Keystroke ms) และวิเคราะห์จุดอ่อนอัตโนมัติทันทีที่ผู้เรียนเริ่มเล่น กำลังแสดงผลข้อมูลตัวอย่างให้ครู/แอดมินเห็นภาพ'
                  : 'The cognitive engine is primed to record live telemetry as soon as the student plays. Currently previewing sample analytical format.'}
              </p>
              <div className="mt-3 flex items-center gap-2">
                <button
                  onClick={onBack}
                  className="px-3.5 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold shadow-sm transition-all"
                >
                  🚀 {lang === 'th' ? 'เริ่มทำแบบทดสอบเพื่อบันทึก Datalog แรก' : 'Start Placement Test to Record First Data'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* EXECUTIVE SUMMARY BANNER */}
        <div className="p-5 sm:p-6 bg-gradient-to-br from-indigo-900 via-slate-900 to-sky-950 text-white rounded-3xl shadow-xl border border-slate-800 relative overflow-hidden">
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-3">
              <span className="px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-amber-400 text-slate-950 inline-flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 fill-slate-950 text-slate-950" />
                <span>{lang === 'th' ? 'สรุปภาพรวมสำคัญ (Executive Summary)' : 'Executive Insights'}</span>
              </span>
              <span className="text-xs text-slate-400">
                {computedMetrics.totalPlayedText}
              </span>
            </div>

            <h2 className="text-lg sm:text-xl font-black mb-3">
              {lang === 'th'
                ? 'จุดแข็งและจุดที่ต้องช่วยเหลือด่วนของนักเรียน'
                : "Student's Core Strengths and Immediate Action Items"}
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs sm:text-sm">
              <div className="p-3.5 bg-white/10 rounded-2xl backdrop-blur-sm border border-white/10 flex flex-col justify-between">
                <div>
                  <span className="font-bold text-emerald-300 block mb-1">
                    🟢 {lang === 'th' ? 'จุดแข็งที่ทำได้ดีมาก' : 'Mastered Strengths'}
                  </span>
                  <p className="text-slate-200 text-xs leading-relaxed">
                    {hasRealData && viewMode === 'live'
                      ? (lang === 'th'
                          ? `ความแม่นยำรวม ${computedMetrics.firstTryAccuracy}, มีความเร็วคิดเลขเฉลี่ย ${computedMetrics.thinkingTime} (${computedMetrics.thinkingStatus})`
                          : `Overall accuracy ${computedMetrics.firstTryAccuracy}, cognitive speed ${computedMetrics.thinkingTime} (${computedMetrics.thinkingStatus})`)
                      : (lang === 'th'
                          ? 'บวกและลบเลข 2 หลักคล่องแคล่วดีมาก (ความแม่นยำ 95%), ท่องสูตรคูณแม่ 1–5 ตอบได้ทันทีโดยไม่ลังเล (< 1.5 วินาที)'
                          : 'Excellent 2-digit addition & subtraction (95% accuracy). Instant recall on times tables 1–5 (< 1.5s).')}
                  </p>
                </div>
              </div>

              <div className="p-3.5 bg-white/10 rounded-2xl backdrop-blur-sm border border-white/10 flex flex-col justify-between">
                <div>
                  <span className="font-bold text-amber-300 block mb-1">
                    🟡 {lang === 'th' ? 'จุดที่ต้องช่วยเหลือ' : 'Requires Support'}
                  </span>
                  <p className="text-slate-200 text-xs leading-relaxed">
                    {activeMisconceptions.length > 0
                      ? (lang === 'th'
                          ? `พบข้อผิดพลาดเชิงลึก ${activeMisconceptions.length} เรื่อง: เช่น ${activeMisconceptions[0].nameTh} (เกิดขึ้น ${activeMisconceptions[0].occurrences} ครั้ง)`
                          : `Diagnosed ${activeMisconceptions.length} misconceptions: e.g. ${activeMisconceptions[0].nameEn} (${activeMisconceptions[0].occurrences} occurrences)`)
                      : (lang === 'th'
                          ? 'ยอดเยี่ยม! ยังไม่พบจุดติดขัดรุนแรงที่ต้องแก้ไข'
                          : 'Great job! No severe cognitive bugs identified yet.')}
                  </p>
                </div>
              </div>

              <div className="p-3.5 bg-white/10 rounded-2xl backdrop-blur-sm border border-white/10 flex flex-col justify-between">
                <div>
                  <span className="font-bold text-sky-300 block mb-1">
                    🎯 {lang === 'th' ? 'แผนการสอนอัตโนมัติ' : 'Automated Action Plan'}
                  </span>
                  <p className="text-slate-200 text-xs leading-relaxed">
                    {lang === 'th'
                      ? 'ระบบ Interleaved Engine จัดใบงานผสมโจทย์ซ่อม 2 ข้อตามจุดอ่อนจริง สลับกับโจทย์ใหม่ 3 ข้อ เพื่อปิดช่องว่างความเข้าใจ'
                      : 'Interleaved engine seamlessly queues 2 targeted remediation items with 3 forward progression problems.'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* NAVIGATION TABS */}
        <div className="flex items-center gap-1.5 p-1 bg-white rounded-2xl border border-slate-200 shadow-sm text-xs font-bold">
          <button
            onClick={() => {
              soundEffects.playClick();
              setActiveTab('insights');
            }}
            className={`flex-1 py-2.5 px-3 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'insights'
                ? 'bg-sky-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <span>📋</span>
            <span>{lang === 'th' ? 'ถอดรหัสจุดผิด & 6 เสาหลัก' : 'Misconceptions & Pillars'}</span>
          </button>

          <button
            onClick={() => {
              soundEffects.playClick();
              setActiveTab('times_table');
            }}
            className={`flex-1 py-2.5 px-3 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'times_table'
                ? 'bg-sky-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <span>⚡</span>
            <span>{lang === 'th' ? 'วิเคราะห์สูตรคูณ (แม่ 2-12)' : 'Times Table Mastery'}</span>
          </button>

          <button
            onClick={() => {
              soundEffects.playClick();
              setActiveTab('telemetry');
            }}
            className={`flex-1 py-2.5 px-3 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'telemetry'
                ? 'bg-sky-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <span>🛠️</span>
            <span>{lang === 'th' ? 'ข้อมูลดิบ Telemetry' : 'Raw Telemetry'}</span>
          </button>

          <button
            onClick={() => {
              soundEffects.playClick();
              setActiveTab('ai_curation');
            }}
            className={`flex-1 py-2.5 px-3 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'ai_curation'
                ? 'bg-purple-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <span>🤖</span>
            <span>{lang === 'th' ? 'คัดกรอง AI Didactic' : 'AI Curation'}</span>
            {displayCandidates.length > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-black">
                {displayCandidates.length}
              </span>
            )}
          </button>
        </div>

        {/* ======================================================== */}
        {/* TAB 1: INSIGHTS & ACTIONABLE MISCONCEPTIONS               */}
        {/* ======================================================== */}
        {activeTab === 'insights' && (
          <div className="space-y-5 animate-fade-in">
            {/* 3 Metric Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div className="p-4 bg-white rounded-3xl border border-slate-200 shadow-sm flex flex-col justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  ⏱️ {lang === 'th' ? 'ความเร็วคิดเลข (Thinking Time)' : 'Thinking Latency'}
                </span>
                <div className="flex items-baseline gap-2 mt-2">
                  <span className="text-3xl font-black text-sky-600">{computedMetrics.thinkingTime}</span>
                  <span className="text-xs text-emerald-600 font-bold">{computedMetrics.thinkingStatus}</span>
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  {lang === 'th' ? 'วัดเฉพาะการคิดก้าวแรก ไม่รวมเวลาพิมพ์' : 'First-keystroke cognitive hesitation'}
                </p>
              </div>

              <div className="p-4 bg-white rounded-3xl border border-slate-200 shadow-sm flex flex-col justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  🎯 {lang === 'th' ? 'ความแม่นยำก้าวแรก' : 'First-Try Accuracy'}
                </span>
                <div className="flex items-baseline gap-2 mt-2">
                  <span className="text-3xl font-black text-emerald-600">{computedMetrics.firstTryAccuracy}</span>
                  <span className="text-xs text-emerald-600 font-bold">{computedMetrics.accuracyChange}</span>
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  {lang === 'th' ? 'ตอบถูกทันทีโดยไม่ต้องแก้ไขหรือกดลบ' : 'Clean input without backspaces'}
                </p>
              </div>

              <div className="p-4 bg-white rounded-3xl border border-slate-200 shadow-sm flex flex-col justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  🔧 {lang === 'th' ? 'จุดอ่อนที่ปิดสำเร็จแล้ว' : 'Remediated Bugs'}
                </span>
                <div className="flex items-baseline gap-2 mt-2">
                  <span className="text-3xl font-black text-indigo-600">{computedMetrics.remediatedCount} ข้อ</span>
                  <span className="text-xs text-slate-500 font-medium">จาก {computedMetrics.totalDiagnosed} จุดที่พบ</span>
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  {lang === 'th' ? 'ผ่านระบบสลับโจทย์ซ่อมแซมอัตโนมัติ' : 'Closed via interleaved practice'}
                </p>
              </div>
            </div>

            {/* 6 Math Pillars Overview */}
            <div className="p-5 bg-white rounded-3xl border border-slate-200 shadow-sm">
              <h3 className="text-sm font-bold text-slate-800 mb-3 flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-sky-600" />
                <span>{lang === 'th' ? 'ระดับความพร้อม 6 ทักษะหลักคณิตศาสตร์' : '6 Core Pillars Readiness'}</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {pillarsSummary.map((p, idx) => {
                  let barColor = 'bg-slate-300';
                  let textColor = 'text-slate-500';
                  if (p.color === 'emerald') {
                    barColor = 'bg-emerald-500';
                    textColor = 'text-emerald-700';
                  } else if (p.color === 'amber') {
                    barColor = 'bg-amber-400';
                    textColor = 'text-amber-700';
                  } else if (p.color === 'rose') {
                    barColor = 'bg-rose-500';
                    textColor = 'text-rose-700';
                  }

                  return (
                    <div key={idx} className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col gap-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-slate-800">{lang === 'th' ? p.nameTh : p.nameEn}</span>
                        <span className={`font-extrabold ${textColor}`}>
                          {lang === 'th' ? p.statusTh : p.statusEn} {p.percent > 0 && `(${p.percent}%)`}
                        </span>
                      </div>
                      <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                          style={{ width: `${p.percent}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* NEXT ADAPTIVE WORKSHEET QUEUE (2:3 FORMULA) */}
            <div className="p-5 bg-gradient-to-br from-indigo-50/70 via-white to-sky-50/50 rounded-3xl border border-indigo-100 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-black text-xs shadow-sm">
                    2:3
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                      <span>{lang === 'th' ? 'คิวจัดชุดโจทย์ผสมผสานอัตโนมัติ' : 'Next Adaptive Worksheet Queue'}</span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700">Formula 2:3</span>
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      {lang === 'th'
                        ? 'สูตรปิดรอยรั่ว 40% (ข้อ 1-2 ซ่อมแซมจุดอ่อน) + เรียนรู้ต่อ 60% (ข้อ 3-5 ก้าวหน้าตามหลักสูตร)'
                        : '40% Remediation Twins (Q1-2) + 60% Progressive Advancement (Q3-5)'}
                    </p>
                  </div>
                </div>

                <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-indigo-100 text-indigo-700 border border-indigo-200">
                  {queuedRemediations.length > 0
                    ? (lang === 'th' ? `มี ${queuedRemediations.length} จุดอ่อนรอจัดซ่อม` : `${queuedRemediations.length} bug(s) queued`)
                    : (lang === 'th' ? 'พร้อมเรียนเนื้อหาใหม่ 100%' : 'All Clear • Ready')}
                </span>
              </div>

              {/* 5 Slots Preview */}
              <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 mt-3">
                {/* Slot 1 */}
                <div className="p-3 bg-white rounded-2xl border border-amber-200/80 shadow-xs flex flex-col justify-between">
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-black text-amber-700">ข้อ 1 (Q1)</span>
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800">
                      {queuedRemediations.length > 0 ? '🛠️ ซ่อมแซม' : '🎯 แม่แบบ'}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-slate-800 line-clamp-2">
                    {queuedRemediations.length > 0
                      ? (lang === 'th' ? queuedRemediations[0].target?.labelTh : queuedRemediations[0].target?.labelEn)
                      : (lang === 'th' ? 'โจทย์ต้นแบบมาตรฐาน' : 'Canonical Archetype')}
                  </p>
                  <span className="text-[10px] text-slate-400 mt-1 block truncate">
                    {queuedRemediations.length > 0 ? `Target: ${queuedRemediations[0].misconception.bugCode}` : 'Baseline Seed'}
                  </span>
                </div>

                {/* Slot 2 */}
                <div className="p-3 bg-white rounded-2xl border border-amber-200/80 shadow-xs flex flex-col justify-between">
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-black text-amber-700">ข้อ 2 (Q2)</span>
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800">
                      {queuedRemediations.length > 1 ? '🛠️ ซ่อมแซม' : queuedRemediations.length === 1 ? '🔁 ตอกย้ำ' : '🌱 ฝาแฝด'}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-slate-800 line-clamp-2">
                    {queuedRemediations.length > 1
                      ? (lang === 'th' ? queuedRemediations[1].target?.labelTh : queuedRemediations[1].target?.labelEn)
                      : queuedRemediations.length === 1
                      ? (lang === 'th' ? `ตอกย้ำ: ${queuedRemediations[0].target?.labelTh}` : 'Reinforcement Twin')
                      : (lang === 'th' ? 'โจทย์คู่แฝดระดับเดิม' : 'Isomorphic Twin')}
                  </p>
                  <span className="text-[10px] text-slate-400 mt-1 block truncate">
                    {queuedRemediations.length > 1
                      ? `Target: ${queuedRemediations[1].misconception.bugCode}`
                      : queuedRemediations.length === 1
                      ? 'Spaced Practice Twin'
                      : 'Twin Variant'}
                  </span>
                </div>

                {/* Slot 3 */}
                <div className="p-3 bg-white rounded-2xl border border-sky-200 shadow-xs flex flex-col justify-between">
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-black text-sky-700">ข้อ 3 (Q3)</span>
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-sky-100 text-sky-800">
                      🚀 ก้าวหน้า
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-slate-800">
                    {lang === 'th' ? 'โจทย์เนื้อหาใหม่ระดับปัจจุบัน' : 'Curriculum Progressive'}
                  </p>
                  <span className="text-[10px] text-slate-400 mt-1 block">Level Progression</span>
                </div>

                {/* Slot 4 */}
                <div className="p-3 bg-white rounded-2xl border border-sky-200 shadow-xs flex flex-col justify-between">
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-black text-sky-700">ข้อ 4 (Q4)</span>
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-sky-100 text-sky-800">
                      🚀 ก้าวหน้า
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-slate-800">
                    {lang === 'th' ? 'โจทย์เนื้อหาใหม่ระดับปัจจุบัน' : 'Curriculum Progressive'}
                  </p>
                  <span className="text-[10px] text-slate-400 mt-1 block">Level Progression</span>
                </div>

                {/* Slot 5 */}
                <div className="p-3 bg-white rounded-2xl border border-indigo-200 shadow-xs flex flex-col justify-between">
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-black text-indigo-700">ข้อ 5 (Q5)</span>
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-indigo-100 text-indigo-800">
                      ⭐ ท้าทาย
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-slate-800">
                    {lang === 'th' ? 'โจทย์ท้าทายเตรียมก้าวต่อไป' : 'Stretch Challenge'}
                  </p>
                  <span className="text-[10px] text-slate-400 mt-1 block">Level + 1 Preview</span>
                </div>
              </div>
            </div>

            {/* Decoded Misconceptions List */}
            <div className="p-5 bg-white rounded-3xl border border-slate-200 shadow-sm">
              <div className="mb-4">
                <h3 className="text-sm sm:text-base font-bold text-slate-800 flex items-center gap-2">
                  <span>🧠</span>
                  <span>{lang === 'th' ? 'ถอดรหัสจุดที่นักเรียนสับสน พร้อมวิธีช่วยสอน' : 'Decoded Misconceptions & How to Help'}</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {lang === 'th'
                    ? 'ระบบไม่เพียงบอกว่าตอบถูกหรือผิด แต่ถอดรหัสกระบวนการคิดในสมองและแนะวิธีสอนให้คุณครู/ผู้ปกครอง'
                    : 'Deterministic cognitive bug detection with actionable didactic remediation advice'}
                </p>
              </div>

              {activeMisconceptions.length === 0 ? (
                <div className="p-6 bg-emerald-50 border border-emerald-200 rounded-2xl text-center">
                  <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto mb-2" />
                  <h4 className="font-bold text-emerald-900 text-sm">
                    {lang === 'th' ? 'ยอดเยี่ยม! ยังไม่พบข้อผิดพลาดทางความคิดที่น่ากังวล' : 'Great Job! No cognitive misconceptions detected'}
                  </h4>
                  <p className="text-xs text-emerald-700 mt-1">
                    {lang === 'th' ? 'นักเรียนเข้าใจหลักการคำนวณพื้นฐานได้ดี ทำแบบฝึกหัดสม่ำเสมอเพื่อรักษาความแม่นยำ' : 'Student demonstrates solid arithmetic fundamentals.'}
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {activeMisconceptions.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-4 sm:p-5 rounded-2xl border border-slate-200 bg-slate-50/50 hover:bg-slate-50 transition-all flex flex-col gap-3"
                    >
                      {/* Header */}
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 pb-2.5">
                        <div className="flex items-center gap-2">
                          <span className="px-2.5 py-1 rounded-lg text-xs font-black uppercase bg-rose-100 text-rose-800 border border-rose-200">
                            {lang === 'th' ? item.nameTh : item.nameEn}
                          </span>
                          <span className="text-xs text-slate-500">
                            {lang === 'th' ? `ตรวจพบ ${item.occurrences} ครั้ง` : `${item.occurrences} occurrences`}
                          </span>
                        </div>
                        <span className="text-xs font-bold text-sky-700 bg-sky-100 px-3 py-1 rounded-full">
                          {lang === 'th' ? item.remediationStatusTh : item.remediationStatusEn}
                        </span>
                      </div>

                      {/* Example & Cause */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                        <div className="p-3 bg-white rounded-xl border border-slate-200">
                          <span className="font-bold text-slate-700 block mb-1">
                            📝 {lang === 'th' ? 'ตัวอย่างที่เด็กตอบผิด:' : 'Error Example:'}
                          </span>
                          <p className="text-rose-700 font-semibold">{lang === 'th' ? item.exampleTh : item.exampleEn}</p>
                        </div>

                        <div className="p-3 bg-white rounded-xl border border-slate-200">
                          <span className="font-bold text-slate-700 block mb-1">
                            🧠 {lang === 'th' ? 'สาเหตุทางความคิด (Root Cause):' : 'Root Cause:'}
                          </span>
                          <p className="text-slate-600">{lang === 'th' ? item.causeTh : item.causeEn}</p>
                        </div>
                      </div>

                      {/* Actionable Advice */}
                      <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 flex items-start gap-2 text-xs">
                        <Lightbulb className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                        <div>
                          <span className="font-bold text-amber-900">
                            {lang === 'th' ? '💡 คำแนะนำสำหรับคุณครู / ผู้ปกครอง:' : '💡 Didactic Remediation Advice:'}
                          </span>
                          <p className="text-amber-800 mt-0.5 leading-relaxed">
                            {lang === 'th' ? item.adviceTh : item.adviceEn}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 2: TIMES TABLE MASTERY (แม่ 2-12 + OPTIONAL MATRIX)   */}
        {/* ======================================================== */}
        {activeTab === 'times_table' && (
          <div className="space-y-5 animate-fade-in">
            {/* Quick 11 Tables Overview Cards */}
            <div className="p-5 bg-white rounded-3xl border border-slate-200 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-slate-800 flex items-center gap-2">
                    <span>⚡</span>
                    <span>{lang === 'th' ? 'สรุปความคล่องแคล่วสูตรคูณรายแม่ (แม่ 2 ถึง 12)' : 'Times Table Recall by Table'}</span>
                  </h3>
                  <p className="text-xs text-slate-500">
                    {lang === 'th' ? 'สีเขียว = ตอบได้ทันที (< 2s), สีส้ม = ลังเล (2–3.5s), สีแดง = ติดขัด (> 4s), สีเทา = ยังไม่ได้ทดสอบ' : 'Green = Instant (<2s), Amber = Hesitant (2-3.5s), Red = Struggling (>4s), Grey = Untested'}
                  </p>
                </div>
              </div>

              {/* Grid of 11 Tables */}
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2.5">
                {timesTableSummaries.map((tbl) => {
                  let badgeBg = 'bg-slate-50 text-slate-600 border-slate-200';
                  let circleColor = 'bg-slate-300';
                  if (tbl.status === 'mastered') {
                    badgeBg = 'bg-emerald-50 text-emerald-800 border-emerald-200';
                    circleColor = 'bg-emerald-500';
                  } else if (tbl.status === 'hesitant') {
                    badgeBg = 'bg-amber-50 text-amber-800 border-amber-200';
                    circleColor = 'bg-amber-400';
                  } else if (tbl.status === 'struggling') {
                    badgeBg = 'bg-rose-50 text-rose-800 border-rose-200';
                    circleColor = 'bg-rose-500';
                  }

                  return (
                    <div
                      key={tbl.table}
                      className={`p-3 rounded-2xl border flex flex-col justify-between transition-all ${badgeBg}`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-extrabold text-sm">{tbl.label}</span>
                        <div className={`w-2.5 h-2.5 rounded-full ${circleColor}`} />
                      </div>
                      <div className="mt-2">
                        <span className="text-xs font-bold block">{lang === 'th' ? tbl.tagTh : tbl.tagEn}</span>
                        <span className="text-[10px] text-slate-500 font-mono">
                          {tbl.avgMs > 0 ? `เฉลี่ย ${tbl.avgMs} ms` : '-'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Collapsible 12x12 Heatmap Button */}
            <div className="p-5 bg-white rounded-3xl border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h3 className="text-sm font-bold text-slate-800">
                    {lang === 'th' ? 'แผนผังความเร็วสูตรคูณ 12×12 แบบละเอียด (Detailed Matrix)' : '12×12 Times Table Latency Matrix'}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {lang === 'th' ? 'สำหรับผู้ที่ต้องการวิเคราะห์ทุกคู่ผลคูณแบบรายข้อ' : 'Inspect each individual fact pair latency'}
                  </p>
                </div>

                <button
                  onClick={() => setShowFullHeatmap(!showFullHeatmap)}
                  className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors flex items-center gap-1.5"
                >
                  <span>{showFullHeatmap ? (lang === 'th' ? 'ย่อตาราง' : 'Collapse') : (lang === 'th' ? 'เปิดดูตารางเต็ม 144 ช่อง' : 'Show Full Matrix')}</span>
                  {showFullHeatmap ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>
              </div>

              {showFullHeatmap && (
                <div className="pt-2 border-t border-slate-100 animate-fade-in">
                  {/* Legend */}
                  <div className="flex items-center gap-4 text-xs mb-3">
                    <div className="flex items-center gap-1.5">
                      <div className="w-3 h-3 rounded bg-emerald-500" />
                      <span>{lang === 'th' ? 'คล่อง (< 2s)' : 'Mastered (<2s)'}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <div className="w-3 h-3 rounded bg-amber-400" />
                      <span>{lang === 'th' ? 'ลังเล (2-3.5s)' : 'Hesitant (2-3.5s)'}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <div className="w-3 h-3 rounded bg-rose-500" />
                      <span>{lang === 'th' ? 'ติดขัด (> 4s)' : 'Struggling (>4s)'}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <div className="w-3 h-3 rounded bg-slate-200 border border-slate-300" />
                      <span>{lang === 'th' ? 'ยังไม่ได้ทดสอบ' : 'Untested'}</span>
                    </div>
                  </div>

                  {/* 12x12 Grid */}
                  <div className="overflow-x-auto pb-2">
                    <div className="inline-grid grid-cols-13 gap-1 text-center font-mono text-xs select-none min-w-[500px]">
                      {/* Header Row */}
                      <div className="w-7 h-7 flex items-center justify-center font-bold text-slate-400">×</div>
                      {Array.from({ length: 12 }).map((_, idx) => (
                        <div key={`th_${idx + 1}`} className="w-7 h-7 flex items-center justify-center font-bold text-slate-600 bg-slate-100 rounded">
                          {idx + 1}
                        </div>
                      ))}

                      {/* Content Rows */}
                      {Array.from({ length: 12 }).map((_, rIdx) => {
                        const rowNum = rIdx + 1;
                        return (
                          <React.Fragment key={`r_${rowNum}`}>
                            <div className="w-7 h-7 flex items-center justify-center font-bold text-slate-600 bg-slate-100 rounded">
                              {rowNum}
                            </div>
                            {Array.from({ length: 12 }).map((_, cIdx) => {
                              const colNum = cIdx + 1;
                              const cellKey = `${rowNum}x${colNum}`;
                              const cell = fluencyMap[cellKey] || { status: 'untested', avgMs: 0 };

                              let bgClass = 'bg-slate-100 text-slate-400 hover:bg-slate-200';
                              if (cell.status === 'mastered') bgClass = 'bg-emerald-500 text-white font-bold';
                              else if (cell.status === 'hesitant') bgClass = 'bg-amber-400 text-slate-900 font-bold';
                              else if (cell.status === 'struggling') bgClass = 'bg-rose-500 text-white font-black animate-pulse';

                              return (
                                <button
                                  key={cellKey}
                                  onClick={() => setSelectedCell({ f1: rowNum, f2: colNum })}
                                  className={`w-7 h-7 rounded text-[10px] flex items-center justify-center transition-transform hover:scale-125 hover:z-10 ${bgClass}`}
                                  title={`${rowNum} × ${colNum} = ${rowNum * colNum} (${cell.avgMs ? `${cell.avgMs}ms` : 'ยังไม่ได้ทดสอบ'})`}
                                >
                                  {rowNum * colNum}
                                </button>
                              );
                            })}
                          </React.Fragment>
                        );
                      })}
                    </div>
                  </div>

                  {/* Selected Cell Inspector */}
                  {selectedCell && (
                    <div className="mt-4 p-3 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between text-xs animate-fade-in">
                      <div>
                        <span className="font-bold text-slate-800 text-sm">
                          {selectedCell.f1} × {selectedCell.f2} = {selectedCell.f1 * selectedCell.f2}
                        </span>
                        <span className="ml-3 text-slate-500">
                          {lang === 'th' ? 'เวลาเฉลี่ย:' : 'Average Latency:'}{' '}
                          <span className="font-mono font-bold text-slate-800">
                            {fluencyMap[`${selectedCell.f1}x${selectedCell.f2}`]?.avgMs || 0} ms
                          </span>
                        </span>
                      </div>
                      <span className={`font-bold ${
                        fluencyMap[`${selectedCell.f1}x${selectedCell.f2}`]?.status === 'struggling'
                          ? 'text-rose-600'
                          : fluencyMap[`${selectedCell.f1}x${selectedCell.f2}`]?.status === 'mastered'
                          ? 'text-emerald-600'
                          : 'text-slate-600'
                      }`}>
                        {fluencyMap[`${selectedCell.f1}x${selectedCell.f2}`]?.status === 'struggling'
                          ? (lang === 'th' ? '⚠️ จุดอ่อน แนะนำฝึกซ้ำ' : '⚠️ Action: Targeted Practice')
                          : fluencyMap[`${selectedCell.f1}x${selectedCell.f2}`]?.status === 'mastered'
                          ? (lang === 'th' ? '✓ ผ่านเกณฑ์มาตรฐาน' : '✓ Benchmark Passed')
                          : (lang === 'th' ? '• ยังไม่มีประวัติการทดสอบ' : '• No data yet')}
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 3: RAW TELEMETRY & ADMIN TOOLS                       */}
        {/* ======================================================== */}
        {activeTab === 'telemetry' && (
          <div className="space-y-5 animate-fade-in">
            <div className="p-5 bg-white rounded-3xl border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                  <Cpu className="w-4 h-4 text-amber-500" />
                  <span>{lang === 'th' ? 'ข้อมูลดิบการตรวจจับการกดปุ่ม (Keystroke Telemetry Stream)' : 'Raw Keystroke Telemetry Stream'}</span>
                </h3>
                <span className="text-xs font-mono text-slate-400">IndexedDB: pensei_math_local_v1</span>
              </div>

              <p className="text-xs text-slate-500 mb-4 leading-relaxed">
                {lang === 'th'
                  ? 'ระบบบันทึกจังหวะการกดปุ่ม (Inter-keystroke intervals) และเวลาลังเล (Hesitation) ในเบื้องหลังอย่างเงียบเชียบ โดยไม่แสดงตัวจับเวลาบนหน้าจอเพื่อป้องกันความตื่นตระหนกของเด็ก'
                  : 'Zero-visible-timer background telemetry measuring microsecond hesitations and cognitive retrieval latency.'}
              </p>

              {/* Raw JSON viewer */}
              <div className="bg-slate-950 text-slate-200 p-4 rounded-2xl font-mono text-xs overflow-x-auto max-h-72 border border-slate-800">
                <pre>{JSON.stringify({
                  profile: {
                    studentId: hasRealData ? 'STU_CURRENT_USER' : 'STU_DEMO_2026',
                    mode: viewMode,
                    totalKeystrokeEventsRecorded: realRecentEvents?.length || 0,
                    completedProblemsRecorded: completedProblems?.length || 0,
                    completedWorksheetsRecorded: completedWorksheets?.length || 0
                  },
                  activeEngine: 'ComprehensivePretestEngine v2.0',
                  heuristics: {
                    hesitationThresholdFactMs: 3500,
                    hesitationThresholdBoardMs: 6000,
                    autoRemediationRatio: '2:3 interleaved'
                  },
                  recentTelemetryEvents: (realRecentEvents && realRecentEvents.length > 0)
                    ? realRecentEvents.slice(0, 10).map(e => ({
                        sessionId: e.sessionId,
                        problemId: e.problemId,
                        moduleId: e.moduleId,
                        stepKey: e.stepKey,
                        hesitationMs: e.hesitationMs,
                        totalDurationMs: e.totalDurationMs,
                        isCorrect: e.isCorrect,
                        diagnosedBugCode: e.cognitiveErrorCode || null,
                        timestamp: e.timestamp
                      }))
                    : [{ info: 'No events logged yet. Complete a problem to record live events.' }],
                  detectedBugs: activeMisconceptions.map(m => ({
                    code: m.code,
                    count: m.occurrences,
                    remediated: m.remediationStatusEn
                  }))
                }, null, 2)}</pre>
              </div>

              <div className="flex flex-wrap items-center gap-3 mt-4">
                <button
                  onClick={handleCopyJson}
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-xs transition-all flex items-center gap-2 active:scale-95"
                >
                  {jsonCopied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  <span>{jsonCopied ? (lang === 'th' ? 'คัดลอกสำเร็จแล้ว' : 'Copied') : (lang === 'th' ? 'คัดลอกข้อมูล JSON' : 'Copy JSON Payload')}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 4: AI DIDACTIC CURATION HUB (HUMAN-IN-THE-LOOP)      */}
        {/* ======================================================== */}
        {activeTab === 'ai_curation' && (
          <div className="space-y-5 animate-fade-in">
            {/* Action Alert Banner */}
            {curationActionMsg && (
              <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-2xl text-xs font-bold flex items-center gap-2 animate-bounce shadow-sm">
                <CheckCheck className="w-5 h-5 text-emerald-600 shrink-0" />
                <span>{curationActionMsg}</span>
              </div>
            )}

            {/* Hub Header Banner */}
            <div className="p-6 bg-gradient-to-br from-purple-900 via-indigo-900 to-slate-900 text-white rounded-3xl shadow-xl border border-purple-800/50">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-2xl bg-purple-500/20 text-purple-300 border border-purple-400/30 flex items-center justify-center text-2xl shadow-inner">
                    🤖
                  </div>
                  <div>
                    <h3 className="text-lg font-black tracking-tight flex items-center gap-2">
                      <span>{lang === 'th' ? 'ศูนย์คัดกรองคำแนะนำการสอน AI (Didactic Curation)' : 'AI Didactic Curation Hub'}</span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-purple-500/30 text-purple-200 border border-purple-400/30">
                        Human-in-the-Loop
                      </span>
                    </h3>
                    <p className="text-xs text-purple-200/80 mt-1 max-w-xl leading-relaxed">
                      {lang === 'th'
                        ? 'เมื่อนักเรียนตอบผิดด้วยรูปแบบที่ไม่อยู่ใน 24 บั๊กเดิม AI จะถอดรหัสและส่งมาให้คุณครูตรวจสอบ/ปรับแก้สำนวน ก่อนอนุมัติบรรจุเข้าสู่คลังคำแนะนำถาวร เพื่อให้คำแนะนำถูกต้องตามหลักสูตร 100%'
                        : 'Unclassified student errors diagnosed by Gemini are staged here for educators to review, edit wording, and approve into the permanent catalog.'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={fetchAiCandidates}
                    className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold flex items-center gap-1.5 transition-all active:scale-95 border border-white/10"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>{lang === 'th' ? 'รีเฟรช' : 'Refresh'}</span>
                  </button>
                  <span className="px-3 py-1.5 rounded-xl bg-purple-500/30 text-purple-200 border border-purple-400/40 text-xs font-bold">
                    {lang === 'th' ? `รอตรวจสอบ ${displayCandidates.length} รายการ` : `${displayCandidates.length} Pending`}
                  </span>
                </div>
              </div>
            </div>

            {/* Candidate Cards List */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                  <span>📌</span>
                  <span>{lang === 'th' ? 'ข้อเสนอแนะที่ AI ค้นพบจากผู้เล่น (รอคุณครูอนุมัติ)' : 'AI Candidates Pending Review'}</span>
                </h4>
                <span className="text-xs text-slate-400 font-mono">
                  {lang === 'th' ? 'จัดเรียงตามความถี่ที่เด็กตอบผิด' : 'Sorted by frequency'}
                </span>
              </div>

              {displayCandidates.length === 0 ? (
                <div className="p-8 bg-white border border-slate-200 rounded-3xl text-center shadow-sm">
                  <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-2" />
                  <h4 className="font-bold text-slate-800 text-sm">
                    {lang === 'th' ? 'ยอดเยี่ยม! ไม่มีข้อเสนอแนะใหม่ตกค้าง' : 'All Clear! No pending AI candidates'}
                  </h4>
                  <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                    {lang === 'th'
                      ? 'คลังคำแนะนำการสอนปัจจุบันครอบคลุมข้อผิดพลาดของผู้เรียนทั้งหมดแล้ว'
                      : 'Current didactic catalog fully covers all diagnosed player errors.'}
                  </p>
                </div>
              ) : (
                displayCandidates.map((c: any) => (
                  <div
                    key={c.id}
                    className="p-5 bg-white rounded-3xl border border-slate-200/90 shadow-sm hover:shadow-md transition-all flex flex-col gap-4"
                  >
                    {/* Candidate Top Header */}
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-1 rounded-lg text-xs font-black uppercase bg-purple-100 text-purple-800 border border-purple-200">
                          {c.module_id}
                        </span>
                        <span className="text-xs font-mono font-bold text-slate-600">
                          {c.candidate_code}
                        </span>
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                          🔥 {lang === 'th' ? `ตรวจพบ ${c.occurrence_count} ครั้ง` : `Detected ${c.occurrence_count} times`}
                        </span>
                      </div>
                      <span className="text-xs font-semibold text-slate-400">
                        AI Confidence: {Math.round((c.confidence_score || 0.85) * 100)}%
                      </span>
                    </div>

                    {/* Problem Context & Input Comparison */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                      <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 flex flex-col justify-between">
                        <span className="font-bold text-slate-600 block mb-1">
                          📖 {lang === 'th' ? 'บริบทโจทย์:' : 'Problem Context:'}
                        </span>
                        <p className="font-semibold text-slate-800">{c.problem_context}</p>
                      </div>

                      <div className="p-3 bg-emerald-50/70 rounded-2xl border border-emerald-200 flex flex-col justify-between">
                        <span className="font-bold text-emerald-800 block mb-1">
                          ✅ {lang === 'th' ? 'คำตอบที่ถูกต้อง:' : 'Expected Value:'}
                        </span>
                        <span className="text-lg font-black text-emerald-700 font-mono">{c.expected_value}</span>
                      </div>

                      <div className="p-3 bg-rose-50/70 rounded-2xl border border-rose-200 flex flex-col justify-between">
                        <span className="font-bold text-rose-800 block mb-1">
                          ❌ {lang === 'th' ? 'คำตอบที่เด็กกดผิด:' : 'Student Error:'}
                        </span>
                        <span className="text-lg font-black text-rose-700 font-mono">{c.student_entered_value}</span>
                      </div>
                    </div>

                    {/* AI Reasoning & Teacher Advice */}
                    <div className="space-y-2.5 text-xs">
                      <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200">
                        <span className="font-bold text-slate-700 block mb-1">
                          🧠 {lang === 'th' ? 'สาเหตุทางความคิดที่ AI สังเคราะห์ (Root Cause):' : 'AI Root Cause:'}
                        </span>
                        <p className="text-slate-800 font-medium leading-relaxed">{c.ai_description_th}</p>
                      </div>

                      <div className="p-3 bg-amber-50 rounded-2xl border border-amber-200">
                        <span className="font-bold text-amber-900 block mb-1 flex items-center gap-1.5">
                          <Lightbulb className="w-3.5 h-3.5 text-amber-600" />
                          <span>{lang === 'th' ? 'คำแนะนำที่ AI เสนอสำหรับครู/ผู้ปกครอง:' : 'AI Suggested Teacher Advice:'}</span>
                        </span>
                        <p className="text-amber-900 font-medium leading-relaxed">{c.ai_remediation_advice_th}</p>
                      </div>

                      {c.ai_didactic_hint_th && (
                        <div className="p-3 bg-sky-50 rounded-2xl border border-sky-200">
                          <span className="font-bold text-sky-900 block mb-1">
                            💡 {lang === 'th' ? 'คำใบ้สำหรับนักเรียน (Student Conceptual Hint):' : 'Child Hint:'}
                          </span>
                          <p className="text-sky-800 font-medium leading-relaxed">{c.ai_didactic_hint_th}</p>
                        </div>
                      )}
                    </div>

                    {/* Curation Action Buttons */}
                    <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
                      <button
                        onClick={() => {
                          soundEffects.playClick();
                          setEditingCandidate(c);
                          setEditForm({
                            titleTh: c.ai_title_th,
                            descriptionTh: c.ai_description_th,
                            remediationAdviceTh: c.ai_remediation_advice_th,
                            didacticHintTh: c.ai_didactic_hint_th
                          });
                        }}
                        className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 active:scale-95"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>{lang === 'th' ? 'ปรับแก้สำนวนก่อนอนุมัติ' : 'Edit Wording'}</span>
                      </button>

                      <button
                        onClick={() => handleRejectCandidate(c.id)}
                        disabled={curationLoading}
                        className="px-3.5 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 active:scale-95"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>{lang === 'th' ? 'ปฏิเสธ (กดมั่ว)' : 'Reject / Spam'}</span>
                      </button>

                      <button
                        onClick={() => handleApproveCandidate(c)}
                        disabled={curationLoading}
                        className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-500 hover:to-teal-600 text-white rounded-xl text-xs font-black shadow-md transition-all flex items-center gap-1.5 active:scale-95"
                      >
                        <CheckCheck className="w-4 h-4" />
                        <span>{lang === 'th' ? 'อนุมัติเข้าคลังถาวร' : 'Approve & Publish'}</span>
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Approved Permanent Catalog Section */}
            {approvedDynamicBugs.length > 0 && (
              <div className="p-5 bg-white rounded-3xl border border-slate-200 shadow-sm space-y-3 mt-6">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                    <BookmarkPlus className="w-4 h-4 text-purple-600" />
                    <span>{lang === 'th' ? 'คลังคำแนะนำถาวรที่ผ่านการอนุมัติแล้ว (Approved Dynamic Catalog)' : 'Approved Dynamic Catalog'}</span>
                  </h4>
                  <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                    {approvedDynamicBugs.length} รายการ
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  {approvedDynamicBugs.map((b: any, idx: number) => (
                    <div key={idx} className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 flex flex-col justify-between gap-2">
                      <div className="flex items-center justify-between">
                        <span className="font-black text-purple-800">{b.title_th}</span>
                        <span className="font-mono text-[10px] text-slate-400">{b.bug_code}</span>
                      </div>
                      <p className="text-slate-600 line-clamp-2">{b.remediation_advice_th}</p>
                      <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1 border-t border-slate-200/60">
                        <span>อนุมัติโดย: {b.approved_by || 'Admin'}</span>
                        <span>{new Date(b.approved_at || Date.now()).toLocaleDateString('th-TH')}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* EDIT & REFINE MODAL (HUMAN-IN-THE-LOOP SAFEGUARD) */}
        {editingCandidate && (
          <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in">
            <div className="w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-100 p-6 flex flex-col gap-4 animate-pop">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <span className="w-8 h-8 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center text-sm font-bold">
                    ✏️
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-slate-800">
                      {lang === 'th' ? 'ปรับแก้สำนวนก่อนอนุมัติเข้าคลัง' : 'Edit & Refine Didactic Wording'}
                    </h3>
                    <p className="text-[11px] text-slate-400">
                      {lang === 'th' ? 'เกลาข้อความให้ถูกต้องตามหลักสูตรและเข้าใจง่าย 100%' : 'Ensure 100% pedagogical accuracy'}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setEditingCandidate(null)}
                  className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Edit Fields */}
              <div className="space-y-3 text-xs">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    ชื่อข้อผิดพลาด (Title):
                  </label>
                  <input
                    type="text"
                    value={editForm.titleTh}
                    onChange={(e) => setEditForm({ ...editForm, titleTh: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-purple-400"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    สาเหตุทางความคิด (Root Cause):
                  </label>
                  <textarea
                    rows={2}
                    value={editForm.descriptionTh}
                    onChange={(e) => setEditForm({ ...editForm, descriptionTh: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-purple-400"
                  />
                </div>

                <div>
                  <label className="font-bold text-amber-900 block mb-1">
                    💡 คำแนะนำสำหรับครูและผู้ปกครอง (Didactic Advice):
                  </label>
                  <textarea
                    rows={3}
                    value={editForm.remediationAdviceTh}
                    onChange={(e) => setEditForm({ ...editForm, remediationAdviceTh: e.target.value })}
                    className="w-full p-2.5 bg-amber-50/60 border border-amber-200 rounded-xl font-medium text-amber-950 focus:outline-hidden focus:ring-2 focus:ring-amber-400 leading-relaxed"
                  />
                </div>

                <div>
                  <label className="font-bold text-sky-900 block mb-1">
                    คำใบ้สำหรับนักเรียน (Student Hint):
                  </label>
                  <input
                    type="text"
                    value={editForm.didacticHintTh}
                    onChange={(e) => setEditForm({ ...editForm, didacticHintTh: e.target.value })}
                    className="w-full p-2.5 bg-sky-50/60 border border-sky-200 rounded-xl font-medium text-sky-950 focus:outline-hidden focus:ring-2 focus:ring-sky-400"
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
                <button
                  onClick={() => setEditingCandidate(null)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-all"
                >
                  {lang === 'th' ? 'ยกเลิก' : 'Cancel'}
                </button>
                <button
                  onClick={() => handleApproveCandidate(editingCandidate, editForm)}
                  disabled={curationLoading}
                  className="px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-700 hover:from-purple-500 hover:to-indigo-600 text-white rounded-xl text-xs font-black shadow-md transition-all active:scale-95"
                >
                  {lang === 'th' ? '💾 บันทึกและอนุมัติเข้าคลังถาวร' : 'Save & Approve to Catalog'}
                </button>
              </div>
            </div>
          </div>
        )}

      </main>

      {/* Admin Reset Learning History Modal */}
      <ResetHistoryConfirmModal
        isOpen={isResetModalOpen}
        onClose={() => setIsResetModalOpen(false)}
      />
    </div>
  );
};
