import type { ScholarshipClass, ScholarshipLanguage, ScholarshipQuestion } from './scholarshipData';
import type {
  MsceMedium,
  MscePaperNumber,
  MsceStdLevel,
  RawGeneratedQuestion,
} from './msceQuestionHelpers';
import type { ComprehensionPassageItem, LangItemTuple } from './msceEnglishBank';

// ============================================================================
// 1. PRACTICE TESTS DYNAMIC REGISTRY (Std 4th Tests 1..10 & Std 7th Tests 1..10)
// ============================================================================

const std4TestCache = new Map<number, ScholarshipQuestion[]>();
const std7TestCache = new Map<number, ScholarshipQuestion[]>();
const practiceInFlight = new Map<string, Promise<ScholarshipQuestion[]>>();

const STD4_TEST_LOADERS: Record<number, () => Promise<{ QUESTIONS: ScholarshipQuestion[] }>> = {
  1: () => import('./scholarship/std4/test1'),
  2: () => import('./scholarship/std4/test2'),
  3: () => import('./scholarship/std4/test3'),
  4: () => import('./scholarship/std4/test4'),
  5: () => import('./scholarship/std4/test5'),
  6: () => import('./scholarship/std4/test6'),
  7: () => import('./scholarship/std4/test7'),
  8: () => import('./scholarship/std4/test8'),
  9: () => import('./scholarship/std4/test9'),
  10: () => import('./scholarship/std4/test10'),
};

const STD7_TEST_LOADERS: Record<number, () => Promise<{ QUESTIONS: ScholarshipQuestion[] }>> = {
  1: () => import('./scholarship/std7/test1'),
  2: () => import('./scholarship/std7/test2'),
  3: () => import('./scholarship/std7/test3'),
  4: () => import('./scholarship/std7/test4'),
  5: () => import('./scholarship/std7/test5'),
  6: () => import('./scholarship/std7/test6'),
  7: () => import('./scholarship/std7/test7'),
  8: () => import('./scholarship/std7/test8'),
  9: () => import('./scholarship/std7/test9'),
  10: () => import('./scholarship/std7/test10'),
};

export function getLoadedScholarshipTestQuestions(
  classLevel: ScholarshipClass,
  testNumber: number
): ScholarshipQuestion[] {
  const safeTest = Math.max(1, Math.min(10, testNumber));
  const cache = classLevel === 'Std 4th (PSE)' ? std4TestCache : std7TestCache;
  return cache.get(safeTest) || [];
}

export function getLoadedScholarshipClassQuestions(
  classLevel: ScholarshipClass
): ScholarshipQuestion[] {
  const cache = classLevel === 'Std 4th (PSE)' ? std4TestCache : std7TestCache;
  const out: ScholarshipQuestion[] = [];
  for (let t = 1; t <= 10; t++) {
    const qs = cache.get(t);
    if (qs) out.push(...qs);
  }
  return out;
}

export async function loadScholarshipTestSet(
  classLevel: ScholarshipClass,
  testNumber: number
): Promise<ScholarshipQuestion[]> {
  const safeTest = Math.max(1, Math.min(10, testNumber));
  const isStd4 = classLevel === 'Std 4th (PSE)';
  const cache = isStd4 ? std4TestCache : std7TestCache;
  const cached = cache.get(safeTest);
  if (cached) return cached;

  const key = `${isStd4 ? 'std4' : 'std7'}_t${safeTest}`;
  const existing = practiceInFlight.get(key);
  if (existing) return existing;

  const loader = isStd4 ? STD4_TEST_LOADERS[safeTest] : STD7_TEST_LOADERS[safeTest];
  const promise = loader()
    .then((mod) => {
      cache.set(safeTest, mod.QUESTIONS);
      practiceInFlight.delete(key);
      return mod.QUESTIONS;
    })
    .catch((err) => {
      practiceInFlight.delete(key);
      throw err;
    });

  practiceInFlight.set(key, promise);
  return promise;
}

export async function loadAllScholarshipClassTests(
  classLevel: ScholarshipClass
): Promise<ScholarshipQuestion[]> {
  await Promise.all(
    Array.from({ length: 10 }, (_, idx) => loadScholarshipTestSet(classLevel, idx + 1))
  );
  return getLoadedScholarshipClassQuestions(classLevel);
}

// ============================================================================
// 2. MSCE FULL MOCK EXAMS DYNAMIC REGISTRY (Class + Paper + Language Medium)
// ============================================================================

