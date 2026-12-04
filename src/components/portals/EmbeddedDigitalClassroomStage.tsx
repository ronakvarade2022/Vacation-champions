import React, { useEffect, useMemo, useState } from 'react';
import type { ClassLevel, EducationBoard, SubjectName } from '../../types';
import type { InstructionMedium } from '../../types/lessonPlanner';
import { getSubjectsForClass } from '../../data/classCurriculumConfig';
import {
  getStudyMaterialChaptersIndex,
  getStudyMaterialForChapter,
} from '../../data/notes/studyMaterialsData';
import { getChapterPracticeTest } from '../../data/studyLibrary/chapterTestsData';
import { getExamPapersForSubject } from '../../data/studyLibrary/examPapersData';
import {
  getVideoLessonsForSubject,
  resolveEffectiveVideoLesson,
} from '../../data/studyLibrary/videoLessonsData';
import {
  loadPaginatedStudyLibraryItemsFromFirestore,
  type SpecialContentDocument,
  type StudyLibraryDynamicItemPayload,
  type StudyMedium,
} from '../../services/specialContentFirestoreService';
import {
  CLASSROOM_VIDEO_UPDATED_EVENT,
  getChapterLinkedVideo,
} from '../../utils/studyLibraryLocalStore';
import { buildMasterChapterSchema } from '../../utils/masterChapterAdapter';
import {
  DigitalClassroomChapterView,
  type ClassroomStepId,
} from '../DigitalClassroomChapterView';

export interface EmbeddedDigitalClassroomStageProps {
  board: EducationBoard;
  classLevel: ClassLevel;
  medium: InstructionMedium;
  portalRole: 'student' | 'teacher';
  initialSubject?: SubjectName;
  initialChapterNumber?: number;
  initialStep?: ClassroomStepId;
  onBackToDashboard: () => void;
  onOpenFullSnapSolve: (chapterContext?: string) => void;
  onNavigateTab: (tab: string, subject?: SubjectName) => void;
  onViewFullReport: () => void;
}

