import type {
  ChapterStudyMaterial,
  ClassLevel,
  ContentVerificationStatus,
  EducationBoard,
  SubjectName,
} from '../../types';
import type { InstructionMedium } from '../../types/lessonPlanner';

export type EffectiveSubjectCategory =
  | 'mathematics'
  | 'science_evs'
  | 'english_lang'
  | 'marathi_lang'
  | 'hindi_lang'
  | 'sanskrit_lang'
  | 'history_civics'
  | 'geography_economics'
  | 'computer_tech'
  | 'general_cocurricular';

export type EvsSubDomain =
  | 'history_part2'
  | 'school_community'
  | 'earth_geography'
  | 'ecology_conservation'
  | 'primary_science_life';

export interface EffectiveDomainClassification {
  category: EffectiveSubjectCategory;
  isEvsPart2History: boolean;
  evsSubDomain?: EvsSubDomain;
  supportsFormulas: boolean;
}

export interface CorrectionHistoryRecord {
  id: string;
  timestamp: string;
  scope: string;
  board: EducationBoard | 'All';
  classLevel: ClassLevel | 'Classes 1–8' | 'All';
  subject: string;
  previousStatus: ContentVerificationStatus | 'COMPLETE (FALSE)';
  newStatus: ContentVerificationStatus;
  rootCause: string;
  actionTaken: string;
}

export const MSZ_CORRECTION_HISTORY_STORAGE_KEY = 'msz_correction_history';

export const BASELINE_CORRECTION_HISTORY: CorrectionHistoryRecord[] = [
  {
    id: 'CORR-2026-001',
    timestamp: '2026-11-29T08:00:00Z',
    scope: 'Maharashtra • Class 4 • English • Environmental Studies • Ch 19 (My Delightful School)',
    board: 'Maharashtra',
    classLevel: 'Class 4',
    subject: 'Environmental Studies',
    previousStatus: 'INCORRECT',
    newStatus: 'NOTES VERIFIED',
    rootCause:
      'Unanchored substring check t.includes("light") matched "My DeLIGHTful School" and routed a Class 4 school-life EVS chapter to Class 9–10 Physics Optics/Lenses with fabricated "Balbharati Textbook Exercises".',
    actionTaken:
      'Replaced substring matching with whole-word boundary matching + domain/grade classification, rebuilt Class 4 Ch 19 school-community EVS notes, removed formulas section, and set Textbook Exercise Solutions to NEEDS SOURCE.',
  },
  {
    id: 'CORR-2026-002',
    timestamp: '2026-11-29T08:05:00Z',
    scope: 'Maharashtra • Class 4 & Class 5 • Environmental Studies Part 2 (Ch 25–42 Shivchatrapati & Ch 26–35 History)',
    board: 'Maharashtra',
    classLevel: 'Class 4',
    subject: 'Environmental Studies',
    previousStatus: 'INCORRECT',
    newStatus: 'NOTES VERIFIED',
    rootCause:
      'EVS Part 2 chapters (Shivchatrapati History, incl. Ch 40 Campaign in the South and Ch 26 Work of the Saints) were unconditionally classified under Science/Biology, emitting Photosynthesis/38 ATP or Newton Gravitation.',
    actionTaken:
      'Added EVS Part 2 History splitter routing Shivchatrapati & What is History? chapters exclusively to History domain with chapter-specific Maratha Swaraj notes, timeline visuals, zero science formulas, and NEEDS SOURCE exercise status.',
  },
  {
    id: 'CORR-2026-003',
    timestamp: '2026-11-29T08:10:00Z',
    scope: 'Maharashtra & CBSE • Classes 1–8 Science, EVS & ICSE Class 9–10 Environmental Education',
    board: 'All',
    classLevel: 'Classes 1–8',
    subject: 'Science / Environmental Studies / Environmental Education',
    previousStatus: 'INCORRECT',
    newStatus: 'NOTES VERIFIED',
    rootCause:
      'Class 1–8 calibrated study material engine was gated strictly to board === "ICSE", and unanchored keywords ("work", "motion", "energy", "light") leaked Class 9–10 Gravitation/Optics/Cellular Respiration into Maharashtra & CBSE Classes 3–6.',
    actionTaken:
      'Enabled age-calibrated Class 1–8 engine for Maharashtra, CBSE, and ICSE; converted keyword matching to whole-word regexes; isolated Environmental Education from Physics mechanics.',
  },
  {
    id: 'CORR-2026-004',
    timestamp: '2026-11-29T08:15:00Z',
    scope: 'All Boards (Maharashtra, CBSE, ICSE) • Classes 1–10 • Synthetic Textbook Exercise Badges',
    board: 'All',
    classLevel: 'All',
    subject: 'All Subjects',
    previousStatus: 'COMPLETE (FALSE)',
    newStatus: 'NEEDS SOURCE',
    rootCause:
      '31,672 procedurally generated questions across 3,299 chapters were stamped "VERIFIED_TEXTBOOK_ALIGNMENT" and "COMPLETE" without verbatim official textbook extraction.',
    actionTaken:
      'Removed false VERIFIED/COMPLETE badges across procedural engines; moved topic drills into Additional Practice / Class Notebook; preserved EXERCISES VERIFIED strictly for verbatim external JSON bundles and marked unextracted exercises NEEDS SOURCE.',
  },
  {
    id: 'CORR-2026-005',
    timestamp: '2026-11-29T08:20:00Z',
    scope: 'Syllabus Verification Gate & Medium Cache Keys',
    board: 'All',
    classLevel: 'All',
    subject: 'Central Syllabus Resolver',
    previousStatus: 'NEEDS VERIFICATION',
    newStatus: 'SYLLABUS VERIFIED',
    rootCause:
      'Boolean(!centralEntry || ...) marked missing central entries as verified, and medium changes in StudyMaterialsView did not clear selection/revealed states cleanly.',
    actionTaken:
      'Enforced Boolean(centralEntry && ...) plus medium-variant verification check, composite chapter key binding (Board-Class-Medium-Subject-Textbook-Chapter), and full state reset on medium switch.',
  },
];