export type MsceEnglishBankModule = typeof import('./msceEnglishBank');
export type MsceMarathiStd4Module = typeof import('./msceMarathiBankPart1');
export interface MsceMarathiStd7Bundle {
  MR_SYNONYMS_STD7: LangItemTuple[];
  MR_ANTONYMS_STD7: LangItemTuple[];
  MR_IDIOMS_STD7: LangItemTuple[];
  MR_SPELLING_WORDSUB_STD7: LangItemTuple[];
  MR_GRAMMAR_STD7: LangItemTuple[];
  MR_MORPHOLOGY_STD7: LangItemTuple[];
  MR_PASSAGES_STD7: ComprehensionPassageItem[];
}
export interface MsceHindiBundle {
  SYNONYMS: LangItemTuple[];
  ANTONYMS: LangItemTuple[];
  IDIOMS: LangItemTuple[];
  GRAMMAR: LangItemTuple[];
  VOCAB: LangItemTuple[];
  PASSAGES: ComprehensionPassageItem[];
}

export type MathsBuilderFn = (
  mockTestNumber: number,
  qIdx: number,
  targetCorrectSlot: number
) => RawGeneratedQuestion;

export type IntelligenceBuilderFn = (
  mockTestNumber: number,
  qIdx: number,
  targetCorrectSlot: number
) => RawGeneratedQuestion;

const msceCache: {
  english?: MsceEnglishBankModule;
  marathiStd4?: MsceMarathiStd4Module;
  marathiStd7?: MsceMarathiStd7Bundle;
  hindiStd4?: MsceHindiBundle;
  hindiStd7?: MsceHindiBundle;
  mathsStd4?: MathsBuilderFn;
  mathsStd7?: MathsBuilderFn;
  intelStd4?: IntelligenceBuilderFn;
  intelStd7?: IntelligenceBuilderFn;
} = {};

export function getLoadedMsceEnglishBank(): MsceEnglishBankModule | undefined {
  return msceCache.english;
}
export function getLoadedMsceMarathiStd4Bank(): MsceMarathiStd4Module | undefined {
  return msceCache.marathiStd4;
}
export function getLoadedMsceMarathiStd7Bank(): MsceMarathiStd7Bundle | undefined {
  return msceCache.marathiStd7;
}
export function getLoadedMsceHindiBank(isStd4: boolean): MsceHindiBundle | undefined {
  return isStd4 ? msceCache.hindiStd4 : msceCache.hindiStd7;
}
export function getLoadedMsceMathsBuilder(isStd7: boolean): MathsBuilderFn | undefined {
  return isStd7 ? msceCache.mathsStd7 : msceCache.mathsStd4;
}
export function getLoadedMsceIntelligenceBuilder(
  isStd7: boolean
): IntelligenceBuilderFn | undefined {
  return isStd7 ? msceCache.intelStd7 : msceCache.intelStd4;
}

async function loadMsceLanguageBank(
  isStd4: boolean,
  lang: ScholarshipLanguage
): Promise<void> {
  if (lang === 'English') {
    if (!msceCache.english) {
      msceCache.english = await import('./msceEnglishBank');
    }
    return;
  }
  if (lang === 'Marathi') {
    if (isStd4) {
      if (!msceCache.marathiStd4) {
        msceCache.marathiStd4 = await import('./msceMarathiBankPart1');
      }
    } else if (!msceCache.marathiStd7) {
      const [vocab, grammar] = await Promise.all([
        import('./msceMarathiStd7Vocab'),
        import('./msceMarathiStd7Grammar'),
      ]);
      msceCache.marathiStd7 = {
        MR_SYNONYMS_STD7: vocab.MR_SYNONYMS_STD7,
        MR_ANTONYMS_STD7: vocab.MR_ANTONYMS_STD7,
        MR_IDIOMS_STD7: vocab.MR_IDIOMS_STD7,
        MR_SPELLING_WORDSUB_STD7: vocab.MR_SPELLING_WORDSUB_STD7,
        MR_GRAMMAR_STD7: grammar.MR_GRAMMAR_STD7,
        MR_MORPHOLOGY_STD7: grammar.MR_MORPHOLOGY_STD7,
        MR_PASSAGES_STD7: grammar.MR_PASSAGES_STD7,
      };
    }
    return;
  }
  // Hindi
  if (isStd4) {
    if (!msceCache.hindiStd4) {
      const [vocab, grammar, vocab2, passages] = await Promise.all([
        import('./msceHindiStd4Vocab'),
        import('./msceHindiStd4Grammar'),
        import('./msceHindiStd4Vocab2'),
        import('./msceHindiStd4Passages'),
      ]);
      msceCache.hindiStd4 = {
        SYNONYMS: vocab.HI_SYNONYMS_STD4,
        ANTONYMS: vocab.HI_ANTONYMS_STD4,
        IDIOMS: vocab.HI_IDIOMS_STD4,
        GRAMMAR: grammar.HI_GRAMMAR_STD4,
        VOCAB: vocab2.HI_VOCAB_STD4,
        PASSAGES: passages.HI_PASSAGES_STD4,
      };
    }
  } else if (!msceCache.hindiStd7) {
    const [vocab, grammar, vocab2, passages] = await Promise.all([
      import('./msceHindiStd7Vocab'),
      import('./msceHindiStd7Grammar'),
      import('./msceHindiStd7Vocab2'),
      import('./msceHindiStd7Passages'),
    ]);
    msceCache.hindiStd7 = {
      SYNONYMS: vocab.HI_SYNONYMS_STD7,
      ANTONYMS: vocab.HI_ANTONYMS_STD7,
      IDIOMS: vocab.HI_IDIOMS_STD7,
      GRAMMAR: grammar.HI_GRAMMAR_STD7,
      VOCAB: vocab2.HI_VOCAB_STD7,
      PASSAGES: passages.HI_PASSAGES_STD7,
    };
  }
}