export const EmbeddedDigitalClassroomStage: React.FC<EmbeddedDigitalClassroomStageProps> = ({
  board,
  classLevel,
  medium,
  portalRole,
  initialSubject,
  initialChapterNumber,
  initialStep,
  onBackToDashboard,
  onOpenFullSnapSolve,
  onNavigateTab,
  onViewFullReport,
}) => {
  const subjects = useMemo(
    () => getSubjectsForClass(classLevel, board),
    [classLevel, board]
  );

  const [selectedSubject, setSelectedSubject] = useState<SubjectName>(
    initialSubject && subjects.includes(initialSubject)
      ? initialSubject
      : subjects[0] || 'English'
  );

  const effectiveSubject = subjects.includes(selectedSubject)
    ? selectedSubject
    : subjects[0] || 'English';

  const chaptersList = useMemo(
    () => getStudyMaterialChaptersIndex(board, classLevel, effectiveSubject, medium),
    [board, classLevel, effectiveSubject, medium]
  );

  const [selectedChapterNum, setSelectedChapterNum] = useState<number>(
    initialChapterNumber || chaptersList[0]?.chapterNumber || 1
  );

  const resolvedChapterNumber = chaptersList.some((c) => c.chapterNumber === selectedChapterNum)
    ? selectedChapterNum
    : chaptersList[0]?.chapterNumber || 1;

  const chapterSummary = chaptersList.find((c) => c.chapterNumber === resolvedChapterNumber);

  const [cmsVideoItems, setCmsVideoItems] = useState<
    SpecialContentDocument<StudyLibraryDynamicItemPayload>[]
  >([]);
  const [linkedVideoNonce, setLinkedVideoNonce] = useState<number>(0);

  useEffect(() => {
    let active = true;
    loadPaginatedStudyLibraryItemsFromFirestore({
      board,
      medium: (medium || 'English') as StudyMedium,
      classLevel,
      materialCategory: 'video',
      pageSize: 50,
    })
      .then((items) => {
        if (active) setCmsVideoItems(items);
      })
      .catch(() => {
        if (active) setCmsVideoItems([]);
      });
    return () => {
      active = false;
    };
  }, [board, medium, classLevel]);

  useEffect(() => {
    const handleVideoUpdated = () => setLinkedVideoNonce((n) => n + 1);
    window.addEventListener(CLASSROOM_VIDEO_UPDATED_EVENT, handleVideoUpdated);
    return () => {
      window.removeEventListener(CLASSROOM_VIDEO_UPDATED_EVENT, handleVideoUpdated);
    };
  }, []);

  const activeChapter = useMemo(
    () =>
      getStudyMaterialForChapter(
        board,
        classLevel,
        effectiveSubject,
        resolvedChapterNumber,
        medium
      ) || undefined,
    [board, classLevel, effectiveSubject, resolvedChapterNumber, medium]
  );

  const chapterTest = useMemo(
    () =>
      activeChapter
        ? getChapterPracticeTest(
            board,
            classLevel,
            effectiveSubject,
            activeChapter.chapterNumber,
            activeChapter.chapterTitle,
            medium
          )
        : null,
    [board, classLevel, effectiveSubject, activeChapter, medium]
  );

  const videoLessons = useMemo(
    () => getVideoLessonsForSubject(board, classLevel, effectiveSubject, medium),
    [board, classLevel, effectiveSubject, medium]
  );

  const baseVideoLesson = useMemo(() => {
    if (!activeChapter) return videoLessons[0] || null;
    return (
      videoLessons.find((v) => v.chapterNumber === activeChapter.chapterNumber) ||
      videoLessons[0] ||
      null
    );
  }, [videoLessons, activeChapter]);

  const activeVideoLesson = useMemo(() => {
    const chNum = activeChapter?.chapterNumber || resolvedChapterNumber;
    const linked = getChapterLinkedVideo({
      board,
      classLevel,
      subject: effectiveSubject,
      chapterNumber: chNum,
    });
    return resolveEffectiveVideoLesson({
      baseVideoLesson,
      cmsItems: cmsVideoItems,
      linkedVideo: linked,
      subject: effectiveSubject,
      chapterNumber: chNum,
    });
  }, [
    baseVideoLesson,
    cmsVideoItems,
    board,
    classLevel,
    effectiveSubject,
    activeChapter?.chapterNumber,
    resolvedChapterNumber,
    linkedVideoNonce,
  ]);

  const examPapersBundle = useMemo(
    () => getExamPapersForSubject(board, classLevel, effectiveSubject, medium),
    [board, classLevel, effectiveSubject, medium]
  );

  const masterChapterPayload = useMemo(
    () =>
      buildMasterChapterSchema({
        chapter: activeChapter,
        chapterTest,
        videoLesson: activeVideoLesson,
        modelPapers: examPapersBundle.modelPapers,
        board,
        classLevel,
        subject: effectiveSubject,
        medium,
        fallbackChapterNumber: resolvedChapterNumber,
        fallbackChapterTitle: chapterSummary?.chapterTitle || `${effectiveSubject} Chapter`,
      }),
    [
      activeChapter,
      chapterTest,
      activeVideoLesson,
      examPapersBundle.modelPapers,
      board,
      classLevel,
      effectiveSubject,
      medium,
      resolvedChapterNumber,
      chapterSummary?.chapterTitle,
    ]
  );

  const safeChapter = activeChapter || {
    id: masterChapterPayload.id,
    board,
    classLevel,
    subject: effectiveSubject,
    chapterNumber: masterChapterPayload.chapterNumber,
    chapterTitle: masterChapterPayload.chapterTitle,
    textbookRef: masterChapterPayload.textbookRef || `${board} Official Textbook`,
    overview: masterChapterPayload.overview,
    detailedExplanation: masterChapterPayload.smartExplanation.blocks.map(
      (b) => `${b.title}: ${b.content}`
    ),
    keyPoints: masterChapterPayload.revisionNotes.summaryPoints,
    keyDefinitions: masterChapterPayload.game.pairs.map((p) => ({
      term: p.term,
      meaning: p.match,
    })),
    formulasAndRules: masterChapterPayload.revisionNotes.formulas.map(
      (f) => `${f.name}: ${f.formula} — ${f.description}`
    ),
    solvedExamples: masterChapterPayload.textbookSolutions.map((s) => ({
      prompt: s.question,
      solution: s.solution,
    })),
    revisionChecklist: masterChapterPayload.revisionNotes.summaryPoints,
    qaBank: [],
  };

  return (
    <DigitalClassroomChapterView
      chapter={safeChapter}
      masterChapter={masterChapterPayload}
      chapterTest={chapterTest}
      videoLesson={activeVideoLesson}
      board={board}
      classLevel={classLevel}
      subject={effectiveSubject}
      medium={medium}
      portalRole={portalRole}
      initialStep={initialStep}
      subjectsList={subjects}
      chaptersList={chaptersList.map((c) => ({
        chapterNumber: c.chapterNumber,
        chapterTitle: c.chapterTitle,
      }))}
      onSelectSubject={(subj) => {
        setSelectedSubject(subj);
        setSelectedChapterNum(1);
      }}
      onSelectChapterNumber={(chNum) => setSelectedChapterNum(chNum)}
      onNavigateTab={onNavigateTab}
      onViewFullReport={onViewFullReport}
      onBackToDashboard={onBackToDashboard}
      onOpenFullSnapSolve={onOpenFullSnapSolve}
    />
  );
};
