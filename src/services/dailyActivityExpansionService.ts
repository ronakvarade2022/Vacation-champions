import type { ClassLevel, EducationBoard, InstructionMedium, SubjectName } from '../types';
import type { ActivityDifficulty, ActivityDomainGroup, DailyActivityItem } from '../types/dailyActivity';
import { auth } from './firebase';
import {
  computeActivitySignatureHash,
  findDuplicateActivity,
  normalizeSignatureText,
  validateActivityItem,
} from '../utils/dailyActivityEngine';

function inferDomainGroup(subject: SubjectName): ActivityDomainGroup {
  if (
    subject === 'Mathematics' ||
    subject === 'Mathematics – Algebra' ||
    subject === 'Mathematics – Geometry'
  ) {
    return 'Mathematics';
  }
  if (
    subject === 'English' ||
    subject === 'Vocabulary and Grammar' ||
    subject === 'Hindi' ||
    subject === 'Marathi' ||
    subject === 'Sanskrit'
  ) {
    return 'Languages';
  }
  if (
    subject === 'Science' ||
    subject === 'Physics' ||
    subject === 'Chemistry' ||
    subject === 'Biology' ||
    subject === 'Environmental Studies' ||
    subject === 'General Science Activities'
  ) {
    return 'Science';
  }
  if (
    subject === 'History' ||
    subject === 'History & Civics' ||
    subject === 'Geography' ||
    subject === 'Political Science' ||
    subject === 'Social Studies' ||
    subject === 'Social Science' ||
    subject === 'Economics'
  ) {
    return 'Social Science';
  }
  if (
    subject === 'Financial Literacy & Digital Citizenship' ||
    subject === 'Life Skills' ||
    subject === 'Environmental Awareness'
  ) {
    return 'Everyday Practical Skills';
  }
  return 'Logical Reasoning';
}

/**
 * Generates deterministic, parameterized, non-duplicate candidate activities
 * when AI server expansion is unavailable or as instant curated template expansion.
 * Every candidate enters strictly as `PENDING` until an Admin reviews & approves it.
 */
