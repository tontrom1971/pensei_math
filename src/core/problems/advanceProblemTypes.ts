export type ProblemPatternType =
  | 'number_pattern_theory'
  | 'factors_gcd_lcm'
  | 'continued_fraction'
  | 'diophantine_repeating_decimal'
  | 'exponent_scientific'
  | 'custom_operator'
  | 'algebra_linear_nested'
  | 'age_word_problem'
  | 'ratio_rate_work'
  | 'finance_percentage'
  | 'combinatorics_probability'
  | 'logic_statements'
  | 'geometry_2d_angles_area'
  | 'geometry_3d_nets_volume'
  | 'statistics_charts';

export type QuestionFormatType =
  | 'multiple_choice'
  | 'visual_choice'
  | 'numeric_input'
  | 'fraction_input'
  | 'text_input'
  | 'statement_evaluation';

export type IProblemVisualSpec =
  | {
      type: 'continued_fraction_ladder';
      titleTh?: string;
      numerator: number;
      denominator: number;
      latexFormula?: string;
      captionTh?: string;
    }
  | {
      type: 'formula_cards';
      titleTh: string;
      cards: Array<{ label: string; latex: string; note?: string }>;
      summaryTh?: string;
    }
  | {
      type: 'geometry_2d_shape';
      shape: 'kite' | 'rhombus' | 'trapezoid' | 'triangle_composite';
      labels?: Record<string, string>;
      captionTh?: string;
    }
  | {
      type: 'prism_3d_euler';
      baseSidesFormula?: string;
      sampleSides?: number;
    }
  | {
      type: 'annulus_circle';
      outerRadius: number;
      innerRadius: number;
      unitTh: string;
    }
  | {
      type: 'composite_clover_grid';
      smallSquareSide: number;
      unitTh: string;
    }
  | {
      type: 'tank_3d_cutaway';
      outerWidth: number;
      outerLength: number;
      outerHeight: number;
      wallThickness: number;
      hasTopLid: boolean;
      unitTh: string;
    }
  | {
      type: 'custom_svg';
      titleTh?: string;
      svgMarkup: string;
      captionTh?: string;
    }
  | {
      type: 'image_asset';
      titleTh?: string;
      srcUrl: string;
      width?: number;
      height?: number;
      captionTh?: string;
    };

export interface IReservedGeneratorTemplate {
  schemaVersion: number;
  variables: Record<string, { min: number; max: number; step?: number }>;
  constraints: string[];
  answerFormula: string;
}

export interface IExamSetRecord {
  setId: string;
  titleTh: string;
  titleEn?: string;
  sourceInstitution: string;
  curriculumTrack: 'advance_math' | 'olympiad' | 'core_plus';
  sessionType: 'classwork' | 'homework' | 'mock_exam';
  sessionNumber?: number | null;
  targetGrade: string;
  examDate?: string | null;
  recommendedMinutes: number;
  version: number;
  problemCount?: number;
}

export interface IAdvanceChoice {
  key: string;
  labelTh: string;
  visualSpec?: IProblemVisualSpec | null;
  distractorReasonTh?: string;
}

export interface IAdvanceStepAlgorithm {
  stepOrder: number;
  stepType?: string;
  title: string;
  formula?: string;
  detail: string;
  inputConfig?: {
    label: string;
    expectedAnswer: string | number;
    tolerance?: number;
    unit?: string;
    acceptedFormats?: Array<'integer' | 'decimal' | 'fraction' | 'text'>;
    hintOnWrong: string;
  };
}

export interface IAdvanceProblemRecord {
  id: string;
  setId: string;
  orderInSet: number;
  patternId: ProblemPatternType;
  subPattern?: string | null;
  topicTh: string;
  difficulty: 1 | 2 | 3 | 4 | 5;
  questionFormat: QuestionFormatType;
  questionTh: string;
  choices: IAdvanceChoice[];
  correctChoiceIndex: number | null;
  numericExpectedAnswer?: string | number | null;
  variableDefinitions: Array<{ symbol: string; meaning: string }>;
  visualSpec?: IProblemVisualSpec | null;
  spareImageUrl?: string | null;
  stepsAlgorithm: IAdvanceStepAlgorithm[];
  commonTrapTh: string;
  explanationTh: string;
  tags?: string[];
  mirrorProblem?: {
    questionTh: string;
    choices: string[];
    correctChoiceIndex: number;
    explanationTh: string;
  } | null;
  generatorTemplate?: IReservedGeneratorTemplate | null;
  sourcePdfRef?: string | null;
}

export interface IExamPackBundle {
  examSet: IExamSetRecord;
  problems: IAdvanceProblemRecord[];
}
