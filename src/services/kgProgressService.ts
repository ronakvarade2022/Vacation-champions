// KG Genuine Per-Student, Per-Class, Per-Subject Progress Tracker
// Strictly class-isolated (Nursery / LKG / UKG) and NEVER marks untouched lessons/games/flashcards as completed.

import type { KgClassLevel } from '../types';
import type { KgSubjectId } from '../data/kg/kgFlashcardsData';

export interface KgSubjectAssessmentScore {
  correct: number;
  total: number;
  percent: number;
  completedAt: string;
}

export interface KgPuzzleCompletionScore {
  score: number;
  total: number;
  completedAt: string;
}

export interface KgSavedDrawingEntry {
  id: string;
  studentId: string;
  kgClass: KgClassLevel;
  templateId?: string;
  title: string;
  mode: 'template' | 'freehand' | 'connect_dots' | 'guided_step' | 'pattern_colour';
  dataUrl: string;
  createdAt: string;
}

export interface KgRevisionScoreEntry {
  correct: number;
  total: number;
  percent: number;
  completedAt: string;
}

export interface KgFinalAssessmentAttemptRecord {
  attemptKey: string;
  scope: KgSubjectId | 'all-13-subjects';
  score: number;
  total: number;
  percent: number;
  passed: boolean;
  subjectBreakdown: Record<string, { correct: number; total: number }>;
  completedAt: string;
}

export interface KgPhase1ProgressState {
  studentId: string;
  kgClass: KgClassLevel;
  completedLessonIdsBySubject: Record<KgSubjectId, string[]>;
  viewedFlashcardIdsBySubject: Record<KgSubjectId, string[]>;
  heardListenIdsBySubject: Record<KgSubjectId, string[]>;
  completedGameIdsBySubject: Record<KgSubjectId, string[]>;
  completedPracticeIdsBySubject: Record<KgSubjectId, string[]>;
  assessmentBestScoreBySubject: Partial<Record<KgSubjectId, KgSubjectAssessmentScore>>;
  rhymesPlayedIds: string[];
  rhymesCompletedIds: string[];
  storiesOpenedIds: string[];
  storyPagesViewedById: Record<string, number[]>;
  storiesCompletedIds: string[];
  // Phase 4 genuine progress tracking
  completedDrawingIds: string[];
  savedDrawingsCount: number;
  completedPuzzleIds: string[];
  puzzleBestScoresById: Record<string, KgPuzzleCompletionScore>;
  // Phase 5 genuine Revision & Final Assessment tracking (never auto-completed before finish)
  completedRevisionIds: string[];
  revisionBestScoresBySubject: Partial<Record<KgSubjectId | 'mixed-challenge', KgRevisionScoreEntry>>;
  finalAssessmentAttemptsByKey: Record<string, KgFinalAssessmentAttemptRecord>;
  updatedAt: string | null;
}

export const KG_PHASE1_PROGRESS_EVENT = 'msz-kg-phase1-progress-updated';

export function getKgPhase1ProgressStorageKey(studentId: string, kgClass: KgClassLevel): string {
  return `msz_kg_phase1_progress_v1_${studentId}_${kgClass}`;
}

export function getKgSavedDrawingsStorageKey(studentId: string, kgClass: KgClassLevel): string {
  return `msz_kg_phase4_drawings_v1_${studentId}_${kgClass}`;
}

export function createEmptyKgPhase1Progress(
  studentId: string,
  kgClass: KgClassLevel
): KgPhase1ProgressState {
  const emptyMap = (): Record<KgSubjectId, string[]> => ({
    english: [],
    'english-phonics': [],
    mathematics: [],
    marathi: [],
    hindi: [],
    'environmental-studies': [],
    'general-knowledge': [],
    rhymes: [],
    stories: [],
    'drawing-colouring': [],
    'puzzles-games': [],
    'computer-basics': [],
    'good-habits': [],
    'revision-hub': [],
    'final-assessment': [],
  });
  return {
    studentId,
    kgClass,
    completedLessonIdsBySubject: emptyMap(),
    viewedFlashcardIdsBySubject: emptyMap(),
    heardListenIdsBySubject: emptyMap(),
    completedGameIdsBySubject: emptyMap(),
    completedPracticeIdsBySubject: emptyMap(),
    assessmentBestScoreBySubject: {},
    rhymesPlayedIds: [],
    rhymesCompletedIds: [],
    storiesOpenedIds: [],
    storyPagesViewedById: {},
    storiesCompletedIds: [],
    completedDrawingIds: [],
    savedDrawingsCount: 0,
    completedPuzzleIds: [],
    puzzleBestScoresById: {},
    completedRevisionIds: [],
    revisionBestScoresBySubject: {},
    finalAssessmentAttemptsByKey: {},
    updatedAt: null,
  };
}

