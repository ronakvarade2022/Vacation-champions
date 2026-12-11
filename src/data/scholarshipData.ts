import {
  getLoadedScholarshipClassQuestions,
  getLoadedScholarshipTestQuestions,
  loadAllScholarshipClassTests,
  loadScholarshipTestSet,
} from './scholarshipDynamicRegistry';

export type ScholarshipClass = 'Std 4th (PSE)' | 'Std 7th (UPS)';

export type ScholarshipLanguage =
  | 'Marathi'
  | 'English'
  | 'Hindi';

export type ScholarshipSection =
  | 'First Language'
  | 'Mathematics'
  | 'Second Language'
  | 'Intelligence Test';

export interface ScholarshipQuestion {
  id: string;
  testNumber: number; // 1 to 10
  section: ScholarshipSection;
  subject: ScholarshipSection; // for backwards compatibility
  questionNumberInSet: number; // 1 to 30
  difficulty: 'easy' | 'moderate' | 'difficult';
  type: string;

  // Multilingual question texts: mapped by language
  questionText: Record<string, string>;
  options: Record<string, [string, string, string, string]>;
  correctIndex: number;
  explanation: Record<string, string>;
  marks: number;
}

// 3 Official MSCE Examination Languages for Maharashtra State
export const MSCE_LANGUAGES: { id: ScholarshipLanguage; label: string; script: string }[] = [
  { id: 'Marathi', label: 'मराठी (Marathi)', script: 'मराठी' },
  { id: 'English', label: 'English', script: 'English' },
  { id: 'Hindi', label: 'हिंदी (Hindi)', script: 'हिंदी' },
];

export const SCHOLARSHIP_SECTION_BREAKDOWN: {
  section: ScholarshipSection;
  count: number;
  startQ: number;
  endQ: number;
  marksPerQuestion: number;
}[] = [
  { section: 'First Language', count: 5, startQ: 1, endQ: 5, marksPerQuestion: 2 },
  { section: 'Mathematics', count: 10, startQ: 6, endQ: 15, marksPerQuestion: 2 },
  { section: 'Second Language', count: 5, startQ: 16, endQ: 20, marksPerQuestion: 2 },
  { section: 'Intelligence Test', count: 10, startQ: 21, endQ: 30, marksPerQuestion: 2 },
];

export const SCHOLARSHIP_CLASS_BANK_COUNTS: Record<ScholarshipClass, number> = {
  'Std 4th (PSE)': 300,
  'Std 7th (UPS)': 300,
};

export { loadScholarshipTestSet, loadAllScholarshipClassTests };

/**
 * Returns static 30 questions for a given class level and set number (1 to 10)
 * from already-loaded dynamic chunks.
 */
export function getScholarshipSetQuestions(
  classLevel: ScholarshipClass,
  setNumber: number
): ScholarshipQuestion[] {
  const direct = getLoadedScholarshipTestQuestions(classLevel, setNumber);
  if (direct.length === 30) {
    return direct;
  }
  const source = getLoadedScholarshipClassQuestions(classLevel);
  const filtered = source.filter((q) => q.testNumber === setNumber);
  if (filtered.length === 30) {
    return filtered;
  }
  return source.slice((setNumber - 1) * 30, setNumber * 30);
}

/**
 * Async loader for a single Scholarship test set (1 to 10) for Std 4th OR Std 7th.
 * Downloads ONLY that single ~65 KB test chunk!
 */
export async function getScholarshipSetQuestionsAsync(
  classLevel: ScholarshipClass,
  setNumber: number
): Promise<ScholarshipQuestion[]> {
  return loadScholarshipTestSet(classLevel, setNumber);
}

/**
 * DYNAMIC ZERO-REPETITION QUESTION SELECTOR (sync version over already-loaded chunks).
 */
export function getDynamicScholarshipQuestions(
  classLevel: ScholarshipClass,
  setNumber: number,
  attemptedQuestionIds: string[] = []
): ScholarshipQuestion[] {
  const directSet = getLoadedScholarshipTestQuestions(classLevel, setNumber);
  const allLoaded = getLoadedScholarshipClassQuestions(classLevel);
  const bank = allLoaded.length > 0 ? allLoaded : directSet;
  const attemptedSet = new Set(attemptedQuestionIds);

  const selectedQuestions: ScholarshipQuestion[] = [];
  const chosenIds = new Set<string>();

  for (const breakdown of SCHOLARSHIP_SECTION_BREAKDOWN) {
    const sec = breakdown.section;
    const requiredCount = breakdown.count;

    const setSecQuestions = (directSet.length > 0 ? directSet : bank).filter(
      (q) => q.testNumber === setNumber && q.section === sec
    );

    const unattemptedInSet = setSecQuestions.filter((q) => !attemptedSet.has(q.id));
    const secSelected: ScholarshipQuestion[] = [...unattemptedInSet];
    unattemptedInSet.forEach((q) => chosenIds.add(q.id));

    if (secSelected.length < requiredCount) {
      const otherUnattemptedInBank = bank.filter(
        (q) => q.section === sec && !attemptedSet.has(q.id) && !chosenIds.has(q.id)
      );

      const shuffled = [...otherUnattemptedInBank].sort(() => Math.random() - 0.5);
      for (const q of shuffled) {
        if (secSelected.length >= requiredCount) break;
        secSelected.push(q);
        chosenIds.add(q.id);
      }
    }

    if (secSelected.length < requiredCount) {
      for (const q of setSecQuestions) {
        if (secSelected.length >= requiredCount) break;
        if (!chosenIds.has(q.id)) {
          secSelected.push(q);
          chosenIds.add(q.id);
        }
      }
    }

    secSelected.forEach((q, idx) => {
      selectedQuestions.push({
        ...q,
        questionNumberInSet: breakdown.startQ + idx,
      });
    });
  }

  return selectedQuestions;
}

/**
 * ASYNC DYNAMIC ZERO-REPETITION QUESTION SELECTOR:
 * 1. Downloads ONLY the selected individual test chunk (~65 KB) for the selected class (Std 4th OR Std 7th).
 * 2. Only if the student has previously attempted questions inside this test set, lazily fetches
 *    additional test sets from the SAME class to maintain zero-repetition diversity.
 */
export async function getDynamicScholarshipQuestionsAsync(
  classLevel: ScholarshipClass,
  setNumber: number,
  attemptedQuestionIds: string[] = []
): Promise<ScholarshipQuestion[]> {
  const safeSet = Math.max(1, Math.min(10, setNumber));
  const primarySet = await loadScholarshipTestSet(classLevel, safeSet);
  const attemptedSet = new Set(attemptedQuestionIds);

  const needsOverflow = primarySet.some((q) => attemptedSet.has(q.id));
  if (needsOverflow) {
    // Load sibling test sets from the SAME class (never the other class) to provide fresh unattempted questions
    for (let offset = 1; offset <= 9; offset++) {
      const candidateSet = ((safeSet - 1 + offset) % 10) + 1;
      await loadScholarshipTestSet(classLevel, candidateSet);
      // Stop as soon as every section has enough unattempted questions
      const loaded = getLoadedScholarshipClassQuestions(classLevel);
      const allSectionsSatisfied = SCHOLARSHIP_SECTION_BREAKDOWN.every((b) => {
        const unattemptedCount = loaded.filter(
          (q) => q.section === b.section && !attemptedSet.has(q.id)
        ).length;
        return unattemptedCount >= b.count;
      });
      if (allSectionsSatisfied) break;
    }
  }

  return getDynamicScholarshipQuestions(classLevel, safeSet, attemptedQuestionIds);
}
