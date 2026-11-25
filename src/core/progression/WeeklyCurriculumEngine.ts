import { mathDb, IWeeklyWorksheetPack, IWeeklyWorksheetItem } from '../db/isolatedDb';
import { moduleRegistry } from '../registry/ModuleRegistry';
import { DifficultyLevel, IMathModule } from '../contracts/IMathModule';
import { PretestPlacementResult } from '../pretest/ComprehensivePretestEngine';
import { getLocalizedModuleName } from '../i18n/localizedHelpers';

const API_BASE_URL = 'http://localhost:3001/api';

export class WeeklyCurriculumEngine {
  /**
   * Helper to format week label in Thai
   */
  private static formatWeekLabel(weekNum: number, start: Date, end: Date): string {
    const thaiMonths = [
      'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.',
      'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'
    ];
    const sStr = `${start.getDate()} ${thaiMonths[start.getMonth()]}`;
    const eStr = `${end.getDate()} ${thaiMonths[end.getMonth()]}`;
    return `สัปดาห์ที่ ${weekNum} (${sStr} - ${eStr})`;
  }

  /**
   * Helper to format week label in English
   */
  private static formatWeekLabelEn(weekNum: number, start: Date, end: Date): string {
    const enMonths = [
      'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
      'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
    ];
    const sStr = `${start.getDate()} ${enMonths[start.getMonth()]}`;
    const eStr = `${end.getDate()} ${enMonths[end.getMonth()]}`;
    return `Week ${weekNum} (${sStr} - ${eStr})`;
  }

  /**
   * Dynamic Curriculum Sequence Discovery:
   * Returns all modules currently registered in ModuleRegistry.
   * Future modules added to ModuleRegistry are automatically discovered and integrated.
   */
  public static getCurriculumSequence(): IMathModule[] {
    const all = moduleRegistry.getAll();
    if (all.length > 0) return all;
    return [];
  }

  /**
   * Dynamic Computation-to-Word-Problem Pairing:
   * Finds the applied word problem module that pairs with a computational module.
   * Enables Sheet 4 to automatically introduce real-world word problems.
   */
  public static getPairedWordProblemModule(mod: IMathModule): IMathModule | null {
    // If the module is already a word problem module, it has no separate paired WP module
    if (mod.id.startsWith('wp_')) {
      return null;
    }

    const sequence = this.getCurriculumSequence();

    // 1. Established standard pairings
    const knownPairings: Record<string, string> = {
      addition: 'wp_add_sub',
      subtraction: 'wp_add_sub',
      multiplication: 'wp_mul_div',
      division: 'wp_mul_div',
      measurement: 'measurement',
      fractions: 'wp_fractions',
      decimals: 'wp_decimals'
    };

    if (knownPairings[mod.id]) {
      const match = moduleRegistry.get(knownPairings[mod.id]);
      if (match) return match;
    }

    // 2. Dynamic discovery for future modules:
    // Check if the immediately following module in sequence is a word problem
    const currentIndex = sequence.findIndex((m) => m.id === mod.id);
    if (currentIndex !== -1 && currentIndex + 1 < sequence.length) {
      const nextMod = sequence[currentIndex + 1];
      if (nextMod.id.startsWith('wp_') && (nextMod.category === mod.category || nextMod.id.includes(mod.id))) {
        return nextMod;
      }
    }

    // 3. Fallback discovery by category or 'wp_' prefix pattern
    const categoryMatch = sequence.find(
      (m) => m.id.startsWith('wp_') && (m.category === mod.category || m.id.includes(mod.id))
    );
    return categoryMatch || null;
  }

  /**
   * Dynamic Weekly Module Selector:
   * Determines the active Core module and level for Week N based strictly on Pretest placement.
   */
  public static determineWeeklyModule(
    weekNumber: number,
    placement: PretestPlacementResult | null
  ): {
    coreMod: IMathModule;
    coreLevel: DifficultyLevel;
    targetIndex: number;
    sequence: IMathModule[];
  } {
    const sequence = this.getCurriculumSequence();
    if (sequence.length === 0) {
      throw new Error('No modules registered in ModuleRegistry.');
    }

    // User Rule: Starting point must strictly be based on Pretest placement
    let startIndex = 0;
    const baseLevel = (placement?.recommendedLevel || 1) as DifficultyLevel;

    if (placement?.recommendedModuleId) {
      const foundIdx = sequence.findIndex((m) => m.id === placement.recommendedModuleId);
      if (foundIdx !== -1) {
        startIndex = foundIdx;
      }
    }

    // Advance along the dynamic sequence as weekNumber progresses
    const relativeOffset = Math.max(0, weekNumber - 1);
    const targetIndex = (startIndex + relativeOffset) % sequence.length;
    const spiralCycle = Math.floor((startIndex + relativeOffset) / sequence.length);
    const coreLevel = Math.min(4, baseLevel + spiralCycle) as DifficultyLevel;

    const coreMod = sequence[targetIndex] || sequence[0];
    return { coreMod, coreLevel, targetIndex, sequence };
  }