async function loadMsceSection2Builder(
  isStd7: boolean,
  paperNumber: MscePaperNumber
): Promise<void> {
  if (paperNumber === 1) {
    if (isStd7) {
      if (!msceCache.mathsStd7) {
        const mod = await import('./msceMathsStd7');
        msceCache.mathsStd7 = mod.buildStd7MathsQuestion;
      }
    } else if (!msceCache.mathsStd4) {
      const mod = await import('./msceMathsStd4');
      msceCache.mathsStd4 = mod.buildStd4MathsQuestion;
    }
  } else {
    if (isStd7) {
      if (!msceCache.intelStd7) {
        const mod = await import('./msceIntelligenceStd7');
        msceCache.intelStd7 = mod.buildStd7IntelligenceQuestion;
      }
    } else if (!msceCache.intelStd4) {
      const mod = await import('./msceIntelligenceStd4');
      msceCache.intelStd4 = mod.buildStd4IntelligenceQuestion;
    }
  }
}

/**
 * Loads ONLY the language bank + Section 2 bank required for ONE selected
 * MSCE Scholarship Mock Paper (Std 4th OR Std 7th, Paper 1 OR Paper 2, chosen medium).
 */
export async function preloadMsceMockPaperBank(
  stdLevel: MsceStdLevel,
  paperNumber: MscePaperNumber,
  studentMedium: MsceMedium
): Promise<void> {
  const isStd4 = stdLevel === 'Std 4th';
  const isStd7 = !isStd4;
  const languageTarget: ScholarshipLanguage =
    paperNumber === 1
      ? studentMedium
      : studentMedium === 'English'
        ? 'Marathi'
        : 'English';

  await Promise.all([
    loadMsceLanguageBank(isStd4, languageTarget),
    loadMsceSection2Builder(isStd7, paperNumber),
  ]);
}

/**
 * Preloads all banks for ONE standard (Std 4th OR Std 7th) — used when Admin runs
 * a single-standard academic audit.
 */
export async function preloadMsceClassAuditBanks(stdLevel: MsceStdLevel): Promise<void> {
  const isStd4 = stdLevel === 'Std 4th';
  const isStd7 = !isStd4;
  const practiceClass: ScholarshipClass = isStd4 ? 'Std 4th (PSE)' : 'Std 7th (UPS)';
  await Promise.all([
    loadMsceLanguageBank(isStd4, 'English'),
    loadMsceLanguageBank(isStd4, 'Marathi'),
    loadMsceLanguageBank(isStd4, 'Hindi'),
    loadMsceSection2Builder(isStd7, 1),
    loadMsceSection2Builder(isStd7, 2),
    loadAllScholarshipClassTests(practiceClass),
  ]);
}

/**
 * Preloads all banks for both Std 4th and Std 7th — used ONLY when Admin triggers
 * the full cross-standard MSCE audit.
 */
export async function preloadAllMsceBanks(): Promise<void> {
  await Promise.all([
    preloadMsceClassAuditBanks('Std 4th'),
    preloadMsceClassAuditBanks('Std 7th'),
  ]);
}
