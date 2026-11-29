import type { ClassLevel, EducationBoard, InstructionMedium, SubjectName } from './index';

export type ActivityDifficulty = 'Easy' | 'Medium' | 'Challenging';

export type ActivityVerificationStatus = 'VERIFIED' | 'PENDING' | 'REJECTED';

export type ActivitySourceType = 'CURATED' | 'ADMIN' | 'AI_GENERATED';

export type ActivityDomainGroup =
  | 'Mathematics'
  | 'Languages'
  | 'Science'
  | 'Social Science'
  | 'Logical Reasoning'
  | 'Everyday Practical Skills';

export type DailyActivityType =
  | 'math_calc'
  | 'missing_number'
  | 'number_sort'
  | 'tables_sprint'
  | 'fraction_builder'
  | 'geometry_builder'
  | 'word_builder'
  | 'missing_letters'
  | 'jumble_word'
  | 'sentence_arrange'
  | 'grammar_apply'
  | 'synonym_antonym'
  | 'picture_vocab'
  | 'diagram_label'
  | 'classify_buckets'
  | 'science_sim'
  | 'map_identify'
  | 'timeline_order'
  | 'pattern_visual'
  | 'odd_one_out'
  | 'memory_pairs'
  | 'money_shop'
  | 'clock_calendar';

export interface ActivityChoiceItem {
  id: string;
  label: string;
  sublabel?: string;
  svgKey?: string;
}

export interface DiagramHotspot {
  id: string;
  x: number; // 0-300 SVG viewBox coordinate
  y: number; // 0-200 SVG viewBox coordinate
  correctLabel: string;
}

export interface MemoryPairEntry {
  pairId: string;
  left: string;
  right: string;
}

export interface InteractivePayload {
  kind: DailyActivityType;
  /** Live numeric calc / missing-number blank prompt */
  expression?: string;
  unitLabel?: string;
  numericPlaceholder?: string;
  /** Number / sequence / sentence / letter tiles */
  tiles?: string[];
  sortDirection?: 'asc' | 'desc';
  /** Word builder / missing letters */
  maskedWord?: string;
  clue?: string;
  /** Fraction builder */
  totalParts?: number;
  targetParts?: number;
  shapeMode?: 'bar' | 'circle';
  /** Geometry builder */
  geometrySvgKey?:
    | 'acute_angle'
    | 'right_angle'
    | 'obtuse_angle'
    | 'triangle'
    | 'rectangle'
    | 'circle_radius'
    | 'cube_volume'
    | 'parallel_lines';
  /** Grammar / Picture vocab / Pattern / Odd-one-out / Quick options */
  choices?: ActivityChoiceItem[];
  sentenceTemplate?: string;
  pictureSvgKey?: string;
  /** Synonym/Antonym or Tables pair match */
  pairs?: MemoryPairEntry[];
  /** Diagram / Map hotspots */
  svgSceneKey?:
    | 'plant_parts'
    | 'water_cycle'
    | 'digestive_system'
    | 'solar_system'
    | 'electric_circuit'
    | 'human_heart'
    | 'india_map'
    | 'maharashtra_map'
    | 'world_continents';
  hotspots?: DiagramHotspot[];
  labelBank?: string[];
  /** Bucket classification */
  buckets?: { id: string; label: string }[];
  bucketItems?: { id: string; label: string; correctBucketId: string }[];
  /** Science interactive simulation */
  simType?: 'states_of_matter' | 'litmus_ph' | 'circuit_switch' | 'force_friction';
  simConfig?: {
    minVal?: number;
    maxVal?: number;
    step?: number;
    unit?: string;
    initialVal?: number;
    substanceName?: string;
    targetLabel?: string;
    targetMin?: number;
    targetMax?: number;
    options?: string[];
  };
  /** Money & shopping Indian Rupee denominations */
  targetAmount?: number;
  denominations?: number[];
  itemPriceText?: string;
  paidAmount?: number;
  /** Clock & calendar */
  targetHour?: number;
  targetMinute?: number;
  calendarPrompt?: string;
}

/** Strict canonical answer structures stored natively in Firestore Maps/Arrays */
export type ActivityAnswerValue =
  | string
  | number
  | string[]
  | Record<string, string>;

export interface ActivityCompletionStats {
  attempts: number;
  correctCount: number;
}

export interface DailyActivityItem {
  id: string;
  signatureHash: string;
  board: EducationBoard;
  applicableBoards: EducationBoard[];
  classLevel: ClassLevel;
  medium: InstructionMedium;
  applicableMediums: InstructionMedium[];
  subject: SubjectName;
  domainGroup: ActivityDomainGroup;
  chapterOrTopic: string;
  difficulty: ActivityDifficulty;
  activityType: DailyActivityType;
  title: string;
  prompt: string;
  interactivePayload: InteractivePayload;
  correctAnswer: ActivityAnswerValue;
  explanation: string;
  starsReward: number;
  verificationStatus: ActivityVerificationStatus;
  source: ActivitySourceType;
  usageCount: number;
  completionStats: ActivityCompletionStats;
  createdAt: string;
  updatedAt: string;
}

export interface DailyActivityAttemptRecord {
  id: string;
  activityId: string;
  studentId: string;
  dateKey: string;
  subject: SubjectName;
  difficulty: ActivityDifficulty;
  activityType: DailyActivityType;
  isCorrect: boolean;
  starsEarned: number;
  attemptsTaken: number;
  completedAt: string;
}

export interface DailyActivitySetResult {
  activityId: string;
  isCorrect: boolean;
  starsEarned: number;
  completedAt: string;
  userAnswerSummary: string;
}

export interface StudentDailyActivitySet {
  id: string; // `${studentId}__${dateKey}`
  studentId: string;
  dateKey: string; // Local YYYY-MM-DD
  board: EducationBoard;
  classLevel: ClassLevel;
  medium: InstructionMedium;
  activityIds: string[];
  completedIds: string[];
  resultsMap: Record<string, DailyActivitySetResult>;
  totalCount: number;
  starsEarned: number;
  difficultySummary: {
    Easy: number;
    Medium: number;
    Challenging: number;
  };
  createdAt: string;
  updatedAt: string;
}

export interface TeacherDailyActivitySession {
  id: string;
  teacherId: string;
  title: string;
  board: EducationBoard;
  classLevel: ClassLevel;
  medium: InstructionMedium;
  subjectFilter: string;
  activityIds: string[];
  mode: 'demonstration' | 'group_challenge';
  teamAScore: number;
  teamBScore: number;
  createdAt: string;
  updatedAt: string;
}

export interface ActivityEvaluationResult {
  isCorrect: boolean;
  feedback: string;
  earnedStars: number;
  normalizedUserSummary: string;
}