function buildDeterministicCandidatePool(params: {
  board: EducationBoard;
  classLevel: ClassLevel;
  medium: InstructionMedium;
  subject: SubjectName;
  difficulty: ActivityDifficulty;
  existingBank: DailyActivityItem[];
  count: number;
}): DailyActivityItem[] {
  const n = parseInt(params.classLevel.replace('Class ', ''), 10) || 1;
  const seed = Date.now() % 100;
  const nowIso = new Date().toISOString();
  const candidates: DailyActivityItem[] = [];
  const domainGroup = inferDomainGroup(params.subject);

  for (let i = 0; i < params.count + 4 && candidates.length < params.count; i++) {
    const idx = seed + i * 7 + n;
    let draft: Omit<DailyActivityItem, 'id' | 'signatureHash' | 'createdAt' | 'updatedAt'>;

    if (domainGroup === 'Mathematics') {
      const a = 12 + ((idx * 3) % (n * 15 + 10));
      const b = 5 + ((idx * 5) % (n * 9 + 6));
      const isMul = n >= 4 && i % 2 === 1;
      const ans = isMul ? a * (2 + (b % 7)) : a + b;
      const factor = 2 + (b % 7);
      draft = {
        board: params.board,
        applicableBoards: [params.board],
        classLevel: params.classLevel,
        medium: params.medium,
        applicableMediums: [params.medium],
        subject: params.subject,
        domainGroup: 'Mathematics',
        chapterOrTopic: isMul ? 'Mental Multiplication Drill' : 'Number Fluency Drill',
        difficulty: params.difficulty,
        activityType: 'math_calc',
        title: isMul ? `Rapid Product Lab #${idx}` : `Rapid Addition Lab #${idx}`,
        prompt: isMul
          ? `Calculate carefully on your keypad: ${a} × ${factor} = ?`
          : `Compute the exact sum: ${a} + ${b} = ?`,
        interactivePayload: {
          kind: 'math_calc',
          expression: isMul ? `${a} × ${factor} = ?` : `${a} + ${b} = ?`,
          numericPlaceholder: 'Enter answer',
        },
        correctAnswer: ans,
        explanation: isMul
          ? `Multiplying ${a} by ${factor} gives ${ans}.`
          : `Adding ${a} and ${b} equals ${ans}.`,
        starsReward: params.difficulty === 'Challenging' ? 15 : params.difficulty === 'Medium' ? 10 : 5,
        verificationStatus: 'PENDING',
        source: 'AI_GENERATED',
        usageCount: 0,
        completionStats: { attempts: 0, correctCount: 0 },
      };
    } else if (domainGroup === 'Logical Reasoning') {
      const step = 3 + (idx % 6);
      const s0 = 4 + (idx % 12);
      const seq = [s0, s0 + step, s0 + step * 2, s0 + step * 3];
      const next = s0 + step * 4;
      draft = {
        board: params.board,
        applicableBoards: [params.board],
        classLevel: params.classLevel,
        medium: params.medium,
        applicableMediums: [params.medium],
        subject: params.subject,
        domainGroup: 'Logical Reasoning',
        chapterOrTopic: 'Arithmetic Number Pattern Series',
        difficulty: params.difficulty,
        activityType: 'pattern_visual',
        title: `Pattern Sequence +${step} Challenge`,
        prompt: `Complete the logical number pattern: ${seq.join(', ')}, [ ? ]`,
        interactivePayload: {
          kind: 'pattern_visual',
          tiles: seq.map(String),
          choices: [
            { id: 'a', label: String(next) },
            { id: 'b', label: String(next + 1) },
            { id: 'c', label: String(next - 2) },
            { id: 'd', label: String(next + step) },
          ],
        },
        correctAnswer: 'a',
        explanation: `Notice each term adds +${step}. Therefore ${seq[3]} + ${step} = ${next}.`,
        starsReward: params.difficulty === 'Challenging' ? 15 : params.difficulty === 'Medium' ? 10 : 5,
        verificationStatus: 'PENDING',
        source: 'AI_GENERATED',
        usageCount: 0,
        completionStats: { attempts: 0, correctCount: 0 },
      };
    } else {
      const a = 10 + (idx % 18);
      const b = 15 + ((idx * 3) % 25);
      const c = 8 + (idx % 9);
      const sorted = [a, b, c].sort((x, y) => x - y).map(String);
      draft = {
        board: params.board,
        applicableBoards: [params.board],
        classLevel: params.classLevel,
        medium: params.medium,
        applicableMediums: [params.medium],
        subject: params.subject,
        domainGroup,
        chapterOrTopic: `${params.subject} Concept Ordering`,
        difficulty: params.difficulty,
        activityType: 'number_sort',
        title: `Quick Numeric Order (${params.subject})`,
        prompt: `Order these measurement values from smallest to largest: ${b}, ${a}, ${c}`,
        interactivePayload: {
          kind: 'number_sort',
          tiles: [String(b), String(a), String(c)],
          sortDirection: 'asc',
        },
        correctAnswer: sorted,
        explanation: `Smallest to largest: ${sorted.join(' < ')}.`,
        starsReward: params.difficulty === 'Challenging' ? 15 : params.difficulty === 'Medium' ? 10 : 5,
        verificationStatus: 'PENDING',
        source: 'CURATED',
        usageCount: 0,
        completionStats: { attempts: 0, correctCount: 0 },
      };
    }

    const fullItem: DailyActivityItem = {
      ...draft,
      id: `daz_exp_${Date.now()}_${i}_${idx}`,
      signatureHash: computeActivitySignatureHash(draft),
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    const validation = validateActivityItem(fullItem);
    const dup = findDuplicateActivity(fullItem, [...params.existingBank, ...candidates]);
    if (validation.valid && !dup) {
      candidates.push(fullItem);
    }
  }

  return candidates;
}

export async function expandMasterActivityBank(params: {
  board: EducationBoard;
  classLevel: ClassLevel;
  medium: InstructionMedium;
  subject: SubjectName;
  difficulty: ActivityDifficulty;
  count: number;
  existingBank: DailyActivityItem[];
}): Promise<{
  candidates: DailyActivityItem[];
  sourceMode: 'ai_server' | 'verified_template_generator';
  message: string;
}> {
  const existingSignatures = params.existingBank.map((i) => normalizeSignatureText(i.prompt));
  const domainGroup = inferDomainGroup(params.subject);

  try {
    const token = auth.currentUser ? await auth.currentUser.getIdToken() : '';
    const res = await fetch('/api/daily-activity/expand', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({
        board: params.board,
        classLevel: params.classLevel,
        medium: params.medium,
        subject: params.subject,
        difficulty: params.difficulty,
        count: params.count,
        existingSignatures,
      }),
    });

    if (res.ok) {
      const data = (await res.json()) as {
        success?: boolean;
        candidates?: Array<Record<string, unknown>>;
      };
      if (data.success && Array.isArray(data.candidates) && data.candidates.length > 0) {
        const nowIso = new Date().toISOString();
        const accepted: DailyActivityItem[] = [];
        for (let i = 0; i < data.candidates.length; i++) {
          const c = data.candidates[i];
          const draft: DailyActivityItem = {
            id: `daz_ai_${Date.now()}_${i}`,
            signatureHash: '',
            board: params.board,
            applicableBoards: [params.board],
            classLevel: params.classLevel,
            medium: params.medium,
            applicableMediums: [params.medium],
            subject: params.subject,
            domainGroup,
            chapterOrTopic: String(c.chapterOrTopic || params.subject),
            difficulty: params.difficulty,
            activityType: c.activityType as DailyActivityItem['activityType'],
            title: String(c.title || 'Interactive Activity'),
            prompt: String(c.prompt || ''),
            interactivePayload: c.interactivePayload as DailyActivityItem['interactivePayload'],
            correctAnswer: c.correctAnswer as DailyActivityItem['correctAnswer'],
            explanation: String(c.explanation || ''),
            starsReward: params.difficulty === 'Challenging' ? 15 : params.difficulty === 'Medium' ? 10 : 5,
            verificationStatus: 'PENDING',
            source: 'AI_GENERATED',
            usageCount: 0,
            completionStats: { attempts: 0, correctCount: 0 },
            createdAt: nowIso,
            updatedAt: nowIso,
          };
          draft.signatureHash = computeActivitySignatureHash(draft);
          const check = validateActivityItem(draft);
          const dup = findDuplicateActivity(draft, [...params.existingBank, ...accepted]);
          if (check.valid && !dup) {
            accepted.push(draft);
          }
        }
        if (accepted.length > 0) {
          return {
            candidates: accepted,
            sourceMode: 'ai_server',
            message: `Generated ${accepted.length} unique PENDING candidate(s) via free-tier Gemini AI for Admin review.`,
          };
        }
      }
    }
  } catch {
    // Fall back safely to deterministic template expansion
  }

  const fallbackCandidates = buildDeterministicCandidatePool(params);
  return {
    candidates: fallbackCandidates,
    sourceMode: 'verified_template_generator',
    message: `Generated ${fallbackCandidates.length} schema-validated, deduplicated PENDING candidate(s) for Admin approval.`,
  };
}
