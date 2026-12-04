import { ClassLevel, EducationBoard, SubjectName } from '../types';

/**
 * Zero-Firestore-Write Local Store for the Free Study Material Library
 * Stores student Bookmarks, Recently Viewed Study Materials, and Revision Checklists
 * 100% locally in `localStorage` so daily student interactions generate 0 Firestore reads or writes.
 */

export interface StudyLibraryBookmarkItem {
  id: string;
  title: string;
  board: EducationBoard;
  classLevel: ClassLevel;
  subject: SubjectName | string;
  category: string;
  chapterNumber?: number;
  savedAt: string;
}

export interface StudyLibraryRecentItem {
  id: string;
  title: string;
  board: EducationBoard;
  classLevel: ClassLevel;
  subject: SubjectName | string;
  category: string;
  chapterNumber?: number;
  viewedAt: string;
}

const BOOKMARKS_KEY = 'msz_study_library_bookmarks_v1';
const RECENT_KEY = 'msz_study_library_recent_v1';
const CHECKLIST_KEY = 'msz_study_library_checklist_v1';
const MAX_RECENT_ITEMS = 25;

function readStorage<T>(key: string, fallback: T): T {
  try {
    if (typeof localStorage === 'undefined') return fallback;
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

export function getStudyLibraryBookmarks(): StudyLibraryBookmarkItem[] {
  const list = readStorage<StudyLibraryBookmarkItem[]>(BOOKMARKS_KEY, []);
  return Array.isArray(list) ? list : [];
}

export function isStudyLibraryItemBookmarked(id: string): boolean {
  return getStudyLibraryBookmarks().some((item) => item.id === id);
}

export function toggleStudyLibraryBookmark(
  item: Omit<StudyLibraryBookmarkItem, 'savedAt'>
): { bookmarked: boolean; bookmarks: StudyLibraryBookmarkItem[] } {
  const current = getStudyLibraryBookmarks();
  const exists = current.some((b) => b.id === item.id);
  const updated = exists
    ? current.filter((b) => b.id !== item.id)
    : [{ ...item, savedAt: new Date().toISOString() }, ...current].slice(0, 150);
  writeStorage(BOOKMARKS_KEY, updated);
  return { bookmarked: !exists, bookmarks: updated };
}

export function getStudyLibraryRecentItems(): StudyLibraryRecentItem[] {
  const list = readStorage<StudyLibraryRecentItem[]>(RECENT_KEY, []);
  return Array.isArray(list) ? list : [];
}

export function recordStudyLibraryRecentView(
  item: Omit<StudyLibraryRecentItem, 'viewedAt'>
): StudyLibraryRecentItem[] {
  const current = getStudyLibraryRecentItems().filter((r) => r.id !== item.id);
  const updated = [
    { ...item, viewedAt: new Date().toISOString() },
    ...current,
  ].slice(0, MAX_RECENT_ITEMS);
  writeStorage(RECENT_KEY, updated);
  return updated;
}

export function getStudyLibraryChecklistState(): Record<string, boolean> {
  const map = readStorage<Record<string, boolean>>(CHECKLIST_KEY, {});
  return map && typeof map === 'object' ? map : {};
}

export function toggleStudyLibraryChecklistItem(
  itemKey: string
): Record<string, boolean> {
  const current = getStudyLibraryChecklistState();
  const updated = {
    ...current,
    [itemKey]: !current[itemKey],
  };
  writeStorage(CHECKLIST_KEY, updated);
  return updated;
}

export interface ChapterTestLocalResult {
  testId: string;
  bestScore: number;
  totalQuestions: number;
  attempts: number;
  lastAttemptAt: string;
}

const CHAPTER_TESTS_KEY = 'msz_study_library_chapter_tests_v1';

export function getChapterTestLocalResults(): Record<string, ChapterTestLocalResult> {
  const map = readStorage<Record<string, ChapterTestLocalResult>>(CHAPTER_TESTS_KEY, {});
  return map && typeof map === 'object' ? map : {};
}

export function saveChapterTestLocalResult(
  testId: string,
  score: number,
  totalQuestions: number
): Record<string, ChapterTestLocalResult> {
  const current = getChapterTestLocalResults();
  const prev = current[testId];
  const updated: Record<string, ChapterTestLocalResult> = {
    ...current,
    [testId]: {
      testId,
      bestScore: prev ? Math.max(prev.bestScore, score) : score,
      totalQuestions,
      attempts: (prev?.attempts || 0) + 1,
      lastAttemptAt: new Date().toISOString(),
    },
  };
  writeStorage(CHAPTER_TESTS_KEY, updated);
  return updated;
}

export type ChapterWorkflowStepId =
  | 'study_chapter'
  | 'read_notes'
  | 'important_concepts'
  | 'textbook_solutions'
  | 'complete_class_notes'
  | 'additional_practice'
  | 'check_answer_key'
  | 'chapter_revision';

export const CHAPTER_WORKFLOW_STEPS: {
  id: ChapterWorkflowStepId;
  stepNum: number;
  label: string;
  shortLabel: string;
}[] = [
  { id: 'study_chapter', stepNum: 1, label: '1. Study the Chapter', shortLabel: 'Study Chapter' },
  { id: 'read_notes', stepNum: 2, label: '2. Read Chapter Notes', shortLabel: 'Read Notes' },
  { id: 'important_concepts', stepNum: 3, label: '3. Understand Important Concepts', shortLabel: 'Key Concepts' },
  { id: 'textbook_solutions', stepNum: 4, label: '4. Refer to Textbook Exercise Solutions', shortLabel: 'Textbook Solutions' },
  { id: 'complete_class_notes', stepNum: 5, label: '5. Complete Your Class Notes', shortLabel: 'Class Notebook' },
  { id: 'additional_practice', stepNum: 6, label: '6. Attempt Additional Practice', shortLabel: 'Practice Q&A' },
  { id: 'check_answer_key', stepNum: 7, label: '7. Check Answer Key', shortLabel: 'Check Answer Key' },
  { id: 'chapter_revision', stepNum: 8, label: '8. Complete Chapter Revision', shortLabel: 'Chapter Revision' },
];

const CHAPTER_WORKFLOW_KEY = 'msz_study_lib_chapter_workflow_v1';
const NOTEBOOK_WRITTEN_EX_KEY = 'msz_study_lib_notebook_written_v1';

export type ChapterWorkflowProgressMap = Record<
  string,
  Partial<Record<ChapterWorkflowStepId, boolean>>
>;

export function getChapterWorkflowProgressMap(): ChapterWorkflowProgressMap {
  const map = readStorage<ChapterWorkflowProgressMap>(CHAPTER_WORKFLOW_KEY, {});
  return map && typeof map === 'object' ? map : {};
}

export function toggleChapterWorkflowStep(
  chapterId: string,
  stepId: ChapterWorkflowStepId,
  forceValue?: boolean
): ChapterWorkflowProgressMap {
  const current = getChapterWorkflowProgressMap();
  const prevChapter = current[chapterId] || {};
  const nextVal = typeof forceValue === 'boolean' ? forceValue : !prevChapter[stepId];
  const updated: ChapterWorkflowProgressMap = {
    ...current,
    [chapterId]: {
      ...prevChapter,
      [stepId]: nextVal,
    },
  };
  writeStorage(CHAPTER_WORKFLOW_KEY, updated);
  return updated;
}

export function getNotebookWrittenItemsMap(): Record<string, boolean> {
  const map = readStorage<Record<string, boolean>>(NOTEBOOK_WRITTEN_EX_KEY, {});
  return map && typeof map === 'object' ? map : {};
}

export function toggleNotebookWrittenExerciseItem(
  exerciseId: string
): Record<string, boolean> {
  const current = getNotebookWrittenItemsMap();
  const updated = {
    ...current,
    [exerciseId]: !current[exerciseId],
  };
  writeStorage(NOTEBOOK_WRITTEN_EX_KEY, updated);
  return updated;
}

export interface ChapterLinkedVideoEntry {
  chapterKey: string;
  board: EducationBoard;
  classLevel: ClassLevel;
  subject: string;
  chapterNumber: number;
  videoUrl: string;
  title?: string;
  linkedByRole?: 'student' | 'teacher';
  linkedAt: string;
}

const CHAPTER_LINKED_VIDEOS_KEY = 'msz_classroom_linked_videos_v1';
export const CLASSROOM_VIDEO_UPDATED_EVENT = 'msz-classroom-video-updated';

export function buildClassroomChapterVideoKey(params: {
  board: EducationBoard;
  classLevel: ClassLevel;
  subject: SubjectName | string;
  chapterNumber: number;
}): string {
  const normSubj = String(params.subject || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '_');
  return `${params.board}__${params.classLevel}__${normSubj}__ch${Number(params.chapterNumber) || 1}`;
}

export function getChapterLinkedVideosMap(): Record<string, ChapterLinkedVideoEntry> {
  const map = readStorage<Record<string, ChapterLinkedVideoEntry>>(CHAPTER_LINKED_VIDEOS_KEY, {});
  return map && typeof map === 'object' ? map : {};
}

export function getChapterLinkedVideo(params: {
  board: EducationBoard;
  classLevel: ClassLevel;
  subject: SubjectName | string;
  chapterNumber: number;
}): ChapterLinkedVideoEntry | null {
  const key = buildClassroomChapterVideoKey(params);
  return getChapterLinkedVideosMap()[key] || null;
}

export function saveChapterLinkedVideo(params: {
  board: EducationBoard;
  classLevel: ClassLevel;
  subject: SubjectName | string;
  chapterNumber: number;
  videoUrl: string;
  title?: string;
  linkedByRole?: 'student' | 'teacher';
}): ChapterLinkedVideoEntry {
  const chapterKey = buildClassroomChapterVideoKey(params);
  const current = getChapterLinkedVideosMap();
  const entry: ChapterLinkedVideoEntry = {
    chapterKey,
    board: params.board,
    classLevel: params.classLevel,
    subject: String(params.subject || ''),
    chapterNumber: Number(params.chapterNumber) || 1,
    videoUrl: params.videoUrl.trim(),
    ...(params.title?.trim() ? { title: params.title.trim() } : {}),
    ...(params.linkedByRole ? { linkedByRole: params.linkedByRole } : {}),
    linkedAt: new Date().toISOString(),
  };
  writeStorage(CHAPTER_LINKED_VIDEOS_KEY, {
    ...current,
    [chapterKey]: entry,
  });
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent(CLASSROOM_VIDEO_UPDATED_EVENT, { detail: { chapterKey } })
    );
  }
  return entry;
}

export function removeChapterLinkedVideo(params: {
  board: EducationBoard;
  classLevel: ClassLevel;
  subject: SubjectName | string;
  chapterNumber: number;
}): void {
  const chapterKey = buildClassroomChapterVideoKey(params);
  const current = getChapterLinkedVideosMap();
  if (!(chapterKey in current)) return;
  const next = { ...current };
  delete next[chapterKey];
  writeStorage(CHAPTER_LINKED_VIDEOS_KEY, next);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent(CLASSROOM_VIDEO_UPDATED_EVENT, { detail: { chapterKey } })
    );
  }
}
