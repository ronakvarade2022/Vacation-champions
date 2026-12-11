// KG Content & Central Picture Library CMS Service
// Manages Admin-created/edited/published Flashcards, Visual Lessons, and Central Picture Library assets
// Persists in Firestore (kg_picture_library, kg_learning_content) with fast localStorage cache & live subscriber updates.

import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  setDoc,
  where,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from './firebase';
import {
  KG_APPROVED_PICTURE_LIBRARY,
  type KgPictureAsset,
} from '../data/kg/kgPictureLibrary';
import {
  KG_DEFAULT_FLASHCARDS,
  type KgFlashcardItem,
  type KgSubjectId,
} from '../data/kg/kgFlashcardsData';
import { KG_PHASE2_FLASHCARDS } from '../data/kg/kgPhase2FlashcardsData';
import {
  KG_DEFAULT_LESSONS,
  getPracticeAndAssessmentQuestions,
  type KgLessonItem,
  type KgPracticeOrAssessmentQuestion,
} from '../data/kg/kgLessonsAndGamesData';
import {
  KG_PHASE2_LESSONS,
  getPhase2PracticeAndAssessmentQuestions,
} from '../data/kg/kgPhase2LessonsAndGamesData';
import {
  KG_PHASE3_GK_FLASHCARDS,
  KG_PHASE3_GK_LESSONS,
  getPhase3GkPracticeAndAssessmentQuestions,
} from '../data/kg/kgPhase3GkData';
import {
  KG_PHASE3_RHYMES,
  KG_PHASE3_STORIES,
  type KgLanguageCode,
  type KgPictureStoryItem,
  type KgRhymeItem,
} from '../data/kg/kgPhase3RhymesAndStoriesData';
import {
  KG_PHASE4_COMPUTER_FLASHCARDS,
  KG_PHASE4_COMPUTER_LESSONS,
  getPhase4ComputerPracticeAndAssessmentQuestions,
} from '../data/kg/kgPhase4ComputerBasicsData';
import {
  KG_PHASE4_DRAWING_TEMPLATES,
  type KgDrawingTemplateItem,
} from '../data/kg/kgPhase4DrawingData';
import {
  KG_PHASE4_PUZZLE_ACTIVITIES,
  type KgPuzzleActivityItem,
} from '../data/kg/kgPhase4PuzzlesData';
import {
  KG_PHASE5_GOOD_HABITS_FLASHCARDS,
  KG_PHASE5_GOOD_HABITS_LESSONS,
  getPhase5GoodHabitsQuestions,
} from '../data/kg/kgPhase5GoodHabitsData';
import {
  KG_PHASE5_FINAL_ASSESSMENT_ITEMS,
  KG_PHASE5_REVISION_ACTIVITIES,
  type KgFinalAssessmentItem,
  type KgRevisionActivityItem,
} from '../data/kg/kgPhase5RevisionAndAssessmentData';
import {
  KG_EXPANSION_FLASHCARDS,
  KG_EXPANSION_LESSONS,
  getExpansionQuestions,
} from '../data/kg/kgFullYearExpansionData';
import {
  KG_NURSERY_FULL_YEAR_FLASHCARDS,
  KG_NURSERY_FULL_YEAR_LESSONS,
  KG_NURSERY_FULL_YEAR_QUESTIONS,
} from '../data/kg/kgNurseryFullYearData';
import {
  KG_LKG_FULL_YEAR_FLASHCARDS,
  KG_LKG_FULL_YEAR_LESSONS,
  KG_LKG_FULL_YEAR_QUESTIONS,
} from '../data/kg/kgLkgFullYearPart2Data';
import {
  KG_UKG_FULL_YEAR_FLASHCARDS,
  KG_UKG_FULL_YEAR_LESSONS,
  KG_UKG_FULL_YEAR_QUESTIONS,
} from '../data/kg/kgUkgFullYearPart2Data';
import { ensureLessonHasTeachingGuide } from '../data/kg/kgChapterTeachingGuides';
import {
  KG_EXPANSION_RHYMES_V2,
  KG_EXPANSION_STORIES_V2,
} from '../data/kg/kgPhase5MediaRhymesStoriesData';
import {
  KG_EXPANSION_DRAWING_TEMPLATES_V2,
  KG_EXPANSION_PUZZLES_V2,
} from '../data/kg/kgPhase5MediaDrawingPuzzlesData';
import {
  KG_EXPANSION_FINAL_ASSESSMENTS_V2,
  KG_EXPANSION_REVISION_ACTIVITIES_V2,
} from '../data/kg/kgPhase6RevisionAssessmentExpansionData';
import type { KgClassLevel } from '../types';

export const KG_CMS_PICTURES_STORAGE_KEY = 'msz_kg_cms_pictures_v1';
export const KG_CMS_CONTENT_STORAGE_KEY = 'msz_kg_cms_content_v1';
export const KG_CMS_UNPUBLISHED_DEFAULTS_KEY = 'msz_kg_cms_unpublished_defaults_v1';
export const KG_CMS_UPDATED_EVENT = 'msz-kg-cms-updated';

const UNPUBLISHED_MANIFEST_DOC_ID = 'manifest_unpublished_defaults';

export type KgCmsLearningItemType =
  | 'flashcard'
  | 'lesson'
  | 'rhyme'
  | 'story'
  | 'drawing_template'
  | 'puzzle_activity'
  | 'practice_question'
  | 'assessment_question'
  | 'revision_activity'
  | 'final_assessment_item';

export interface KgCmsLearningStoredRecord {
  id: string;
  itemType: KgCmsLearningItemType;
  kgClass: KgClassLevel;
  subject: KgSubjectId;
  title: string;
  published: boolean;
  deleted?: boolean;
  payload:
    | KgFlashcardItem
    | KgLessonItem
    | KgRhymeItem
    | KgPictureStoryItem
    | KgDrawingTemplateItem
    | KgPuzzleActivityItem
    | KgPracticeOrAssessmentQuestion
    | KgRevisionActivityItem
    | KgFinalAssessmentItem;
  updatedAt: string;
  createdAt?: string;
}

export interface KgCmsPictureStoredRecord {
  id: string;
  title: string;
  category: KgPictureAsset['category'];
  word: string;
  ageTags: KgClassLevel[];
  approved: boolean;
  published: boolean;
  deleted?: boolean;
  payload: KgPictureAsset;
  updatedAt: string;
  createdAt?: string;
}

const memoryFallbackStore: {
  pictures: Record<string, KgCmsPictureStoredRecord>;
  content: Record<string, KgCmsLearningStoredRecord>;
  unpublishedDefaultIds: string[];
} = {
  pictures: {},
  content: {},
  unpublishedDefaultIds: [],
};

function notifyKgCmsSubscribers(): void {
  if (typeof window !== 'undefined') {
    try {
      window.dispatchEvent(new CustomEvent(KG_CMS_UPDATED_EVENT));
    } catch {
      // Ignore event dispatch errors in restricted environments
    }
  }
}

export function subscribeKgCmsUpdates(listener: () => void): () => void {
  if (typeof window === 'undefined') {
    return () => {};
  }
  const handler = () => {
    listener();
  };
  window.addEventListener(KG_CMS_UPDATED_EVENT, handler);
  return () => {
    window.removeEventListener(KG_CMS_UPDATED_EVENT, handler);
  };
}

function readPictureRecordMap(): Record<string, KgCmsPictureStoredRecord> {
  if (typeof window === 'undefined') return memoryFallbackStore.pictures;
  try {
    const raw = window.localStorage.getItem(KG_CMS_PICTURES_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return memoryFallbackStore.pictures;
  }
}

function writePictureRecordMap(map: Record<string, KgCmsPictureStoredRecord>): void {
  memoryFallbackStore.pictures = map;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(KG_CMS_PICTURES_STORAGE_KEY, JSON.stringify(map));
    } catch {
      // Ignore storage quota warning; keep in memory fallback
    }
  }
}

function readContentRecordMap(): Record<string, KgCmsLearningStoredRecord> {
  if (typeof window === 'undefined') return memoryFallbackStore.content;
  try {
    const raw = window.localStorage.getItem(KG_CMS_CONTENT_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return memoryFallbackStore.content;
  }
}

function writeContentRecordMap(map: Record<string, KgCmsLearningStoredRecord>): void {
  memoryFallbackStore.content = map;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(KG_CMS_CONTENT_STORAGE_KEY, JSON.stringify(map));
    } catch {
      // Ignore storage quota warning
    }
  }
}

function readUnpublishedDefaultIds(): string[] {
  if (typeof window === 'undefined') return memoryFallbackStore.unpublishedDefaultIds;
  try {
    const raw = window.localStorage.getItem(KG_CMS_UNPUBLISHED_DEFAULTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((v) => typeof v === 'string') : [];
  } catch {
    return memoryFallbackStore.unpublishedDefaultIds;
  }
}

function writeUnpublishedDefaultIds(ids: string[]): void {
  const unique = Array.from(new Set(ids));
  memoryFallbackStore.unpublishedDefaultIds = unique;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(KG_CMS_UNPUBLISHED_DEFAULTS_KEY, JSON.stringify(unique));
    } catch {
      // Ignore storage quota warning
    }
  }
}

