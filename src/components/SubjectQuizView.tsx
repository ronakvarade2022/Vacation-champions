import React, { useState, useEffect, useMemo, useRef } from 'react';
import { buildDeterministicExamAttemptId } from '../services/examSyncQueueService';
import { useApp } from '../context/AppContext';
import { ClassLevel, EducationBoard, SubjectName, QuizQuestion, QuestionType, QuizLevel } from '../types';
import { randomizeQuizQuestions } from '../services/answerRandomizerService';
import confetti from 'canvas-confetti';
import { 
  CheckCircle, 
  XCircle, 
  Sparkles, 
  RotateCcw, 
  ShieldCheck, 
  AlertTriangle, 
  Loader2, 
  Lock, 
  Layers, 
  Award, 
  Play, 
  Check, 
  Trophy, 
  ChevronRight, 
  Flame,
  Search,
  BookOpen
} from 'lucide-react';
import { UniversalExamShell, ExamPaletteItem } from './exam/UniversalExamShell';
import {
  enterElementFullscreen,
  exitElementFullscreen,
  requestReturnToDashboard,
} from '../hooks/useExamFullscreen';

import {
  ALL_BOARDS,
  canAccessSubject,
  getBoardClassSubscriptionInfo,
  getBoardShortLabel
} from '../utils/subscriptionAccess';
import { PlanUpgradePromptModal } from './PlanUpgradePromptModal';
import { ReportQuestionModal } from './ReportQuestionModal';
import type { InstructionMedium } from '../types/lessonPlanner';
import { getAvailableMediumsForBoard } from '../services/specialContentFirestoreService';
import {
  getEffectiveSyllabusForConsumer,
  getSyllabusStatusPresentation,
} from '../services/centralSyllabusService';
import {
  resolveAdditionalSubjectForBlockedEntry,
  resolveInlineAdditionalCurriculumFallback,
} from '../services/additionalCurriculumService';
import { ADDITIONAL_CURRICULUM_LABEL } from '../types/additionalCurriculum';
import { InlineAdditionalSubjectPanel } from './InlineAdditionalSubjectPanel';
import {
  ALL_10_CLASSES,
  getSubjectsForClass,
  getSubjectMeta
} from '../data/classCurriculumConfig';
import { getRichChaptersForSubject } from '../data/worksheets/builders/chapterCatalog';
import { QuickStudyZoneIconBar } from './OneLineIconNavBar';
import type { StudyLibrarySectionTab } from './StudyMaterialsView';

interface SubjectQuizViewProps {
  initialBoard?: EducationBoard;
  initialClass?: ClassLevel;
  initialSubject?: SubjectName;
  initialLevel?: QuizLevel;
  onOpenMembership?: (plan?: 'basic' | 'premium', targetClass?: ClassLevel, targetBoard?: EducationBoard) => void;
  onOpenAdditionalCurriculum?: (ctx: {
    board?: EducationBoard;
    classLevel?: ClassLevel;
    medium?: InstructionMedium;
    subjectId?: string;
  }) => void;
  onNavigateTab?: (tab: string, subjectParam?: SubjectName) => void;
  onNavigateStudyMaterial?: (
    board: EducationBoard,
    classLevel: ClassLevel,
    subject: SubjectName,
    tab: StudyLibrarySectionTab
  ) => void;
}

