import { BaseWordProblemModule } from './BaseWordProblemModule';
import { DifficultyLevel } from '../../core/contracts/IMathModule';

export class WordProblemMulDivModule extends BaseWordProblemModule {
  id = 'wp_mul_div';
  name = 'โจทย์ปัญหาการคูณและการหาร';
  nameEn = 'Multiplication & Division Word Problems';
  shortName = 'โจทย์ปัญหา คูณหาร';
  shortNameEn = 'Word Problems (×/÷)';
  category = 'arithmetic' as const;
  icon = 'BookOpen';
  description = 'ฝึกแก้โจทย์ปัญหาคูณหาร บัญญัติไตรยางศ์ และอัตราส่วน ด้วยโมเดลบล็อกเท่ากัน (Equal Units)';
  descriptionEn = 'Master multiplication, division, unitary proportion, and ratio models';
  colorScheme = {
    primary: '#2563eb',
    light: '#eff6ff',
    border: '#bfdbfe'
  };

  supportedLevels = [
    {
      level: 1 as DifficultyLevel,
      label: 'ระดับ 1: จัดกลุ่มเท่ากันและปัดเศษ',
      labelEn: 'Level 1: Equal Grouping & Real-World Rounding',
      description: 'โจทย์ปัญหาการจัดกลุ่มสิ่งของ รถโดยสาร การแบ่งพร้อมปัดเศษในชีวิตจริง',
      descriptionEn: 'Real-world sharing with rounding up remainders (van capacity/grouping)',
      example: 'คน 55 คน เช่ารถตู้คันละ 12 ที่นั่ง ต้องเช่าอย่างน้อยกี่คัน?'
    },
    {
      level: 2 as DifficultyLevel,
      label: 'ระดับ 2: โจทย์ปัญหาคูณหารระคน 2 ขั้นตอน',
      labelEn: 'Level 2: 2-Step Mixed (×/÷)',
      description: 'การเก็บเกี่ยวผลผลิต คัดส่วนเสียออก แล้วแบ่งบรรจุกล่องเท่าๆ กัน',
      descriptionEn: 'Harvest packing, subtracting damaged items before division into boxes',
      example: 'เก็บผลไม้ได้ 380 กก. เสีย 20 กก. บรรจุกล่องละ 15 กก. ได้กี่กล่อง?'
    },
    {
      level: 3 as DifficultyLevel,
      label: 'ระดับ 3: บัญญัติไตรยางศ์ (Unitary Method)',
      labelEn: 'Level 3: Unitary Method & Proportion',
      description: 'โจทย์ปัญหาสัดส่วนการซื้อขาย เทียบหาค่าต่อ 1 หน่วย แล้วคูณขยาย',
      descriptionEn: 'Proportion problems: finding unit rate first, then scaling up to target',
      example: 'ไข่ไก่ 10 ฟอง ราคา 45 บาท ถ้าซื้อ 30 ฟอง จะต้องจ่ายเงินกี่บาท?'
    },
    {
      level: 4 as DifficultyLevel,
      label: 'ระดับ 4: อัตราส่วนและโจทย์ปัญหาหลายส่วน',
      labelEn: 'Level 4: Multi-Unit Ratio Challenges',
      description: 'โจทย์ปัญหาอัตราส่วนนักเรียนชาย-หญิง หรือสิ่งของหลายหน่วยเท่ากัน',
      descriptionEn: 'Multi-bar equal units ratio models and IPST contest questions',
      example: 'อัตราส่วนชายต่อหญิงเป็น 3 : 4 ถ้ามีชาย 18 คน จะมีหญิงทั้งหมดกี่คน?'
    }
  ];
}
