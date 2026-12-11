import { ClassLevel, EducationBoard } from '../../types';
import type { InstructionMedium } from '../../types/lessonPlanner';
import { ALL_10_CLASSES } from '../classCurriculumConfig';
import { isVerifiedSyllabusPipelineEnabled } from '../verifiedSyllabus/syllabusFeatureFlags';
import type { OnlineWorksheet } from './types';
import { buildAll23NewWorksheetsForClass } from './builders/worksheetFactory';

export * from './types';

type PairKey = '1_2' | '3_4' | '5_6' | '7_8' | '9_10';

const classPairSeedCache = new Map<string, OnlineWorksheet[]>();
const expandedClassCache = new Map<string, OnlineWorksheet[]>();
const seedInFlight = new Map<string, Promise<OnlineWorksheet[]>>();

function getPairKey(cNum: number): PairKey {
  if (cNum <= 2) return '1_2';
  if (cNum <= 4) return '3_4';
  if (cNum <= 6) return '5_6';
  if (cNum <= 8) return '7_8';
  return '9_10';
}

const WORKSHEET_PAIR_LOADERS: Record<EducationBoard, Record<PairKey, () => Promise<OnlineWorksheet[]>>> = {
  Maharashtra: {
    '1_2': () => import('./mhC1C2').then((m) => m.buildMhC1C2NewWorksheets()),
    '3_4': () => import('./mhC3C4').then((m) => m.buildMhC3C4NewWorksheets()),
    '5_6': () => import('./mhC5C6').then((m) => m.buildMhC5C6NewWorksheets()),
    '7_8': () => import('./mhC7C8').then((m) => m.buildMhC7C8NewWorksheets()),
    '9_10': () => import('./mhC9C10').then((m) => m.buildMhC9C10NewWorksheets()),
  },
  CBSE: {
    '1_2': () => import('./cbseC1C2').then((m) => m.buildCbseC1C2NewWorksheets()),
    '3_4': () => import('./cbseC3C4').then((m) => m.buildCbseC3C4NewWorksheets()),
    '5_6': () => import('./cbseC5C6').then((m) => m.buildCbseC5C6NewWorksheets()),
    '7_8': () => import('./cbseC7C8').then((m) => m.buildCbseC7C8NewWorksheets()),
    '9_10': () => import('./cbseC9C10').then((m) => m.buildCbseC9C10NewWorksheets()),
  },
  ICSE: {
    '1_2': () => import('./icseC1C2').then((m) => m.buildIcseC1C2NewWorksheets()),
    '3_4': () => import('./icseC3C4').then((m) => m.buildIcseC3C4NewWorksheets()),
    '5_6': () => import('./icseC5C6').then((m) => m.buildIcseC5C6NewWorksheets()),
    '7_8': () => import('./icseC7C8').then((m) => m.buildIcseC7C8NewWorksheets()),
    '9_10': () => import('./icseC9C10').then((m) => m.buildIcseC9C10NewWorksheets()),
  },
};

function normalizeBoard(board: EducationBoard = 'Maharashtra'): EducationBoard {
  return board === 'CBSE' ? 'CBSE' : board === 'ICSE' ? 'ICSE' : 'Maharashtra';
}

export function isWorksheetSeedLoadedForClass(
  classLevel: string,
  board: EducationBoard = 'Maharashtra'
): boolean {
  const normalizedBoard = normalizeBoard(board);
  const cNum = parseInt(String(classLevel).replace('Class ', ''), 10) || 1;
  const cacheKey = `${normalizedBoard}__${getPairKey(cNum)}`;
  return classPairSeedCache.has(cacheKey);
}

/**
 * Dynamically downloads ONLY the single board + class-pair worksheet seed chunk (~135 KB)
 * instead of loading all 15 files (2.2 MB) upfront.
 */