function normalizeSubjectIdMap(raw: unknown): Record<KgSubjectId, string[]> {
  const rec = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const strArr = (val: unknown): string[] =>
    Array.isArray(val) ? val.filter((x): x is string => typeof x === 'string') : [];
  return {
    english: strArr(rec.english),
    'english-phonics': strArr(rec['english-phonics']),
    mathematics: strArr(rec.mathematics),
    marathi: strArr(rec.marathi),
    hindi: strArr(rec.hindi),
    'environmental-studies': strArr(rec['environmental-studies']),
    'general-knowledge': strArr(rec['general-knowledge']),
    rhymes: strArr(rec.rhymes),
    stories: strArr(rec.stories),
    'drawing-colouring': strArr(rec['drawing-colouring']),
    'puzzles-games': strArr(rec['puzzles-games']),
    'computer-basics': strArr(rec['computer-basics']),
    'good-habits': strArr(rec['good-habits']),
    'revision-hub': strArr(rec['revision-hub']),
    'final-assessment': strArr(rec['final-assessment']),
  };
}

function normalizeStringArray(raw: unknown): string[] {
  return Array.isArray(raw) ? Array.from(new Set(raw.filter((x): x is string => typeof x === 'string'))) : [];
}

function normalizeStoryPagesMap(raw: unknown): Record<string, number[]> {
  if (!raw || typeof raw !== 'object') return {};
  const out: Record<string, number[]> = {};
  for (const [key, val] of Object.entries(raw as Record<string, unknown>)) {
    if (Array.isArray(val)) {
      out[key] = Array.from(
        new Set(val.filter((n): n is number => typeof n === 'number' && Number.isFinite(n)))
      );
    }
  }
  return out;
}

function normalizePuzzleScoresMap(raw: unknown): Record<string, KgPuzzleCompletionScore> {
  if (!raw || typeof raw !== 'object') return {};
  const out: Record<string, KgPuzzleCompletionScore> = {};
  for (const [key, val] of Object.entries(raw as Record<string, unknown>)) {
    if (val && typeof val === 'object') {
      const rec = val as Record<string, unknown>;
      if (typeof rec.score === 'number' && typeof rec.total === 'number') {
        out[key] = {
          score: rec.score,
          total: rec.total,
          completedAt: typeof rec.completedAt === 'string' ? rec.completedAt : '',
        };
      }
    }
  }
  return out;
}

