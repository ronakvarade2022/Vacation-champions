import type { ClassLevel, QuizLevel, QuizQuestion, SubjectName } from '../types';
import type { RawQuizSpec } from '../data/questions/subject40BankPart1';

export type QuizPartGetterFn = (
  classLevel: ClassLevel,
  subject: SubjectName,
  level: QuizLevel
) => RawQuizSpec[] | null;

export type QuizBoardGetterFn = (
  classLevel: ClassLevel,
  subject: SubjectName,
  level: QuizLevel
) => RawQuizSpec[];

export interface QuizBankCacheState {
  part1?: QuizPartGetterFn;
  part2?: QuizPartGetterFn;
  part3?: QuizPartGetterFn;
  part4?: QuizPartGetterFn;
  cbse?: QuizBoardGetterFn;
  icse?: QuizBoardGetterFn;
  legacyClass: Partial<Record<ClassLevel, QuizQuestion[]>>;
}

const GLOBAL_CACHE_KEY = '__mszQuizBankCacheState_v1';

function getSharedQuizBankCache(): QuizBankCacheState {
  const g = globalThis as unknown as Record<string, QuizBankCacheState | undefined>;
  if (!g[GLOBAL_CACHE_KEY]) {
    g[GLOBAL_CACHE_KEY] = { legacyClass: {} };
  }
  return g[GLOBAL_CACHE_KEY]!;
}

export const quizBankCache: QuizBankCacheState = getSharedQuizBankCache();

export function getLoadedPart1Getter(): QuizPartGetterFn | undefined {
  return quizBankCache.part1;
}
export function getLoadedPart2Getter(): QuizPartGetterFn | undefined {
  return quizBankCache.part2;
}
export function getLoadedPart3Getter(): QuizPartGetterFn | undefined {
  return quizBankCache.part3;
}
export function getLoadedPart4Getter(): QuizPartGetterFn | undefined {
  return quizBankCache.part4;
}
export function getLoadedCbseGetter(): QuizBoardGetterFn | undefined {
  return quizBankCache.cbse;
}
export function getLoadedIcseGetter(): QuizBoardGetterFn | undefined {
  return quizBankCache.icse;
}
export function getLoadedLegacyClassQuestions(classLevel: ClassLevel): QuizQuestion[] {
  return quizBankCache.legacyClass[classLevel] || [];
}
