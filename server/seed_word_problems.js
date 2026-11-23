const pool = require('./db');

const SEED_ARCHETYPES = [
  {
    archetype_id: 'wp_frac_remainder_p5',
    module_id: 'fractions',
    grade_level: 5,
    difficulty_level: 3,
    ipst_indicator: 'ค 1.1 ป.5/4',
    problem_category: 'fraction_of_remainder',
    story_template_th: '{person} มีเงิน {totalMoney} บาท วันแรกใช้ซื้อ {item1} ไป {num1}/{den1} ของเงินทั้งหมด วันที่สองใช้ซื้อ {item2} ไป {num2}/{den2} ของเงินที่เหลือ',
    story_template_en: '{person} had {totalMoney} Baht. On the first day, {pronounSubject} spent {num1}/{den1} of the total money on {item1}. On the second day, {pronounSubject} spent {num2}/{den2} of the remaining money on {item2}.',
    question_template_th: '{person} จะเหลือเงินกี่บาท?',
    question_template_en: 'How much money does {person} have left?',
    unit_th: 'บาท',
    unit_en: 'Baht',
    number_sentence_template_th: '{totalMoney} - ({totalMoney} × {num1}/{den1}) - (({totalMoney} - ({totalMoney} × {num1}/{den1})) × {num2}/{den2})',
    number_sentence_template_en: '{totalMoney} - ({totalMoney} × {num1}/{den1}) - (({totalMoney} - ({totalMoney} × {num1}/{den1})) × {num2}/{den2})',
    variables_json: JSON.stringify({
      den1Options: [3, 4, 5],
      den2Options: [2, 3],
      multiplierRange: [150, 400]
    }),
    entity_replacements_json: JSON.stringify([
      { person: 'แก้วตา', pronounSubject: 'she', item1: 'หนังสือเรียน', item2: 'ชุดเครื่องเขียน' },
      { person: 'ขุน', pronounSubject: 'he', item1: 'อุปกรณ์กีฬา', item2: 'เสื้อยืด' },
      { person: 'ใบบัว', pronounSubject: 'she', item1: 'กระเป๋านักเรียน', item2: 'สมุดวาดเขียน' },
      { person: 'ต้นกล้า', pronounSubject: 'he', item1: 'ของเล่นตัวต่อ', item2: 'ขนม' }
    ]),
    bar_model_spec_json: JSON.stringify({
      type: 'before_after',
      bars: [
        { labelTh: 'เงินทั้งหมด', labelEn: 'Total Money', value: '{totalMoney}', color: '#0284c7' },
        { labelTh: 'ใช้ซื้อ {item1}', labelEn: 'Spent on {item1}', value: '{spent1}', color: '#f59e0b' },
        { labelTh: 'เงินที่เหลือวันที่ 1', labelEn: 'Remaining Day 1', value: '{rem1}', color: '#10b981' },
        { labelTh: 'ใช้ซื้อ {item2}', labelEn: 'Spent on {item2}', value: '{spent2}', color: '#ec4899' },
        { labelTh: 'เงินที่เหลือสุดท้าย', labelEn: 'Final Remaining', value: '{finalAns}', color: '#8b5cf6' }
      ]
    }),
    polya_guidance_json: JSON.stringify({
      understandTh: 'โจทย์ถามหาเงินที่เหลือหลังใช้วันที่สอง โดยวันที่สองคิดเศษส่วนจากเงินที่เหลือ ไม่ใช่เงินทั้งหมด',
      understandEn: 'The question asks for money remaining after day 2. Note: day 2 is a fraction of the remaining money, not total money.',
      planTh: 'ขั้น 1: หาเงินที่ใช้ในวันแรก -> ขั้น 2: หาเงินที่เหลือ -> ขั้น 3: หาเงินที่ใช้ในวันที่สอง -> ขั้น 4: หักลบหาเงินที่เหลือสุดท้าย',
      planEn: 'Step 1: Find money spent on day 1 -> Step 2: Find remainder -> Step 3: Find day 2 spending -> Step 4: Subtract to find final balance.',
      solveTh: 'คำนวณตามขั้นตอนลำดับการคูณเศษส่วนกับจำนวนนับ',
      solveEn: 'Calculate sequentially by multiplying fraction with whole number amounts.',
      checkTh: 'ตรวจสอบว่าเงินที่ใช้ทั้งสองวัน รวมกับเงินที่เหลือสุดท้าย เท่ากับเงินตั้งต้นหรือไม่',
      checkEn: 'Check if total spent + remaining balance equals the initial amount.'
    })
  },
  {
    archetype_id: 'wp_frac_division_glasses_p5',
    module_id: 'fractions',
    grade_level: 5,
    difficulty_level: 3,
    ipst_indicator: 'ค 1.1 ป.5/5',
    problem_category: 'equal_sharing',
    story_template_th: '{person} มีน้ำส้มคั้น {totalLiquidNum}/{totalLiquidDen} ลิตร นำมาเทแบ่งใส่แก้ว แก้วละ {glassNum}/{glassDen} ลิตร',
    story_template_en: '{person} has {totalLiquidNum}/{totalLiquidDen} liters of orange juice. {pronounSubject} pours it into glasses holding {glassNum}/{glassDen} liters each.',
    question_template_th: '{person} จะเทน้ำส้มคั้นได้ทั้งหมดกี่แก้ว?',
    question_template_en: 'How many glasses of orange juice can {person} fill?',
    unit_th: 'แก้ว',
    unit_en: 'glasses',
    number_sentence_template_th: '({totalLiquidNum}/{totalLiquidDen}) ÷ ({glassNum}/{glassDen})',
    number_sentence_template_en: '({totalLiquidNum}/{totalLiquidDen}) ÷ ({glassNum}/{glassDen})',
    variables_json: JSON.stringify({
      pairs: [
        { totalNum: 3, totalDen: 2, glassNum: 1, glassDen: 4, ans: 6 },
        { totalNum: 9, totalDen: 4, glassNum: 3, glassDen: 8, ans: 6 },
        { totalNum: 5, totalDen: 2, glassNum: 1, glassDen: 2, ans: 5 }
      ]
    }),
    entity_replacements_json: JSON.stringify([
      { person: 'แม่ค้า', pronounSubject: 'She' },
      { person: 'คุณป้า', pronounSubject: 'She' }
    ]),
    bar_model_spec_json: JSON.stringify({ type: 'equal_groups', bars: [] }),
    polya_guidance_json: JSON.stringify({
      understandTh: 'เป็นการแบ่งปริมาณทั้งหมดออกเป็นส่วนๆ เท่าๆ กัน จึงใช้การหารเศษส่วน',
      understandEn: 'This is partitioning a total volume into equal portions, requiring fraction division.'
    })
  },
  {
    archetype_id: 'wp_dec_store_change_p4',
    module_id: 'decimals',
    grade_level: 4,
    difficulty_level: 2,
    ipst_indicator: 'ค 1.1 ป.4/16',
    problem_category: 'part_whole',
    story_template_th: '{person} ไปร้านเครื่องเขียน ซื้อสมุด {qty1} เล่ม ราคาเล่มละ {price1} บาท และซื้อปากกา {qty2} ด้าม ราคาด้ามละ {price2} บาท {person} จ่ายธนบัตร {billAmount} บาทให้คนขาย',
    story_template_en: '{person} went to a stationery shop. {pronounSubject} bought {qty1} notebooks at {price1} Baht each and {qty2} pens at {price2} Baht each. {person} paid with a {billAmount}-Baht banknote.',
    question_template_th: '{person} จะได้รับเงินทอนกี่บาท?',
    question_template_en: 'How much change will {person} receive?',
    unit_th: 'บาท',
    unit_en: 'Baht',
    number_sentence_template_th: '{billAmount} - (({qty1} × {price1}) + ({qty2} × {price2}))',
    number_sentence_template_en: '{billAmount} - (({qty1} × {price1}) + ({qty2} × {price2}))',
    variables_json: JSON.stringify({
      scenarios: [
        { qty1: 2, price1: 18.50, qty2: 3, price2: 12.25, bill: 100 },
        { qty1: 3, price1: 24.50, qty2: 2, price2: 15.50, bill: 200 }
      ]
    }),
    entity_replacements_json: JSON.stringify([
      { person: 'ชูใจ', pronounSubject: 'She' },
      { person: 'มานะ', pronounSubject: 'He' }
    ]),
    bar_model_spec_json: JSON.stringify({ type: 'part_whole', bars: [] }),
    polya_guidance_json: JSON.stringify({
      understandTh: 'ต้องหารวมค่าใช้จ่ายทั้งหมดก่อน แล้วนำไปหักลบออกจากธนบัตรที่จ่ายเพื่อหาเงินทอน',
      understandEn: 'Calculate total cost first, then subtract from banknote to find change.'
    })
  },
  {
    archetype_id: 'wp_prop_eggs_unitary_p5',
    module_id: 'multiplication',
    grade_level: 5,
    difficulty_level: 2,
    ipst_indicator: 'ค 1.1 ป.5/2',
    problem_category: 'proportion',
    story_template_th: '{product} {qty1} {unitItem} ราคา {price1} บาท ถ้าคุณแม่ซื้อ {product} {qty2} {unitItem}',
    story_template_en: '{qty1} {unitItemEn} of {productEn} cost {price1} Baht. If Mother buys {qty2} {unitItemEn} of {productEn},',
    question_template_th: 'คุณแม่จะต้องจ่ายเงินกี่บาท?',
    question_template_en: 'how much will Mother have to pay?',
    unit_th: 'บาท',
    unit_en: 'Baht',
    number_sentence_template_th: '({price1} ÷ {qty1}) × {qty2}',
    number_sentence_template_en: '({price1} ÷ {qty1}) × {qty2}',
    variables_json: JSON.stringify({
      items: [
        { product: 'ไข่ไก่', productEn: 'eggs', unitItem: 'ฟอง', unitItemEn: 'eggs', qty1: 10, price1: 45, qty2: 30, ans: 135 },
        { product: 'น้ำส้ม', productEn: 'bottles of orange juice', unitItem: 'ขวด', unitItemEn: 'bottles', qty1: 4, price1: 60, qty2: 12, ans: 180 }
      ]
    }),
    entity_replacements_json: JSON.stringify([
      { buyer: 'คุณแม่', buyerEn: 'Mother' },
      { buyer: 'คุณพ่อ', buyerEn: 'Father' }
    ]),
    bar_model_spec_json: JSON.stringify({ type: 'rate', bars: [] }),
    polya_guidance_json: JSON.stringify({
      understandTh: 'โจทย์ให้ราคาของจำนวนสิ่งของกลุ่มแรก และถามราคาของจำนวนใหม่ ใช้บัญญัติไตรยางศ์',
      understandEn: 'Find unit price first, then multiply by new quantity.'
    })
  },
  {
    archetype_id: 'wp_pct_discount_store_p5',
    module_id: 'multiplication',
    grade_level: 5,
    difficulty_level: 3,
    ipst_indicator: 'ค 1.1 ป.5/9',
    problem_category: 'percentage',
    story_template_th: 'ห้างสรรพสินค้าติดป้ายราคา{item}ไว้ {originalPrice} บาท ในช่วงเทศกาลปีใหม่ทางร้านประกาศลดราคาให้ {discountPercent}%',
    story_template_en: 'A department store priced a {itemEn} at {originalPrice} Baht. During the New Year sale, the store offered a discount of {discountPercent}%.',
    question_template_th: 'ผู้ซื้อจะต้องจ่ายเงินซื้อ{item}นี้กี่บาท?',
    question_template_en: 'How much will the buyer have to pay for this {itemEn}?',
    unit_th: 'บาท',
    unit_en: 'Baht',
    number_sentence_template_th: '{originalPrice} - ({originalPrice} × {discountPercent}/100)',
    number_sentence_template_en: '{originalPrice} - ({originalPrice} × {discountPercent}/100)',
    variables_json: JSON.stringify({
      scenarios: [
        { item: 'รองเท้ากีฬา', itemEn: 'pair of sports shoes', originalPrice: 1200, discountPercent: 20, discountAmt: 240, finalPrice: 960 },
        { item: 'จักรยาน', itemEn: 'bicycle', originalPrice: 3500, discountPercent: 10, discountAmt: 350, finalPrice: 3150 }
      ]
    }),
    entity_replacements_json: JSON.stringify([
      { store: 'ห้างสรรพสินค้า' }
    ]),
    bar_model_spec_json: JSON.stringify({ type: 'part_whole', bars: [] }),
    polya_guidance_json: JSON.stringify({
      understandTh: 'ลดราคาหมายถึงราคาขายถูกกว่าราคาป้าย ต้องหาส่วนลดก่อนแล้วนำไปลบออกจากราคาป้าย',
      understandEn: 'Discount reduces price. Calculate discount amount then subtract from tag price.'
    })
  }
];

