import type {
  TetCtetExamType,
  TetCtetLanguage,
  TetCtetPaper2Stream,
  TetCtetPaperNumber,
  TetCtetPoolType,
  TetCtetSubjectId,
} from '../types/tetCtet';
import type { CuratedLangMcqItem, CuratedTrilingualMcq } from './tetCtetAuditBatches/types';
import type { CuratedPaper2Mcq } from './demoPaper2CuratedBanks';

type LangGetter = (testNumber: number, slotIndex: number) => CuratedLangMcqItem | null;
type SubjectGetter = (testNumber: number, slotIndex: number) => CuratedTrilingualMcq | null;

type BatchBucket = 1 | 2 | 3;

interface Paper2CuratedSlice {
  math60: CuratedPaper2Mcq[];
  science60: CuratedPaper2Mcq[];
  sst120: CuratedPaper2Mcq[];
}

const langMarathiGetters: Partial<Record<BatchBucket, LangGetter>> = {};
const langEnglishGetters: Partial<Record<BatchBucket, LangGetter>> = {};
const cdpGetters: Partial<Record<BatchBucket, SubjectGetter>> = {};
const mathP1Getters: Partial<Record<BatchBucket, SubjectGetter>> = {};
const evsP1Getters: Partial<Record<BatchBucket, SubjectGetter>> = {};
let paper2CuratedSlice: Paper2CuratedSlice | null = null;

function toBucket(effectiveTestNum: number): BatchBucket {
  if (effectiveTestNum <= 10) return 1;
  if (effectiveTestNum <= 20) return 2;
  return 3;
}

export function getLoadedMarathiL1Getter(bucket: BatchBucket): LangGetter | undefined {
  return langMarathiGetters[bucket];
}

export function getLoadedEnglishL2Getter(bucket: BatchBucket): LangGetter | undefined {
  return langEnglishGetters[bucket];
}

export function getLoadedCdpGetter(bucket: BatchBucket): SubjectGetter | undefined {
  return cdpGetters[bucket];
}

export function getLoadedMathP1Getter(bucket: BatchBucket): SubjectGetter | undefined {
  return mathP1Getters[bucket];
}

export function getLoadedEvsP1Getter(bucket: BatchBucket): SubjectGetter | undefined {
  return evsP1Getters[bucket];
}

export function getLoadedPaper2CuratedSlice(): Paper2CuratedSlice | null {
  return paper2CuratedSlice;
}

async function loadMarathiBucket(bucket: BatchBucket): Promise<void> {
  if (langMarathiGetters[bucket]) return;
  if (bucket === 1) {
    const m = await import('./tetCtetAuditBatches/mahaTetP1B1MrAll');
    langMarathiGetters[1] = m.getMahaTetP1B1MarathiL1Question;
  } else if (bucket === 2) {
    const m = await import('./tetCtetAuditBatches/mahaTetP1B2MrAll');
    langMarathiGetters[2] = m.getMahaTetP1B2MarathiL1Question;
  } else {
    const m = await import('./tetCtetAuditBatches/mahaTetP1B3MrAll');
    langMarathiGetters[3] = m.getMahaTetP1B3MarathiL1Question;
  }
}

async function loadEnglishBucket(bucket: BatchBucket): Promise<void> {
  if (langEnglishGetters[bucket]) return;
  if (bucket === 1) {
    const m = await import('./tetCtetAuditBatches/mahaTetP1B1EnAll');
    langEnglishGetters[1] = m.getMahaTetP1B1EnglishL2Question;
  } else if (bucket === 2) {
    const m = await import('./tetCtetAuditBatches/mahaTetP1B2EnAll');
    langEnglishGetters[2] = m.getMahaTetP1B2EnglishL2Question;
  } else {
    const m = await import('./tetCtetAuditBatches/mahaTetP1B3EnAll');
    langEnglishGetters[3] = m.getMahaTetP1B3EnglishL2Question;
  }
}

async function loadCdpBucket(bucket: BatchBucket): Promise<void> {
  if (cdpGetters[bucket]) return;
  if (bucket === 1) {
    const m = await import('./tetCtetAuditBatches/mahaTetP1B1CdpAll');
    cdpGetters[1] = m.getMahaTetP1B1CdpQuestion;
  } else if (bucket === 2) {
    const m = await import('./tetCtetAuditBatches/mahaTetP1B2CdpAll');
    cdpGetters[2] = m.getMahaTetP1B2CdpQuestion;
  } else {
    const m = await import('./tetCtetAuditBatches/mahaTetP1B3CdpAll');
    cdpGetters[3] = m.getMahaTetP1B3CdpQuestion;
  }
}

async function loadMathP1Bucket(bucket: BatchBucket): Promise<void> {
  if (mathP1Getters[bucket]) return;
  if (bucket === 1) {
    const m = await import('./tetCtetAuditBatches/mahaTetP1B1MathAll');
    mathP1Getters[1] = m.getMahaTetP1B1MathQuestion;
  } else if (bucket === 2) {
    const m = await import('./tetCtetAuditBatches/mahaTetP1B2MathAll');
    mathP1Getters[2] = m.getMahaTetP1B2MathQuestion;
  } else {
    const m = await import('./tetCtetAuditBatches/mahaTetP1B3MathAll');
    mathP1Getters[3] = m.getMahaTetP1B3MathQuestion;
  }
}

