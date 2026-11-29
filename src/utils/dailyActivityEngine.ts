import type { ClassLevel, EducationBoard, InstructionMedium } from '../types';
import type {
  ActivityDifficulty,
  ActivityEvaluationResult,
  DailyActivityItem,
  StudentDailyActivitySet,
} from '../types/dailyActivity';
import { isActivityApplicableForStudent } from '../data/dailyActivityBank';

export function getLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function normalizeSignatureText(input: string): string {
  return String(input || '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/[^a-z0-9\u0900-\u097f ]+/g, '')
    .trim();
}

export function computeActivitySignatureHash(item: {
  board: EducationBoard;
  classLevel: ClassLevel;
  subject: string;
  activityType: string;
  prompt: string;
}): string {
  const raw = [
    item.board,
    item.classLevel,
    item.subject,
    item.activityType,
    normalizeSignatureText(item.prompt),
  ].join('|');
  let h = 2166136261;
  for (let i = 0; i < raw.length; i++) {
    h ^= raw.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `h_${(h >>> 0).toString(36)}_${normalizeSignatureText(item.prompt).replace(/ /g, '_').slice(0, 32)}`;
}

export interface ActivityValidationResult {
  valid: boolean;
  errors: string[];
}

export function validateActivityItem(item: Partial<DailyActivityItem>): ActivityValidationResult {
  const errors: string[] = [];
  if (!item.title || !item.title.trim()) errors.push('Title is required.');
  if (!item.prompt || !item.prompt.trim()) errors.push('Question / prompt is required.');
  if (!item.explanation || !item.explanation.trim()) errors.push('Explanation / solution is required.');
  if (!item.board) errors.push('Education board is required.');
  if (!item.classLevel) errors.push('Class level is required.');
  if (!item.subject) errors.push('Subject is required.');
  if (!item.activityType) errors.push('Activity type is required.');
  if (!item.difficulty) errors.push('Difficulty is required.');
  if (
    item.correctAnswer === undefined ||
    item.correctAnswer === null ||
    (typeof item.correctAnswer === 'string' && !item.correctAnswer.trim()) ||
    (Array.isArray(item.correctAnswer) && item.correctAnswer.length === 0) ||
    (typeof item.correctAnswer === 'object' &&
      !Array.isArray(item.correctAnswer) &&
      Object.keys(item.correctAnswer).length === 0)
  ) {
    errors.push('Valid correct answer is required.');
  }
  if (!item.interactivePayload || !item.interactivePayload.kind) {
    errors.push('Interactive payload structure is required.');
  }
  return { valid: errors.length === 0, errors };
}

export function findDuplicateActivity(
  candidate: {
    id?: string;
    board: EducationBoard;
    classLevel: ClassLevel;
    subject: string;
    activityType: string;
    prompt: string;
  },
  existingBank: DailyActivityItem[]
): DailyActivityItem | null {
  const sig = computeActivitySignatureHash(candidate);
  const normPrompt = normalizeSignatureText(candidate.prompt);
  for (const existing of existingBank) {
    if (candidate.id && existing.id === candidate.id) continue;
    if (existing.signatureHash === sig) return existing;
    if (
      existing.classLevel === candidate.classLevel &&
      existing.subject === candidate.subject &&
      normalizeSignatureText(existing.prompt) === normPrompt
    ) {
      return existing;
    }
  }
  return null;
}

export function scanBankDuplicates(bank: DailyActivityItem[]): DailyActivityItem[][] {
  const groups = new Map<string, DailyActivityItem[]>();
  for (const item of bank) {
    const key = `${item.classLevel}|${item.subject}|${normalizeSignatureText(item.prompt)}`;
    const list = groups.get(key) || [];
    list.push(item);
    groups.set(key, list);
  }
  return Array.from(groups.values()).filter((g) => g.length > 1);
}

/** Deterministic PRNG (Mulberry32) seeded by string */
function seededRng(seedStr: string): () => number {
  let h = 1779033703;
  for (let i = 0; i < seedStr.length; i++) {
    h = Math.imul(h ^ seedStr.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
}

function deterministicShuffle<T>(arr: T[], rand: () => number): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function getDifficultyTargetForClass(classLevel: ClassLevel): Record<ActivityDifficulty, number> {
  const n = parseInt(classLevel.replace('Class ', ''), 10) || 1;
  if (n <= 3) {
    // Gentler mix for younger Classes 1-3: 10 Easy, 8 Medium, 2 Challenging
    return { Easy: 10, Medium: 8, Challenging: 2 };
  }
  // Standard target: 5 Easy, 10 Medium, 5 Challenging
  return { Easy: 5, Medium: 10, Challenging: 5 };
}

/**
 * Generates a student's 20 mixed interactive activities for today's dateKey (YYYY-MM-DD).
 * - Strictly pulls ONLY `VERIFIED` items applicable to `(board, classLevel, medium)`.
 * - Balances difficulty & spreads across all applicable subjects + interactive formats.
 * - Excludes recently completed activity IDs until exhausted.
 */
export function generateDaily20Set(params: {
  studentId: string;
  dateKey: string;
  board: EducationBoard;
  classLevel: ClassLevel;
  medium: InstructionMedium;
  bank: DailyActivityItem[];
  recentlyCompletedIds?: string[];
  targetCount?: number;
}): StudentDailyActivitySet {
  const targetCount = params.targetCount ?? 20;
  const recentSet = new Set(params.recentlyCompletedIds || []);
  const rand = seededRng(`${params.studentId}__${params.dateKey}__${params.board}__${params.classLevel}`);

  // 1. Strict Verified + Board/Class/Medium Applicability Filter
  const applicable = params.bank.filter((item) =>
    isActivityApplicableForStudent(item, params.board, params.classLevel, params.medium)
  );

  // Separate unattempted vs recently completed so fresh activities are prioritized first
  const freshPool = deterministicShuffle(
    applicable.filter((i) => !recentSet.has(i.id)),
    rand
  );
  const repeatFallbackPool = deterministicShuffle(
    applicable.filter((i) => recentSet.has(i.id)),
    rand
  );
  const orderedPool = [...freshPool, ...repeatFallbackPool];

  const picked: DailyActivityItem[] = [];
  const pickedIds = new Set<string>();
  const subjectCounts = new Map<string, number>();

  const targets = getDifficultyTargetForClass(params.classLevel);

  const pickFromDifficulty = (diff: ActivityDifficulty, quota: number) => {
    const candidates = orderedPool.filter(
      (item) => item.difficulty === diff && !pickedIds.has(item.id)
    );
    // Prefer underrepresented subjects first (round-robin diversity)
    for (let slot = 0; slot < quota; slot++) {
      const remaining = candidates.filter((c) => !pickedIds.has(c.id));
      if (remaining.length === 0) break;
      remaining.sort((a, b) => {
        const ca = subjectCounts.get(a.subject) || 0;
        const cb = subjectCounts.get(b.subject) || 0;
        if (ca !== cb) return ca - cb;
        return 0;
      });
      const chosen = remaining[0];
      picked.push(chosen);
      pickedIds.add(chosen.id);
      subjectCounts.set(chosen.subject, (subjectCounts.get(chosen.subject) || 0) + 1);
    }
  };

  pickFromDifficulty('Easy', targets.Easy);
  pickFromDifficulty('Medium', targets.Medium);
  pickFromDifficulty('Challenging', targets.Challenging);

  // Fill any shortfall up to targetCount (20) while still maintaining subject diversity
  while (picked.length < targetCount) {
    const remaining = orderedPool.filter((c) => !pickedIds.has(c.id));
    if (remaining.length === 0) break;
    remaining.sort((a, b) => {
      const ca = subjectCounts.get(a.subject) || 0;
      const cb = subjectCounts.get(b.subject) || 0;
      return ca - cb;
    });
    const chosen = remaining[0];
    picked.push(chosen);
    pickedIds.add(chosen.id);
    subjectCounts.set(chosen.subject, (subjectCounts.get(chosen.subject) || 0) + 1);
  }

  // Final interleave shuffle so subjects & difficulties feel genuinely mixed across cards 1..20
  const finalOrdered = deterministicShuffle(picked, rand);
  const difficultySummary = {
    Easy: finalOrdered.filter((i) => i.difficulty === 'Easy').length,
    Medium: finalOrdered.filter((i) => i.difficulty === 'Medium').length,
    Challenging: finalOrdered.filter((i) => i.difficulty === 'Challenging').length,
  };

  const nowIso = new Date().toISOString();
  return {
    id: `${params.studentId}__${params.dateKey}`,
    studentId: params.studentId,
    dateKey: params.dateKey,
    board: params.board,
    classLevel: params.classLevel,
    medium: params.medium,
    activityIds: finalOrdered.map((i) => i.id),
    completedIds: [],
    resultsMap: {},
    totalCount: finalOrdered.length,
    starsEarned: 0,
    difficultySummary,
    createdAt: nowIso,
    updatedAt: nowIso,
  };
}

/**
 * Evaluates a student's interactive submission against any activityType cleanly on submit.
 * Correct answers & explanations remain hidden until evaluation completes.
 */
export function evaluateActivityAnswer(
  item: DailyActivityItem,
  userResponse: unknown
): ActivityEvaluationResult {
  const kind = item.activityType;
  const expected = item.correctAnswer;
  let isCorrect = false;
  let summary = '';

  if (
    kind === 'math_calc' ||
    kind === 'missing_number' ||
    kind === 'geometry_builder' ||
    kind === 'money_shop'
  ) {
    const numExpected = Number(expected);
    const numUser = Number(String(userResponse ?? '').trim());
    isCorrect = Number.isFinite(numUser) && Math.abs(numUser - numExpected) < 0.001;
    summary = String(userResponse ?? '');
  } else if (kind === 'fraction_builder') {
    const numExpected = Number(expected);
    const numUser = Number(userResponse);
    isCorrect = numUser === numExpected;
    const total = item.interactivePayload.totalParts || 1;
    summary = `${numUser}/${total}`;
  } else if (kind === 'number_sort' || kind === 'sentence_arrange' || kind === 'timeline_order') {
    const expArr = Array.isArray(expected) ? expected.map((v) => String(v).trim()) : [];
    const usrArr = Array.isArray(userResponse) ? userResponse.map((v) => String(v).trim()) : [];
    isCorrect =
      expArr.length === usrArr.length &&
      expArr.every((val, idx) => val.toLowerCase() === usrArr[idx]?.toLowerCase());
    summary = usrArr.join(' → ');
  } else if (kind === 'word_builder' || kind === 'missing_letters' || kind === 'jumble_word') {
    const expStr = String(expected || '').trim().toUpperCase();
    const usrStr = String(userResponse || '').trim().toUpperCase();
    isCorrect = expStr.length > 0 && expStr === usrStr;
    summary = usrStr;
  } else if (kind === 'grammar_apply' || kind === 'picture_vocab' || kind === 'pattern_visual' || kind === 'odd_one_out') {
    const expStr = String(expected || '').trim().toLowerCase();
    const usrStr = String(userResponse || '').trim().toLowerCase();
    isCorrect = expStr.length > 0 && expStr === usrStr;
    summary = String(userResponse || '');
  } else if (
    kind === 'synonym_antonym' ||
    kind === 'tables_sprint' ||
    kind === 'diagram_label' ||
    kind === 'map_identify' ||
    kind === 'classify_buckets'
  ) {
    const expObj =
      expected && typeof expected === 'object' && !Array.isArray(expected)
        ? (expected as Record<string, string>)
        : {};
    const usrObj =
      userResponse && typeof userResponse === 'object' && !Array.isArray(userResponse)
        ? (userResponse as Record<string, string>)
        : {};
    const keys = Object.keys(expObj);
    isCorrect =
      keys.length > 0 &&
      keys.every(
        (k) => String(usrObj[k] || '').trim().toLowerCase() === String(expObj[k] || '').trim().toLowerCase()
      );
    summary = `${keys.filter((k) => String(usrObj[k] || '').toLowerCase() === String(expObj[k] || '').toLowerCase()).length}/${keys.length} matched`;
  } else if (kind === 'memory_pairs') {
    isCorrect = String(userResponse || '') === 'ALL_MATCHED';
    summary = isCorrect ? 'All pairs matched' : 'Incomplete pairs';
  } else if (kind === 'science_sim') {
    const simType = item.interactivePayload.simType;
    if (simType === 'states_of_matter' || simType === 'litmus_ph') {
      const cfg = item.interactivePayload.simConfig || {};
      const val = Number(userResponse);
      const minT = cfg.targetMin ?? 0;
      const maxT = cfg.targetMax ?? 0;
      isCorrect = Number.isFinite(val) && val >= minT && val <= maxT;
      summary = `${val} ${cfg.unit || ''}`.trim();
    } else {
      isCorrect = String(userResponse || '').trim().toUpperCase() === String(expected || '').trim().toUpperCase();
      summary = String(userResponse || '');
    }
  } else if (kind === 'clock_calendar') {
    const expTime = String(expected || '').trim();
    const usrTime = String(userResponse || '').trim();
    isCorrect = expTime === usrTime;
    summary = usrTime;
  }

  return {
    isCorrect,
    feedback: isCorrect
      ? `Well done! +${item.starsReward} Stars earned.`
      : 'Not quite right — review the step-by-step explanation below.',
    earnedStars: isCorrect ? item.starsReward : 2, // 2 participation stars for effort
    normalizedUserSummary: summary,
  };
}