export function hasWholeWord(text: string, regexBody: string): boolean {
  const re = new RegExp(`(?:^|[^a-z0-9\\u0900-\\u097f])(?:${regexBody})(?=$|[^a-z0-9\\u0900-\\u097f])`, 'i');
  return re.test(text);
}

export function buildCompositeChapterKey(params: {
  board: EducationBoard;
  classLevel: ClassLevel;
  medium?: InstructionMedium | string;
  subject: SubjectName;
  textbookId?: string;
  chapterNumber: number;
}): string {
  const slug = (v: string) =>
    String(v || '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  return [
    slug(params.board),
    slug(params.classLevel),
    slug(params.medium || 'english'),
    slug(params.subject),
    slug(params.textbookId || 'default-tb'),
    `ch${params.chapterNumber}`,
  ].join('__');
}

export function classifyEffectiveChapterDomain(
  board: EducationBoard,
  classNum: number,
  subject: SubjectName,
  rawChapterTitle: string
): EffectiveDomainClassification {
  const s = String(subject);
  const t = String(rawChapterTitle || '').toLowerCase();

  if (
    s === 'Mathematics' ||
    s === 'Mathematics – Algebra' ||
    s === 'Mathematics – Geometry'
  ) {
    return {
      category: 'mathematics',
      isEvsPart2History: false,
      supportsFormulas: true,
    };
  }

  if (s === 'English' || s.includes('English') || s === 'Vocabulary and Grammar') {
    return { category: 'english_lang', isEvsPart2History: false, supportsFormulas: false };
  }
  if (s === 'Marathi') {
    return { category: 'marathi_lang', isEvsPart2History: false, supportsFormulas: false };
  }
  if (s === 'Hindi') {
    return { category: 'hindi_lang', isEvsPart2History: false, supportsFormulas: false };
  }
  if (s === 'Sanskrit') {
    return { category: 'sanskrit_lang', isEvsPart2History: false, supportsFormulas: false };
  }

  if (
    s === 'History' ||
    s === 'History & Civics' ||
    s === 'History & Political Science' ||
    s === 'Political Science' ||
    s === 'Civics' ||
    s === 'Social Science' ||
    s === 'Social Studies'
  ) {
    return { category: 'history_civics', isEvsPart2History: false, supportsFormulas: false };
  }

  if (
    s === 'Geography' ||
    s === 'Geography & Economics' ||
    s === 'Economics' ||
    s === 'Commercial Studies'
  ) {
    return {
      category: 'geography_economics',
      isEvsPart2History: false,
      supportsFormulas: s === 'Economics' || s === 'Geography & Economics',
    };
  }

  if (s.includes('Computer') || s === 'Information Technology' || s === 'Artificial Intelligence') {
    return { category: 'computer_tech', isEvsPart2History: false, supportsFormulas: true };
  }

  // Environmental Studies (Classes 1–5) & Environmental Education / Water Security
  if (s.includes('Environmental') || s.includes('Water Security')) {
    const isPart2History =
      t.includes('part 2') ||
      t.includes('shivchatrapati') ||
      t.includes('shivaji') ||
      t.includes('swaraj') ||
      t.includes('shaistakhan') ||
      t.includes('purandar') ||
      t.includes('ghodkhind') ||
      t.includes('panhalgad') ||
      t.includes('torana') ||
      t.includes('jijabai') ||
      t.includes('afzalkhan') ||
      t.includes('pratapgad') ||
      t.includes('what is history') ||
      t.includes('history and the concept') ||
      t.includes('stone age') ||
      t.includes('settled life') ||
      t.includes('evolution of mankind') ||
      t.includes('life on earth') ||
      t.includes('historic period') ||
      hasWholeWord(
        t,
        'baji prabhu|tanaji|campaign in the south|work of the saints|maharashtra before shivaji|maratha sardars|defeat of internal enemies|memorable ceremony|management of forts|shelters to village-settlements|how we came to be'
      );

    if (isPart2History) {
      return {
        category: 'history_civics',
        isEvsPart2History: true,
        evsSubDomain: 'history_part2',
        supportsFormulas: false,
      };
    }

    if (s === 'Environmental Education' || s.includes('Water Security')) {
      return {
        category: 'science_evs',
        isEvsPart2History: false,
        evsSubDomain: 'ecology_conservation',
        supportsFormulas: false,
      };
    }

    if (
      hasWholeWord(
        t,
        'school|delightful|teacher|classroom|friends|family|home|house|neighbourhood|community|public services|festivals|mela|transport|rules|safe|clothes|growing up|emotional|values|who fulfils|hobbies|myself'
      )
    ) {
      return {
        category: 'science_evs',
        isEvsPart2History: false,
        evsSubDomain: 'school_community',
        supportsFormulas: false,
      };
    }

    if (
      hasWholeWord(
        t,
        'direction|directions|map|maps|symbols|district|state|india|maharashtra|land|lands|country|places|earth|river|sky|season|weather|time'
      )
    ) {
      return {
        category: 'science_evs',
        isEvsPart2History: false,
        evsSubDomain: 'earth_geography',
        supportsFormulas: false,
      };
    }

    return {
      category: 'science_evs',
      isEvsPart2History: false,
      evsSubDomain: 'primary_science_life',
      supportsFormulas: false,
    };
  }

  if (s === 'Science' || s === 'Physics' || s === 'Chemistry' || s === 'Biology') {
    return {
      category: 'science_evs',
      isEvsPart2History: false,
      supportsFormulas: classNum >= 6 || s === 'Physics' || s === 'Chemistry',
    };
  }

  // Note: for MH Class 4/5 board specifically keep supportsFormulas false for co-curricular
  void board;
  return {
    category: 'general_cocurricular',
    isEvsPart2History: false,
    supportsFormulas: false,
  };
}

