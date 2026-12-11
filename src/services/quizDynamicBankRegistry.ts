import type { ClassLevel, EducationBoard, QuizQuestion, SubjectName } from '../types';
import { getSubjectsForClass } from '../data/classCurriculumConfig';
import {
  quizBankCache as cache,
  getLoadedPart1Getter,
  getLoadedPart2Getter,
  getLoadedPart3Getter,
  getLoadedPart4Getter,
  getLoadedCbseGetter,
  getLoadedIcseGetter,
  getLoadedLegacyClassQuestions,
} from './quizBankCacheStore';

export {
  getLoadedPart1Getter,
  getLoadedPart2Getter,
  getLoadedPart3Getter,
  getLoadedPart4Getter,
  getLoadedCbseGetter,
  getLoadedIcseGetter,
  getLoadedLegacyClassQuestions,
};

const PART1_SUBJECTS = new Set<SubjectName>([
  'Mathematics',
  'English',
  'Hindi',
  'Marathi',
  'Science',
  'General Knowledge',
  'Social Studies',
]);

const PART2_SUBJECTS = new Set<SubjectName>([
  'History',
  'Geography',
  'Computer Knowledge',
  'Logical Reasoning',
  'Environmental Studies',
  'Moral Education',
  'Vocabulary and Grammar',
]);

const PART3_SUBJECTS = new Set<SubjectName>([
  'Drawing and Creative Activities',
  'Physics',
  'Chemistry',
  'Biology',
  'Political Science',
  'Information Technology',
  'Environmental Education',
  'Physical Education',
  'Mathematics – Algebra',
  'Mathematics – Geometry',
]);

const PART4_SUBJECTS = new Set<SubjectName>([
  'Social Science',
  'History & Civics',
  'Computer Studies',
  'Computer Applications',
  'Economics',
  'Commercial Studies',
  'Sanskrit',
]);

const inFlight = new Map<string, Promise<unknown>>();

function runOnce<T>(key: string, loader: () => Promise<T>): Promise<T> {
  const existing = inFlight.get(key) as Promise<T> | undefined;
  if (existing) return existing;
  const p = loader().finally(() => {
    inFlight.delete(key);
  });
  inFlight.set(key, p);
  return p;
}

export async function loadQuizPart(part: 1 | 2 | 3 | 4): Promise<void> {
  if (part === 1) {
    if (cache.part1) return;
    await runOnce('part1', async () => {
      const m = await import('../data/questions/subject40BankPart1');
      cache.part1 = m.getPart1SubjectQuestions;
    });
  } else if (part === 2) {
    if (cache.part2) return;
    await runOnce('part2', async () => {
      const m = await import('../data/questions/subject40BankPart2');
      cache.part2 = m.getPart2SubjectQuestions;
    });
  } else if (part === 3) {
    if (cache.part3) return;
    await runOnce('part3', async () => {
      const m = await import('../data/questions/subject40BankPart3');
      cache.part3 = m.getPart3SubjectQuestions;
    });
  } else {
    if (cache.part4) return;
    await runOnce('part4', async () => {
      const m = await import('../data/questions/subject40BankPart4');
      cache.part4 = m.getPart4SubjectQuestions;
    });
  }
}

export async function loadBoardQuizBank(board: EducationBoard): Promise<void> {
  if (board === 'CBSE') {
    if (cache.cbse) return;
    await runOnce('cbse', async () => {
      const m = await import('../data/questions/cbseQuestionBank');
      cache.cbse = m.getCbseSubjectQuestions;
    });
  } else if (board === 'ICSE') {
    if (cache.icse) return;
    await runOnce('icse', async () => {
      const m = await import('../data/questions/icseQuestionBank');
      cache.icse = m.getIcseSubjectQuestions;
    });
  }
}

