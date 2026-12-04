import type { ChapterStudyMaterial, ClassLevel, EducationBoard, SubjectName } from '../types';
import type { InstructionMedium } from '../types/lessonPlanner';

/**
 * Lightweight on-demand CDN JSON delivery cache for verified chapter notes & textbook solutions.
 * Checks `/content/syllabus/manifest.json` once per session so un-migrated subjects never trigger
 * unnecessary 404 requests, and caches fetched chapter bundles in a bounded in-memory LRU map.
 */

export interface ExternalChapterBundlePayload {
  schemaVersion: string;
  board: EducationBoard;
  classLevel: ClassLevel;
  medium: InstructionMedium | 'All';
  subject: SubjectName;
  verifiedSource: string;
  chapters: ChapterStudyMaterial[];
}

export interface ExternalSyllabusManifest {
  version: string;
  bundles: Record<string, string>; // key -> relative URL under /content/syllabus/
}

const MAX_MEMORY_CACHE_ENTRIES = 24;
const memoryBundleCache = new Map<string, ExternalChapterBundlePayload>();
const inflightRequests = new Map<string, Promise<ExternalChapterBundlePayload | null>>();
let manifestPromise: Promise<ExternalSyllabusManifest | null> | null = null;

function normalizeKeyPart(val: string): string {
  return val
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function buildChapterBundleKey(params: {
  board: EducationBoard;
  classLevel: ClassLevel;
  subject: SubjectName;
  medium?: InstructionMedium | string;
}): string {
  return [
    normalizeKeyPart(params.board),
    normalizeKeyPart(params.classLevel),
    normalizeKeyPart(params.medium || 'english'),
    normalizeKeyPart(params.subject),
  ].join('__');
}

export function getCachedChapterBundle(key: string): ExternalChapterBundlePayload | null {
  return memoryBundleCache.get(key) ?? null;
}

function setBoundedCache(key: string, payload: ExternalChapterBundlePayload): void {
  if (memoryBundleCache.has(key)) {
    memoryBundleCache.delete(key);
  } else if (memoryBundleCache.size >= MAX_MEMORY_CACHE_ENTRIES) {
    const oldestKey = memoryBundleCache.keys().next().value;
    if (oldestKey) memoryBundleCache.delete(oldestKey);
  }
  memoryBundleCache.set(key, payload);
}

export async function loadExternalSyllabusManifest(): Promise<ExternalSyllabusManifest | null> {
  if (manifestPromise) return manifestPromise;
  manifestPromise = (async () => {
    try {
      const res = await fetch('/content/syllabus/manifest.json', {
        method: 'GET',
        headers: { Accept: 'application/json' },
      });
      if (!res.ok) return null;
      const data = (await res.json()) as ExternalSyllabusManifest;
      if (!data || typeof data.bundles !== 'object') return null;
      return data;
    } catch {
      return null;
    }
  })();
  return manifestPromise;
}

export async function fetchExternalChapterBundle(params: {
  board: EducationBoard;
  classLevel: ClassLevel;
  subject: SubjectName;
  medium?: InstructionMedium | string;
}): Promise<ExternalChapterBundlePayload | null> {
  const key = buildChapterBundleKey(params);
  const cached = memoryBundleCache.get(key);
  if (cached) return cached;

  const existingInflight = inflightRequests.get(key);
  if (existingInflight) return existingInflight;

  const req = (async () => {
    try {
      const manifest = await loadExternalSyllabusManifest();
      const fallbackEnglishKey = buildChapterBundleKey({
        ...params,
        medium: 'English',
      });
      const isLanguageMediumSpecificStd1 =
        params.board === 'Maharashtra' &&
        params.classLevel === 'Class 1' &&
        (params.subject === 'English' || params.subject === 'Marathi');
      const relativePath =
        manifest?.bundles?.[key] ||
        (params.medium !== 'English' && !isLanguageMediumSpecificStd1
          ? manifest?.bundles?.[fallbackEnglishKey]
          : undefined);

      // Skip HTTP fetch completely for un-migrated subjects to avoid 404 console noise
      if (manifest && !relativePath) {
        return null;
      }

      const boardSlug = normalizeKeyPart(params.board);
      const classSlug = normalizeKeyPart(params.classLevel);
      const mediumSlug = normalizeKeyPart(params.medium || 'english');
      const subjectSlug = normalizeKeyPart(params.subject);
      const url = relativePath
        ? `/content/syllabus/${relativePath.replace(/^\/+/, '')}`
        : `/content/syllabus/${boardSlug}/${classSlug}/${mediumSlug}/${subjectSlug}.json`;

      const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const timer = controller ? setTimeout(() => controller.abort(), 5000) : null;
      const res = await fetch(url, {
        method: 'GET',
        headers: { Accept: 'application/json' },
        signal: controller?.signal,
      });
      if (timer) clearTimeout(timer);
      if (!res.ok) return null;
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json') && !contentType.includes('text/plain')) {
        return null;
      }
      const data = (await res.json()) as ExternalChapterBundlePayload;
      if (!data || !Array.isArray(data.chapters) || data.chapters.length === 0) {
        return null;
      }
      setBoundedCache(key, data);
      return data;
    } catch {
      return null;
    } finally {
      inflightRequests.delete(key);
    }
  })();

  inflightRequests.set(key, req);
  return req;
}

