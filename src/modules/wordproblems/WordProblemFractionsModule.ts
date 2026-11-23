import { BaseWordProblemModule } from './BaseWordProblemModule';
import { DifficultyLevel } from '../../core/contracts/IMathModule';

export class WordProblemFractionsModule extends BaseWordProblemModule {
  id = 'wp_fractions';
  name = 'โจทย์ปัญหาเศษส่วน';
  nameEn = 'Fraction Word Problems';
  shortName = 'โจทย์ปัญหา เศษส่วน';
  shortNameEn = 'Word Problems (Fractions)';
  category = 'fractions' as const;
  icon = 'BookOpen';
  description = 'แก้โจทย์ปัญหาเศษส่วนในชีวิตจริง โจทย์เศษส่วนของที่เหลือด้วยโมเดลแตกกิ่ง (Branching Model)';
  descriptionEn = 'Solve real-world fraction word problems and fraction-of-remainder branching models';
  colorScheme = {
    primary: '#ea580c',
    light: '#fff7ed',
    border: '#fed7aa'
  };

  supportedLevels = [
    {
      level: 1 as DifficultyLevel,
      label: 'ระดับ 1: การบวกและเปรียบเทียบเศษส่วน',
      labelEn: 'Level 1: Fraction Addition & Comparison',
      description: 'โจทย์ปัญหาเศษส่วน 1 ขั้นตอน เช่น ความยาวริบบิ้น หรือส่วนผสมอาหาร',
      descriptionEn: 'Single-step fraction addition and comparison problems (ribbon lengths)',
      example: 'ริบบิ้นแดงยาว 3/7 เมตร สีขาวยาวกว่า 2/7 เมตร สีขาวยาวกี่เมตร?'
    },
    {
      level: 2 as DifficultyLevel,
      label: 'ระดับ 2: การหารเศษส่วนในชีวิตจริง',
      labelEn: 'Level 2: Fraction Division Sharing',
      description: 'การแบ่งของเหลว น้ำส้ม น้ำผลไม้ เทใส่แก้วขนาดเท่าๆ กัน',
      descriptionEn: 'Partitioning liquid volume into equal portion glasses via fraction division',
      example: 'มีน้ำผลไม้ 3/2 ลิตร เทใส่แก้วละ 1/4 ลิตร จะได้กี่แก้ว?'
    },
    {
      level: 3 as DifficultyLevel,
      label: 'ระดับ 3: เศษส่วนของส่วนที่เหลือ (Fraction of Remainder)',
      labelEn: 'Level 3: Fraction of Remainder Branching',
      description: 'โจทย์ปัญหา สสวท. ยอดนิยม การใช้จ่ายวันที่ 1 แล้วใช้วันที่ 2 จากส่วนที่เหลือ',
      descriptionEn: 'Classic IPST problem: spending a fraction of remaining money with branching bar model',
      example: 'มีเงิน 600 บาท วันแรกใช้ไป 1/3 วันที่สองใช้ 1/2 ของที่เหลือ จะเหลือเงินกี่บาท?'
    },
    {
      level: 4 as DifficultyLevel,
      label: 'ระดับ 4: การจัดสรรพื้นที่และงบประมาณ 2 ขั้น',
      labelEn: 'Level 4: Multi-Tier Fraction Allocation',
      description: 'โจทย์ปัญหาเศษส่วนระคนขั้นสูง การจัดสรรที่ดินและงบประมาณแบบต่อเนื่อง',
      descriptionEn: 'Advanced multi-tier remainder land allocation and O-NET challenge problems',
      example: 'มีที่ดิน 60 ไร่ ปลูกข้าวโพด 1/3 ปลูกผัก 1/4 ของที่เหลือ ที่เหลือสร้างบ้านกี่ไร่?'
    }
  ];
}
