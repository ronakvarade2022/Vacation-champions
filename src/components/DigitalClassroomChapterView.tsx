import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  BookOpen,
  BookOpenCheck,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ClipboardCheck,
  Download,
  ExternalLink,
  FileText,
  Gamepad2,
  HelpCircle,
  Layers,
  Lightbulb,
  Link2,
  MonitorPlay,
  PlayCircle,
  Printer,
  RefreshCw,
  RotateCcw,
  Search,
  Sparkles,
  Star,
  Target,
  Trash2,
  Trophy,
  Volume2,
  Wand2,
  XCircle,
} from 'lucide-react';
import type {
  ChapterPracticeTest,
  ChapterStudyMaterial,
  ClassLevel,
  EducationBoard,
  EducationalVideoLesson,
  SubjectName,
} from '../types';
import type { InstructionMedium } from '../types/lessonPlanner';
import type { MasterChapterSchema } from '../utils/masterChapterAdapter';
import { speechService } from '../services/speechService';
import { LessonAudioNarratorBar } from './LessonAudioNarratorBar';
import { ChapterPresentationPlayer, SubjectVisualDiagramCard } from './ChapterPresentationAndVisuals';
import { buildCompleteDigitalClassroomPackage } from '../data/studyLibrary/digitalClassroomEngine';
import {
  getYouTubeWatchUrl,
  parseEmbeddableVideoUrl,
} from '../data/studyLibrary/videoLessonsData';
import {
  printChapterStudySheetA4,
  printExamPaperA4,
  printTeacherWorksheetA4,
} from '../utils/studyMaterialPdfExporter';
import {
  type ChapterLinkedVideoEntry,
  type ChapterWorkflowStepId,
  CLASSROOM_VIDEO_UPDATED_EVENT,
  getChapterLinkedVideo,
  getChapterWorkflowProgressMap,
  removeChapterLinkedVideo,
  saveChapterLinkedVideo,
  saveChapterTestLocalResult,
  toggleChapterWorkflowStep,
} from '../utils/studyLibraryLocalStore';
import { CircularProgressRing } from './portals/CircularProgressRing';

export type ClassroomCardId =
  | 'watch_listen'
  | 'easy_concepts'
  | 'quick_notes'
  | 'book_answers'
  | 'practice_sheet'
  | 'fun_quiz'
  | 'match_game'
  | 'ask_doubts';

export type ClassroomStepId =
  | 'introduction'
  | 'explanation'
  | 'examples'
  | 'video'
  | 'practice'
  | 'keywords'
  | 'worksheet'
  | 'quiz'
  | 'revision'
  | 'assessment'
  | 'book_answers';

interface ClassroomStepMeta {
  id: ClassroomStepId;
  num: number;
  title: string;
  workflowStepId: ChapterWorkflowStepId;
  icon: React.FC<{ className?: string }>;
}

export const CLASSROOM_STEPS: readonly ClassroomStepMeta[] = [
  { id: 'introduction', num: 1, title: 'Introduction', workflowStepId: 'study_chapter', icon: Lightbulb },
  { id: 'explanation', num: 2, title: 'Explanation', workflowStepId: 'important_concepts', icon: BookOpen },
  { id: 'examples', num: 3, title: 'Examples', workflowStepId: 'textbook_solutions', icon: Star },
  { id: 'video', num: 4, title: 'Video', workflowStepId: 'study_chapter', icon: PlayCircle },
  { id: 'practice', num: 5, title: 'Practice', workflowStepId: 'additional_practice', icon: Target },
  { id: 'keywords', num: 6, title: 'Key Words', workflowStepId: 'complete_class_notes', icon: BookOpenCheck },
  { id: 'worksheet', num: 7, title: 'Worksheet', workflowStepId: 'additional_practice', icon: FileText },
  { id: 'quiz', num: 8, title: 'Quiz', workflowStepId: 'check_answer_key', icon: Trophy },
  { id: 'revision', num: 9, title: 'Revision', workflowStepId: 'chapter_revision', icon: RefreshCw },
  { id: 'assessment', num: 10, title: 'Assessment', workflowStepId: 'read_notes', icon: BarChart3 },
  { id: 'book_answers', num: 11, title: 'Book Answers', workflowStepId: 'textbook_solutions', icon: BookOpenCheck },
] as const;

// Legacy export preserved for compatibility with existing callers
export const CLASSROOM_CARDS = [
  { id: 'watch_listen' as ClassroomCardId, num: 1, title: 'Watch & Listen', workflowStepId: 'study_chapter' as ChapterWorkflowStepId, icon: PlayCircle },
  { id: 'easy_concepts' as ClassroomCardId, num: 2, title: 'Easy Concepts', workflowStepId: 'important_concepts' as ChapterWorkflowStepId, icon: Lightbulb },
  { id: 'quick_notes' as ClassroomCardId, num: 3, title: 'Quick Notes', workflowStepId: 'read_notes' as ChapterWorkflowStepId, icon: FileText },
  { id: 'book_answers' as ClassroomCardId, num: 4, title: 'Book Answers', workflowStepId: 'textbook_solutions' as ChapterWorkflowStepId, icon: BookOpenCheck },
  { id: 'practice_sheet' as ClassroomCardId, num: 5, title: 'Practice Sheet', workflowStepId: 'additional_practice' as ChapterWorkflowStepId, icon: FileText },
  { id: 'fun_quiz' as ClassroomCardId, num: 6, title: 'Fun Quiz', workflowStepId: 'check_answer_key' as ChapterWorkflowStepId, icon: Trophy },
  { id: 'match_game' as ClassroomCardId, num: 7, title: 'Match Game', workflowStepId: 'complete_class_notes' as ChapterWorkflowStepId, icon: Gamepad2 },
  { id: 'ask_doubts' as ClassroomCardId, num: 8, title: 'Ask Doubts', workflowStepId: 'chapter_revision' as ChapterWorkflowStepId, icon: HelpCircle },
] as const;

function mapLegacyCardToStep(card?: ClassroomCardId | null): ClassroomStepId {
  switch (card) {
    case 'watch_listen':
      return 'introduction';
    case 'easy_concepts':
      return 'explanation';
    case 'book_answers':
      return 'book_answers';
    case 'practice_sheet':
      return 'practice';
    case 'match_game':
      return 'keywords';
    case 'fun_quiz':
      return 'quiz';
    case 'quick_notes':
      return 'revision';
    case 'ask_doubts':
      return 'assessment';
    default:
      return 'introduction';
  }
}

const STEP_STORAGE_PREFIX = 'msz_dc10_steps_v1_';

function readCompletedSteps(
  chapterId: string,
  portalRole: 'student' | 'teacher'
): Partial<Record<ClassroomStepId, boolean>> {
  try {
    const out: Partial<Record<ClassroomStepId, boolean>> = {};
    if (portalRole === 'student') {
      const wfMap = getChapterWorkflowProgressMap()[chapterId] || {};
      for (const st of CLASSROOM_STEPS) {
        if (wfMap[st.workflowStepId]) out[st.id] = true;
      }
    }
    const raw = localStorage.getItem(`${STEP_STORAGE_PREFIX}${portalRole}`);
    if (raw) {
      const parsed = JSON.parse(raw) as Record<string, Partial<Record<ClassroomStepId, boolean>>>;
      Object.assign(out, parsed[chapterId] || {});
    }
    return out;
  } catch {
    return {};
  }
}

function persistCompletedStep(
  chapterId: string,
  stepId: ClassroomStepId,
  portalRole: 'student' | 'teacher',
  completed: boolean
): void {
  try {
    if (portalRole === 'student') {
      const meta = CLASSROOM_STEPS.find((c) => c.id === stepId);
      if (meta) {
        toggleChapterWorkflowStep(chapterId, meta.workflowStepId, completed);
      }
    }
    const key = `${STEP_STORAGE_PREFIX}${portalRole}`;
    const raw = localStorage.getItem(key);
    const parsed: Record<string, Partial<Record<ClassroomStepId, boolean>>> = raw ? JSON.parse(raw) : {};
    parsed[chapterId] = {
      ...(parsed[chapterId] || {}),
      [stepId]: completed,
    };
    localStorage.setItem(key, JSON.stringify(parsed));
  } catch {
    // ignore storage quota errors
  }
}

export interface ChapterSwitchOption {
  chapterNumber: number;
  chapterTitle: string;
}

export interface DigitalClassroomChapterViewProps {
  chapter: ChapterStudyMaterial;
  masterChapter: MasterChapterSchema;
  chapterTest: ChapterPracticeTest | null;
  videoLesson: EducationalVideoLesson | null;
  board: EducationBoard;
  classLevel: ClassLevel;
  subject: SubjectName;
  medium: InstructionMedium;
  portalRole: 'student' | 'teacher';
  initialCard?: ClassroomCardId | null;
  initialStep?: ClassroomStepId | null;
  subjectsList?: SubjectName[];
  chaptersList?: ChapterSwitchOption[];
  onSelectSubject?: (subject: SubjectName) => void;
  onSelectChapterNumber?: (chapterNumber: number) => void;
  onNavigateTab?: (tab: string, subject?: SubjectName) => void;
  onViewFullReport?: () => void;
  onBackToDashboard: () => void;
  onOpenFullSnapSolve: (chapterContext?: string) => void;
}

