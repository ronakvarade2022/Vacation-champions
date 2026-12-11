import React, { useState, useEffect, useMemo, useRef } from 'react';
import { buildDeterministicExamAttemptId } from '../services/examSyncQueueService';
import { useApp } from '../context/AppContext';
import {
  ScholarshipClass,
  ScholarshipLanguage,
  ScholarshipQuestion,
  ScholarshipSection,
  MSCE_LANGUAGES,
  SCHOLARSHIP_SECTION_BREAKDOWN,
  getDynamicScholarshipQuestionsAsync,
} from '../data/scholarshipData';
import { PlanSkuId } from '../types';
import { randomizeQuizQuestions } from '../services/answerRandomizerService';
import {
  getCategorySubscriptionInfo,
  getVisibleExamCategoriesForStudent,
  hasCategoryAccess,
} from '../utils/subscriptionAccess';
import confetti from 'canvas-confetti';
import { 
  Trophy, 
  GraduationCap, 
  Clock, 
  CheckCircle, 
  XCircle, 
  Bookmark, 
  RotateCcw, 
  ArrowRight, 
  ChevronRight, 
  ChevronLeft, 
  Languages, 
  FileText, 
  Award, 
  AlertTriangle,
  Layers,
  Sparkles,
  Info,
  BookOpen,
  Lock,
  Crown
} from 'lucide-react';
import { DemoExamSimulator } from './demo/DemoExamSimulator';
import { MsceFullMockExamsSection } from './MsceFullMockExamsSection';
import {
  UniversalExamShell,
  type ExamPaletteItem,
  type ExamPaletteStatus,
} from './exam/UniversalExamShell';
import {
  enterElementFullscreen,
  exitElementFullscreen,
  requestReturnToDashboard,
} from '../hooks/useExamFullscreen';

const SCHOLARSHIP_DURATION_SECONDS = 2700;

export function getScholarshipPracticeDraftKey(studentId?: string | null): string {
  const cleanId = String(studentId || 'guest')
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .slice(0, 64);
  return `vc_scholarship_practice_draft_v1_${cleanId || 'guest'}`;
}

interface ScholarshipChampionsViewProps {
  onOpenAuth?: () => void;
  onOpenMembership?: (planSku?: PlanSkuId) => void;
}

