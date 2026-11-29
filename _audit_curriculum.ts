import { getSubjectsForClass } from './src/data/classCurriculumConfig';
import { getStudyMaterialChaptersIndex, getStudyMaterialForChapter } from './src/data/notes/studyMaterialsData';
import { getCentralSyllabusEntry } from './src/services/centralSyllabusService';
import type { ClassLevel, EducationBoard, SubjectName } from './src/types';
import type { InstructionMedium } from './src/types/lessonPlanner';

const BOARDS: EducationBoard[] = ['Maharashtra', 'CBSE', 'ICSE'];
const CLASSES: ClassLevel[] = [
  'Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5',
  'Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10',
];

const MEDIUMS_BY_BOARD: Record<EducationBoard, InstructionMedium[]> = {
  Maharashtra: ['English', 'Marathi', 'Hindi', 'Semi-English'],
  CBSE: ['English', 'Hindi'],
  ICSE: ['English'],
};

interface Anomaly {
  board: EducationBoard;
  classLevel: ClassLevel;
  subject: SubjectName;
  chapterNumber: number;
  chapterTitle: string;
  issue: string;
}

const anomalies: Anomaly[] = [];
let totalSlots = 0;
let totalChapters = 0;
let missingCentralEntrySlots = 0;
let nonVerifiedCentralSlots = 0;
let fakeVerifiedExercisesCount = 0;
let completeStatusCount = 0;

const byBoard: Record<string, { slots: number; chapters: number; verifiedCentral: number; unverifiedCentral: number; missingCentral: number; leaks: number }> = {};
const byBoardClass: Record<string, { slots: number; chapters: number; leaks: number }> = {};

for (const board of BOARDS) {
  byBoard[board] = { slots: 0, chapters: 0, verifiedCentral: 0, unverifiedCentral: 0, missingCentral: 0, leaks: 0 };
  for (const classLevel of CLASSES) {
    const cNum = parseInt(classLevel.replace('Class ', ''), 10);
    const bcKey = `${board} | ${classLevel}`;
    byBoardClass[bcKey] = { slots: 0, chapters: 0, leaks: 0 };

    const subjects = getSubjectsForClass(classLevel, board);
    for (const subject of subjects) {
      totalSlots++;
      byBoard[board].slots++;
      byBoardClass[bcKey].slots++;

      const central = getCentralSyllabusEntry(board, classLevel, subject);
      if (!central) {
        missingCentralEntrySlots++;
        byBoard[board].missingCentral++;
      } else if (central.verificationStatus === 'VERIFIED') {
        byBoard[board].verifiedCentral++;
      } else {
        nonVerifiedCentralSlots++;
        byBoard[board].unverifiedCentral++;
      }

      // Audit primary medium (English) first for notes & cross-domain leaks
      const idx = getStudyMaterialChaptersIndex(board, classLevel, subject, 'English');
      for (const chSummary of idx) {
        totalChapters++;
        byBoard[board].chapters++;
        byBoardClass[bcKey].chapters++;

        const mat = getStudyMaterialForChapter(board, classLevel, subject, chSummary.chapterNumber, 'English');
        if (!mat) continue;

        if (mat.completenessStatus === 'COMPLETE') completeStatusCount++;
        const verifiedExCount = (mat.textbookExerciseSolutions || []).filter(
          (s) => s.verificationStatus === 'VERIFIED_TEXTBOOK_ALIGNMENT'
        ).length;
        fakeVerifiedExercisesCount += verifiedExCount;

        const textBlob = [
          mat.chapterTitle,
          mat.overview,
          ...(mat.keyPoints || []),
          ...(mat.formulasAndRules || []),
          ...(mat.detailedExplanation || []),
          ...(mat.keyDefinitions || []).map((d) => `${d.term} ${d.meaning}`),
          ...(mat.solvedExamples || []).map((e) => `${e.prompt} ${e.solution}`),
        ].join('\n').toLowerCase();

        const titleLower = chSummary.chapterTitle.toLowerCase();
        const subjLower = String(subject).toLowerCase();

        const hasPhysicsOptics =
          textBlob.includes('snell') ||
          textBlob.includes('1/v − 1/u') ||
          textBlob.includes('dioptre') ||
          textBlob.includes('hypermetropia') ||
          textBlob.includes('g·m₁m₂') ||
          textBlob.includes('wave propagation');

        const hasBioAtpPhoto =
          textBlob.includes('38 atp') ||
          textBlob.includes('6co₂ + 6h₂o') ||
          textBlob.includes('mitochondria') ||
          textBlob.includes('krebs cycle');

        const isEvsPart2History =
          subjLower.includes('environmental') &&
          (titleLower.includes('part 2') || titleLower.includes('shivchatrapati') || titleLower.includes('what is history'));

        const isHistoryOrLangOrPrimaryEvs =
          isEvsPart2History ||
          subjLower.includes('history') ||
          subjLower.includes('civic') ||
          subjLower.includes('political') ||
          subjLower.includes('english') ||
          subjLower.includes('marathi') ||
          subjLower.includes('hindi') ||
          subjLower.includes('sanskrit') ||
          (subjLower.includes('environmental') && cNum <= 5);

        if (isEvsPart2History && hasBioAtpPhoto) {
          anomalies.push({
            board, classLevel, subject, chapterNumber: chSummary.chapterNumber, chapterTitle: chSummary.chapterTitle,
            issue: 'BIO_ATP_IN_HISTORY_EVS_PART2',
          });
          byBoard[board].leaks++;
          byBoardClass[bcKey].leaks++;
        } else if (hasPhysicsOptics && (cNum <= 6 || isHistoryOrLangOrPrimaryEvs)) {
          anomalies.push({
            board, classLevel, subject, chapterNumber: chSummary.chapterNumber, chapterTitle: chSummary.chapterTitle,
            issue: 'SECONDARY_PHYSICS_OPTICS_OR_GRAVITATION_LEAK',
          });
          byBoard[board].leaks++;
          byBoardClass[bcKey].leaks++;
        } else if (hasBioAtpPhoto && (cNum <= 5 || subjLower.includes('history') || subjLower.includes('geography'))) {
          anomalies.push({
            board, classLevel, subject, chapterNumber: chSummary.chapterNumber, chapterTitle: chSummary.chapterTitle,
            issue: 'SECONDARY_BIO_LEAK_IN_PRIMARY_OR_HUMANITIES',
          });
          byBoard[board].leaks++;
          byBoardClass[bcKey].leaks++;
        }
      }
    }
  }
}

console.log('=== BASELINE AUDIT SUMMARY ===');
console.log({
  totalSlots,
  totalChapters,
  missingCentralEntrySlots,
  nonVerifiedCentralSlots,
  completeStatusCount,
  fakeVerifiedExercisesCount,
  totalAnomaliesDetected: anomalies.length,
  mediumsPerBoard: Object.fromEntries(Object.entries(MEDIUMS_BY_BOARD).map(([b, m]) => [b, m.length])),
});
console.log('\n=== BY BOARD ===');
console.table(byBoard);
console.log('\n=== ANOMALIES BREAKDOWN ===');
const byIssue: Record<string, number> = {};
for (const a of anomalies) {
  byIssue[a.issue] = (byIssue[a.issue] || 0) + 1;
}
console.log(byIssue);
console.log('\n=== SAMPLE ANOMALIES (first 40) ===');
for (const a of anomalies.slice(0, 40)) {
  console.log(`${a.board} | ${a.classLevel} | ${a.subject} | Ch ${a.chapterNumber}: ${a.chapterTitle} => ${a.issue}`);
}