export const DigitalClassroomChapterView: React.FC<DigitalClassroomChapterViewProps> = ({
  chapter,
  masterChapter,
  chapterTest,
  videoLesson,
  board,
  classLevel,
  subject,
  medium,
  portalRole,
  initialCard,
  initialStep,
  subjectsList,
  chaptersList,
  onSelectSubject,
  onSelectChapterNumber,
  onNavigateTab,
  onViewFullReport,
  onBackToDashboard,
  onOpenFullSnapSolve,
}) => {
  const isTeacher = portalRole === 'teacher';

  const [activeStep, setActiveStep] = useState<ClassroomStepId>(
    initialStep || (initialCard ? mapLegacyCardToStep(initialCard) : 'introduction')
  );
  const [completedSteps, setCompletedSteps] = useState<Partial<Record<ClassroomStepId, boolean>>>(
    () => readCompletedSteps(chapter.id, portalRole)
  );

  const stageRef = useRef<HTMLDivElement | null>(null);

  const [activeWatchParaIdx, setActiveWatchParaIdx] = useState<number | null>(null);
  const [showSlidePlayer, setShowSlidePlayer] = useState<boolean>(false);
  const [screenViewMode, setScreenViewMode] = useState<'youtube' | 'diagram'>('youtube');
  const [showVideoLinkForm, setShowVideoLinkForm] = useState<boolean>(false);
  const [linkedChapterVideo, setLinkedChapterVideo] = useState<ChapterLinkedVideoEntry | null>(() =>
    getChapterLinkedVideo({
      board,
      classLevel,
      subject,
      chapterNumber: chapter.chapterNumber,
    })
  );
  const [videoLinkInput, setVideoLinkInput] = useState<string>('');
  const [videoLinkTitleInput, setVideoLinkTitleInput] = useState<string>('');
  const [videoLinkError, setVideoLinkError] = useState<string | null>(null);
  const [conceptStepIdx, setConceptStepIdx] = useState<number>(0);

  // Practice / Quick MCQ Widget state
  const [quickPick, setQuickPick] = useState<number | null>(null);
  const [quickChecked, setQuickChecked] = useState<boolean>(false);

  // Examples / Book Answers state
  const [solutionSearch, setSolutionSearch] = useState<string>('');
  const [expandedSolutions, setExpandedSolutions] = useState<Record<number, boolean>>({ 0: true });

  // Practice Sheet state
  const [practicePicks, setPracticePicks] = useState<Record<number, number>>({});
  const [practiceChecked, setPracticeChecked] = useState<boolean>(false);
  const [revealedModelAnswers, setRevealedModelAnswers] = useState<Record<number, boolean>>({});
  const [showTeacherTierKey, setShowTeacherTierKey] = useState<boolean>(isTeacher);
  const [practiceSubTab, setPracticeSubTab] = useState<'questions' | 'match'>('questions');

  // Quiz & Assessment state
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState<boolean>(false);
  const [teacherRevealQuizKey, setTeacherRevealQuizKey] = useState<boolean>(false);

  // Match Game state
  const [selectedLeftTerm, setSelectedLeftTerm] = useState<string | null>(null);
  const [matchedMap, setMatchedMap] = useState<Record<string, string>>({});
  const [matchAttempts, setMatchAttempts] = useState<number>(0);
  const [matchFeedback, setMatchFeedback] = useState<string | null>(null);
  const [matchShuffleSeed, setMatchShuffleSeed] = useState<number>(0);

  // Ask Doubts state
  const [doubtInput, setDoubtInput] = useState<string>('');
  const [doubtAnswer, setDoubtAnswer] = useState<string | null>(null);

  const digitalPkg = useMemo(
    () =>
      buildCompleteDigitalClassroomPackage({
        board,
        classLevel,
        subject,
        medium,
        chapter,
      }),
    [board, classLevel, subject, medium, chapter]
  );

  const markStepCompleted = (stepId: ClassroomStepId) => {
    setCompletedSteps((prev) => {
      if (prev[stepId]) return prev;
      return { ...prev, [stepId]: true };
    });
    persistCompletedStep(chapter.id, stepId, portalRole, true);
  };

  useEffect(() => {
    speechService.stop();
    setActiveWatchParaIdx(null);
  }, [activeStep, conceptStepIdx, chapter.id]);

  useEffect(() => {
    return () => {
      speechService.stop();
    };
  }, []);

  useEffect(() => {
    setActiveStep(initialStep || (initialCard ? mapLegacyCardToStep(initialCard) : 'introduction'));
    setCompletedSteps(readCompletedSteps(chapter.id, portalRole));
    setConceptStepIdx(0);
    setShowSlidePlayer(false);
    setScreenViewMode('youtube');
    setShowVideoLinkForm(false);
    setVideoLinkError(null);
    const savedLink = getChapterLinkedVideo({
      board,
      classLevel,
      subject,
      chapterNumber: chapter.chapterNumber,
    });
    setLinkedChapterVideo(savedLink);
    setVideoLinkInput(savedLink?.videoUrl || '');
    setVideoLinkTitleInput(savedLink?.title || '');
    setQuickPick(null);
    setQuickChecked(false);
    setSolutionSearch('');
    setExpandedSolutions({ 0: true });
    setPracticePicks({});
    setPracticeChecked(false);
    setRevealedModelAnswers({});
    setQuizAnswers({});
    setQuizSubmitted(false);
    setTeacherRevealQuizKey(false);
    setSelectedLeftTerm(null);
    setMatchedMap({});
    setMatchAttempts(0);
    setMatchFeedback(null);
    setDoubtInput('');
    setDoubtAnswer(null);
  }, [chapter.id, chapter.chapterNumber, board, classLevel, subject, portalRole, initialCard, initialStep]);

  useEffect(() => {
    const syncLinkedVideo = () => {
      const savedLink = getChapterLinkedVideo({
        board,
        classLevel,
        subject,
        chapterNumber: chapter.chapterNumber,
      });
      setLinkedChapterVideo(savedLink);
    };
    window.addEventListener(CLASSROOM_VIDEO_UPDATED_EVENT, syncLinkedVideo);
    return () => {
      window.removeEventListener(CLASSROOM_VIDEO_UPDATED_EVENT, syncLinkedVideo);
    };
  }, [board, classLevel, subject, chapter.chapterNumber]);

  const narrationLanguage = digitalPkg.mediumProfile.primaryNarrationLang;

  const watchObjectives = useMemo(
    () =>
      masterChapter.videoPrimer?.learningObjectives?.length
        ? masterChapter.videoPrimer.learningObjectives
        : digitalPkg.learningObjectives,
    [masterChapter.videoPrimer?.learningObjectives, digitalPkg.learningObjectives]
  );

  const watchTakeaway =
    masterChapter.videoPrimer?.keyTakeaway || digitalPkg.storyBasedExplanation.moralOrConceptTakeaway;

  const watchListenParagraphs = useMemo(
    () =>
      [chapter.overview || masterChapter.overview, ...watchObjectives, watchTakeaway].filter(
        (p) => typeof p === 'string' && p.trim().length > 0
      ),
    [chapter.overview, masterChapter.overview, watchObjectives, watchTakeaway]
  );

  const resolvedVideoUrls = useMemo(() => {
    if (linkedChapterVideo?.videoUrl) {
      const parsedLinked = parseEmbeddableVideoUrl(linkedChapterVideo.videoUrl);
      if (parsedLinked.embedUrl || parsedLinked.directVideoUrl) {
        return parsedLinked;
      }
    }
    const raw =
      videoLesson?.embedUrl ||
      videoLesson?.directVideoUrl ||
      masterChapter.videoPrimer?.embedUrl ||
      masterChapter.videoPrimer?.directVideoUrl ||
      '';
    return raw ? parseEmbeddableVideoUrl(raw) : { embedUrl: '', directVideoUrl: '' };
  }, [
    linkedChapterVideo?.videoUrl,
    videoLesson?.embedUrl,
    videoLesson?.directVideoUrl,
    masterChapter.videoPrimer?.embedUrl,
    masterChapter.videoPrimer?.directVideoUrl,
  ]);

  const watchOnYouTubeUrl = useMemo(
    () =>
      getYouTubeWatchUrl(
        linkedChapterVideo?.videoUrl ||
          resolvedVideoUrls.embedUrl ||
          videoLesson?.embedUrl ||
          masterChapter.videoPrimer?.embedUrl
      ),
    [
      linkedChapterVideo?.videoUrl,
      resolvedVideoUrls.embedUrl,
      videoLesson?.embedUrl,
      masterChapter.videoPrimer?.embedUrl,
    ]
  );

  const hasLoadedVideo = Boolean(
    resolvedVideoUrls.directVideoUrl || resolvedVideoUrls.embedUrl
  );

  const activeVideoScreenTitle =
    linkedChapterVideo?.title ||
    videoLesson?.verifiedVideoTitle ||
    videoLesson?.lessonTitle ||
    chapter.chapterTitle;

  const handleOpenVideoLinkForm = () => {
    setVideoLinkError(null);
    setVideoLinkInput(
      linkedChapterVideo?.videoUrl ||
        watchOnYouTubeUrl ||
        resolvedVideoUrls.directVideoUrl ||
        ''
    );
    setVideoLinkTitleInput(linkedChapterVideo?.title || '');
    setShowVideoLinkForm(true);
  };

  const handleSaveLinkedVideo = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const cleanUrl = videoLinkInput.trim();
    if (!cleanUrl) {
      setVideoLinkError(
        'Paste a valid YouTube link (e.g. https://www.youtube.com/watch?v=... or https://youtu.be/...).'
      );
      return;
    }
    const parsed = parseEmbeddableVideoUrl(cleanUrl);
    if (!parsed.embedUrl && !parsed.directVideoUrl) {
      setVideoLinkError(
        'Invalid link format. Use a YouTube (youtube.com/watch?v=..., youtu.be/..., /shorts/...), Vimeo, or HTTPS MP4/WebM URL.'
      );
      return;
    }
    const saved = saveChapterLinkedVideo({
      board,
      classLevel,
      subject,
      chapterNumber: chapter.chapterNumber,
      videoUrl: cleanUrl,
      title: videoLinkTitleInput.trim() || undefined,
      linkedByRole: portalRole,
    });
    setLinkedChapterVideo(saved);
    setVideoLinkError(null);
    setShowVideoLinkForm(false);
    setScreenViewMode('youtube');
  };

  const handleRemoveLinkedVideo = () => {
    removeChapterLinkedVideo({
      board,
      classLevel,
      subject,
      chapterNumber: chapter.chapterNumber,
    });
    setLinkedChapterVideo(null);
    setVideoLinkInput('');
    setVideoLinkTitleInput('');
    setVideoLinkError(null);
    setShowVideoLinkForm(false);
  };

  const easyConceptSteps = useMemo(() => {
    const introParagraphs =
      chapter.detailedExplanation && chapter.detailedExplanation.length > 0
        ? chapter.detailedExplanation
        : [
            chapter.overview || masterChapter.overview,
            ...digitalPkg.storyBasedExplanation.narrativeParagraphs.slice(0, 2),
          ];

    const steps: {
      stepLabel: string;
      title: string;
      paragraphs: string[];
      example?: string;
      tip?: string;
      teacherCue?: string;
    }[] = [
      {
        stepLabel: 'Complete Chapter Text',
        title: `Complete Textbook Walkthrough: ${chapter.chapterTitle}`,
        paragraphs: introParagraphs.filter((p) => Boolean(p && p.trim())),
        example: chapter.chapterSummary || digitalPkg.storyBasedExplanation.moralOrConceptTakeaway,
      },
    ];

    masterChapter.smartExplanation.blocks.forEach((blk, idx) => {
      steps.push({
        stepLabel: `Concept ${idx + 1}`,
        title: blk.title,
        paragraphs: [blk.content].filter((p) => Boolean(p && p.trim())),
        example: blk.realLifeAnalogy,
        tip: blk.proTip,
        teacherCue: isTeacher ? blk.commonPitfall : undefined,
      });
    });

    return steps;
  }, [
    chapter.chapterTitle,
    chapter.overview,
    chapter.detailedExplanation,
    chapter.chapterSummary,
    masterChapter.overview,
    masterChapter.smartExplanation.blocks,
    digitalPkg.storyBasedExplanation,
    isTeacher,
  ]);

  const activeConceptStep = easyConceptSteps[conceptStepIdx] || easyConceptSteps[0];
  const summaryPoints = masterChapter.revisionNotes.summaryPoints;
  const keyDefinitions = useMemo(
    () =>
      chapter.keyDefinitions?.length
        ? chapter.keyDefinitions
        : masterChapter.game.pairs.map((p) => ({ term: p.term, meaning: p.match })),
    [chapter.keyDefinitions, masterChapter.game.pairs]
  );

  const bookAnswerItems = useMemo(() => {
    if (masterChapter.textbookSolutions.length > 0) {
      return masterChapter.textbookSolutions;
    }
    if (chapter.solvedExamples && chapter.solvedExamples.length > 0) {
      return chapter.solvedExamples.map((ex, idx) => ({
        qNo: `Q${idx + 1}`,
        typeLabel: 'Solved Example',
        marks: 2,
        question: ex.prompt,
        conceptUsed: chapter.chapterTitle,
        solution: ex.solution,
      }));
    }
    if (digitalPkg.topicWorksheetQuestions.length > 0) {
      return digitalPkg.topicWorksheetQuestions.map((wq) => ({
        qNo: wq.qNo,
        typeLabel: wq.questionType,
        marks: wq.marks,
        question: wq.prompt,
        conceptUsed: wq.topicName,
        solution: `${wq.correctAnswer}\n\n${wq.explanation}`,
      }));
    }
    return summaryPoints.map((pt, idx) => ({
      qNo: `Q${idx + 1}`,
      typeLabel: 'Chapter Question & Answer',
      marks: 2,
      question: `Explain point ${idx + 1} from "${chapter.chapterTitle}":`,
      conceptUsed: chapter.chapterTitle,
      solution: pt,
    }));
  }, [
    masterChapter.textbookSolutions,
    chapter.solvedExamples,
    chapter.chapterTitle,
    digitalPkg.topicWorksheetQuestions,
    summaryPoints,
  ]);

  const quizQuestions = useMemo(() => {
    if (chapterTest?.questions?.length) {
      return chapterTest.questions.map((q) => ({
        question: q.question,
        options: q.options,
        correctIndex: q.correctIndex,
        explanation: q.explanation,
      }));
    }
    return masterChapter.quiz.questions.map((q) => ({
      question: q.q,
      options: q.options,
      correctIndex: q.answer,
      explanation: q.explanation,
    }));
  }, [chapterTest, masterChapter.quiz.questions]);

  const quizScore = useMemo(() => {
    let correct = 0;
    let answered = 0;
    quizQuestions.forEach((q, idx) => {
      if (typeof quizAnswers[idx] === 'number') {
        answered++;
        if (quizAnswers[idx] === q.correctIndex) correct++;
      }
    });
    const total = quizQuestions.length;
    return {
      correct,
      answered,
      total,
      pct: total > 0 ? Math.round((correct / total) * 100) : 0,
    };
  }, [quizQuestions, quizAnswers]);

  const handleSubmitQuiz = () => {
    setQuizSubmitted(true);
    markStepCompleted('quiz');
    markStepCompleted('assessment');
    if (!isTeacher && chapterTest) {
      saveChapterTestLocalResult(chapterTest.id, quizScore.correct, quizQuestions.length);
    }
  };

  // Match Game
  const matchPairs = useMemo(() => masterChapter.game.pairs.slice(0, 6), [masterChapter.game.pairs]);
  const shuffledRightMatches = useMemo(() => {
    const arr = matchPairs.map((p) => ({ term: p.term, match: p.match }));
    let seed =
      chapter.id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0) +
      matchShuffleSeed * 43 +
      17;
    for (let i = arr.length - 1; i > 0; i--) {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      const j = seed % (i + 1);
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }, [matchPairs, chapter.id, matchShuffleSeed]);

  const handlePickRightMatch = (candidateMatch: { term: string; match: string }) => {
    if (!selectedLeftTerm) {
      setMatchFeedback('First select a concept term on the left side.');
      return;
    }
    setMatchAttempts((prev) => prev + 1);
    if (selectedLeftTerm === candidateMatch.term) {
      const nextMatched = { ...matchedMap, [selectedLeftTerm]: candidateMatch.match };
      setMatchedMap(nextMatched);
      setSelectedLeftTerm(null);
      if (Object.keys(nextMatched).length >= matchPairs.length) {
        setMatchFeedback('Well done! You matched all chapter pairs.');
        markStepCompleted('practice');
      } else {
        setMatchFeedback(`Correct match! "${candidateMatch.term}" paired.`);
      }
    } else {
      setMatchFeedback(`Not a match for "${selectedLeftTerm}". Try another clue.`);
    }
  };

  const resolveChapterDoubt = (rawQuery: string): string => {
    const q = rawQuery.trim();
    if (!q) return '';
    const tokens = q
      .toLowerCase()
      .replace(/[^a-z0-9\s\u0900-\u097f]/g, ' ')
      .split(/\s+/)
      .filter((t) => t.length > 2);

    const candidates: { source: string; text: string; score: number }[] = [];

    bookAnswerItems.forEach((sol) => {
      const hay = `${sol.question} ${sol.solution}`.toLowerCase();
      const score = tokens.reduce((acc, tk) => acc + (hay.includes(tk) ? 2 : 0), 0);
      if (score > 0) {
        candidates.push({
          source: `Examples / Book Answer (${sol.qNo || 'Exercise'})`,
          text: `Question: ${sol.question}\nAnswer: ${sol.solution}`,
          score,
        });
      }
    });

    masterChapter.smartExplanation.blocks.forEach((blk) => {
      const hay = `${blk.title} ${blk.content} ${blk.proTip || ''}`.toLowerCase();
      const score = tokens.reduce((acc, tk) => acc + (hay.includes(tk) ? 1.5 : 0), 0);
      if (score > 0) {
        candidates.push({
          source: `Concept — ${blk.title}`,
          text: `${blk.content}${blk.realLifeAnalogy ? `\nExample: ${blk.realLifeAnalogy}` : ''}${
            isTeacher && blk.commonPitfall ? `\nTeacher Cue: ${blk.commonPitfall}` : ''
          }`,
          score,
        });
      }
    });

    keyDefinitions.forEach((def) => {
      const hay = `${def.term} ${def.meaning}`.toLowerCase();
      const score = tokens.reduce((acc, tk) => acc + (hay.includes(tk) ? 2 : 0), 0);
      if (score > 0) {
        candidates.push({
          source: `Key Word — ${def.term}`,
          text: `${def.term}: ${def.meaning}`,
          score,
        });
      }
    });

    candidates.sort((a, b) => b.score - a.score);
    if (candidates.length > 0) {
      return `Answer from ${candidates[0].source} ("${chapter.chapterTitle}"):\n\n${candidates[0].text}`;
    }

    return `Chapter Guidance for "${q}" (${subject} – Chapter ${chapter.chapterNumber}: ${chapter.chapterTitle}):\n\n${chapter.overview}`;
  };

  const suggestedDoubts = useMemo(() => {
    const prompts: string[] = [];
    if (bookAnswerItems[0]?.question) prompts.push(bookAnswerItems[0].question);
    if (keyDefinitions[0]?.term) prompts.push(`What is ${keyDefinitions[0].term}?`);
    if (masterChapter.smartExplanation.blocks[0]?.title) {
      prompts.push(`Explain ${masterChapter.smartExplanation.blocks[0].title}`);
    }
    return prompts.slice(0, 3);
  }, [bookAnswerItems, keyDefinitions, masterChapter.smartExplanation.blocks]);

  const chapterHeaderLabel = `${subject} – Chapter ${chapter.chapterNumber}: ${chapter.chapterTitle}`;
  const rememberBullets = useMemo(() => {
    const items = [...summaryPoints.slice(0, 3)];
    if (items.length === 0 && watchObjectives.length > 0) {
      return watchObjectives.slice(0, 3);
    }
    return items;
  }, [summaryPoints, watchObjectives]);

  const completedStepsCount = useMemo(
    () => CLASSROOM_STEPS.filter((s) => Boolean(completedSteps[s.id])).length,
    [completedSteps]
  );
  const classroomProgressPct = Math.round((completedStepsCount / CLASSROOM_STEPS.length) * 100);

  const sampleQuestion = quizQuestions[0] || null;
  const worksheetPreviewLines = useMemo(() => {
    if (digitalPkg.topicWorksheetQuestions.length > 0) {
      return digitalPkg.topicWorksheetQuestions.slice(0, 3).map((q) => q.prompt);
    }
    return masterChapter.worksheetsAndModelPaper.questions.slice(0, 3).map((q) => q.q);
  }, [digitalPkg.topicWorksheetQuestions, masterChapter.worksheetsAndModelPaper.questions]);

  const selectStep = (step: ClassroomStepId) => {
    speechService.stop();
    setActiveStep(step);
    stageRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  const handleDownloadChapterPdf = () => {
    printChapterStudySheetA4({
      mode: activeStep === 'examples' ? 'textbook_solutions' : activeStep === 'worksheet' ? 'qa_bank' : 'chapter_notes',
      board,
      classLevel,
      subject,
      chapter,
    });
  };

  const handleDownloadWorksheetPdf = () => {
    if (isTeacher) {
      printTeacherWorksheetA4({
        board,
        classLevel,
        subject,
        chapterNumber: chapter.chapterNumber,
        chapterTitle: chapter.chapterTitle,
        foundationTasks: masterChapter.teacher.differentiatedWorksheets.foundationTasks,
        advancedTasks: masterChapter.teacher.differentiatedWorksheets.advancedTasks,
        includeAnswerKey: showTeacherTierKey,
      });
    } else {
      printChapterStudySheetA4({
        mode: 'qa_bank',
        board,
        classLevel,
        subject,
        chapter,
      });
    }
  };

  return (
    <div data-testid="digital-classroom-screen" className="space-y-4">
      {/* 1. TOP DIGITAL CLASSROOM HERO BANNER */}
      <div className="rounded-2xl bg-gradient-to-r from-[#dbeafe] via-[#eff6ff] to-[#e0e7ff] border border-sky-200 px-4 sm:px-6 py-4 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#2563eb] to-[#0284c7] text-white flex items-center justify-center shadow-md shrink-0">
            <BookOpen className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <h1 className="text-xl sm:text-2xl font-display font-black text-[#0b2358] tracking-tight truncate">
              Digital Classroom
            </h1>
            <p className="text-xs sm:text-sm font-bold text-[#1d4ed8]">
              Learn Smart... Learn Better... • {board} • {classLevel} ({medium} Medium)
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {subjectsList && subjectsList.length > 0 && onSelectSubject && (
            <select
              aria-label="Select Subject"
              value={subject}
              onChange={(e) => onSelectSubject(e.target.value as SubjectName)}
              className="px-3 py-2 rounded-xl bg-white border border-sky-200 text-xs font-extrabold text-slate-800 cursor-pointer"
            >
              {subjectsList.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          )}

          {chaptersList && chaptersList.length > 0 && onSelectChapterNumber && (
            <select
              aria-label="Select Chapter"
              value={chapter.chapterNumber}
              onChange={(e) => onSelectChapterNumber(Number(e.target.value))}
              className="px-3 py-2 rounded-xl bg-white border border-sky-200 text-xs font-extrabold text-slate-800 max-w-[220px] cursor-pointer"
            >
              {chaptersList.map((c) => (
                <option key={c.chapterNumber} value={c.chapterNumber}>
                  Ch {c.chapterNumber}: {c.chapterTitle}
                </option>
              ))}
            </select>
          )}

          <button
            type="button"
            data-testid="classroom-back-to-dashboard"
            onClick={() => {
              speechService.stop();
              onBackToDashboard();
            }}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#6366f1] to-[#7c3aed] hover:from-[#4f46e5] hover:to-[#6d28d9] text-white font-black text-xs shadow-sm inline-flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Dashboard</span>
          </button>
        </div>
      </div>

      {/* 2. HORIZONTAL 10 LEARNING SECTION BUTTONS DIRECTLY ABOVE BLACKBOARD */}
      <nav
        aria-label="Digital Classroom 10 Steps"
        data-testid="classroom-horizontal-sections"
        className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
      >
        {CLASSROOM_STEPS.map((st) => {
          const Icon = st.icon;
          const isActive = activeStep === st.id;
          const isDone = Boolean(completedSteps[st.id]);
          return (
            <button
              key={st.id}
              type="button"
              data-testid={`section-btn-${st.id}`}
              aria-pressed={isActive}
              onClick={() => selectStep(st.id)}
              className={`shrink-0 flex items-center gap-2 px-3 py-2 rounded-xl border text-left transition-all cursor-pointer ${
                isActive
                  ? 'bg-gradient-to-r from-[#2563eb] to-[#1d4ed8] border-[#1d4ed8] text-white shadow-md'
                  : 'bg-white hover:bg-sky-50 border-sky-200/90 text-slate-800 shadow-2xs'
              }`}
            >
              <span
                className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                  isActive
                    ? 'bg-white/20 text-amber-300'
                    : 'bg-sky-100 text-[#1d4ed8]'
                }`}
              >
                <Icon className="w-4 h-4" />
              </span>
              <span className="text-xs font-extrabold whitespace-nowrap">
                {st.num}. {st.title}
              </span>
              {isDone && (
                <CheckCircle2
                  className={`w-3.5 h-3.5 shrink-0 ${
                    isActive ? 'text-emerald-300' : 'text-emerald-600'
                  }`}
                />
              )}
            </button>
          );
        })}
      </nav>

      {/* 3. FULL-WIDTH CHAPTER BLACKBOARD STAGE */}
      <div ref={stageRef} className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Main Full-Width Chapter Content Frame */}
        <div
          data-testid="tv-blackboard-frame"
          className="lg:col-span-12 rounded-2xl bg-white border border-sky-200 shadow-sm overflow-hidden"
        >
          {/* Chapter Title Strip */}
          <div className="bg-gradient-to-r from-[#1d4ed8] via-[#2563eb] to-[#0284c7] text-white px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-2">
            <h2
              data-testid="classroom-chapter-title"
              className="text-base sm:text-lg font-display font-black tracking-tight"
            >
              Chapter {chapter.chapterNumber} : {chapter.chapterTitle}
            </h2>
            <div className="flex items-center gap-2">
              {completedSteps[activeStep] ? (
                <span className="px-2.5 py-1 rounded-full bg-white/15 border border-white/25 text-emerald-200 text-[11px] font-black inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Step Done</span>
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => markStepCompleted(activeStep)}
                  className="px-3 py-1 rounded-full bg-amber-400 hover:bg-amber-300 text-slate-950 text-[11px] font-black cursor-pointer"
                >
                  Mark Step Complete
                </button>
              )}
              <span className="px-3.5 py-1 rounded-full bg-emerald-500 text-white text-xs font-black shadow-2xs">
                {classLevel} - {subject}
              </span>
            </div>
          </div>

          {/* Active Step Body */}
          <div className="p-4 sm:p-5 space-y-5 bg-gradient-to-b from-[#f8fbff] to-white">
            {/* STEP 1: INTRODUCTION */}
            {activeStep === 'introduction' && (
              <div className="space-y-4" data-testid="blackboard-content-introduction">
                <LessonAudioNarratorBar
                  lessonTitle={`${chapter.chapterTitle} — Chapter Introduction`}
                  narrationParagraphs={watchListenParagraphs}
                  languageOrMedium={narrationLanguage}
                  classLevelLabel={classLevel}
                  isTeacherMode={isTeacher}
                  onActiveParagraphChange={(idx) => {
                    setActiveWatchParaIdx(idx);
                    if (idx !== null && idx >= watchListenParagraphs.length - 1) {
                      markStepCompleted('introduction');
                    }
                  }}
                />

                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
                  {/* Left: Always-Visible YouTube Classroom Screen (with Concept Diagram Switcher & Link Video) */}
                  <div
                    data-testid="classroom-youtube-screen"
                    className="md:col-span-6 rounded-2xl border border-slate-700/80 bg-slate-950 overflow-hidden flex flex-col justify-between shadow-sm"
                  >
                    {/* Screen Top Bar */}
                    <div className="px-3.5 py-2 bg-slate-900 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="w-6 h-6 rounded-md bg-rose-600 text-white flex items-center justify-center shrink-0">
                          <MonitorPlay className="w-3.5 h-3.5" />
                        </span>
                        <div className="min-w-0">
                          <div className="text-xs font-black text-white truncate">
                            YouTube Classroom Screen
                          </div>
                          <div className="text-[10px] font-bold text-sky-300 truncate">
                            {hasLoadedVideo
                              ? linkedChapterVideo
                                ? 'Linked Video Active'
                                : videoLesson?.verifiedVideoChannel || 'Chapter Video Loaded'
                              : 'Screen Ready • Link Chapter Video'}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => setScreenViewMode('youtube')}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-black cursor-pointer transition-colors ${
                            screenViewMode === 'youtube'
                              ? 'bg-rose-600 text-white'
                              : 'bg-slate-800 text-slate-300 hover:text-white'
                          }`}
                        >
                          YouTube Screen
                        </button>
                        <button
                          type="button"
                          onClick={() => setScreenViewMode('diagram')}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-black cursor-pointer transition-colors ${
                            screenViewMode === 'diagram'
                              ? 'bg-[#2563eb] text-white'
                              : 'bg-slate-800 text-slate-300 hover:text-white'
                          }`}
                        >
                          Diagram
                        </button>
                      </div>
                    </div>

                    {/* Screen Main Body */}
                    {screenViewMode === 'diagram' ? (
                      <div className="p-3 bg-white flex-1">
                        <SubjectVisualDiagramCard
                          subject={subject}
                          chapterTitle={chapter.chapterTitle}
                          classLevel={classLevel}
                          chapterLabels={chapter.diagramsAndVisuals?.[0]?.labels}
                          visualTitle={chapter.diagramsAndVisuals?.[0]?.title}
                          visualDescription={chapter.diagramsAndVisuals?.[0]?.description}
                          narrationLanguage={narrationLanguage}
                        />
                      </div>
                    ) : hasLoadedVideo ? (
                      <div className="aspect-video bg-black">
                        {resolvedVideoUrls.directVideoUrl ? (
                          <video
                            controls
                            onEnded={() => markStepCompleted('introduction')}
                            className="w-full h-full"
                            src={resolvedVideoUrls.directVideoUrl}
                          />
                        ) : (
                          <iframe
                            data-testid="classroom-youtube-iframe"
                            src={resolvedVideoUrls.embedUrl}
                            title={activeVideoScreenTitle}
                            className="w-full h-full border-0"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                            referrerPolicy="strict-origin-when-cross-origin"
                            allowFullScreen
                          />
                        )}
                      </div>
                    ) : (
                      <div className="aspect-video bg-gradient-to-br from-slate-950 via-[#0f172a] to-[#1e1b4b] flex flex-col items-center justify-center text-center p-4 sm:p-6 gap-3">
                        <div className="w-14 h-10 rounded-xl bg-rose-600 shadow-lg flex items-center justify-center text-white">
                          <PlayCircle className="w-7 h-7" />
                        </div>
                        <div className="space-y-1">
                          <p className="text-sm sm:text-base font-display font-black text-white">
                            YouTube Video Screen Ready
                          </p>
                          <p className="text-[11px] sm:text-xs text-sky-200 max-w-sm">
                            No video is linked yet for Ch {chapter.chapterNumber}: {chapter.chapterTitle}. Link any YouTube lesson URL below to play it here.
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                          <button
                            type="button"
                            data-testid="classroom-link-video-btn"
                            onClick={handleOpenVideoLinkForm}
                            className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
                          >
                            <Link2 className="w-3.5 h-3.5" />
                            <span>Link YouTube Video</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setScreenViewMode('diagram')}
                            className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-bold cursor-pointer"
                          >
                            View Concept Diagram
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Inline YouTube Linker Form */}
                    {showVideoLinkForm && (
                      <form
                        onSubmit={handleSaveLinkedVideo}
                        className="p-3.5 bg-slate-900 border-t border-slate-700 space-y-2.5"
                      >
                        <div className="text-[11px] font-black text-sky-200 uppercase tracking-wide">
                          Link YouTube Video for Ch {chapter.chapterNumber}: {chapter.chapterTitle}
                        </div>
                        <input
                          type="url"
                          data-testid="classroom-link-video-input"
                          value={videoLinkInput}
                          onChange={(e) => {
                            setVideoLinkInput(e.target.value);
                            if (videoLinkError) setVideoLinkError(null);
                          }}
                          placeholder="Paste YouTube URL (https://www.youtube.com/watch?v=... or https://youtu.be/...)"
                          className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-600 text-xs text-white placeholder:text-slate-400 focus:outline-none focus:border-rose-500"
                        />
                        <input
                          type="text"
                          value={videoLinkTitleInput}
                          onChange={(e) => setVideoLinkTitleInput(e.target.value)}
                          placeholder="Optional video title (e.g., Chapter Concept Lecture)"
                          className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white placeholder:text-slate-400 focus:outline-none focus:border-sky-500"
                        />
                        {videoLinkError && (
                          <p className="text-[11px] font-bold text-rose-300">{videoLinkError}</p>
                        )}
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="submit"
                            data-testid="classroom-link-video-save"
                            className="px-3.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-black cursor-pointer"
                          >
                            Link &amp; Load Video
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setShowVideoLinkForm(false);
                              setVideoLinkError(null);
                            }}
                            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold cursor-pointer"
                          >
                            Cancel
                          </button>
                          {linkedChapterVideo && (
                            <button
                              type="button"
                              onClick={handleRemoveLinkedVideo}
                              className="px-3 py-1.5 rounded-lg bg-rose-950/80 hover:bg-rose-900 border border-rose-700 text-rose-200 text-xs font-bold inline-flex items-center gap-1 cursor-pointer ml-auto"
                            >
                              <Trash2 className="w-3 h-3" />
                              <span>Unlink</span>
                            </button>
                          )}
                        </div>
                      </form>
                    )}

                    {/* Bottom Screen Footer Controls */}
                    <div className="px-3.5 py-2.5 bg-slate-900 border-t border-slate-800 text-white flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-sky-200 truncate max-w-[200px]">
                        {hasLoadedVideo
                          ? activeVideoScreenTitle
                          : videoLesson?.durationLabel || 'Interactive Visual & Audio Lesson'}
                      </span>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            showVideoLinkForm ? setShowVideoLinkForm(false) : handleOpenVideoLinkForm()
                          }
                          className="px-2.5 py-1 rounded-lg bg-rose-600/90 hover:bg-rose-500 text-white font-black inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Link2 className="w-3 h-3" />
                          <span>{hasLoadedVideo ? 'Change Video' : 'Link Video'}</span>
                        </button>
                        {watchOnYouTubeUrl && (
                          <a
                            href={watchOnYouTubeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-sky-200 font-bold inline-flex items-center gap-1"
                          >
                            <span>YouTube</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setShowSlidePlayer((v) => !v);
                            markStepCompleted('introduction');
                          }}
                          className="px-3 py-1 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-black cursor-pointer"
                        >
                          {showSlidePlayer ? 'Hide Slides' : 'Open Visual Slides'}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Right: Let's Understand + Remember Box */}
                  <div className="md:col-span-6 rounded-2xl border border-sky-200 bg-white overflow-hidden shadow-xs flex flex-col">
                    <div className="bg-gradient-to-r from-[#2563eb] to-[#0284c7] text-white px-4 py-2.5 flex items-center gap-2">
                      <BookOpen className="w-4 h-4 text-amber-300" />
                      <h3 className="text-sm font-display font-black">Let&apos;s Understand</h3>
                    </div>
                    <div className="p-4 space-y-3.5 flex-1 flex flex-col justify-between">
                      <p
                        className={`text-sm text-slate-800 leading-relaxed rounded-xl p-2 transition-colors ${
                          activeWatchParaIdx === 0 ? 'bg-amber-50 font-semibold' : ''
                        }`}
                      >
                        {chapter.overview || masterChapter.overview}
                      </p>

                      <div className="rounded-xl bg-amber-50 border border-amber-200 p-3.5 space-y-2">
                        <div className="flex items-center gap-1.5 text-xs font-black text-amber-900">
                          <Star className="w-4 h-4 text-amber-500 fill-amber-400" />
                          <span>Remember:</span>
                        </div>
                        <ul className="space-y-1.5">
                          {rememberBullets.map((pt, idx) => (
                            <li key={idx} className="flex items-start gap-2 text-xs text-slate-800 font-semibold">
                              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                              <span>{pt}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {isTeacher && masterChapter.teacher.multimediaAids.smartboardNotes[0] && (
                        <div className="rounded-xl bg-teal-50 border border-teal-200 p-3 text-xs text-teal-950">
                          <strong className="text-teal-900">Teacher Cue: </strong>
                          {masterChapter.teacher.multimediaAids.smartboardNotes[0]}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {showSlidePlayer && (
                  <ChapterPresentationPlayer
                    chapter={chapter}
                    board={board}
                    classLevel={classLevel}
                    subject={subject}
                    medium={medium}
                  />
                )}

                <div className="space-y-2">
                  <h4 className="text-xs font-black uppercase tracking-wider text-slate-600">
                    Learning Objectives
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {watchObjectives.map((obj, idx) => (
                      <div
                        key={idx}
                        className={`p-3 rounded-xl border text-xs flex items-start gap-2 ${
                          activeWatchParaIdx === idx + 1
                            ? 'bg-amber-50 border-amber-400 font-bold'
                            : 'bg-white border-slate-200 text-slate-800'
                        }`}
                      >
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{obj}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* STEP 2: EXPLANATION */}
            {activeStep === 'explanation' && activeConceptStep && (
              <div className="space-y-4" data-testid="blackboard-content-explanation">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-base sm:text-lg font-display font-black text-[#0b2358]">
                    2. Step-by-Step Explanation — {activeConceptStep.stepLabel} ({conceptStepIdx + 1}/{easyConceptSteps.length})
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {easyConceptSteps.map((st, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          setConceptStepIdx(idx);
                          if (idx === easyConceptSteps.length - 1) markStepCompleted('explanation');
                        }}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                          conceptStepIdx === idx
                            ? 'bg-[#1d4ed8] text-white border-[#1d4ed8]'
                            : 'bg-white text-slate-700 border-slate-300 hover:border-blue-400'
                        }`}
                      >
                        {st.stepLabel}
                      </button>
                    ))}
                  </div>
                </div>

                <LessonAudioNarratorBar
                  lessonTitle={`${chapter.chapterTitle} — ${activeConceptStep.title}`}
                  narrationParagraphs={[
                    activeConceptStep.title,
                    ...activeConceptStep.paragraphs,
                    ...(activeConceptStep.example ? [`Example: ${activeConceptStep.example}`] : []),
                  ]}
                  languageOrMedium={narrationLanguage}
                  classLevelLabel={classLevel}
                  isTeacherMode={isTeacher}
                  compact
                />

                <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-3 shadow-xs">
                  <h4 className="text-lg font-display font-black text-slate-900">
                    {activeConceptStep.title}
                  </h4>
                  <div className="space-y-2.5 text-sm text-slate-800 leading-relaxed">
                    {activeConceptStep.paragraphs.map((p, i) => (
                      <p key={i}>{p}</p>
                    ))}
                  </div>
                  {activeConceptStep.example && (
                    <div className="p-3.5 rounded-xl bg-sky-50 border border-sky-200 text-sm text-sky-950">
                      <strong>Real-Life Example:</strong> {activeConceptStep.example}
                    </div>
                  )}
                  {activeConceptStep.tip && (
                    <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-950">
                      <strong>Helpful Tip:</strong> {activeConceptStep.tip}
                    </div>
                  )}
                  {activeConceptStep.teacherCue && (
                    <div className="p-3.5 rounded-xl bg-teal-50 border border-teal-200 text-sm text-teal-950">
                      <strong>Teacher Classroom Cue:</strong> {activeConceptStep.teacherCue}
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between gap-3">
                  <button
                    type="button"
                    disabled={conceptStepIdx === 0}
                    onClick={() => setConceptStepIdx((prev) => Math.max(0, prev - 1))}
                    className="px-4 py-2 rounded-xl bg-white border border-slate-300 disabled:opacity-45 text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Previous Concept</span>
                  </button>
                  <button
                    type="button"
                    disabled={conceptStepIdx >= easyConceptSteps.length - 1}
                    onClick={() => {
                      const next = Math.min(easyConceptSteps.length - 1, conceptStepIdx + 1);
                      setConceptStepIdx(next);
                      if (next >= easyConceptSteps.length - 1) markStepCompleted('explanation');
                    }}
                    className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-45 text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>Next Concept</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3: EXAMPLES (Textbook Examples + Supplementary Clarifying Examples) */}
            {activeStep === 'examples' && (() => {
              const sq = solutionSearch.trim().toLowerCase();
              const workedExamples =
                chapter.solvedExamples && chapter.solvedExamples.length > 0
                  ? chapter.solvedExamples.map((ex, idx) => ({
                      qNo: ex.prompt.startsWith('[')
                        ? ex.prompt.slice(1, ex.prompt.indexOf(']'))
                        : `Example ${idx + 1}`,
                      typeLabel: ex.prompt.toLowerCase().includes('supplementary')
                        ? 'Supplementary Clarifying Example'
                        : 'Textbook Example',
                      question: ex.prompt.replace(/^\[[^\]]+\]\s*/, ''),
                      solution: ex.solution,
                    }))
                  : bookAnswerItems;

              const solutions = workedExamples.filter(
                (s) =>
                  !sq ||
                  s.question.toLowerCase().includes(sq) ||
                  s.solution.toLowerCase().includes(sq)
              );
              const allExpanded =
                solutions.length > 0 && solutions.every((_, idx) => Boolean(expandedSolutions[idx]));
              return (
                <div className="space-y-4" data-testid="blackboard-content-examples">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-base sm:text-lg font-display font-black text-[#0b2358]">
                        3. Worked Textbook &amp; Clarifying Examples ({solutions.length})
                      </h3>
                      <p className="text-xs text-slate-600">
                        Original textbook examples are clearly distinguished from supplementary clarifying examples.
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => selectStep('book_answers')}
                        className="px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-black cursor-pointer"
                      >
                        Go to 11. Book Answers
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const next: Record<number, boolean> = {};
                          solutions.forEach((_, idx) => {
                            next[idx] = !allExpanded;
                          });
                          setExpandedSolutions(next);
                          if (!allExpanded) markStepCompleted('examples');
                        }}
                        className="px-3.5 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-black cursor-pointer"
                      >
                        {allExpanded ? 'Collapse All' : 'Expand All'}
                      </button>
                    </div>
                  </div>

                  <div className="relative">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={solutionSearch}
                      onChange={(e) => setSolutionSearch(e.target.value)}
                      placeholder="Search textbook examples or step-by-step solutions..."
                      className="w-full pl-9 pr-3 py-2 rounded-xl bg-white border border-slate-300 text-xs sm:text-sm"
                    />
                  </div>

                  <div className="space-y-2.5">
                    {solutions.map((sol, idx) => {
                      const isOpen = Boolean(expandedSolutions[idx]);
                      const isSupplementary = String(sol.typeLabel || '').toLowerCase().includes('supplementary');
                      return (
                        <div key={idx} className="rounded-xl bg-white border border-slate-200 overflow-hidden">
                          <button
                            type="button"
                            onClick={() => {
                              setExpandedSolutions((prev) => ({ ...prev, [idx]: !prev[idx] }));
                              if (!isOpen) markStepCompleted('examples');
                            }}
                            className="w-full p-3.5 text-left flex items-start justify-between gap-3 hover:bg-slate-50 cursor-pointer"
                          >
                            <div>
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="text-[11px] font-black text-blue-700">
                                  {sol.qNo || `Example ${idx + 1}`}
                                </span>
                                <span
                                  className={`px-2 py-0.5 rounded-md text-[10px] font-black ${
                                    isSupplementary
                                      ? 'bg-purple-100 text-purple-900'
                                      : 'bg-emerald-100 text-emerald-900'
                                  }`}
                                >
                                  {sol.typeLabel || 'Textbook Example'}
                                </span>
                              </div>
                              <p className="text-sm font-bold text-slate-900 mt-1">{sol.question}</p>
                            </div>
                            {isOpen ? (
                              <ChevronUp className="w-4 h-4 text-slate-500 shrink-0 mt-1" />
                            ) : (
                              <ChevronDown className="w-4 h-4 text-slate-500 shrink-0 mt-1" />
                            )}
                          </button>
                          {isOpen && (
                            <div className="px-4 pb-4 pt-2 border-t border-slate-100 bg-emerald-50/40 text-xs sm:text-sm text-slate-800 whitespace-pre-line">
                              {sol.solution}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })()}

            {/* STEP 4: VIDEO & VISUAL DECK */}
            {activeStep === 'video' && (
              <div className="space-y-4" data-testid="blackboard-content-video">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base sm:text-lg font-display font-black text-[#0b2358]">
                      4. Chapter YouTube Video &amp; Visual Slide Lesson
                    </h3>
                    <span
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-black uppercase ${
                        hasLoadedVideo
                          ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                          : 'bg-amber-100 text-amber-900 border border-amber-300'
                      }`}
                    >
                      {hasLoadedVideo ? 'VIDEO LINKED' : 'VIDEO PENDING'}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        showVideoLinkForm ? setShowVideoLinkForm(false) : handleOpenVideoLinkForm()
                      }
                      className="px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Link2 className="w-3.5 h-3.5" />
                      <span>{hasLoadedVideo ? 'Change YouTube Link' : 'Link YouTube Video'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => markStepCompleted('video')}
                      className="px-3.5 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-black cursor-pointer"
                    >
                      Mark Video Watched
                    </button>
                  </div>
                </div>

                <div
                  data-testid="classroom-step4-youtube-screen"
                  className="rounded-2xl overflow-hidden border border-slate-700 bg-slate-950 shadow-md"
                >
                  <div className="px-4 py-2.5 bg-slate-900 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2 text-white font-black">
                      <span className="w-6 h-6 rounded-md bg-rose-600 text-white flex items-center justify-center shrink-0">
                        <MonitorPlay className="w-3.5 h-3.5" />
                      </span>
                      <span>{activeVideoScreenTitle}</span>
                    </div>
                    {watchOnYouTubeUrl && (
                      <a
                        href={watchOnYouTubeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sky-300 hover:text-white font-bold inline-flex items-center gap-1"
                      >
                        <span>Open on YouTube</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>

                  {hasLoadedVideo ? (
                    <div className="aspect-video bg-black">
                      {resolvedVideoUrls.directVideoUrl ? (
                        <video
                          controls
                          onEnded={() => markStepCompleted('video')}
                          className="w-full h-full"
                          src={resolvedVideoUrls.directVideoUrl}
                        />
                      ) : (
                        <iframe
                          src={resolvedVideoUrls.embedUrl}
                          title={activeVideoScreenTitle}
                          className="w-full h-full border-0"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                          referrerPolicy="strict-origin-when-cross-origin"
                          allowFullScreen
                        />
                      )}
                    </div>
                  ) : (
                    <div className="aspect-video bg-gradient-to-br from-slate-950 via-[#0f172a] to-[#1e1b4b] flex flex-col items-center justify-center text-center p-5 gap-3">
                      <div className="w-16 h-11 rounded-xl bg-rose-600 shadow-lg flex items-center justify-center text-white">
                        <PlayCircle className="w-8 h-8" />
                      </div>
                      <div className="space-y-1">
                        <p className="text-base font-display font-black text-white">
                          YouTube Classroom Screen Ready
                        </p>
                        <p className="text-xs text-sky-200 max-w-md">
                          No video is linked for this chapter yet. Click &ldquo;Link YouTube Video&rdquo; to attach a YouTube lesson URL, or open the official DIKSHA portal below.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleOpenVideoLinkForm}
                        className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Link2 className="w-3.5 h-3.5" />
                        <span>Link YouTube Video</span>
                      </button>
                    </div>
                  )}

                  {showVideoLinkForm && (
                    <form
                      onSubmit={handleSaveLinkedVideo}
                      className="p-4 bg-slate-900 border-t border-slate-700 space-y-2.5"
                    >
                      <div className="text-xs font-black text-sky-200">
                        Paste YouTube URL for Chapter {chapter.chapterNumber}: {chapter.chapterTitle}
                      </div>
                      <input
                        type="url"
                        value={videoLinkInput}
                        onChange={(e) => {
                          setVideoLinkInput(e.target.value);
                          if (videoLinkError) setVideoLinkError(null);
                        }}
                        placeholder="https://www.youtube.com/watch?v=... or https://youtu.be/..."
                        className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-600 text-xs text-white placeholder:text-slate-400 focus:outline-none focus:border-rose-500"
                      />
                      <input
                        type="text"
                        value={videoLinkTitleInput}
                        onChange={(e) => setVideoLinkTitleInput(e.target.value)}
                        placeholder="Optional video title"
                        className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white placeholder:text-slate-400 focus:outline-none focus:border-sky-500"
                      />
                      {videoLinkError && (
                        <p className="text-xs font-bold text-rose-300">{videoLinkError}</p>
                      )}
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="submit"
                          className="px-4 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-black cursor-pointer"
                        >
                          Link &amp; Load Video
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setShowVideoLinkForm(false);
                            setVideoLinkError(null);
                          }}
                          className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold cursor-pointer"
                        >
                          Cancel
                        </button>
                        {linkedChapterVideo && (
                          <button
                            type="button"
                            onClick={handleRemoveLinkedVideo}
                            className="px-3 py-1.5 rounded-lg bg-rose-950/80 hover:bg-rose-900 border border-rose-700 text-rose-200 text-xs font-bold inline-flex items-center gap-1 cursor-pointer ml-auto"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>Unlink</span>
                          </button>
                        )}
                      </div>
                    </form>
                  )}
                </div>

                {(masterChapter.videoPrimer?.officialPortalUrl ||
                  masterChapter.videoPrimer?.dikshaSearchUrl) && (
                  <div className="flex flex-wrap gap-2">
                    {masterChapter.videoPrimer?.officialPortalUrl && (
                      <a
                        href={masterChapter.videoPrimer.officialPortalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-black inline-flex items-center gap-1.5"
                      >
                        <span>Official Board Portal</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                    {masterChapter.videoPrimer?.dikshaSearchUrl && (
                      <a
                        href={masterChapter.videoPrimer.dikshaSearchUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3.5 py-2 rounded-xl bg-white border border-slate-300 text-slate-900 text-xs font-black inline-flex items-center gap-1.5"
                      >
                        <span>Search on DIKSHA</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                )}

                <ChapterPresentationPlayer
                  chapter={chapter}
                  board={board}
                  classLevel={classLevel}
                  subject={subject}
                  medium={medium}
                />
              </div>
            )}

            {/* STEP 5: PRACTICE + MATCH GAME */}
            {activeStep === 'practice' && (
              <div className="space-y-4" data-testid="blackboard-content-practice">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-base sm:text-lg font-display font-black text-[#0b2358]">
                    5. Interactive Chapter Practice
                  </h3>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setPracticeSubTab('questions')}
                      className={`px-3 py-1.5 rounded-xl text-xs font-black cursor-pointer ${
                        practiceSubTab === 'questions'
                          ? 'bg-[#1d4ed8] text-white'
                          : 'bg-white border border-slate-300 text-slate-800'
                      }`}
                    >
                      Practice Questions
                    </button>
                    <button
                      type="button"
                      onClick={() => setPracticeSubTab('match')}
                      className={`px-3 py-1.5 rounded-xl text-xs font-black cursor-pointer ${
                        practiceSubTab === 'match'
                          ? 'bg-[#1d4ed8] text-white'
                          : 'bg-white border border-slate-300 text-slate-800'
                      }`}
                    >
                      Match Game ({Object.keys(matchedMap).length}/{matchPairs.length})
                    </button>
                  </div>
                </div>

                {practiceSubTab === 'questions' ? (
                  <div className="space-y-3">
                    {masterChapter.worksheetsAndModelPaper.questions.map((wq, qIdx) => {
                      const picked = practicePicks[qIdx];
                      const showResult = practiceChecked || (isTeacher && showTeacherTierKey);
                      return (
                        <div key={qIdx} className="p-4 rounded-xl bg-white border border-slate-200 space-y-2.5">
                          <p className="text-sm font-bold text-slate-900">
                            Q{qIdx + 1}. {wq.q}
                          </p>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {wq.options.map((opt, oIdx) => {
                              const isPicked = picked === oIdx;
                              const isRight = oIdx === wq.answer;
                              let cls = 'bg-slate-50 border-slate-200 text-slate-800 hover:border-blue-400';
                              if (showResult) {
                                if (isRight) cls = 'bg-emerald-50 border-emerald-500 text-emerald-950 font-bold';
                                else if (isPicked && !isRight) cls = 'bg-rose-50 border-rose-400 text-rose-900';
                              } else if (isPicked) {
                                cls = 'bg-[#1d4ed8] border-[#1d4ed8] text-white font-bold';
                              }
                              return (
                                <button
                                  key={oIdx}
                                  type="button"
                                  onClick={() => setPracticePicks((prev) => ({ ...prev, [qIdx]: oIdx }))}
                                  className={`p-3 rounded-xl border text-left text-xs sm:text-sm cursor-pointer transition-colors ${cls}`}
                                >
                                  {String.fromCharCode(65 + oIdx)}. {opt}
                                </button>
                              );
                            })}
                          </div>
                          {showResult && wq.explanation && (
                            <p className="text-xs text-emerald-900 bg-emerald-50 p-2.5 rounded-lg">
                              {wq.explanation}
                            </p>
                          )}
                        </div>
                      );
                    })}

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setPracticeChecked(true);
                          markStepCompleted('practice');
                        }}
                        className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black cursor-pointer"
                      >
                        Check Practice Answers
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setPracticePicks({});
                          setPracticeChecked(false);
                        }}
                        className="px-4 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-800 text-xs font-black cursor-pointer"
                      >
                        Reset
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {matchFeedback && (
                      <div className="p-3 rounded-xl bg-sky-50 border border-sky-200 text-xs font-bold text-slate-900 flex items-center justify-between gap-2">
                        <span>{matchFeedback} (Attempts: {matchAttempts})</span>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedLeftTerm(null);
                            setMatchedMap({});
                            setMatchAttempts(0);
                            setMatchFeedback(null);
                            setMatchShuffleSeed((s) => s + 1);
                          }}
                          className="px-3 py-1 rounded-lg bg-slate-900 text-white font-black cursor-pointer"
                        >
                          Play Again
                        </button>
                      </div>
                    )}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div className="space-y-2">
                        {matchPairs.map((pair) => {
                          const isMatched = Boolean(matchedMap[pair.term]);
                          const isSelected = selectedLeftTerm === pair.term;
                          return (
                            <button
                              key={pair.term}
                              type="button"
                              disabled={isMatched}
                              onClick={() => {
                                setSelectedLeftTerm(pair.term);
                                setMatchFeedback(`Selected "${pair.term}" — choose its match on the right.`);
                              }}
                              className={`w-full p-3 rounded-xl border text-left text-xs font-bold flex items-center justify-between gap-2 cursor-pointer ${
                                isMatched
                                  ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
                                  : isSelected
                                  ? 'bg-[#1d4ed8] border-[#1d4ed8] text-white'
                                  : 'bg-white border-slate-200 hover:border-blue-400 text-slate-900'
                              }`}
                            >
                              <span>{pair.term}</span>
                              {isMatched && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                            </button>
                          );
                        })}
                      </div>
                      <div className="space-y-2">
                        {shuffledRightMatches.map((pair) => {
                          const isMatched = Object.values(matchedMap).includes(pair.match);
                          return (
                            <button
                              key={`${pair.term}-clue`}
                              type="button"
                              disabled={isMatched}
                              onClick={() => handlePickRightMatch(pair)}
                              className={`w-full p-3 rounded-xl border text-left text-xs cursor-pointer ${
                                isMatched
                                  ? 'bg-emerald-50 border-emerald-400 text-emerald-950 font-bold'
                                  : 'bg-white border-slate-200 hover:border-amber-400 text-slate-800'
                              }`}
                            >
                              {pair.match}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* STEP 6: KEY WORDS */}
            {activeStep === 'keywords' && (
              <div className="space-y-4" data-testid="blackboard-content-keywords">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-base sm:text-lg font-display font-black text-[#0b2358]">
                    6. Textbook Key Words, Meanings &amp; Chapter Context (
                    {(chapter.difficultWordsAndMeanings?.length || 0) + keyDefinitions.length})
                  </h3>
                  <button
                    type="button"
                    onClick={() => markStepCompleted('keywords')}
                    className="px-3.5 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-black cursor-pointer"
                  >
                    Mark Key Words Learned
                  </button>
                </div>

                {chapter.difficultWordsAndMeanings && chapter.difficultWordsAndMeanings.length > 0 && (
                  <div className="space-y-2.5">
                    <h4 className="text-xs font-black uppercase tracking-wider text-slate-600">
                      Extracted Textbook Vocabulary ({chapter.difficultWordsAndMeanings.length} Words)
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {chapter.difficultWordsAndMeanings.map((w, idx) => (
                        <div key={idx} className="p-4 rounded-xl bg-white border border-sky-200 shadow-2xs space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-black text-[#1d4ed8]">{w.word}</span>
                            <button
                              type="button"
                              onClick={() =>
                                void speechService.startStoryNarration(
                                  [`${w.word}. ${w.meaning}. ${w.usageExample}`],
                                  narrationLanguage,
                                  () => {}
                                )
                              }
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-50 hover:bg-sky-100 border border-sky-200 text-[11px] font-bold text-[#1d4ed8] cursor-pointer"
                            >
                              <Volume2 className="w-3.5 h-3.5" />
                              <span>Hear</span>
                            </button>
                          </div>
                          <p className="text-xs sm:text-sm text-slate-800 font-semibold leading-relaxed">
                            {w.meaning}
                          </p>
                          {w.usageExample && (
                            <p className="text-xs text-slate-600 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-100">
                              <strong>Chapter Context:</strong> {w.usageExample}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="space-y-2.5">
                  <h4 className="text-xs font-black uppercase tracking-wider text-slate-600">
                    Key Terms &amp; Definitions ({keyDefinitions.length})
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {keyDefinitions.map((item, idx) => (
                      <div key={idx} className="p-4 rounded-xl bg-white border border-sky-200 shadow-2xs space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-black text-[#1d4ed8]">{item.term}</span>
                          <button
                            type="button"
                            onClick={() =>
                              void speechService.startStoryNarration(
                                [`${item.term}. ${item.meaning}`],
                                narrationLanguage,
                                () => {}
                              )
                            }
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-50 hover:bg-sky-100 border border-sky-200 text-[11px] font-bold text-[#1d4ed8] cursor-pointer"
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                            <span>Hear</span>
                          </button>
                        </div>
                        <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">{item.meaning}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* STEP 7: WORKSHEET */}
            {activeStep === 'worksheet' && (
              <div className="space-y-4" data-testid="blackboard-content-worksheet">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-base sm:text-lg font-display font-black text-[#0b2358]">
                    7. Chapter Printable &amp; Practice Worksheet
                  </h3>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        markStepCompleted('worksheet');
                        handleDownloadWorksheetPdf();
                      }}
                      className="px-4 py-2 rounded-xl bg-[#7c3aed] hover:bg-[#6d28d9] text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download Worksheet (A4)</span>
                    </button>
                    {isTeacher && (
                      <button
                        type="button"
                        onClick={() =>
                          printExamPaperA4({
                            paper: masterChapter.teacher.examBlueprint25.printableExamPaper,
                            includeSolutions: showTeacherTierKey,
                          })
                        }
                        className="px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>25M Exam Paper</span>
                      </button>
                    )}
                  </div>
                </div>

                {chapter.classNotebookExercises && chapter.classNotebookExercises.length > 0 && (
                  <div className="space-y-2.5">
                    {chapter.classNotebookExercises.map((nb, idx) => {
                      const keyIdx = idx + 100;
                      return (
                        <div key={nb.id || idx} className="p-4 rounded-xl bg-white border border-slate-200 space-y-2">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <span className="text-[11px] font-black text-violet-700">
                                {nb.qNo} • {nb.typeLabel}
                              </span>
                              <p className="text-sm font-bold text-slate-900 whitespace-pre-line mt-0.5">
                                {nb.prompt}
                              </p>
                            </div>
                            <span className="text-xs font-mono font-bold text-slate-600 shrink-0">
                              [{nb.marks}M]
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setRevealedModelAnswers((prev) => ({ ...prev, [keyIdx]: !prev[keyIdx] }));
                              markStepCompleted('worksheet');
                            }}
                            className="text-xs font-black text-[#1d4ed8] hover:underline cursor-pointer"
                          >
                            {revealedModelAnswers[keyIdx] ? 'Hide Answer Key' : 'Show Answer Key'}
                          </button>
                          {revealedModelAnswers[keyIdx] && (
                            <p className="text-xs sm:text-sm text-slate-800 bg-emerald-50 p-3 rounded-lg whitespace-pre-line">
                              {nb.modelAnswer}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {masterChapter.worksheetsAndModelPaper.testQuestions.length > 0 ? (
                  <div className="space-y-2.5">
                    {masterChapter.worksheetsAndModelPaper.testQuestions.map((tq, i) => (
                      <div key={i} className="p-4 rounded-xl bg-white border border-slate-200 space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm font-bold text-slate-900">
                            {tq.qNo || `Q${i + 1}`}. {tq.question}
                          </p>
                          <span className="text-xs font-mono font-bold text-slate-600 shrink-0">
                            [{tq.marks}M]
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setRevealedModelAnswers((prev) => ({ ...prev, [i]: !prev[i] }));
                            markStepCompleted('worksheet');
                          }}
                          className="text-xs font-black text-[#1d4ed8] hover:underline cursor-pointer"
                        >
                          {revealedModelAnswers[i] ? 'Hide Model Answer' : 'Show Model Answer'}
                        </button>
                        {revealedModelAnswers[i] && (
                          <p className="text-xs sm:text-sm text-slate-800 bg-emerald-50 p-3 rounded-lg whitespace-pre-line">
                            {tq.modelAnswer}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-4 rounded-xl bg-white border border-slate-200 space-y-2 text-sm text-slate-800">
                    {worksheetPreviewLines.map((line, i) => (
                      <p key={i}>
                        {i + 1}. {line}
                      </p>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* STEP 8: QUIZ */}
            {activeStep === 'quiz' && (
              <div className="space-y-4" data-testid="blackboard-content-quiz">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-base sm:text-lg font-display font-black text-[#0b2358]">
                      8. Chapter Quiz ({quizQuestions.length} Questions)
                    </h3>
                    <p className="text-xs text-slate-600">
                      {quizSubmitted
                        ? `Score: ${quizScore.correct} / ${quizScore.total} (${quizScore.pct}%)`
                        : `Answered ${quizScore.answered} of ${quizScore.total}`}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {isTeacher && (
                      <button
                        type="button"
                        onClick={() => setTeacherRevealQuizKey((v) => !v)}
                        className="px-3 py-1.5 rounded-xl bg-white border border-slate-300 text-xs font-black cursor-pointer"
                      >
                        {teacherRevealQuizKey ? 'Hide Answer Key' : 'Show Answer Key'}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setQuizAnswers({});
                        setQuizSubmitted(false);
                      }}
                      className="px-3.5 py-1.5 rounded-xl bg-white border border-slate-300 text-xs font-black inline-flex items-center gap-1 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Retry Quiz</span>
                    </button>
                  </div>
                </div>

                <div className="space-y-3">
                  {quizQuestions.map((q, qIdx) => {
                    const picked = quizAnswers[qIdx];
                    const showFeedback = quizSubmitted || (isTeacher && teacherRevealQuizKey);
                    return (
                      <div key={qIdx} className="p-4 rounded-xl bg-white border border-slate-200 space-y-2.5">
                        <p className="text-sm font-bold text-slate-900">
                          {qIdx + 1}. {q.question}
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {q.options.map((opt, oIdx) => {
                            const isPicked = picked === oIdx;
                            const isRight = oIdx === q.correctIndex;
                            let cls = 'bg-slate-50 border-slate-200 text-slate-800 hover:border-blue-400';
                            if (showFeedback) {
                              if (isRight) cls = 'bg-emerald-50 border-emerald-500 text-emerald-950 font-black';
                              else if (isPicked && !isRight) cls = 'bg-rose-50 border-rose-400 text-rose-900 font-bold';
                            } else if (isPicked) {
                              cls = 'bg-[#1d4ed8] border-[#1d4ed8] text-white font-bold';
                            }
                            return (
                              <button
                                key={oIdx}
                                type="button"
                                disabled={quizSubmitted}
                                onClick={() => setQuizAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))}
                                className={`p-3 rounded-xl border text-left text-xs sm:text-sm cursor-pointer ${cls}`}
                              >
                                {String.fromCharCode(65 + oIdx)}. {opt}
                              </button>
                            );
                          })}
                        </div>
                        {showFeedback && q.explanation && (
                          <p className="text-xs text-slate-700 bg-slate-50 p-2.5 rounded-lg">
                            {q.explanation}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>

                {!quizSubmitted && (
                  <button
                    type="button"
                    onClick={handleSubmitQuiz}
                    className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-black cursor-pointer"
                  >
                    Submit Quiz ({quizScore.answered}/{quizScore.total})
                  </button>
                )}
              </div>
            )}

            {/* STEP 9: REVISION */}
            {activeStep === 'revision' && (
              <div className="space-y-4" data-testid="blackboard-content-revision">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-base sm:text-lg font-display font-black text-[#0b2358]">
                    9. Quick Revision Notes &amp; Formulas
                  </h3>
                  <button
                    type="button"
                    onClick={() => {
                      markStepCompleted('revision');
                      printChapterStudySheetA4({
                        mode: 'chapter_notes',
                        board,
                        classLevel,
                        subject,
                        chapter,
                      });
                    }}
                    className="px-3.5 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Print Revision Notes</span>
                  </button>
                </div>

                <LessonAudioNarratorBar
                  lessonTitle={`${chapter.chapterTitle} — Revision Summary`}
                  narrationParagraphs={summaryPoints}
                  languageOrMedium={narrationLanguage}
                  classLevelLabel={classLevel}
                  isTeacherMode={isTeacher}
                  compact
                />

                <div className="space-y-2">
                  {summaryPoints.map((pt, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-xl bg-white border border-slate-200 text-xs sm:text-sm text-slate-800 flex items-start gap-2.5"
                    >
                      <span className="font-mono text-xs font-black text-[#1d4ed8] shrink-0 mt-0.5">
                        {idx + 1}.
                      </span>
                      <span>{pt}</span>
                    </div>
                  ))}
                </div>

                {masterChapter.revisionNotes.formulas.length > 0 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {masterChapter.revisionNotes.formulas.map((f, idx) => (
                      <div key={idx} className="p-3.5 rounded-xl bg-indigo-50/70 border border-indigo-200 space-y-1">
                        <div className="text-xs font-black text-indigo-900">{f.name}</div>
                        <div className="text-sm font-mono font-bold text-slate-950">{f.formula}</div>
                        <div className="text-xs text-slate-700">{f.description}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* STEP 10: ASSESSMENT & ASK DOUBTS */}
            {activeStep === 'assessment' && (
              <div className="space-y-4" data-testid="blackboard-content-assessment">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-base sm:text-lg font-display font-black text-[#0b2358]">
                    10. Chapter Assessment, Marks Distribution &amp; Evaluation
                  </h3>
                  <button
                    type="button"
                    onClick={() => onOpenFullSnapSolve(chapterHeaderLabel)}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-purple-700 text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Wand2 className="w-3.5 h-3.5 text-amber-300" />
                    <span>Open SnapSolve AI Help</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="p-4 rounded-xl bg-sky-50 border border-sky-200">
                    <div className="text-[11px] font-black uppercase text-sky-800">Steps Completed</div>
                    <div className="text-2xl font-display font-black text-[#0b2358] mt-1">
                      {completedStepsCount} / {CLASSROOM_STEPS.length}
                    </div>
                  </div>
                  <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200">
                    <div className="text-[11px] font-black uppercase text-emerald-800">Quiz Readiness</div>
                    <div className="text-2xl font-display font-black text-emerald-900 mt-1">
                      {quizSubmitted ? `${quizScore.pct}%` : 'Ready'}
                    </div>
                  </div>
                  <div className="p-4 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-between gap-2">
                    <div>
                      <div className="text-[11px] font-black uppercase text-indigo-800">Total Assessment</div>
                      <div className="text-xs font-bold text-indigo-950 mt-0.5">
                        {masterChapter.teacher.examBlueprint25.totalMarks} Marks ({masterChapter.teacher.examBlueprint25.durationMinutes} Mins)
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => selectStep('quiz')}
                      className="px-3 py-1.5 rounded-lg bg-[#1d4ed8] text-white text-xs font-black cursor-pointer"
                    >
                      Take Quiz
                    </button>
                  </div>
                </div>

                {/* Marks Distribution Table (Knowledge, Understanding, Application, Skill) */}
                <div className="p-4 rounded-2xl bg-white border border-slate-200 space-y-2.5">
                  <h4 className="text-sm font-black text-slate-900">
                    Assessment Marks Distribution &amp; Evaluation Criteria
                  </h4>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {masterChapter.teacher.examBlueprint25.blueprintRows.map((row, idx) => (
                      <div key={idx} className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                        <div className="text-xs font-black text-[#1d4ed8]">{row.objective}</div>
                        <div className="text-sm font-bold text-slate-900 mt-0.5">
                          {row.marks} Marks ({row.percentage}%)
                        </div>
                        <div className="text-[11px] text-slate-600 mt-0.5">{row.questionTypes}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Chapter Evaluation Questions (Knowledge / Understanding / Application) with Answer Keys */}
                {chapter.qaBank && chapter.qaBank.length > 0 && (
                  <div className="p-4 rounded-2xl bg-white border border-slate-200 space-y-2.5">
                    <h4 className="text-sm font-black text-slate-900">
                      Chapter Assessment Questions &amp; Answer Key ({chapter.qaBank.length} Questions)
                    </h4>
                    <div className="space-y-2">
                      {chapter.qaBank.map((qa, idx) => {
                        const aIdx = idx + 200;
                        return (
                          <div key={qa.id || idx} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <span className="text-[11px] font-black text-indigo-700">
                                  Q{idx + 1} • {qa.formatLabel}
                                </span>
                                <p className="text-xs sm:text-sm font-bold text-slate-900 mt-0.5 whitespace-pre-line">
                                  {qa.question}
                                </p>
                              </div>
                              <span className="text-xs font-mono font-bold text-slate-700 shrink-0">
                                [{qa.marks}M]
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                setRevealedModelAnswers((prev) => ({ ...prev, [aIdx]: !prev[aIdx] }));
                                markStepCompleted('assessment');
                              }}
                              className="text-xs font-black text-emerald-700 hover:underline cursor-pointer"
                            >
                              {revealedModelAnswers[aIdx] ? 'Hide Answer Key & Criteria' : 'Show Answer Key & Criteria'}
                            </button>
                            {revealedModelAnswers[aIdx] && (
                              <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs sm:text-sm text-slate-900 space-y-1 whitespace-pre-line">
                                <div>
                                  <strong>Verified Answer:</strong> {qa.answer}
                                </div>
                                {qa.examTip && (
                                  <div className="text-xs text-emerald-900">
                                    <strong>Evaluation Criterion:</strong> {qa.examTip}
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="p-4 rounded-2xl bg-white border border-slate-200 space-y-3">
                  <h4 className="text-sm font-black text-slate-900">Ask a Question about this Chapter</h4>
                  {suggestedDoubts.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {suggestedDoubts.map((prompt, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            setDoubtInput(prompt);
                            setDoubtAnswer(resolveChapterDoubt(prompt));
                            markStepCompleted('assessment');
                          }}
                          className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-sky-50 border border-slate-200 text-xs font-bold text-slate-800 cursor-pointer"
                        >
                          {prompt}
                        </button>
                      ))}
                    </div>
                  )}
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={doubtInput}
                      onChange={(e) => setDoubtInput(e.target.value)}
                      placeholder={`Ask any doubt from ${chapter.chapterTitle}...`}
                      className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                    />
                    <button
                      type="button"
                      disabled={!doubtInput.trim()}
                      onClick={() => {
                        setDoubtAnswer(resolveChapterDoubt(doubtInput));
                        markStepCompleted('assessment');
                      }}
                      className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-45 text-white text-xs font-black inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Sparkles className="w-4 h-4" />
                      <span>Get Answer</span>
                    </button>
                  </div>
                  {doubtAnswer && (
                    <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200 text-xs sm:text-sm text-slate-900 whitespace-pre-line">
                      {doubtAnswer}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* STEP 11: BOOK ANSWERS (Exact Textbook Exercises & Activities) */}
            {activeStep === 'book_answers' && (() => {
              const sq = solutionSearch.trim().toLowerCase();
              const solutions = bookAnswerItems.filter(
                (s) =>
                  !sq ||
                  s.question.toLowerCase().includes(sq) ||
                  s.solution.toLowerCase().includes(sq)
              );
              const allExpanded =
                solutions.length > 0 &&
                solutions.every((_, idx) => Boolean(expandedSolutions[idx + 500]));
              return (
                <div className="space-y-4" data-testid="blackboard-content-book_answers">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-base sm:text-lg font-display font-black text-[#0b2358]">
                        11. Official Textbook Exercises &amp; Book Answers ({solutions.length})
                      </h3>
                      <p className="text-xs text-slate-600">
                        Source: {chapter.textbookRef} — Original textbook exercise sequence &amp; verified solutions.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const next: Record<number, boolean> = { ...expandedSolutions };
                        solutions.forEach((_, idx) => {
                          next[idx + 500] = !allExpanded;
                        });
                        setExpandedSolutions(next);
                        if (!allExpanded) markStepCompleted('book_answers');
                      }}
                      className="px-3.5 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-black cursor-pointer"
                    >
                      {allExpanded ? 'Collapse All' : 'Expand All'}
                    </button>
                  </div>

                  <div className="space-y-2.5">
                    {solutions.map((sol, idx) => {
                      const sKey = idx + 500;
                      const isOpen =
                        expandedSolutions[sKey] !== undefined ? Boolean(expandedSolutions[sKey]) : true;
                      return (
                        <div key={idx} className="rounded-xl bg-white border border-amber-200 overflow-hidden shadow-2xs">
                          <button
                            type="button"
                            onClick={() => {
                              setExpandedSolutions((prev) => ({ ...prev, [sKey]: !isOpen }));
                              markStepCompleted('book_answers');
                            }}
                            className="w-full p-3.5 text-left flex items-start justify-between gap-3 hover:bg-amber-50/40 cursor-pointer"
                          >
                            <div>
                              <span className="text-[11px] font-black text-amber-800">
                                {sol.qNo || `Textbook Exercise ${idx + 1}`}
                                {sol.typeLabel ? ` • ${sol.typeLabel}` : ''}
                                {sol.marks ? ` • ${sol.marks} Marks` : ''}
                              </span>
                              <p className="text-sm font-bold text-slate-900 mt-0.5 whitespace-pre-line">
                                {sol.question}
                              </p>
                            </div>
                            {isOpen ? (
                              <ChevronUp className="w-4 h-4 text-slate-500 shrink-0 mt-1" />
                            ) : (
                              <ChevronDown className="w-4 h-4 text-slate-500 shrink-0 mt-1" />
                            )}
                          </button>
                          {isOpen && (
                            <div className="px-4 pb-4 pt-2 border-t border-amber-100 bg-emerald-50/50 text-xs sm:text-sm text-slate-900 whitespace-pre-line">
                              {sol.solution}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })()}
          </div>
        </div>

        {/* Quick Tools Horizontal Bar directly below Blackboard */}
        <aside className="lg:col-span-12 rounded-2xl bg-white border border-sky-200 shadow-sm overflow-hidden">
          <div className="bg-gradient-to-r from-[#1d4ed8] to-[#0284c7] text-white px-4 py-2.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ClipboardCheck className="w-4 h-4 text-amber-300" />
              <h3 className="text-sm font-display font-black">Quick Classroom Tools</h3>
            </div>
            <span className="text-[11px] font-bold text-sky-100">One-click chapter actions</span>
          </div>
          <div className="p-3 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            <button
              type="button"
              onClick={() => selectStep('worksheet')}
              className="w-full p-2.5 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 flex items-center gap-3 text-left transition-colors cursor-pointer"
            >
              <span className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0">
                <FileText className="w-4 h-4" />
              </span>
              <span className="text-xs font-black text-slate-900">Create Worksheet</span>
            </button>

            <button
              type="button"
              onClick={() => selectStep('quiz')}
              className="w-full p-2.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 flex items-center gap-3 text-left transition-colors cursor-pointer"
            >
              <span className="w-9 h-9 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0">
                <Trophy className="w-4 h-4" />
              </span>
              <span className="text-xs font-black text-slate-900">Take Quiz</span>
            </button>

            <button
              type="button"
              onClick={() => selectStep('revision')}
              className="w-full p-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 flex items-center gap-3 text-left transition-colors cursor-pointer"
            >
              <span className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                <BookOpen className="w-4 h-4" />
              </span>
              <span className="text-xs font-black text-slate-900">View Notes</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadChapterPdf}
              className="w-full p-2.5 rounded-xl bg-orange-50 hover:bg-orange-100 border border-orange-200 flex items-center gap-3 text-left transition-colors cursor-pointer"
            >
              <span className="w-9 h-9 rounded-xl bg-orange-600 text-white flex items-center justify-center shrink-0">
                <Download className="w-4 h-4" />
              </span>
              <span className="text-xs font-black text-slate-900">Download PDF</span>
            </button>

            <button
              type="button"
              onClick={() => selectStep('video')}
              className="w-full p-2.5 rounded-xl bg-violet-50 hover:bg-violet-100 border border-violet-200 flex items-center gap-3 text-left transition-colors cursor-pointer"
            >
              <span className="w-9 h-9 rounded-xl bg-violet-600 text-white flex items-center justify-center shrink-0">
                <PlayCircle className="w-4 h-4" />
              </span>
              <span className="text-xs font-black text-slate-900">Watch More Videos</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenFullSnapSolve(chapterHeaderLabel)}
              className="w-full p-2.5 rounded-xl bg-cyan-50 hover:bg-cyan-100 border border-cyan-200 flex items-center gap-3 text-left transition-colors cursor-pointer"
            >
              <span className="w-9 h-9 rounded-xl bg-cyan-600 text-white flex items-center justify-center shrink-0">
                <Wand2 className="w-4 h-4" />
              </span>
              <span className="text-xs font-black text-slate-900">Ask AI Help</span>
            </button>
          </div>
        </aside>
      </div>

      {/* 4. BOTTOM FOUR CARDS ROW (Related Activities | Practice Questions | Worksheet | Your Progress) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* Card 1: Related Activities */}
        <div className="rounded-2xl bg-white border border-sky-200 shadow-sm overflow-hidden flex flex-col">
          <div className="bg-gradient-to-r from-[#1d4ed8] to-[#0284c7] text-white px-4 py-2.5 flex items-center gap-2">
            <Gamepad2 className="w-4 h-4 text-amber-300" />
            <h3 className="text-sm font-display font-black">Related Activities</h3>
          </div>
          <div className="p-3.5 flex-1 flex flex-col justify-between gap-3">
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => {
                  setPracticeSubTab('match');
                  selectStep('practice');
                }}
                className="p-2.5 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-center space-y-1 cursor-pointer"
              >
                <Layers className="w-5 h-5 text-blue-600 mx-auto" />
                <span className="block text-[11px] font-extrabold text-slate-800 leading-tight">
                  Match Game
                </span>
              </button>
              <button
                type="button"
                onClick={() => selectStep('book_answers')}
                className="p-2.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-center space-y-1 cursor-pointer"
              >
                <BookOpenCheck className="w-5 h-5 text-amber-600 mx-auto" />
                <span className="block text-[11px] font-extrabold text-slate-800 leading-tight">
                  Book Answers
                </span>
              </button>
              <button
                type="button"
                onClick={() =>
                  onNavigateTab ? onNavigateTab('educational-games', subject) : selectStep('practice')
                }
                className="p-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-center space-y-1 cursor-pointer"
              >
                <Sparkles className="w-5 h-5 text-emerald-600 mx-auto" />
                <span className="block text-[11px] font-extrabold text-slate-800 leading-tight">
                  Fun Games
                </span>
              </button>
            </div>
            <button
              type="button"
              onClick={() =>
                onNavigateTab ? onNavigateTab('educational-games', subject) : selectStep('practice')
              }
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#6366f1] to-[#7c3aed] hover:from-[#4f46e5] hover:to-[#6d28d9] text-white text-xs font-black inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>Play More Activities</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Card 2: Practice Questions Quick Check */}
        <div className="rounded-2xl bg-white border border-sky-200 shadow-sm overflow-hidden flex flex-col">
          <div className="bg-gradient-to-r from-[#1d4ed8] to-[#0284c7] text-white px-4 py-2.5 flex items-center gap-2">
            <HelpCircle className="w-4 h-4 text-amber-300" />
            <h3 className="text-sm font-display font-black">Practice Questions</h3>
          </div>
          <div className="p-3.5 flex-1 flex flex-col justify-between gap-2.5">
            {sampleQuestion ? (
              <>
                <p className="text-xs font-extrabold text-slate-900 line-clamp-2">
                  Q. {sampleQuestion.question}
                </p>
                <div className="space-y-1">
                  {sampleQuestion.options.slice(0, 4).map((opt, idx) => {
                    const isPicked = quickPick === idx;
                    const isRight = idx === sampleQuestion.correctIndex;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          setQuickPick(idx);
                          setQuickChecked(false);
                        }}
                        className={`w-full px-2.5 py-1.5 rounded-lg border text-left text-[11px] font-bold flex items-center justify-between gap-1.5 cursor-pointer ${
                          quickChecked
                            ? isRight
                              ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                              : isPicked
                              ? 'bg-rose-50 border-rose-400 text-rose-900'
                              : 'bg-slate-50 border-slate-200 text-slate-700'
                            : isPicked
                            ? 'bg-sky-50 border-blue-500 text-blue-950'
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <span className="truncate">
                          {String.fromCharCode(65 + idx)}. {opt}
                        </span>
                        {quickChecked && isRight && (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        )}
                        {quickChecked && isPicked && !isRight && (
                          <XCircle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
                <button
                  type="button"
                  disabled={quickPick === null}
                  onClick={() => {
                    setQuickChecked(true);
                    markStepCompleted('practice');
                  }}
                  className="w-full py-2 rounded-xl bg-gradient-to-r from-[#2563eb] to-[#1d4ed8] disabled:opacity-50 text-white text-xs font-black cursor-pointer"
                >
                  {quickChecked
                    ? quickPick === sampleQuestion.correctIndex
                      ? 'Correct Answer!'
                      : 'Try Full Quiz ->'
                    : 'Submit Answer'}
                </button>
              </>
            ) : (
              <div className="text-xs text-slate-600 space-y-3">
                <p>Interactive chapter questions are available in Step 5 &amp; Step 8.</p>
                <button
                  type="button"
                  onClick={() => selectStep('quiz')}
                  className="w-full py-2 rounded-xl bg-[#1d4ed8] text-white font-black cursor-pointer"
                >
                  Open Chapter Quiz
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Card 3: Worksheet Preview */}
        <div className="rounded-2xl bg-white border border-sky-200 shadow-sm overflow-hidden flex flex-col">
          <div className="bg-gradient-to-r from-[#1d4ed8] to-[#0284c7] text-white px-4 py-2.5 flex items-center gap-2">
            <FileText className="w-4 h-4 text-amber-300" />
            <h3 className="text-sm font-display font-black">Worksheet</h3>
          </div>
          <div className="p-3.5 flex-1 flex flex-col justify-between gap-3">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5 text-[11px] text-slate-700">
              <div className="font-display font-black text-center text-slate-900 underline truncate">
                {chapter.chapterTitle}
              </div>
              {worksheetPreviewLines.map((line, i) => (
                <p key={i} className="truncate border-b border-dashed border-slate-300 pb-1">
                  {i + 1}. {line}
                </p>
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                markStepCompleted('worksheet');
                handleDownloadWorksheetPdf();
              }}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#7c3aed] to-[#6366f1] hover:from-[#6d28d9] hover:to-[#4f46e5] text-white text-xs font-black inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Worksheet</span>
            </button>
          </div>
        </div>

        {/* Card 4: Your Progress Ring */}
        <div className="rounded-2xl bg-white border border-sky-200 shadow-sm overflow-hidden flex flex-col">
          <div className="bg-gradient-to-r from-[#1d4ed8] to-[#0284c7] text-white px-4 py-2.5 flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-amber-300" />
            <h3 className="text-sm font-display font-black">Your Progress</h3>
          </div>
          <div className="p-3.5 flex-1 flex flex-col justify-between gap-3">
            <div className="flex items-center gap-3">
              <CircularProgressRing percentage={classroomProgressPct} size={86} strokeWidth={10} />
              <div className="space-y-1.5 text-xs">
                <div className="flex items-center gap-1.5 font-bold text-slate-800">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>Steps Done: {completedStepsCount}/{CLASSROOM_STEPS.length}</span>
                </div>
                <div className="flex items-center gap-1.5 font-bold text-slate-800">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>
                    Quiz Score: {quizSubmitted ? `${quizScore.pct}%` : 'Not Taken'}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 font-bold text-slate-800">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>Medium: {medium}</span>
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                if (onViewFullReport) {
                  onViewFullReport();
                } else if (onNavigateTab) {
                  onNavigateTab('certificates');
                }
              }}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#16a34a] to-[#22c55e] hover:from-[#15803d] hover:to-[#16a34a] text-white text-xs font-black inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>View Full Report</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
