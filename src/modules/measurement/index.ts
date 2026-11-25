import React from 'react';
import { IMathModule, IMathProblem, IValidationResult, IStepHint, DifficultyLevel } from '../../core/contracts/IMathModule';
import { RulerMeasurementBoard } from '../../components/measurement/RulerMeasurementBoard';
import {
  WORKSHEET_3C_1,
  IMeasurementItem
} from '../../data/worksheets/practicalUnitsWorksheets';

export interface MeasurementData {
  item: IMeasurementItem;
}

export interface MeasurementState {
  currentInput: string;
  userValue: number | null;
  isComplete: boolean;
  steps: { expectedValue: string; instructionTh: string }[];
  activeStepIndex: number;
}

export class MeasurementModule implements IMathModule<MeasurementData, MeasurementState> {
  id = 'measurement';
  name = 'การวัดความยาวและหน่วยปฏิบัติการ';
  nameEn = 'Measurement & Practical Units';
  shortName = 'การวัดความยาว';
  shortNameEn = 'Measurement';
  category = 'applied' as const;
  icon = 'Ruler';
  description = 'การวัดความยาวด้วยไม้บรรทัด (ขีดศูนย์และเยื้องศูนย์), การแปลงหน่วย และการหาความยาวรอบรูป';
  descriptionEn = 'Measuring with rulers, zero/non-zero offset marks, unit conversion, and perimeters';
  colorScheme = {
    primary: '#F59E0B',
    light: '#FEF3C7',
    border: '#FCD34D'
  };

  supportedLevels = [
    {
      level: 1 as DifficultyLevel,
      label: 'ระดับ 1: การวัดความยาวจากจุดศูนย์ (Zero-origin)',
      labelEn: 'Level 1: Zero-origin measurement',
      description: 'อ่านค่าความยาวจากขีด 0 ถึงปลายวัตถุ (ซม.)',
      descriptionEn: 'Measure from 0 to end mark (cm)',
      example: 'ดินสอยาว 8 ซม.'
    },
    {
      level: 2 as DifficultyLevel,
      label: 'ระดับ 2: การวัดแบบเยื้องศูนย์ (Non-zero offset)',
      labelEn: 'Level 2: Non-zero offset measurement',
      description: 'คำนวณความยาวเมื่อวัตถุไม่เริ่มที่ 0: ปลาย − ต้น',
      descriptionEn: 'Calculate length when not starting at 0: End - Start',
      example: 'เริ่มที่ 3 ซม. จบที่ 7 ซม. -> ยาว 4 ซม.'
    },
    {
      level: 3 as DifficultyLevel,
      label: 'ระดับ 3: การแปลงหน่วยความยาว',
      labelEn: 'Level 3: Unit conversion',
      description: 'ความสัมพันธ์ มม. <-> ซม. <-> ม. <-> กม.',
      descriptionEn: 'Unit relations mm <-> cm <-> m <-> km',
      example: '50 มม. = 5 ซม., 3 ม. = 300 ซม.'
    },
    {
      level: 4 as DifficultyLevel,
      label: 'ระดับ 4: โจทย์ปัญหาและการหาความยาวรอบรูป',
      labelEn: 'Level 4: Word problems & perimeter',
      description: 'โจทย์ปัญหาในชีวิตประจำวันและความยาวรอบรูปทรงเรขาคณิต',
      descriptionEn: 'Daily life word problems and geometric perimeters',
      example: 'ริบบิ้น 140 ซม. + 85 ซม. = 225 ซม.'
    }
  ];

