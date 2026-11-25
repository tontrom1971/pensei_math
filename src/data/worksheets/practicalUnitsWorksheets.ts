export interface IMeasurementItem {
  id: string;
  nameTh: string;
  nameEn: string;
  type: 'pencil' | 'paperclip' | 'toothbrush' | 'matchstick' | 'eraser' | 'crayon' | 'key' | 'flashdrive' | 'spoon' | 'glue';
  startCm: number;
  endCm: number;
  unit: string;
  questionTh: string;
  questionEn: string;
  answer: number;
  hintTh: string;
}

export interface IUnitConversionItem {
  id: string;
  questionTh: string;
  questionEn: string;
  givenValue: number;
  fromUnit: string;
  toUnit: string;
  answer: number;
  hintTh: string;
}

export interface IEstimationItem {
  id: string;
  scenarioTh: string;
  scenarioEn: string;
  questionTh: string;
  options: { labelTh: string; value: string; isCorrect: boolean }[];
  hintTh: string;
}

export interface IMeasurementWordProblem {
  id: string;
  questionTh: string;
  questionEn: string;
  answer: number;
  unit: string;
  hintTh: string;
}

export interface IPerimeterItem {
  id: string;
  shapeType: 'rectangle' | 'square' | 'triangle';
  dimensions: { width?: number; height?: number; side?: number; a?: number; b?: number; c?: number };
  unit: string;
  questionTh: string;
  answer: number;
  hintTh: string;
}

/**
 * 3C-1: การวัดความยาวด้วยไม้บรรทัด (Zero-origin & Non-zero offset)
 */
export const WORKSHEET_3C_1: IMeasurementItem[] = [
  {
    id: '3c1_01',
    nameTh: 'ดินสอ',
    nameEn: 'Pencil',
    type: 'pencil',
    startCm: 0,
    endCm: 8,
    unit: 'ซม.',
    questionTh: 'ดินสอยาวกี่เซนติเมตร?',
    questionEn: 'How many centimeters long is the pencil?',
    answer: 8,
    hintTh: 'ดินสอเริ่มต้นที่เลข 0 และปลายอยู่ที่เลข 8 ดังนั้นยาว 8 - 0 = 8 ซม.'
  },
  {
    id: '3c1_02',
    nameTh: 'คลิปหนีบกระดาษ',
    nameEn: 'Paperclip',
    type: 'paperclip',
    startCm: 0,
    endCm: 3,
    unit: 'ซม.',
    questionTh: 'คลิปหนีบกระดาษยาวกี่เซนติเมตร?',
    questionEn: 'How many centimeters long is the paperclip?',
    answer: 3,
    hintTh: 'คลิปหนีบกระดาษเริ่มต้นที่เลข 0 และปลายอยู่ที่เลข 3 ดังนั้นยาว 3 ซม.'
  },
  {
    id: '3c1_03',
    nameTh: 'แปรงสีฟัน',
    nameEn: 'Toothbrush',
    type: 'toothbrush',
    startCm: 0,
    endCm: 15,
    unit: 'ซม.',
    questionTh: 'แปรงสีฟันยาวกี่เซนติเมตร?',
    questionEn: 'How many centimeters long is the toothbrush?',
    answer: 15,
    hintTh: 'แปรงสีฟันเริ่มต้นที่เลข 0 และปลายอยู่ที่เลข 15 ดังนั้นยาว 15 ซม.'
  },
  {
    id: '3c1_04',
    nameTh: 'ไม้ขีดไฟ',
    nameEn: 'Matchstick',
    type: 'matchstick',
    startCm: 2,
    endCm: 7,
    unit: 'ซม.',
    questionTh: 'ไม้ขีดไฟยาวกี่เซนติเมตร?',
    questionEn: 'How many centimeters long is the matchstick?',
    answer: 5,
    hintTh: 'ไม้บรรทัดไม่ได้เริ่มที่ 0! ให้นำจุดปลายลบด้วยจุดเริ่มต้น: 7 − 2 = 5 ซม.'
  },
  {
    id: '3c1_05',
    nameTh: 'ยางลบ',
    nameEn: 'Eraser',
    type: 'eraser',
    startCm: 3,
    endCm: 7,
    unit: 'ซม.',
    questionTh: 'ยางลบยาวกี่เซนติเมตร?',
    questionEn: 'How many centimeters long is the eraser?',
    answer: 4,
    hintTh: 'ยางลบวางจากขีด 3 ถึง 7 ซม. นำจุดปลายลบด้วยจุดเริ่มต้น: 7 − 3 = 4 ซม.'
  },
  {
    id: '3c1_06',
    nameTh: 'สีเทียน',
    nameEn: 'Crayon',
    type: 'crayon',
    startCm: 0,
    endCm: 9,
    unit: 'ซม.',
    questionTh: 'สีเทียนยาวกี่เซนติเมตร?',
    questionEn: 'How many centimeters long is the crayon?',
    answer: 9,
    hintTh: 'สีเทียนเริ่มต้นที่เลข 0 และปลายอยู่ที่เลข 9 ดังนั้นยาว 9 ซม.'
  },
  {
    id: '3c1_07',
    nameTh: 'กุญแจ',
    nameEn: 'Key',
    type: 'key',
    startCm: 4,
    endCm: 10,
    unit: 'ซม.',
    questionTh: 'กุญแจยาวกี่เซนติเมตร?',
    questionEn: 'How many centimeters long is the key?',
    answer: 6,
    hintTh: 'กุญแจเริ่มที่ 4 ซม. สิ้นสุดที่ 10 ซม. ความยาว = 10 − 4 = 6 ซม.'
  },
  {
    id: '3c1_08',
    nameTh: 'แฟลชไดรฟ์',
    nameEn: 'Flash Drive',
    type: 'flashdrive',
    startCm: 1,
    endCm: 8,
    unit: 'ซม.',
    questionTh: 'แฟลชไดรฟ์ยาวกี่เซนติเมตร?',
    questionEn: 'How many centimeters long is the flash drive?',
    answer: 7,
    hintTh: 'แฟลชไดรฟ์เริ่มที่ 1 ซม. สิ้นสุดที่ 8 ซม. ความยาว = 8 − 1 = 7 ซม.'
  },
  {
    id: '3c1_09',
    nameTh: 'ช้อน',
    nameEn: 'Spoon',
    type: 'spoon',
    startCm: 0,
    endCm: 12,
    unit: 'ซม.',
    questionTh: 'ช้อนยาวกี่เซนติเมตร?',
    questionEn: 'How many centimeters long is the spoon?',
    answer: 12,
    hintTh: 'ช้อนเริ่มต้นที่เลข 0 และปลายอยู่ที่เลข 12 ดังนั้นยาว 12 ซม.'
  },
  {
    id: '3c1_10',
    nameTh: 'กาวแท่ง',
    nameEn: 'Glue Stick',
    type: 'glue',
    startCm: 5,
    endCm: 15,
    unit: 'ซม.',
    questionTh: 'กาวแท่งยาวกี่เซนติเมตร?',
    questionEn: 'How many centimeters long is the glue stick?',
    answer: 10,
    hintTh: 'กาวแท่งเริ่มที่ 5 ซม. สิ้นสุดที่ 15 ซม. ความยาว = 15 − 5 = 10 ซม.'
  }
];

