import { IMathProblem, IWordProblemArchetype, IWordProblemContext, DifficultyLevel } from '../contracts/IMathModule';
import { IPST_WORD_PROBLEM_CATALOG } from './ipstWordProblemCatalog';

export interface GeneratedWordProblemInstance {
  problem: IMathProblem;
  archetype: IWordProblemArchetype;
  resolvedVariables: Record<string, any>;
  finalAnswer: string | number;
  unitTh: string;
  unitEn: string;
}

export class WordProblemEngine {
  private static catalog: IWordProblemArchetype[] = IPST_WORD_PROBLEM_CATALOG;

  /**
   * Get all registered archetypes
   */
  public static getAllArchetypes(): IWordProblemArchetype[] {
    return this.catalog;
  }

  /**
   * Find archetype by ID
   */
  public static getArchetype(archetypeId: string): IWordProblemArchetype | undefined {
    return this.catalog.find((a) => a.archetypeId === archetypeId);
  }

  /**
   * Filter archetypes by module and optionally difficulty level or grade level
   */
  public static getArchetypesByModule(
    moduleId: string,
    levelOrGrade?: number,
    filterBy: 'difficulty' | 'grade' = 'difficulty'
  ): IWordProblemArchetype[] {
    return this.catalog.filter((a) => {
      const matchMod =
        a.moduleId === moduleId ||
        moduleId === 'all' ||
        a.moduleId?.replace('wp_', '') === moduleId ||
        moduleId?.replace('wp_', '') === a.moduleId?.replace('wp_', '');
      if (!levelOrGrade) return matchMod;
      const matchLevel =
        filterBy === 'grade' ? a.gradeLevel === levelOrGrade : a.difficultyLevel === levelOrGrade;
      return matchMod && matchLevel;
    });
  }

  /**
   * Generate problem by module and difficulty level
   */
  public static generateProblemByModule(
    moduleId: string,
    level: DifficultyLevel = 1
  ): IMathProblem {
    let archetypes = this.getArchetypesByModule(moduleId, level);
    if (archetypes.length === 0) {
      archetypes = this.getArchetypesByModule(moduleId);
    }
    if (archetypes.length === 0) {
      archetypes = this.catalog;
    }
    const chosen = archetypes[Math.floor(Math.random() * archetypes.length)];
    return this.generateProblem(chosen);
  }