  /**
   * Ensure there is an active weekly pack for the student.
   * If none exists, automatically generates a new tailored pack.
   */
  static async ensureCurrentWeekPack(
    userId: string = 'default_student'
  ): Promise<IWeeklyWorksheetPack> {
    // 1. Look for existing active pack in local Dexie DB
    const activePack = await mathDb.weeklyWorksheetPacks
      .where('userId')
      .equals(userId)
      .and((p) => p.status === 'active')
      .first();

    if (activePack) {
      return activePack;
    }

    // 2. Count existing packs to determine next week number
    const count = await mathDb.weeklyWorksheetPacks
      .where('userId')
      .equals(userId)
      .count();

    const nextWeekNum = count + 1;

    // 3. Retrieve student's current placement and active misconceptions
    let placement: PretestPlacementResult | null = null;
    try {
      const stored = localStorage.getItem('pensei_math_placement');
      if (stored) placement = JSON.parse(stored);
    } catch {}

    const activeBugs = await mathDb.studentMisconceptions
      .filter((m) => m.status !== 'resolved')
      .toArray();

    // 4. Generate new weekly pack
    return await this.generateWeeklyPack(userId, nextWeekNum, placement, activeBugs);
  }

  /**
   * Generate a tailored 4-worksheet weekly pack dynamically
   */
  static async generateWeeklyPack(
    userId: string,
    weekNumber: number,
    placement: PretestPlacementResult | null,
    activeBugs: any[]
  ): Promise<IWeeklyWorksheetPack> {
    const now = new Date();
    const startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const endDate = new Date(startDate.getTime() + 7 * 86400000);
    const weekLabelTh = this.formatWeekLabel(weekNumber, startDate, endDate);
    const weekLabelEn = this.formatWeekLabelEn(weekNumber, startDate, endDate);

    // Dynamic Curriculum Discovery: determine core unit and level for this week
    const { coreMod, coreLevel, targetIndex, sequence } = this.determineWeeklyModule(weekNumber, placement);

    const coreNameTh = getLocalizedModuleName(coreMod.id, 'th');
    const coreNameEn = getLocalizedModuleName(coreMod.id, 'en');

    // 1. Sheet 1: Targeted Remediation (Formula 2:3) or Dynamic Foundation Review
    let sheet1: IWeeklyWorksheetItem;
    if (activeBugs && activeBugs.length > 0) {
      const bug = activeBugs[0];
      const bugMod = moduleRegistry.get(bug.domain) || coreMod;
      const bugNameTh = getLocalizedModuleName(bugMod.id, 'th');
      const bugNameEn = getLocalizedModuleName(bugMod.id, 'en');

      sheet1 = {
        sheetId: `ws_${Date.now()}_1_rem`,
        titleTh: `🛠️ ซ่อมแซมจุดอ่อน: ${bugNameTh}`,
        titleEn: `🛠️ Targeted Remediation: ${bugNameEn}`,
        moduleId: bugMod.id,
        level: Math.max(1, coreLevel - 1) as DifficultyLevel,
        sheetType: 'remediation',
        remediationBugCode: bug.bugCode,
        status: 'not_started'
      };
    } else {
      // Dynamic Foundation Review: Preceding unit in the sequence
      const prevIndex = (targetIndex - 1 + sequence.length) % sequence.length;
      const foundationMod = sequence[prevIndex] || coreMod;
      const fNameTh = getLocalizedModuleName(foundationMod.id, 'th');
      const fNameEn = getLocalizedModuleName(foundationMod.id, 'en');

      sheet1 = {
        sheetId: `ws_${Date.now()}_1_rem`,
        titleTh: `🛠️ ปูพื้นฐานความมั่นใจ: ${fNameTh}`,
        titleEn: `🛠️ Foundation Review: ${fNameEn}`,
        moduleId: foundationMod.id,
        level: 1 as DifficultyLevel,
        sheetType: 'remediation',
        status: 'not_started'
      };
    }

    // 2. Sheet 2: Core Skill Mastery (Main Curriculum)
    const sheet2: IWeeklyWorksheetItem = {
      sheetId: `ws_${Date.now()}_2_core`,
      titleTh: `📚 ทักษะหลักประจำสัปดาห์: ${coreNameTh} (ระดับ ${coreLevel})`,
      titleEn: `📚 Weekly Core Mastery: ${coreNameEn} (L${coreLevel})`,
      moduleId: coreMod.id,
      level: coreLevel,
      sheetType: 'core',
      status: 'not_started'
    };

    // 3. Sheet 3: Dynamic Spaced Interleaved Review
    // Dynamic review pool: any module in sequence other than current core
    const reviewPool = sequence.filter((m) => m.id !== coreMod.id);
    const reviewMod = reviewPool[Math.floor(Math.random() * reviewPool.length)] || coreMod;
    const reviewLevel = Math.max(1, Math.min(coreLevel, 2)) as DifficultyLevel;
    const rNameTh = getLocalizedModuleName(reviewMod.id, 'th');
    const rNameEn = getLocalizedModuleName(reviewMod.id, 'en');

    const sheet3: IWeeklyWorksheetItem = {
      sheetId: `ws_${Date.now()}_3_rev`,
      titleTh: `🔄 ทบทวนผสมผสาน: ${rNameTh} (ระดับ ${reviewLevel})`,
      titleEn: `🔄 Spaced Review: ${rNameEn} (L${reviewLevel})`,
      moduleId: reviewMod.id,
      level: reviewLevel,
      sheetType: 'review',
      status: 'not_started'
    };

    // 4. Sheet 4: Applied Challenge / Weekly Boss Sheet
    // User Decision: "ภารกิจท้าทายสามารถนำโจทย์ปัญหาเข้ามาได้เลย"
    const pairedWpMod = this.getPairedWordProblemModule(coreMod);
    let sheet4: IWeeklyWorksheetItem;

    if (pairedWpMod) {
      // Computation unit -> Bring in the paired Word Problem directly!
      const wpNameTh = getLocalizedModuleName(pairedWpMod.id, 'th');
      const wpNameEn = getLocalizedModuleName(pairedWpMod.id, 'en');

      sheet4 = {
        sheetId: `ws_${Date.now()}_4_chal`,
        titleTh: `🏆 ภารกิจท้าทายประยุกต์: ${wpNameTh} (ระดับ ${coreLevel})`,
        titleEn: `🏆 Applied Challenge: ${wpNameEn} (L${coreLevel})`,
        moduleId: pairedWpMod.id,
        level: coreLevel,
        sheetType: 'challenge',
        status: 'not_started'
      };
    } else if (coreMod.id.startsWith('wp_')) {
      // Already a Word Problem week -> Elevate to Advanced / Competition challenge level!
      const challengeLevel = Math.min(4, coreLevel + 1) as DifficultyLevel;

      sheet4 = {
        sheetId: `ws_${Date.now()}_4_chal`,
        titleTh: `🏆 ภารกิจท้าทายโจทย์ปัญหาขั้นสูง: ${coreNameTh} (ระดับ ${challengeLevel})`,
        titleEn: `🏆 Advanced Word Problem Challenge: ${coreNameEn} (L${challengeLevel})`,
        moduleId: coreMod.id,
        level: challengeLevel,
        sheetType: 'challenge',
        status: 'not_started'
      };
    } else {
      // General fallback if no paired word problem exists
      const challengeLevel = Math.min(4, coreLevel + 1) as DifficultyLevel;

      sheet4 = {
        sheetId: `ws_${Date.now()}_4_chal`,
        titleTh: `🏆 ภารกิจท้าทายประจำสัปดาห์: ${coreNameTh} (ระดับ ${challengeLevel})`,
        titleEn: `🏆 Weekly Challenge: ${coreNameEn} (L${challengeLevel})`,
        moduleId: coreMod.id,
        level: challengeLevel,
        sheetType: 'challenge',
        status: 'not_started'
      };
    }

    const newPack: IWeeklyWorksheetPack = {
      id: `wp_${userId}_w${weekNumber}_${Date.now()}`,
      userId,
      weekNumber,
      weekLabelTh,
      weekLabelEn,
      startDate,
      endDate,
      status: 'active',
      approvalStatus: 'auto_approved', // Auto-Approved by Default!
      approvedBy: 'Dynamic Curriculum Engine',
      approvedAt: new Date(),
      worksheets: [sheet1, sheet2, sheet3, sheet4],
      totalStarsEarned: 0,
      completionPercentage: 0,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    // Save to Dexie
    await mathDb.weeklyWorksheetPacks.put(newPack);

    // Sync to MySQL in background
    this.syncPackToBackend(newPack).catch(() => {});

    return newPack;
  }

  /**
   * Mark a worksheet completed in the active pack
   */
  static async completeWorksheetInPack(
    packId: string,
    sheetId: string,
    stats: {
      ratingGrade: 'S' | 'A' | 'B' | 'C';
      starsEarned: number;
      durationSeconds: number;
    }
  ): Promise<IWeeklyWorksheetPack | null> {
    const pack = await mathDb.weeklyWorksheetPacks.get(packId);
    if (!pack) return null;

    const sheetIndex = pack.worksheets.findIndex((w) => w.sheetId === sheetId);
    if (sheetIndex === -1) return pack;

    pack.worksheets[sheetIndex] = {
      ...pack.worksheets[sheetIndex],
      status: 'completed',
      ratingGrade: stats.ratingGrade,
      starsEarned: stats.starsEarned,
      durationSeconds: stats.durationSeconds,
      completedAt: new Date()
    };

    // Recompute total stars and completion percentage
    const completedCount = pack.worksheets.filter((w) => w.status === 'completed').length;
    pack.completionPercentage = Math.round((completedCount / pack.worksheets.length) * 100);
    pack.totalStarsEarned = pack.worksheets.reduce((sum, w) => sum + (w.starsEarned || 0), 0);
    pack.updatedAt = new Date();

    if (completedCount === pack.worksheets.length) {
      pack.status = 'completed';
    }

    await mathDb.weeklyWorksheetPacks.put(pack);
    this.syncPackToBackend(pack).catch(() => {});

    return pack;
  }

  /**
   * Admin: Approve a pending pack
   */
  static async approvePack(packId: string, approvedBy: string = 'Admin'): Promise<void> {
    const pack = await mathDb.weeklyWorksheetPacks.get(packId);
    if (!pack) return;

    pack.approvalStatus = 'admin_approved';
    pack.approvedBy = approvedBy;
    pack.approvedAt = new Date();
    pack.updatedAt = new Date();

    await mathDb.weeklyWorksheetPacks.put(pack);
    this.syncPackToBackend(pack).catch(() => {});
  }

  /**
   * Admin: Override worksheets inside a weekly pack
   */
  static async overridePack(
    packId: string,
    updatedWorksheets: IWeeklyWorksheetItem[],
    approvedBy: string = 'Admin'
  ): Promise<IWeeklyWorksheetPack | null> {
    const pack = await mathDb.weeklyWorksheetPacks.get(packId);
    if (!pack) return null;

    pack.worksheets = updatedWorksheets;
    pack.approvalStatus = 'admin_approved';
    pack.approvedBy = approvedBy;
    pack.approvedAt = new Date();
    pack.updatedAt = new Date();

    await mathDb.weeklyWorksheetPacks.put(pack);
    this.syncPackToBackend(pack).catch(() => {});

    return pack;
  }

  /**
   * Admin: Regenerate a weekly pack with fresh questions/pillars
   */
  static async regeneratePack(packId: string): Promise<IWeeklyWorksheetPack | null> {
    const pack = await mathDb.weeklyWorksheetPacks.get(packId);
    if (!pack) return null;

    // Remove old pack and generate anew with same weekNumber
    await mathDb.weeklyWorksheetPacks.delete(packId);

    let placement: PretestPlacementResult | null = null;
    try {
      const stored = localStorage.getItem('pensei_math_placement');
      if (stored) placement = JSON.parse(stored);
    } catch {}

    const activeBugs = await mathDb.studentMisconceptions
      .filter((m) => m.status !== 'resolved')
      .toArray();

    return await this.generateWeeklyPack(pack.userId, pack.weekNumber, placement, activeBugs);
  }

  /**
   * Async sync weekly pack to MySQL backend
   */
  private static async syncPackToBackend(pack: IWeeklyWorksheetPack): Promise<void> {
    try {
      await fetch(`${API_BASE_URL}/weekly-packs`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(pack)
      });
    } catch (e) {
      // Offline-first graceful fallback
    }
  }
}