export async function preloadWorksheetsSeedForClass(
  classLevel: string,
  board: EducationBoard = 'Maharashtra'
): Promise<OnlineWorksheet[]> {
  const normalizedBoard = normalizeBoard(board);
  const cNum = parseInt(String(classLevel).replace('Class ', ''), 10) || 1;
  const pair = getPairKey(cNum);
  const cacheKey = `${normalizedBoard}__${pair}`;

  const cached = classPairSeedCache.get(cacheKey);
  if (cached) return cached;

  const existing = seedInFlight.get(cacheKey);
  if (existing) return existing;

  const promise = WORKSHEET_PAIR_LOADERS[normalizedBoard][pair]()
    .then((built) => {
      classPairSeedCache.set(cacheKey, built);
      // Clear any empty pre-load expanded cache entries for this board+pair so next read builds full sheets
      for (const k of Array.from(expandedClassCache.keys())) {
        if (k.includes(`__${normalizedBoard}__`)) {
          expandedClassCache.delete(k);
        }
      }
      seedInFlight.delete(cacheKey);
      return built;
    })
    .catch((err) => {
      seedInFlight.delete(cacheKey);
      throw err;
    });

  seedInFlight.set(cacheKey, promise);
  return promise;
}

export async function preloadAllWorksheetsSeeds(): Promise<void> {
  const boards: EducationBoard[] = ['Maharashtra', 'CBSE', 'ICSE'];
  const representativeClasses: ClassLevel[] = ['Class 1', 'Class 3', 'Class 5', 'Class 7', 'Class 9'];
  const tasks: Promise<unknown>[] = [];
  for (const b of boards) {
    for (const c of representativeClasses) {
      tasks.push(preloadWorksheetsSeedForClass(c, b));
    }
  }
  await Promise.all(tasks);
}

function getSeedPairWorksheets(board: EducationBoard, cNum: number): OnlineWorksheet[] {
  const pairKey = `${board}__${getPairKey(cNum)}`;
  return classPairSeedCache.get(pairKey) || [];
}

export function getNew23WorksheetsForClass(
  classLevel: string,
  board: EducationBoard = 'Maharashtra',
  medium?: InstructionMedium,
  useVerifiedPipelineOverride?: boolean
): OnlineWorksheet[] {
  const normalizedBoard = normalizeBoard(board);
  const cNum = parseInt(String(classLevel).replace('Class ', ''), 10) || 1;
  const safeClass = (`Class ${Math.min(10, Math.max(1, cNum))}`) as ClassLevel;
  const flagEnabled = isVerifiedSyllabusPipelineEnabled(useVerifiedPipelineOverride);
  const pairLoaded = isWorksheetSeedLoadedForClass(safeClass, normalizedBoard);
  const cacheKey = `${flagEnabled ? 'central' : 'legacy'}__${medium || 'default'}__${normalizedBoard}__${safeClass}`;

  const cached = expandedClassCache.get(cacheKey);
  if (cached && pairLoaded) return cached;

  const seedForClass = getSeedPairWorksheets(normalizedBoard, cNum).filter(
    (ws) => ws.board === normalizedBoard && ws.classLevel === safeClass
  );
  const fullClassSheets = buildAll23NewWorksheetsForClass(
    normalizedBoard,
    safeClass,
    seedForClass,
    medium,
    useVerifiedPipelineOverride
  );
  if (pairLoaded) {
    expandedClassCache.set(cacheKey, fullClassSheets);
  }
  return fullClassSheets;
}

export function getNew23WorksheetsForClassAndSubject(
  classLevel: string,
  subject: string,
  board: EducationBoard = 'Maharashtra',
  medium?: InstructionMedium,
  useVerifiedPipelineOverride?: boolean
): OnlineWorksheet[] {
  return getNew23WorksheetsForClass(
    classLevel,
    board,
    medium,
    useVerifiedPipelineOverride
  ).filter((ws) => ws.subject === subject);
}

let cachedAllNewWorksheets: OnlineWorksheet[] | null = null;

export function getAllNew690Worksheets(): OnlineWorksheet[] {
  if (!cachedAllNewWorksheets) {
    const all: OnlineWorksheet[] = [];
    for (const board of ['Maharashtra', 'CBSE', 'ICSE'] as const) {
      for (const cls of ALL_10_CLASSES) {
        all.push(...getNew23WorksheetsForClass(cls, board));
      }
    }
    cachedAllNewWorksheets = all;
  }
  return cachedAllNewWorksheets;
}

export async function getAllNew690WorksheetsAsync(): Promise<OnlineWorksheet[]> {
  await preloadAllWorksheetsSeeds();
  cachedAllNewWorksheets = null;
  return getAllNew690Worksheets();
}