// ============================================================================
// MERGED GETTERS (Defaults + Admin Overrides + Publish/Approval Filtering)
// ============================================================================

export function getMergedKgPictureLibrary(options?: {
  includeUnpublished?: boolean;
  includeUnapproved?: boolean;
}): KgPictureAsset[] {
  const includeUnpublished = Boolean(options?.includeUnpublished);
  const includeUnapproved = Boolean(options?.includeUnapproved);
  const overrides = readPictureRecordMap();
  const unpublishedSet = new Set(readUnpublishedDefaultIds());

  const mergedMap = new Map<string, KgPictureAsset>();

  for (const basePic of KG_APPROVED_PICTURE_LIBRARY) {
    mergedMap.set(basePic.id, {
      ...basePic,
      published: unpublishedSet.has(basePic.id) ? false : basePic.published,
    });
  }

  for (const rec of Object.values(overrides)) {
    if (!rec || !rec.payload) continue;
    if (rec.deleted) {
      mergedMap.delete(rec.id);
      continue;
    }
    mergedMap.set(rec.id, {
      ...rec.payload,
      id: rec.id,
      approved: typeof rec.approved === 'boolean' ? rec.approved : rec.payload.approved,
      published: typeof rec.published === 'boolean' ? rec.published : rec.payload.published,
    });
  }

  return Array.from(mergedMap.values()).filter((item) => {
    if (!includeUnapproved && !item.approved) return false;
    if (!includeUnpublished && !item.published) return false;
    return true;
  });
}

export function getAllMergedKgFlashcards(includeUnpublished = false): KgFlashcardItem[] {
  const overrides = readContentRecordMap();
  const unpublishedSet = new Set(readUnpublishedDefaultIds());
  const mergedMap = new Map<string, KgFlashcardItem>();

  for (const baseCard of [
    ...KG_DEFAULT_FLASHCARDS,
    ...KG_PHASE2_FLASHCARDS,
    ...KG_PHASE3_GK_FLASHCARDS,
    ...KG_PHASE4_COMPUTER_FLASHCARDS,
    ...KG_PHASE5_GOOD_HABITS_FLASHCARDS,
    ...KG_EXPANSION_FLASHCARDS,
    ...KG_NURSERY_FULL_YEAR_FLASHCARDS,
    ...KG_LKG_FULL_YEAR_FLASHCARDS,
    ...KG_UKG_FULL_YEAR_FLASHCARDS,
  ]) {
    mergedMap.set(baseCard.id, {
      ...baseCard,
      published: unpublishedSet.has(baseCard.id) ? false : baseCard.published,
    });
  }

  for (const rec of Object.values(overrides)) {
    if (!rec || rec.itemType !== 'flashcard' || !rec.payload) continue;
    if (rec.deleted) {
      mergedMap.delete(rec.id);
      continue;
    }
    const cardPayload = rec.payload as KgFlashcardItem;
    mergedMap.set(rec.id, {
      ...cardPayload,
      id: rec.id,
      published: typeof rec.published === 'boolean' ? rec.published : cardPayload.published,
    });
  }

  return Array.from(mergedMap.values())
    .filter((card) => includeUnpublished || card.published)
    .sort((a, b) => a.orderIndex - b.orderIndex);
}

export function getMergedKgFlashcards(
  kgClass: KgClassLevel,
  subject: KgSubjectId,
  options?: { includeUnpublished?: boolean }
): KgFlashcardItem[] {
  return getAllMergedKgFlashcards(Boolean(options?.includeUnpublished)).filter(
    (card) => card.kgClass === kgClass && card.subject === subject
  );
}

export function getAllMergedKgLessons(includeUnpublished = false): KgLessonItem[] {
  const overrides = readContentRecordMap();
  const unpublishedSet = new Set(readUnpublishedDefaultIds());
  const mergedMap = new Map<string, KgLessonItem>();

  for (const baseLesson of [
    ...KG_DEFAULT_LESSONS,
    ...KG_PHASE2_LESSONS,
    ...KG_PHASE3_GK_LESSONS,
    ...KG_PHASE4_COMPUTER_LESSONS,
    ...KG_PHASE5_GOOD_HABITS_LESSONS,
    ...KG_EXPANSION_LESSONS,
    ...KG_NURSERY_FULL_YEAR_LESSONS,
    ...KG_LKG_FULL_YEAR_LESSONS,
    ...KG_UKG_FULL_YEAR_LESSONS,
  ]) {
    const enriched = ensureLessonHasTeachingGuide(baseLesson);
    mergedMap.set(enriched.id, {
      ...enriched,
      published: unpublishedSet.has(enriched.id) ? false : enriched.published,
    });
  }

  for (const rec of Object.values(overrides)) {
    if (!rec || rec.itemType !== 'lesson' || !rec.payload) continue;
    if (rec.deleted) {
      mergedMap.delete(rec.id);
      continue;
    }
    const lessonPayload = ensureLessonHasTeachingGuide(rec.payload as KgLessonItem);
    mergedMap.set(rec.id, {
      ...lessonPayload,
      id: rec.id,
      published: typeof rec.published === 'boolean' ? rec.published : lessonPayload.published,
    });
  }

  return Array.from(mergedMap.values())
    .filter((lesson) => includeUnpublished || lesson.published)
    .sort((a, b) => a.orderIndex - b.orderIndex);
}

export function getMergedKgLessons(
  kgClass: KgClassLevel,
  subject: KgSubjectId,
  options?: { includeUnpublished?: boolean }
): KgLessonItem[] {
  return getAllMergedKgLessons(Boolean(options?.includeUnpublished)).filter(
    (lesson) => lesson.kgClass === kgClass && lesson.subject === subject
  );
}

export function getAllMergedKgRhymes(includeUnpublished = false): KgRhymeItem[] {
  const overrides = readContentRecordMap();
  const unpublishedSet = new Set(readUnpublishedDefaultIds());
  const mergedMap = new Map<string, KgRhymeItem>();

  for (const baseRhyme of [...KG_PHASE3_RHYMES, ...KG_EXPANSION_RHYMES_V2]) {
    mergedMap.set(baseRhyme.id, {
      ...baseRhyme,
      published: unpublishedSet.has(baseRhyme.id) ? false : baseRhyme.published,
    });
  }

  for (const rec of Object.values(overrides)) {
    if (!rec || rec.itemType !== 'rhyme' || !rec.payload) continue;
    if (rec.deleted) {
      mergedMap.delete(rec.id);
      continue;
    }
    const rhymePayload = rec.payload as KgRhymeItem;
    mergedMap.set(rec.id, {
      ...rhymePayload,
      id: rec.id,
      published: typeof rec.published === 'boolean' ? rec.published : rhymePayload.published,
    });
  }

  return Array.from(mergedMap.values())
    .filter((r) => includeUnpublished || r.published)
    .sort((a, b) => a.orderIndex - b.orderIndex);
}

export function getMergedKgRhymes(
  kgClass: KgClassLevel,
  language?: KgLanguageCode,
  options?: { includeUnpublished?: boolean }
): KgRhymeItem[] {
  return getAllMergedKgRhymes(Boolean(options?.includeUnpublished)).filter(
    (r) => r.kgClass === kgClass && (!language || r.language === language)
  );
}

export function getAllMergedKgStories(includeUnpublished = false): KgPictureStoryItem[] {
  const overrides = readContentRecordMap();
  const unpublishedSet = new Set(readUnpublishedDefaultIds());
  const mergedMap = new Map<string, KgPictureStoryItem>();

  for (const baseStory of [...KG_PHASE3_STORIES, ...KG_EXPANSION_STORIES_V2]) {
    mergedMap.set(baseStory.id, {
      ...baseStory,
      published: unpublishedSet.has(baseStory.id) ? false : baseStory.published,
    });
  }

  for (const rec of Object.values(overrides)) {
    if (!rec || rec.itemType !== 'story' || !rec.payload) continue;
    if (rec.deleted) {
      mergedMap.delete(rec.id);
      continue;
    }
    const storyPayload = rec.payload as KgPictureStoryItem;
    mergedMap.set(rec.id, {
      ...storyPayload,
      id: rec.id,
      published: typeof rec.published === 'boolean' ? rec.published : storyPayload.published,
    });
  }

  return Array.from(mergedMap.values())
    .filter((s) => includeUnpublished || s.published)
    .sort((a, b) => a.orderIndex - b.orderIndex);
}

export function getMergedKgStories(
  kgClass: KgClassLevel,
  language?: KgLanguageCode,
  options?: { includeUnpublished?: boolean }
): KgPictureStoryItem[] {
  return getAllMergedKgStories(Boolean(options?.includeUnpublished)).filter(
    (s) => s.kgClass === kgClass && (!language || s.language === language)
  );
}