export async function loadLegacyClassPartition(classLevel: ClassLevel): Promise<QuizQuestion[]> {
  if (cache.legacyClass[classLevel]) return cache.legacyClass[classLevel]!;
  return runOnce(`legacy_${classLevel}`, async () => {
    let qs: QuizQuestion[] = [];
    if (classLevel === 'Class 2') {
      qs = (await import('../data/questions/class2')).CLASS_2_QUESTIONS;
    } else if (classLevel === 'Class 3') {
      qs = (await import('../data/questions/class3')).CLASS_3_QUESTIONS;
    } else if (classLevel === 'Class 4') {
      qs = (await import('../data/questions/class4')).CLASS_4_QUESTIONS;
    } else if (classLevel === 'Class 5') {
      qs = (await import('../data/questions/class5')).CLASS_5_QUESTIONS;
    } else if (classLevel === 'Class 6') {
      qs = (await import('../data/questions/class6')).CLASS_6_QUESTIONS;
    } else if (classLevel === 'Class 7') {
      qs = (await import('../data/questions/class7')).CLASS_7_QUESTIONS;
    } else if (classLevel === 'Class 8') {
      qs = (await import('../data/questions/class8')).CLASS_8_QUESTIONS;
    }
    cache.legacyClass[classLevel] = qs;
    return qs;
  });
}

/**
 * Determines which single subject part chunk (1..4) is needed for (board, classLevel, subject)
 * so opening a quiz downloads ONLY ~140-240 KB instead of the entire 2.0 MB question bank.
 */
function getRequiredPartsForSubject(
  board: EducationBoard,
  classLevel: ClassLevel,
  subject: SubjectName
): Array<1 | 2 | 3 | 4> {
  const cNum = parseInt(String(classLevel).replace('Class ', ''), 10) || 4;
  const parts = new Set<1 | 2 | 3 | 4>();

  if (subject === 'Computer Knowledge' && cNum <= 5) {
    parts.add(4);
  }
  if (board === 'CBSE' && subject === 'Science' && cNum <= 2) {
    parts.add(2);
    parts.add(1);
  }
  if (PART1_SUBJECTS.has(subject)) parts.add(1);
  if (PART2_SUBJECTS.has(subject)) parts.add(2);
  if (PART3_SUBJECTS.has(subject)) parts.add(3);
  if (PART4_SUBJECTS.has(subject)) parts.add(4);

  // Fallback for custom or additional subjects
  if (parts.size === 0) {
    parts.add(1);
    parts.add(2);
    parts.add(3);
    parts.add(4);
  }
  return Array.from(parts);
}

export async function preloadQuizBankSlice(
  board: EducationBoard,
  classLevel: ClassLevel,
  subject: SubjectName
): Promise<void> {
  const tasks: Promise<unknown>[] = [];
  if (board === 'CBSE' || board === 'ICSE') {
    tasks.push(loadBoardQuizBank(board));
  }
  for (const part of getRequiredPartsForSubject(board, classLevel, subject)) {
    tasks.push(loadQuizPart(part));
  }
  await Promise.all(tasks);
}

export async function preloadQuizBankForBoardClass(
  board: EducationBoard,
  classLevel: ClassLevel
): Promise<void> {
  const subjects = getSubjectsForClass(classLevel, board);
  const parts = new Set<1 | 2 | 3 | 4>();
  for (const s of subjects) {
    for (const p of getRequiredPartsForSubject(board, classLevel, s)) {
      parts.add(p);
    }
  }
  const tasks: Promise<unknown>[] = [];
  if (board === 'CBSE' || board === 'ICSE') {
    tasks.push(loadBoardQuizBank(board));
  }
  for (const p of parts) {
    tasks.push(loadQuizPart(p));
  }
  await Promise.all(tasks);
}

export async function preloadAllQuizBanks(): Promise<void> {
  await Promise.all([
    loadQuizPart(1),
    loadQuizPart(2),
    loadQuizPart(3),
    loadQuizPart(4),
    loadBoardQuizBank('CBSE'),
    loadBoardQuizBank('ICSE'),
  ]);
}
