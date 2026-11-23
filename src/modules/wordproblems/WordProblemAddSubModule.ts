import { BaseWordProblemModule } from './BaseWordProblemModule';
import { DifficultyLevel } from '../../core/contracts/IMathModule';

export class WordProblemAddSubModule extends BaseWordProblemModule {
  id = 'wp_add_sub';
  name = 'โจทย์ปัญหาการบวกและการลบ';
  nameEn = 'Addition & Subtraction Word Problems';
  shortName = 'โจทย์ปัญหา บวกลบ';
  shortNameEn = 'Word Problems (+/−)';
  category = 'arithmetic' as const;
  icon = 'BookOpen';
  description = 'ฝึกวิเคราะห์โจทย์ปัญหาบวกลบ 4 ขั้นตอนของโพลยา พร้อมแผนภาพ Bar Model';
  descriptionEn = "Solve addition & subtraction word problems using Polya's 4 steps & Bar Models";
  colorScheme = {
    primary: '#0d9488',
    light: '#f0fdfa',
    border: '#99f6e4'
  };

  supportedLevels = [
    {
      level: 1 as DifficultyLevel,
      label: 'ระดับ 1: โจทย์ปัญหา 1 ขั้นตอน',
      labelEn: 'Level 1: 1-Step Word Problems',
      description: 'โจทย์ปัญหาการบวกหรือลบพื้นฐาน แสดงแบบจำลองส่วนย่อย-ส่วนรวม (Part-Whole)',
      descriptionEn: 'Foundational 1-step addition/subtraction problems with Part-Whole Bar Models',
      example: 'มีเงิน 350 บาท พ่อให้อีก 250 บาท รวมมีเงินกี่บาท?'
    },
    {
      level: 2 as DifficultyLevel,
      label: 'ระดับ 2: โจทย์ปัญหาบวกลบระคน 2 ขั้นตอน',
      labelEn: 'Level 2: 2-Step Mixed (+/−)',
      description: 'โจทย์ปัญหาการเปลี่ยนแปลงจำนวน สินค้าคงคลัง ซื้อเพิ่ม-ขายไป',
      descriptionEn: 'Inventory change, sales, and restocking 2-step combined word problems',
      example: 'มีของ 450 ชิ้น ขายไป 180 ชิ้น สั่งเพิ่ม 230 ชิ้น เหลือทั้งหมดกี่ชิ้น?'
    },
    {
      level: 3 as DifficultyLevel,
      label: 'ระดับ 3: โจทย์ปัญหาเปรียบเทียบ (Comparison)',
      labelEn: 'Level 3: Comparison Bar Models',
      description: 'โจทย์เปรียบเทียบความต่างและผลรวมสองจำนวน (Comparison Bar Model)',
      descriptionEn: 'Comparison Bar Models solving for unknowns given differences and totals',
      example: 'สองคนมีเงินรวมกัน 940 บาท คนแรกมีมากกว่าคนที่สอง 140 บาท คนที่สองมีกี่บาท?'
    },
    {
      level: 4 as DifficultyLevel,
      label: 'ระดับ 4: โจทย์ปัญหาขั้นสูง / การย้ายค่าเฉลี่ย',
      labelEn: 'Level 4: Advanced Transfer Challenges',
      description: 'โจทย์ปัญหาระดับแข่งขัน การย้ายจำนวนเพื่อให้มีค่าเท่ากันอย่างสมดุล',
      descriptionEn: 'Advanced competition problems: equalizing amounts between sets via transfer',
      example: 'กล่อง A มี 380 ชิ้น กล่อง B มี 240 ชิ้น ต้องย้ายจาก A ไป B กี่ชิ้นจึงจะเท่ากัน?'
    }
  ];
}