export function getAllMergedKgDrawingTemplates(
  includeUnpublished = false
): KgDrawingTemplateItem[] {
  const overrides = readContentRecordMap();
  const unpublishedSet = new Set(readUnpublishedDefaultIds());
  const mergedMap = new Map<string, KgDrawingTemplateItem>();

  for (const baseTemplate of [
    ...KG_PHASE4_DRAWING_TEMPLATES,
    ...KG_EXPANSION_DRAWING_TEMPLATES_V2,
  ]) {
    mergedMap.set(baseTemplate.id, {
      ...baseTemplate,
      published: unpublishedSet.has(baseTemplate.id) ? false : baseTemplate.published,
    });
  }

  for (const rec of Object.values(overrides)) {
    if (!rec || rec.itemType !== 'drawing_template' || !rec.payload) continue;
    if (rec.deleted) {
      mergedMap.delete(rec.id);
      continue;
    }
    const payload = rec.payload as KgDrawingTemplateItem;
    mergedMap.set(rec.id, {
      ...payload,
      id: rec.id,
      published: typeof rec.published === 'boolean' ? rec.published : payload.published,
    });
  }

  return Array.from(mergedMap.values())
    .filter((t) => includeUnpublished || t.published)
    .sort((a, b) => a.orderIndex - b.orderIndex);
}

export function getMergedKgDrawingTemplates(
  kgClass: KgClassLevel,
  options?: { includeUnpublished?: boolean }
): KgDrawingTemplateItem[] {
  return getAllMergedKgDrawingTemplates(Boolean(options?.includeUnpublished)).filter(
    (t) => t.kgClass === kgClass
  );
}

export function getAllMergedKgPuzzleActivities(
  includeUnpublished = false
): KgPuzzleActivityItem[] {
  const overrides = readContentRecordMap();
  const unpublishedSet = new Set(readUnpublishedDefaultIds());
  const mergedMap = new Map<string, KgPuzzleActivityItem>();

  for (const basePuzzle of [...KG_PHASE4_PUZZLE_ACTIVITIES, ...KG_EXPANSION_PUZZLES_V2]) {
    mergedMap.set(basePuzzle.id, {
      ...basePuzzle,
      published: unpublishedSet.has(basePuzzle.id) ? false : basePuzzle.published,
    });
  }

  for (const rec of Object.values(overrides)) {
    if (!rec || rec.itemType !== 'puzzle_activity' || !rec.payload) continue;
    if (rec.deleted) {
      mergedMap.delete(rec.id);
      continue;
    }
    const payload = rec.payload as KgPuzzleActivityItem;
    mergedMap.set(rec.id, {
      ...payload,
      id: rec.id,
      published: typeof rec.published === 'boolean' ? rec.published : payload.published,
    });
  }

  return Array.from(mergedMap.values())
    .filter((p) => includeUnpublished || p.published)
    .sort((a, b) => a.orderIndex - b.orderIndex);
}

export function getMergedKgPuzzleActivities(
  kgClass: KgClassLevel,
  options?: { includeUnpublished?: boolean }
): KgPuzzleActivityItem[] {
  return getAllMergedKgPuzzleActivities(Boolean(options?.includeUnpublished)).filter(
    (p) => p.kgClass === kgClass
  );
}

export type KgManagedQuestionItem = KgPracticeOrAssessmentQuestion & { published?: boolean };

function collectBuiltInQuestions(): KgManagedQuestionItem[] {
  const classes: KgClassLevel[] = ['Nursery', 'LKG', 'UKG'];
  const subjects: KgSubjectId[] = [
    'english',
    'english-phonics',
    'mathematics',
    'marathi',
    'hindi',
    'environmental-studies',
    'general-knowledge',
    'computer-basics',
    'good-habits',
  ];
  const all: KgManagedQuestionItem[] = [];
  for (const c of classes) {
    for (const s of subjects) {
      all.push(
        ...getPracticeAndAssessmentQuestions(c, s, 'practice'),
        ...getPracticeAndAssessmentQuestions(c, s, 'assessment'),
        ...getPhase2PracticeAndAssessmentQuestions(c, s, 'practice'),
        ...getPhase2PracticeAndAssessmentQuestions(c, s, 'assessment'),
        ...getPhase3GkPracticeAndAssessmentQuestions(c, s, 'practice'),
        ...getPhase3GkPracticeAndAssessmentQuestions(c, s, 'assessment'),
        ...getPhase4ComputerPracticeAndAssessmentQuestions(c, s),
        ...getPhase5GoodHabitsQuestions(c, s),
        ...getExpansionQuestions(c, s, 'practice'),
        ...getExpansionQuestions(c, s, 'assessment')
      );
    }
  }
  all.push(
    ...KG_NURSERY_FULL_YEAR_QUESTIONS,
    ...KG_LKG_FULL_YEAR_QUESTIONS,
    ...KG_UKG_FULL_YEAR_QUESTIONS
  );
  return all.map((q) => ({ ...q, published: true }));
}

export function getAllMergedKgQuestions(
  kind?: 'practice' | 'assessment',
  includeUnpublished = false
): KgManagedQuestionItem[] {
  const overrides = readContentRecordMap();
  const unpublishedSet = new Set(readUnpublishedDefaultIds());
  const mergedMap = new Map<string, KgManagedQuestionItem>();

  for (const baseQ of collectBuiltInQuestions()) {
    if (kind && baseQ.kind !== kind) continue;
    mergedMap.set(baseQ.id, {
      ...baseQ,
      published: unpublishedSet.has(baseQ.id) ? false : true,
    });
  }

  for (const rec of Object.values(overrides)) {
    if (
      !rec ||
      (rec.itemType !== 'practice_question' && rec.itemType !== 'assessment_question') ||
      !rec.payload
    ) {
      continue;
    }
    const payload = rec.payload as KgManagedQuestionItem;
    if (kind && payload.kind !== kind) continue;
    if (rec.deleted) {
      mergedMap.delete(rec.id);
      continue;
    }
    mergedMap.set(rec.id, {
      ...payload,
      id: rec.id,
      published: typeof rec.published === 'boolean' ? rec.published : payload.published !== false,
    });
  }

  return Array.from(mergedMap.values()).filter((q) => includeUnpublished || q.published !== false);
}

export function getMergedKgQuestions(
  kgClass: KgClassLevel,
  subject: KgSubjectId,
  kind?: 'practice' | 'assessment',
  options?: { includeUnpublished?: boolean }
): KgManagedQuestionItem[] {
  return getAllMergedKgQuestions(kind, Boolean(options?.includeUnpublished)).filter(
    (q) => q.kgClass === kgClass && q.subject === subject
  );
}

export function getAllMergedKgRevisionActivities(
  includeUnpublished = false
): KgRevisionActivityItem[] {
  const overrides = readContentRecordMap();
  const unpublishedSet = new Set(readUnpublishedDefaultIds());
  const mergedMap = new Map<string, KgRevisionActivityItem>();

  for (const baseItem of [
    ...KG_PHASE5_REVISION_ACTIVITIES,
    ...KG_EXPANSION_REVISION_ACTIVITIES_V2,
  ]) {
    mergedMap.set(baseItem.id, {
      ...baseItem,
      published: unpublishedSet.has(baseItem.id) ? false : baseItem.published,
    });
  }

  for (const rec of Object.values(overrides)) {
    if (!rec || rec.itemType !== 'revision_activity' || !rec.payload) continue;
    if (rec.deleted) {
      mergedMap.delete(rec.id);
      continue;
    }
    const payload = rec.payload as KgRevisionActivityItem;
    mergedMap.set(rec.id, {
      ...payload,
      id: rec.id,
      published: typeof rec.published === 'boolean' ? rec.published : payload.published,
    });
  }

  return Array.from(mergedMap.values())
    .filter((item) => includeUnpublished || item.published)
    .sort((a, b) => a.orderIndex - b.orderIndex);
}

export function getMergedKgRevisionActivities(
  kgClass: KgClassLevel,
  subject?: KgSubjectId,
  options?: { includeUnpublished?: boolean }
): KgRevisionActivityItem[] {
  return getAllMergedKgRevisionActivities(Boolean(options?.includeUnpublished)).filter(
    (item) => item.kgClass === kgClass && (!subject || item.subject === subject)
  );
}

export function getAllMergedKgFinalAssessmentItems(
  includeUnpublished = false
): KgFinalAssessmentItem[] {
  const overrides = readContentRecordMap();
  const unpublishedSet = new Set(readUnpublishedDefaultIds());
  const mergedMap = new Map<string, KgFinalAssessmentItem>();

  for (const baseItem of [
    ...KG_PHASE5_FINAL_ASSESSMENT_ITEMS,
    ...KG_EXPANSION_FINAL_ASSESSMENTS_V2,
  ]) {
    mergedMap.set(baseItem.id, {
      ...baseItem,
      published: unpublishedSet.has(baseItem.id) ? false : baseItem.published,
    });
  }

  for (const rec of Object.values(overrides)) {
    if (!rec || rec.itemType !== 'final_assessment_item' || !rec.payload) continue;
    if (rec.deleted) {
      mergedMap.delete(rec.id);
      continue;
    }
    const payload = rec.payload as KgFinalAssessmentItem;
    mergedMap.set(rec.id, {
      ...payload,
      id: rec.id,
      published: typeof rec.published === 'boolean' ? rec.published : payload.published,
    });
  }

  return Array.from(mergedMap.values())
    .filter((item) => includeUnpublished || item.published)
    .sort((a, b) => a.orderIndex - b.orderIndex);
}

