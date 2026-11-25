import React from 'react';

export type DifficultyLevel = 1 | 2 | 3 | 4;

export interface MathConstraintRule {
  key: string;
  descriptionTh: string;
  descriptionEn: string;
  formula?: string;
  satisfied: boolean;
  actualValues?: string;
}

export interface ProblemProvenance {
  originType: 'archetype' | 'twin_variant'; // โจทย์ต้นแบบ หรือ โจทย์สุ่มฝาแฝด
  archetypeId: string;
  archetypeNameTh: string;
  archetypeNameEn: string;
  ruleId: string;
  ruleNameTh: string;
  ruleNameEn: string;
  constraints: MathConstraintRule[];
  pedagogicalTargetTh: string;
  pedagogicalTargetEn: string;
  generatorAlgorithm: string;
  seed?: number | string;
}

export interface ISingaporeBarSegment {
  id?: string;
  labelTh: string;
  labelEn: string;
  value?: string | number;
  valueEn?: string | number;
  proportion?: number; // Relative width (e.g. 1, 2, 3 or float)
  color?: string;
  isUnknown?: boolean; // Highlighted target '?'
  striped?: boolean;
}

export interface ISingaporeBarBracket {
  labelTh: string;
  labelEn: string;
  value?: string | number;
  valueEn?: string | number;
  isUnknown?: boolean;
  position?: 'top' | 'bottom';
}

export interface ISingaporeBar {
  id: string;
  labelTh: string;
  labelEn: string;
  segments?: ISingaporeBarSegment[];
  unitCount?: number | string; // If set, expands into N identical unit blocks
  unitLabelTh?: string;
  unitLabelEn?: string;
  unitValue?: string | number;
  unitValueEn?: string | number;
  color?: string;
  totalBracket?: ISingaporeBarBracket;
}

export interface ISingaporeBarComparisonDiff {
  shorterBarId: string;
  longerBarId: string;
  labelTh: string;
  labelEn: string;
  value: string | number;
  valueEn?: string | number;
  isUnknown?: boolean;
}

export interface ISingaporeBranchingSpec {
  fromBarId: string;
  fromSegmentIndices: number[]; // e.g. [1, 2, 3, 4] for remainder segments
  toBarId: string;
  labelTh?: string;
  labelEn?: string;
}

export interface ISingaporeBarModelSpec {
  modelType: 'part_whole' | 'comparison' | 'equal_units' | 'fraction_remainder';
  titleTh?: string;
  titleEn?: string;
  bars: ISingaporeBar[];
  comparisonDiff?: ISingaporeBarComparisonDiff;
  branching?: ISingaporeBranchingSpec;
  overallBracket?: {
    labelTh: string;
    labelEn: string;
    value: string | number;
    isUnknown?: boolean;
    barIds: string[];
    position?: 'right' | 'top' | 'bottom';
  };
}

export interface IWordProblemContext {
  storyTh: string;
  storyEn: string;
  questionTh: string;
  questionEn: string;
  unitTh?: string;
  unitEn?: string;
  numberSentenceTh?: string;
  numberSentenceEn?: string;
  visualClueUrl?: string;
  barModelSpec?: ISingaporeBarModelSpec | any;
  polyaGuidance?: {
    understandTh: string;
    understandEn: string;
    planTh: string;
    planEn: string;
    solveTh: string;
    solveEn: string;
    checkTh: string;
    checkEn: string;
  };
}

export interface IWordProblemArchetype {
  archetypeId: string;
  moduleId: string;
  gradeLevel: number; // 1-6
  difficultyLevel: DifficultyLevel; // 1-4
  ipstIndicator: string; // e.g. "ค 1.1 ป.5/4"
  problemCategory: string; // e.g. "fraction_of_remainder", "rate", "comparison"
  storyTemplateTh: string;
  storyTemplateEn: string;
  questionTemplateTh: string;
  questionTemplateEn: string;
  unitTh: string;
  unitEn: string;
  numberSentenceTemplateTh: string;
  numberSentenceTemplateEn: string;
  variables: Record<string, any>;
  entityReplacements: Array<Record<string, string>>;
  barModelSpec?: any;
  polyaGuidance?: {
    understandTh: string;
    understandEn: string;
    planTh: string;
    planEn: string;
    solveTh: string;
    solveEn: string;
    checkTh: string;
    checkEn: string;
  };
}

export interface IMathProblem<TData = any, TStepState = any> {
  id: string;
  moduleId: string;
  level: DifficultyLevel;
  title: string;
  titleTh?: string;
  titleEn?: string;
  instruction: string;
  instructionTh?: string;
  instructionEn?: string;
  wordProblemContext?: IWordProblemContext;
  data: TData;
  initialState: TStepState;
  finalAnswer: string | number;
  provenance?: ProblemProvenance;
  isRemediationSlot?: boolean;
  remediationBugCode?: string;
  remediationLabelTh?: string;
  remediationLabelEn?: string;
}

export interface IValidationResult<TStepState = any> {
  isValid: boolean;
  isComplete: boolean;
  nextState: TStepState;
  feedbackMessage?: string;
  errorMessage?: string;
  autoAdvances?: boolean;
}

export interface IStepHint {
  title: string;
  description: string;
  formula?: string;
  highlightCoordinates?: { row?: number; col?: number; section?: string }[];
}

export interface IMathModule<TData = any, TStepState = any> {
  id: string; // e.g. 'multiplication', 'division'
  name: string; // e.g. 'การคูณแนวตั้ง'
  nameEn?: string; // e.g. 'Vertical Multiplication'
  shortName: string;
  shortNameEn?: string;
  category: 'arithmetic' | 'fractions' | 'decimals' | 'applied';
  icon: string;
  description: string;
  descriptionEn?: string;
  colorScheme: {
    primary: string;
    light: string;
    border: string;
  };
  supportedLevels: {
    level: DifficultyLevel;
    label: string;
    labelEn?: string;
    description: string;
    descriptionEn?: string;
    example: string;
  }[];

  // Generator
  generateProblem(level: DifficultyLevel, customParams?: Partial<TData>): IMathProblem<TData, TStepState>;

  // Step Validator
  validateStep(
    problem: IMathProblem<TData, TStepState>,
    currentState: TStepState,
    input: { key: string; cellId?: string }
  ): IValidationResult<TStepState>;

  // Hint Generator
  getHint(problem: IMathProblem<TData, TStepState>, currentState: TStepState): IStepHint;

  // Board Renderer
  renderBoard(props: {
    problem: IMathProblem<TData, TStepState>;
    currentState: TStepState;
    activeCellId: string | null;
    isShaking: boolean;
    onCellClick: (cellId: string) => void;
  }): React.ReactNode;
}