async function loadEvsP1Bucket(bucket: BatchBucket): Promise<void> {
  if (evsP1Getters[bucket]) return;
  if (bucket === 1) {
    const m = await import('./tetCtetAuditBatches/mahaTetP1B1EvsAll');
    evsP1Getters[1] = m.getMahaTetP1B1EvsQuestion;
  } else if (bucket === 2) {
    const m = await import('./tetCtetAuditBatches/mahaTetP1B2EvsAll');
    evsP1Getters[2] = m.getMahaTetP1B2EvsQuestion;
  } else {
    const m = await import('./tetCtetAuditBatches/mahaTetP1B3EvsAll');
    evsP1Getters[3] = m.getMahaTetP1B3EvsQuestion;
  }
}

async function loadPaper2CuratedBanks(): Promise<void> {
  if (paper2CuratedSlice) return;
  const m = await import('./demoPaper2CuratedBanks');
  paper2CuratedSlice = {
    math60: m.PAPER2_CURATED_MATH_60,
    science60: m.PAPER2_CURATED_SCIENCE_60,
    sst120: m.ALL_PAPER2_CURATED_SST_120,
  };
}

/**
 * Dynamically loads ONLY the specific Paper 1 / Paper 2 & subject batch chunks
 * required for the selected test or practice session.
 * Never downloads unrelated papers, batches, or subjects.
 */
export async function preloadTetCtetBankSlice(params: {
  exam: TetCtetExamType;
  paper: TetCtetPaperNumber;
  poolType?: TetCtetPoolType;
  testNumber?: number;
  subjectId?: TetCtetSubjectId;
  language1?: TetCtetLanguage;
  language2?: TetCtetLanguage;
  stream?: TetCtetPaper2Stream;
}): Promise<void> {
  const {
    exam,
    paper,
    poolType = 'MOCK',
    testNumber = 1,
    subjectId,
    language1,
    language2,
  } = params;

  const tasks: Promise<void>[] = [];

  if (paper === 2) {
    // Paper 2 curated Math / Science / Social Studies bank (only loaded for Paper 2)
    if (
      !subjectId ||
      subjectId === 'MATHEMATICS' ||
      subjectId === 'SCIENCE' ||
      subjectId === 'SOCIAL_STUDIES'
    ) {
      tasks.push(loadPaper2CuratedBanks());
    }
  }

  // Curated audit batches are used for MOCK tests 1..30 (exact offset math matches language & subject banks)
  if (poolType === 'MOCK' && testNumber >= 1 && testNumber <= 30) {
    // 1. Language I & Language II
    const queueLang = (lang: TetCtetLanguage | undefined, isL1: boolean) => {
      if (!lang) return;
      const offset = (exam === 'CTET' ? 8 : 0) + (paper === 2 ? 16 : 0) + (isL1 ? 0 : 4);
      const eff = ((testNumber - 1 + offset) % 30) + 1;
      const bucket = toBucket(eff);
      if (lang === 'Marathi') tasks.push(loadMarathiBucket(bucket));
      else if (lang === 'English') tasks.push(loadEnglishBucket(bucket));
    };

    if (!subjectId || subjectId === 'LANGUAGE_1') queueLang(language1, true);
    if (!subjectId || subjectId === 'LANGUAGE_2') queueLang(language2, false);

    // 2. CDP (both Paper 1 & Paper 2)
    if (!subjectId || subjectId === 'CDP') {
      const cdpOffset = (exam === 'CTET' ? 10 : 0) + (paper === 2 ? 15 : 0);
      const effCdp = ((testNumber - 1 + cdpOffset) % 30) + 1;
      tasks.push(loadCdpBucket(toBucket(effCdp)));
    }

    // 3. Paper 1-only Mathematics & EVS batches (never downloaded for Paper 2!)
    if (paper === 1) {
      const p1Offset = exam === 'CTET' ? 10 : 0;
      const effP1 = ((testNumber - 1 + p1Offset) % 30) + 1;
      const p1Bucket = toBucket(effP1);
      if (!subjectId || subjectId === 'MATHEMATICS') {
        tasks.push(loadMathP1Bucket(p1Bucket));
      }
      if (!subjectId || subjectId === 'EVS') {
        tasks.push(loadEvsP1Bucket(p1Bucket));
      }
    }
  }

  if (tasks.length > 0) {
    await Promise.all(tasks);
  }
}

/**
 * Loads all TET/CTET curated batches (used strictly by Admin Centralized QA Audit).
 */
export async function preloadAllTetCtetAuditBatches(): Promise<void> {
  await Promise.all([
    loadMarathiBucket(1),
    loadMarathiBucket(2),
    loadMarathiBucket(3),
    loadEnglishBucket(1),
    loadEnglishBucket(2),
    loadEnglishBucket(3),
    loadCdpBucket(1),
    loadCdpBucket(2),
    loadCdpBucket(3),
    loadMathP1Bucket(1),
    loadMathP1Bucket(2),
    loadMathP1Bucket(3),
    loadEvsP1Bucket(1),
    loadEvsP1Bucket(2),
    loadEvsP1Bucket(3),
    loadPaper2CuratedBanks(),
  ]);
}