export function getMergedKgFinalAssessmentItems(
  kgClass: KgClassLevel,
  subject?: KgSubjectId,
  options?: { includeUnpublished?: boolean }
): KgFinalAssessmentItem[] {
  return getAllMergedKgFinalAssessmentItems(Boolean(options?.includeUnpublished)).filter(
    (item) => item.kgClass === kgClass && (!subject || item.subject === subject)
  );
}

// ============================================================================
// FIRESTORE SYNC & ADMIN MUTATIONS
// ============================================================================

let lastSyncTimestamp = 0;

export async function syncKgCmsFromFirestore(options?: {
  includeUnpublished?: boolean;
  force?: boolean;
}): Promise<void> {
  const includeUnpublished = Boolean(options?.includeUnpublished);
  if (!options?.force && Date.now() - lastSyncTimestamp < 300_000) {
    return;
  }

  try {
    const picCollection = collection(db, 'kg_picture_library');
    const picQuery = includeUnpublished
      ? query(picCollection, limit(300))
      : query(picCollection, where('published', '==', true), limit(300));

    const contentCollection = collection(db, 'kg_learning_content');
    const contentQuery = includeUnpublished
      ? query(contentCollection, limit(300))
      : query(contentCollection, where('published', '==', true), limit(300));

    const [picSnap, contentSnap] = await Promise.all([
      getDocs(picQuery),
      getDocs(contentQuery),
    ]);

    const nextPics = { ...readPictureRecordMap() };
    picSnap.forEach((docSnap) => {
      const data = docSnap.data() as KgCmsPictureStoredRecord;
      if (data && data.id) {
        nextPics[data.id] = data;
      }
    });
    writePictureRecordMap(nextPics);

    const nextContent = { ...readContentRecordMap() };
    let manifestHiddenIds: string[] | null = null;
    contentSnap.forEach((docSnap) => {
      const raw = docSnap.data() as Record<string, unknown>;
      if (docSnap.id === UNPUBLISHED_MANIFEST_DOC_ID && Array.isArray(raw.hiddenDefaultIds)) {
        manifestHiddenIds = raw.hiddenDefaultIds.filter((v): v is string => typeof v === 'string');
        return;
      }
      const data = raw as unknown as KgCmsLearningStoredRecord;
      if (
        data &&
        data.id &&
        (data.itemType === 'flashcard' ||
          data.itemType === 'lesson' ||
          data.itemType === 'rhyme' ||
          data.itemType === 'story' ||
          data.itemType === 'drawing_template' ||
          data.itemType === 'puzzle_activity' ||
          data.itemType === 'practice_question' ||
          data.itemType === 'assessment_question' ||
          data.itemType === 'revision_activity' ||
          data.itemType === 'final_assessment_item')
      ) {
        nextContent[data.id] = data;
      }
    });
    writeContentRecordMap(nextContent);
    if (manifestHiddenIds) {
      writeUnpublishedDefaultIds(manifestHiddenIds);
    }

    lastSyncTimestamp = Date.now();
    notifyKgCmsSubscribers();
  } catch {
    // Non-fatal offline/local cache fallback: built-in library + local edits stay usable
  }
}

async function syncUnpublishedManifestToFirestore(hiddenIds: string[]): Promise<void> {
  if (!auth.currentUser) return;
  const now = new Date().toISOString();
  const payload = JSON.parse(
    JSON.stringify({
      id: UNPUBLISHED_MANIFEST_DOC_ID,
      itemType: 'manifest',
      kgClass: 'Nursery',
      subject: 'english',
      title: 'KG Unpublished Defaults Manifest',
      published: true,
      hiddenDefaultIds: hiddenIds.slice(0, 500),
      updatedAt: now,
      createdAt: now,
    })
  );
  await setDoc(doc(db, 'kg_learning_content', UNPUBLISHED_MANIFEST_DOC_ID), payload, { merge: true });
}

function sanitizeImageOrAudioUrl(value?: string, maxLen = 360_000): string | undefined {
  if (!value) return undefined;
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  if (trimmed.length > maxLen) {
    throw new Error('Uploaded media file exceeds the safe inline storage limit (please choose a smaller file).');
  }
  return trimmed;
}

export async function saveKgPictureAsset(asset: KgPictureAsset): Promise<{
  success: boolean;
  cloudSynced: boolean;
  error?: string;
}> {
  try {
    const safeCustomImageUrl = sanitizeImageOrAudioUrl(asset.customImageUrl, 360_000);
    const safeCustomAudioUrl = sanitizeImageOrAudioUrl(asset.customAudioUrl, 480_000);
    const safeMarathiAudioUrl = sanitizeImageOrAudioUrl(asset.marathiAudioUrl, 480_000);
    const safeHindiAudioUrl = sanitizeImageOrAudioUrl(asset.hindiAudioUrl, 480_000);

    const normalizedAsset: KgPictureAsset = {
      ...asset,
      id: asset.id.trim() || `pic-custom-${Date.now()}`,
      title: asset.title.trim() || asset.word.trim(),
      word: asset.word.trim(),
      marathiWord: asset.marathiWord?.trim() || undefined,
      hindiWord: asset.hindiWord?.trim() || undefined,
      altText: asset.altText.trim() || asset.word.trim(),
      ageTags: asset.ageTags.length > 0 ? asset.ageTags : ['Nursery', 'LKG', 'UKG'],
      tags: Array.isArray(asset.tags) ? asset.tags.slice(0, 15) : [],
      approved: Boolean(asset.approved),
      published: Boolean(asset.published),
      ...(safeCustomImageUrl ? { customImageUrl: safeCustomImageUrl } : { customImageUrl: undefined }),
      ...(safeCustomAudioUrl ? { customAudioUrl: safeCustomAudioUrl } : { customAudioUrl: undefined }),
      ...(safeMarathiAudioUrl ? { marathiAudioUrl: safeMarathiAudioUrl } : { marathiAudioUrl: undefined }),
      ...(safeHindiAudioUrl ? { hindiAudioUrl: safeHindiAudioUrl } : { hindiAudioUrl: undefined }),
    };

    const now = new Date().toISOString();
    const record: KgCmsPictureStoredRecord = {
      id: normalizedAsset.id,
      title: normalizedAsset.title,
      category: normalizedAsset.category,
      word: normalizedAsset.word,
      ageTags: normalizedAsset.ageTags,
      approved: normalizedAsset.approved,
      published: normalizedAsset.published,
      payload: normalizedAsset,
      updatedAt: now,
      createdAt: now,
    };

    const map = { ...readPictureRecordMap(), [record.id]: record };
    writePictureRecordMap(map);

    const hidden = new Set(readUnpublishedDefaultIds());
    if (normalizedAsset.published) {
      hidden.delete(normalizedAsset.id);
    } else {
      hidden.add(normalizedAsset.id);
    }
    const hiddenArr = Array.from(hidden);
    writeUnpublishedDefaultIds(hiddenArr);
    notifyKgCmsSubscribers();

    if (auth.currentUser) {
      try {
        const cleanDoc = JSON.parse(JSON.stringify(record));
        await setDoc(doc(db, 'kg_picture_library', record.id), cleanDoc, { merge: true });
        await syncUnpublishedManifestToFirestore(hiddenArr).catch(() => {});
        return { success: true, cloudSynced: true };
      } catch (err) {
        try {
          handleFirestoreError(err, OperationType.WRITE, `kg_picture_library/${record.id}`);
        } catch {
          // Local save succeeded; return notice cleanly
        }
        return {
          success: true,
          cloudSynced: false,
          error: 'Saved locally. Cloud Firestore sync requires an active signed-in Administrator session.',
        };
      }
    }

    return { success: true, cloudSynced: false };
  } catch (err) {
    return {
      success: false,
      cloudSynced: false,
      error: err instanceof Error ? err.message : 'Unable to save picture asset.',
    };
  }
}

export async function toggleKgPicturePublishState(
  pictureId: string,
  published: boolean
): Promise<{ success: boolean; cloudSynced: boolean; error?: string }> {
  const all = getMergedKgPictureLibrary({ includeUnpublished: true, includeUnapproved: true });
  const existing = all.find((p) => p.id === pictureId);
  if (!existing) {
    return { success: false, cloudSynced: false, error: 'Picture asset not found.' };
  }
  return saveKgPictureAsset({ ...existing, published });
}

