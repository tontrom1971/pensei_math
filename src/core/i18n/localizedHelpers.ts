import { IMathProblem } from '../contracts/IMathModule';
import { moduleRegistry } from '../registry/ModuleRegistry';

export const MODULE_NAMES_I18N: Record<string, { th: string; en: string }> = {
  addition: { th: 'การบวกแนวตั้ง', en: 'Vertical Addition' },
  subtraction: { th: 'การลบแนวตั้ง', en: 'Vertical Subtraction' },
  wp_add_sub: { th: 'โจทย์ปัญหาการบวกและการลบ', en: 'Addition & Subtraction Word Problems' },
  multiplication: { th: 'การคูณแนวตั้ง', en: 'Vertical Multiplication' },
  division: { th: 'การหารยาว', en: 'Long Division' },
  wp_mul_div: { th: 'โจทย์ปัญหาการคูณและการหาร', en: 'Multiplication & Division Word Problems' },
  fractions: { th: 'เศษส่วน', en: 'Fractions' },
  wp_fractions: { th: 'โจทย์ปัญหาเศษส่วน', en: 'Fraction Word Problems' },
  decimals: { th: 'ทศนิยม', en: 'Decimals' },
  wp_decimals: { th: 'โจทย์ปัญหาทศนิยม', en: 'Decimal Word Problems' }
};

export function getLocalizedModuleName(moduleId: string, lang: 'th' | 'en'): string {
  if (MODULE_NAMES_I18N[moduleId]) {
    return MODULE_NAMES_I18N[moduleId][lang] || MODULE_NAMES_I18N[moduleId].th;
  }
  const m = moduleRegistry.get(moduleId);
  if (!m) return moduleId;
  if (lang === 'en') {
    return m.nameEn || m.shortNameEn || m.id;
  }
  return m.name || m.shortName || m.id;
}

export function getLocalizedProblemTitle(prob?: IMathProblem | null, lang: 'th' | 'en' = 'th'): string {
  if (!prob) return '';
  if (lang === 'en') {
    return prob.titleEn || prob.title || prob.id;
  }
  return prob.titleTh || prob.title || prob.id;
}

export function getLocalizedProblemInstruction(prob?: IMathProblem | null, lang: 'th' | 'en' = 'th'): string {
  if (!prob) return '';
  if (lang === 'en') {
    return prob.instructionEn || prob.instruction;
  }
  return prob.instructionTh || prob.instruction;
}

export function getLocalizedWorksheetTitle(
  item: { moduleId: string; level: number; worksheetTitle?: string },
  lang: 'th' | 'en'
): string {
  const modName = getLocalizedModuleName(item.moduleId, lang);
  if (lang === 'en') {
    return `Worksheet: ${modName} (Level ${item.level})`;
  }
  return `ใบงาน: ${modName} (ระดับ ${item.level})`;
}

export function getLocalizedWeekLabel(
  pack?: { weekLabelTh?: string; weekLabelEn?: string; weekNumber?: number } | null,
  lang: 'th' | 'en' = 'th'
): string {
  if (!pack) return '';
  if (lang === 'en') {
    return pack.weekLabelEn || (pack.weekNumber ? `Week ${pack.weekNumber}` : (pack.weekLabelTh || ''));
  }
  return pack.weekLabelTh || (pack.weekNumber ? `สัปดาห์ที่ ${pack.weekNumber}` : '');
}
