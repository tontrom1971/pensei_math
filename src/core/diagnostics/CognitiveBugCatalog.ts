export interface CognitiveBugDefinition {
  code: string;
  category: 'arithmetic' | 'subtraction' | 'multiplication' | 'division' | 'fractions' | 'decimals' | 'fluency';
  severity: 'low' | 'medium' | 'high' | 'critical';
  titleTh: string;
  titleEn: string;
  descriptionTh: string;
  descriptionEn: string;
  remediationAdviceTh: string;
  remediationAdviceEn: string;
  didacticHintTemplateTh: (ctx: Record<string, any>) => string;
  didacticHintTemplateEn: (ctx: Record<string, any>) => string;
}

export const COGNITIVE_BUG_CATALOG: Record<string, CognitiveBugDefinition> = {
  // --- Fluency & Automaticity ---
  AUTOMATICITY_HESITATION_HIGH: {
    code: 'AUTOMATICITY_HESITATION_HIGH',
    category: 'fluency',
    severity: 'medium',
    titleTh: 'ความเร็วในการดึงสูตรคูณ/ข้อเท็จจริงช้า',
    titleEn: 'Slow Fact Retrieval / Automaticity Gap',
    descriptionTh: 'ใช้เวลานานเกิน 4.5 วินาทีในการนึกผลลัพธ์ บ่งบอกถึงการนับนิ้วหรือการท่องบวกซ้ำแทนการจำภาพรวม',
    descriptionEn: 'Hesitated > 4.5s before answering, indicating counting on fingers or skip counting rather than instant recall',
    remediationAdviceTh: 'ฝึกการท่องสูตรคูณแบบสุ่มและเกมความเร็วแม่นยำ 12x12',
    remediationAdviceEn: 'Practice random multiplication drills and 12x12 speed flashcards',
    didacticHintTemplateTh: (ctx) => `ลองนึกถึงกลุ่ม ${ctx.factor1} × ${ctx.factor2} ในใจ หรือดูตารางแม่ ${ctx.factor1} ดูนะ`,
    didacticHintTemplateEn: (ctx) => `Picture ${ctx.factor1} groups of ${ctx.factor2}, or check the table for ${ctx.factor1}`
  },

  REPEATED_BACKSPACE_CONFUSION: {
    code: 'REPEATED_BACKSPACE_CONFUSION',
    category: 'fluency',
    severity: 'low',
    titleTh: 'มีความลังเลใจและลบแก้หลายครั้ง',
    titleEn: 'Keystroke Hesitation & Backspace Pattern',
    descriptionTh: 'กดลบแก้ไขเกิน 2 ครั้งในขั้นตอนเดียว แสดงถึงความไม่มั่นใจในคำตอบ',
    descriptionEn: 'Pressed backspace more than twice in one step, reflecting uncertainty',
    remediationAdviceTh: 'ให้เด็กทดเลขในกระดาษหรือใช้ visual helper ช่วยยืนยันคำตอบ',
    remediationAdviceEn: 'Encourage visual scaffolding or scratch paper calculation',
    didacticHintTemplateTh: () => 'ไม่ต้องกังวล ค่อยๆ คิดทีละขั้น มั่นใจในคำตอบของตัวเองนะ!',
    didacticHintTemplateEn: () => 'Take your time and trust your reasoning step by step!'
  },

  // --- Addition Bugs ---
  ADD_FORGOT_CARRY: {
    code: 'ADD_FORGOT_CARRY',
    category: 'arithmetic',
    severity: 'high',
    titleTh: 'ลืมบวกตัวทดที่หลักถัดไป',
    titleEn: 'Omitted Addition Carry',
    descriptionTh: 'บวกเฉพาะตัวเลขในโจทย์ แต่ลืมนำตัวทดที่ยกมาจากหลักก่อนหน้ามารวมด้วย',
    descriptionEn: 'Added only the column numbers, completely forgetting the carry from the previous column',
    remediationAdviceTh: 'เน้นย้ำให้เขียนตัวทดตัวโตๆ เหนือหลัก และบวกตัวทดเป็นตัวแรกเสมอ',
    remediationAdviceEn: 'Emphasize writing the carry prominently and adding it first',
    didacticHintTemplateTh: (ctx) => `อย่าลืมบวกตัวทด ${ctx.carry} ที่อยู่ด้านบนของ${ctx.colName || 'หลักนี้'} ด้วยนะ`,
    didacticHintTemplateEn: (ctx) => `Don't forget to include the carry ${ctx.carry} at the top of this column!`
  },

  ADD_DOUBLE_CARRY: {
    code: 'ADD_DOUBLE_CARRY',
    category: 'arithmetic',
    severity: 'medium',
    titleTh: 'บวกตัวทดซ้ำสองครั้ง',
    titleEn: 'Added Carry Twice',
    descriptionTh: 'นำตัวทดไปบวกกับตัวตั้ง แล้วยังนำไปบวกกับตัวบวกอีกครั้ง',
    descriptionEn: 'Applied the carry value twice to both upper and lower digits',
    remediationAdviceTh: 'ขีดฆ่าตัวทดทันทีหลังจากบวกเสร็จแล้ว',
    remediationAdviceEn: 'Cross off the carry digit immediately after adding it',
    didacticHintTemplateTh: (ctx) => `ระวังบวกตัวทดซ้ำนะ ตัวทด ${ctx.carry} บวกเพียงครั้งเดียวจ้ะ`,
    didacticHintTemplateEn: (ctx) => `Be careful not to add the carry ${ctx.carry} more than once!`
  },

  ADD_COL_ALIGNMENT_ERROR: {
    code: 'ADD_COL_ALIGNMENT_ERROR',
    category: 'arithmetic',
    severity: 'high',
    titleTh: 'บวกเลขข้ามหลัก / วางหลักไม่ตรง',
    titleEn: 'Column Misalignment Error',
    descriptionTh: 'นำเลขหลักหน่วยไปบวกกับหลักสิบ',
    descriptionEn: 'Added ones column digit to tens column digit due to misaligned digits',
    remediationAdviceTh: 'ใช้ตารางช่องตารางกั้นหลักเพื่อความแม่นยำ',
    remediationAdviceEn: 'Use grid-aligned columns to anchor place value',
    didacticHintTemplateTh: () => 'ดูแนวตั้งให้ตรงหลักนะ บวกเฉพาะตัวเลขที่อยู่ในหลักเดียวกันจ้ะ',
    didacticHintTemplateEn: () => 'Keep each column straight! Only add digits in the same place value.'
  },

  // --- Subtraction Bugs ---
  SUB_REVERSED_DIGITS: {
    code: 'SUB_REVERSED_DIGITS',
    category: 'subtraction',
    severity: 'critical',
    titleTh: 'สลับเอาตัวล่างลบตัวบน (ลืมกระจายหลัก/ลืมยืม)',
    titleEn: 'Reversed Subtraction (Smaller minus Larger)',
    descriptionTh: 'เมื่อตัวตั้งน้อยกว่าตัวลบ กลับเอาตัวลบมาลบตัวตั้งแทน (เช่น 3 - 8 กลายเป็น 8 - 3 = 5)',
    descriptionEn: 'When minuend < subtrahend, subtracted top from bottom instead of borrowing (e.g. 3 - 8 -> 5)',
    remediationAdviceTh: 'สอนกฎเหล็ก: "ตัวบนมีน้อยกว่า ห้ามกลับตัวเลข ต้องไปกระจายจากหลักหน้าเสมอ"',
    remediationAdviceEn: 'Reinforce rule: Never flip numbers; when top digit is smaller, you MUST borrow from the left',
    didacticHintTemplateTh: (ctx) => `ตัวตั้งคือ ${ctx.top} น้อยกว่า ${ctx.bottom} ไม่สามารถลบได้ ต้องกระจาย (ยืม) จากหลักสิบมาก่อนนะ`,
    didacticHintTemplateEn: (ctx) => `Top digit ${ctx.top} is smaller than ${ctx.bottom}. You cannot flip them; borrow from the left first!`
  },

  SUB_FORGOT_TO_DECREMENT_BORROW: {
    code: 'SUB_FORGOT_TO_DECREMENT_BORROW',
    category: 'subtraction',
    severity: 'high',
    titleTh: 'ลืมลดค่าหลักที่ถูกยืมไป',
    titleEn: 'Omitted Left-Neighbor Decrement After Borrowing',
    descriptionTh: 'ยืมหลักหน้าไปแล้ว 1 แต่ตอนคำนวณหลักหน้านั้น ยังใช้ตัวเลขเดิมไม่ได้หักออก 1',
    descriptionEn: 'Borrowed 1 from neighbor, but forgot to reduce the neighbor digit by 1 when computing it',
    remediationAdviceTh: 'ให้ขีดฆ่าตัวเลขเดิมทันทีที่ให้ยืม แล้วเขียนตัวเลขใหม่ที่ลดลง 1 กำกับไว้ข้างบน',
    remediationAdviceEn: 'Slash through the original digit immediately and write the decremented number on top',
    didacticHintTemplateTh: (ctx) => `หลักนี้ถูกยืมไปแล้ว 1 ดังนั้นจาก ${ctx.original} จะเหลือเพียง ${ctx.expected} นะ`,
    didacticHintTemplateEn: (ctx) => `This digit gave away 1, so ${ctx.original} is now reduced to ${ctx.expected}!`
  },

  SUB_BORROW_ACROSS_ZERO_CONFUSION: {
    code: 'SUB_BORROW_ACROSS_ZERO_CONFUSION',
    category: 'subtraction',
    severity: 'critical',
    titleTh: 'สับสนการยืมผ่านเลข 0',
    titleEn: 'Borrowing Across Zero Misconception',
    descriptionTh: 'เมื่อเจอด่านเลข 0 เช่น 502 - 167 ไม่รู้จะยืมจากไหน หรือเปลี่ยน 0 เป็น 10 โดยไม่ไปหักหลักร้อย',
    descriptionEn: 'Confusion when borrowing across 0 (e.g. 502 - 167), turning 0 to 10 without reducing hundreds column',
    remediationAdviceTh: 'สอนมุมมองกลุ่มสิบ: มอง 50 สิบ ให้ยืมไป 1 สิบ จะเหลือ 49 สิบ',
    remediationAdviceEn: 'Teach bundled tens: View 50 tens giving 1 ten, leaving 49 tens',
    didacticHintTemplateTh: () => 'เลข 0 ไม่มีค่าให้ยืม ต้องไปยืมจากหลักร้อยมาก่อน ทำให้ 0 กลายเป็น 9 นะ',
    didacticHintTemplateEn: () => 'Zero has nothing to lend; borrow from hundreds first, turning this 0 into 9!'
  },

  // --- Multiplication Bugs ---
  MUL_TIMES_TABLE_INCORRECT: {
    code: 'MUL_TIMES_TABLE_INCORRECT',
    category: 'multiplication',
    severity: 'high',
    titleTh: 'ท่องสูตรคูณผิดแม่นยำ',
    titleEn: 'Multiplication Fact Error',
    descriptionTh: 'ตอบผิดสูตรคูณคู่แม่ เช่น 7 × 8 ได้ 54 หรือ 58 แทนที่จะเป็น 56',
    descriptionEn: 'Retrieved incorrect multiplication fact (e.g. 7 × 8 = 54 instead of 56)',
    remediationAdviceTh: 'เจาะจงฝึกฝนแม่สูตรคูณคู่นี้ซ้ำๆ โดยเชื่อมโยงกับสิ่งที่แม่นกว่า เช่น 7 × 7 = 49 + 7 = 56',
    remediationAdviceEn: 'Targeted drill on this specific fact; anchor to squares (7x7=49 then +7)',
    didacticHintTemplateTh: (ctx) => `ตรวจสอบสูตรคูณแม่ ${ctx.factor1}: ${ctx.factor1} × ${ctx.factor2} ลองนับต่อจาก ${ctx.factor1} × ${Number(ctx.factor2) - 1} ดูนะ`,
    didacticHintTemplateEn: (ctx) => `Check times table: ${ctx.factor1} × ${ctx.factor2}. Try adding from ${ctx.factor1} × ${Number(ctx.factor2) - 1}.`
  },

  MUL_FORGOT_CARRY: {
    code: 'MUL_FORGOT_CARRY',
    category: 'multiplication',
    severity: 'high',
    titleTh: 'ลืมบวกตัวทดของการคูณ',
    titleEn: 'Multiplication Carry Omitted',
    descriptionTh: 'คำนวณเฉพาะผลคูณ a × b แต่ลืมบวกตัวทดที่ยกมา',
    descriptionEn: 'Multiplied a × b correctly but failed to add the existing carry value',
    remediationAdviceTh: 'ฝึกจังหวะ "คูณเสร็จแล้ว ต้องบวกตัวทดทันที"',
    remediationAdviceEn: 'Train cadence: "Multiply first, then immediately add carry"',
    didacticHintTemplateTh: (ctx) => `คูณได้ ${ctx.prod} แล้ว อย่าลืมบวกตัวทด ${ctx.carry} ที่อยู่ด้านบนด้วยนะ (${ctx.prod} + ${ctx.carry})`,
    didacticHintTemplateEn: (ctx) => `You got ${ctx.prod}. Remember to add carry ${ctx.carry} at top (${ctx.prod} + ${ctx.carry})!`
  },

  MUL_MULTIPLIED_INSTEAD_OF_ADDED_CARRY: {
    code: 'MUL_MULTIPLIED_INSTEAD_OF_ADDED_CARRY',
    category: 'multiplication',
    severity: 'medium',
    titleTh: 'เอาตัวทดไปคูณแทนที่จะเอาไปบวก',
    titleEn: 'Multiplied Carry Instead of Adding',
    descriptionTh: 'แทนที่จะเป็น a × b + carry กลับคิดเป็น (a + carry) × b หรือ a × (b × carry)',
    descriptionEn: 'Applied carry multiplicatively instead of additively',
    remediationAdviceTh: 'ย้ำเตือน: ตัวทด "บวกเสมอ" ไม่เคยนำไปคูณ',
    remediationAdviceEn: 'Emphasize: Carries are ALWAYS added, never multiplied',
    didacticHintTemplateTh: (ctx) => `ตัวทดมีไว้บวกนะ: นำผลคูณ ${ctx.prod} + ${ctx.carry} (ไม่ใช่เอาไปคูณจ้ะ)`,
    didacticHintTemplateEn: (ctx) => `Carry is added: Take product ${ctx.prod} + ${ctx.carry} (not multiplication).`
  },

  MUL_FORGOT_SHIFT_ZERO_ROW2: {
    code: 'MUL_FORGOT_SHIFT_ZERO_ROW2',
    category: 'multiplication',
    severity: 'critical',
    titleTh: 'ลืมเติม 0 ที่หลักหน่วยในผลคูณแถวที่สอง (คูณหลักสิบ)',
    titleEn: 'Omitted Trailing Zero in Row 2 Partial Product',
    descriptionTh: 'เมื่อคูณด้วยหลักสิบ ลืมใส่เลข 0 ในหลักหน่วย ทำให้ค่าประจำหลักเลื่อนผิดไป 10 เท่า',
    descriptionEn: 'When multiplying by tens digit, forgot to put 0 in ones place, shifting partial product by 10x',
    remediationAdviceTh: 'ก่อนเริ่มคูณหลักสิบ ให้เติมเลข 0 ตัวโตๆ ในแถวที่สองก่อนเสมอ',
    remediationAdviceEn: 'Always place a placeholder 0 in row 2 before starting tens multiplication',
    didacticHintTemplateTh: () => 'เมื่อเริ่มคูณด้วยหลักสิบ ต้องใส่เลข 0 ที่หลักหน่วยของแถวที่ 2 ก่อนนะ',
    didacticHintTemplateEn: () => 'When multiplying by tens, always place a 0 in the ones place of row 2 first!'
  },

  // --- Division Bugs ---
  DIV_ZERO_QUOTIENT_SKIPPED: {
    code: 'DIV_ZERO_QUOTIENT_SKIPPED',
    category: 'division',
    severity: 'critical',
    titleTh: 'ลืมใส่ 0 ในผลหารเมื่อหารไม่ถึง',
    titleEn: 'Skipped Zero in Quotient',
    descriptionTh: 'เมื่อดึงตัวเลขลงมาแล้วค่าน้อยกว่าตัวหาร ไม่ได้ใส่เลข 0 ที่ผลหารแล้วดึงตัวถัดไปลงมาทันที',
    descriptionEn: 'When brought-down number < divisor, skipped writing 0 in quotient and immediately brought down next digit',
    remediationAdviceTh: 'ท่องคาถา 4 ขั้นตอน: หาร -> คูณ -> ลบ -> ดึง ถ้าหารไม่ได้ต้องใส่ 0 เสมอ',
    remediationAdviceEn: 'Strict adherence to DMSB: Divide -> Multiply -> Subtract -> Bring down. If it fits 0 times, write 0!',
    didacticHintTemplateTh: (ctx) => `${ctx.val} น้อยกว่าตัวหาร ${ctx.divisor} จึงหารได้ 0 ครั้ง ต้องใส่ 0 ที่ผลหารก่อนนะ`,
    didacticHintTemplateEn: (ctx) => `${ctx.val} is less than divisor ${ctx.divisor}. It fits 0 times; put 0 in quotient!`
  },

  DIV_OVERESTIMATED_QUOTIENT: {
    code: 'DIV_OVERESTIMATED_QUOTIENT',
    category: 'division',
    severity: 'high',
    titleTh: 'ประมาณผลหารสูงเกินไป (ผลคูณเกินตัวตั้ง)',
    titleEn: 'Overestimated Quotient (Product Exceeds Dividend)',
    descriptionTh: 'เลือกตัวเลขผลหารมากเกินไป ทำให้เมื่อคูณกลับแล้วได้ค่ามากกว่าตัวตั้ง ลบไม่ได้',
    descriptionEn: 'Chose too large a quotient digit, making product exceed the current dividend chunk',
    remediationAdviceTh: 'ให้ลดตัวเลขผลหารลง 1 แล้วทดลองคูณใหม่',
    remediationAdviceEn: 'Decrease the trial quotient digit by 1 and re-multiply',
    didacticHintTemplateTh: (ctx) => `ผลคูณเกินตัวตั้ง ${ctx.val} ลองลดตัวเลขผลหารลง 1 ดูนะ`,
    didacticHintTemplateEn: (ctx) => `Product exceeds ${ctx.val}. Try reducing your trial quotient by 1.`
  },

  DIV_UNDERESTIMATED_QUOTIENT: {
    code: 'DIV_UNDERESTIMATED_QUOTIENT',
    category: 'division',
    severity: 'high',
    titleTh: 'ประมาณผลหารต่ำเกินไป (เศษเหลือมากกว่าหรือเท่ากับตัวหาร)',
    titleEn: 'Underestimated Quotient (Remainder >= Divisor)',
    descriptionTh: 'เลือกผลหารน้อยเกินไป ทำให้ผลลบ (เศษ) ยังมากกว่าตัวหาร แสดงว่ายังหารเพิ่มได้อีก',
    descriptionEn: 'Chose too small a quotient digit, leaving a remainder greater than or equal to divisor',
    remediationAdviceTh: 'กฎเหล็กการหาร: เศษที่ได้หลังลบ ต้องน้อยกว่าตัวหารเสมอ',
    remediationAdviceEn: 'Golden rule: The remainder after subtraction must always be strictly less than divisor',
    didacticHintTemplateTh: (ctx) => `เศษเหลือ ${ctx.rem} ยังมากกว่าหรือเท่ากับตัวหาร ${ctx.divisor} แปลว่ายังหารเพิ่มได้อีกนะ!`,
    didacticHintTemplateEn: (ctx) => `Remainder ${ctx.rem} is >= divisor ${ctx.divisor}. You can fit at least one more!`
  },

  DIV_SUBTRACTION_ERROR: {
    code: 'DIV_SUBTRACTION_ERROR',
    category: 'division',
    severity: 'medium',
    titleTh: 'ลบเลขผิดในขั้นตอนการหารยาว',
    titleEn: 'Subtraction Error in Long Division Step',
    descriptionTh: 'เลือกผลหารและคูณถูกต้องแล้ว แต่คำนวณผลลบผิดพลาด',
    descriptionEn: 'Selected correct quotient and multiplied correctly, but made an arithmetic subtraction mistake',
    remediationAdviceTh: 'ฝึกฝนการลบเลขแนวตั้งให้รอบคอบ',
    remediationAdviceEn: 'Review vertical subtraction accuracy',
    didacticHintTemplateTh: (ctx) => `ลองตรวจผลลบ: นำ ${ctx.top} - ${ctx.bottom} ใหม่อีกครั้งนะ`,
    didacticHintTemplateEn: (ctx) => `Double-check your subtraction: ${ctx.top} - ${ctx.bottom}.`
  },

  // --- Fraction Bugs ---
  FRAC_ADD_ACROSS_DENOMINATOR: {
    code: 'FRAC_ADD_ACROSS_DENOMINATOR',
    category: 'fractions',
    severity: 'critical',
    titleTh: 'บวกเศษส่วนโดยนำตัวส่วนมาบวกกัน (a/b + c/d = (a+c)/(b+d))',
    titleEn: 'Universal Denominator Addition Error',
    descriptionTh: 'ความเข้าใจผิดคลาสสิก: นำเศษบวกเศษ และนำส่วนบวกส่วน แทนที่จะหา ค.ร.น. ทำส่วนให้เท่ากัน',
    descriptionEn: 'Classic misconception: Adding denominators directly instead of finding common denominator (LCM)',
    remediationAdviceTh: 'ใช้ภาพพิซซ่าอธิบาย: ขนาดชิ้นไม่เท่ากัน บวกกันตรงๆ ไม่ได้ ต้องแบ่งชิ้นให้เท่ากันก่อน',
    remediationAdviceEn: 'Use pizza slice visual: Cannot add slices of different sizes without common partitioning',
    didacticHintTemplateTh: () => 'ตัวส่วนคือขนาดของชิ้น ห้ามนำมาบวกกันนะ! ต้องทำตัวส่วนให้เท่ากันก่อนจ้ะ',
    didacticHintTemplateEn: () => 'Denominators represent slice size—never add them directly! Find a common denominator first.'
  },

  FRAC_FORGOT_RECIPROCAL_DIVISION: {
    code: 'FRAC_FORGOT_RECIPROCAL_DIVISION',
    category: 'fractions',
    severity: 'critical',
    titleTh: 'ลืมกลับเศษเป็นส่วนเมื่อหารเศษส่วน',
    titleEn: 'Omitted Fraction Inversion in Division',
    descriptionTh: 'เปลี่ยนเครื่องหมายเป็นคูณ แต่ไม่ได้กลับเศษเป็นส่วนของตัวหาร',
    descriptionEn: 'Changed division sign to multiplication but forgot to invert (flip) the divisor fraction',
    remediationAdviceTh: 'จำสูตร "ตัวตั้งเหมือนเดิม เปลี่ยนหารเป็นคูณ แล้วกลับเศษเป็นส่วน"',
    remediationAdviceEn: 'Remember "Keep, Change, Flip": Keep first fraction, change to multiply, flip the second',
    didacticHintTemplateTh: () => 'การหารเศษส่วน: ต้องเปลี่ยนเครื่องหมายเป็นคูณ แล้วกลับเศษเป็นส่วนของตัวหลังก่อนนะ',
    didacticHintTemplateEn: () => 'Fraction division: Keep first, change to ×, and flip the second fraction upside down!'
  },

  FRAC_LCM_SCALE_FACTOR_ERROR: {
    code: 'FRAC_LCM_SCALE_FACTOR_ERROR',
    category: 'fractions',
    severity: 'high',
    titleTh: 'คูณขยายตัวเศษด้วยตัวคูณที่ไม่ตรงกับตัวส่วน',
    titleEn: 'Fraction Equivalence Scaling Mismatch',
    descriptionTh: 'เมื่อทำส่วนให้เท่ากัน คูณส่วนด้วยตัวเลขหนึ่ง แต่ลืมคูณเศษด้วยตัวเลขเดียวกัน',
    descriptionEn: 'Multiplied denominator by a factor but did not multiply numerator by the exact same factor',
    remediationAdviceTh: 'ย้ำหลักความสมมูล: ต้องคูณทั้งเศษและส่วนด้วยจำนวนเดียวกันเสมอ',
    remediationAdviceEn: 'Emphasize equivalence: Whatever factor multiplies denominator must multiply numerator',
    didacticHintTemplateTh: (ctx) => `เมื่อตัวส่วนคูณด้วย ${ctx.factor} ตัวเศษก็ต้องคูณด้วย ${ctx.factor} ด้วยนะ`,
    didacticHintTemplateEn: (ctx) => `Since denominator was multiplied by ${ctx.factor}, multiply numerator by ${ctx.factor} too!`
  },

  FRAC_IMPROPER_TO_MIXED_ERROR: {
    code: 'FRAC_IMPROPER_TO_MIXED_ERROR',
    category: 'fractions',
    severity: 'high',
    titleTh: 'คำนวณจำนวนเต็มหรือเศษเหลือผิดเมื่อแปลงเศษเกินเป็นจำนวนคละ',
    titleEn: 'Improper to Mixed Number Conversion Error',
    descriptionTh: 'หารตัวเศษด้วยตัวส่วนผิดพลาด หรือใส่เศษเหลือสลับตำแหน่ง',
    descriptionEn: 'Division error or misplaced remainder when converting improper fraction to mixed number',
    remediationAdviceTh: 'ท่องวิธีแปลง: ตัวเศษ ÷ ตัวส่วน = จำนวนเต็ม เศษที่เหลือวางข้างบน ตัวส่วนคงเดิม',
    remediationAdviceEn: 'Numerator ÷ Denominator = Whole number, Remainder stays as numerator over same denominator',
    didacticHintTemplateTh: (ctx) => `นำ ${ctx.num} ÷ ${ctx.den} ได้จำนวนเต็ม ${ctx.whole} และมีเศษเหลือ ${ctx.rem} นะ`,
    didacticHintTemplateEn: (ctx) => `Divide ${ctx.num} by ${ctx.den} to get whole ${ctx.whole} with remainder ${ctx.rem}.`
  },

  FRAC_MIXED_TO_IMPROPER_ERROR: {
    code: 'FRAC_MIXED_TO_IMPROPER_ERROR',
    category: 'fractions',
    severity: 'high',
    titleTh: 'คำนวณตัวเศษผิดเมื่อแปลงจำนวนคละเป็นเศษเกิน',
    titleEn: 'Mixed to Improper Fraction Conversion Error',
    descriptionTh: 'แทนที่จะนำ (จำนวนเต็ม × ตัวส่วน) + ตัวเศษ กลับนำไปบวกกันหมด',
    descriptionEn: 'Failed to multiply (Whole × Denominator) before adding the Numerator',
    remediationAdviceTh: 'จำสูตร "ล่างคูณหน้า บวกบน": (ตัวส่วน × จำนวนเต็ม) + ตัวเศษ',
    remediationAdviceEn: 'Formula: (Denominator × Whole) + Numerator = New Numerator',
    didacticHintTemplateTh: (ctx) => `วิธีคิดตัวเศษ: นำ (${ctx.whole} × ${ctx.den}) + ${ctx.num} จ้ะ`,
    didacticHintTemplateEn: (ctx) => `Calculate numerator: (${ctx.whole} × ${ctx.den}) + ${ctx.num}.`
  },

  FRAC_OMITTED_SIMPLIFICATION: {
    code: 'FRAC_OMITTED_SIMPLIFICATION',
    category: 'fractions',
    severity: 'medium',
    titleTh: 'ยังไม่ได้ทอนเป็นเศษส่วนอย่างต่ำ',
    titleEn: 'Omitted Simplest Form Reduction',
    descriptionTh: 'คำนวณเศษและส่วนถูกต้องแล้ว แต่ยังสามารถหารด้วย ห.ร.ม. เพื่อทำให้เป็นเศษส่วนอย่างต่ำได้อีก',
    descriptionEn: 'Computed correctly but missed reducing to lowest terms using GCD',
    remediationAdviceTh: 'ตรวจเช็คเสมอว่ามีตัวเลขใดหารทั้งเศษและส่วนลงตัวหรือไม่',
    remediationAdviceEn: 'Always check if both numerator and denominator share common factors (GCD)',
    didacticHintTemplateTh: (ctx) => `ทั้งเศษและส่วนยังหารด้วย ${ctx.gcd} ลงตัว ลองนำ ${ctx.gcd} มาตัดทอนดูนะ`,
    didacticHintTemplateEn: (ctx) => `Both numerator and denominator are divisible by ${ctx.gcd}. Divide both by ${ctx.gcd}!`
  },

  // --- Decimal Bugs ---
  DEC_ADD_MISALIGNED_POINTS: {
    code: 'DEC_ADD_MISALIGNED_POINTS',
    category: 'decimals',
    severity: 'critical',
    titleTh: 'บวกทศนิยมโดยไม่ตั้งจุดให้ตรงกัน',
    titleEn: 'Misaligned Decimal Points in Addition/Subtraction',
    descriptionTh: 'ตั้งตัวเลขชิดขวาเหมือนจำนวนเต็ม แทนที่จะตั้งให้จุดทศนิยมตรงกัน',
    descriptionEn: 'Aligned decimal numbers to the right like integers instead of aligning decimal points',
    remediationAdviceTh: 'กฎทองทศนิยม: "ตั้งจุดให้ตรงกัน เติมศูนย์ให้ครบ แล้วบวกตามปกติ"',
    remediationAdviceEn: 'Golden rule: Line up the decimal points vertically, pad with zeros, then add',
    didacticHintTemplateTh: () => 'ทศนิยมต้องตั้งให้จุดตรงกันเสมอนะ ลองตรวจดูตำแหน่งจุดทศนิยมดูจ้ะ',
    didacticHintTemplateEn: () => 'Decimal points must align vertically in a straight column!'
  },

  DEC_MUL_INCORRECT_DECIMAL_PLACES: {
    code: 'DEC_MUL_INCORRECT_DECIMAL_PLACES',
    category: 'decimals',
    severity: 'high',
    titleTh: 'นับตำแหน่งทศนิยมของผลคูณผิด',
    titleEn: 'Incorrect Decimal Place Count in Product',
    descriptionTh: 'คูณจำนวนเต็มถูกต้องแล้ว แต่นับตำแหน่งจุดทศนิยมรวมของตัวตั้งและตัวคูณผิดพลาด',
    descriptionEn: 'Multiplied digits correctly but miscounted total decimal places (should be sum of decimal places)',
    remediationAdviceTh: 'ตำแหน่งทศนิยมของผลลัพธ์ = ตำแหน่งทศนิยมตัวตั้ง + ตำแหน่งทศนิยมตัวคูณ',
    remediationAdviceEn: 'Total decimal places in product = decimal places of multiplicand + multiplier',
    didacticHintTemplateTh: (ctx) => `ตัวตั้งมี ${ctx.dp1} ตำแหน่ง ตัวคูณมี ${ctx.dp2} ตำแหน่ง ผลลัพธ์ต้องมี ${Number(ctx.dp1) + Number(ctx.dp2)} ตำแหน่งนะ`,
    didacticHintTemplateEn: (ctx) => `First has ${ctx.dp1} places, second has ${ctx.dp2} places; result must have ${Number(ctx.dp1) + Number(ctx.dp2)} places!`
  }
};