export async function toggleKgPictureApprovalState(
  pictureId: string,
  approved: boolean
): Promise<{ success: boolean; cloudSynced: boolean; error?: string }> {
  const all = getMergedKgPictureLibrary({ includeUnpublished: true, includeUnapproved: true });
  const existing = all.find((p) => p.id === pictureId);
  if (!existing) {
    return { success: false, cloudSynced: false, error: 'Picture asset not found.' };
  }
  return saveKgPictureAsset({
    ...existing,
    approved,
    published: approved ? existing.published : false,
  });
}

export async function deleteKgPictureAsset(pictureId: string): Promise<{
  success: boolean;
  cloudSynced: boolean;
}> {
  const map = { ...readPictureRecordMap() };
  const isBuiltIn = KG_APPROVED_PICTURE_LIBRARY.some((p) => p.id === pictureId);
  if (isBuiltIn) {
    const existing = map[pictureId]?.payload || KG_APPROVED_PICTURE_LIBRARY.find((p) => p.id === pictureId)!;
    map[pictureId] = {
      id: pictureId,
      title: existing.title,
      category: existing.category,
      word: existing.word,
      ageTags: existing.ageTags,
      approved: false,
      published: false,
      deleted: true,
      payload: { ...existing, approved: false, published: false },
      updatedAt: new Date().toISOString(),
    };
  } else {
    delete map[pictureId];
  }
  writePictureRecordMap(map);
  notifyKgCmsSubscribers();

  if (auth.currentUser) {
    try {
      if (isBuiltIn) {
        await setDoc(doc(db, 'kg_picture_library', pictureId), JSON.parse(JSON.stringify(map[pictureId])));
      } else {
        await deleteDoc(doc(db, 'kg_picture_library', pictureId));
      }
      return { success: true, cloudSynced: true };
    } catch {
      return { success: true, cloudSynced: false };
    }
  }
  return { success: true, cloudSynced: false };
}

export async function saveKgFlashcard(card: KgFlashcardItem): Promise<{
  success: boolean;
  cloudSynced: boolean;
  error?: string;
}> {
  try {
    const safeCustomImageUrl = sanitizeImageOrAudioUrl(card.customImageUrl, 360_000);
    const safeCustomAudioUrl = sanitizeImageOrAudioUrl(card.customAudioUrl, 480_000);

    const normalized: KgFlashcardItem = {
      ...card,
      id: card.id.trim() || `fc-custom-${Date.now()}`,
      frontPrimary: card.frontPrimary.trim(),
      backTitle: card.backTitle.trim(),
      backSubtitle: card.backSubtitle.trim(),
      deckTitle: card.deckTitle.trim() || 'Custom Flashcard Deck',
      instruction: card.instruction.trim() || 'Look at the picture, listen, and flip the card!',
      audioText: card.audioText.trim() || card.backTitle.trim(),
      published: Boolean(card.published),
      ...(safeCustomImageUrl ? { customImageUrl: safeCustomImageUrl } : { customImageUrl: undefined }),
      ...(safeCustomAudioUrl ? { customAudioUrl: safeCustomAudioUrl } : { customAudioUrl: undefined }),
    };

    const now = new Date().toISOString();
    const record: KgCmsLearningStoredRecord = {
      id: normalized.id,
      itemType: 'flashcard',
      kgClass: normalized.kgClass,
      subject: normalized.subject,
      title: normalized.backTitle || normalized.frontPrimary,
      published: normalized.published,
      payload: normalized,
      updatedAt: now,
      createdAt: now,
    };

    const map = { ...readContentRecordMap(), [record.id]: record };
    writeContentRecordMap(map);

    const hidden = new Set(readUnpublishedDefaultIds());
    if (normalized.published) {
      hidden.delete(normalized.id);
    } else {
      hidden.add(normalized.id);
    }
    const hiddenArr = Array.from(hidden);
    writeUnpublishedDefaultIds(hiddenArr);
    notifyKgCmsSubscribers();

    if (auth.currentUser) {
      try {
        await setDoc(
          doc(db, 'kg_learning_content', record.id),
          JSON.parse(JSON.stringify(record)),
          { merge: true }
        );
        await syncUnpublishedManifestToFirestore(hiddenArr).catch(() => {});
        return { success: true, cloudSynced: true };
      } catch {
        return {
          success: true,
          cloudSynced: false,
          error: 'Saved locally. Sign in as Administrator to sync with Firestore.',
        };
      }
    }

    return { success: true, cloudSynced: false };
  } catch (err) {
    return {
      success: false,
      cloudSynced: false,
      error: err instanceof Error ? err.message : 'Unable to save flashcard.',
    };
  }
}

export async function saveKgLesson(lesson: KgLessonItem): Promise<{
  success: boolean;
  cloudSynced: boolean;
  error?: string;
}> {
  try {
    const safeCustomAudioUrl = sanitizeImageOrAudioUrl(lesson.customAudioUrl, 480_000);
    const normalized: KgLessonItem = {
      ...lesson,
      id: lesson.id.trim() || `les-custom-${Date.now()}`,
      title: lesson.title.trim(),
      subtitle: lesson.subtitle.trim(),
      objective: lesson.objective.trim(),
      audioNarration: lesson.audioNarration.trim() || lesson.title.trim(),
      published: Boolean(lesson.published),
      ...(safeCustomAudioUrl ? { customAudioUrl: safeCustomAudioUrl } : { customAudioUrl: undefined }),
    };

    const now = new Date().toISOString();
    const record: KgCmsLearningStoredRecord = {
      id: normalized.id,
      itemType: 'lesson',
      kgClass: normalized.kgClass,
      subject: normalized.subject,
      title: normalized.title,
      published: normalized.published,
      payload: normalized,
      updatedAt: now,
      createdAt: now,
    };

    const map = { ...readContentRecordMap(), [record.id]: record };
    writeContentRecordMap(map);

    const hidden = new Set(readUnpublishedDefaultIds());
    if (normalized.published) {
      hidden.delete(normalized.id);
    } else {
      hidden.add(normalized.id);
    }
    const hiddenArr = Array.from(hidden);
    writeUnpublishedDefaultIds(hiddenArr);
    notifyKgCmsSubscribers();

    if (auth.currentUser) {
      try {
        await setDoc(
          doc(db, 'kg_learning_content', record.id),
          JSON.parse(JSON.stringify(record)),
          { merge: true }
        );
        await syncUnpublishedManifestToFirestore(hiddenArr).catch(() => {});
        return { success: true, cloudSynced: true };
      } catch {
        return {
          success: true,
          cloudSynced: false,
          error: 'Saved locally. Sign in as Administrator to sync with Firestore.',
        };
      }
    }

    return { success: true, cloudSynced: false };
  } catch (err) {
    return {
      success: false,
      cloudSynced: false,
      error: err instanceof Error ? err.message : 'Unable to save lesson.',
    };
  }
}

export async function saveKgRhyme(rhyme: KgRhymeItem): Promise<{
  success: boolean;
  cloudSynced: boolean;
  error?: string;
}> {
  try {
    const safeCustomImageUrl = sanitizeImageOrAudioUrl(rhyme.customImageUrl, 360_000);
    const safeCustomAudioUrl = sanitizeImageOrAudioUrl(rhyme.customAudioUrl, 480_000);
    const cleanLines = (Array.isArray(rhyme.lines) ? rhyme.lines : [])
      .map((l) => l.trim())
      .filter(Boolean);
    const cleanPhonetics = (Array.isArray(rhyme.phoneticLines) ? rhyme.phoneticLines : [])
      .map((l) => l.trim())
      .filter(Boolean);

    const normalized: KgRhymeItem = {
      ...rhyme,
      id: rhyme.id.trim() || `rhyme-custom-${Date.now()}`,
      title: rhyme.title.trim(),
      subtitle: rhyme.subtitle.trim() || 'Joyful Kindergarten Rhyme',
      theme: rhyme.theme.trim() || 'Rhymes',
      lines: cleanLines,
      phoneticLines: cleanPhonetics.length > 0 ? cleanPhonetics : undefined,
      pictureId: rhyme.pictureId.trim() || 'pic-count-stars',
      published: Boolean(rhyme.published),
      ...(safeCustomImageUrl ? { customImageUrl: safeCustomImageUrl } : { customImageUrl: undefined }),
      ...(safeCustomAudioUrl ? { customAudioUrl: safeCustomAudioUrl } : { customAudioUrl: undefined }),
    };

    const now = new Date().toISOString();
    const record: KgCmsLearningStoredRecord = {
      id: normalized.id,
      itemType: 'rhyme',
      kgClass: normalized.kgClass,
      subject: 'rhymes',
      title: normalized.title,
      published: normalized.published,
      payload: normalized,
      updatedAt: now,
      createdAt: now,
    };

    const map = { ...readContentRecordMap(), [record.id]: record };
    writeContentRecordMap(map);

    const hidden = new Set(readUnpublishedDefaultIds());
    if (normalized.published) {
      hidden.delete(normalized.id);
    } else {
      hidden.add(normalized.id);
    }
    const hiddenArr = Array.from(hidden);
    writeUnpublishedDefaultIds(hiddenArr);
    notifyKgCmsSubscribers();

    if (auth.currentUser) {
      try {
        await setDoc(
          doc(db, 'kg_learning_content', record.id),
          JSON.parse(JSON.stringify(record)),
          { merge: true }
        );
        await syncUnpublishedManifestToFirestore(hiddenArr).catch(() => {});
        return { success: true, cloudSynced: true };
      } catch {
        return {
          success: true,
          cloudSynced: false,
          error: 'Saved locally. Sign in as Administrator to sync with Firestore.',
        };
      }
    }

    return { success: true, cloudSynced: false };
  } catch (err) {
    return {
      success: false,
      cloudSynced: false,
      error: err instanceof Error ? err.message : 'Unable to save rhyme.',
    };
  }
}