export function loadKgPhase1Progress(
  studentId: string,
  kgClass: KgClassLevel,
  isAdminPreview = false
): KgPhase1ProgressState {
  if (isAdminPreview || typeof window === 'undefined') {
    return createEmptyKgPhase1Progress(studentId, kgClass);
  }
  try {
    const raw = window.localStorage.getItem(getKgPhase1ProgressStorageKey(studentId, kgClass));
    if (!raw) return createEmptyKgPhase1Progress(studentId, kgClass);
    const parsed = JSON.parse(raw);
    if (!parsed || parsed.studentId !== studentId || parsed.kgClass !== kgClass) {
      return createEmptyKgPhase1Progress(studentId, kgClass);
    }
    return {
      studentId,
      kgClass,
      completedLessonIdsBySubject: normalizeSubjectIdMap(parsed.completedLessonIdsBySubject),
      viewedFlashcardIdsBySubject: normalizeSubjectIdMap(parsed.viewedFlashcardIdsBySubject),
      heardListenIdsBySubject: normalizeSubjectIdMap(parsed.heardListenIdsBySubject),
      completedGameIdsBySubject: normalizeSubjectIdMap(parsed.completedGameIdsBySubject),
      completedPracticeIdsBySubject: normalizeSubjectIdMap(parsed.completedPracticeIdsBySubject),
      assessmentBestScoreBySubject:
        parsed.assessmentBestScoreBySubject && typeof parsed.assessmentBestScoreBySubject === 'object'
          ? parsed.assessmentBestScoreBySubject
          : {},
      rhymesPlayedIds: normalizeStringArray(parsed.rhymesPlayedIds),
      rhymesCompletedIds: normalizeStringArray(parsed.rhymesCompletedIds),
      storiesOpenedIds: normalizeStringArray(parsed.storiesOpenedIds),
      storyPagesViewedById: normalizeStoryPagesMap(parsed.storyPagesViewedById),
      storiesCompletedIds: normalizeStringArray(parsed.storiesCompletedIds),
      completedDrawingIds: normalizeStringArray(parsed.completedDrawingIds),
      savedDrawingsCount: Number(parsed.savedDrawingsCount) || 0,
      completedPuzzleIds: normalizeStringArray(parsed.completedPuzzleIds),
      puzzleBestScoresById: normalizePuzzleScoresMap(parsed.puzzleBestScoresById),
      completedRevisionIds: normalizeStringArray(parsed.completedRevisionIds),
      revisionBestScoresBySubject:
        parsed.revisionBestScoresBySubject && typeof parsed.revisionBestScoresBySubject === 'object'
          ? parsed.revisionBestScoresBySubject
          : {},
      finalAssessmentAttemptsByKey:
        parsed.finalAssessmentAttemptsByKey && typeof parsed.finalAssessmentAttemptsByKey === 'object'
          ? parsed.finalAssessmentAttemptsByKey
          : {},
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : null,
    };
  } catch {
    return createEmptyKgPhase1Progress(studentId, kgClass);
  }
}

export function saveKgPhase1Progress(
  state: KgPhase1ProgressState,
  isAdminPreview = false
): void {
  if (isAdminPreview || typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      getKgPhase1ProgressStorageKey(state.studentId, state.kgClass),
      JSON.stringify(state)
    );
    window.dispatchEvent(new CustomEvent(KG_PHASE1_PROGRESS_EVENT));
  } catch {
    // Ignore storage errors
  }
}

function appendUniqueId(
  current: KgPhase1ProgressState,
  field:
    | 'completedLessonIdsBySubject'
    | 'viewedFlashcardIdsBySubject'
    | 'heardListenIdsBySubject'
    | 'completedGameIdsBySubject'
    | 'completedPracticeIdsBySubject',
  subject: KgSubjectId,
  itemId: string
): KgPhase1ProgressState {
  const existing = current[field][subject] || [];
  if (existing.includes(itemId)) return current;
  return {
    ...current,
    [field]: {
      ...current[field],
      [subject]: [...existing, itemId],
    },
    updatedAt: new Date().toISOString(),
  };
}

export function recordKgLessonCompleted(
  current: KgPhase1ProgressState,
  subject: KgSubjectId,
  lessonId: string,
  isAdminPreview = false
): KgPhase1ProgressState {
  const next = appendUniqueId(current, 'completedLessonIdsBySubject', subject, lessonId);
  if (next !== current) saveKgPhase1Progress(next, isAdminPreview);
  return next;
}

export function recordKgFlashcardReviewed(
  current: KgPhase1ProgressState,
  subject: KgSubjectId,
  flashcardId: string,
  isAdminPreview = false
): KgPhase1ProgressState {
  const next = appendUniqueId(current, 'viewedFlashcardIdsBySubject', subject, flashcardId);
  if (next !== current) saveKgPhase1Progress(next, isAdminPreview);
  return next;
}

export function recordKgListenItemHeard(
  current: KgPhase1ProgressState,
  subject: KgSubjectId,
  listenId: string,
  isAdminPreview = false
): KgPhase1ProgressState {
  const next = appendUniqueId(current, 'heardListenIdsBySubject', subject, listenId);
  if (next !== current) saveKgPhase1Progress(next, isAdminPreview);
  return next;
}

export function recordKgGameCompleted(
  current: KgPhase1ProgressState,
  subject: KgSubjectId,
  gameId: string,
  isAdminPreview = false
): KgPhase1ProgressState {
  const next = appendUniqueId(current, 'completedGameIdsBySubject', subject, gameId);
  if (next !== current) saveKgPhase1Progress(next, isAdminPreview);
  return next;
}

