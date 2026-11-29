import type { ClassLevel, EducationBoard, InstructionMedium, SubjectName } from '../../types';
import type { DailyActivityItem } from '../../types/dailyActivity';
import { getSubjectsForClass } from '../classCurriculumConfig';
import { buildCuratedMathActivities } from './mathActivities';
import { buildCuratedLanguageActivities } from './languageActivities';
import { buildCuratedScienceEvsActivities } from './scienceEvsActivities';
import { buildCuratedSocialLogicPracticalActivities } from './socialLogicPracticalActivities';

/**
 * Generates deterministic, curated, grade-scaled bonus variety items so every (Board, Class)
 * has >25 distinct, non-duplicate, syllabus-valid verified interactive activities ready for Daily 20 mixing.
 */
function buildAdditionalVariedBank(baseItems: DailyActivityItem[]): DailyActivityItem[] {
  const extra: DailyActivityItem[] = [];
  const allClasses: ClassLevel[] = [
    'Class 1',
    'Class 2',
    'Class 3',
    'Class 4',
    'Class 5',
    'Class 6',
    'Class 7',
    'Class 8',
    'Class 9',
    'Class 10',
  ];

  const makeExtraHash = (parts: string[]) => {
    const raw = parts.join('|').toLowerCase().replace(/[^a-z0-9\u0900-\u097f]+/g, '_');
    let h = 2166136261;
    for (let i = 0; i < raw.length; i++) {
      h ^= raw.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return `hx_${(h >>> 0).toString(36)}_${raw.slice(0, 30)}`;
  };

  for (const cls of allClasses) {
    const n = parseInt(cls.replace('Class ', ''), 10) || 1;
    // Extra Math Measurement Conversion
    const kmVal = n + 2;
    extra.push({
      id: `daz_prac_meas_len_${n}`,
      signatureHash: makeExtraHash([cls, 'measurement', String(kmVal)]),
      board: 'Maharashtra',
      applicableBoards: ['Maharashtra', 'CBSE', 'ICSE'],
      classLevel: cls,
      medium: 'English',
      applicableMediums: ['English', 'Semi-English', 'Marathi', 'Hindi'],
      subject: 'Mathematics',
      domainGroup: 'Everyday Practical Skills',
      chapterOrTopic: n <= 3 ? 'Metres & Centimetres' : 'Metric Unit Conversions',
      difficulty: n <= 3 ? 'Easy' : 'Medium',
      activityType: 'math_calc',
      title: 'Metric Length Conversion',
      prompt:
        n <= 3
          ? `Convert ${kmVal} metres into centimetres (1 m = 100 cm).`
          : `Convert ${kmVal} kilometres into metres (1 km = 1000 m).`,
      interactivePayload: {
        kind: 'math_calc',
        expression: n <= 3 ? `${kmVal} m = [ ? ] cm` : `${kmVal} km = [ ? ] m`,
        unitLabel: n <= 3 ? 'cm' : 'm',
        numericPlaceholder: n <= 3 ? 'cm' : 'metres',
      },
      correctAnswer: n <= 3 ? kmVal * 100 : kmVal * 1000,
      explanation:
        n <= 3
          ? `Since 1 m = 100 cm, ${kmVal} m = ${kmVal} × 100 = ${kmVal * 100} cm.`
          : `Since 1 km = 1000 m, ${kmVal} km = ${kmVal} × 1000 = ${kmVal * 1000} m.`,
      starsReward: n <= 3 ? 5 : 10,
      verificationStatus: 'VERIFIED',
      source: 'CURATED',
      usageCount: 0,
      completionStats: { attempts: 0, correctCount: 0 },
      createdAt: '2026-04-01T00:00:00.000Z',
      updatedAt: '2026-04-01T00:00:00.000Z',
    });

    // Extra Environmental Awareness / Civic Responsibility Classifier
    extra.push({
      id: `daz_env_waste_${n}`,
      signatureHash: makeExtraHash([cls, 'env_waste', String(n)]),
      board: 'CBSE',
      applicableBoards: ['Maharashtra', 'CBSE', 'ICSE'],
      classLevel: cls,
      medium: 'English',
      applicableMediums: ['English', 'Semi-English', 'Marathi', 'Hindi'],
      subject: n <= 2 ? 'Environmental Studies' : 'Environmental Awareness',
      domainGroup: 'Everyday Practical Skills',
      chapterOrTopic: 'Clean India — Wet vs Dry Waste Segregation',
      difficulty: 'Easy',
      activityType: 'classify_buckets',
      title: 'Eco-Bin Waste Sorter',
      prompt: 'Sort each household item into the Green Wet Waste bin or Blue Recyclable Dry Waste bin.',
      interactivePayload: {
        kind: 'classify_buckets',
        buckets: [
          { id: 'wet', label: 'Green Bin (Wet Biodegradable)' },
          { id: 'dry', label: 'Blue Bin (Dry Recyclable)' },
        ],
        bucketItems: [
          { id: 'w1', label: 'Vegetable Peels', correctBucketId: 'wet' },
          { id: 'w2', label: 'Newspaper', correctBucketId: 'dry' },
          { id: 'w3', label: 'Plastic Bottle', correctBucketId: 'dry' },
          { id: 'w4', label: 'Dry Garden Leaves', correctBucketId: 'wet' },
        ],
      },
      correctAnswer: { w1: 'wet', w2: 'dry', w3: 'dry', w4: 'wet' },
      explanation:
        'Food peels and leaves decompose naturally (Wet Green Bin), whereas paper and plastic bottles are recycled (Dry Blue Bin).',
      starsReward: 5,
      verificationStatus: 'VERIFIED',
      source: 'CURATED',
      usageCount: 0,
      completionStats: { attempts: 0, correctCount: 0 },
      createdAt: '2026-04-01T00:00:00.000Z',
      updatedAt: '2026-04-01T00:00:00.000Z',
    });

    // Extra Challenging Multi-step Word Problem
    const cp = 120 + n * 30;
    const profit = 20 + n * 5;
    extra.push({
      id: `daz_math_chal_wp_${n}`,
      signatureHash: makeExtraHash([cls, 'word_problem', String(cp), String(profit)]),
      board: 'ICSE',
      applicableBoards: ['Maharashtra', 'CBSE', 'ICSE'],
      classLevel: cls,
      medium: 'English',
      applicableMediums: ['English', 'Semi-English', 'Marathi', 'Hindi'],
      subject: 'Mathematics',
      domainGroup: 'Mathematics',
      chapterOrTopic: n <= 4 ? 'Two-Step Word Problem' : 'Profit, Loss & Practical Arithmetic',
      difficulty: 'Challenging',
      activityType: 'math_calc',
      title: n <= 4 ? 'Double Step Bakery Problem' : 'Shopkeeper Selling Price Puzzle',
      prompt:
        n <= 4
          ? `A baker bakes ${n * 6} muffins in the morning and ${n * 4} more in the afternoon. If ${n * 2} are sold, how many muffins remain?`
          : `A bookshop buys a science atlas for ₹${cp} and sells it for a profit of ₹${profit}. What is the Selling Price (₹)?`,
      interactivePayload: {
        kind: 'math_calc',
        expression:
          n <= 4
            ? `(${n * 6} + ${n * 4}) - ${n * 2} = ?`
            : `SP = CP (₹${cp}) + Profit (₹${profit}) = ?`,
        unitLabel: n <= 4 ? 'muffins' : '₹',
        numericPlaceholder: n <= 4 ? 'Remaining' : 'Selling Price',
      },
      correctAnswer: n <= 4 ? n * 6 + n * 4 - n * 2 : cp + profit,
      explanation:
        n <= 4
          ? `Total baked = ${n * 6} + ${n * 4} = ${n * 10}. After selling ${n * 2}, remaining = ${n * 10 - n * 2}.`
          : `Selling Price = Cost Price + Profit = ₹${cp} + ₹${profit} = ₹${cp + profit}.`,
      starsReward: 15,
      verificationStatus: 'VERIFIED',
      source: 'CURATED',
      usageCount: 0,
      completionStats: { attempts: 0, correctCount: 0 },
      createdAt: '2026-04-01T00:00:00.000Z',
      updatedAt: '2026-04-01T00:00:00.000Z',
    });

    // Extra Geography / Civics / Economics Practical Scenario
    if (n >= 5) {
      extra.push({
        id: `daz_sst_civics_chal_${n}`,
        signatureHash: makeExtraHash([cls, 'civics_scenario', String(n)]),
        board: 'Maharashtra',
        applicableBoards: ['Maharashtra', 'CBSE', 'ICSE'],
        classLevel: cls,
        medium: 'English',
        applicableMediums: ['English', 'Semi-English', 'Marathi', 'Hindi'],
        subject: n >= 9 ? 'Political Science' : n >= 6 ? 'History' : 'Social Studies',
        domainGroup: 'Social Science',
        chapterOrTopic: 'Indian Constitution & Democratic Values',
        difficulty: 'Challenging',
        activityType: 'grammar_apply',
        title: 'Constitutional Civics Clause',
        prompt:
          'Select the exact constitutional body / concept that completes this civic statement accurately.',
        interactivePayload: {
          kind: 'grammar_apply',
          sentenceTemplate:
            n <= 7
              ? 'Local self-government in rural Indian villages is carried out by the ____.'
              : 'Under the Indian Constitution, every citizen aged ____ years or above has the Fundamental Right to Vote.',
          choices:
            n <= 7
              ? [
                  { id: 'c1', label: 'Gram Panchayat' },
                  { id: 'c2', label: 'Supreme Court' },
                  { id: 'c3', label: 'Reserve Bank' },
                  { id: 'c4', label: 'Election Commission' },
                ]
              : [
                  { id: 'v1', label: '18' },
                  { id: 'v2', label: '21' },
                  { id: 'v3', label: '25' },
                  { id: 'v4', label: '16' },
                ],
        },
        correctAnswer: n <= 7 ? 'Gram Panchayat' : '18',
        explanation:
          n <= 7
            ? 'The Gram Panchayat manages local village civic amenities under Panchayati Raj.'
            : 'Universal Adult Franchise (Article 326, 61st Amendment) grants voting rights at age 18 years.',
        starsReward: 15,
        verificationStatus: 'VERIFIED',
        source: 'CURATED',
        usageCount: 0,
        completionStats: { attempts: 0, correctCount: 0 },
        createdAt: '2026-04-01T00:00:00.000Z',
        updatedAt: '2026-04-01T00:00:00.000Z',
      });
    }
  }

  // Deduplicate by id & signatureHash just in case
  const seenIds = new Set<string>();
  const seenHashes = new Set<string>();
  const combined: DailyActivityItem[] = [];
  for (const item of [...baseItems, ...extra]) {
    if (seenIds.has(item.id) || seenHashes.has(item.signatureHash)) continue;
    seenIds.add(item.id);
    seenHashes.add(item.signatureHash);
    combined.push(item);
  }
  return combined;
}

const RAW_BANK = [
  ...buildCuratedMathActivities(),
  ...buildCuratedLanguageActivities(),
  ...buildCuratedScienceEvsActivities(),
  ...buildCuratedSocialLogicPracticalActivities(),
];

export const CURATED_MASTER_ACTIVITY_BANK: DailyActivityItem[] = buildAdditionalVariedBank(RAW_BANK);

/**
 * Checks if a given Master Activity Bank item is genuinely applicable for (board, classLevel, medium).
 * Ensures strict alignment with MyStudyZone's Board & Class subject mappings.
 */
export function isActivityApplicableForStudent(
  item: DailyActivityItem,
  board: EducationBoard,
  classLevel: ClassLevel,
  medium: InstructionMedium
): boolean {
  if (item.verificationStatus !== 'VERIFIED') return false;
  if (item.classLevel !== classLevel) return false;
  const boards = item.applicableBoards?.length ? item.applicableBoards : [item.board];
  if (!boards.includes(board)) return false;

  const mediums = item.applicableMediums?.length ? item.applicableMediums : [item.medium];
  if (!mediums.includes(medium)) return false;

  // Subject applicability check against active board+class curriculum
  const classSubjects = getSubjectsForClass(classLevel, board);
  if (classSubjects.includes(item.subject)) return true;

  // Cross-mapped subject equivalences where a shared topic aligns cleanly:
  // e.g. 'Computer Studies' (ICSE) <-> 'Computer Knowledge' (MH/CBSE)
  const equivMap: Partial<Record<SubjectName, SubjectName[]>> = {
    'Computer Studies': ['Computer Knowledge', 'Information Technology'],
    'Computer Knowledge': ['Computer Studies', 'Information Technology'],
    'Information Technology': ['Computer Knowledge', 'Computer Studies'],
    'Social Studies': ['Social Science', 'History', 'Geography', 'History & Civics'],
    'Social Science': ['Social Studies', 'History', 'Geography'],
    'History': ['Social Studies', 'Social Science', 'History & Civics'],
    'Geography': ['Social Studies', 'Social Science'],
    'Political Science': ['Social Studies', 'Social Science', 'History & Civics'],
    'Mathematics – Algebra': ['Mathematics'],
    'Mathematics – Geometry': ['Mathematics'],
    Mathematics: ['Mathematics – Algebra', 'Mathematics – Geometry'],
    Physics: ['Science', 'General Science Activities'],
    Chemistry: ['Science', 'General Science Activities'],
    Biology: ['Science', 'General Science Activities'],
    Science: ['Physics', 'Chemistry', 'Biology', 'Environmental Studies'],
    'Environmental Awareness': ['Environmental Studies', 'Environmental Education', 'Science'],
    'Life Skills': ['General Knowledge', 'Moral Education', 'Mathematics', 'Environmental Studies'],
    'Financial Literacy & Digital Citizenship': ['Mathematics', 'General Knowledge'],
    'Logical Reasoning': ['Mathematics', 'General Knowledge'],
    'General Knowledge': ['Environmental Studies', 'Social Studies'],
  };

  const aliases = equivMap[item.subject] || [];
  return aliases.some((alt) => classSubjects.includes(alt));
}