export async function saveKgStory(story: KgPictureStoryItem): Promise<{
  success: boolean;
  cloudSynced: boolean;
  error?: string;
}> {
  try {
    const safeHeroImageUrl = sanitizeImageOrAudioUrl(story.customImageUrl, 360_000);
    const safeFullAudioUrl = sanitizeImageOrAudioUrl(story.customAudioUrl, 480_000);
    const cleanPages = (Array.isArray(story.pages) ? story.pages : [])
      .map((p, idx) => {
        const safePageImage = sanitizeImageOrAudioUrl(p.customImageUrl, 360_000);
        const safePageAudio = sanitizeImageOrAudioUrl(p.customAudioUrl, 480_000);
        return {
          pageNumber: idx + 1,
          text: (p.text || '').trim(),
          phoneticText: p.phoneticText?.trim() || undefined,
          pictureId: (p.pictureId || '').trim() || story.heroPictureId || 'pic-story-sharing',
          ...(safePageImage ? { customImageUrl: safePageImage } : { customImageUrl: undefined }),
          ...(safePageAudio ? { customAudioUrl: safePageAudio } : { customAudioUrl: undefined }),
        };
      })
      .filter((p) => p.text.length > 0);

    const normalized: KgPictureStoryItem = {
      ...story,
      id: story.id.trim() || `story-custom-${Date.now()}`,
      title: story.title.trim(),
      topic: story.topic.trim() || 'Values & Nature',
      moralMessage: story.moralMessage.trim() || 'Kindness and honesty bring happiness!',
      heroPictureId: story.heroPictureId.trim() || cleanPages[0]?.pictureId || 'pic-story-sharing',
      pages: cleanPages,
      published: Boolean(story.published),
      ...(safeHeroImageUrl ? { customImageUrl: safeHeroImageUrl } : { customImageUrl: undefined }),
      ...(safeFullAudioUrl ? { customAudioUrl: safeFullAudioUrl } : { customAudioUrl: undefined }),
    };

    const now = new Date().toISOString();
    const record: KgCmsLearningStoredRecord = {
      id: normalized.id,
      itemType: 'story',
      kgClass: normalized.kgClass,
      subject: 'stories',
      title: normalized.title,
      published: normalized.published,
      payload: normalized,
      updatedAt: now,
      createdAt: now,
    };

    const map = { ...readContentRecordMap(), [record.id]: record };
    writeContentRecordMap(map);

    const hidden = new Set(readUnpublishedDefaultIds());
    if (normalized.published) {
      hidden.delete(normalized.id);
    } else {
      hidden.add(normalized.id);
    }
    const hiddenArr = Array.from(hidden);
    writeUnpublishedDefaultIds(hiddenArr);
    notifyKgCmsSubscribers();

    if (auth.currentUser) {
      try {
        await setDoc(
          doc(db, 'kg_learning_content', record.id),
          JSON.parse(JSON.stringify(record)),
          { merge: true }
        );
        await syncUnpublishedManifestToFirestore(hiddenArr).catch(() => {});
        return { success: true, cloudSynced: true };
      } catch {
        return {
          success: true,
          cloudSynced: false,
          error: 'Saved locally. Sign in as Administrator to sync with Firestore.',
        };
      }
    }

    return { success: true, cloudSynced: false };
  } catch (err) {
    return {
      success: false,
      cloudSynced: false,
      error: err instanceof Error ? err.message : 'Unable to save picture story.',
    };
  }
}

export async function saveKgDrawingTemplate(template: KgDrawingTemplateItem): Promise<{
  success: boolean;
  cloudSynced: boolean;
  error?: string;
}> {
  try {
    const safeCustomImageUrl = sanitizeImageOrAudioUrl(template.customImageUrl, 360_000);
    const normalized: KgDrawingTemplateItem = {
      ...template,
      id: template.id.trim() || `draw-custom-${Date.now()}`,
      title: template.title.trim(),
      titleHi: template.titleHi?.trim() || template.title.trim(),
      titleMr: template.titleMr?.trim() || template.title.trim(),
      instruction: template.instruction.trim() || 'Colour the drawing nicely!',
      instructionHi: template.instructionHi?.trim() || template.instruction.trim(),
      instructionMr: template.instructionMr?.trim() || template.instruction.trim(),
      emoji: template.emoji?.trim() || '🎨',
      published: Boolean(template.published),
      ...(safeCustomImageUrl ? { customImageUrl: safeCustomImageUrl } : { customImageUrl: undefined }),
    };

    const now = new Date().toISOString();
    const record: KgCmsLearningStoredRecord = {
      id: normalized.id,
      itemType: 'drawing_template',
      kgClass: normalized.kgClass,
      subject: 'drawing-colouring',
      title: normalized.title,
      published: normalized.published,
      payload: normalized,
      updatedAt: now,
      createdAt: now,
    };

    const map = { ...readContentRecordMap(), [record.id]: record };
    writeContentRecordMap(map);

    const hidden = new Set(readUnpublishedDefaultIds());
    if (normalized.published) {
      hidden.delete(normalized.id);
    } else {
      hidden.add(normalized.id);
    }
    const hiddenArr = Array.from(hidden);
    writeUnpublishedDefaultIds(hiddenArr);
    notifyKgCmsSubscribers();

    if (auth.currentUser) {
      try {
        await setDoc(
          doc(db, 'kg_learning_content', record.id),
          JSON.parse(JSON.stringify(record)),
          { merge: true }
        );
        await syncUnpublishedManifestToFirestore(hiddenArr).catch(() => {});
        return { success: true, cloudSynced: true };
      } catch {
        return {
          success: true,
          cloudSynced: false,
          error: 'Saved locally. Sign in as Administrator to sync with Firestore.',
        };
      }
    }
    return { success: true, cloudSynced: false };
  } catch (err) {
    return {
      success: false,
      cloudSynced: false,
      error: err instanceof Error ? err.message : 'Unable to save drawing template.',
    };
  }
}

export async function saveKgPuzzleActivity(puzzle: KgPuzzleActivityItem): Promise<{
  success: boolean;
  cloudSynced: boolean;
  error?: string;
}> {
  try {
    const normalized: KgPuzzleActivityItem = {
      ...puzzle,
      id: puzzle.id.trim() || `puz-custom-${Date.now()}`,
      title: puzzle.title.trim(),
      titleHi: puzzle.titleHi?.trim() || puzzle.title.trim(),
      titleMr: puzzle.titleMr?.trim() || puzzle.title.trim(),
      instruction: puzzle.instruction.trim() || 'Solve the brain puzzle!',
      instructionHi: puzzle.instructionHi?.trim() || puzzle.instruction.trim(),
      instructionMr: puzzle.instructionMr?.trim() || puzzle.instruction.trim(),
      emoji: puzzle.emoji?.trim() || '🧩',
      published: Boolean(puzzle.published),
    };

    const now = new Date().toISOString();
    const record: KgCmsLearningStoredRecord = {
      id: normalized.id,
      itemType: 'puzzle_activity',
      kgClass: normalized.kgClass,
      subject: 'puzzles-games',
      title: normalized.title,
      published: normalized.published,
      payload: normalized,
      updatedAt: now,
      createdAt: now,
    };

    const map = { ...readContentRecordMap(), [record.id]: record };
    writeContentRecordMap(map);

    const hidden = new Set(readUnpublishedDefaultIds());
    if (normalized.published) {
      hidden.delete(normalized.id);
    } else {
      hidden.add(normalized.id);
    }
    const hiddenArr = Array.from(hidden);
    writeUnpublishedDefaultIds(hiddenArr);
    notifyKgCmsSubscribers();

    if (auth.currentUser) {
      try {
        await setDoc(
          doc(db, 'kg_learning_content', record.id),
          JSON.parse(JSON.stringify(record)),
          { merge: true }
        );
        await syncUnpublishedManifestToFirestore(hiddenArr).catch(() => {});
        return { success: true, cloudSynced: true };
      } catch {
        return {
          success: true,
          cloudSynced: false,
          error: 'Saved locally. Sign in as Administrator to sync with Firestore.',
        };
      }
    }
    return { success: true, cloudSynced: false };
  } catch (err) {
    return {
      success: false,
      cloudSynced: false,
      error: err instanceof Error ? err.message : 'Unable to save puzzle activity.',
    };
  }
}