export interface ContaminationCheckResult {
  clean: boolean;
  reasons: string[];
}

export function detectCrossDomainContamination(
  material: Pick<
    ChapterStudyMaterial,
    | 'board'
    | 'classLevel'
    | 'subject'
    | 'chapterNumber'
    | 'chapterTitle'
    | 'overview'
    | 'keyPoints'
    | 'formulasAndRules'
    | 'detailedExplanation'
    | 'keyDefinitions'
    | 'solvedExamples'
  >
): ContaminationCheckResult {
  const cNum = parseInt(String(material.classLevel).replace('Class ', ''), 10) || 1;
  const domain = classifyEffectiveChapterDomain(
    material.board,
    cNum,
    material.subject,
    material.chapterTitle
  );
  const blob = [
    material.overview,
    ...(material.keyPoints || []),
    ...(material.formulasAndRules || []),
    ...(material.detailedExplanation || []),
    ...(material.keyDefinitions || []).map((d) => `${d.term} ${d.meaning}`),
    ...(material.solvedExamples || []).map((e) => `${e.prompt} ${e.solution}`),
  ]
    .join('\n')
    .toLowerCase();

  const reasons: string[] = [];

  const hasSecondaryPhysicsOptics =
    blob.includes('snell') ||
    blob.includes('1/v − 1/u') ||
    blob.includes('1/v - 1/u') ||
    blob.includes('dioptre') ||
    blob.includes('hypermetropia') ||
    blob.includes('g·m₁m₂') ||
    blob.includes('wave propagation');

  const hasSecondaryBiology =
    blob.includes('38 atp') ||
    blob.includes('krebs cycle') ||
    blob.includes('6co₂ + 6h₂o') ||
    blob.includes('mitochondria');

  const isPhysicsDomain =
    domain.category === 'science_evs' &&
    !domain.isEvsPart2History &&
    domain.evsSubDomain !== 'school_community' &&
    domain.evsSubDomain !== 'earth_geography' &&
    domain.evsSubDomain !== 'ecology_conservation' &&
    cNum >= 7;

  const isBiologyDomain =
    domain.category === 'science_evs' &&
    !domain.isEvsPart2History &&
    domain.evsSubDomain !== 'school_community' &&
    domain.evsSubDomain !== 'earth_geography' &&
    cNum >= 6;

  if (hasSecondaryPhysicsOptics && !isPhysicsDomain) {
    reasons.push('Secondary Physics/Optics/Gravitation formulas leaked into non-secondary or non-physics chapter');
  }
  if (hasSecondaryBiology && !isBiologyDomain) {
    reasons.push('Secondary Biology (Photosynthesis/ATP/Krebs) leaked into History, Primary EVS, or Humanities chapter');
  }
  if (domain.isEvsPart2History && (hasSecondaryBiology || hasSecondaryPhysicsOptics)) {
    reasons.push('Science content leaked into EVS Part 2 History chapter');
  }
  if (
    (domain.category === 'english_lang' ||
      domain.category === 'marathi_lang' ||
      domain.category === 'hindi_lang' ||
      domain.category === 'sanskrit_lang' ||
      domain.category === 'history_civics') &&
    (hasSecondaryPhysicsOptics || hasSecondaryBiology)
  ) {
    reasons.push('Science formulas leaked into Language/History chapter');
  }

  return {
    clean: reasons.length === 0,
    reasons,
  };
}

