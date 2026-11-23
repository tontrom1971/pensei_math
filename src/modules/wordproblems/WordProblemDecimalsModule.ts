import { BaseWordProblemModule } from './BaseWordProblemModule';
import { DifficultyLevel } from '../../core/contracts/IMathModule';

export class WordProblemDecimalsModule extends BaseWordProblemModule {
  id = 'wp_decimals';
  name = 'โจทย์ปัญหาทศนิยม';
  nameEn = 'Decimal Word Problems';
  shortName = 'โจทย์ปัญหา ทศนิยม';
  shortNameEn = 'Word Problems (Decimals)';
  category = 'decimals' as const;
  icon = 'BookOpen';
  description = 'โจทย์ปัญหาทศนิยมการเงิน เงินทอน อัตราการใช้น้ำมัน ร้อยละส่วนลด และการบริหารงบประมาณ';
  descriptionEn = 'Financial decimals, store change, fuel efficiency rates, discounts, and utilities';
  colorScheme = {
    primary: '#9333ea',
    light: '#faf5ff',
    border: '#e9d5ff'
  };

  supportedLevels = [
    {
      level: 1 as DifficultyLevel,
      label: 'ระดับ 1: การซื้อของและเงินทอน',
      labelEn: 'Level 1: Store Purchases & Change',
      description: 'โจทย์ปัญหาการซื้อสินค้า 2 ชิ้น คำนวณยอดเงินรวมและเงินทอนจากธนบัตร',
      descriptionEn: 'Shopping with decimals: calculating total expense and change from banknotes',
      example: 'ซื้อสมุด 2 เล่ม เล่มละ 18.50 บาท ปากกา 3 ด้าม ด้ามละ 12.25 บาท จ่าย 100 บาท ได้เงินทอนกี่บาท?'
    },
    {
      level: 2 as DifficultyLevel,
      label: 'ระดับ 2: อัตราการใช้น้ำมัน (Unit Rate)',
      labelEn: 'Level 2: Fuel Efficiency Unit Rate',
      description: 'การหารทศนิยมหาระยะทางเฉลี่ยกิโลเมตรต่อน้ำมัน 1 ลิตร',
      descriptionEn: 'Decimal division calculating average kilometers per liter of fuel',
      example: 'รถแล่นได้ระยะทาง 345 กม. ใช้น้ำมัน 23 ลิตร อัตราเฉลี่ยกี่ กม./ลิตร?'
    },
    {
      level: 3 as DifficultyLevel,
      label: 'ระดับ 3: ร้อยละและส่วนลดสินค้า',
      labelEn: 'Level 3: Percentage & Discount',
      description: 'การคำนวณส่วนลดตามป้ายราคา และหาราคาขายสุทธิหลังหักส่วนลด',
      descriptionEn: 'Calculating discount amounts from percentages and finding net sale price',
      example: 'รองเท้าราคา 1,200 บาท ลดราคา 20% จะต้องจ่ายเงินกี่บาท?'
    },
    {
      level: 4 as DifficultyLevel,
      label: 'ระดับ 4: ค่าสาธารณูปโภคและงบประมาณคงเหลือ',
      labelEn: 'Level 4: Multi-Step Utility Billing',
      description: 'โจทย์ปัญหาระคนทศนิยม คำนวณค่าน้ำ ค่าไฟ และงบประมาณคงเหลือ',
      descriptionEn: 'Multi-step decimal budget optimization: water & electricity rate billing',
      example: 'ใช้น้ำ 18 หน่วย หน่วยละ 12.50 บาท ค่าไฟ 120 หน่วย หน่วยละ 4.25 บาท งบ 1,000 บาท เหลือกี่บาท?'
    }
  ];
}