export const ScholarshipChampionsView: React.FC<ScholarshipChampionsViewProps> = ({
  onOpenAuth,
  onOpenMembership,
}) => {
  const { currentStudent, recordScholarshipAttempt, customScholarshipQuestions } = useApp();
  const visibleCats = getVisibleExamCategoriesForStudent(currentStudent);
  const [lockedSetNotice, setLockedSetNotice] = useState<string | null>(null);
  const [activeDemoTestId, setActiveDemoTestId] = useState<
    | 'demo_scholarship_4_p1'
    | 'demo_scholarship_4_p2'
    | 'demo_scholarship_7_p1'
    | 'demo_scholarship_7_p2'
    | null
  >(null);

  // Active configurations (role-scoped default)
  const [selectedClass, setSelectedClass] = useState<ScholarshipClass>(() => {
    if (currentStudent && currentStudent.accountRole !== 'teacher') {
      if (visibleCats.showScholarship7th && !visibleCats.showScholarship4th) {
        return 'Std 7th (UPS)';
      }
    }
    return 'Std 4th (PSE)';
  });

  useEffect(() => {
    if (!currentStudent || currentStudent.accountRole === 'teacher') return;
    if (visibleCats.showScholarship7th && !visibleCats.showScholarship4th) {
      setSelectedClass('Std 7th (UPS)');
    } else if (visibleCats.showScholarship4th && !visibleCats.showScholarship7th) {
      setSelectedClass('Std 4th (PSE)');
    }
  }, [currentStudent?.id, currentStudent?.accountRole, visibleCats.showScholarship4th, visibleCats.showScholarship7th]);

  const selectedCategoryId = selectedClass === 'Std 4th (PSE)' ? 'scholarship_4th' : 'scholarship_7th';
  const selectedPlanSku: PlanSkuId = 'SCHOLARSHIP_COMBO';
  const hasFullAccess = hasCategoryAccess(currentStudent, selectedCategoryId);
  const categorySubInfo = getCategorySubscriptionInfo(currentStudent, selectedCategoryId);

  const [selectedLanguage, setSelectedLanguage] = useState<ScholarshipLanguage>('Marathi');
  const [selectedSetNum, setSelectedSetNum] = useState<number>(1);
  const [activeSectionFilter, setActiveSectionFilter] = useState<ScholarshipSection | 'All'>('All');

  // Exam flow states
  const [examState, setExamState] = useState<'idle' | 'taking' | 'submitted'>('idle');
  const [questions, setQuestions] = useState<ScholarshipQuestion[]>([]);
  const [currentQIndex, setCurrentQIndex] = useState<number>(0);
  
  // Student answer states
  const [userAnswers, setUserAnswers] = useState<Record<string, number>>({});
  const [markedForReview, setMarkedForReview] = useState<Record<string, boolean>>({});
  
  // Timers: 45 minutes (2700s) for 30 questions standard scholarship practice set (wall-clock deadlineMs prevents refresh resets)
  const [startedAtMs, setStartedAtMs] = useState<number>(0);
  const [deadlineMs, setDeadlineMs] = useState<number>(0);
  const [timeRemainingSeconds, setTimeRemainingSeconds] = useState<number>(SCHOLARSHIP_DURATION_SECONDS);
  const [totalTimeSpent, setTotalTimeSpent] = useState<number>(0);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState<boolean>(false);
  const [isSubmittingSet, setIsSubmittingSet] = useState<boolean>(false);
  const isSubmittingSetRef = useRef<boolean>(false);
  const sittingAttemptIdRef = useRef<string>('');
  const isStartingSetRef = useRef<boolean>(false);

  const activeDraftKey = useMemo(
    () => getScholarshipPracticeDraftKey(currentStudent?.id),
    [currentStudent?.id]
  );

  // Results calculation: Total marks & Section-wise marks
  const [totalMarksObtained, setTotalMarksObtained] = useState<number>(0);
  const [maxMarks, setMaxMarks] = useState<number>(60);
  const [sectionScores, setSectionScores] = useState<Record<ScholarshipSection, { obtained: number; max: number; correct: number; total: number }>>({
    'First Language': { obtained: 0, max: 10, correct: 0, total: 5 },
    'Mathematics': { obtained: 0, max: 20, correct: 0, total: 10 },
    'Second Language': { obtained: 0, max: 10, correct: 0, total: 5 },
    'Intelligence Test': { obtained: 0, max: 20, correct: 0, total: 10 }
  });

  // Idle preload selected practice set chunk so clicking Start Set opens immediately
  useEffect(() => {
    if (examState !== 'idle') return;
    const timer = window.setTimeout(() => {
      void getDynamicScholarshipQuestionsAsync(
        selectedClass,
        selectedSetNum,
        currentStudent?.attemptedScholarshipQuestionIds || []
      ).catch(() => {});
    }, 200);
    return () => window.clearTimeout(timer);
  }, [examState, selectedClass, selectedSetNum, currentStudent?.attemptedScholarshipQuestionIds]);

  // Restore saved practice draft ONLY if owned by the active student
  useEffect(() => {
    const activeStudentId = currentStudent?.id || 'guest';
    try {
      const raw = localStorage.getItem(activeDraftKey);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (
        parsed &&
        parsed.studentId === activeStudentId &&
        Array.isArray(parsed.questions) &&
        parsed.questions.length > 0
      ) {
        const draftCls: ScholarshipClass = parsed.selectedClass || 'Std 4th (PSE)';
        const draftSetNum: number = parsed.selectedSetNum || 1;
        const draftCat = draftCls === 'Std 7th (UPS)' ? 'scholarship_7th' : 'scholarship_4th';
        if (draftSetNum > 1 && !hasCategoryAccess(currentStudent, draftCat)) {
          return;
        }
        const restoredDeadline =
          typeof parsed.deadlineMs === 'number' && parsed.deadlineMs > 0
            ? parsed.deadlineMs
            : Date.now() + Math.max(10, parsed.timeRemainingSeconds || SCHOLARSHIP_DURATION_SECONDS) * 1000;
        const restoredStarted =
          typeof parsed.startedAtMs === 'number' && parsed.startedAtMs > 0
            ? parsed.startedAtMs
            : Date.now() - (parsed.totalTimeSpent || 0) * 1000;
        const secsLeft = Math.max(0, Math.ceil((restoredDeadline - Date.now()) / 1000));
        sittingAttemptIdRef.current =
          parsed.sittingAttemptId ||
          buildDeterministicExamAttemptId(
            'sch',
            activeStudentId,
            `${draftCls}_set${draftSetNum}_${restoredStarted}`
          );
        setSelectedClass(draftCls);
        setSelectedLanguage(parsed.selectedLanguage || 'Marathi');
        setSelectedSetNum(draftSetNum);
        setQuestions(parsed.questions);
        setCurrentQIndex(Math.min(Math.max(0, parsed.currentQIndex || 0), parsed.questions.length - 1));
        setUserAnswers(parsed.userAnswers || {});
        setMarkedForReview(parsed.markedForReview || {});
        setStartedAtMs(restoredStarted);
        setDeadlineMs(restoredDeadline);
        setTimeRemainingSeconds(secsLeft);
        setTotalTimeSpent(Math.max(0, SCHOLARSHIP_DURATION_SECONDS - secsLeft));
        setExamState('taking');
      }
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeDraftKey, currentStudent?.id]);

  // Persist in-progress practice answers cleanly ONLY when answers/navigation/config change (never on 1s timer ticks)
  useEffect(() => {
    if (examState !== 'taking' || questions.length === 0 || !deadlineMs) return;
    try {
      localStorage.setItem(
        activeDraftKey,
        JSON.stringify({
          studentId: currentStudent?.id || 'guest',
          sittingAttemptId: sittingAttemptIdRef.current || undefined,
          selectedClass,
          selectedLanguage,
          selectedSetNum,
          questions,
          currentQIndex,
          userAnswers,
          markedForReview,
          startedAtMs,
          deadlineMs,
        })
      );
    } catch {}
  }, [
    examState,
    activeDraftKey,
    currentStudent?.id,
    selectedClass,
    selectedLanguage,
    selectedSetNum,
    questions,
    currentQIndex,
    userAnswers,
    markedForReview,
    startedAtMs,
    deadlineMs,
  ]);

  const latestFinalSubmitRef = useRef<() => void>(() => {});

  // Wall-clock deadlineMs countdown timer (stable single interval + Android visibilitychange sync)
  useEffect(() => {
    if (examState !== 'taking' || !deadlineMs) return;

    const tick = () => {
      const secs = Math.max(0, Math.ceil((deadlineMs - Date.now()) / 1000));
      setTimeRemainingSeconds(secs);
      setTotalTimeSpent(Math.min(SCHOLARSHIP_DURATION_SECONDS, Math.max(0, SCHOLARSHIP_DURATION_SECONDS - secs)));
      if (secs <= 0) {
        latestFinalSubmitRef.current();
      }
    };

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') tick();
    };

    tick();
    const timer = setInterval(tick, 1000);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [examState, deadlineMs]);

  // Format seconds to mm:ss
  const formatTime = (secs: number) => {
    const minutes = Math.floor(secs / 60);
    const seconds = secs % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  // Start exam / practice set (Guaranteed 30 questions + merges admin custom questions for this class & set)
  const startScholarshipSet = async (setNumber: number) => {
    if (!hasFullAccess && setNumber > 1) {
      setLockedSetNotice(
        `Practice Set #1 is open as a Free Preview for ${selectedClass}. Sets #2 to #10 unlock with the ${selectedClass} Scholarship Plan (₹99 / 365 Days)!`
      );
      return;
    }
    if (isStartingSetRef.current) return;
    isStartingSetRef.current = true;
    try {
      setLockedSetNotice(null);
      setSelectedSetNum(setNumber);
      setActiveSectionFilter('All');

      // Dynamically load ONLY the selected individual test chunk (~65 KB) for the selected class
      const baseSetQuestions = await getDynamicScholarshipQuestionsAsync(
        selectedClass,
        setNumber,
        currentStudent?.attemptedScholarshipQuestionIds || []
      );

      const matchingCustom = customScholarshipQuestions
        .filter(cq => cq.stdLevel === selectedClass && cq.testNumber === setNumber && cq.published !== false)
        .map(cq => ({
          id: cq.id,
          testNumber: cq.testNumber,
          section: cq.section,
          subject: cq.subject,
          questionNumberInSet: cq.questionNumberInSet,
          difficulty: cq.difficulty,
          type: cq.type,
          questionText: cq.questionText,
          options: cq.options,
          correctIndex: cq.correctIndex,
          explanation: cq.explanation,
          marks: cq.marks || 2,
        } as ScholarshipQuestion));

      // Inject admin-created custom questions into matching section slots (keeps set cleanly structured)
      const rawSetQuestions = [...baseSetQuestions];
      matchingCustom.forEach(customQ => {
        const replaceIdx = rawSetQuestions.findIndex(
          rq => rq.section === customQ.section && !rq.id.startsWith('msce-custom-')
        );
        if (replaceIdx !== -1) {
          rawSetQuestions[replaceIdx] = customQ;
        } else {
          rawSetQuestions.push(customQ);
        }
      });

      // Format for independent option randomizer to strictly eliminate predictable ABCD patterns
      const formatted = rawSetQuestions.map(q => ({
        id: q.id,
        classLevel: (selectedClass === 'Std 4th (PSE)' ? 'Class 4' : 'Class 7') as any,
        subject: 'Mathematics' as any,
        questionText: q.questionText[selectedLanguage] || q.questionText.English,
        options: [...(q.options[selectedLanguage] || q.options.English)] as [string, string, string, string],
        correctIndex: q.correctIndex,
        explanation: q.explanation[selectedLanguage] || q.explanation.English,
        normalizedHash: q.id,
        difficulty: q.difficulty as any,
        timesAttempted: 0,
        timesCorrect: 0,
        status: 'approved' as any,
        author: 'system' as any,
        createdAt: new Date().toISOString()
      }));

      const randomized = randomizeQuizQuestions(formatted, true);

      const finalQuestions: ScholarshipQuestion[] = randomized.map((rq, idx) => {
        const orig = rawSetQuestions[idx];
        return {
          ...orig,
          options: {
            ...orig.options,
            [selectedLanguage]: rq.options
          },
          correctIndex: rq.correctIndex
        };
      });

      const now = Date.now();
      isSubmittingSetRef.current = false;
      setIsSubmittingSet(false);
      sittingAttemptIdRef.current = buildDeterministicExamAttemptId(
        'sch',
        currentStudent?.id || 'guest',
        `${selectedClass}_set${setNumber}_${now}`
      );
      setQuestions(finalQuestions);
      setCurrentQIndex(0);
      setUserAnswers({});
      setMarkedForReview({});
      setStartedAtMs(now);
      setDeadlineMs(now + SCHOLARSHIP_DURATION_SECONDS * 1000);
      setTimeRemainingSeconds(SCHOLARSHIP_DURATION_SECONDS); // 45 minutes for 30 questions
      setTotalTimeSpent(0);
      setShowSubmitConfirm(false);
      setExamState('taking');
      void enterElementFullscreen();
    } finally {
      isStartingSetRef.current = false;
    }
  };

  const handleSelectOption = (qId: string, optionIndex: number) => {
    if (examState !== 'taking') return;
    setUserAnswers(prev => ({
      ...prev,
      [qId]: optionIndex
    }));
  };

  const handleClearResponse = (qId: string) => {
    if (examState !== 'taking') return;
    setUserAnswers(prev => {
      const next = { ...prev };
      delete next[qId];
      return next;
    });
  };

  const handleToggleMarkForReview = (qId: string) => {
    setMarkedForReview(prev => ({
      ...prev,
      [qId]: !prev[qId]
    }));
  };

  const memoizedPaletteItems = useMemo<ExamPaletteItem[]>(() => {
    return questions.map((q, idx) => {
      const isAns = userAnswers[q.id] !== undefined;
      const isRev = Boolean(markedForReview[q.id]);
      let status: ExamPaletteStatus = 'not-visited';
      if (isAns && isRev) status = 'answered-marked';
      else if (isRev) status = 'marked';
      else if (isAns) status = 'answered';
      return {
        index: idx,
        label: idx + 1,
        status,
      };
    });
  }, [questions, userAnswers, markedForReview]);

  const memoizedPaletteStats = useMemo(() => {
    const totalQs = questions.length || 30;
    const answered = Object.keys(userAnswers).length;
    const marked = Object.values(markedForReview).filter(Boolean).length;
    return {
      answered,
      unanswered: Math.max(0, totalQs - answered),
      marked,
    };
  }, [questions.length, userAnswers, markedForReview]);

  const handleFinalSubmit = () => {
    if (isSubmittingSetRef.current || examState === 'submitted') return;
    isSubmittingSetRef.current = true;
    setIsSubmittingSet(true);

    const deterministicAttemptId =
      sittingAttemptIdRef.current ||
      buildDeterministicExamAttemptId(
        'sch',
        currentStudent?.id || 'guest',
        `${selectedClass}_set${selectedSetNum}_${Date.now()}`
      );
    sittingAttemptIdRef.current = deterministicAttemptId;

    let obtainedTotal = 0;
    const scores: Record<ScholarshipSection, { obtained: number; max: number; correct: number; total: number }> = {
      'First Language': { obtained: 0, max: 10, correct: 0, total: 5 },
      'Mathematics': { obtained: 0, max: 20, correct: 0, total: 10 },
      'Second Language': { obtained: 0, max: 10, correct: 0, total: 5 },
      'Intelligence Test': { obtained: 0, max: 20, correct: 0, total: 10 }
    };

    questions.forEach(q => {
      const chosen = userAnswers[q.id];
      const marks = q.marks || 2;
      const sec = q.section;

      if (chosen !== undefined && chosen === q.correctIndex) {
        obtainedTotal += marks;
        if (scores[sec]) {
          scores[sec].obtained += marks;
          scores[sec].correct += 1;
        }
      }
    });

    setTotalMarksObtained(obtainedTotal);
    setMaxMarks(questions.length * 2 || 60);
    setSectionScores(scores);
    setShowSubmitConfirm(false);
    setExamState('submitted');
    void exitElementFullscreen();
    try {
      localStorage.removeItem(activeDraftKey);
    } catch {}

    // Persist attempt idempotently with offline sync queue when logged in
    if (currentStudent && recordScholarshipAttempt) {
      void recordScholarshipAttempt(
        selectedClass,
        selectedSetNum,
        selectedLanguage,
        questions,
        userAnswers,
        obtainedTotal,
        questions.length * 2 || 60,
        scores,
        deterministicAttemptId
      ).finally(() => {
        setIsSubmittingSet(false);
      });
    } else {
      setIsSubmittingSet(false);
    }

    // Confetti celebration if passed (>= 60%)
    if (obtainedTotal >= 36) {
      confetti({
        particleCount: 120,
        spread: 80,
        origin: { y: 0.6 }
      });
    }
  };

  latestFinalSubmitRef.current = handleFinalSubmit;

  const activeQ = questions[currentQIndex];

  if (activeDemoTestId) {
    return (
      <DemoExamSimulator
        testId={activeDemoTestId}
        studentId={currentStudent?.id || 'demo_scholarship_guest'}
        studentName={currentStudent?.name || 'Guest Student/Parent'}
        studentRole={currentStudent?.accountRole || 'student'}
        onExit={() => setActiveDemoTestId(null)}
        onOpenMembership={(planSku) => onOpenMembership?.(planSku)}
      />
    );
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-16">
      {/* MSCE Header Banner */}
      <div className="bg-gradient-to-r from-amber-600 via-orange-600 to-amber-700 text-white rounded-3xl p-6 sm:p-8 shadow-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-3xl">🏆</span>
              <h1 className="text-2xl sm:text-3xl font-display font-extrabold tracking-tight">
                Maharashtra MSCE Scholarship Champions
              </h1>
            </div>
            <p className="text-amber-100 text-xs sm:text-sm font-medium mt-1">
              Official MSCE 30-Question Practice Sets: First Language (5) • Mathematics (10) • Second Language (5) • Intelligence Test (10).
            </p>
          </div>

          {/* Class Switcher Pill (Role & Class Scoped) */}
          <div className="flex flex-wrap items-center gap-1.5 bg-black/25 p-1 rounded-2xl border border-white/20 self-start md:self-auto">
            {(visibleCats.showScholarship4th || !visibleCats.showScholarship7th) && (
              <button
                type="button"
                onClick={() => { setSelectedClass('Std 4th (PSE)'); setExamState('idle'); setLockedSetNotice(null); }}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  selectedClass === 'Std 4th (PSE)' ? 'bg-white text-amber-950 shadow-xs' : 'text-amber-100 hover:text-white'
                }`}
              >
                Std 4th – Primary (PSE)
              </button>
            )}
            {(visibleCats.showScholarship7th || !visibleCats.showScholarship4th) && (
              <button
                type="button"
                onClick={() => { setSelectedClass('Std 7th (UPS)'); setExamState('idle'); setLockedSetNotice(null); }}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  selectedClass === 'Std 7th (UPS)' ? 'bg-white text-amber-950 shadow-xs' : 'text-amber-100 hover:text-white'
                }`}
              >
                Std 7th – Upper Primary (UPS)
              </button>
            )}
          </div>
        </div>

        {/* Category Subscription & Class Scope Strip */}
        <div className="mt-4 p-3 rounded-2xl bg-black/20 border border-white/15 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            {hasFullAccess ? (
              <span className="px-3 py-1 rounded-full bg-emerald-500 text-slate-950 font-black flex items-center gap-1.5">
                <CheckCircle className="w-3.5 h-3.5" />
                <span>{selectedClass} Scholarship Unlocked ({categorySubInfo.daysRemainingDisplay})</span>
              </span>
            ) : (
              <span className="px-3 py-1 rounded-full bg-amber-300 text-slate-950 font-black flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5" />
                <span>Free Preview: Set #1 &amp; Mock 01 Open • Paid Plan Required for All Sets &amp; 25 Mocks</span>
              </span>
            )}
            {currentStudent &&
              currentStudent.accountRole !== 'teacher' &&
              !visibleCats.showScholarship4th &&
              !visibleCats.showScholarship7th && (
                <span className="text-amber-100 font-semibold">
                  Your account is registered for {currentStudent.classLevel}. MSCE Scholarship exams target Class 4 (PSE) &amp; Class 7 (UPS).
                </span>
              )}
          </div>
          {!hasFullAccess && onOpenMembership && (
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onOpenMembership('SCHOLARSHIP_COMBO')}
                className="px-3.5 py-1.5 rounded-xl bg-white hover:bg-amber-100 text-amber-950 font-black text-xs cursor-pointer transition-colors shadow-xs"
              >
                Unlock Scholarship Combo (₹99)
              </button>
              {currentStudent?.classLevel === 'Class 4' || currentStudent?.classLevel === 'Class 7' ? (
                <button
                  type="button"
                  onClick={() => onOpenMembership('BOARD_CLASS')}
                  className="px-3.5 py-1.5 rounded-xl bg-amber-300 hover:bg-amber-200 text-slate-950 font-black text-xs cursor-pointer transition-colors"
                >
                  Included with Class Plan (₹99)
                </button>
              ) : null}
            </div>
          )}
        </div>

        {/* Language Selection Bar (3 Official MSCE Languages: Marathi, English, Hindi) */}
        <div className="mt-6 pt-5 border-t border-white/20 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 font-bold text-amber-100">
            <Languages className="w-4 h-4 text-amber-300" />
            <span>Official Examination Medium (Marathi, English, Hindi):</span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {MSCE_LANGUAGES.map(lang => (
              <button
                key={lang.id}
                onClick={() => setSelectedLanguage(lang.id)}
                disabled={examState === 'taking'}
                className={`px-3 py-1 rounded-xl font-bold transition-all cursor-pointer text-xs ${
                  selectedLanguage === lang.id 
                    ? 'bg-white text-amber-950 shadow-xs' 
                    : 'bg-white/10 hover:bg-white/20 text-white'
                } ${examState === 'taking' ? 'opacity-70 cursor-not-allowed' : ''}`}
              >
                {lang.label}
              </button>
            ))}
          </div>
        </div>

        {/* 70-Test Directory Banner (20 Existing Practice Tests + 50 New Full Mock Examinations) */}
        <div className="mt-4 pt-4 border-t border-white/20 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-white text-amber-950 font-black">
              📚 Existing Practice Tests (20 Sets: 10 Std. 4th + 10 Std. 7th)
            </span>
            <span className="px-3 py-1 rounded-full bg-slate-950 text-amber-300 font-black border border-amber-400/50">
              🏆 MSCE Pune Full Mock Examinations (50 Tests: 25 Std. 4th + 25 Std. 7th)
            </span>
          </div>
          <a
            href="#msce-pune-full-mock-examinations"
            className="px-4 py-1.5 rounded-xl bg-amber-300 hover:bg-amber-200 text-slate-950 font-black text-xs transition-all shadow-xs"
          >
            Jump to 50 Full Mock Exams ↓
          </a>
        </div>
      </div>

      {/* 100% FREE SCHOLARSHIP DEMO MOCK EXAMINATIONS (150 MARKS EACH) */}
      {examState === 'idle' && (
        <div className="bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-400 rounded-3xl p-6 sm:p-7 border-2 border-amber-300 shadow-sm text-slate-950 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-slate-950 text-white text-[10px] font-black uppercase tracking-wider">
                FULL-LENGTH DEMO MOCK TESTS · 90 Mins Each
              </span>
              <span className="text-xs font-bold text-amber-950">
                Official MSCE Pune Syllabus &amp; Examination Pattern
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-display font-black text-slate-950">
              Free Full-Length MSCE Pune Scholarship Demo Mock Tests (Std 4th &amp; Std 7th)
            </h2>
            <p className="text-xs sm:text-sm font-semibold text-slate-900 leading-relaxed">
              Paper 1: English (First Language, 25 Qs) + Mathematics (50 Qs) · 90 Minutes (150 Marks) | Paper 2: Marathi (Second Language, 25 Qs) + Intelligence Test (50 Qs) · 90 Minutes (150 Marks).
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setActiveDemoTestId('demo_scholarship_4_p1')}
              className="px-4 py-2.5 rounded-2xl bg-amber-950 hover:bg-black text-white font-display font-black text-xs cursor-pointer shadow-md transition-all flex items-center justify-between gap-2"
            >
              <span>Std 4th · Paper 1 (Eng + Math · 90m)</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            </button>
            <button
              type="button"
              onClick={() => setActiveDemoTestId('demo_scholarship_4_p2')}
              className="px-4 py-2.5 rounded-2xl bg-amber-900 hover:bg-amber-950 text-white font-display font-black text-xs cursor-pointer shadow-md transition-all flex items-center justify-between gap-2"
            >
              <span>Std 4th · Paper 2 (Mar + Intel · 90m)</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            </button>
            <button
              type="button"
              onClick={() => setActiveDemoTestId('demo_scholarship_7_p1')}
              className="px-4 py-2.5 rounded-2xl bg-indigo-900 hover:bg-indigo-950 text-white font-display font-black text-xs cursor-pointer shadow-md transition-all flex items-center justify-between gap-2"
            >
              <span>Std 7th · Paper 1 (Eng + Math · 90m)</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            </button>
            <button
              type="button"
              onClick={() => setActiveDemoTestId('demo_scholarship_7_p2')}
              className="px-4 py-2.5 rounded-2xl bg-indigo-800 hover:bg-indigo-900 text-white font-display font-black text-xs cursor-pointer shadow-md transition-all flex items-center justify-between gap-2"
            >
              <span>Std 7th · Paper 2 (Mar + Intel · 90m)</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            </button>
          </div>
        </div>
      )}

      {/* ACTIVE EXAMINATION INTERFACE (FULL-SCREEN UNIVERSAL SHELL) */}
      {examState === 'taking' && activeQ && (() => {
        const totalQs = questions.length || 30;
        const { answered: answeredCount, unanswered: unansweredCount, marked: reviewCount } = memoizedPaletteStats;

        return (
          <UniversalExamShell
            examTitle={`${selectedClass} • Practice Set #${selectedSetNum}`}
            subjectName={activeQ.section}
            subtitle={`${selectedLanguage} Medium`}
            questionNumber={currentQIndex + 1}
            totalQuestions={totalQs}
            marksLabel="+2 Marks"
            topicLabel={`Difficulty: ${activeQ.difficulty.toUpperCase()}`}
            remainingSeconds={timeRemainingSeconds}
            timerFormat="mmss"
            urgentThresholdSeconds={300}
            sectionTabsSlot={
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 text-xs">
                {SCHOLARSHIP_SECTION_BREAKDOWN.map((s) => {
                  const isActive = activeQ.section === s.section;
                  return (
                    <button
                      key={s.section}
                      type="button"
                      onClick={() => setCurrentQIndex(s.startQ - 1)}
                      className={`p-2 rounded-xl border text-left transition-all cursor-pointer font-bold ${
                        isActive
                          ? 'bg-amber-600 text-white border-amber-600 shadow-xs'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-amber-50'
                      }`}
                    >
                      <div className="text-[11px] truncate">{s.section}</div>
                      <div className={`text-[10px] ${isActive ? 'text-amber-100' : 'text-slate-500'}`}>
                        Q{s.startQ}–Q{s.endQ} ({s.count} Qs)
                      </div>
                    </button>
                  );
                })}
              </div>
            }
            questionText={activeQ.questionText[selectedLanguage] || activeQ.questionText.English}
            options={activeQ.options[selectedLanguage] || activeQ.options.English}
            selectedOptionIndex={userAnswers[activeQ.id]}
            optionBadgeType="alpha"
            onSelectOption={(optIdx) => handleSelectOption(activeQ.id, optIdx)}
            paletteItems={memoizedPaletteItems}
            paletteStats={memoizedPaletteStats}
            currentIndex={currentQIndex}
            onJumpToQuestion={(idx) => setCurrentQIndex(idx)}
            onPrevious={() => setCurrentQIndex((prev) => Math.max(0, prev - 1))}
            canPrevious={currentQIndex > 0}
            onClearAnswer={() => handleClearResponse(activeQ.id)}
            canClearAnswer={userAnswers[activeQ.id] !== undefined}
            isMarkedForReview={Boolean(markedForReview[activeQ.id])}
            onToggleMarkForReview={() => handleToggleMarkForReview(activeQ.id)}
            onNext={() => setCurrentQIndex((prev) => Math.min(totalQs - 1, prev + 1))}
            nextLabel="Save & Next"
            onSubmitTest={() => setShowSubmitConfirm(true)}
            submitLabel="Submit Set"
            onBackToDashboard={() => {
              setShowSubmitConfirm(false);
              setExamState('idle');
              void requestReturnToDashboard();
            }}
            progressSavedMessage="Your answers and remaining time for this Scholarship Practice Set are saved automatically."
            externalModals={
              showSubmitConfirm ? (
                <div className="fixed inset-0 z-[115] flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs">
                  <div className="bg-white rounded-3xl max-w-md w-full p-6 border-2 border-amber-300 shadow-2xl space-y-4">
                    <h4 className="font-display font-black text-lg text-slate-900">
                      Submit Practice Set #{selectedSetNum}?
                    </h4>
                    <div className="grid grid-cols-3 gap-2 text-center text-xs">
                      <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
                        <span className="block text-lg font-black text-emerald-800">{answeredCount}</span>
                        <span className="font-bold text-slate-600">Answered</span>
                      </div>
                      <div className="p-3 rounded-xl bg-slate-100 border border-slate-200">
                        <span className="block text-lg font-black text-slate-800">{unansweredCount}</span>
                        <span className="font-bold text-slate-600">Unanswered</span>
                      </div>
                      <div className="p-3 rounded-xl bg-purple-50 border border-purple-200">
                        <span className="block text-lg font-black text-purple-800">{reviewCount}</span>
                        <span className="font-bold text-slate-600">Marked Review</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-end gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => setShowSubmitConfirm(false)}
                        className="min-h-[42px] px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs cursor-pointer"
                      >
                        Continue Answering
                      </button>
                      <button
                        type="button"
                        disabled={isSubmittingSet}
                        onClick={handleFinalSubmit}
                        className="min-h-[42px] px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-black text-xs cursor-pointer shadow-sm"
                      >
                        {isSubmittingSet ? 'Saving Result...' : 'Yes, Submit Now'}
                      </button>
                    </div>
                  </div>
                </div>
              ) : null
            }
          />
        );
      })()}

      {/* COMPLETED RESULTS SCREEN WITH SECTION-WISE SCORE BREAKDOWN */}
      {examState === 'submitted' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-amber-200 shadow-sm space-y-8 animate-in zoom-in-95">
          <div className="text-center space-y-2">
            <div className="w-16 h-16 rounded-3xl bg-amber-100 text-amber-700 mx-auto flex items-center justify-center text-3xl shadow-xs">
              🎓
            </div>
            <h2 className="text-2xl sm:text-3xl font-display font-extrabold text-slate-900">
              Scholarship Practice Set #{selectedSetNum} Completed!
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 font-medium">
              Medium: <strong className="text-amber-900">{selectedLanguage}</strong> • Class: <strong className="text-amber-900">{selectedClass}</strong>
            </p>
          </div>

          {/* Overall Performance Card */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-center">
              <span className="text-[11px] font-bold text-slate-500 uppercase block">Total Marks</span>
              <span className="text-2xl font-extrabold text-amber-900">{totalMarksObtained} / 60</span>
            </div>
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-center">
              <span className="text-[11px] font-bold text-slate-500 uppercase block">Percentage</span>
              <span className="text-2xl font-extrabold text-emerald-800">
                {Math.round((totalMarksObtained / 60) * 100)}%
              </span>
            </div>
            <div className="p-4 rounded-2xl bg-blue-50 border border-blue-200 text-center">
              <span className="text-[11px] font-bold text-slate-500 uppercase block">Time Taken</span>
              <span className="text-2xl font-extrabold text-blue-900">{formatTime(totalTimeSpent)}</span>
            </div>
            <div className="p-4 rounded-2xl bg-purple-50 border border-purple-200 text-center">
              <span className="text-[11px] font-bold text-slate-500 uppercase block">Status</span>
              <span className="text-base font-extrabold text-purple-900 mt-1 block">
                {totalMarksObtained >= 36 ? '🏆 Qualified!' : 'Keep Practicing'}
              </span>
            </div>
          </div>

          {/* Section-Wise Marks Breakdown (Requirement: Section-wise marks) */}
          <div className="space-y-3">
            <h3 className="font-display font-bold text-base text-slate-900">
              Section-Wise Marks Breakdown (MSCE Standard):
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {SCHOLARSHIP_SECTION_BREAKDOWN.map(s => {
                const sc = sectionScores[s.section] || { obtained: 0, max: s.count * 2, correct: 0, total: s.count };
                const pct = Math.round((sc.obtained / (s.count * 2)) * 100);

                return (
                  <div key={s.section} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
                    <span className="text-xs font-extrabold text-slate-900 block">{s.section}</span>
                    <div className="flex items-baseline justify-between text-xs">
                      <span className="font-bold text-amber-900 text-lg">{sc.obtained} / {s.count * 2} marks</span>
                      <span className="text-slate-500 font-semibold">{sc.correct}/{s.count} correct</span>
                    </div>
                    <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full ${pct >= 60 ? 'bg-emerald-500' : 'bg-amber-500'}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {!currentStudent && (
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <span className="font-bold text-amber-950">
                Sign in or create a free account to save your Scholarship scores, earn Champion points, and unlock Sets #2–#10.
              </span>
              {onOpenAuth && (
                <button
                  type="button"
                  onClick={onOpenAuth}
                  className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-extrabold cursor-pointer shrink-0"
                >
                  Sign In / Register Free
                </button>
              )}
            </div>
          )}

          {/* Action buttons: Retake or Switch Set */}
          <div className="flex justify-center gap-3">
            <button
              onClick={() => startScholarshipSet(selectedSetNum)}
              className="px-6 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Retake Set #{selectedSetNum}</span>
            </button>
            <button
              onClick={() => setExamState('idle')}
              className="px-6 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <ArrowRight className="w-4 h-4" />
              <span>Choose Another Practice Set</span>
            </button>
          </div>

          {/* Complete 30-Question Answer Key & Step-by-Step Solutions in Selected Language */}
          <div className="space-y-4 pt-6 border-t border-slate-100">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-base sm:text-lg text-slate-900">
                Detailed Solutions & Step-by-Step Explanations (30 Questions • {selectedLanguage})
              </h3>
              <span className="text-xs text-slate-500">Official MSCE Reasoning</span>
            </div>

            <div className="space-y-4">
              {questions.map((q, idx) => {
                const userChoice = userAnswers[q.id];
                const isCorrect = userChoice !== undefined && userChoice === q.correctIndex;
                const opts = q.options[selectedLanguage] || q.options.English;

                return (
                  <div key={q.id} className="p-5 rounded-2xl bg-slate-50/70 border border-slate-200 space-y-3 text-xs sm:text-sm">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-amber-100 text-amber-900 mr-2">
                          {q.section}
                        </span>
                        <span className="font-bold text-slate-900 text-sm">
                          Q{idx + 1}. {q.questionText[selectedLanguage] || q.questionText.English}
                        </span>
                      </div>
                      <span className={`px-2.5 py-1 rounded-full text-xs font-bold shrink-0 ${
                        isCorrect ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {isCorrect ? 'Correct (+2)' : userChoice !== undefined ? 'Incorrect (0)' : 'Unanswered (0)'}
                      </span>
                    </div>

                    {/* Options list */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      {opts.map((opt, oIdx) => {
                        const isThisCorrect = oIdx === q.correctIndex;
                        const isThisChosen = userChoice === oIdx;

                        let style = 'bg-white border-slate-200 text-slate-700';
                        if (isThisCorrect) style = 'bg-emerald-100 border-emerald-400 text-emerald-950 font-bold';
                        else if (isThisChosen && !isThisCorrect) style = 'bg-red-100 border-red-300 text-red-900 font-bold';

                        return (
                          <div key={oIdx} className={`p-2.5 rounded-xl border flex items-center justify-between ${style}`}>
                            <span>{String.fromCharCode(65 + oIdx)}. {opt}</span>
                            {isThisCorrect && <CheckCircle className="w-3.5 h-3.5 text-emerald-700" />}
                          </div>
                        );
                      })}
                    </div>

                    {/* Step-by-Step Explanation */}
                    <div className="p-3.5 rounded-xl bg-amber-50/80 border border-amber-200 text-xs text-slate-700 space-y-1">
                      <strong className="text-amber-950 flex items-center gap-1">
                        <Info className="w-3.5 h-3.5 text-amber-700" />
                        Step-by-Step Solution & Reasoning:
                      </strong>
                      <p className="leading-relaxed">
                        {q.explanation[selectedLanguage] || q.explanation.English}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* IDLE SELECTION DASHBOARD: 10 Practice Sets (Set 1 to Set 10) */}
      {examState === 'idle' && (
        <div className="space-y-6">
          {/* Official Pattern Summary Card */}
          <div className="bg-white rounded-3xl p-6 border border-amber-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-700">
                Official MSCE 30-Question Paper Pattern
              </span>
              <h3 className="font-display font-extrabold text-lg text-slate-900">
                {selectedClass}: Exactly 30 Questions per Practice Set (60 Marks • 45 Mins)
              </h3>
              <p className="text-xs text-slate-600">
                First Language (5 Qs) • Mathematics (10 Qs) • Second Language (5 Qs) • Intelligence Test (10 Qs).
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-amber-900 bg-amber-100 px-3.5 py-2 rounded-xl">
                10 Complete Practice Sets Available
              </span>
            </div>
          </div>

          {/* 10 Independent Practice Sets Grid (Set 1 to Set 10) */}
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <div>
                <h3 className="font-display font-extrabold text-lg text-slate-900">
                  {selectedClass} – 10 Practice Sets
                </h3>
                <p className="text-xs text-slate-500">
                  Each set contains exactly 30 unique questions (First Lang: 5 • Maths: 10 • Second Lang: 5 • Intelligence: 10).
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-emerald-800 bg-emerald-100 px-3 py-1 rounded-full flex items-center gap-1.5 shadow-2xs">
                  <CheckCircle className="w-3.5 h-3.5" />
                  Zero-Repetition Engine Active
                </span>
                {currentStudent && (
                  <span className="text-xs font-bold text-blue-800 bg-blue-100 px-3 py-1 rounded-full shadow-2xs">
                    {currentStudent.attemptedScholarshipQuestionIds?.length || 0} Unique Attempted
                  </span>
                )}
              </div>
            </div>

            {lockedSetNotice && (
              <div className="mb-4 p-4 rounded-2xl bg-amber-50 border-2 border-amber-400 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2 text-amber-950 font-bold">
                  <Lock className="w-4 h-4 text-amber-700 shrink-0" />
                  <span>{lockedSetNotice}</span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {!currentStudent && onOpenAuth && (
                    <button
                      type="button"
                      onClick={onOpenAuth}
                      className="px-3.5 py-2 rounded-xl bg-slate-900 text-white font-bold cursor-pointer"
                    >
                      Sign In Free
                    </button>
                  )}
                  {onOpenMembership && (
                    <button
                      type="button"
                      onClick={() => onOpenMembership(selectedPlanSku)}
                      className="px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-extrabold flex items-center gap-1 cursor-pointer"
                    >
                      <Crown className="w-3.5 h-3.5" />
                      <span>Unlock {selectedClass} (₹99)</span>
                    </button>
                  )}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(setNum => {
                const isSetLocked = !hasFullAccess && setNum > 1;
                const customInSetCount = customScholarshipQuestions.filter(
                  cq => cq.stdLevel === selectedClass && cq.testNumber === setNum && cq.published !== false
                ).length;

                return (
                  <div
                    key={setNum}
                    onClick={() => startScholarshipSet(setNum)}
                    className={`bg-white rounded-2xl p-5 border shadow-xs transition-all cursor-pointer flex flex-col justify-between group ${
                      isSetLocked
                        ? 'border-slate-200 hover:border-amber-400'
                        : 'border-amber-200/90 hover:border-amber-500 hover:shadow-md'
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[11px] font-extrabold text-amber-800 bg-amber-100/80 px-2.5 py-0.5 rounded-full">
                          Set #{setNum}
                        </span>
                        {isSetLocked ? (
                          <span className="text-[10px] text-amber-900 font-bold bg-amber-100 px-2 py-0.5 rounded-full flex items-center gap-0.5">
                            <Lock className="w-2.5 h-2.5" /> ₹99
                          </span>
                        ) : (
                          <span className="text-[10px] text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded-full">
                            {!hasFullAccess && setNum === 1 ? 'Free Preview' : '30 Questions'}
                          </span>
                        )}
                      </div>

                      <h4 className="font-display font-bold text-sm text-slate-900 group-hover:text-amber-800 transition-colors">
                        Practice Set {setNum}
                      </h4>

                      <div className="text-[11px] text-slate-500 space-y-0.5 leading-tight">
                        <p>• First Lang: 5 Qs</p>
                        <p>• Mathematics: 10 Qs</p>
                        <p>• Second Lang: 5 Qs</p>
                        <p>• Intelligence: 10 Qs</p>
                        {customInSetCount > 0 && (
                          <p className="text-indigo-700 font-bold pt-0.5">
                            +{customInSetCount} Custom Qs
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-amber-700">
                      <span className="flex items-center gap-1 text-slate-400 font-medium text-[11px]">
                        <Clock className="w-3 h-3" />
                        45 mins
                      </span>
                      <span className="flex items-center gap-0.5 group-hover:translate-x-1 transition-transform">
                        <span>{isSetLocked ? 'Unlock' : 'Start Set'}</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* NEW CLEARLY SEPARATED SUBSECTION INSIDE EXISTING SCHOLARSHIP SECTION:
          🏆 MSCE PUNE SCHOLARSHIP – FULL MOCK EXAMINATIONS (Std 4th 25 Tests + Std 7th 25 Tests) */}
      <div id="msce-pune-full-mock-examinations">
        <MsceFullMockExamsSection
          onOpenAuth={onOpenAuth}
          onOpenMembership={onOpenMembership}
        />
      </div>
    </div>
  );
};