async function seed() {
  try {
    console.log('[SEED] Seeding IPST Bilingual Word Problem Archetypes...');
    for (const a of SEED_ARCHETYPES) {
      await pool.query(
        `INSERT INTO pm_word_problem_archetypes
          (archetype_id, module_id, grade_level, difficulty_level, ipst_indicator, problem_category,
           story_template_th, story_template_en, question_template_th, question_template_en,
           unit_th, unit_en, number_sentence_template_th, number_sentence_template_en,
           variables_json, entity_replacements_json, bar_model_spec_json, polya_guidance_json)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
          story_template_th = VALUES(story_template_th),
          story_template_en = VALUES(story_template_en),
          question_template_th = VALUES(question_template_th),
          question_template_en = VALUES(question_template_en),
          unit_th = VALUES(unit_th),
          unit_en = VALUES(unit_en),
          variables_json = VALUES(variables_json),
          entity_replacements_json = VALUES(entity_replacements_json),
          updated_at = CURRENT_TIMESTAMP`,
        [
          a.archetype_id,
          a.module_id,
          a.grade_level,
          a.difficulty_level,
          a.ipst_indicator,
          a.problem_category,
          a.story_template_th,
          a.story_template_en,
          a.question_template_th,
          a.question_template_en,
          a.unit_th,
          a.unit_en,
          a.number_sentence_template_th,
          a.number_sentence_template_en,
          a.variables_json,
          a.entity_replacements_json,
          a.bar_model_spec_json,
          a.polya_guidance_json
        ]
      );
      console.log(`  ✓ Seeded archetype: ${a.archetype_id} (${a.ipst_indicator})`);
    }

    console.log('[SEED SUCCESS] All archetypes inserted into pensei_math_db!');
    process.exit(0);
  } catch (err) {
    console.error('[SEED ERROR]:', err);
    process.exit(1);
  }
}

seed();