export function recordKgPracticeCompleted(
  current: KgPhase1ProgressState,
  subject: KgSubjectId,
  practiceId: string,
  isAdminPreview = false
): KgPhase1ProgressState {
  const next = appendUniqueId(current, 'completedPracticeIdsBySubject', subject, practiceId);
  if (next !== current) saveKgPhase1Progress(next, isAdminPreview);
  return next;
}

export function recordKgAssessmentScore(
  current: KgPhase1ProgressState,
  subject: KgSubjectId,
  correct: number,
  total: number,
  isAdminPreview = false
): KgPhase1ProgressState {
  const percent = total > 0 ? Math.round((correct / total) * 100) : 0;
  const prevBest = current.assessmentBestScoreBySubject[subject];
  const shouldUpdate = !prevBest || percent >= prevBest.percent;
  const next: KgPhase1ProgressState = {
    ...current,
    assessmentBestScoreBySubject: {
      ...current.assessmentBestScoreBySubject,
      [subject]: shouldUpdate
        ? {
            correct,
            total,
            percent,
            completedAt: new Date().toISOString(),
          }
        : prevBest,
    },
    updatedAt: new Date().toISOString(),
  };
  saveKgPhase1Progress(next, isAdminPreview);
  return next;
}

export function recordKgRhymePlayed(
  current: KgPhase1ProgressState,
  rhymeId: string,
  isAdminPreview = false
): KgPhase1ProgressState {
  if (current.rhymesPlayedIds.includes(rhymeId)) return current;
  const next: KgPhase1ProgressState = {
    ...current,
    rhymesPlayedIds: [...current.rhymesPlayedIds, rhymeId],
    updatedAt: new Date().toISOString(),
  };
  saveKgPhase1Progress(next, isAdminPreview);
  return next;
}

export function recordKgRhymeCompleted(
  current: KgPhase1ProgressState,
  rhymeId: string,
  isAdminPreview = false
): KgPhase1ProgressState {
  const nextPlayed = current.rhymesPlayedIds.includes(rhymeId)
    ? current.rhymesPlayedIds
    : [...current.rhymesPlayedIds, rhymeId];
  const nextCompleted = current.rhymesCompletedIds.includes(rhymeId)
    ? current.rhymesCompletedIds
    : [...current.rhymesCompletedIds, rhymeId];
  if (
    nextPlayed === current.rhymesPlayedIds &&
    nextCompleted === current.rhymesCompletedIds
  ) {
    return current;
  }
  const next: KgPhase1ProgressState = {
    ...current,
    rhymesPlayedIds: nextPlayed,
    rhymesCompletedIds: nextCompleted,
    updatedAt: new Date().toISOString(),
  };
  saveKgPhase1Progress(next, isAdminPreview);
  return next;
}

export function recordKgStoryOpened(
  current: KgPhase1ProgressState,
  storyId: string,
  isAdminPreview = false
): KgPhase1ProgressState {
  if (current.storiesOpenedIds.includes(storyId)) return current;
  const next: KgPhase1ProgressState = {
    ...current,
    storiesOpenedIds: [...current.storiesOpenedIds, storyId],
    updatedAt: new Date().toISOString(),
  };
  saveKgPhase1Progress(next, isAdminPreview);
  return next;
}

export function recordKgStoryPageViewed(
  current: KgPhase1ProgressState,
  storyId: string,
  pageNumber: number,
  totalPages: number,
  isAdminPreview = false
): KgPhase1ProgressState {
  const prevPages = current.storyPagesViewedById[storyId] || [];
  const nextPages = prevPages.includes(pageNumber) ? prevPages : [...prevPages, pageNumber];
  const nextOpened = current.storiesOpenedIds.includes(storyId)
    ? current.storiesOpenedIds
    : [...current.storiesOpenedIds, storyId];
  const reachedAllPages = totalPages > 0 && nextPages.length >= totalPages;
  const nextCompleted =
    reachedAllPages && !current.storiesCompletedIds.includes(storyId)
      ? [...current.storiesCompletedIds, storyId]
      : current.storiesCompletedIds;

  if (
    nextPages === prevPages &&
    nextOpened === current.storiesOpenedIds &&
    nextCompleted === current.storiesCompletedIds
  ) {
    return current;
  }

  const next: KgPhase1ProgressState = {
    ...current,
    storiesOpenedIds: nextOpened,
    storyPagesViewedById: {
      ...current.storyPagesViewedById,
      [storyId]: nextPages,
    },
    storiesCompletedIds: nextCompleted,
    updatedAt: new Date().toISOString(),
  };
  saveKgPhase1Progress(next, isAdminPreview);
  return next;
}