export function applyExternalChapterSummaries<
  T extends { chapterNumber: number; chapterTitle: string; overview: string }
>(baseSummaries: T[], externalBundle: ExternalChapterBundlePayload | null): T[] {
  if (!externalBundle || !Array.isArray(externalBundle.chapters) || externalBundle.chapters.length === 0) {
    return baseSummaries;
  }
  const byNumber = new Map<number, ChapterStudyMaterial>();
  for (const ch of externalBundle.chapters) {
    byNumber.set(ch.chapterNumber, ch);
  }
  return baseSummaries.map((base) => {
    const verifiedOverride = byNumber.get(base.chapterNumber);
    if (!verifiedOverride) return base;
    return {
      ...base,
      chapterTitle: verifiedOverride.chapterTitle || base.chapterTitle,
      overview: verifiedOverride.overview || base.overview,
    };
  });
}

type LegacyShortRevisionShape = Partial<{
  onePageSummary: string;
  quickRevisionPoints: string[];
  memoryTricks: string[];
  importantFacts: string[];
  quickSummary: string;
  keyPoints: string[];
  formulasToRemember: string[];
  commonMistakes: string[];
}>;

function normalizeShortRevisionNotes(
  overrideNotes: LegacyShortRevisionShape | undefined,
  baseNotes: ChapterStudyMaterial['shortRevisionNotes'],
  fallbackSummary: string,
  fallbackPoints: string[],
  fallbackFormulas: string[]
): ChapterStudyMaterial['shortRevisionNotes'] {
  if (!overrideNotes && !baseNotes) return undefined;
  const o = overrideNotes || {};
  const b = baseNotes;

  const onePageSummary =
    o.onePageSummary ||
    o.quickSummary ||
    b?.onePageSummary ||
    fallbackSummary ||
    '';

  const quickRevisionPoints = Array.isArray(o.quickRevisionPoints)
    ? o.quickRevisionPoints
    : Array.isArray(o.keyPoints)
    ? o.keyPoints
    : Array.isArray(b?.quickRevisionPoints)
    ? b.quickRevisionPoints
    : fallbackPoints;

  const memoryTricks = Array.isArray(o.memoryTricks)
    ? o.memoryTricks
    : Array.isArray(o.commonMistakes)
    ? o.commonMistakes
    : Array.isArray(b?.memoryTricks)
    ? b.memoryTricks
    : [];

  const importantFacts = Array.isArray(o.importantFacts)
    ? o.importantFacts
    : Array.isArray(o.formulasToRemember)
    ? o.formulasToRemember
    : Array.isArray(b?.importantFacts)
    ? b.importantFacts
    : fallbackFormulas;

  return {
    onePageSummary,
    quickRevisionPoints,
    memoryTricks,
    importantFacts,
  };
}

