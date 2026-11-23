import { IWordProblemArchetype } from '../contracts/IMathModule';

/**
 * Authentic IPST (สสวท.) Elementary Math Bilingual Word Problem Catalog
 * Aligned with Thailand Core Curriculum B.E. 2551 (Revised 2560) - Standard MA 1.1
 * Fully dual-language: Thai and English with Polya 4-step logic and Singapore Bar Model specifications.
 * Categorized into 4 integrated units with Difficulty Levels 1-4.
 */
export const IPST_WORD_PROBLEM_CATALOG: IWordProblemArchetype[] = [
  // =========================================================================
  // UNIT 1: Addition & Subtraction Word Problems (wp_add_sub)
  // =========================================================================

  // Level 1: 1-Step Addition & Subtraction (Part-Whole Model)
  {
    archetypeId: 'wp_add_sub_savings_l1',
    moduleId: 'wp_add_sub',
    gradeLevel: 3,
    difficultyLevel: 1,
    ipstIndicator: 'ค 1.1 ป.3/8',
    problemCategory: 'part_whole',
    storyTemplateTh: '{person} มีเงินสะสมอยู่ในกระปุก {savedMoney} บาท คุณพ่อให้อีก {givenMoney} บาท',
    storyTemplateEn: '{person} had {savedMoney} Baht saved in a piggy bank. {pronounPossessive} father gave {pronounObject} another {givenMoney} Baht.',
    questionTemplateTh: '{person} มีเงินรวมทั้งหมดกี่บาท?',
    questionTemplateEn: 'How much money does {person} have in total?',
    unitTh: 'บาท',
    unitEn: 'Baht',
    numberSentenceTemplateTh: '{savedMoney} + {givenMoney} = {totalMoney}',
    numberSentenceTemplateEn: '{savedMoney} + {givenMoney} = {totalMoney}',
    variables: {
      pairs: [
        { saved: 350, given: 250, total: 600 },
        { saved: 480, given: 320, total: 800 },
        { saved: 560, given: 240, total: 800 },
        { saved: 720, given: 180, total: 900 },
        { saved: 640, given: 360, total: 1000 }
      ]
    },
    entityReplacements: [
      { person: 'แก้วตา', personEn: 'Emma', pronounPossessive: 'Her', pronounObject: 'her' },
      { person: 'ต้นกล้า', personEn: 'Alex', pronounPossessive: 'His', pronounObject: 'him' },
      { person: 'ใบบัว', personEn: 'Sarah', pronounPossessive: 'Her', pronounObject: 'her' },
      { person: 'ขุน', personEn: 'David', pronounPossessive: 'His', pronounObject: 'him' }
    ],
    barModelSpec: {
      modelType: 'part_whole',
      titleTh: 'แบบจำลองส่วนย่อย-ส่วนรวม (Part-Whole Model: Addition)',
      titleEn: 'Part-Whole Model (Addition)',
      bars: [
        {
          id: 'bar_savings',
          labelTh: 'เงินสะสม',
          labelEn: 'Savings',
          segments: [
            { labelTh: 'เงินเดิม', labelEn: 'Original', value: '{savedMoney} บ.', valueEn: '{savedMoney} Baht', proportion: 1, color: '#0d9488' },
            { labelTh: 'คุณพ่อให้', labelEn: 'From Father', value: '{givenMoney} บ.', valueEn: '{givenMoney} Baht', proportion: 1, color: '#f59e0b' }
          ],
          totalBracket: {
            labelTh: 'เงินรวมทั้งหมด',
            labelEn: 'Total Amount',
            value: '?',
            valueEn: '?',
            isUnknown: true,
            position: 'bottom'
          }
        }
      ]
    },
    polyaGuidance: {
      understandTh: 'โจทย์กำหนดเงินเดิมที่มีและเงินที่คุณพ่อให้เพิ่ม ต้องการหาเงินรวมทั้งหมด',
      understandEn: 'Given initial savings and additional money received, find the total combined amount.',
      planTh: 'นำเงินเดิมบวกกับเงินที่ได้รับเพิ่ม',
      planEn: 'Add the initial savings to the additional money received.',
      solveTh: '{savedMoney} + {givenMoney} = {totalMoney}',
      solveEn: '{savedMoney} + {givenMoney} = {totalMoney}',
      checkTh: 'นำเงินรวมลบเงินที่พ่อให้ ต้องได้เท่ากับเงินเดิม {savedMoney} บาท',
      checkEn: 'Subtract the received amount from total; it should equal the original {savedMoney} Baht.'
    }
  },

  // Level 2: 2-Step Combined Addition & Subtraction (Inventory/Store)
  {
    archetypeId: 'wp_add_sub_inventory_l2',
    moduleId: 'wp_add_sub',
    gradeLevel: 4,
    difficultyLevel: 2,
    ipstIndicator: 'ค 1.1 ป.4/10',
    problemCategory: 'part_whole',
    storyTemplateTh: 'ร้านค้าของ {person} มี {item} อยู่ {initialQty} {unitTh} ขายไปได้ {soldQty} {unitTh} ต่อมาสั่งซื้อเข้ามาเพิ่มอีก {addedQty} {unitTh}',
    storyTemplateEn: '{person}\'s store had {initialQty} {unitEn} of {itemEn}. {pronounSubject} sold {soldQty} {unitEn}, then received a new shipment of {addedQty} {unitEn}.',
    questionTemplateTh: 'ขณะนี้ร้านค้ามี {item} ทั้งหมดกี่ {unitTh}?',
    questionTemplateEn: 'How many {unitEn} of {itemEn} does the store have in total now?',
    unitTh: '{unitTh}',
    unitEn: '{unitEn}',
    numberSentenceTemplateTh: '({initialQty} - {soldQty}) + {addedQty} = {finalQty}',
    numberSentenceTemplateEn: '({initialQty} - {soldQty}) + {addedQty} = {finalQty}',
    variables: {
      scenarios: [
        { init: 450, sold: 180, added: 230, final: 500 },
        { init: 600, sold: 250, added: 350, final: 700 },
        { init: 520, sold: 160, added: 240, final: 600 },
        { init: 750, sold: 320, added: 170, final: 600 }
      ]
    },
    entityReplacements: [
      { person: 'สมชาย', personEn: 'Tom', pronounSubject: 'He', item: 'สมุดบันทึก', itemEn: 'notebooks', unitTh: 'เล่ม', unitEn: 'notebooks' },
      { person: 'มาลี', personEn: 'Sarah', pronounSubject: 'She', item: 'ปากกาเจล', itemEn: 'gel pens', unitTh: 'ด้าม', unitEn: 'pens' },
      { person: 'วิชัย', personEn: 'Chris', pronounSubject: 'He', item: 'กล่องดินสอสี', itemEn: 'crayon boxes', unitTh: 'กล่อง', unitEn: 'boxes' }
    ],
    barModelSpec: {
      modelType: 'part_whole',
      titleTh: 'แบบจำลองการเปลี่ยนแปลง (Change Model: Subtract then Add)',
      titleEn: 'Change Model (Subtract then Add)',
      bars: [
        {
          id: 'bar_stock',
          labelTh: 'สินค้าในร้าน',
          labelEn: 'Store Inventory',
          segments: [
            { labelTh: 'ขายไป', labelEn: 'Sold', value: '{soldQty}', valueEn: '{soldQty}', proportion: 1, color: '#ef4444', striped: true },
            { labelTh: 'คงเหลือเดิม', labelEn: 'Remaining', value: '{remAfterSale}', valueEn: '{remAfterSale}', proportion: 2, color: '#0d9488' },
            { labelTh: 'สั่งเพิ่ม', labelEn: 'New Stock', value: '{addedQty}', valueEn: '{addedQty}', proportion: 1.5, color: '#3b82f6' }
          ],
          totalBracket: {
            labelTh: 'สินค้าทั้งหมดขณะนี้',
            labelEn: 'Total Current Inventory',
            value: '?',
            valueEn: '?',
            isUnknown: true,
            position: 'bottom'
          }
        }
      ]
    },
    polyaGuidance: {
      understandTh: 'มีสินค้าตั้งต้น ขายออกไปทำให้ลดลง แล้วรับเพิ่มเข้ามาทำให้มากขึ้น',
      understandEn: 'Start with initial stock, sales decrease it, and incoming shipment increases it.',
      planTh: 'ขั้น 1: นำของเดิมลบของที่ขาย -> ขั้น 2: นำผลลัพธ์บวกของที่สั่งเพิ่ม',
      planEn: 'Step 1: Subtract sold items from initial stock -> Step 2: Add incoming shipment to the result.',
      solveTh: '({initialQty} - {soldQty}) + {addedQty} = {finalQty}',
      solveEn: '({initialQty} - {soldQty}) + {addedQty} = {finalQty}',
      checkTh: 'นำจำนวนสุดท้าย {finalQty} ลบของที่เพิ่ม {addedQty} แล้วบวกของที่ขาย {soldQty} ต้องได้เท่ากับของเดิม {initialQty}',
      checkEn: 'Reverse calculation: final ({finalQty}) - added ({addedQty}) + sold ({soldQty}) must equal initial ({initialQty}).'
    }
  },

  // Level 3: Comparison Bar Model (Difference & Total)
  {
    archetypeId: 'wp_add_sub_comparison_l3',
    moduleId: 'wp_add_sub',
    gradeLevel: 5,
    difficultyLevel: 3,
    ipstIndicator: 'ค 1.1 ป.5/8',
    problemCategory: 'comparison',
    storyTemplateTh: '{person1} และ {person2} มีเงินสะสมรวมกัน {totalMoney} บาท ถ้า {person1} มีเงินสะสมมากกว่า {person2} อยู่ {diffMoney} บาท',
    storyTemplateEn: '{person1} and {person2} have a total of {totalMoney} Baht saved together. If {person1} has {diffMoney} Baht more than {person2},',
    questionTemplateTh: '{person2} มีเงินสะสมกี่บาท?',
    questionTemplateEn: 'how much money does {person2} have saved?',
    unitTh: 'บาท',
    unitEn: 'Baht',
    numberSentenceTemplateTh: '({totalMoney} - {diffMoney}) ÷ 2 = {ansMoney}',
    numberSentenceTemplateEn: '({totalMoney} - {diffMoney}) ÷ 2 = {ansMoney}',
    variables: {
      scenarios: [
        { total: 940, diff: 140, p2: 400, p1: 540 },
        { total: 800, diff: 120, p2: 340, p1: 460 },
        { total: 1200, diff: 260, p2: 470, p1: 730 },
        { total: 1500, diff: 300, p2: 600, p1: 900 }
      ]
    },
    entityReplacements: [
      { person1: 'วิภา', person1En: 'Emily', person2: 'มานะ', person2En: 'Liam' },
      { person1: 'ชูใจ', person1En: 'Chloe', person2: 'ปิติ', person2En: 'Noah' },
      { person1: 'สมพร', person1En: 'Sophia', person2: 'ดนัย', person2En: 'Ethan' }
    ],
    barModelSpec: {
      modelType: 'comparison',
      titleTh: 'แบบจำลองเปรียบเทียบหาผลรวมและผลต่าง (Comparison Model)',
      titleEn: 'Comparison Model (Sum and Difference)',
      bars: [
        {
          id: 'bar_p1',
          labelTh: '{person1}',
          labelEn: '{person1En}',
          segments: [
            { labelTh: 'เท่ากับ {person2}', labelEn: 'Equal to {person2En}', value: '{ansMoney} บ.', valueEn: '{ansMoney} Baht', proportion: 1, color: '#3b82f6' },
            { labelTh: 'ส่วนที่มากกว่า', labelEn: 'Difference', value: '{diffMoney} บ.', valueEn: '{diffMoney} Baht', proportion: 0.4, color: '#f59e0b' }
          ]
        },
        {
          id: 'bar_p2',
          labelTh: '{person2}',
          labelEn: '{person2En}',
          segments: [
            { labelTh: 'เงินสะสม', labelEn: 'Savings', value: '?', valueEn: '?', proportion: 1, color: '#10b981', isUnknown: true }
          ]
        }
      ],
      comparisonDiff: {
        shorterBarId: 'bar_p2',
        longerBarId: 'bar_p1',
        labelTh: 'มากกว่า {diffMoney} บาท',
        labelEn: '{diffMoney} Baht more',
        value: '{diffMoney} บาท',
        valueEn: '{diffMoney} Baht'
      },
      overallBracket: {
        labelTh: 'รวมกันสองคน',
        labelEn: 'Total Combined',
        value: '{totalMoney} บาท',
        barIds: ['bar_p1', 'bar_p2'],
        position: 'right'
      }
    },
    polyaGuidance: {
      understandTh: 'รู้เงินรวมของ 2 คน และรู้ว่าคนแรกมีมากกว่าคนที่สอง ต้องการหาเงินของคนที่สอง (แท่งที่สั้นกว่า)',
      understandEn: 'Total savings of two people and the difference between them are known. Find the savings of the second person (shorter bar).',
      planTh: 'นำผลรวมลบส่วนต่างออก จะได้ 2 ส่วนที่เท่ากัน จากนั้นหารด้วย 2',
      planEn: 'Subtract the difference from the total to get two equal units, then divide by 2.',
      solveTh: '({totalMoney} - {diffMoney}) ÷ 2 = {ansMoney}',
      solveEn: '({totalMoney} - {diffMoney}) ÷ 2 = {ansMoney}',
      checkTh: 'นำ {ansMoney} + ({ansMoney} + {diffMoney}) ต้องได้เท่ากับ {totalMoney} บาท',
      checkEn: 'Verify: {ansMoney} + ({ansMoney} + {diffMoney}) = {totalMoney} Baht.'
    }
  },

  // Level 4: Advanced Transfer & Equalizing Challenge
  {
    archetypeId: 'wp_add_sub_transfer_l4',
    moduleId: 'wp_add_sub',
    gradeLevel: 6,
    difficultyLevel: 4,
    ipstIndicator: 'ค 1.1 ป.6/11',
    problemCategory: 'comparison',
    storyTemplateTh: 'กล่อง A มี {item} อยู่ {boxA} {unitTh} และกล่อง B มี {item} อยู่ {boxB} {unitTh} ถ้าต้องการให้ทั้งสองกล่องมีจำนวนเท่ากัน',
    storyTemplateEn: 'Box A contains {boxA} {unitEn} of {itemEn} and Box B contains {boxB} {unitEn}. To make both boxes contain an equal amount,',
    questionTemplateTh: 'จะต้องย้าย {item} จากกล่อง A ไปใส่กล่อง B กี่ {unitTh}?',
    questionTemplateEn: 'how many {unitEn} of {itemEn} must be transferred from Box A to Box B?',
    unitTh: '{unitTh}',
    unitEn: '{unitEn}',
    numberSentenceTemplateTh: '({boxA} - {boxB}) ÷ 2 = {transferQty}',
    numberSentenceTemplateEn: '({boxA} - {boxB}) ÷ 2 = {transferQty}',
    variables: {
      scenarios: [
        { a: 380, b: 240, diff: 140, transfer: 70 },
        { a: 520, b: 360, diff: 160, transfer: 80 },
        { a: 640, b: 420, diff: 220, transfer: 110 },
        { a: 750, b: 450, diff: 300, transfer: 150 }
      ]
    },
    entityReplacements: [
      { item: 'ลูกปิงปอง', itemEn: 'table tennis balls', unitTh: 'ลูก', unitEn: 'balls' },
      { item: 'ดินสอ', itemEn: 'pencils', unitTh: 'แท่ง', unitEn: 'pencils' },
      { item: 'ลูกแก้ว', itemEn: 'marbles', unitTh: 'ลูก', unitEn: 'marbles' }
    ],
    barModelSpec: {
      modelType: 'comparison',
      titleTh: 'แบบจำลองการย้ายเพื่อให้เท่ากัน (Equalizing Transfer Model)',
      titleEn: 'Equalizing Transfer Model',
      bars: [
        {
          id: 'bar_a',
          labelTh: 'กล่อง A',
          labelEn: 'Box A',
          segments: [
            { labelTh: 'ส่วนเท่ากับ B', labelEn: 'Equal to B', value: '{boxB}', valueEn: '{boxB}', proportion: 1, color: '#3b82f6' },
            { labelTh: 'เก็บไว้ครึ่งหนึ่ง', labelEn: 'Kept', value: '{transferQty}', valueEn: '{transferQty}', proportion: 0.35, color: '#0d9488' },
            { labelTh: 'ย้ายไป B', labelEn: 'Transfer to B', value: '?', valueEn: '?', proportion: 0.35, color: '#ef4444', isUnknown: true, striped: true }
          ]
        },
        {
          id: 'bar_b',
          labelTh: 'กล่อง B',
          labelEn: 'Box B',
          segments: [
            { labelTh: 'ของเดิมใน B', labelEn: 'Original in B', value: '{boxB}', valueEn: '{boxB}', proportion: 1, color: '#10b981' }
          ]
        }
      ],
      comparisonDiff: {
        shorterBarId: 'bar_b',
        longerBarId: 'bar_a',
        labelTh: 'มากกว่า {diffQty} {unitTh}',
        labelEn: '{diffQty} {unitEn} more',
        value: '{diffQty}',
        valueEn: '{diffQty}'
      }
    },
    polyaGuidance: {
      understandTh: 'กล่อง A มีมากกว่ากล่อง B การย้ายจาก A ไป B จะทำให้ A ลดลงและ B เพิ่มขึ้นพร้อมกัน จึงต้องย้ายเพียงครึ่งหนึ่งของผลต่าง',
      understandEn: 'Box A has more than Box B. Moving items from A to B decreases A while increasing B simultaneously; thus, transferring half of the difference equalizes them.',
      planTh: 'หาผลต่างระหว่างกล่อง A กับ B แล้วหารด้วย 2',
      planEn: 'Find the difference between Box A and Box B, then divide by 2.',
      solveTh: '({boxA} - {boxB}) ÷ 2 = {transferQty}',
      solveEn: '({boxA} - {boxB}) ÷ 2 = {transferQty}',
      checkTh: 'หลังย้าย: A จะเหลือ {boxA} - {transferQty} = {boxB} + {transferQty} (เท่ากันพอดี)',
      checkEn: 'After transfer: A becomes {boxA} - {transferQty} which equals B ({boxB} + {transferQty}).'
    }
  },

  // =========================================================================
  // UNIT 2: Multiplication & Division Word Problems (wp_mul_div)
  // =========================================================================

  // Level 1: Division with Remainder / Grouping (Van capacity)
  {
    archetypeId: 'wp_div_van_capacity_p3',
    moduleId: 'wp_mul_div',
    gradeLevel: 3,
    difficultyLevel: 1,
    ipstIndicator: 'ค 1.1 ป.3/7',
    problemCategory: 'division_remainder_real_world',
    storyTemplateTh: 'คณะครูและนักเรียนจำนวน {peopleCount} คน จะเดินทางไปทัศนศึกษา โดยเช่ารถตู้โดยสารปรับอากาศคันละ {vanCapacity} ที่นั่ง',
    storyTemplateEn: 'A group of {peopleCount} teachers and students are going on a field trip. They rent passenger vans with {vanCapacity} seats each.',
    questionTemplateTh: 'จะต้องเช่ารถตู้อย่างน้อยที่สุดกี่คันจึงจะพอนั่งได้ทุกคน?',
    questionTemplateEn: 'What is the minimum number of vans needed so that everyone has a seat?',
    unitTh: 'คัน',
    unitEn: 'vans',
    numberSentenceTemplateTh: '{peopleCount} ÷ {vanCapacity} = {q} เศษ {r} (ต้องปัดขึ้นเป็น {vansNeeded} คัน)',
    numberSentenceTemplateEn: '{peopleCount} ÷ {vanCapacity} = {q} R {r} (rounded up to {vansNeeded} vans)',
    variables: {
      pairs: [
        { people: 55, cap: 12, q: 4, r: 7, vansNeeded: 5 },
        { people: 68, cap: 15, q: 4, r: 8, vansNeeded: 5 },
        { people: 76, cap: 12, q: 6, r: 4, vansNeeded: 7 },
        { people: 85, cap: 14, q: 6, r: 1, vansNeeded: 7 },
        { people: 92, cap: 15, q: 6, r: 2, vansNeeded: 7 }
      ]
    },
    entityReplacements: [
      { event: 'ทัศนศึกษา', eventEn: 'field trip' },
      { event: 'เข้าค่ายลูกเสือ', eventEn: 'scout camp' },
      { event: 'แข่งขันดนตรี', eventEn: 'music competition' }
    ],
    barModelSpec: {
      modelType: 'equal_units',
      titleTh: 'แบบจำลองการจัดกลุ่มเท่ากันและปัดเศษ (Equal Grouping Model)',
      titleEn: 'Equal Grouping with Real-World Round Up',
      bars: [
        {
          id: 'bar_vans',
          labelTh: 'รถตู้ {vansNeeded} คัน',
          labelEn: '{vansNeeded} Vans',
          unitCount: '{vansNeeded}',
          unitLabelTh: 'คันละ {vanCapacity} คน',
          unitLabelEn: '{vanCapacity} seats',
          color: '#3b82f6',
          totalBracket: {
            labelTh: 'ผู้โดยสาร {peopleCount} คน',
            labelEn: 'Total {peopleCount} Passengers',
            value: '?',
            valueEn: '?',
            isUnknown: true,
            position: 'bottom'
          }
        }
      ]
    },
    polyaGuidance: {
      understandTh: 'คนทั้งหมด {peopleCount} คน รถ 1 คันจุได้ {vanCapacity} คน คนที่เหลือเศษต้องเพิ่มรถอีก 1 คัน',
      understandEn: 'Total {peopleCount} passengers. Each van seats {vanCapacity}. Remaining passengers require an additional van.',
      planTh: 'นำจำนวนคนหารด้วยความจุรถ ถ้ามีเศษให้บวกเพิ่มอีก 1 คัน',
      planEn: 'Divide total people by van capacity. If there is a remainder, add 1 extra van.',
      solveTh: '{peopleCount} ÷ {vanCapacity} = {q} เศษ {r} ดังนั้นต้องใช้ {vansNeeded} คัน',
      solveEn: '{peopleCount} ÷ {vanCapacity} = {q} R {r}, requiring {vansNeeded} vans.',
      checkTh: '{q} คัน จุได้ {q} × {vanCapacity} = {seated} คน ยังเหลืออีก {r} คน จึงต้องใช้ {vansNeeded} คันพอดี',
      checkEn: '{q} vans seat {seated} passengers, leaving {r} people; thus {vansNeeded} vans are necessary.'
    }
  },

  // Level 2: 2-Step Mixed Operation (Harvest & Packing)
  {
    archetypeId: 'wp_mix_harvest_packing_p4',
    moduleId: 'wp_mul_div',
    gradeLevel: 4,
    difficultyLevel: 2,
    ipstIndicator: 'ค 1.1 ป.4/10',
    problemCategory: 'mixed_mult_div',
    storyTemplateTh: '{farmer} เก็บ{fruit}ได้ทั้งหมด {harvestKg} กิโลกรัม คัดส่วนที่เน่าเสียออกไป {spoiledKg} กิโลกรัม ที่เหลือนำมาบรรจุใส่กล่อง กล่องละ {boxKg} กิโลกรัม',
    storyTemplateEn: '{farmer} harvested a total of {harvestKg} kg of {fruitEn}. {pronounSubject} discarded {spoiledKg} kg of damaged fruit, and packed the rest into boxes of {boxKg} kg each.',
    questionTemplateTh: '{farmer} จะบรรจุ{fruit}ได้ทั้งหมดกี่กล่อง?',
    questionTemplateEn: 'How many boxes of {fruitEn} can {farmer} pack in total?',
    unitTh: 'กล่อง',
    unitEn: 'boxes',
    numberSentenceTemplateTh: '({harvestKg} - {spoiledKg}) ÷ {boxKg} = {boxes}',
    numberSentenceTemplateEn: '({harvestKg} - {spoiledKg}) ÷ {boxKg} = {boxes}',
    variables: {
      scenarios: [
        { harvest: 380, spoiled: 20, remaining: 360, box: 15, boxes: 24 },
        { harvest: 450, spoiled: 30, remaining: 420, box: 20, boxes: 21 },
        { harvest: 520, spoiled: 40, remaining: 480, box: 16, boxes: 30 },
        { harvest: 650, spoiled: 50, remaining: 600, box: 25, boxes: 24 }
      ]
    },
    entityReplacements: [
      { farmer: 'ลุงชม', farmerEn: 'Farmer Green', pronounSubject: 'He', fruit: 'มะม่วงน้ำดอกไม้', fruitEn: 'mangoes' },
      { farmer: 'ป้าเพ็ญ', farmerEn: 'Farmer Mary', pronounSubject: 'She', fruit: 'ส้มโอขาวน้ำผึ้ง', fruitEn: 'pomelos' },
      { farmer: 'น้าเดชา', farmerEn: 'Farmer Dan', pronounSubject: 'He', fruit: 'ฝรั่งกิมจู', fruitEn: 'guavas' }
    ],
    barModelSpec: {
      modelType: 'part_whole',
      titleTh: 'แบบจำลองหักส่วนเสียแล้วแบ่งเท่า (Part-Whole then Equal Sharing)',
      titleEn: 'Part-Whole then Equal Sharing Model',
      bars: [
        {
          id: 'bar_harvest',
          labelTh: 'ผลผลิตทั้งหมด',
          labelEn: 'Total Harvest',
          segments: [
            { labelTh: 'เน่าเสีย {spoiledKg} กก.', labelEn: 'Damaged ({spoiledKg} kg)', value: '{spoiledKg} กก.', valueEn: '{spoiledKg} kg', proportion: 1, color: '#ef4444', striped: true },
            { labelTh: 'บรรจุใส่กล่อง', labelEn: 'Packed into boxes', value: '{remaining} กก.', valueEn: '{remaining} kg', proportion: 4, color: '#10b981' }
          ],
          totalBracket: {
            labelTh: 'เก็บได้ทั้งหมด',
            labelEn: 'Total Harvested',
            value: '{harvestKg} กิโลกรัม',
            valueEn: '{harvestKg} kg',
            position: 'top'
          }
        }
      ]
    },
    polyaGuidance: {
      understandTh: 'ผลผลิตรวม {harvestKg} กก. เสีย {spoiledKg} กก. นำผลดีที่เหลือมาแบ่งใส่กล่องละ {boxKg} กก.',
      understandEn: 'Total harvest is {harvestKg} kg. Minus {spoiledKg} kg damaged. Pack remaining fruit at {boxKg} kg per box.',
      planTh: 'ขั้น 1: นำผลผลิตทั้งหมดลบส่วนที่เสีย -> ขั้น 2: นำที่เหลือหารด้วยน้ำหนักต่อกล่อง',
      planEn: 'Step 1: Subtract damaged fruit from total -> Step 2: Divide remaining kg by box capacity.',
      solveTh: '({harvestKg} - {spoiledKg}) ÷ {boxKg} = {boxes}',
      solveEn: '({harvestKg} - {spoiledKg}) ÷ {boxKg} = {boxes}',
      checkTh: '{boxes} กล่อง × {boxKg} กก. = {remaining} กก. รวมกับที่เสีย {spoiledKg} กก. ได้ {harvestKg} กก. ถูกต้อง',
      checkEn: '{boxes} boxes × {boxKg} kg = {remaining} kg + {spoiledKg} kg damaged = {harvestKg} kg.'
    }
  },

  // Level 3: Unitary Method & Proportion (Eggs / Product Pricing)
  {
    archetypeId: 'wp_prop_eggs_unitary_p5',
    moduleId: 'wp_mul_div',
    gradeLevel: 5,
    difficultyLevel: 3,
    ipstIndicator: 'ค 1.1 ป.5/2',
    problemCategory: 'proportion',
    storyTemplateTh: '{store} ขาย{product} {qty1} {unitItem} ราคา {price1} บาท ถ้า {customer} ต้องการซื้อ{product} {qty2} {unitItem}',
    storyTemplateEn: '{store} sells {qty1} {unitItemEn} of {productEn} for {price1} Baht. If {customer} wants to buy {qty2} {unitItemEn} of {productEn},',
    questionTemplateTh: '{customer} จะต้องจ่ายเงินทั้งหมดกี่บาท?',
    questionTemplateEn: 'how much money will {customer} have to pay in total?',
    unitTh: 'บาท',
    unitEn: 'Baht',
    numberSentenceTemplateTh: '({price1} ÷ {qty1}) × {qty2} = {ans}',
    numberSentenceTemplateEn: '({price1} ÷ {qty1}) × {qty2} = {ans}',
    variables: {
      items: [
        { product: 'ไข่ไก่', productEn: 'eggs', unitItem: 'ฟอง', unitItemEn: 'eggs', qty1: 10, price1: 45, qty2: 30, ans: 135 },
        { product: 'มะนาว', productEn: 'limes', unitItem: 'ผล', unitItemEn: 'limes', qty1: 6, price1: 24, qty2: 25, ans: 100 },
        { product: 'ดินสอ', productEn: 'pencils', unitItem: 'แท่ง', unitItemEn: 'pencils', qty1: 8, price1: 48, qty2: 20, ans: 120 },
        { product: 'สมุด', productEn: 'notebooks', unitItem: 'เล่ม', unitItemEn: 'notebooks', qty1: 5, price1: 65, qty2: 12, ans: 156 }
      ]
    },
    entityReplacements: [
      { store: 'ร้านสหกรณ์โรงเรียน', storeEn: 'The school store', customer: 'แก้วตา', customerEn: 'Kaewta' },
      { store: 'ตลาดสดพัฒนา', storeEn: 'The local market', customer: 'ต้นกล้า', customerEn: 'Alex' },
      { store: 'ร้านป้าสมบูรณ์', storeEn: 'A local grocery', customer: 'ใบบัว', customerEn: 'Emma' }
    ],
    barModelSpec: {
      modelType: 'equal_units',
      titleTh: 'แบบจำลองสัดส่วนบัญญัติไตรยางศ์ (Unitary Method Bar Model)',
      titleEn: 'Unitary Method Bar Model',
      bars: [
        {
          id: 'bar_set1',
          labelTh: '{qty1} {unitItem}',
          labelEn: '{qty1} units',
          unitCount: '{qty1}',
          unitLabelTh: '1 u',
          unitLabelEn: '1 u',
          color: '#3b82f6',
          totalBracket: {
            labelTh: 'ราคา {price1} บาท',
            labelEn: '{price1} Baht',
            value: '{price1} บาท',
            valueEn: '{price1} Baht',
            position: 'top'
          }
        },
        {
          id: 'bar_set2',
          labelTh: '{qty2} {unitItem}',
          labelEn: '{qty2} units',
          unitCount: '{qty2}',
          unitLabelTh: '1 u',
          unitLabelEn: '1 u',
          color: '#10b981',
          totalBracket: {
            labelTh: 'ราคาที่ต้องจ่าย',
            labelEn: 'Total Cost',
            value: '?',
            valueEn: '?',
            isUnknown: true,
            position: 'bottom'
          }
        }
      ]
    },
    polyaGuidance: {
      understandTh: 'โจทย์กำหนดราคาของจำนวนกลุ่มแรก ต้องการหาราคาของจำนวนกลุ่มใหม่',
      understandEn: 'Price for a first quantity is known. Find total cost for a different target quantity.',
      planTh: 'หาค่าต่อ 1 หน่วย = {price1} ÷ {qty1} แล้วนำไปคูณกับจำนวนใหม่ {qty2}',
      planEn: 'Find unit price = {price1} ÷ {qty1}, then multiply by new quantity {qty2}.',
      solveTh: '({price1} ÷ {qty1}) × {qty2} = {ans}',
      solveEn: '({price1} ÷ {qty1}) × {qty2} = {ans}',
      checkTh: 'ราคาต่อหน่วยเท่าเดิมตลอด: {price1}/{qty1} = {ans}/{qty2}',
      checkEn: 'Unit rate remains constant: {price1}/{qty1} = {ans}/{qty2}.'
    }
  },

  // Level 4: Ratio & Multi-Unit Model (Classroom boys to girls)
  {
    archetypeId: 'wp_ratio_classroom_p6',
    moduleId: 'wp_mul_div',
    gradeLevel: 6,
    difficultyLevel: 4,
    ipstIndicator: 'ค 1.1 ป.6/12',
    problemCategory: 'proportion',
    storyTemplateTh: 'ใน{classLevel} อัตราส่วนของจำนวนนักเรียนชายต่อนักเรียนหญิงเป็น {ratioBoy} : {ratioGirl} ถ้าในห้องนี้มีนักเรียนชาย {boyCount} คน',
    storyTemplateEn: 'In a {classLevel}, the ratio of boys to girls is {ratioBoy} : {ratioGirl}. If there are {boyCount} boys in this classroom,',
    questionTemplateTh: 'จะมีนักเรียนหญิงในห้องนี้ทั้งหมดกี่คน?',
    questionTemplateEn: 'how many girls are there in total in this classroom?',
    unitTh: 'คน',
    unitEn: 'students',
    numberSentenceTemplateTh: '({boyCount} ÷ {ratioBoy}) × {ratioGirl} = {girlCount}',
    numberSentenceTemplateEn: '({boyCount} ÷ {ratioBoy}) × {ratioGirl} = {girlCount}',
    variables: {
      scenarios: [
        { ratioBoy: 3, ratioGirl: 4, multiplier: 6, boyCount: 18, girlCount: 24 },
        { ratioBoy: 2, ratioGirl: 3, multiplier: 8, boyCount: 16, girlCount: 24 },
        { ratioBoy: 4, ratioGirl: 5, multiplier: 5, boyCount: 20, girlCount: 25 },
        { ratioBoy: 5, ratioGirl: 6, multiplier: 4, boyCount: 20, girlCount: 24 }
      ]
    },
    entityReplacements: [
      { classLevel: 'ห้องเรียนประถมศึกษาปีที่ 6', classLevelEn: 'Grade 6 classroom' },
      { classLevel: 'ชุมนุมคณิตศาสตร์', classLevelEn: 'math club' }
    ],
    barModelSpec: {
      modelType: 'equal_units',
      titleTh: 'แบบจำลองอัตราส่วนหน่วยเท่ากัน (Equal Units Ratio Model)',
      titleEn: 'Equal Units Ratio Model',
      bars: [
        {
          id: 'bar_boys',
          labelTh: 'นักเรียนชาย',
          labelEn: 'Boys',
          unitCount: '{ratioBoy}',
          unitLabelTh: '1 u',
          unitLabelEn: '1 u',
          color: '#3b82f6',
          totalBracket: {
            labelTh: '{ratioBoy} ส่วน',
            labelEn: '{ratioBoy} Units',
            value: '{boyCount} คน',
            valueEn: '{boyCount} students',
            position: 'bottom'
          }
        },
        {
          id: 'bar_girls',
          labelTh: 'นักเรียนหญิง',
          labelEn: 'Girls',
          unitCount: '{ratioGirl}',
          unitLabelTh: '1 u',
          unitLabelEn: '1 u',
          color: '#ec4899',
          totalBracket: {
            labelTh: '{ratioGirl} ส่วน',
            labelEn: '{ratioGirl} Units',
            value: '?',
            valueEn: '?',
            isUnknown: true,
            position: 'bottom'
          }
        }
      ]
    },
    polyaGuidance: {
      understandTh: 'นักเรียนชาย {ratioBoy} ส่วน คิดเป็น {boyCount} คน ต้องการหาจำนวนนักเรียนหญิง {ratioGirl} ส่วน',
      understandEn: 'Boys represent {ratioBoy} ratio units equaling {boyCount} students. Find {ratioGirl} units for girls.',
      planTh: 'หาค่าของ 1 ส่วน = {boyCount} ÷ {ratioBoy} แล้วนำไปคูณกับ {ratioGirl} ส่วนของนักเรียนหญิง',
      planEn: 'Value of 1 ratio unit = {boyCount} ÷ {ratioBoy}, then multiply by {ratioGirl}.',
      solveTh: '({boyCount} ÷ {ratioBoy}) × {ratioGirl} = {girlCount}',
      solveEn: '({boyCount} ÷ {ratioBoy}) × {ratioGirl} = {girlCount}',
      checkTh: 'ทอนอัตราส่วน {boyCount} : {girlCount} ต้องได้ {ratioBoy} : {ratioGirl}',
      checkEn: 'Simplify the ratio {boyCount} : {girlCount}; it must equal {ratioBoy} : {ratioGirl}.'
    }
  },

  // =========================================================================
  // UNIT 3: Fraction Word Problems (wp_fractions)
  // =========================================================================

  // Level 1: Fraction Addition & Comparison (Ribbon lengths)
  {
    archetypeId: 'wp_frac_ribbon_diff_p4',
    moduleId: 'wp_fractions',
    gradeLevel: 4,
    difficultyLevel: 1,
    ipstIndicator: 'ค 1.1 ป.4/14',
    problemCategory: 'comparison',
    storyTemplateTh: '{person} มีริบบิ้นสีแดงยาว {ribbon1Num}/{ribbon1Den} เมตร และมีริบบิ้นสีขาวที่ยาวกว่าริบบิ้นสีแดง {diffNum}/{diffDen} เมตร',
    storyTemplateEn: '{person} has a red ribbon that is {ribbon1Num}/{ribbon1Den} meters long, and a white ribbon that is {diffNum}/{diffDen} meters longer than the red ribbon.',
    questionTemplateTh: '{person} มีริบบิ้นสีขาวยาวกี่เมตร?',
    questionTemplateEn: 'How long is {person}\'s white ribbon in meters?',
    unitTh: 'เมตร',
    unitEn: 'meters',
    numberSentenceTemplateTh: '{ribbon1Num}/{ribbon1Den} + {diffNum}/{diffDen} = {finalAns}',
    numberSentenceTemplateEn: '{ribbon1Num}/{ribbon1Den} + {diffNum}/{diffDen} = {finalAns}',
    variables: {
      pairs: [
        { r1Num: 3, r1Den: 7, dNum: 2, dDen: 7, sumNum: 5, sumDen: 7 },
        { r1Num: 2, r1Den: 9, dNum: 4, dDen: 9, sumNum: 6, sumDen: 9 },
        { r1Num: 1, r1Den: 5, dNum: 3, dDen: 5, sumNum: 4, sumDen: 5 },
        { r1Num: 3, r1Den: 8, dNum: 3, dDen: 8, sumNum: 6, sumDen: 8 }
      ]
    },
    entityReplacements: [
      { person: 'มานี', personEn: 'Manee', pronounSubject: 'She' },
      { person: 'สุดา', personEn: 'Emma', pronounSubject: 'She' },
      { person: 'นารี', personEn: 'Sophia', pronounSubject: 'She' }
    ],
    barModelSpec: {
      modelType: 'comparison',
      titleTh: 'แบบจำลองเปรียบเทียบเศษส่วน (Fraction Comparison Model)',
      titleEn: 'Fraction Comparison Model',
      bars: [
        {
          id: 'bar_red',
          labelTh: 'ริบบิ้นสีแดง',
          labelEn: 'Red Ribbon',
          segments: [
            { labelTh: '{ribbon1Num}/{ribbon1Den} ม.', labelEn: '{ribbon1Num}/{ribbon1Den} m', value: '{ribbon1Num}/{ribbon1Den} ม.', valueEn: '{ribbon1Num}/{ribbon1Den} m', proportion: 1, color: '#ef4444' }
          ]
        },
        {
          id: 'bar_white',
          labelTh: 'ริบบิ้นสีขาว',
          labelEn: 'White Ribbon',
          segments: [
            { labelTh: 'เท่ากับสีแดง', labelEn: 'Equal to Red', value: '{ribbon1Num}/{ribbon1Den} ม.', valueEn: '{ribbon1Num}/{ribbon1Den} m', proportion: 1, color: '#ef4444' },
            { labelTh: 'ยาวกว่า {diffNum}/{diffDen} ม.', labelEn: 'Longer ({diffNum}/{diffDen} m)', value: '{diffNum}/{diffDen} ม.', valueEn: '{diffNum}/{diffDen} m', proportion: 0.6, color: '#3b82f6' }
          ],
          totalBracket: {
            labelTh: 'ความยาวริบบิ้นสีขาว',
            labelEn: 'White Ribbon Length',
            value: '?',
            valueEn: '?',
            isUnknown: true,
            position: 'bottom'
          }
        }
      ]
    },
    polyaGuidance: {
      understandTh: 'โจทย์บอกความยาวริบบิ้นสีแดง และบอกว่าสีขาวยาวกว่าสีแดง ต้องการหาความยาวริบบิ้นสีขาว',
      understandEn: 'Length of red ribbon is given, and white ribbon is longer by a fraction. Find white ribbon length.',
      planTh: 'นำความยาวริบบิ้นสีแดงบวกกับส่วนต่างความยาว',
      planEn: 'Add the red ribbon length to the fractional difference.',
      solveTh: '{ribbon1Num}/{ribbon1Den} + {diffNum}/{diffDen} = {finalAns}',
      solveEn: '{ribbon1Num}/{ribbon1Den} + {diffNum}/{diffDen} = {finalAns}',
      checkTh: 'นำความยาวสีขาวลบด้วยความยาวสีแดง ต้องได้เท่ากับผลต่างที่โจทย์กำหนด',
      checkEn: 'Subtract red ribbon from white ribbon to confirm it matches the given difference.'
    }
  },

  // Level 2: Fraction Division (Liquid Partitioning into Glasses)
  {
    archetypeId: 'wp_frac_division_glasses_p5',
    moduleId: 'wp_fractions',
    gradeLevel: 5,
    difficultyLevel: 2,
    ipstIndicator: 'ค 1.1 ป.5/5',
    problemCategory: 'equal_sharing',
    storyTemplateTh: '{person} มีน้ำส้มคั้น {totalLiquidNum}/{totalLiquidDen} ลิตร นำมาเทแบ่งใส่แก้ว แก้วละ {glassNum}/{glassDen} ลิตร',
    storyTemplateEn: '{person} has {totalLiquidNum}/{totalLiquidDen} liters of orange juice. {pronounSubject} pours it into glasses holding {glassNum}/{glassDen} liters each.',
    questionTemplateTh: '{person} จะเทน้ำส้มคั้นได้ทั้งหมดกี่แก้ว?',
    questionTemplateEn: 'How many glasses of orange juice can {person} fill in total?',
    unitTh: 'แก้ว',
    unitEn: 'glasses',
    numberSentenceTemplateTh: '({totalLiquidNum}/{totalLiquidDen}) ÷ ({glassNum}/{glassDen}) = {ans}',
    numberSentenceTemplateEn: '({totalLiquidNum}/{totalLiquidDen}) ÷ ({glassNum}/{glassDen}) = {ans}',
    variables: {
      pairs: [
        { totalNum: 3, totalDen: 2, glassNum: 1, glassDen: 4, ans: 6 },
        { totalNum: 9, totalDen: 4, glassNum: 3, glassDen: 8, ans: 6 },
        { totalNum: 5, totalDen: 2, glassNum: 1, glassDen: 2, ans: 5 },
        { totalNum: 8, totalDen: 3, glassNum: 2, glassDen: 3, ans: 4 },
        { totalNum: 6, totalDen: 5, glassNum: 1, glassDen: 5, ans: 6 }
      ]
    },
    entityReplacements: [
      { person: 'แม่ค้า', personEn: 'The juice seller', pronounSubject: 'She' },
      { person: 'คุณยาย', personEn: 'Grandma', pronounSubject: 'She' },
      { person: 'พี่ฟ้า', personEn: 'Sarah', pronounSubject: 'She' }
    ],
    barModelSpec: {
      modelType: 'equal_units',
      titleTh: 'แบบจำลองการแบ่งเศษส่วนเท่าๆ กัน (Fraction Division Model)',
      titleEn: 'Fraction Partitioning into Equal Portions',
      bars: [
        {
          id: 'bar_glasses',
          labelTh: 'น้ำผลไม้ทั้งหมด',
          labelEn: 'Total Juice',
          unitCount: '{ans}',
          unitLabelTh: '{glassNum}/{glassDen} ล.',
          unitLabelEn: '{glassNum}/{glassDen} L',
          color: '#f97316',
          totalBracket: {
            labelTh: 'รวม {totalLiquidNum}/{totalLiquidDen} ลิตร',
            labelEn: 'Total {totalLiquidNum}/{totalLiquidDen} Liters',
            value: '{totalLiquidNum}/{totalLiquidDen} ลิตร',
            valueEn: '{totalLiquidNum}/{totalLiquidDen} L',
            position: 'top'
          }
        }
      ]
    },
    polyaGuidance: {
      understandTh: 'มีน้ำผลไม้ทั้งหมด {totalLiquidNum}/{totalLiquidDen} ลิตร แบ่งแก้วละ {glassNum}/{glassDen} ลิตร ต้องการหาจำนวนแก้ว',
      understandEn: 'Total juice is {totalLiquidNum}/{totalLiquidDen} L. Divided into {glassNum}/{glassDen} L per glass. Find number of glasses.',
      planTh: 'การแบ่งส่วนเท่าๆ กันใช้การหาร: ปริมาณทั้งหมด ÷ ปริมาณต่อแก้ว (กลับเศษเป็นส่วนแล้วคูณ)',
      planEn: 'Partitioning into equal portions uses division: Total volume ÷ Volume per glass (invert and multiply).',
      solveTh: '({totalLiquidNum}/{totalLiquidDen}) ÷ ({glassNum}/{glassDen}) = {ans}',
      solveEn: '({totalLiquidNum}/{totalLiquidDen}) ÷ ({glassNum}/{glassDen}) = {ans}',
      checkTh: 'นำ {ans} แก้ว × {glassNum}/{glassDen} ลิตร ต้องได้เท่ากับ {totalLiquidNum}/{totalLiquidDen} ลิตร พอดี',
      checkEn: 'Multiply: {ans} glasses × {glassNum}/{glassDen} L = {totalLiquidNum}/{totalLiquidDen} L.'
    }
  },

  // Level 3: Fraction of Remainder (เศษส่วนของส่วนที่เหลือ)
  {
    archetypeId: 'wp_frac_remainder_p5',
    moduleId: 'wp_fractions',
    gradeLevel: 5,
    difficultyLevel: 3,
    ipstIndicator: 'ค 1.1 ป.5/4',
    problemCategory: 'fraction_of_remainder',
    storyTemplateTh: '{person} มีเงิน {totalMoney} บาท วันแรกใช้ซื้อ {item1} ไป {num1}/{den1} ของเงินทั้งหมด วันที่สองใช้ซื้อ {item2} ไป {num2}/{den2} ของเงินที่เหลือ',
    storyTemplateEn: '{person} had {totalMoney} Baht. On the first day, {pronounSubject} spent {num1}/{den1} of the total money on {item1}. On the second day, {pronounSubject} spent {num2}/{den2} of the remaining money on {item2}.',
    questionTemplateTh: '{person} จะเหลือเงินกี่บาท?',
    questionTemplateEn: 'How much money does {person} have left in total?',
    unitTh: 'บาท',
    unitEn: 'Baht',
    numberSentenceTemplateTh: '{totalMoney} - ({totalMoney} × {num1}/{den1}) - (({totalMoney} - ({totalMoney} × {num1}/{den1})) × {num2}/{den2}) = {finalAns}',
    numberSentenceTemplateEn: '{totalMoney} - ({totalMoney} × {num1}/{den1}) - (({totalMoney} - ({totalMoney} × {num1}/{den1})) × {num2}/{den2}) = {finalAns}',
    variables: {
      den1Options: [3, 4, 5],
      den2Options: [2, 3],
      multiplierRange: [150, 400]
    },
    entityReplacements: [
      { person: 'แก้วตา', personEn: 'Emma', pronounSubject: 'she', item1: 'หนังสือเรียน', item1En: 'textbooks', item2: 'ชุดเครื่องเขียน', item2En: 'stationery' },
      { person: 'ขุน', personEn: 'David', pronounSubject: 'he', item1: 'อุปกรณ์กีฬา', item1En: 'sports equipment', item2: 'เสื้อยืด', item2En: 'a t-shirt' },
      { person: 'ใบบัว', personEn: 'Sarah', pronounSubject: 'she', item1: 'กระเป๋านักเรียน', item1En: 'a school bag', item2: 'สมุดวาดเขียน', item2En: 'sketchbooks' }
    ],
    barModelSpec: {
      modelType: 'fraction_remainder',
      titleTh: 'แบบจำลองเศษส่วนของส่วนที่เหลือ (Fraction Remainder Branching)',
      titleEn: 'Fraction of Remainder Branching Bar Model',
      bars: [
        {
          id: 'bar_total',
          labelTh: 'เงินทั้งหมด',
          labelEn: 'Total Money',
          segments: [
            { labelTh: 'วันแรก {num1}/{den1}', labelEn: 'Day 1 ({num1}/{den1})', value: '{spent1} บ.', valueEn: '{spent1} Baht', proportion: 1, color: '#f59e0b', striped: true },
            { labelTh: 'เงินที่เหลือวันที่ 1', labelEn: 'Remainder Day 1', value: '{rem1} บ.', valueEn: '{rem1} Baht', proportion: 3, color: '#10b981' }
          ],
          totalBracket: {
            labelTh: 'เงินทั้งหมด',
            labelEn: 'Total Initial Money',
            value: '{totalMoney} บาท',
            valueEn: '{totalMoney} Baht',
            position: 'top'
          }
        },
        {
          id: 'bar_rem',
          labelTh: 'เงินที่เหลือ',
          labelEn: 'Remaining Money',
          segments: [
            { labelTh: 'วันที่สอง {num2}/{den2}', labelEn: 'Day 2 ({num2}/{den2})', value: '{spent2} บ.', valueEn: '{spent2} Baht', proportion: 1, color: '#ec4899', striped: true },
            { labelTh: 'เหลือสุดท้าย', labelEn: 'Final Remaining', value: '?', valueEn: '?', proportion: 1, color: '#6366f1', isUnknown: true }
          ],
          totalBracket: {
            labelTh: 'เงินที่เหลือวันที่ 1',
            labelEn: 'Remainder from Day 1',
            value: '{rem1} บาท',
            valueEn: '{rem1} Baht',
            position: 'bottom'
          }
        }
      ],
      branching: {
        fromBarId: 'bar_total',
        fromSegmentIndices: [1],
        toBarId: 'bar_rem',
        labelTh: 'แตกแท่งส่วนที่เหลือออกเป็นหน่วยใหม่',
        labelEn: 'Branching remainder into new fraction units'
      }
    },
    polyaGuidance: {
      understandTh: 'โจทย์ถามหาเงินที่เหลือหลังใช้วันที่สอง โดยวันที่สองคิดเศษส่วนจากเงินที่เหลือ ไม่ใช่เงินทั้งหมด',
      understandEn: 'The question asks for money remaining after day 2. Note: day 2 is a fraction of the remaining money, not total money.',
      planTh: 'ขั้น 1: หาเงินที่ใช้ในวันแรก -> ขั้น 2: หาเงินที่เหลือ -> ขั้น 3: หาเงินที่ใช้ในวันที่สอง -> ขั้น 4: หักลบหาเงินที่เหลือสุดท้าย',
      planEn: 'Step 1: Find money spent on day 1 -> Step 2: Find remainder -> Step 3: Find day 2 spending -> Step 4: Subtract to find final balance.',
      solveTh: '{totalMoney} - {spent1} = {rem1}, {rem1} - {spent2} = {finalAns}',
      solveEn: '{totalMoney} - {spent1} = {rem1}, {rem1} - {spent2} = {finalAns}',
      checkTh: 'เงินที่ใช้ทั้งสองวัน รวมกับเงินที่เหลือสุดท้าย ต้องเท่ากับเงินตั้งต้น {totalMoney} บาท',
      checkEn: 'Total spent on both days plus remaining balance must equal initial amount {totalMoney} Baht.'
    }
  },

  // Level 4: Advanced Multi-Tier Land/Budget Fraction Problem
  {
    archetypeId: 'wp_frac_combined_l4',
    moduleId: 'wp_fractions',
    gradeLevel: 6,
    difficultyLevel: 4,
    ipstIndicator: 'ค 1.1 ป.6/8',
    problemCategory: 'fraction_of_remainder',
    storyTemplateTh: '{farmer} มีที่ดินทั้งหมด {totalLand} ไร่ แบ่งปลูก {crop1} {num1}/{den1} ของที่ดินทั้งหมด และแบ่งที่ดินที่เหลือมาปลูก {crop2} {num2}/{den2} ของที่ดินที่เหลือ',
    storyTemplateEn: '{farmer} owns {totalLand} rai of land. {pronounSubject} uses {num1}/{den1} of the total land to grow {crop1En}, and {num2}/{den2} of the remaining land to grow {crop2En}.',
    questionTemplateTh: '{farmer} จะเหลือที่ดินสำหรับสร้างบ้านกี่ไร่?',
    questionTemplateEn: 'How many rai of land does {farmer} have left for building a house?',
    unitTh: 'ไร่',
    unitEn: 'rai',
    numberSentenceTemplateTh: '{totalLand} - ({totalLand} × {num1}/{den1}) - (({totalLand} - ({totalLand} × {num1}/{den1})) × {num2}/{den2}) = {finalLand}',
    numberSentenceTemplateEn: '{totalLand} - ({totalLand} × {num1}/{den1}) - (({totalLand} - ({totalLand} × {num1}/{den1})) × {num2}/{den2}) = {finalLand}',
    variables: {
      scenarios: [
        { total: 60, n1: 1, d1: 3, n2: 1, d2: 4, land1: 20, rem1: 40, land2: 10, final: 30 },
        { total: 72, n1: 1, d1: 4, n2: 1, d2: 3, land1: 18, rem1: 54, land2: 18, final: 36 },
        { total: 80, n1: 2, d1: 5, n2: 1, d2: 3, land1: 32, rem1: 48, land2: 16, final: 32 },
        { total: 90, n1: 1, d1: 3, n2: 2, d2: 5, land1: 30, rem1: 60, land2: 24, final: 36 }
      ]
    },
    entityReplacements: [
      { farmer: 'ลุงสน', farmerEn: 'Farmer Joe', pronounSubject: 'He', crop1: 'ข้าวโพดหวาน', crop1En: 'sweet corn', crop2: 'ผักสลัดไฮโดรโปนิกส์', crop2En: 'hydroponic lettuce' },
      { farmer: 'ป้าสมศรี', farmerEn: 'Farmer Anna', pronounSubject: 'She', crop1: 'ไม้ยืนต้น', crop1En: 'orchard trees', crop2: 'ไม้ดอกไม้ประดับ', crop2En: 'flowering plants' }
    ],
    barModelSpec: {
      modelType: 'fraction_remainder',
      titleTh: 'แบบจำลองการจัดสรรที่ดิน 2 ขั้นตอน (2-Tier Land Partitioning Model)',
      titleEn: '2-Tier Fraction Allocation Bar Model',
      bars: [
        {
          id: 'bar_total_land',
          labelTh: 'ที่ดินทั้งหมด',
          labelEn: 'Total Land',
          segments: [
            { labelTh: 'ปลูก {crop1}', labelEn: '{crop1En}', value: '{land1} ไร่', valueEn: '{land1} rai', proportion: 1, color: '#f59e0b', striped: true },
            { labelTh: 'ที่ดินที่เหลือ', labelEn: 'Remaining Land', value: '{rem1} ไร่', valueEn: '{rem1} rai', proportion: 2, color: '#10b981' }
          ],
          totalBracket: {
            labelTh: 'ที่ดินทั้งหมด {totalLand} ไร่',
            labelEn: 'Total {totalLand} Rai',
            value: '{totalLand} ไร่',
            valueEn: '{totalLand} rai',
            position: 'top'
          }
        },
        {
          id: 'bar_rem_land',
          labelTh: 'ที่ดินที่เหลือ',
          labelEn: 'Remaining Portion',
          segments: [
            { labelTh: 'ปลูก {crop2}', labelEn: '{crop2En}', value: '{land2} ไร่', valueEn: '{land2} rai', proportion: 1, color: '#ec4899', striped: true },
            { labelTh: 'เหลือสร้างบ้าน', labelEn: 'Left for House', value: '?', valueEn: '?', proportion: 2, color: '#6366f1', isUnknown: true }
          ],
          totalBracket: {
            labelTh: 'ส่วนที่เหลือขั้นแรก',
            labelEn: 'First Remainder',
            value: '{rem1} ไร่',
            valueEn: '{rem1} rai',
            position: 'bottom'
          }
        }
      ],
      branching: {
        fromBarId: 'bar_total_land',
        fromSegmentIndices: [1],
        toBarId: 'bar_rem_land',
        labelTh: 'แตกกิ่งส่วนที่เหลือไปแบ่งสัดส่วนขั้นที่ 2',
        labelEn: 'Branching remainder for secondary fraction allocation'
      }
    },
    polyaGuidance: {
      understandTh: 'ที่ดินทั้งหมด {totalLand} ไร่ ปลูกพืชแรกคิดจากที่ดินทั้งหมด แต่พืชที่สองคิดจากที่ดินที่เหลือ ต้องการหาที่ดินที่เหลือสุดท้าย',
      understandEn: 'Total land is {totalLand} rai. First crop is fraction of total, second is fraction of remaining. Find final unallocated land.',
      planTh: 'หาที่ดินส่วนแรก -> นำไปลบออกจากทั้งหมด -> หาที่ดินส่วนที่สองจากส่วนที่เหลือ -> ลบหาพื้นที่สร้างบ้าน',
      planEn: 'Calculate first plot -> Subtract from total -> Calculate second plot from remainder -> Subtract to find leftover land.',
      solveTh: '{totalLand} - {land1} = {rem1}, {rem1} - {land2} = {finalLand}',
      solveEn: '{totalLand} - {land1} = {rem1}, {rem1} - {land2} = {finalLand}',
      checkTh: 'รวมที่ดิน {land1} + {land2} + {finalLand} ต้องเท่ากับ {totalLand} ไร่',
      checkEn: 'Sum check: {land1} + {land2} + {finalLand} = {totalLand} rai.'
    }
  },

  // =========================================================================
  // UNIT 4: Decimal Word Problems (wp_decimals)
  // =========================================================================

  // Level 1: Decimal Addition & Change with Banknote
  {
    archetypeId: 'wp_dec_store_change_p4',
    moduleId: 'wp_decimals',
    gradeLevel: 4,
    difficultyLevel: 1,
    ipstIndicator: 'ค 1.1 ป.4/16',
    problemCategory: 'part_whole',
    storyTemplateTh: '{person} ไปร้านเครื่องเขียน ซื้อสมุด {qty1} เล่ม ราคาเล่มละ {price1} บาท และซื้อปากกา {qty2} ด้าม ราคาด้ามละ {price2} บาท {person} จ่ายธนบัตร {billAmount} บาทให้คนขาย',
    storyTemplateEn: '{person} went to a stationery shop. {pronounSubject} bought {qty1} notebooks at {price1} Baht each and {qty2} pens at {price2} Baht each. {person} paid with a {billAmount}-Baht banknote.',
    questionTemplateTh: '{person} จะได้รับเงินทอนกี่บาท?',
    questionTemplateEn: 'How much change will {person} receive?',
    unitTh: 'บาท',
    unitEn: 'Baht',
    numberSentenceTemplateTh: '{billAmount} - (({qty1} × {price1}) + ({qty2} × {price2})) = {change}',
    numberSentenceTemplateEn: '{billAmount} - (({qty1} × {price1}) + ({qty2} × {price2})) = {change}',
    variables: {
      scenarios: [
        { qty1: 2, price1: 18.50, qty2: 3, price2: 12.25, bill: 100 },
        { qty1: 3, price1: 24.50, qty2: 2, price2: 15.50, bill: 200 },
        { qty1: 4, price1: 15.75, qty2: 2, price2: 22.50, bill: 200 },
        { qty1: 2, price1: 45.50, qty2: 4, price2: 14.25, bill: 500 }
      ]
    },
    entityReplacements: [
      { person: 'ชูใจ', personEn: 'Sarah', pronounSubject: 'She' },
      { person: 'มานะ', personEn: 'Alex', pronounSubject: 'He' },
      { person: 'ปิติ', personEn: 'Tom', pronounSubject: 'He' },
      { person: 'มานี', personEn: 'Emma', pronounSubject: 'She' }
    ],
    barModelSpec: {
      modelType: 'part_whole',
      titleTh: 'แบบจำลองส่วนย่อย-ส่วนรวม (Part-Whole Model: Expenditures & Change)',
      titleEn: 'Part-Whole Model (Expenditures & Change)',
      bars: [
        {
          id: 'bar_bill',
          labelTh: 'การใช้จ่าย',
          labelEn: 'Spending',
          segments: [
            { labelTh: 'สมุด {qty1} เล่ม', labelEn: 'Notebooks ({qty1})', value: '{cost1} บ.', valueEn: '{cost1} Baht', proportion: 1, color: '#3b82f6' },
            { labelTh: 'ปากกา {qty2} ด้าม', labelEn: 'Pens ({qty2})', value: '{cost2} บ.', valueEn: '{cost2} Baht', proportion: 1, color: '#f59e0b' },
            { labelTh: 'เงินทอน', labelEn: 'Change', value: '?', valueEn: '?', proportion: 1.5, color: '#10b981', isUnknown: true }
          ],
          totalBracket: {
            labelTh: 'ธนบัตรที่จ่าย',
            labelEn: 'Paid Banknote',
            value: '{billAmount} บาท',
            valueEn: '{billAmount} Baht',
            position: 'bottom'
          }
        }
      ]
    },
    polyaGuidance: {
      understandTh: 'ต้องหารวมค่าใช้จ่ายทั้งหมดก่อน แล้วนำไปหักลบออกจากธนบัตรที่จ่ายเพื่อหาเงินทอน',
      understandEn: 'Calculate total purchases first, then subtract from paid banknote to find change.',
      planTh: 'ขั้น 1: หาค่าของที่ซื้อ (จำนวน × ราคา) -> ขั้น 2: รวมราคาทั้งสองอย่าง -> ขั้น 3: เอาธนบัตรลบค่าใช้จ่ายรวม',
      planEn: 'Step 1: Calculate item costs -> Step 2: Sum total expense -> Step 3: Subtract from paid banknote.',
      solveTh: '{billAmount} - ({cost1} + {cost2}) = {change}',
      solveEn: '{billAmount} - ({cost1} + {cost2}) = {change}',
      checkTh: 'นำค่าใช้จ่ายรวม บวกกับเงินทอน ต้องได้เท่ากับ {billAmount} บาท',
      checkEn: 'Total expenditure plus change received must equal {billAmount} Baht.'
    }
  },

  // Level 2: Decimal Division & Rate (Fuel consumption per km)
  {
    archetypeId: 'wp_dec_fuel_rate_p5',
    moduleId: 'wp_decimals',
    gradeLevel: 5,
    difficultyLevel: 2,
    ipstIndicator: 'ค 1.1 ป.5/8',
    problemCategory: 'rate',
    storyTemplateTh: 'รถยนต์ของ{driver} แล่นได้ระยะทางทั้งหมด {totalKm} กิโลเมตร และใช้น้ำมันเชื้อเพลิงไป {fuelLiters} ลิตร',
    storyTemplateEn: '{driver}\'s car traveled a total distance of {totalKm} kilometers and consumed {fuelLiters} liters of fuel.',
    questionTemplateTh: 'รถยนต์คันนี้แล่นได้ระยะทางเฉลี่ยกี่กิโลเมตรต่อน้ำมัน 1 ลิตร?',
    questionTemplateEn: 'How many kilometers on average did this car travel per 1 liter of fuel?',
    unitTh: 'กิโลเมตรต่อลิตร',
    unitEn: 'km/L',
    numberSentenceTemplateTh: '{totalKm} ÷ {fuelLiters} = {rate}',
    numberSentenceTemplateEn: '{totalKm} ÷ {fuelLiters} = {rate}',
    variables: {
      pairs: [
        { totalKm: 345, fuelLiters: 23, rate: 15 },
        { totalKm: 420, fuelLiters: 28, rate: 15 },
        { totalKm: 270, fuelLiters: 18, rate: 15 },
        { totalKm: 384, fuelLiters: 24, rate: 16 },
        { totalKm: 512, fuelLiters: 32, rate: 16 }
      ]
    },
    entityReplacements: [
      { driver: 'คุณพ่อ', driverEn: 'Father' },
      { driver: 'คุณครูสมเกียรติ', driverEn: 'Mr. Davis' },
      { driver: 'พี่วิเชียร', driverEn: 'Chris' }
    ],
    barModelSpec: {
      modelType: 'equal_units',
      titleTh: 'แบบจำลองอัตราเฉลี่ยต่อหน่วย (Average Rate Model)',
      titleEn: 'Average Unit Rate Bar Model',
      bars: [
        {
          id: 'bar_fuel',
          labelTh: '{fuelLiters} ลิตร',
          labelEn: '{fuelLiters} Liters',
          unitCount: '{fuelLiters}',
          unitLabelTh: '1 ลิตร',
          unitLabelEn: '1 L',
          color: '#0d9488',
          totalBracket: {
            labelTh: 'ระยะทาง {totalKm} กม.',
            labelEn: 'Total Distance {totalKm} km',
            value: '{totalKm} กม.',
            valueEn: '{totalKm} km',
            position: 'top'
          }
        }
      ]
    },
    polyaGuidance: {
      understandTh: 'ระยะทางรวม {totalKm} กม. ใช้น้ำมัน {fuelLiters} ลิตร ต้องการหาระยะทางต่อ 1 ลิตร',
      understandEn: 'Total distance is {totalKm} km using {fuelLiters} L. Find average kilometers per 1 liter.',
      planTh: 'นำระยะทางทั้งหมดตั้ง หารด้วยจำนวนลิตรน้ำมัน',
      planEn: 'Divide total distance by fuel consumed in liters.',
      solveTh: '{totalKm} ÷ {fuelLiters} = {rate}',
      solveEn: '{totalKm} ÷ {fuelLiters} = {rate}',
      checkTh: '{rate} กม./ลิตร × {fuelLiters} ลิตร = {totalKm} กม. ถูกต้อง',
      checkEn: 'Multiply: {rate} km/L × {fuelLiters} L = {totalKm} km.'
    }
  },

  // Level 3: Percentage Discount & Store Sale Price
  {
    archetypeId: 'wp_pct_discount_store_p5',
    moduleId: 'wp_decimals',
    gradeLevel: 5,
    difficultyLevel: 3,
    ipstIndicator: 'ค 1.1 ป.5/9',
    problemCategory: 'percentage',
    storyTemplateTh: 'ร้านค้าติดป้ายราคา{item}ไว้ {originalPrice} บาท ในช่วงเทศกาลลดราคาทางร้านลดราคาให้ {discountPercent}% ของราคาป้าย',
    storyTemplateEn: 'A department store tags {itemEn} with an original price of {originalPrice} Baht. During a festive sale, the store offers a discount of {discountPercent}%.',
    questionTemplateTh: 'ลูกค้าที่ซื้อ{item}นี้จะต้องจ่ายเงินกี่บาท?',
    questionTemplateEn: 'How much money will a customer pay for this {itemEn} after the discount?',
    unitTh: 'บาท',
    unitEn: 'Baht',
    numberSentenceTemplateTh: '{originalPrice} - ({originalPrice} × {discountPercent}/100) = {finalPrice}',
    numberSentenceTemplateEn: '{originalPrice} - ({originalPrice} × {discountPercent}/100) = {finalPrice}',
    variables: {
      scenarios: [
        { item: 'รองเท้ากีฬา', itemEn: 'running shoes', originalPrice: 1200, discountPercent: 20, discountAmt: 240, finalPrice: 960 },
        { item: 'กระเป๋าเป้เดินทาง', itemEn: 'a travel backpack', originalPrice: 1500, discountPercent: 15, discountAmt: 225, finalPrice: 1275 },
        { item: 'เสื้อแจ็กเกตกันหนาว', itemEn: 'a winter jacket', originalPrice: 1800, discountPercent: 25, discountAmt: 450, finalPrice: 1350 },
        { item: 'หูฟังไร้สาย', itemEn: 'wireless earbuds', originalPrice: 2400, discountPercent: 10, discountAmt: 240, finalPrice: 2160 }
      ]
    },
    entityReplacements: [
      { store: 'ห้างสรรพสินค้าแห่งหนึ่ง', storeEn: 'The department store' },
      { store: 'ร้านเครื่องกีฬาโมเดิร์น', storeEn: 'The sports equipment store' }
    ],
    barModelSpec: {
      modelType: 'part_whole',
      titleTh: 'แบบจำลองร้อยละและส่วนลด (Percentage & Discount Bar Model)',
      titleEn: 'Percentage & Discount Bar Model',
      bars: [
        {
          id: 'bar_price',
          labelTh: 'ราคาป้าย 100%',
          labelEn: 'Tagged Price 100%',
          segments: [
            { labelTh: 'ส่วนลด {discountPercent}%', labelEn: 'Discount ({discountPercent}%)', value: '{discountAmt} บ.', valueEn: '{discountAmt} Baht', proportion: 1, color: '#ef4444', striped: true },
            { labelTh: 'ราคาขายจริง', labelEn: 'Sale Price', value: '?', valueEn: '?', proportion: 3, color: '#10b981', isUnknown: true }
          ],
          totalBracket: {
            labelTh: 'ราคาป้ายเต็ม {originalPrice} บาท',
            labelEn: 'Original Price {originalPrice} Baht',
            value: '{originalPrice} บาท',
            valueEn: '{originalPrice} Baht',
            position: 'top'
          }
        }
      ]
    },
    polyaGuidance: {
      understandTh: 'ราคาป้าย {originalPrice} บาท ลด {discountPercent}% ต้องการหาราคาที่ต้องจ่ายจริง',
      understandEn: 'Original price is {originalPrice} Baht with {discountPercent}% discount. Find actual payment amount.',
      planTh: 'ขั้น 1: หาส่วนลด = (ราคาป้าย × เปอร์เซ็นต์ส่วนลด) ÷ 100 -> ขั้น 2: นำราคาป้ายลบด้วยส่วนลด',
      planEn: 'Step 1: Calculate discount = (Original × Discount%) ÷ 100 -> Step 2: Subtract discount from original price.',
      solveTh: '{originalPrice} - ({originalPrice} × {discountPercent}/100) = {finalPrice}',
      solveEn: '{originalPrice} - ({originalPrice} × {discountPercent}/100) = {finalPrice}',
      checkTh: 'ราคาขายจริง {finalPrice} + ส่วนลด {discountAmt} = {originalPrice} บาท ถูกต้อง',
      checkEn: 'Sale price {finalPrice} + discount {discountAmt} = {originalPrice} Baht.'
    }
  },

  // Level 4: Multi-Step Decimals & Utility Budget Remaining
  {
    archetypeId: 'wp_dec_budget_utility_l4',
    moduleId: 'wp_decimals',
    gradeLevel: 6,
    difficultyLevel: 4,
    ipstIndicator: 'ค 1.1 ป.6/10',
    problemCategory: 'part_whole',
    storyTemplateTh: '{person} ใช้น้ำประปาเดือนนี้ {waterUnits} หน่วย หน่วยละ {waterRate} บาท และใช้ไฟฟ้า {elecUnits} หน่วย หน่วยละ {elecRate} บาท ถ้าเตรียมเงินงบประมาณไว้ {budget} บาท',
    storyTemplateEn: '{person} used {waterUnits} units of water this month at {waterRate} Baht per unit, and {elecUnits} units of electricity at {elecRate} Baht per unit. If {pronounSubject} set aside a utility budget of {budget} Baht,',
    questionTemplateTh: '{person} จะเหลืองบประมาณกี่บาท?',
    questionTemplateEn: 'how much budget will {person} have left in total?',
    unitTh: 'บาท',
    unitEn: 'Baht',
    numberSentenceTemplateTh: '{budget} - (({waterUnits} × {waterRate}) + ({elecUnits} × {elecRate})) = {remBudget}',
    numberSentenceTemplateEn: '{budget} - (({waterUnits} × {waterRate}) + ({elecUnits} × {elecRate})) = {remBudget}',
    variables: {
      scenarios: [
        { waterU: 18, waterR: 12.50, elecU: 120, elecR: 4.25, budget: 1000, waterCost: 225, elecCost: 510, totalCost: 735, rem: 265 },
        { waterU: 24, waterR: 13.50, elecU: 150, elecR: 4.50, budget: 1200, waterCost: 324, elecCost: 675, totalCost: 999, rem: 201 },
        { waterU: 20, waterR: 14.25, elecU: 140, elecR: 4.75, budget: 1200, waterCost: 285, elecCost: 665, totalCost: 950, rem: 250 },
        { waterU: 25, waterR: 15.00, elecU: 180, elecR: 4.50, budget: 1500, waterCost: 375, elecCost: 810, totalCost: 1185, rem: 315 }
      ]
    },
    entityReplacements: [
      { person: 'คุณวิชัย', personEn: 'David', pronounSubject: 'he' },
      { person: 'คุณรัตนา', personEn: 'Emma', pronounSubject: 'she' },
      { person: 'คุณมานพ', personEn: 'Alex', pronounSubject: 'he' }
    ],
    barModelSpec: {
      modelType: 'part_whole',
      titleTh: 'แบบจำลองงบประมาณค่าสาธารณูปโภค (Utility Budget Part-Whole Model)',
      titleEn: 'Utility Budget Part-Whole Model',
      bars: [
        {
          id: 'bar_budget',
          labelTh: 'งบประมาณรวม',
          labelEn: 'Total Budget',
          segments: [
            { labelTh: 'ค่าน้ำประปา', labelEn: 'Water Cost', value: '{waterCost} บ.', valueEn: '{waterCost} Baht', proportion: 1, color: '#06b6d4' },
            { labelTh: 'ค่าไฟฟ้า', labelEn: 'Electricity Cost', value: '{elecCost} บ.', valueEn: '{elecCost} Baht', proportion: 2, color: '#eab308' },
            { labelTh: 'งบที่เหลือ', labelEn: 'Remaining Budget', value: '?', valueEn: '?', proportion: 1, color: '#10b981', isUnknown: true }
          ],
          totalBracket: {
            labelTh: 'งบประมาณ {budget} บาท',
            labelEn: 'Budget {budget} Baht',
            value: '{budget} บาท',
            valueEn: '{budget} Baht',
            position: 'bottom'
          }
        }
      ]
    },
    polyaGuidance: {
      understandTh: 'มีงบประมาณ {budget} บาท จ่ายค่าน้ำประปาและค่าไฟฟ้าตามหน่วยที่ใช้ ต้องการหางบประมาณที่เหลือ',
      understandEn: 'Total budget is {budget} Baht. Spent on water and electricity according to rates. Find remaining budget.',
      planTh: 'ขั้น 1: หาค่าน้ำ (หน่วย × อัตรา) -> ขั้น 2: หาค่าไฟ (หน่วย × อัตรา) -> ขั้น 3: รวมค่าใช้จ่ายทั้งหมด -> ขั้น 4: นำงบประมาณลบค่าใช้จ่ายรวม',
      planEn: 'Step 1: Calculate water cost -> Step 2: Calculate electricity cost -> Step 3: Sum costs -> Step 4: Subtract from budget.',
      solveTh: '{budget} - ({waterCost} + {elecCost}) = {remBudget}',
      solveEn: '{budget} - ({waterCost} + {elecCost}) = {remBudget}',
      checkTh: 'ค่าน้ำ {waterCost} + ค่าไฟ {elecCost} + เงินที่เหลือ {remBudget} = {budget} บาท พอดี',
      checkEn: 'Water ({waterCost}) + Electricity ({elecCost}) + Remaining ({remBudget}) = {budget} Baht.'
    }
  }
];