  generateProblem(level: DifficultyLevel, custom?: Partial<MeasurementData>): IMathProblem<MeasurementData, MeasurementState> {
    let pool = WORKSHEET_3C_1;
    if (level === 1) {
      pool = WORKSHEET_3C_1.filter((i) => i.startCm === 0);
    } else if (level === 2) {
      pool = WORKSHEET_3C_1.filter((i) => i.startCm > 0);
    }

    const item = custom?.item || pool[Math.floor(Math.random() * pool.length)];
    const expectedStr = item.answer.toString();

    return {
      id: `meas_${item.id}_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      moduleId: this.id,
      level,
      title: item.nameTh,
      titleTh: item.nameTh,
      titleEn: item.nameEn,
      instruction: item.questionTh,
      instructionTh: item.questionTh,
      instructionEn: item.questionEn,
      data: { item },
      initialState: {
        currentInput: '',
        userValue: null,
        isComplete: false,
        steps: [
          {
            expectedValue: expectedStr,
            instructionTh: item.questionTh
          }
        ],
        activeStepIndex: 0
      },
      finalAnswer: expectedStr
    };
  }

  validateStep(
    problem: IMathProblem<MeasurementData, MeasurementState>,
    currentState: MeasurementState,
    input: { key: string; cellId?: string }
  ): IValidationResult<MeasurementState> {
    const key = input.key;
    const expectedStr = problem.data.item.answer.toString();
    const cur = currentState.currentInput || '';

    // Handle Backspace
    if (key === 'Backspace') {
      const nextInput = cur.slice(0, -1);
      return {
        isValid: true,
        isComplete: false,
        nextState: {
          ...currentState,
          currentInput: nextInput,
          userValue: nextInput ? parseFloat(nextInput) : null,
          isComplete: false
        }
      };
    }

    // Only allow digits
    if (!/^\d$/.test(key)) {
      return {
        isValid: false,
        isComplete: false,
        nextState: currentState,
        errorMessage: 'กรุณากรอกตัวเลข'
      };
    }

    // Direct match (if student passed full string e.g. from direct evaluator)
    if (key === expectedStr) {
      return {
        isValid: true,
        isComplete: true,
        nextState: {
          ...currentState,
          currentInput: expectedStr,
          userValue: problem.data.item.answer,
          isComplete: true
        },
        feedbackMessage: 'ยอดเยี่ยม! คุณอ่านค่าความยาวได้ถูกต้อง'
      };
    }

    // Single digit accumulated input
    const nextInput = cur + key;

    // Check if intermediate input matches prefix of expected answer
    if (expectedStr.startsWith(nextInput)) {
      const isComplete = nextInput === expectedStr;
      return {
        isValid: true,
        isComplete,
        nextState: {
          ...currentState,
          currentInput: nextInput,
          userValue: parseFloat(nextInput),
          isComplete
        },
        feedbackMessage: isComplete ? 'ยอดเยี่ยม! คุณอ่านค่าความยาวได้ถูกต้อง' : undefined
      };
    }

    // Wrong digit entered
    return {
      isValid: false,
      isComplete: false,
      nextState: currentState,
      errorMessage: problem.data.item.hintTh
    };
  }

  getHint(
    problem: IMathProblem<MeasurementData, MeasurementState>,
    _currentState: MeasurementState
  ): IStepHint {
    return {
      title: 'คำแนะนำการวัดความยาว',
      description: problem.data.item.hintTh,
      formula: problem.data.item.startCm > 0
        ? `ความยาว = ${problem.data.item.endCm} − ${problem.data.item.startCm} = ${problem.data.item.answer} ซม.`
        : `${problem.data.item.endCm} ซม.`
    };
  }

  renderBoard(props: {
    problem: IMathProblem<MeasurementData, MeasurementState>;
    currentState: MeasurementState;
    activeCellId: string | null;
    isShaking: boolean;
    onCellClick: (cellId: string) => void;
    inputValue?: string;
  }): React.ReactNode {
    const displayVal = props.inputValue !== undefined
      ? props.inputValue
      : (props.currentState?.currentInput ?? (props.currentState?.userValue ? props.currentState.userValue.toString() : ''));

    return React.createElement(RulerMeasurementBoard, {
      item: props.problem.data.item,
      userValue: displayVal,
      isShaking: props.isShaking
    });
  }
}