/**
 * 3C-2: การแปลงหน่วยความยาว (มม. <-> ซม. <-> ม.)
 */
export const WORKSHEET_3C_2: IUnitConversionItem[] = [
  {
    id: '3c2_01',
    questionTh: 'ความยาว 5 เซนติเมตร เท่ากับกี่มิลลิเมตร?',
    questionEn: '5 centimeters equals how many millimeters?',
    givenValue: 5,
    fromUnit: 'ซม.',
    toUnit: 'มม.',
    answer: 50,
    hintTh: '1 เซนติเมตร = 10 มิลลิเมตร ดังนั้น 5 × 10 = 50 มิลลิเมตร'
  },
  {
    id: '3c2_02',
    questionTh: 'ความยาว 80 มิลลิเมตร เท่ากับกี่เซนติเมตร?',
    questionEn: '80 millimeters equals how many centimeters?',
    givenValue: 80,
    fromUnit: 'มม.',
    toUnit: 'ซม.',
    answer: 8,
    hintTh: '10 มิลลิเมตร = 1 เซนติเมตร ดังนั้น 80 ÷ 10 = 8 เซนติเมตร'
  },
  {
    id: '3c2_03',
    questionTh: 'ความยาว 3 เมตร เท่ากับกี่เซนติเมตร?',
    questionEn: '3 meters equals how many centimeters?',
    givenValue: 3,
    fromUnit: 'ม.',
    toUnit: 'ซม.',
    answer: 300,
    hintTh: '1 เมตร = 100 เซนติเมตร ดังนั้น 3 × 100 = 300 เซนติเมตร'
  },
  {
    id: '3c2_04',
    questionTh: 'ความยาว 450 เซนติเมตร คิดเป็นกี่เมตร กับอีก 50 เซนติเมตร?',
    questionEn: '450 centimeters is how many meters (with 50 cm remaining)?',
    givenValue: 450,
    fromUnit: 'ซม.',
    toUnit: 'ม.',
    answer: 4,
    hintTh: '100 เซนติเมตร = 1 เมตร ดังนั้น 400 เซนติเมตร = 4 เมตร'
  },
  {
    id: '3c2_05',
    questionTh: 'ความยาว 2 กิโลเมตร เท่ากับกี่เมตร?',
    questionEn: '2 kilometers equals how many meters?',
    givenValue: 2,
    fromUnit: 'กม.',
    toUnit: 'ม.',
    answer: 2000,
    hintTh: '1 กิโลเมตร = 1,000 เมตร ดังนั้น 2 × 1,000 = 2,000 เมตร'
  }
];