export async function saveKgQuestion(question: KgManagedQuestionItem): Promise<{
  success: boolean;
  cloudSynced: boolean;
  error?: string;
}> {
  try {
    const normalized: KgManagedQuestionItem = {
      ...question,
      id: question.id.trim() || `${question.kind === 'assessment' ? 'aq' : 'pq'}-custom-${Date.now()}`,
      prompt: question.prompt.trim(),
      audioText: question.audioText?.trim() || question.prompt.trim(),
      encouragement: question.encouragement?.trim() || 'Great job!',
      published: question.published !== false,
    };

    const itemType: KgCmsLearningItemType =
      normalized.kind === 'assessment' ? 'assessment_question' : 'practice_question';
    const now = new Date().toISOString();
    const record: KgCmsLearningStoredRecord = {
      id: normalized.id,
      itemType,
      kgClass: normalized.kgClass,
      subject: normalized.subject,
      title: normalized.prompt.slice(0, 140),
      published: Boolean(normalized.published),
      payload: normalized,
      updatedAt: now,
      createdAt: now,
    };

    const map = { ...readContentRecordMap(), [record.id]: record };
    writeContentRecordMap(map);

    const hidden = new Set(readUnpublishedDefaultIds());
    if (normalized.published) {
      hidden.delete(normalized.id);
    } else {
      hidden.add(normalized.id);
    }
    const hiddenArr = Array.from(hidden);
    writeUnpublishedDefaultIds(hiddenArr);
    notifyKgCmsSubscribers();

    if (auth.currentUser) {
      try {
        await setDoc(
          doc(db, 'kg_learning_content', record.id),
          JSON.parse(JSON.stringify(record)),
          { merge: true }
        );
        await syncUnpublishedManifestToFirestore(hiddenArr).catch(() => {});
        return { success: true, cloudSynced: true };
      } catch {
        return {
          success: true,
          cloudSynced: false,
          error: 'Saved locally. Sign in as Administrator to sync with Firestore.',
        };
      }
    }
    return { success: true, cloudSynced: false };
  } catch (err) {
    return {
      success: false,
      cloudSynced: false,
      error: err instanceof Error ? err.message : 'Unable to save question.',
    };
  }
}

export async function saveKgRevisionActivity(item: KgRevisionActivityItem): Promise<{
  success: boolean;
  cloudSynced: boolean;
  error?: string;
}> {
  try {
    const safeCustomAudioUrl = sanitizeImageOrAudioUrl(item.customAudioUrl, 480_000);
    const normalized: KgRevisionActivityItem = {
      ...item,
      id: item.id.trim() || `rev-custom-${Date.now()}`,
      title: item.title.trim() || 'Revision Challenge',
      prompt: item.prompt.trim(),
      audioText: item.audioText?.trim() || item.prompt.trim(),
      encouragement: item.encouragement?.trim() || 'Great revision effort!',
      published: Boolean(item.published),
      ...(safeCustomAudioUrl ? { customAudioUrl: safeCustomAudioUrl } : { customAudioUrl: undefined }),
    };

    const now = new Date().toISOString();
    const record: KgCmsLearningStoredRecord = {
      id: normalized.id,
      itemType: 'revision_activity',
      kgClass: normalized.kgClass,
      subject: normalized.subject,
      title: normalized.title.slice(0, 140),
      published: normalized.published,
      payload: normalized,
      updatedAt: now,
      createdAt: now,
    };

    const map = { ...readContentRecordMap(), [record.id]: record };
    writeContentRecordMap(map);

    const hidden = new Set(readUnpublishedDefaultIds());
    if (normalized.published) {
      hidden.delete(normalized.id);
    } else {
      hidden.add(normalized.id);
    }
    const hiddenArr = Array.from(hidden);
    writeUnpublishedDefaultIds(hiddenArr);
    notifyKgCmsSubscribers();

    if (auth.currentUser) {
      try {
        await setDoc(
          doc(db, 'kg_learning_content', record.id),
          JSON.parse(JSON.stringify(record)),
          { merge: true }
        );
        await syncUnpublishedManifestToFirestore(hiddenArr).catch(() => {});
        return { success: true, cloudSynced: true };
      } catch {
        return {
          success: true,
          cloudSynced: false,
          error: 'Saved locally. Sign in as Administrator to sync with Firestore.',
        };
      }
    }
    return { success: true, cloudSynced: false };
  } catch (err) {
    return {
      success: false,
      cloudSynced: false,
      error: err instanceof Error ? err.message : 'Unable to save revision activity.',
    };
  }
}

export async function saveKgFinalAssessmentItem(item: KgFinalAssessmentItem): Promise<{
  success: boolean;
  cloudSynced: boolean;
  error?: string;
}> {
  try {
    const safeCustomAudioUrl = sanitizeImageOrAudioUrl(item.customAudioUrl, 480_000);
    const normalized: KgFinalAssessmentItem = {
      ...item,
      id: item.id.trim() || `fa-custom-${Date.now()}`,
      title: item.title.trim() || 'Final Assessment Challenge',
      prompt: item.prompt.trim(),
      audioText: item.audioText?.trim() || item.prompt.trim(),
      encouragement: item.encouragement?.trim() || 'Well done!',
      published: Boolean(item.published),
      ...(safeCustomAudioUrl ? { customAudioUrl: safeCustomAudioUrl } : { customAudioUrl: undefined }),
    };

    const now = new Date().toISOString();
    const record: KgCmsLearningStoredRecord = {
      id: normalized.id,
      itemType: 'final_assessment_item',
      kgClass: normalized.kgClass,
      subject: normalized.subject,
      title: normalized.title.slice(0, 140),
      published: normalized.published,
      payload: normalized,
      updatedAt: now,
      createdAt: now,
    };

    const map = { ...readContentRecordMap(), [record.id]: record };
    writeContentRecordMap(map);

    const hidden = new Set(readUnpublishedDefaultIds());
    if (normalized.published) {
      hidden.delete(normalized.id);
    } else {
      hidden.add(normalized.id);
    }
    const hiddenArr = Array.from(hidden);
    writeUnpublishedDefaultIds(hiddenArr);
    notifyKgCmsSubscribers();

    if (auth.currentUser) {
      try {
        await setDoc(
          doc(db, 'kg_learning_content', record.id),
          JSON.parse(JSON.stringify(record)),
          { merge: true }
        );
        await syncUnpublishedManifestToFirestore(hiddenArr).catch(() => {});
        return { success: true, cloudSynced: true };
      } catch {
        return {
          success: true,
          cloudSynced: false,
          error: 'Saved locally. Sign in as Administrator to sync with Firestore.',
        };
      }
    }
    return { success: true, cloudSynced: false };
  } catch (err) {
    return {
      success: false,
      cloudSynced: false,
      error: err instanceof Error ? err.message : 'Unable to save final assessment item.',
    };
  }
}

export async function toggleKgLearningItemPublishState(
  kind: KgCmsLearningItemType,
  id: string,
  published: boolean
): Promise<{ success: boolean; cloudSynced: boolean; error?: string }> {
  if (kind === 'flashcard') {
    const existing = getAllMergedKgFlashcards(true).find((c) => c.id === id);
    if (!existing) return { success: false, cloudSynced: false, error: 'Flashcard not found.' };
    return saveKgFlashcard({ ...existing, published });
  }
  if (kind === 'lesson') {
    const existing = getAllMergedKgLessons(true).find((l) => l.id === id);
    if (!existing) return { success: false, cloudSynced: false, error: 'Lesson not found.' };
    return saveKgLesson({ ...existing, published });
  }
  if (kind === 'rhyme') {
    const existing = getAllMergedKgRhymes(true).find((r) => r.id === id);
    if (!existing) return { success: false, cloudSynced: false, error: 'Rhyme not found.' };
    return saveKgRhyme({ ...existing, published });
  }
  if (kind === 'story') {
    const existing = getAllMergedKgStories(true).find((s) => s.id === id);
    if (!existing) return { success: false, cloudSynced: false, error: 'Story not found.' };
    return saveKgStory({ ...existing, published });
  }
  if (kind === 'drawing_template') {
    const existing = getAllMergedKgDrawingTemplates(true).find((d) => d.id === id);
    if (!existing) return { success: false, cloudSynced: false, error: 'Drawing template not found.' };
    return saveKgDrawingTemplate({ ...existing, published });
  }
  if (kind === 'puzzle_activity') {
    const existing = getAllMergedKgPuzzleActivities(true).find((p) => p.id === id);
    if (!existing) return { success: false, cloudSynced: false, error: 'Puzzle activity not found.' };
    return saveKgPuzzleActivity({ ...existing, published });
  }
  if (kind === 'revision_activity') {
    const existing = getAllMergedKgRevisionActivities(true).find((r) => r.id === id);
    if (!existing) return { success: false, cloudSynced: false, error: 'Revision activity not found.' };
    return saveKgRevisionActivity({ ...existing, published });
  }
  if (kind === 'final_assessment_item') {
    const existing = getAllMergedKgFinalAssessmentItems(true).find((f) => f.id === id);
    if (!existing) return { success: false, cloudSynced: false, error: 'Final assessment item not found.' };
    return saveKgFinalAssessmentItem({ ...existing, published });
  }
  const qKind = kind === 'assessment_question' ? 'assessment' : 'practice';
  const existingQ = getAllMergedKgQuestions(qKind, true).find((q) => q.id === id);
  if (!existingQ) return { success: false, cloudSynced: false, error: 'Question not found.' };
  return saveKgQuestion({ ...existingQ, published });
}