const runtimeCorrectionLog: CorrectionHistoryRecord[] = [...BASELINE_CORRECTION_HISTORY];

export function getCorrectionHistory(): CorrectionHistoryRecord[] {
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      const raw = window.localStorage.getItem(MSZ_CORRECTION_HISTORY_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as CorrectionHistoryRecord[];
        if (Array.isArray(parsed) && parsed.length >= BASELINE_CORRECTION_HISTORY.length) {
          return parsed;
        }
      } else {
        window.localStorage.setItem(
          MSZ_CORRECTION_HISTORY_STORAGE_KEY,
          JSON.stringify(BASELINE_CORRECTION_HISTORY)
        );
      }
    } catch {
      // Fallback to in-memory baseline log
    }
  }
  return [...runtimeCorrectionLog];
}

export function appendCorrectionHistoryRecord(record: CorrectionHistoryRecord): void {
  if (!runtimeCorrectionLog.some((r) => r.id === record.id)) {
    runtimeCorrectionLog.unshift(record);
  }
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      const existing = getCorrectionHistory();
      if (!existing.some((r) => r.id === record.id)) {
        const next = [record, ...existing];
        window.localStorage.setItem(MSZ_CORRECTION_HISTORY_STORAGE_KEY, JSON.stringify(next));
      }
    } catch {
      // Non-fatal in private browsing or quota limits
    }
  }
}