  /**
   * Generate a randomized twin problem instance from an archetype
   */
  public static generateProblem(
    archetypeOrId: IWordProblemArchetype | string,
    seedOverride?: number
  ): IMathProblem {
    const archetype =
      typeof archetypeOrId === 'string'
        ? this.getArchetype(archetypeOrId)
        : archetypeOrId;

    if (!archetype) {
      throw new Error(`Word problem archetype not found: ${archetypeOrId}`);
    }

    // 1. Pick entity set
    const entities =
      archetype.entityReplacements[
        Math.floor(Math.random() * archetype.entityReplacements.length)
      ] || {};

    // 2. Resolve variables and calculate exact values according to archetype category
    const resolved: Record<string, any> = { ...entities };
    let finalAnswer: string | number = 0;
    let numberSentenceTh = '';
    let numberSentenceEn = '';

    switch (archetype.archetypeId) {
      case 'wp_frac_remainder_p5': {
        const d1 = archetype.variables.den1Options[Math.floor(Math.random() * archetype.variables.den1Options.length)];
        const d2 = archetype.variables.den2Options[Math.floor(Math.random() * archetype.variables.den2Options.length)];
        const multiplier = Math.floor(Math.random() * 5) + 3; // e.g. 3, 4, 5, 6
        const baseLcm = d1 * d2;
        const total = baseLcm * multiplier * 20; // guarantees whole integer results

        const num1 = 1;
        const num2 = 1;
        const spent1 = (total * num1) / d1;
        const rem1 = total - spent1;
        const spent2 = (rem1 * num2) / d2;
        const finalAns = rem1 - spent2;

        resolved.totalMoney = total.toLocaleString();
        resolved.num1 = num1;
        resolved.den1 = d1;
        resolved.num2 = num2;
        resolved.den2 = d2;
        resolved.spent1 = spent1.toLocaleString();
        resolved.rem1 = rem1.toLocaleString();
        resolved.spent2 = spent2.toLocaleString();
        resolved.finalAns = finalAns.toLocaleString();
        resolved.rem1Parts = d1 - num1;
        resolved.rem2Parts = d2 - num2;
        finalAnswer = finalAns;

        numberSentenceTh = `${total} - (${total} × ${num1}/${d1}) - ((${total} - (${total} × ${num1}/${d1})) × ${num2}/${d2}) = ${finalAns}`;
        numberSentenceEn = `${total} - (${total} × ${num1}/${d1}) - ((${total} - (${total} × ${num1}/${d1})) × ${num2}/${d2}) = ${finalAns}`;
        break;
      }

      case 'wp_frac_division_glasses_p5': {
        const pair = archetype.variables.pairs[Math.floor(Math.random() * archetype.variables.pairs.length)];
        resolved.totalLiquidNum = pair.totalNum;
        resolved.totalLiquidDen = pair.totalDen;
        resolved.glassNum = pair.glassNum;
        resolved.glassDen = pair.glassDen;
        finalAnswer = pair.ans;
        numberSentenceTh = `(${pair.totalNum}/${pair.totalDen}) ÷ (${pair.glassNum}/${pair.glassDen}) = ${pair.ans}`;
        numberSentenceEn = `(${pair.totalNum}/${pair.totalDen}) ÷ (${pair.glassNum}/${pair.glassDen}) = ${pair.ans}`;
        break;
      }

      case 'wp_frac_ribbon_diff_p4': {
        const pair = archetype.variables.pairs[Math.floor(Math.random() * archetype.variables.pairs.length)];
        resolved.ribbon1Num = pair.r1Num;
        resolved.ribbon1Den = pair.r1Den;
        resolved.diffNum = pair.dNum;
        resolved.diffDen = pair.dDen;
        finalAnswer = `${pair.sumNum}/${pair.sumDen}`;
        numberSentenceTh = `${pair.r1Num}/${pair.r1Den} + ${pair.dNum}/${pair.dDen} = ${pair.sumNum}/${pair.sumDen}`;
        numberSentenceEn = `${pair.r1Num}/${pair.r1Den} + ${pair.dNum}/${pair.dDen} = ${pair.sumNum}/${pair.sumDen}`;
        break;
      }

      case 'wp_dec_store_change_p4': {
        const sc = archetype.variables.scenarios[Math.floor(Math.random() * archetype.variables.scenarios.length)];
        const cost1 = sc.qty1 * sc.price1;
        const cost2 = sc.qty2 * sc.price2;
        const totalCost = cost1 + cost2;
        const change = sc.bill - totalCost;

        resolved.qty1 = sc.qty1;
        resolved.price1 = sc.price1.toFixed(2);
        resolved.qty2 = sc.qty2;
        resolved.price2 = sc.price2.toFixed(2);
        resolved.billAmount = sc.bill;
        resolved.cost1 = cost1.toFixed(2);
        resolved.cost2 = cost2.toFixed(2);
        resolved.change = change.toFixed(2);
        finalAnswer = change % 1 === 0 ? change.toString() : change.toFixed(2);
        numberSentenceTh = `${sc.bill} - ((${sc.qty1} × ${sc.price1.toFixed(2)}) + (${sc.qty2} × ${sc.price2.toFixed(2)})) = ${finalAnswer}`;
        numberSentenceEn = `${sc.bill} - ((${sc.qty1} × ${sc.price1.toFixed(2)}) + (${sc.qty2} × ${sc.price2.toFixed(2)})) = ${finalAnswer}`;
        break;
      }

      case 'wp_dec_fuel_rate_p5': {
        const p = archetype.variables.pairs[Math.floor(Math.random() * archetype.variables.pairs.length)];
        resolved.totalKm = p.totalKm;
        resolved.fuelLiters = p.fuelLiters;
        finalAnswer = p.rate;
        numberSentenceTh = `${p.totalKm} ÷ ${p.fuelLiters} = ${p.rate}`;
        numberSentenceEn = `${p.totalKm} ÷ ${p.fuelLiters} = ${p.rate}`;
        break;
      }

      case 'wp_div_van_capacity_p3': {
        const p = archetype.variables.pairs[Math.floor(Math.random() * archetype.variables.pairs.length)];
        resolved.peopleCount = p.people;
        resolved.vanCapacity = p.cap;
        resolved.q = p.q;
        resolved.r = p.r;
        resolved.vansNeeded = p.vansNeeded;
        finalAnswer = p.vansNeeded;
        numberSentenceTh = `${p.people} ÷ ${p.cap} = ${p.q} เศษ ${p.r} (ต้องใช้ ${p.vansNeeded} คัน)`;
        numberSentenceEn = `${p.people} ÷ ${p.cap} = ${p.q} R ${p.r} (requires ${p.vansNeeded} vans)`;
        break;
      }

      case 'wp_prop_eggs_unitary_p5': {
        const it = archetype.variables.items[Math.floor(Math.random() * archetype.variables.items.length)];
        resolved.product = it.product;
        resolved.productEn = it.productEn;
        resolved.unitItem = it.unitItem;
        resolved.unitItemEn = it.unitItemEn;
        resolved.qty1 = it.qty1;
        resolved.price1 = it.price1;
        resolved.qty2 = it.qty2;
        finalAnswer = it.ans;
        numberSentenceTh = `(${it.price1} ÷ ${it.qty1}) × ${it.qty2} = ${it.ans}`;
        numberSentenceEn = `(${it.price1} ÷ ${it.qty1}) × ${it.qty2} = ${it.ans}`;
        break;
      }

      case 'wp_pct_discount_store_p5': {
        const sc = archetype.variables.scenarios[Math.floor(Math.random() * archetype.variables.scenarios.length)];
        resolved.item = sc.item;
        resolved.itemEn = sc.itemEn;
        resolved.originalPrice = sc.originalPrice.toLocaleString();
        resolved.discountPercent = sc.discountPercent;
        resolved.discountAmt = sc.discountAmt.toLocaleString();
        resolved.finalPrice = sc.finalPrice.toLocaleString();
        finalAnswer = sc.finalPrice;
        numberSentenceTh = `${sc.originalPrice} - (${sc.originalPrice} × ${sc.discountPercent}/100) = ${sc.finalPrice}`;
        numberSentenceEn = `${sc.originalPrice} - (${sc.originalPrice} × ${sc.discountPercent}/100) = ${sc.finalPrice}`;
        break;
      }

      case 'wp_mix_harvest_packing_p4': {
        const sc = archetype.variables.scenarios[Math.floor(Math.random() * archetype.variables.scenarios.length)];
        resolved.harvestKg = sc.harvest;
        resolved.spoiledKg = sc.spoiled;
        resolved.remaining = sc.remaining;
        resolved.boxKg = sc.box;
        finalAnswer = sc.boxes;
        numberSentenceTh = `(${sc.harvest} - ${sc.spoiled}) ÷ ${sc.box} = ${sc.boxes}`;
        numberSentenceEn = `(${sc.harvest} - ${sc.spoiled}) ÷ ${sc.box} = ${sc.boxes}`;
        break;
      }

      case 'wp_ratio_classroom_p6': {
        const sc = archetype.variables.scenarios[Math.floor(Math.random() * archetype.variables.scenarios.length)];
        resolved.ratioBoy = sc.ratioBoy;
        resolved.ratioGirl = sc.ratioGirl;
        resolved.boyCount = sc.boyCount;
        resolved.girlCount = sc.girlCount;
        resolved.unitVal = sc.multiplier;
        finalAnswer = sc.girlCount;
        numberSentenceTh = `(${sc.boyCount} ÷ ${sc.ratioBoy}) × ${sc.ratioGirl} = ${sc.girlCount}`;
        numberSentenceEn = `(${sc.boyCount} ÷ ${sc.ratioBoy}) × ${sc.ratioGirl} = ${sc.girlCount}`;
        break;
      }

      case 'wp_add_sub_savings_l1': {
        const p = archetype.variables.pairs[Math.floor(Math.random() * archetype.variables.pairs.length)];
        resolved.savedMoney = p.saved;
        resolved.givenMoney = p.given;
        resolved.totalMoney = p.total;
        finalAnswer = p.total;
        numberSentenceTh = `${p.saved} + ${p.given} = ${p.total}`;
        numberSentenceEn = `${p.saved} + ${p.given} = ${p.total}`;
        break;
      }

      case 'wp_add_sub_inventory_l2': {
        const sc = archetype.variables.scenarios[Math.floor(Math.random() * archetype.variables.scenarios.length)];
        resolved.initialQty = sc.init;
        resolved.soldQty = sc.sold;
        resolved.addedQty = sc.added;
        resolved.remAfterSale = sc.init - sc.sold;
        resolved.finalQty = sc.final;
        finalAnswer = sc.final;
        numberSentenceTh = `(${sc.init} - ${sc.sold}) + ${sc.added} = ${sc.final}`;
        numberSentenceEn = `(${sc.init} - ${sc.sold}) + ${sc.added} = ${sc.final}`;
        break;
      }

      case 'wp_add_sub_comparison_l3': {
        const sc = archetype.variables.scenarios[Math.floor(Math.random() * archetype.variables.scenarios.length)];
        resolved.totalMoney = sc.total;
        resolved.diffMoney = sc.diff;
        resolved.ansMoney = sc.p2;
        resolved.p1Money = sc.p1;
        finalAnswer = sc.p2;
        numberSentenceTh = `(${sc.total} - ${sc.diff}) ÷ 2 = ${sc.p2}`;
        numberSentenceEn = `(${sc.total} - ${sc.diff}) ÷ 2 = ${sc.p2}`;
        break;
      }

      case 'wp_add_sub_transfer_l4': {
        const sc = archetype.variables.scenarios[Math.floor(Math.random() * archetype.variables.scenarios.length)];
        resolved.boxA = sc.a;
        resolved.boxB = sc.b;
        resolved.diffQty = sc.diff;
        resolved.transferQty = sc.transfer;
        finalAnswer = sc.transfer;
        numberSentenceTh = `(${sc.a} - ${sc.b}) ÷ 2 = ${sc.transfer}`;
        numberSentenceEn = `(${sc.a} - ${sc.b}) ÷ 2 = ${sc.transfer}`;
        break;
      }

      case 'wp_frac_combined_l4': {
        const sc = archetype.variables.scenarios[Math.floor(Math.random() * archetype.variables.scenarios.length)];
        resolved.totalLand = sc.total;
        resolved.num1 = sc.n1;
        resolved.den1 = sc.d1;
        resolved.num2 = sc.n2;
        resolved.den2 = sc.d2;
        resolved.land1 = sc.land1;
        resolved.rem1 = sc.rem1;
        resolved.land2 = sc.land2;
        resolved.finalLand = sc.final;
        finalAnswer = sc.final;
        numberSentenceTh = `${sc.total} - ${sc.land1} - ${sc.land2} = ${sc.final}`;
        numberSentenceEn = `${sc.total} - ${sc.land1} - ${sc.land2} = ${sc.final}`;
        break;
      }

      case 'wp_dec_budget_utility_l4': {
        const sc = archetype.variables.scenarios[Math.floor(Math.random() * archetype.variables.scenarios.length)];
        resolved.waterUnits = sc.waterU;
        resolved.waterRate = sc.waterR.toFixed(2);
        resolved.elecUnits = sc.elecU;
        resolved.elecRate = sc.elecR.toFixed(2);
        resolved.budget = sc.budget;
        resolved.waterCost = sc.waterCost.toFixed(2);
        resolved.elecCost = sc.elecCost.toFixed(2);
        resolved.totalCost = sc.totalCost.toFixed(2);
        resolved.remBudget = sc.rem.toFixed(2);
        finalAnswer = sc.rem;
        numberSentenceTh = `${sc.budget} - (${sc.waterCost.toFixed(2)} + ${sc.elecCost.toFixed(2)}) = ${sc.rem}`;
        numberSentenceEn = `${sc.budget} - (${sc.waterCost.toFixed(2)} + ${sc.elecCost.toFixed(2)}) = ${sc.rem}`;
        break;
      }

      default:
        finalAnswer = 10;
        break;
    }

    // 3. String Interpolation Helpers (Dual-Language Isolated)
    const translateThaiUnitsToEnglish = (text: string): string => {
      return text
        .replace(/\s*บ\./g, ' Baht')
        .replace(/\s*บาท/g, ' Baht')
        .replace(/\s*ม\./g, ' m')
        .replace(/\s*เมตร/g, ' meters')
        .replace(/\s*กม\./g, ' km')
        .replace(/\s*กิโลเมตร/g, ' km')
        .replace(/\s*ล\./g, ' L')
        .replace(/\s*ลิตร/g, ' liters')
        .replace(/\s*กก\./g, ' kg')
        .replace(/\s*กิโลกรัม/g, ' kg')
        .replace(/\s*คน/g, ' students')
        .replace(/\s*แก้ว/g, ' glasses')
        .replace(/\s*กล่อง/g, ' boxes')
        .replace(/\s*คัน/g, ' vans')
        .replace(/\s*ฟอง/g, ' eggs')
        .replace(/\s*ผล/g, ' limes')
        .replace(/\s*แท่ง/g, ' pencils')
        .replace(/\s*ขวด/g, ' bottles')
        .replace(/\s*ส่วน/g, ' units');
    };

    const interpolateTh = (tpl: string): string => {
      let out = tpl;
      for (const [k, v] of Object.entries(resolved)) {
        if (!k.endsWith('En')) {
          out = out.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v));
        }
      }
      return out;
    };

    const interpolateEn = (tpl: string): string => {
      let out = tpl;
      // 1. Substitute explicit English keys or mapped base keys
      for (const [k, v] of Object.entries(resolved)) {
        if (k.endsWith('En')) {
          const baseKey = k.slice(0, -2);
          out = out.replace(new RegExp(`\\{${baseKey}\\}`, 'g'), String(v));
          out = out.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v));
        }
      }
      // 2. Substitute remaining non-En keys that have no En counterpart
      for (const [k, v] of Object.entries(resolved)) {
        if (!k.endsWith('En') && !resolved[`${k}En`]) {
          out = out.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v));
        }
      }
      return translateThaiUnitsToEnglish(out);
    };

    const storyTh = interpolateTh(archetype.storyTemplateTh);
    const storyEn = interpolateEn(archetype.storyTemplateEn);
    const questionTh = interpolateTh(archetype.questionTemplateTh);
    const questionEn = interpolateEn(archetype.questionTemplateEn);

    // 4. Construct Bar Model Spec with interpolated labels & values
    let barModelSpec: any = undefined;
    if (archetype.barModelSpec) {
      const spec = archetype.barModelSpec;
      const resolveValTh = (val: any): any => {
        if (typeof val === 'string') {
          const interpolated = interpolateTh(val);
          const parsed = Number(interpolated);
          return (!isNaN(parsed) && !interpolated.includes('/') && !interpolated.includes(':') && !interpolated.includes('?')) ? parsed : interpolated;
        }
        return val;
      };

      const resolveValEn = (val: any): any => {
        if (typeof val === 'string') {
          const interpolated = interpolateEn(val);
          const parsed = Number(interpolated);
          return (!isNaN(parsed) && !interpolated.includes('/') && !interpolated.includes(':') && !interpolated.includes('?')) ? parsed : interpolated;
        }
        return val;
      };

      const resolveProp = (prop: any): number => {
        if (typeof prop === 'number') return prop;
        if (typeof prop === 'string') {
          const s = interpolateTh(prop);
          const n = parseFloat(s.replace(/,/g, ''));
          return !isNaN(n) ? n : 1;
        }
        return 1;
      };

      if (spec.modelType || (spec.bars && (spec.bars[0]?.segments || spec.bars[0]?.unitCount))) {
        barModelSpec = {
          modelType: spec.modelType || 'part_whole',
          titleTh: spec.titleTh ? interpolateTh(spec.titleTh) : undefined,
          titleEn: spec.titleEn ? interpolateEn(spec.titleEn) : undefined,
          bars: (spec.bars || []).map((b: any, bIdx: number) => ({
            id: b.id || `bar_${bIdx}`,
            labelTh: b.labelTh ? interpolateTh(b.labelTh) : '',
            labelEn: b.labelEn ? interpolateEn(b.labelEn) : '',
            unitCount: b.unitCount ? interpolateTh(String(b.unitCount)) : undefined,
            unitLabelTh: b.unitLabelTh ? interpolateTh(b.unitLabelTh) : undefined,
            unitLabelEn: b.unitLabelEn ? interpolateEn(b.unitLabelEn) : undefined,
            unitValue: b.unitValue !== undefined ? resolveValTh(b.unitValue) : undefined,
            unitValueEn: b.unitValue !== undefined ? resolveValEn(b.unitValueEn || b.unitValue) : undefined,
            color: b.color,
            segments: (b.segments || []).map((seg: any, sIdx: number) => ({
              id: seg.id || `seg_${sIdx}`,
              labelTh: seg.labelTh ? interpolateTh(seg.labelTh) : '',
              labelEn: seg.labelEn ? interpolateEn(seg.labelEn) : '',
              value: seg.value !== undefined ? resolveValTh(seg.value) : undefined,
              valueEn: seg.value !== undefined ? resolveValEn(seg.valueEn || seg.value) : undefined,
              proportion: resolveProp(seg.proportion),
              color: seg.color,
              isUnknown: !!seg.isUnknown || String(seg.value || '').includes('?'),
              striped: !!seg.striped
            })),
            totalBracket: b.totalBracket ? {
              labelTh: interpolateTh(b.totalBracket.labelTh || ''),
              labelEn: interpolateEn(b.totalBracket.labelEn || ''),
              value: b.totalBracket.value !== undefined ? resolveValTh(b.totalBracket.value) : undefined,
              valueEn: b.totalBracket.value !== undefined ? resolveValEn(b.totalBracket.valueEn || b.totalBracket.value) : undefined,
              isUnknown: !!b.totalBracket.isUnknown || String(b.totalBracket.value || '').includes('?'),
              position: b.totalBracket.position || 'bottom'
            } : undefined
          })),
          comparisonDiff: spec.comparisonDiff ? {
            shorterBarId: spec.comparisonDiff.shorterBarId,
            longerBarId: spec.comparisonDiff.longerBarId,
            labelTh: interpolateTh(spec.comparisonDiff.labelTh || ''),
            labelEn: interpolateEn(spec.comparisonDiff.labelEn || ''),
            value: spec.comparisonDiff.value !== undefined ? resolveValTh(spec.comparisonDiff.value) : undefined,
            valueEn: spec.comparisonDiff.value !== undefined ? resolveValEn(spec.comparisonDiff.valueEn || spec.comparisonDiff.value) : undefined,
            isUnknown: !!spec.comparisonDiff.isUnknown || String(spec.comparisonDiff.value || '').includes('?')
          } : undefined,
          branching: spec.branching ? {
            fromBarId: spec.branching.fromBarId,
            fromSegmentIndices: spec.branching.fromSegmentIndices || [1],
            toBarId: spec.branching.toBarId,
            labelTh: spec.branching.labelTh ? interpolateTh(spec.branching.labelTh) : undefined,
            labelEn: spec.branching.labelEn ? interpolateEn(spec.branching.labelEn) : undefined
          } : undefined,
          overallBracket: spec.overallBracket ? {
            labelTh: interpolateTh(spec.overallBracket.labelTh || ''),
            labelEn: interpolateEn(spec.overallBracket.labelEn || ''),
            value: spec.overallBracket.value !== undefined ? resolveValTh(spec.overallBracket.value) : undefined,
            valueEn: spec.overallBracket.value !== undefined ? resolveValEn(spec.overallBracket.valueEn || spec.overallBracket.value) : undefined,
            isUnknown: !!spec.overallBracket.isUnknown || String(spec.overallBracket.value || '').includes('?'),
            barIds: spec.overallBracket.barIds || [],
            position: spec.overallBracket.position || 'right'
          } : undefined
        };
      } else {
        barModelSpec = {
          type: archetype.barModelSpec.type,
          bars: archetype.barModelSpec.bars.map((b: any) => ({
            labelTh: interpolateTh(b.labelTh),
            labelEn: interpolateEn(b.labelEn),
            value: interpolateTh(String(b.value)),
            valueEn: interpolateEn(String(b.value)),
            color: b.color
          }))
        };
      }
    }

    const polyaGuidance = archetype.polyaGuidance ? {
      understandTh: interpolateTh(archetype.polyaGuidance.understandTh),
      understandEn: interpolateEn(archetype.polyaGuidance.understandEn),
      planTh: interpolateTh(archetype.polyaGuidance.planTh),
      planEn: interpolateEn(archetype.polyaGuidance.planEn),
      solveTh: interpolateTh(archetype.polyaGuidance.solveTh),
      solveEn: interpolateEn(archetype.polyaGuidance.solveEn),
      checkTh: interpolateTh(archetype.polyaGuidance.checkTh),
      checkEn: interpolateEn(archetype.polyaGuidance.checkEn),
    } : undefined;

    const wordProblemContext: IWordProblemContext = {
      storyTh,
      storyEn,
      questionTh,
      questionEn,
      unitTh: archetype.unitTh,
      unitEn: archetype.unitEn,
      numberSentenceTh,
      numberSentenceEn,
      barModelSpec,
      polyaGuidance
    };

    const problemId = `wp_${archetype.archetypeId}_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;

    return {
      id: problemId,
      moduleId: archetype.moduleId,
      level: archetype.difficultyLevel,
      title: `${storyTh} ${questionTh}`,
      titleTh: `${storyTh} ${questionTh}`,
      titleEn: `${storyEn} ${questionEn}`,
      instruction: 'อ่านโจทย์ปัญหาและแสดงวิธีหาคำตอบ:',
      instructionTh: 'อ่านโจทย์ปัญหาและแสดงวิธีหาคำตอบ:',
      instructionEn: 'Read the word problem and solve for the answer:',
      wordProblemContext,
      data: {
        archetypeId: archetype.archetypeId,
        resolvedVariables: resolved,
        unitTh: archetype.unitTh,
        unitEn: archetype.unitEn
      },
      initialState: {},
      finalAnswer,
      provenance: {
        originType: 'twin_variant',
        archetypeId: archetype.archetypeId,
        archetypeNameTh: archetype.ipstIndicator,
        archetypeNameEn: archetype.ipstIndicator,
        ruleId: archetype.problemCategory,
        ruleNameTh: archetype.problemCategory,
        ruleNameEn: archetype.problemCategory,
        constraints: [],
        pedagogicalTargetTh: `โจทย์ปัญหา ${archetype.ipstIndicator}`,
        pedagogicalTargetEn: `Word Problem ${archetype.ipstIndicator}`,
        generatorAlgorithm: 'WordProblemEngine.generateProblem'
      }
    };
  }

  /**
   * Verify student input against the final answer
   * Tolerates stripped commas, spaces, and optional units
   */
  public static checkAnswer(
    problem: IMathProblem,
    studentInput: string,
    lang: 'th' | 'en' = 'th'
  ): { isCorrect: boolean; feedbackTh: string; feedbackEn: string } {
    const rawExpected = problem.finalAnswer?.toString().trim() || '';
    const cleanExpected = rawExpected.replace(/,/g, '').toLowerCase();

    const cleanInput = studentInput
      .replace(/,/g, '')
      .trim()
      .toLowerCase();

    // Strip unit if student typed it (e.g. "24 บาท" -> "24", "24 baht" -> "24")
    const unitTh = (problem.wordProblemContext?.unitTh || '').toLowerCase();
    const unitEn = (problem.wordProblemContext?.unitEn || '').toLowerCase();

    let strippedInput = cleanInput;
    if (unitTh && strippedInput.endsWith(unitTh)) {
      strippedInput = strippedInput.replace(unitTh, '').trim();
    }
    if (unitEn && strippedInput.endsWith(unitEn)) {
      strippedInput = strippedInput.replace(unitEn, '').trim();
    }

    const isDirectMatch = strippedInput.replace(/\s+/g, ' ') === cleanExpected.replace(/\s+/g, ' ');
    const isNumberMatch =
      !isNaN(Number(strippedInput)) &&
      !isNaN(Number(cleanExpected)) &&
      Math.abs(Number(strippedInput) - Number(cleanExpected)) < 0.001;

    // Fraction evaluation support (e.g. 1 1/2 or 3/4)
    const parseFractionOrNumber = (val: string): number | null => {
      const v = val.trim();
      if (!isNaN(Number(v))) return Number(v);
      if (v.includes('/')) {
        if (v.includes(' ')) {
          const [whole, frac] = v.split(/\s+/);
          const [num, den] = (frac || '').split('/');
          const w = Number(whole);
          const n = Number(num);
          const d = Number(den);
          if (!isNaN(w) && !isNaN(n) && !isNaN(d) && d !== 0) {
            return w + (n / d);
          }
        } else {
          const [num, den] = v.split('/');
          const n = Number(num);
          const d = Number(den);
          if (!isNaN(n) && !isNaN(d) && d !== 0) {
            return n / d;
          }
        }
      }
      return null;
    };

    const numInput = parseFractionOrNumber(strippedInput);
    const numExpected = parseFractionOrNumber(cleanExpected);
    const isFractionMatch =
      numInput !== null &&
      numExpected !== null &&
      Math.abs(numInput - numExpected) < 0.0001;

    const isCorrect = isDirectMatch || isNumberMatch || isFractionMatch;

    return {
      isCorrect,
      feedbackTh: isCorrect
        ? `ถูกต้องยอดเยี่ยม! คำตอบคือ ${rawExpected} ${problem.wordProblemContext?.unitTh || ''}`
        : `ยังไม่ถูกต้อง ลองวิเคราะห์โจทย์และประโยคสัญลักษณ์อีกครั้งนะ`,
      feedbackEn: isCorrect
        ? `Brilliant! The answer is ${rawExpected} ${problem.wordProblemContext?.unitEn || ''}`
        : `Not quite right yet. Re-read the problem or check your number sentence.`
    };
  }
}