function mergeChapterSafely(
  baseChapter: ChapterStudyMaterial | null,
  verifiedOverride: ChapterStudyMaterial
): ChapterStudyMaterial {
  const b = baseChapter;
  const keyPoints = Array.isArray(verifiedOverride.keyPoints)
    ? verifiedOverride.keyPoints
    : b?.keyPoints || [];
  const formulasAndRules = Array.isArray(verifiedOverride.formulasAndRules)
    ? verifiedOverride.formulasAndRules
    : b?.formulasAndRules || [];
  const solvedExamples = Array.isArray(verifiedOverride.solvedExamples)
    ? verifiedOverride.solvedExamples
    : b?.solvedExamples || [];
  const revisionChecklist = Array.isArray(verifiedOverride.revisionChecklist)
    ? verifiedOverride.revisionChecklist
    : b?.revisionChecklist || [];
  const overview = verifiedOverride.overview || b?.overview || '';
  const mergedDiagrams = (
    verifiedOverride.diagramsAndVisuals ?? b?.diagramsAndVisuals
  )?.map((d) => ({
    ...d,
    labels: Array.isArray(d.labels) ? d.labels : [],
  }));

  return {
    ...(b || ({} as ChapterStudyMaterial)),
    ...verifiedOverride,
    overview,
    keyPoints,
    formulasAndRules,
    solvedExamples,
    revisionChecklist,
    detailedExplanation: verifiedOverride.detailedExplanation ?? b?.detailedExplanation,
    keyDefinitions: verifiedOverride.keyDefinitions ?? b?.keyDefinitions,
    difficultWordsAndMeanings:
      verifiedOverride.difficultWordsAndMeanings ?? b?.difficultWordsAndMeanings,
    diagramsAndVisuals: mergedDiagrams,
    topicWiseExplanations: verifiedOverride.topicWiseExplanations ?? b?.topicWiseExplanations,
    textbookExerciseSolutions:
      verifiedOverride.textbookExerciseSolutions ?? b?.textbookExerciseSolutions,
    classNotebookExercises: verifiedOverride.classNotebookExercises ?? b?.classNotebookExercises,
    qaBank: verifiedOverride.qaBank ?? b?.qaBank,
    additionalPracticeQuestions:
      verifiedOverride.additionalPracticeQuestions ?? b?.additionalPracticeQuestions,
    shortRevisionNotes: normalizeShortRevisionNotes(
      verifiedOverride.shortRevisionNotes as LegacyShortRevisionShape | undefined,
      b?.shortRevisionNotes,
      verifiedOverride.chapterSummary || b?.chapterSummary || overview,
      keyPoints,
      formulasAndRules
    ),
    officialTextbook: verifiedOverride.officialTextbook || b?.officialTextbook,
    completenessStatus:
      verifiedOverride.completenessStatus ||
      verifiedOverride.qualityControlReport?.qualityStatus ||
      'PARTIAL',
  };
}

export function mergeSingleExternalVerifiedChapter(
  baseChapter: ChapterStudyMaterial | null,
  chapterNumber: number,
  externalBundle: ExternalChapterBundlePayload | null
): ChapterStudyMaterial | null {
  if (!externalBundle || !Array.isArray(externalBundle.chapters) || externalBundle.chapters.length === 0) {
    return baseChapter;
  }
  const verifiedOverride = externalBundle.chapters.find((c) => c.chapterNumber === chapterNumber);
  if (!verifiedOverride) return baseChapter;
  return mergeChapterSafely(baseChapter, verifiedOverride);
}

export function mergeExternalVerifiedChapters(
  baseChapters: ChapterStudyMaterial[],
  externalBundle: ExternalChapterBundlePayload | null
): ChapterStudyMaterial[] {
  if (!externalBundle || !Array.isArray(externalBundle.chapters) || externalBundle.chapters.length === 0) {
    return baseChapters;
  }
  const byNumber = new Map<number, ChapterStudyMaterial>();
  for (const ch of externalBundle.chapters) {
    byNumber.set(ch.chapterNumber, ch);
  }
  if (baseChapters.length === 0) {
    return [...externalBundle.chapters]
      .sort((a, b) => a.chapterNumber - b.chapterNumber)
      .map((ch) => mergeChapterSafely(null, ch));
  }
  return baseChapters.map((base) => {
    const verifiedOverride = byNumber.get(base.chapterNumber);
    if (!verifiedOverride) return base;
    return mergeChapterSafely(base, verifiedOverride);
  });
}