const QUESTION_FORMAT_LABELS: Record<string, { label: string; badgeColor: string }> = {
  mcq: { label: 'Multiple Choice', badgeColor: 'bg-indigo-100 text-indigo-800 border-indigo-200' },
  fill_blank: { label: 'Fill in the Blanks', badgeColor: 'bg-amber-100 text-amber-900 border-amber-300' },
  true_false: { label: 'True or False', badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-300' },
  match_following: { label: 'Match the Following', badgeColor: 'bg-violet-100 text-violet-800 border-violet-200' },
  find_incorrect: { label: 'Find Incorrect Option', badgeColor: 'bg-rose-100 text-rose-800 border-rose-300' },
  choose_correct_statement: { label: 'Choose Correct Statement', badgeColor: 'bg-sky-100 text-sky-800 border-sky-300' },
  complete_sentence: { label: 'Complete the Sentence', badgeColor: 'bg-teal-100 text-teal-800 border-teal-300' },
  problem_solving: { label: 'Problem Solving', badgeColor: 'bg-red-100 text-red-800 border-red-300' },
  picture_based: { label: 'Visual / Picture Question', badgeColor: 'bg-orange-100 text-orange-900 border-orange-300' },
  logical_reasoning: { label: 'Logical Reasoning', badgeColor: 'bg-amber-100 text-amber-800 border-amber-200' },
  assertion_reasoning: { label: 'Assertion & Reasoning', badgeColor: 'bg-purple-100 text-purple-900 border-purple-300' },
  number_based: { label: 'Number Calculation', badgeColor: 'bg-teal-100 text-teal-800 border-teal-300' },
  sequence_pattern: { label: 'Sequence & Pattern', badgeColor: 'bg-fuchsia-100 text-fuchsia-800 border-fuchsia-300' },
  comprehension: { label: 'Comprehension Question', badgeColor: 'bg-blue-100 text-blue-800 border-blue-300' },
  real_life_application: { label: 'Real-Life Application', badgeColor: 'bg-emerald-100 text-emerald-900 border-emerald-300' },
  diagram_identification: { label: 'Diagram Analysis', badgeColor: 'bg-cyan-100 text-cyan-800 border-cyan-300' }
};

interface LevelCardMeta {
  level: QuizLevel;
  title: string;
  difficulty: string;
  diffBadge: string;
  cardGradient: string;
  description: string;
}

const LEVEL_CARDS_META: LevelCardMeta[] = [
  {
    level: 1,
    title: 'Level 1 – Basic',
    difficulty: 'Easy • Foundation',
    diffBadge: 'bg-emerald-100 text-emerald-800 border-emerald-300',
    cardGradient: 'from-emerald-500 to-teal-600',
    description: 'Level 1 – Basic (Easy): 10 unique foundational questions covering core concepts, vocabulary, and visual recognition.'
  },
  {
    level: 2,
    title: 'Level 2 – Intermediate',
    difficulty: 'Medium • Application',
    diffBadge: 'bg-blue-100 text-blue-800 border-blue-300',
    cardGradient: 'from-blue-500 to-indigo-600',
    description: 'Level 2 – Intermediate (Medium): 10 completely different questions with multi-step application, fill-in-blanks, and relation matching.'
  },
  {
    level: 3,
    title: 'Level 3 – Advanced',
    difficulty: 'Hard • Analytical',
    diffBadge: 'bg-amber-100 text-amber-800 border-amber-300',
    cardGradient: 'from-amber-500 to-orange-600',
    description: 'Level 3 – Advanced (Hard): 10 completely different analytical questions, word problems, error spotting, and deductions.'
  },
  {
    level: 4,
    title: 'Level 4 – Expert Challenge',
    difficulty: 'Expert • Higher-Order',
    diffBadge: 'bg-purple-100 text-purple-800 border-purple-300',
    cardGradient: 'from-purple-600 to-rose-600',
    description: 'Level 4 – Expert Challenge: 10 completely different higher-order challenge questions with randomized option positions (A, B, C, D).'
  }
];

export const SubjectQuizView: React.FC<SubjectQuizViewProps> = ({ 
  initialBoard,
  initialClass,
  initialSubject,
  initialLevel = 1,
  onOpenMembership,
  onOpenAdditionalCurriculum,
  onNavigateTab,
}) => {
  const { 
    currentStudent, 
    activeBoard,
    platformSettings, 
    fetchClassSubjectLevelQuestionsAsync,
    getSubjectLevelProgress,
    submitQuizAttempt,
    switchActiveBoardAndClass,
    updateStudentMedium
  } = useApp();

  const [guestBoard, setGuestBoard] = useState<EducationBoard>(initialBoard || activeBoard || 'Maharashtra');
  const [guestClass, setGuestClass] = useState<ClassLevel>(initialClass || currentStudent?.classLevel || 'Class 5');
  const [showClassSwitcher, setShowClassSwitcher] = useState<boolean>(false);

  useEffect(() => {
    if (initialBoard) setGuestBoard(initialBoard);
  }, [initialBoard]);

  useEffect(() => {
    if (initialClass) setGuestClass(initialClass);
  }, [initialClass]);

  const effectiveBoard: EducationBoard = currentStudent ? activeBoard : guestBoard;
  const effectiveClass: ClassLevel = currentStudent?.classLevel || guestClass;

  const availableMediums = React.useMemo(
    () => getAvailableMediumsForBoard(effectiveBoard),
    [effectiveBoard]
  );
  const [selectedMedium, setSelectedMedium] = useState<InstructionMedium>(
    () => (currentStudent?.medium as InstructionMedium) || 'English'
  );
  useEffect(() => {
    if (currentStudent?.medium && availableMediums.includes(currentStudent.medium as any)) {
      setSelectedMedium(currentStudent.medium);
    }
  }, [currentStudent?.id, currentStudent?.medium, availableMediums]);
  useEffect(() => {
    if (!availableMediums.includes(selectedMedium as any)) {
      setSelectedMedium((availableMediums[0] as InstructionMedium) || 'English');
    }
  }, [availableMediums, selectedMedium]);

  const availableSubjectsForClass = React.useMemo(() => {
    const subjs = getSubjectsForClass(effectiveClass, effectiveBoard);
    return subjs.map(s => {
      const m = getSubjectMeta(s, effectiveBoard);
      return { name: s, icon: m.icon, bgGradient: m.gradient };
    });
  }, [effectiveClass, effectiveBoard]);

  const defaultSubjectForClass: SubjectName = availableSubjectsForClass[0]?.name || 'Mathematics';
  const resolvedInitialSubject: SubjectName = initialSubject || defaultSubjectForClass;
  const safeInitialSubject: SubjectName =
    !currentStudent || canAccessSubject(currentStudent, resolvedInitialSubject, effectiveClass, undefined, effectiveBoard).allowed
      ? (availableSubjectsForClass.some(s => s.name === resolvedInitialSubject) ? resolvedInitialSubject : defaultSubjectForClass)
      : defaultSubjectForClass;

  const [selectedSubject, setSelectedSubject] = useState<SubjectName>(safeInitialSubject);
  const [quizDrillStage, setQuizDrillStage] = useState<'subjects' | 'levels'>(
    initialSubject ? 'levels' : 'subjects'
  );
  const [selectedLevel, setSelectedLevel] = useState<QuizLevel>(initialLevel);
  const [quizState, setQuizState] = useState<'idle' | 'playing' | 'completed'>('idle');
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswerChecked, setIsAnswerChecked] = useState<boolean>(false);
  const [timeLeft, setTimeLeft] = useState<number>(30);
  const [isLoadingSubject, setIsLoadingSubject] = useState<boolean>(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const isFinalizingQuizRef = useRef<boolean>(false);
  const sittingQuizAttemptIdRef = useRef<string>('');

  // Subject switch confirmation modal state
  const [pendingSubjectSwitch, setPendingSubjectSwitch] = useState<SubjectName | null>(null);
  // Report question modal state
  const [reportingQuestion, setReportingQuestion] = useState<QuizQuestion | null>(null);
  // Locked subject upgrade prompt state
  const [lockedSubjectPrompt, setLockedSubjectPrompt] = useState<{
    isOpen: boolean;
    subjectName: string;
    reason: string;
  }>({ isOpen: false, subjectName: '', reason: '' });
  const [quizTopicSearch, setQuizTopicSearch] = useState<string>('');

  const [answersLog, setAnswersLog] = useState<{
    questionId: string;
    questionText: string;
    options: string[];
    selectedIndex: number;
    correctIndex: number;
    isCorrect: boolean;
    explanation: string;
    questionType?: string;
  }[]>([]);
  const [startTime, setStartTime] = useState<number>(0);

  // Active request token to discard stale race-condition fetches
  const activeRequestIdRef = useRef<number>(0);

  // Determine timer duration per question based on class level
  const classNum = parseInt(effectiveClass.replace('Class ', ''), 10) || 5;
  const timerSeconds = classNum <= 3 
    ? platformSettings.timers.classes2to3 
    : classNum <= 5 
      ? platformSettings.timers.classes4to5 
      : platformSettings.timers.classes6to8;

  const currentSubjProgress = getSubjectLevelProgress(selectedSubject, effectiveClass, effectiveBoard);
  const activeSyllabusStatus = React.useMemo(
    () =>
      getEffectiveSyllabusForConsumer({
        board: effectiveBoard,
        classLevel: effectiveClass,
        subject: selectedSubject,
        medium: selectedMedium,
      }),
    [effectiveBoard, effectiveClass, selectedSubject, selectedMedium]
  );
  const isPendingVerificationBlocked = activeSyllabusStatus.mode === 'central_pending_blocked';
  const inlineAdditional = React.useMemo(
    () =>
      isPendingVerificationBlocked
        ? resolveInlineAdditionalCurriculumFallback({
            board: effectiveBoard,
            classLevel: effectiveClass,
            subject: selectedSubject,
            medium: selectedMedium,
          })
        : null,
    [isPendingVerificationBlocked, effectiveBoard, effectiveClass, selectedSubject, selectedMedium]
  );

  // Reset subject selection cleanly if effectiveBoard/effectiveClass changes and selectedSubject is not in class syllabus
  useEffect(() => {
    if (!availableSubjectsForClass.some(s => s.name === selectedSubject)) {
      const fallback = availableSubjectsForClass[0]?.name || 'Mathematics';
      setSelectedSubject(fallback);
      setQuizState('idle');
      setQuestions([]);
      setAnswersLog([]);
    }
  }, [effectiveBoard, effectiveClass, availableSubjectsForClass, selectedSubject]);

  // Sync selectedSubject & selectedLevel whenever props change from external navigation
  useEffect(() => {
    if (initialSubject && initialSubject !== selectedSubject && availableSubjectsForClass.some(s => s.name === initialSubject)) {
      handleSubjectClick(initialSubject);
    }
  }, [initialSubject]);

  useEffect(() => {
    if (initialLevel && initialLevel !== selectedLevel) {
      setSelectedLevel(initialLevel);
    }
  }, [initialLevel]);

  // Handle clicking on another subject tab
  const handleSubjectClick = (targetSubject: SubjectName) => {
    if (currentStudent) {
      const access = canAccessSubject(currentStudent, targetSubject, effectiveClass, undefined, effectiveBoard);
      if (!access.allowed) {
        setLockedSubjectPrompt({
          isOpen: true,
          subjectName: `${targetSubject} Quizzes (${getBoardShortLabel(effectiveBoard)})`,
          reason:
            access.reason ||
            `${targetSubject} is locked on the Free Plan. Upgrade to the ₹99 Premium Plan to unlock all subjects for ${getBoardShortLabel(effectiveBoard)} ${effectiveClass}!`
        });
        return;
      }
    }

    if (targetSubject === selectedSubject && quizState !== 'idle') return;

    if (quizState === 'playing' && (currentIndex > 0 || isAnswerChecked)) {
      setPendingSubjectSwitch(targetSubject);
      return;
    }

    executeSubjectSwitch(targetSubject);
  };

  const confirmSubjectSwitch = () => {
    if (pendingSubjectSwitch) {
      const target = pendingSubjectSwitch;
      setPendingSubjectSwitch(null);
      executeSubjectSwitch(target);
    }
  };

  const cancelSubjectSwitch = () => {
    setPendingSubjectSwitch(null);
  };

  useEffect(() => {
    if (initialSubject && availableSubjectsForClass.some(s => s.name === initialSubject)) {
      setSelectedSubject(initialSubject);
      setQuizDrillStage('levels');
    }
  }, [initialSubject, availableSubjectsForClass]);

  // Immediate Clean State Reset & Level Alignment
  const executeSubjectSwitch = (subj: SubjectName) => {
    setSelectedSubject(subj);
    setQuizDrillStage('levels');
    setQuizState('idle');
    setQuestions([]);
    setCurrentIndex(0);
    setSelectedOption(null);
    setIsAnswerChecked(false);
    setAnswersLog([]);
    setLoadError(null);
    setSelectedLevel(1);
  };

  // Start new 10-Question Quiz for chosen board, class, subject & level
  const startQuiz = async (subj: SubjectName, lvl: QuizLevel) => {
    setIsLoadingSubject(true);
    setLoadError(null);
    setSelectedLevel(lvl);

    const requestId = ++activeRequestIdRef.current;

    try {
      const qList = await fetchClassSubjectLevelQuestionsAsync(
        effectiveClass,
        subj,
        lvl,
        effectiveBoard,
        selectedMedium
      );
      if (!qList || qList.length === 0) {
        if (requestId === activeRequestIdRef.current) {
          setQuestions([]);
          setIsLoadingSubject(false);
          setQuizState('idle');
          setLoadError(
            `PENDING VERIFICATION: Official textbook chapters and verified quiz bank for ${effectiveBoard} · ${selectedMedium} Medium · ${effectiveClass} · ${subj} are currently under verification.`
          );
        }
        return;
      }
      const randomizedQs = randomizeQuizQuestions(qList, true);
      
      if (requestId === activeRequestIdRef.current) {
        const now = Date.now();
        isFinalizingQuizRef.current = false;
        sittingQuizAttemptIdRef.current = buildDeterministicExamAttemptId(
          'quiz',
          currentStudent?.id || 'guest',
          `${effectiveBoard}_${effectiveClass}_${subj}_l${lvl}_${now}`
        );
        setQuestions(randomizedQs);
        setCurrentIndex(0);
        setSelectedOption(null);
        setIsAnswerChecked(false);
        setTimeLeft(timerSeconds);
        setAnswersLog([]);
        setStartTime(now);
        setIsLoadingSubject(false);
        setQuizState('playing');
        void enterElementFullscreen();
      }
    } catch (e) {
      if (requestId === activeRequestIdRef.current) {
        setIsLoadingSubject(false);
        setLoadError('Unable to load quiz questions. Please tap retry.');
      }
    }
  };

  // Timer countdown hook
  useEffect(() => {
    if (quizState !== 'playing' || isAnswerChecked) return;

    if (timeLeft <= 0) {
      handleTimeExpired();
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [quizState, timeLeft, isAnswerChecked]);

  // Automatic progression when timeout expires: wait 2.5s then advance
  useEffect(() => {
    if (isAnswerChecked && timeLeft <= 0 && quizState === 'playing') {
      const autoTimer = setTimeout(() => {
        handleNextQuestion();
      }, 2500);
      return () => clearTimeout(autoTimer);
    }
  }, [isAnswerChecked, timeLeft, quizState, currentIndex]);

  const handleTimeExpired = () => {
    if (isAnswerChecked || !questions[currentIndex]) return;
    const currentQ = questions[currentIndex];
    setIsAnswerChecked(true);
    const logItem = {
      questionId: currentQ.id,
      questionText: currentQ.questionText,
      options: currentQ.options,
      selectedIndex: -1,
      correctIndex: currentQ.correctIndex,
      isCorrect: false,
      explanation: currentQ.explanation,
      questionType: currentQ.questionType
    };
    setAnswersLog(prev => [...prev, logItem]);
  };

  const handleSelectOption = (idx: number) => {
    if (isAnswerChecked || !questions[currentIndex]) return;
    setSelectedOption(idx);
    setIsAnswerChecked(true);

    const currentQ = questions[currentIndex];
    const isCorrect = idx === currentQ.correctIndex;

    const logItem = {
      questionId: currentQ.id,
      questionText: currentQ.questionText,
      options: currentQ.options,
      selectedIndex: idx,
      correctIndex: currentQ.correctIndex,
      isCorrect,
      explanation: currentQ.explanation,
      questionType: currentQ.questionType
    };
    setAnswersLog(prev => [...prev, logItem]);
  };

  const handleNextQuestion = () => {
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex(prev => prev + 1);
      setSelectedOption(null);
      setIsAnswerChecked(false);
      setTimeLeft(timerSeconds);
    } else {
      finalizeQuiz();
    }
  };

  const finalizeQuiz = () => {
    if (isFinalizingQuizRef.current || quizState === 'completed') return;
    isFinalizingQuizRef.current = true;
    void exitElementFullscreen();
    const elapsedSeconds = Math.round((Date.now() - startTime) / 1000);
    const correctCount = answersLog.filter(a => a.isCorrect).length;
    const incorrectCount = answersLog.filter(a => !a.isCorrect && a.selectedIndex !== -1).length;
    const unansweredCount = answersLog.filter(a => a.selectedIndex === -1).length;
    const scorePercent = Math.round((correctCount / (questions.length || 10)) * 100);
    const pointsEarned = correctCount * platformSettings.pointsPerQuizCorrect + (scorePercent === 100 ? 50 : 0);

    const deterministicId =
      sittingQuizAttemptIdRef.current ||
      buildDeterministicExamAttemptId(
        'quiz',
        currentStudent?.id || 'guest',
        `${effectiveBoard}_${effectiveClass}_${selectedSubject}_l${selectedLevel}_${startTime || Date.now()}`
      );
    sittingQuizAttemptIdRef.current = deterministicId;

    if (currentStudent) {
      submitQuizAttempt({
        id: deterministicId,
        studentId: currentStudent.id,
        studentName: currentStudent.name,
        board: effectiveBoard,
        classLevel: effectiveClass,
        subject: selectedSubject,
        level: selectedLevel,
        totalQuestions: questions.length,
        correctCount,
        incorrectCount,
        unansweredCount,
        scorePercent,
        timeTakenSeconds: elapsedSeconds,
        pointsEarned,
        passed: scorePercent >= 60,
        questionIds: questions.map(q => q.id),
        answers: answersLog
      });
    }

    setQuizState('completed');

    if (scorePercent >= 60) {
      try {
        confetti({ particleCount: 110, spread: 80, origin: { y: 0.6 } });
      } catch (e) {}
    }
  };

  const currentQ = questions[currentIndex];
  const qFormat = currentQ?.questionType 
    ? (QUESTION_FORMAT_LABELS[currentQ.questionType] || { label: 'Multiple Choice', badgeColor: 'bg-indigo-100 text-indigo-800 border-indigo-200' })
    : { label: 'Multiple Choice', badgeColor: 'bg-indigo-100 text-indigo-800 border-indigo-200' };

  const currentSubjectObj =
    availableSubjectsForClass.find(s => s.name === selectedSubject) || {
      name: selectedSubject,
      icon: getSubjectMeta(selectedSubject, effectiveBoard).icon,
      bgGradient: getSubjectMeta(selectedSubject, effectiveBoard).gradient
    };

  const memoizedQuizPaletteItems = useMemo<ExamPaletteItem[]>(() => {
    return questions.map((_q, idx) => {
      const logged = answersLog[idx];
      if (logged) {
        return {
          index: idx,
          label: idx + 1,
          status: logged.selectedIndex === -1 ? 'not-answered' : 'answered',
        };
      }
      return {
        index: idx,
        label: idx + 1,
        status: idx === currentIndex ? 'not-answered' : 'not-visited',
      };
    });
  }, [questions, answersLog, currentIndex]);

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-16">
      {/* Dedicated Navigation Bar + Active Board / Class / Medium Header (Only shown in Idle stage, hidden during active quiz/results for 100% quiz isolation) */}
      {quizState === 'idle' && (
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-amber-200/80 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div className="flex flex-wrap items-center gap-2">
            {quizDrillStage === 'levels' && (
              <button
                type="button"
                onClick={() => setQuizDrillStage('subjects')}
                className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-extrabold cursor-pointer transition-colors"
              >
                &larr; Change Subject
              </button>
            )}
            {onNavigateTab && (
              <button
                type="button"
                onClick={() => onNavigateTab('dashboard')}
                className={`px-3.5 py-2 rounded-xl text-xs font-extrabold cursor-pointer transition-colors ${
                  quizDrillStage === 'levels'
                    ? 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                    : 'bg-slate-900 hover:bg-slate-800 text-white'
                }`}
              >
                &larr; Back to Dashboard
              </button>
            )}
            <span className="text-xs font-black text-slate-600">
              Dashboard &rarr; Subject-wise Quiz{quizDrillStage === 'levels' ? ` → ${selectedSubject}` : ''}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setShowClassSwitcher(prev => !prev)}
            className="px-3.5 py-2 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-950 border border-amber-300 text-xs font-black cursor-pointer transition-colors"
          >
            {showClassSwitcher
              ? 'Hide Board & Class Selector'
              : `Active: ${getBoardShortLabel(effectiveBoard)} • ${effectiveClass} (${selectedMedium}) — Change`}
          </button>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xl">🎯</span>
              <h1 className="text-xl sm:text-2xl font-display font-extrabold text-slate-900">
                Subject-wise Quiz — 4 Difficulty Levels
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-amber-100 text-amber-900 border border-amber-300 flex items-center gap-1">
                {getBoardShortLabel(effectiveBoard)} • {effectiveClass} • {selectedMedium} Medium ({availableSubjectsForClass.length} Subjects)
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 font-medium mt-1">
              4 Difficulty Levels per Subject (Level 1 Basic/Easy, Level 2 Intermediate/Medium, Level 3 Advanced/Hard, Level 4 Expert Challenge) • 40 Unique Questions per Subject
            </p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto bg-amber-50 px-3 py-1.5 rounded-full border border-amber-200 text-xs font-bold text-amber-900">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>40 Unique Qs / Subject</span>
          </div>
        </div>

        {/* Collapsible Board, Medium & Class Switcher (Active Class Shown By Default) */}
        {showClassSwitcher && (
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3 animate-in fade-in duration-150">
            {/* 3-Board Switcher Bar */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              <span className="text-[11px] font-extrabold text-slate-500 uppercase tracking-wider mr-1 shrink-0">
                Education Board:
              </span>
              {ALL_BOARDS.map((b) => {
                const isCurrBoard = effectiveBoard === b;
                const firstAccessibleClass = currentStudent
                  ? ALL_10_CLASSES.find((c) => getBoardClassSubscriptionInfo(currentStudent, b, c).isAccessible)
                  : effectiveClass;
                const currentClsInfo = currentStudent
                  ? getBoardClassSubscriptionInfo(currentStudent, b, effectiveClass)
                  : { isAccessible: true };
                const targetCls = currentClsInfo.isAccessible
                  ? effectiveClass
                  : firstAccessibleClass || effectiveClass;
                const hasAnyAccess = !currentStudent || Boolean(firstAccessibleClass);
                return (
                  <button
                    key={b}
                    type="button"
                    onClick={async () => {
                      if (isCurrBoard) return;
                      if (!currentStudent) {
                        setGuestBoard(b);
                        setQuizState('idle');
                        setQuestions([]);
                        setAnswersLog([]);
                        return;
                      }
                      if (hasAnyAccess) {
                        const nextSubjs = getSubjectsForClass(targetCls, b);
                        await switchActiveBoardAndClass(b, targetCls);
                        setQuizState('idle');
                        setQuestions([]);
                        setAnswersLog([]);
                        if (!nextSubjs.includes(selectedSubject)) {
                          setSelectedSubject(nextSubjs[0] || 'Mathematics');
                        }
                      } else {
                        onOpenMembership?.('premium', effectiveClass, b);
                      }
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap transition-all border inline-flex items-center gap-1 cursor-pointer ${
                      isCurrBoard
                        ? 'bg-indigo-700 text-white border-indigo-700 shadow-xs'
                        : hasAnyAccess
                        ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border-emerald-300'
                        : 'bg-white hover:bg-amber-50 text-slate-600 border-slate-200'
                    }`}
                  >
                    {!hasAnyAccess && <Lock className="w-3 h-3 text-amber-600" />}
                    <span>{getBoardShortLabel(b)}</span>
                    {!isCurrBoard && !hasAnyAccess && (
                      <span className="text-[9px] px-1 rounded bg-amber-100 text-amber-900">₹99</span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Instruction Medium Selector */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              <span className="text-[11px] font-extrabold text-slate-500 uppercase tracking-wider mr-1 shrink-0">
                Medium:
              </span>
              {availableMediums.map((med) => {
                const isMedSelected = selectedMedium === med;
                return (
                  <button
                    key={med}
                    type="button"
                    onClick={() => {
                      setSelectedMedium(med as InstructionMedium);
                      if (currentStudent) {
                        updateStudentMedium(med as InstructionMedium);
                      }
                      setQuizState('idle');
                      setQuestions([]);
                      setLoadError(null);
                    }}
                    className={`px-3 py-1 rounded-xl text-xs font-extrabold whitespace-nowrap transition-all border cursor-pointer ${
                      isMedSelected
                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                        : 'bg-white hover:bg-emerald-50 text-slate-700 border-slate-200'
                    }`}
                  >
                    {med}
                  </button>
                );
              })}
            </div>

            {/* Classes 1 to 10 Quick Selector Bar */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              <span className="text-[11px] font-extrabold text-slate-500 uppercase tracking-wider mr-1 shrink-0">
                Class Workspace:
              </span>
              {ALL_10_CLASSES.map(cls => {
                const isCurrClass = effectiveClass === cls;
                const cInfo = currentStudent
                  ? getBoardClassSubscriptionInfo(currentStudent, effectiveBoard, cls)
                  : { isAccessible: true, isPaidActive: false, isFreeBase: true, isExpired: false };
                return (
                  <button
                    key={cls}
                    type="button"
                    onClick={async () => {
                      if (!currentStudent) {
                        setGuestClass(cls);
                        setQuizState('idle');
                        setQuestions([]);
                        setAnswersLog([]);
                        return;
                      }
                      if (cInfo.isAccessible) {
                        if (cls !== effectiveClass) {
                          const nextSubjs = getSubjectsForClass(cls, effectiveBoard);
                          await switchActiveBoardAndClass(effectiveBoard, cls);
                          setQuizState('idle');
                          setQuestions([]);
                          setAnswersLog([]);
                          if (!nextSubjs.includes(selectedSubject)) {
                            setSelectedSubject(nextSubjs[0] || 'Mathematics');
                          }
                        }
                      } else {
                        onOpenMembership?.('premium', cls, effectiveBoard);
                      }
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap transition-all border inline-flex items-center gap-1 cursor-pointer ${
                      isCurrClass
                        ? 'bg-slate-900 text-amber-300 border-slate-900 shadow-xs'
                        : cInfo.isPaidActive
                        ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border-emerald-300'
                        : cInfo.isFreeBase
                        ? 'bg-indigo-50 hover:bg-indigo-100 text-indigo-900 border-indigo-300'
                        : cInfo.isExpired
                        ? 'bg-rose-50 hover:bg-rose-100 text-rose-800 border-rose-300'
                        : 'bg-white hover:bg-amber-50 text-slate-500 border-slate-200 hover:border-amber-300'
                    }`}
                  >
                    {!cInfo.isAccessible && <Lock className="w-3 h-3 text-amber-600" />}
                    <span>{cls}</span>
                    {!isCurrClass && cInfo.isPaidActive && (
                      <span className="text-[9px] px-1 rounded bg-emerald-600 text-white">Paid</span>
                    )}
                    {!isCurrClass && !cInfo.isAccessible && (
                      <span className="text-[9px] px-1 rounded bg-amber-100 text-amber-900">
                        {cInfo.isExpired ? 'Renew' : '₹99'}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* STAGE 1: Isolated Subject Selection Grid (Shown ONLY when quizDrillStage === 'subjects') */}
        {quizDrillStage === 'subjects' && (
          <div className="pt-2 space-y-3">
            <h2 className="text-sm sm:text-base font-display font-black text-slate-900">
              Select a Subject to Open Its 4 Difficulty Levels ({getBoardShortLabel(effectiveBoard)} • {effectiveClass} • {selectedMedium} Medium)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {availableSubjectsForClass.map((sub) => {
                const subjectAccess = currentStudent
                  ? canAccessSubject(currentStudent, sub.name, effectiveClass, undefined, effectiveBoard)
                  : { allowed: true };
                const isSubLocked = !subjectAccess.allowed;
                return (
                  <button
                    key={sub.name}
                    type="button"
                    onClick={() => handleSubjectClick(sub.name)}
                    className={`p-4 rounded-2xl text-left transition-all flex items-center justify-between gap-3 cursor-pointer border-2 ${
                      isSubLocked
                        ? 'bg-slate-50 hover:bg-indigo-50 text-slate-600 border-slate-200'
                        : 'bg-amber-50/50 hover:bg-amber-100/70 text-slate-900 border-amber-200 hover:border-amber-400 shadow-2xs'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-11 h-11 rounded-2xl bg-white border border-amber-200 flex items-center justify-center text-2xl shrink-0">
                        {sub.icon}
                      </span>
                      <div className="min-w-0">
                        <div className="text-sm sm:text-base font-black text-slate-900 truncate">
                          {sub.name}
                        </div>
                        <div className="text-[11px] font-semibold text-slate-600">
                          4 Difficulty Levels • 40 Questions
                        </div>
                      </div>
                    </div>
                    {isSubLocked ? (
                      <span className="text-[10px] px-2.5 py-1 rounded-full font-extrabold bg-indigo-100 text-indigo-700 flex items-center gap-1 shrink-0">
                        <Lock className="w-3 h-3" /> ₹99
                      </span>
                    ) : (
                      <span className="px-3 py-1.5 rounded-xl bg-amber-500 text-slate-950 text-xs font-black shrink-0">
                        Open Quiz &rarr;
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
      )}

      {/* SUBJECT LOADING INDICATOR */}
      {isLoadingSubject && (
        <div className="bg-white rounded-3xl p-12 border border-amber-200/80 shadow-xs text-center space-y-4 animate-in fade-in">
          <Loader2 className="w-10 h-10 mx-auto text-amber-600 animate-spin" />
          <div>
            <h3 className="text-lg font-bold text-slate-900">
              Loading Level {selectedLevel} for {selectedSubject} ({effectiveClass})...
            </h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
              Selecting 10 unique, age-appropriate questions across 10 diverse formats.
            </p>
          </div>
        </div>
      )}

      {/* INLINE SUPPLEMENTARY QUIZ OR PENDING VERIFICATION / ERROR NOTICE */}
      {quizDrillStage === 'levels' && !isLoadingSubject && !loadError && isPendingVerificationBlocked && inlineAdditional ? (
        <InlineAdditionalSubjectPanel
          resolution={inlineAdditional}
          board={effectiveBoard}
          classLevel={effectiveClass}
          medium={selectedMedium}
          userId={currentStudent?.id || 'guest-student'}
          initialMode="quiz"
          onOpenFullWorkspace={
            onOpenAdditionalCurriculum
              ? () =>
                  onOpenAdditionalCurriculum({
                    board: effectiveBoard,
                    classLevel: effectiveClass,
                    medium: selectedMedium,
                    subjectId: inlineAdditional.additionalSubject.id,
                  })
              : undefined
          }
        />
      ) : quizDrillStage === 'levels' && !isLoadingSubject && (loadError || isPendingVerificationBlocked) && (
        <div className="bg-amber-50/90 rounded-3xl p-8 border-2 border-amber-200 shadow-xs text-center space-y-4">
          <AlertTriangle className="w-10 h-10 mx-auto text-amber-600" />
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 border border-amber-300 text-amber-950 text-[11px] font-black uppercase tracking-wider">
            <span>{getSyllabusStatusPresentation(activeSyllabusStatus).badgeLabel}</span>
          </div>
          <h3 className="text-lg font-bold text-slate-900">
            {loadError ||
              `${effectiveBoard} · ${selectedMedium} Medium · ${effectiveClass} · ${selectedSubject}`}
          </h3>
          <p className="text-xs sm:text-sm text-slate-700 max-w-xl mx-auto leading-relaxed">
            {getSyllabusStatusPresentation(activeSyllabusStatus).message}
          </p>
          {isPendingVerificationBlocked &&
            onOpenAdditionalCurriculum &&
            activeSyllabusStatus.verificationStatus === 'NOT_PUBLISHED_AS_STANDALONE' &&
            (() => {
              const matchedAddSubj = resolveAdditionalSubjectForBlockedEntry(
                selectedSubject,
                effectiveBoard,
                selectedMedium
              );
              if (!matchedAddSubj) return null;
              return (
                <button
                  type="button"
                  onClick={() =>
                    onOpenAdditionalCurriculum({
                      board: effectiveBoard,
                      classLevel: effectiveClass,
                      medium: selectedMedium,
                      subjectId: matchedAddSubj.id,
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-xs cursor-pointer transition-colors"
                >
                  <span>
                    Explore {matchedAddSubj.name} in {ADDITIONAL_CURRICULUM_LABEL}
                  </span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              );
            })()}
          {!isPendingVerificationBlocked && (
            <button
              onClick={() => startQuiz(selectedSubject, selectedLevel)}
              className="px-6 py-2.5 rounded-2xl bg-amber-600 text-white font-bold text-xs shadow-xs hover:bg-amber-700 cursor-pointer"
            >
              Retry Loading Questions
            </button>
          )}
        </div>
      )}

      {/* STAGE 2: VISIBLE 4-LEVEL DASHBOARD ROADMAP FOR SELECTED SUBJECT ONLY */}
      {quizDrillStage === 'levels' && !isLoadingSubject && !loadError && !isPendingVerificationBlocked && quizState === 'idle' && (
        <div className="space-y-6">
          {/* Banner */}
          <div className={`p-6 sm:p-8 rounded-3xl bg-gradient-to-r ${currentSubjectObj?.bgGradient || 'from-amber-500 to-orange-600'} text-white shadow-lg shadow-orange-500/10 flex flex-col md:flex-row md:items-center justify-between gap-4`}>
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="text-3xl">{currentSubjectObj?.icon}</span>
                <span className="text-xs font-extrabold uppercase px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-white border border-white/20">
                  {effectiveClass} • {selectedMedium}
                </span>
                <span className="text-xs font-bold text-white/90">
                  Total 40 Questions (10 Per Level)
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-display font-extrabold">
                {selectedSubject} — 4 Difficulty Levels
              </h2>
              <p className="text-xs sm:text-sm text-white/90 max-w-xl font-medium">
                Select any of the 4 difficulty levels below (Level 1 Basic, Level 2 Intermediate, Level 3 Advanced, Level 4 Expert Challenge). Every level features 10 distinct questions across 10 formats.
              </p>
            </div>

            <button
              onClick={() => startQuiz(selectedSubject, selectedLevel)}
              className="px-6 py-3 rounded-2xl bg-white text-slate-900 font-extrabold text-sm shadow-md hover:bg-amber-50 transition-all flex items-center justify-center gap-2 cursor-pointer self-start md:self-auto shrink-0"
            >
              <Play className="w-4 h-4 fill-slate-900" />
              <span>Start Level {selectedLevel} Quiz</span>
            </button>
          </div>

          {/* Search Syllabus Chapters & Quiz Topics Inside Quiz Bank */}
          {(() => {
            const chapterTopics = getRichChaptersForSubject(
              effectiveBoard,
              effectiveClass,
              selectedSubject,
              selectedMedium
            );
            const q = quizTopicSearch.trim().toLowerCase();
            const filteredTopics = q
              ? chapterTopics.filter((t) => t.toLowerCase().includes(q))
              : chapterTopics;
            if (chapterTopics.length === 0) return null;
            return (
              <div className="bg-white rounded-2xl p-4 border border-amber-200/80 shadow-xs space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-amber-600" />
                    <span className="text-xs font-extrabold text-slate-900">
                      Syllabus Quiz Topics in {selectedSubject} ({filteredTopics.length} of {chapterTopics.length} Chapters)
                    </span>
                  </div>
                  <div className="relative w-full sm:w-64">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={quizTopicSearch}
                      onChange={(e) => setQuizTopicSearch(e.target.value)}
                      placeholder="Search chapter or quiz topic..."
                      className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-medium text-slate-900 focus:outline-hidden focus:border-amber-500"
                    />
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5 md:max-h-28 md:overflow-y-auto">
                  {filteredTopics.length === 0 ? (
                    <span className="text-xs text-slate-500">
                      No chapter topic matches &ldquo;{quizTopicSearch}&rdquo; in {selectedSubject}.
                    </span>
                  ) : (
                    filteredTopics.map((topicName, idx) => (
                      <button
                        key={`${topicName}_${idx}`}
                        type="button"
                        onClick={() => startQuiz(selectedSubject, selectedLevel)}
                        className="px-2.5 py-1 rounded-lg bg-amber-50/70 hover:bg-amber-100 border border-amber-200/80 text-[11px] font-bold text-slate-800 cursor-pointer transition-colors"
                        title={`Practice Level ${selectedLevel} Quiz covering ${topicName}`}
                      >
                        {idx + 1}. {topicName}
                      </button>
                    ))
                  )}
                </div>
              </div>
            );
          })()}

          {/* 4 VISIBLE LEVEL CARDS GRID — ALL 4 LEVELS SELECTABLE & PLAYABLE */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {LEVEL_CARDS_META.map((card) => {
              const isCompleted = currentSubjProgress.completedLevels.includes(card.level);
              const bestScore = currentSubjProgress.bestScores[card.level];
              const isSelected = selectedLevel === card.level;

              return (
                <div
                  key={card.level}
                  onClick={() => setSelectedLevel(card.level)}
                  className={`rounded-3xl p-6 border transition-all cursor-pointer relative overflow-hidden flex flex-col justify-between ${
                    isSelected 
                      ? 'bg-amber-50/50 border-amber-500 ring-2 ring-amber-400 shadow-md' 
                      : 'bg-white border-amber-200/90 hover:border-amber-400 shadow-xs'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-display font-extrabold text-lg text-slate-900">
                          {card.title}
                        </span>
                        <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border ${card.diffBadge}`}>
                          {card.difficulty}
                        </span>
                      </div>
                      
                      <span className="text-xs font-bold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full border border-slate-200">
                        10 Questions
                      </span>
                    </div>

                    <p className="text-xs text-slate-600 leading-relaxed font-medium">
                      {card.description}
                    </p>

                    {/* Status Indicator */}
                    <div className="pt-2">
                      {isCompleted ? (
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-emerald-100 text-emerald-800 border border-emerald-300">
                          <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Passed • Best Score: {bestScore ? `${bestScore}/10` : 'Passed'}</span>
                        </div>
                      ) : (
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-800 border border-blue-200">
                          <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                          <span>Ready to Play • Level {card.level}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Level CTA button */}
                  <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-[11px] font-bold text-slate-400">
                      Timer: {timerSeconds}s / question
                    </span>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        startQuiz(selectedSubject, card.level);
                      }}
                      className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all flex items-center gap-1.5 cursor-pointer ${
                        isSelected 
                          ? 'bg-amber-600 hover:bg-amber-700 text-white shadow-xs' 
                          : 'bg-amber-100 hover:bg-amber-200 text-amber-900'
                      }`}
                    >
                      <Play className="w-3 h-3 fill-current" />
                      <span>{isCompleted ? 'Play Again' : `Start Level ${card.level}`}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* 10 Question Patterns Notice Card */}
          <div className="bg-white rounded-3xl p-6 border border-amber-200/80 shadow-xs space-y-3">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <Layers className="w-4 h-4 text-amber-600" />
              <span>10 Distinct Question Patterns in Every Level</span>
            </h3>
            <p className="text-xs text-slate-500">
              To ensure rich educational variety, each 10-question quiz covers 10 different formats:
            </p>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {[
                '1. Multiple Choice',
                '2. Fill in Blanks',
                '3. True or False',
                '4. Match the Following',
                '5. Identify Correct Answer',
                '6. Find Incorrect Option',
                '7. Complete the Sentence',
                '8. Problem Solving',
                '9. Picture / Visual Question',
                '10. Logical Reasoning'
              ].map((pat, idx) => (
                <span key={idx} className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-amber-50 text-amber-900 border border-amber-200">
                  {pat}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* QUIZ PLAYING VIEW: Universal Full-Screen Examination Shell */}
      {!isLoadingSubject && !loadError && quizState === 'playing' && currentQ && (() => {

        const progressBarSlot = (
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[11px] font-bold text-slate-600">
              <span>Quiz Progress: Question {currentIndex + 1} of {questions.length}</span>
              <span className="font-mono">{Math.round(((currentIndex + 1) / questions.length) * 100)}%</span>
            </div>
            <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
              <div
                className="bg-amber-500 h-full rounded-full transition-all duration-300"
                style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
              />
            </div>
          </div>
        );

        const headerRightNode = (
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono text-slate-400">ID: {currentQ.id}</span>
            <button
              type="button"
              onClick={() => setReportingQuestion(currentQ)}
              className="text-[11px] font-bold text-amber-900 hover:text-amber-950 bg-amber-50 hover:bg-amber-100 border border-amber-200 px-2.5 py-1 rounded-lg flex items-center gap-1 cursor-pointer transition-colors"
              title="Report question or answer inaccuracy"
            >
              <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
              <span>Report Issue</span>
            </button>
          </div>
        );

        const mediaNode = currentQ.diagramEmoji ? (
          <div className="w-16 h-16 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-3xl shadow-xs">
            {currentQ.diagramEmoji}
          </div>
        ) : undefined;

        const feedbackNode = isAnswerChecked ? (
          <div
            className={`p-4 rounded-2xl border text-xs sm:text-sm animate-in fade-in space-y-1.5 ${
              selectedOption === currentQ.correctIndex
                ? 'bg-emerald-50/80 border-emerald-300 text-emerald-950'
                : 'bg-rose-50/80 border-rose-300 text-rose-950'
            }`}
          >
            <div className="flex items-center gap-2 font-bold">
              {selectedOption === currentQ.correctIndex ? (
                <>
                  <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Brilliant! That is correct.</span>
                </>
              ) : (
                <>
                  <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>
                    {selectedOption === -1 ? 'Time Expired!' : 'Not quite right.'} Correct answer:{' '}
                    {currentQ.options[currentQ.correctIndex]}
                  </span>
                </>
              )}
            </div>
            <p className="text-slate-700 leading-relaxed">
              <strong>Explanation:</strong> {currentQ.explanation}
            </p>
          </div>
        ) : undefined;

        return (
          <UniversalExamShell
            examTitle={`${selectedSubject} Quiz • Level ${selectedLevel}`}
            subjectName={currentQ.topic || selectedSubject}
            subtitle={`${getBoardShortLabel(effectiveBoard)} • ${effectiveClass}`}
            questionNumber={currentIndex + 1}
            totalQuestions={questions.length}
            topicLabel={currentQ.topic}
            formatBadge={{ label: qFormat.label, className: qFormat.badgeColor }}
            remainingSeconds={timeLeft}
            timerFormat="ss"
            urgentThresholdSeconds={5}
            warningThresholdSeconds={10}
            sectionTabsSlot={progressBarSlot}
            headerRightExtra={headerRightNode}
            questionMediaSlot={mediaNode}
            questionText={currentQ.questionText}
            options={currentQ.options}
            selectedOptionIndex={selectedOption}
            optionBadgeType="alpha"
            optionsLayout="grid-2"
            isAnswerLocked={isAnswerChecked}
            correctOptionIndex={currentQ.correctIndex}
            onSelectOption={handleSelectOption}
            instantFeedbackSlot={feedbackNode}
            paletteItems={memoizedQuizPaletteItems}
            currentIndex={currentIndex}
            onJumpToQuestion={() => {}}
            primaryActionOverride={
              isAnswerChecked
                ? {
                    label:
                      currentIndex + 1 === questions.length
                        ? 'See Final Results'
                        : 'Next Question',
                    onClick: handleNextQuestion,
                    tone: 'amber',
                  }
                : undefined
            }
            showNextButton={false}
            onSubmitTest={finalizeQuiz}
            submitLabel="Finish Quiz"
            onBackToDashboard={() => {
              setQuizState('idle');
              void requestReturnToDashboard();
            }}
            progressSavedMessage="You will exit this practice quiz without submitting a score. You can restart any level from your dashboard."
          />
        );
      })()}

      {/* QUIZ COMPLETED RESULTS VIEW */}
      {!isLoadingSubject && quizState === 'completed' && (() => {
        const correctCount = answersLog.filter(a => a.isCorrect).length;
        const total = questions.length || 10;
        const scorePercent = Math.round((correctCount / total) * 100);
        const passed = scorePercent >= 60;
        const nextLevelNum = (selectedLevel + 1) as QuizLevel;
        const canAdvance = passed && selectedLevel < 4;

        return (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-amber-200/80 shadow-lg space-y-8 animate-in fade-in">
            {/* Header Trophy & Score */}
            <div className="text-center space-y-3">
              <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-tr from-amber-400 to-orange-500 text-white flex items-center justify-center text-4xl shadow-md">
                {passed ? '🏆' : '💪'}
              </div>
              <h2 className="text-2xl sm:text-3xl font-display font-extrabold text-slate-900">
                {passed ? `Level ${selectedLevel} Mastered, Champion!` : `Keep Practicing, Champion!`}
              </h2>
              <p className="text-sm text-slate-600 font-medium">
                {selectedSubject} ({effectiveClass}) • Level {selectedLevel}
              </p>
            </div>

            {/* Unlocked Level Notification Banner */}
            {canAdvance && (
              <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600 text-white shadow-md flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center text-2xl shrink-0">
                    🔓
                  </div>
                  <div>
                    <h4 className="font-extrabold text-base">Next Level Unlocked!</h4>
                    <p className="text-xs text-emerald-100 font-medium">
                      You passed with {scorePercent}%. <strong>Level {nextLevelNum}</strong> is now accessible in {selectedSubject}!
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => startQuiz(selectedSubject, nextLevelNum)}
                  className="px-5 py-2.5 rounded-xl bg-white text-emerald-900 font-extrabold text-xs shadow-md hover:bg-emerald-50 transition-all cursor-pointer shrink-0 flex items-center gap-1.5"
                >
                  <span>Proceed to Level {nextLevelNum}</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Results Metric Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-amber-50/60 p-4 rounded-2xl border border-amber-200 text-center">
              <div>
                <p className="text-[11px] font-bold text-slate-500 uppercase">Correct</p>
                <p className="text-2xl font-extrabold text-emerald-600">
                  {correctCount} / {total}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-bold text-slate-500 uppercase">Score</p>
                <p className="text-2xl font-extrabold text-amber-700">
                  {scorePercent}%
                </p>
              </div>
              <div>
                <p className="text-[11px] font-bold text-slate-500 uppercase">Points Won</p>
                <p className="text-2xl font-extrabold text-orange-600">
                  +{correctCount * platformSettings.pointsPerQuizCorrect + (scorePercent === 100 ? 50 : 0)}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-bold text-slate-500 uppercase">Result</p>
                <p className={`text-2xl font-extrabold ${passed ? 'text-emerald-600' : 'text-rose-600'}`}>
                  {passed ? 'Passed ✅' : 'Try Again'}
                </p>
              </div>
            </div>

            {/* Zero Repetition Certificate Stamp */}
            <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 flex items-center gap-3 text-xs text-emerald-900 font-medium">
              <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
              <div>
                <p className="font-bold">Zero-Repetition Curriculum Check</p>
                <p className="text-[11px] text-emerald-700">
                  All 10 question IDs were tracked in your profile to guarantee fresh questions on every attempt!
                </p>
              </div>
            </div>

            {/* Review of all 10 Questions */}
            <div className="space-y-3">
              <h3 className="font-bold text-base text-slate-800">
                Detailed Review ({answersLog.length} Questions)
              </h3>
              <div className="space-y-3 md:max-h-96 md:overflow-y-auto md:pr-1">
                {answersLog.map((item, idx) => {
                  const qFormatItem = item.questionType ? QUESTION_FORMAT_LABELS[item.questionType] : null;

                  return (
                    <div 
                      key={idx}
                      className={`p-4 rounded-2xl border text-xs sm:text-sm space-y-2 ${
                        item.isCorrect ? 'bg-emerald-50/50 border-emerald-200' : 'bg-rose-50/50 border-rose-200'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-extrabold text-slate-800">Q{idx + 1}.</span>
                          {qFormatItem && (
                            <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${qFormatItem.badgeColor}`}>
                              {qFormatItem.label}
                            </span>
                          )}
                        </div>
                        <span className={item.isCorrect ? 'text-emerald-700 font-extrabold' : 'text-rose-600 font-extrabold'}>
                          {item.isCorrect ? 'Correct ✅' : 'Incorrect ❌'}
                        </span>
                      </div>

                      <p className="font-semibold text-slate-900 whitespace-pre-line">
                        {item.questionText}
                      </p>

                      <div className="text-[11px] space-y-1">
                        <div className="text-slate-600">
                          <span className="font-bold">Your Answer:</span>{' '}
                          {item.selectedIndex === -1 ? 'None (Timeout)' : item.options[item.selectedIndex]}
                        </div>
                        <div className="text-slate-700">
                          <span className="font-bold">Correct Answer:</span>{' '}
                          <span className="text-emerald-800 font-bold">{item.options[item.correctIndex]}</span>
                        </div>
                        <div className="text-slate-500 italic pt-1">
                          <strong>Explanation:</strong> {item.explanation}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center justify-center gap-3 pt-4 border-t border-slate-100">
              {canAdvance && (
                <button
                  onClick={() => startQuiz(selectedSubject, nextLevelNum)}
                  className="px-6 py-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-extrabold text-sm shadow-md transition-all flex items-center gap-2 cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-white" />
                  <span>Proceed to Level {nextLevelNum} (10 Qs)</span>
                </button>
              )}
              <button
                onClick={() => startQuiz(selectedSubject, selectedLevel)}
                className="px-6 py-3 rounded-2xl bg-amber-600 hover:bg-amber-700 text-white font-extrabold text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Retry Level {selectedLevel} (10 Qs)</span>
              </button>
              <button
                onClick={() => setQuizState('idle')}
                className="px-6 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm transition-all cursor-pointer"
              >
                Back to 4-Level Roadmap
              </button>
            </div>
          </div>
        );
      })()}

      {/* CONFIRMATION MODAL ON SUBJECT SWITCH DURING ACTIVE QUIZ */}
      {pendingSubjectSwitch && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-3xl p-6 shadow-2xl border border-amber-300 space-y-4 animate-in zoom-in-95">
            <div className="w-12 h-12 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center mx-auto text-2xl">
              ⚠️
            </div>
            <div className="text-center space-y-1">
              <h3 className="text-lg font-bold text-slate-900">
                Leave Current Quiz?
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                You are currently taking Level {selectedLevel} for <strong>{selectedSubject}</strong>. If you switch to <strong>{pendingSubjectSwitch}</strong> now, your progress will be discarded.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                onClick={cancelSubjectSwitch}
                className="py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs cursor-pointer"
              >
                Stay in Quiz
              </button>
              <button
                onClick={confirmSubjectSwitch}
                className="py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs shadow-xs cursor-pointer"
              >
                Switch to {pendingSubjectSwitch}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* UPGRADE PROMPT MODAL FOR LOCKED SUBJECTS */}
      <PlanUpgradePromptModal
        isOpen={lockedSubjectPrompt.isOpen}
        onClose={() => setLockedSubjectPrompt(prev => ({ ...prev, isOpen: false }))}
        currentStudent={currentStudent}
        targetClass={effectiveClass}
        targetBoard={effectiveBoard}
        featureTitle={lockedSubjectPrompt.subjectName}
        requiredPlan="basic"
        upgradeMessage={lockedSubjectPrompt.reason}
        onSelectUpgradePlan={(plan: 'basic' | 'premium') => {
          setLockedSubjectPrompt(prev => ({ ...prev, isOpen: false }));
          onOpenMembership?.(plan, effectiveClass, effectiveBoard);
        }}
      />

      {/* REPORT QUESTION ERROR MODAL */}
      {reportingQuestion && (
        <ReportQuestionModal
          isOpen={!!reportingQuestion}
          onClose={() => setReportingQuestion(null)}
          questionId={reportingQuestion.id}
          questionText={reportingQuestion.questionText}
          subject={selectedSubject}
          classLevel={effectiveClass}
          board={effectiveBoard}
          selectedAnswer={
            selectedOption !== null && selectedOption >= 0 && reportingQuestion.options[selectedOption]
              ? reportingQuestion.options[selectedOption]
              : undefined
          }
          correctAnswer={reportingQuestion.options[reportingQuestion.correctIndex]}
          studentId={currentStudent?.id || 'guest-student'}
          studentName={currentStudent?.name || 'Guest Learner'}
          studentEmail={currentStudent?.email || ''}
        />
      )}
    </div>
  );
};