export function recordKgStoryCompleted(
  current: KgPhase1ProgressState,
  storyId: string,
  isAdminPreview = false
): KgPhase1ProgressState {
  const nextOpened = current.storiesOpenedIds.includes(storyId)
    ? current.storiesOpenedIds
    : [...current.storiesOpenedIds, storyId];
  const nextCompleted = current.storiesCompletedIds.includes(storyId)
    ? current.storiesCompletedIds
    : [...current.storiesCompletedIds, storyId];
  if (
    nextOpened === current.storiesOpenedIds &&
    nextCompleted === current.storiesCompletedIds
  ) {
    return current;
  }
  const next: KgPhase1ProgressState = {
    ...current,
    storiesOpenedIds: nextOpened,
    storiesCompletedIds: nextCompleted,
    updatedAt: new Date().toISOString(),
  };
  saveKgPhase1Progress(next, isAdminPreview);
  return next;
}

export function recordKgDrawingCompleted(
  current: KgPhase1ProgressState,
  drawingKey: string,
  totalSavedCount: number,
  isAdminPreview = false
): KgPhase1ProgressState {
  if (isAdminPreview) return current;
  const nextCompleted = current.completedDrawingIds.includes(drawingKey)
    ? current.completedDrawingIds
    : [...current.completedDrawingIds, drawingKey];
  const next: KgPhase1ProgressState = {
    ...current,
    completedDrawingIds: nextCompleted,
    savedDrawingsCount: Math.max(current.savedDrawingsCount, totalSavedCount),
    updatedAt: new Date().toISOString(),
  };
  saveKgPhase1Progress(next, isAdminPreview);
  return next;
}

export function recordKgPuzzleCompleted(
  current: KgPhase1ProgressState,
  puzzleId: string,
  score: number,
  total: number,
  isAdminPreview = false
): KgPhase1ProgressState {
  if (isAdminPreview) return current;
  const nextCompleted = current.completedPuzzleIds.includes(puzzleId)
    ? current.completedPuzzleIds
    : [...current.completedPuzzleIds, puzzleId];
  const prevBest = current.puzzleBestScoresById[puzzleId];
  const nextBest =
    !prevBest || score >= prevBest.score
      ? { score, total, completedAt: new Date().toISOString() }
      : prevBest;
  const next: KgPhase1ProgressState = {
    ...current,
    completedPuzzleIds: nextCompleted,
    puzzleBestScoresById: {
      ...current.puzzleBestScoresById,
      [puzzleId]: nextBest,
    },
    updatedAt: new Date().toISOString(),
  };
  saveKgPhase1Progress(next, isAdminPreview);
  return next;
}

export function loadKgSavedDrawings(
  studentId: string,
  kgClass: KgClassLevel,
  isAdminPreview = false
): KgSavedDrawingEntry[] {
  if (isAdminPreview || typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(getKgSavedDrawingsStorageKey(studentId, kgClass));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is KgSavedDrawingEntry =>
        Boolean(item) &&
        typeof item.id === 'string' &&
        item.studentId === studentId &&
        item.kgClass === kgClass &&
        typeof item.dataUrl === 'string'
    );
  } catch {
    return [];
  }
}

export function saveKgDrawingArtwork(
  studentId: string,
  kgClass: KgClassLevel,
  entry: KgSavedDrawingEntry,
  isAdminPreview = false
): KgSavedDrawingEntry[] {
  if (isAdminPreview || typeof window === 'undefined') return [];
  const existing = loadKgSavedDrawings(studentId, kgClass, false);
  const filtered = existing.filter((d) => d.id !== entry.id);
  const next = [entry, ...filtered].slice(0, 20);
  try {
    window.localStorage.setItem(
      getKgSavedDrawingsStorageKey(studentId, kgClass),
      JSON.stringify(next)
    );
  } catch {
    // Keep safely within quota if needed by trimming to 10 recent artworks
    try {
      window.localStorage.setItem(
        getKgSavedDrawingsStorageKey(studentId, kgClass),
        JSON.stringify(next.slice(0, 10))
      );
    } catch {
      // Ignore unrecoverable storage quota errors
    }
  }
  return next;
}