export async function deleteKgLearningItem(
  kind: KgCmsLearningItemType,
  id: string
): Promise<{ success: boolean; cloudSynced: boolean }> {
  const map = { ...readContentRecordMap() };
  const allBuiltInFlashcards = [
    ...KG_DEFAULT_FLASHCARDS,
    ...KG_PHASE2_FLASHCARDS,
    ...KG_PHASE3_GK_FLASHCARDS,
    ...KG_PHASE4_COMPUTER_FLASHCARDS,
    ...KG_PHASE5_GOOD_HABITS_FLASHCARDS,
    ...KG_EXPANSION_FLASHCARDS,
  ];
  const allBuiltInLessons = [
    ...KG_DEFAULT_LESSONS,
    ...KG_PHASE2_LESSONS,
    ...KG_PHASE3_GK_LESSONS,
    ...KG_PHASE4_COMPUTER_LESSONS,
    ...KG_PHASE5_GOOD_HABITS_LESSONS,
    ...KG_EXPANSION_LESSONS,
  ];
  const allBuiltInQuestions = collectBuiltInQuestions();

  const isBuiltIn =
    kind === 'flashcard'
      ? allBuiltInFlashcards.some((c) => c.id === id)
      : kind === 'lesson'
      ? allBuiltInLessons.some((l) => l.id === id)
      : kind === 'rhyme'
      ? KG_PHASE3_RHYMES.some((r) => r.id === id)
      : kind === 'story'
      ? KG_PHASE3_STORIES.some((s) => s.id === id)
      : kind === 'drawing_template'
      ? KG_PHASE4_DRAWING_TEMPLATES.some((d) => d.id === id)
      : kind === 'puzzle_activity'
      ? KG_PHASE4_PUZZLE_ACTIVITIES.some((p) => p.id === id)
      : kind === 'revision_activity'
      ? KG_PHASE5_REVISION_ACTIVITIES.some((r) => r.id === id)
      : kind === 'final_assessment_item'
      ? KG_PHASE5_FINAL_ASSESSMENT_ITEMS.some((f) => f.id === id)
      : allBuiltInQuestions.some((q) => q.id === id);

  if (isBuiltIn) {
    let fallbackItem: KgCmsLearningStoredRecord['payload'];
    let fallbackClass: KgClassLevel = 'Nursery';
    let itemSubject: KgSubjectId = 'english';
    let itemTitle = 'KG Item';

    if (kind === 'flashcard') {
      const f = allBuiltInFlashcards.find((c) => c.id === id)!;
      fallbackItem = { ...f, published: false };
      fallbackClass = f.kgClass;
      itemSubject = f.subject;
      itemTitle = f.backTitle;
    } else if (kind === 'lesson') {
      const l = allBuiltInLessons.find((c) => c.id === id)!;
      fallbackItem = { ...l, published: false };
      fallbackClass = l.kgClass;
      itemSubject = l.subject;
      itemTitle = l.title;
    } else if (kind === 'rhyme') {
      const r = KG_PHASE3_RHYMES.find((c) => c.id === id)!;
      fallbackItem = { ...r, published: false };
      fallbackClass = r.kgClass;
      itemSubject = 'rhymes';
      itemTitle = r.title;
    } else if (kind === 'story') {
      const s = KG_PHASE3_STORIES.find((c) => c.id === id)!;
      fallbackItem = { ...s, published: false };
      fallbackClass = s.kgClass;
      itemSubject = 'stories';
      itemTitle = s.title;
    } else if (kind === 'drawing_template') {
      const d = KG_PHASE4_DRAWING_TEMPLATES.find((c) => c.id === id)!;
      fallbackItem = { ...d, published: false };
      fallbackClass = d.kgClass;
      itemSubject = 'drawing-colouring';
      itemTitle = d.title;
    } else if (kind === 'puzzle_activity') {
      const p = KG_PHASE4_PUZZLE_ACTIVITIES.find((c) => c.id === id)!;
      fallbackItem = { ...p, published: false };
      fallbackClass = p.kgClass;
      itemSubject = 'puzzles-games';
      itemTitle = p.title;
    } else if (kind === 'revision_activity') {
      const r = KG_PHASE5_REVISION_ACTIVITIES.find((c) => c.id === id)!;
      fallbackItem = { ...r, published: false };
      fallbackClass = r.kgClass;
      itemSubject = r.subject;
      itemTitle = r.title;
    } else if (kind === 'final_assessment_item') {
      const f = KG_PHASE5_FINAL_ASSESSMENT_ITEMS.find((c) => c.id === id)!;
      fallbackItem = { ...f, published: false };
      fallbackClass = f.kgClass;
      itemSubject = f.subject;
      itemTitle = f.title;
    } else {
      const q = allBuiltInQuestions.find((c) => c.id === id)!;
      fallbackItem = { ...q, published: false };
      fallbackClass = q.kgClass;
      itemSubject = q.subject;
      itemTitle = q.prompt.slice(0, 140);
    }

    map[id] = {
      id,
      itemType: kind,
      kgClass: fallbackClass,
      subject: itemSubject,
      title: itemTitle,
      published: false,
      deleted: true,
      payload: fallbackItem,
      updatedAt: new Date().toISOString(),
    };
  } else {
    delete map[id];
  }

  writeContentRecordMap(map);
  notifyKgCmsSubscribers();

  if (auth.currentUser) {
    try {
      if (isBuiltIn) {
        await setDoc(doc(db, 'kg_learning_content', id), JSON.parse(JSON.stringify(map[id])));
      } else {
        await deleteDoc(doc(db, 'kg_learning_content', id));
      }
      return { success: true, cloudSynced: true };
    } catch {
      return { success: true, cloudSynced: false };
    }
  }
  return { success: true, cloudSynced: false };
}

// ============================================================================
// SAFE CLIENT-SIDE MEDIA UPLOAD & COMPRESSION HELPERS (NO PAID EXTERNAL API)
// ============================================================================

export async function compressKgImageFileToDataUrl(
  file: File
): Promise<{ dataUrl?: string; error?: string }> {
  if (!file.type.startsWith('image/')) {
    return { error: 'Please select a valid image file (PNG, JPG, WebP, or SVG).' };
  }

  if (file.type === 'image/svg+xml') {
    if (file.size > 120_000) {
      return { error: 'SVG file is too large (max 120 KB).' };
    }
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve({ dataUrl: String(reader.result || '') });
      reader.onerror = () => resolve({ error: 'Unable to read SVG image file.' });
      reader.readAsDataURL(file);
    });
  }

  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        try {
          const maxDim = 480;
          const ratio = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
          const targetW = Math.max(64, Math.round(img.width * ratio));
          const targetH = Math.max(64, Math.round(img.height * ratio));
          const canvas = document.createElement('canvas');
          canvas.width = targetW;
          canvas.height = targetH;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve({ error: 'Image compression canvas unavailable in this browser.' });
            return;
          }
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, targetW, targetH);
          ctx.drawImage(img, 0, 0, targetW, targetH);

          const webpUrl = canvas.toDataURL('image/webp', 0.82);
          const chosen = webpUrl.length <= 280_000 ? webpUrl : canvas.toDataURL('image/jpeg', 0.72);
          if (chosen.length > 340_000) {
            resolve({ error: 'Image remains too large after compression. Please use a smaller photo.' });
            return;
          }
          resolve({ dataUrl: chosen });
        } catch {
          resolve({ error: 'Unable to process image file.' });
        }
      };
      img.onerror = () => resolve({ error: 'Invalid image file.' });
      img.src = String(reader.result || '');
    };
    reader.onerror = () => resolve({ error: 'Unable to read image file.' });
    reader.readAsDataURL(file);
  });
}

export async function readKgAudioFileToDataUrl(
  file: File
): Promise<{ dataUrl?: string; error?: string }> {
  if (!file.type.startsWith('audio/')) {
    return { error: 'Please select a valid audio file (MP3, WAV, OGG, or M4A).' };
  }
  if (file.size > 320_000) {
    return { error: 'Audio clip is too large (max 320 KB). Short spoken clips (~2–6 seconds) work best!' };
  }
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      if (result.length > 460_000) {
        resolve({ error: 'Encoded audio clip exceeds storage limit. Please trim to a shorter clip.' });
        return;
      }
      resolve({ dataUrl: result });
    };
    reader.onerror = () => resolve({ error: 'Unable to read audio file.' });
    reader.readAsDataURL(file);
  });
}