/**
 * 3C-3: การคาดคะเนและการเลือกเครื่องมือวัด
 */
export const WORKSHEET_3C_3: IEstimationItem[] = [
  {
    id: '3c3_01',
    scenarioTh: 'ต้องการวัดความยาวของห้องเรียน',
    scenarioEn: 'Measuring the length of a classroom',
    questionTh: 'ควรเลือกใช้เครื่องมือวัดชนิดใดเหมาะสมที่สุด?',
    options: [
      { labelTh: 'ตลับเมตร หรือ สายวัดชนิดตลับ', value: 'tape_measure', isCorrect: true },
      { labelTh: 'ไม้บรรทัดขนาด 15 ซม.', value: 'ruler_15cm', isCorrect: false },
      { labelTh: 'เวอร์เนียร์คาลิปเปอร์', value: 'vernier', isCorrect: false }
    ],
    hintTh: 'ระยะทางของห้องเรียนมีความยาวหลายเมตร การใช้ตลับเมตรจะสะดวกและแม่นยำที่สุด'
  },
  {
    id: '3c3_02',
    scenarioTh: 'ต้องการวัดความหนาของเหรียญสิบบาท',
    scenarioEn: 'Measuring the thickness of a coin',
    questionTh: 'ควรเลือกใช้หน่วยวัดใดเหมาะสมที่สุด?',
    options: [
      { labelTh: 'มิลลิเมตร (มม.)', value: 'mm', isCorrect: true },
      { labelTh: 'เมตร (ม.)', value: 'm', isCorrect: false },
      { labelTh: 'กิโลเมตร (กม.)', value: 'km', isCorrect: false }
    ],
    hintTh: 'เหรียญมีความหนาน้อยมาก จึงควรใช้หน่วยมิลลิเมตรเพื่อความละเอียด'
  }
];

/**
 * 3C-4: โจทย์ปัญหาความยาวในชีวิตประจำวัน
 */
export const WORKSHEET_3C_4: IMeasurementWordProblem[] = [
  {
    id: '3c4_01',
    questionTh: 'ริบบิ้นสีฟ้ายาว 1 เมตร 40 เซนติเมตร ริบบิ้นสีขาวยาว 85 เซนติเมตร นำมาต่อกันจะได้ความยาวทั้งหมดกี่เซนติเมตร?',
    questionEn: 'A blue ribbon is 1 m 40 cm long. A white ribbon is 85 cm long. When joined together, what is the total length in centimeters?',
    answer: 225,
    unit: 'ซม.',
    hintTh: '1 ม. 40 ซม. = 140 ซม. นำมาบวกกับ 85 ซม. ได้ 140 + 85 = 225 ซม.'
  },
  {
    id: '3c4_02',
    questionTh: 'เชือกเส้นหนึ่งยาว 3 เมตร ตัดไปใช้งาน 1 เมตร 20 เซนติเมตร จะเหลือเชือกยาวกี่เซนติเมตร?',
    questionEn: 'A rope is 3 meters long. 1 meter 20 cm is cut off. How many centimeters of rope remain?',
    answer: 180,
    unit: 'ซม.',
    hintTh: 'เชือกทั้งหมด 300 ซม. ตัดไป 120 ซม. เหลือ 300 − 120 = 180 ซม.'
  }
];

/**
 * 3C-5: การหาความยาวรอบรูป (Perimeter)
 */
export const WORKSHEET_3C_5: IPerimeterItem[] = [
  {
    id: '3c5_01',
    shapeType: 'rectangle',
    dimensions: { width: 5, height: 8 },
    unit: 'ซม.',
    questionTh: 'รูปสี่เหลี่ยมผืนผ้า กว้าง 5 ซม. ยาว 8 ซม. มีความยาวรอบรูปกี่เซนติเมตร?',
    answer: 26,
    hintTh: 'ความยาวรอบรูปสี่เหลี่ยมผืนผ้า = 2 × (กว้าง + ยาว) = 2 × (5 + 8) = 26 ซม.'
  },
  {
    id: '3c5_02',
    shapeType: 'square',
    dimensions: { side: 6 },
    unit: 'ซม.',
    questionTh: 'รูปสี่เหลี่ยมจัตุรัส มีด้านยาวด้านละ 6 ซม. มีความยาวรอบรูปกี่เซนติเมตร?',
    answer: 24,
    hintTh: 'ความยาวรอบรูปสี่เหลี่ยมจัตุรัส = 4 × ด้าน = 4 × 6 = 24 ซม.'
  }
];