export function deleteKgSavedDrawing(
  studentId: string,
  kgClass: KgClassLevel,
  drawingId: string,
  isAdminPreview = false
): KgSavedDrawingEntry[] {
  if (isAdminPreview || typeof window === 'undefined') return [];
  const next = loadKgSavedDrawings(studentId, kgClass, false).filter((d) => d.id !== drawingId);
  try {
    window.localStorage.setItem(
      getKgSavedDrawingsStorageKey(studentId, kgClass),
      JSON.stringify(next)
    );
  } catch {
    // Ignore errors
  }
  return next;
}

export function recordKgRevisionCompleted(
  current: KgPhase1ProgressState,
  revisionKey: KgSubjectId | 'mixed-challenge',
  itemId: string,
  correct: number,
  total: number,
  isAdminPreview = false
): KgPhase1ProgressState {
  if (isAdminPreview) return current;
  const percent = total > 0 ? Math.round((correct / total) * 100) : 0;
  const nextCompleted = current.completedRevisionIds.includes(itemId)
    ? current.completedRevisionIds
    : [...current.completedRevisionIds, itemId];
  const prevBest = current.revisionBestScoresBySubject[revisionKey];
  const nextBest =
    !prevBest || percent >= prevBest.percent
      ? { correct, total, percent, completedAt: new Date().toISOString() }
      : prevBest;
  const next: KgPhase1ProgressState = {
    ...current,
    completedRevisionIds: nextCompleted,
    revisionBestScoresBySubject: {
      ...current.revisionBestScoresBySubject,
      [revisionKey]: nextBest,
    },
    updatedAt: new Date().toISOString(),
  };
  saveKgPhase1Progress(next, isAdminPreview);
  return next;
}

export function recordKgFinalAssessmentCompleted(
  current: KgPhase1ProgressState,
  scope: KgSubjectId | 'all-13-subjects',
  score: number,
  total: number,
  subjectBreakdown: Record<string, { correct: number; total: number }>,
  isAdminPreview = false
): KgPhase1ProgressState {
  if (isAdminPreview) return current;
  if (total <= 0) return current;
  const percent = Math.round((score / total) * 100);
  const attemptKey = `${current.kgClass}_${scope}`;
  const prev = current.finalAssessmentAttemptsByKey[attemptKey];
  const shouldKeepScore = prev && prev.percent > percent ? prev.score : score;
  const shouldKeepTotal = prev && prev.percent > percent ? prev.total : total;
  const bestPercent = prev && prev.percent > percent ? prev.percent : percent;
  const next: KgPhase1ProgressState = {
    ...current,
    finalAssessmentAttemptsByKey: {
      ...current.finalAssessmentAttemptsByKey,
      [attemptKey]: {
        attemptKey,
        scope,
        score: shouldKeepScore,
        total: shouldKeepTotal,
        percent: bestPercent,
        passed: bestPercent >= 50,
        subjectBreakdown,
        completedAt: new Date().toISOString(),
      },
    },
    updatedAt: new Date().toISOString(),
  };
  saveKgPhase1Progress(next, isAdminPreview);
  return next;
}

export function computeTotalKgPhase1CompletedCount(progress: KgPhase1ProgressState): number {
  const subjects: KgSubjectId[] = [
    'english',
    'english-phonics',
    'mathematics',
    'marathi',
    'hindi',
    'environmental-studies',
    'general-knowledge',
    'rhymes',
    'stories',
    'drawing-colouring',
    'puzzles-games',
    'computer-basics',
    'good-habits',
  ];
  let total = 0;
  for (const s of subjects) {
    total += (progress.completedLessonIdsBySubject[s] || []).length;
    total += (progress.completedGameIdsBySubject[s] || []).length;
    total += (progress.completedPracticeIdsBySubject[s] || []).length;
    if (progress.assessmentBestScoreBySubject[s]) total += 1;
  }
  total += (progress.rhymesCompletedIds || []).length;
  total += (progress.storiesCompletedIds || []).length;
  total += (progress.completedDrawingIds || []).length;
  total += (progress.completedPuzzleIds || []).length;
  total += (progress.completedRevisionIds || []).length;
  total += Object.keys(progress.finalAssessmentAttemptsByKey || {}).length;
  return total;
}
