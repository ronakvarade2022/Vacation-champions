import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  Bot,
  Calculator,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Crown,
  FileText,
  FlaskConical,
  Gamepad2,
  GraduationCap,
  LogIn,
  MonitorPlay,
  PenTool,
  SlidersHorizontal,
  Sparkles,
  Star,
  Trophy,
  Zap,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { BOARD_META_LIST } from '../../data/boards/boardMeta';
import { ALL_10_CLASSES_META, getSubjectsForClass } from '../../data/classCurriculumConfig';
import { getAvailableMediumsForBoard } from '../../services/specialContentFirestoreService';
import type { ClassLevel, EducationBoard, SubjectName } from '../../types';
import type { InstructionMedium } from '../../types/lessonPlanner';
import { getBoardShortLabel, getClassSubscriptionInfo } from '../../utils/subscriptionAccess';
import {
  getChapterTestLocalResults,
  getChapterWorkflowProgressMap,
} from '../../utils/studyLibraryLocalStore';
import { DashboardCardIcon } from '../DashboardCardArtwork';
import { CircularProgressRing } from './CircularProgressRing';

export interface StudentPortalHomeProps {
  selectedBoard: EducationBoard;
  selectedClass: ClassLevel;
  onSelectBoard: (board: EducationBoard) => void;
  onSelectClass: (cls: ClassLevel) => void;
  onOpenSidebarSection: (menuId: string) => void;
  onNavigateTab: (tab: string, subject?: SubjectName) => void;
  onOpenMembership: (targetClass?: ClassLevel, targetBoard?: EducationBoard) => void;
  onOpenAuth: (defaultTab?: 'login' | 'register') => void;
}

export const StudentPortalHome: React.FC<StudentPortalHomeProps> = ({
  selectedBoard,
  selectedClass,
  onSelectBoard,
  onSelectClass,
  onOpenSidebarSection,
  onNavigateTab,
  onOpenMembership,
  onOpenAuth,
}) => {
  const {
    currentStudent,
    allAttempts,
    switchActiveBoardAndClass,
    updateStudentMedium,
  } = useApp();

  const [showBoardSwitcher, setShowBoardSwitcher] = useState(false);

  const effectiveBoard = currentStudent ? currentStudent.board || selectedBoard : selectedBoard;
  const effectiveClass = currentStudent ? currentStudent.classLevel : selectedClass;
  const availableMediums = useMemo(
    () => getAvailableMediumsForBoard(effectiveBoard),
    [effectiveBoard]
  );
  const effectiveMedium = (currentStudent?.medium || availableMediums[0] || 'English') as InstructionMedium;
  const subjects = useMemo(
    () => getSubjectsForClass(effectiveClass, effectiveBoard),
    [effectiveClass, effectiveBoard]
  );

  // Real metrics calculated strictly from user's actual local workflow + quiz attempts
  const progressStats = useMemo(() => {
    const wfMap = getChapterWorkflowProgressMap();
    const totalCompletedChapters = Object.values(wfMap).filter(
      (steps) => Object.values(steps || {}).filter(Boolean).length >= 1
    ).length;

    const localTests = Object.keys(getChapterTestLocalResults()).length;
    const studentQuizAttempts = currentStudent
      ? allAttempts.filter((a) => a.studentId === currentStudent.id)
      : [];
    const quizzesPassed =
      studentQuizAttempts.filter((a) => a.passed || a.scorePercent >= 50).length +
      localTests;

    const totalPoints = currentStudent?.points || 0;
    const denominator = Math.max(12, subjects.length * 2);
    const computedPct =
      totalCompletedChapters === 0 && quizzesPassed === 0
        ? 0
        : Math.min(100, Math.round(((totalCompletedChapters + quizzesPassed) / denominator) * 100));

    return {
      lessonsCompleted: totalCompletedChapters,
      lessonsTarget: denominator,
      quizzesPassed,
      totalPoints,
      percentage: computedPct,
    };
  }, [currentStudent, allAttempts, subjects.length]);

  const classSubInfo = getClassSubscriptionInfo(currentStudent, effectiveClass, undefined, effectiveBoard);
  const displayName = currentStudent?.name || 'Student';
  const firstName = displayName.split(' ')[0];

  const quickAccessCards = [
    {
      id: 'my-subjects',
      title: 'My Subjects',
      desc: `${subjects.length} Class Subjects`,
      icon: BookOpen,
      tone: 'from-blue-500 to-indigo-600 border-blue-200 bg-blue-50/70',
      onClick: () => onOpenSidebarSection('my-subjects'),
    },
    {
      id: 'digital-classroom',
      title: 'Digital Classroom',
      desc: '10-Step Chapter Studio',
      icon: MonitorPlay,
      tone: 'from-sky-500 to-blue-600 border-sky-200 bg-sky-50/70',
      onClick: () => onOpenSidebarSection('digital-classroom'),
    },
    {
      id: 'practice-centre',
      title: 'Practice Centre',
      desc: 'Quizzes, Grammar & Labs',
      icon: PenTool,
      tone: 'from-emerald-500 to-teal-600 border-emerald-200 bg-emerald-50/70',
      onClick: () => onOpenSidebarSection('practice-centre'),
    },
    {
      id: 'daily-activity-zone',
      title: 'Daily Activity Zone',
      desc: '20 Mixed Daily Tasks',
      icon: Trophy,
      customArtworkId: 'daily-activity',
      tone: 'from-amber-500 to-orange-600 border-amber-200 bg-amber-50/70',
      onClick: () => onOpenSidebarSection('daily-activity-zone'),
    },
    {
      id: 'homework',
      title: 'Homework',
      desc: 'Assigned Tasks & Notes',
      icon: ClipboardList,
      tone: 'from-rose-500 to-pink-600 border-rose-200 bg-rose-50/70',
      onClick: () => onOpenSidebarSection('homework'),
    },
    {
      id: 'worksheets',
      title: 'Worksheets',
      desc: 'Printable & Auto-Graded',
      icon: FileText,
      tone: 'from-green-500 to-emerald-600 border-green-200 bg-green-50/70',
      onClick: () => onOpenSidebarSection('worksheets'),
    },
    {
      id: 'ai-learning-zone',
      title: 'AI Learning Assistant',
      desc: '30 AI Tools & SnapSolve',
      icon: Bot,
      tone: 'from-violet-500 to-purple-600 border-violet-200 bg-violet-50/70',
      onClick: () => onOpenSidebarSection('ai-learning-zone'),
    },
    {
      id: 'maths-practice',
      title: 'Maths Practice',
      desc: 'Tables 1–200 & Formulas',
      icon: Calculator,
      tone: 'from-cyan-500 to-sky-600 border-cyan-200 bg-cyan-50/70',
      onClick: () => onNavigateTab('math-formula-library'),
    },
    {
      id: 'science-corner',
      title: 'Science Corner',
      desc: 'Diagrams & Concept Lab',
      icon: FlaskConical,
      tone: 'from-teal-500 to-emerald-600 border-teal-200 bg-teal-50/70',
      onClick: () => onNavigateTab('subject-improvement', 'Science'),
    },
    {
      id: 'fun-games',
      title: 'Fun Games',
      desc: 'Puzzles, Sudoku & Games',
      icon: Gamepad2,
      tone: 'from-orange-500 to-red-500 border-orange-200 bg-orange-50/70',
      onClick: () => onNavigateTab('educational-games'),
    },
    {
      id: 'my-progress',
      title: 'My Progress',
      desc: 'Reports & Certificates',
      icon: BarChart3,
      tone: 'from-indigo-500 to-blue-600 border-indigo-200 bg-indigo-50/70',
      onClick: () => onOpenSidebarSection('my-progress'),
    },
    {
      id: 'rewards',
      title: 'Rewards',
      desc: `${progressStats.totalPoints} XP & Cashback`,
      icon: Award,
      tone: 'from-yellow-500 to-amber-600 border-yellow-200 bg-yellow-50/70',
      onClick: () => onOpenSidebarSection('rewards'),
    },
  ];

  const specialProgramCards = [
    { id: 'scholarship', title: 'MSCE Scholarship', badge: '4th & 7th Std', tab: 'scholarship' },
    { id: 'abacus', title: 'Abacus Lab', badge: 'Mental Arithmetic', tab: 'core-skills-lab-abacus' },
    { id: 'vedic-maths', title: 'Vedic Maths', badge: '16 Speed Sutras', tab: 'core-skills-lab-vedic' },
    { id: 'phonics', title: 'Phonics Lab', badge: 'Read & Speak', tab: 'core-skills-lab-phonics' },
    { id: 'additional-curriculum', title: 'Additional Curriculum', badge: '10 Life Skills', tab: 'additional-curriculum' },
    { id: 'drawing', title: 'Drawing Studio', badge: '120+ Templates', tab: 'drawing' },
    { id: 'stories', title: 'Story World', badge: '45 Audio Stories', tab: 'stories' },
    { id: 'shivaji', title: 'Shivaji Maharaj', badge: '50 Chapters', tab: 'shivaji' },
  ];

  return (
    <div className="space-y-5" data-testid="student-portal-dashboard">
      {/* Guest Sign-in Notice if visitor */}
      {!currentStudent && (
        <div className="rounded-2xl bg-white border border-sky-200 px-4 py-3 flex flex-wrap items-center justify-between gap-3 shadow-2xs">
          <div className="text-xs sm:text-sm font-bold text-slate-800">
            Exploring Student Portal Preview • Sign in or register to save progress, submit homework &amp; unlock full ₹99 class access.
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onOpenAuth('login')}
              className="px-3.5 py-1.5 rounded-xl bg-[#1d4ed8] text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Student Login</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenAuth('register')}
              className="px-3.5 py-1.5 rounded-xl bg-amber-400 text-slate-950 text-xs font-black cursor-pointer"
            >
              Free Register
            </button>
          </div>
        </div>
      )}

      {/* TOP ROW: Welcome Banner + Your Progress Card */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch">
        {/* Welcome Back Banner */}
        <div className="xl:col-span-8 rounded-2xl bg-gradient-to-r from-[#bfe2ff] via-[#dff0ff] to-[#e9f7ff] border border-sky-200 p-5 sm:p-6 shadow-sm flex flex-col justify-between gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-[#1d4ed8] text-white text-[11px] font-black">
                  {getBoardShortLabel(effectiveBoard)} • {effectiveClass} ({effectiveMedium})
                </span>
                <span
                  className={`px-2.5 py-1 rounded-full text-[11px] font-black border ${
                    classSubInfo.isPaidActive
                      ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
                      : 'bg-amber-100 text-amber-900 border-amber-300'
                  }`}
                >
                  {classSubInfo.isPaidActive ? 'Premium Active' : 'Free Plan'}
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-display font-black text-[#0b2358] tracking-tight">
                Welcome Back, {firstName}!
              </h1>
              <p className="text-sm font-bold text-[#1d4ed8]">
                Keep Learning... Keep Growing...
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => onOpenSidebarSection('digital-classroom')}
                className="px-5 py-2.5 rounded-full bg-gradient-to-r from-[#f59e0b] to-[#eab308] hover:from-[#d97706] hover:to-[#ca8a04] text-slate-950 font-black text-xs sm:text-sm shadow-md inline-flex items-center gap-1.5 cursor-pointer transition-all"
              >
                <span>Start Learning</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setShowBoardSwitcher((v) => !v)}
                className="px-3.5 py-2.5 rounded-xl bg-white hover:bg-sky-50 border border-sky-200 text-[#0b2358] text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Switch Class</span>
              </button>
            </div>
          </div>

          {showBoardSwitcher && (
            <div className="p-3.5 rounded-xl bg-white/95 border border-sky-200 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <select
                aria-label="Board"
                value={effectiveBoard}
                onChange={(e) => {
                  const nb = e.target.value as EducationBoard;
                  if (currentStudent) {
                    void switchActiveBoardAndClass(nb, effectiveClass);
                  } else {
                    onSelectBoard(nb);
                  }
                }}
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold bg-slate-50 cursor-pointer"
              >
                {BOARD_META_LIST.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.fullName}
                  </option>
                ))}
              </select>

              <select
                aria-label="Class"
                value={effectiveClass}
                onChange={(e) => {
                  const nc = e.target.value as ClassLevel;
                  if (currentStudent) {
                    void switchActiveBoardAndClass(effectiveBoard, nc);
                  } else {
                    onSelectClass(nc);
                  }
                }}
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold bg-slate-50 cursor-pointer"
              >
                {ALL_10_CLASSES_META.map((c) => (
                  <option key={c.classLevel} value={c.classLevel}>
                    {c.classLevel}
                  </option>
                ))}
              </select>

              <select
                aria-label="Medium"
                value={effectiveMedium}
                onChange={(e) => {
                  const nm = e.target.value as InstructionMedium;
                  if (currentStudent && (nm === 'English' || nm === 'Marathi' || nm === 'Semi-English' || nm === 'Hindi')) {
                    updateStudentMedium(nm);
                  }
                }}
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold bg-slate-50 cursor-pointer"
              >
                {availableMediums.map((m) => (
                  <option key={m} value={m}>
                    {m} Medium
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Your Progress Card */}
        <div className="xl:col-span-4 rounded-2xl bg-white border border-sky-200 p-5 shadow-sm flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-display font-black text-[#0b2358]">Your Progress</h2>
            <button
              type="button"
              onClick={() => onOpenSidebarSection('my-progress')}
              className="text-xs font-black text-[#1d4ed8] hover:underline cursor-pointer"
            >
              Full Report →
            </button>
          </div>
          <div className="flex items-center gap-4">
            <CircularProgressRing percentage={progressStats.percentage} size={96} strokeWidth={10} />
            <div className="space-y-1.5 text-xs">
              <div className="flex items-center gap-1.5 font-bold text-slate-800">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>
                  Lessons Completed:{' '}
                  <strong className="text-[#0b2358]">
                    {progressStats.lessonsCompleted}/{progressStats.lessonsTarget}
                  </strong>
                </span>
              </div>
              <div className="flex items-center gap-1.5 font-bold text-slate-800">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>
                  Quizzes Passed: <strong className="text-[#0b2358]">{progressStats.quizzesPassed}</strong>
                </span>
              </div>
              <div className="flex items-center gap-1.5 font-bold text-slate-800">
                <Star className="w-4 h-4 text-amber-500 fill-amber-400 shrink-0" />
                <span>
                  Total Points: <strong className="text-amber-700">{progressStats.totalPoints} XP</strong>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* DAILY ACTIVITY ZONE — Featured Dashboard Card with Official Icon */}
      <section
        data-testid="student-daily-activity-zone-banner"
        className="rounded-2xl bg-gradient-to-r from-[#0f172a] via-[#1e3a8a] to-[#0284c7] text-white p-4 sm:p-5 shadow-md border border-sky-300/30"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5 min-w-0">
            <DashboardCardIcon id="daily-activity" title="DAILY ACTIVITY ZONE" size="md" />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-amber-300 text-slate-950 text-[10px] font-black uppercase tracking-wider">
                  20 Fresh Activities Daily
                </span>
                <span className="text-[11px] font-bold text-sky-200">
                  {getBoardShortLabel(effectiveBoard)} · {effectiveClass} · {effectiveMedium} Medium
                </span>
              </div>
              <h2 className="text-base sm:text-lg font-display font-black tracking-tight mt-1">
                DAILY ACTIVITY ZONE
              </h2>
              <p className="text-xs text-sky-100 mt-0.5 leading-relaxed">
                Practice 20 mixed interactive tasks across Math, Languages, Science labs, Map puzzles, Money &amp; Logic — refreshed every day.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onOpenSidebarSection('daily-activity-zone')}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-2xl bg-amber-300 hover:bg-amber-400 text-slate-950 font-black text-xs sm:text-sm shadow-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Start Today&apos;s 20 Activities</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* MIDDLE ROW: 12 Quick Access Cards + Today's Activity & Quick Links Sidebar */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        {/* 12 Quick-Access Portal Cards */}
        <div className="xl:col-span-9 space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {quickAccessCards.map((card) => {
              const Icon = card.icon;
              const customArtId = (card as { customArtworkId?: string }).customArtworkId;
              return (
                <button
                  key={card.id}
                  type="button"
                  data-testid={`student-card-${card.id}`}
                  onClick={card.onClick}
                  className={`group rounded-2xl border p-4 text-left shadow-xs hover:shadow-md transition-all cursor-pointer flex flex-col justify-between gap-2.5 bg-white hover:-translate-y-0.5 ${card.tone.split(' ').slice(2).join(' ')}`}
                >
                  {customArtId ? (
                    <DashboardCardIcon id={customArtId} title={card.title} size="sm" />
                  ) : (
                    <div
                      className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${card.tone.split(' ').slice(0, 2).join(' ')} text-white flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                  )}
                  <div>
                    <div className="text-sm font-display font-black text-slate-900 leading-snug">
                      {card.title}
                    </div>
                    <div className="text-[11px] font-semibold text-slate-600 mt-0.5">
                      {card.desc}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Special Learning Programmes & Extra Courses Strip */}
          <div className="rounded-2xl bg-white border border-sky-200 p-4 shadow-xs space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-[#1d4ed8]" />
                <h2 className="text-sm font-display font-black text-[#0b2358]">
                  Special Learning Programmes &amp; Skill Labs
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('all-courses')}
                className="text-xs font-black text-[#1d4ed8] hover:underline cursor-pointer"
              >
                Explore All Courses →
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {specialProgramCards.map((sp) => (
                <button
                  key={sp.id}
                  type="button"
                  onClick={() => onNavigateTab(sp.tab)}
                  className="p-2.5 rounded-xl bg-slate-50 hover:bg-sky-50 border border-slate-200 hover:border-sky-300 text-left flex items-center gap-2.5 cursor-pointer transition-colors"
                >
                  <DashboardCardIcon id={sp.id} title={sp.title} size="xs" />
                  <div className="min-w-0">
                    <div className="text-xs font-black text-slate-900 truncate">{sp.title}</div>
                    <div className="text-[10px] font-bold text-slate-500 truncate">{sp.badge}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Rail: Today's Activity & Quick Links */}
        <div className="xl:col-span-3 space-y-4">
          {/* Today's Activity */}
          <div className="rounded-2xl bg-white border border-sky-200 shadow-sm overflow-hidden">
            <div className="bg-gradient-to-r from-[#1d4ed8] to-[#0284c7] text-white px-4 py-2.5 flex items-center gap-2">
              <Star className="w-4 h-4 text-amber-300 fill-amber-300" />
              <h2 className="text-sm font-display font-black">Daily Activity Zone</h2>
            </div>
            <div className="p-4 text-center space-y-3">
              <div className="flex justify-center">
                <DashboardCardIcon id="daily-activity" title="DAILY ACTIVITY ZONE" size="sm" />
              </div>
              <div>
                <div className="text-sm font-display font-black text-slate-900">
                  20 Daily Learning Tasks
                </div>
                <p className="text-xs text-slate-600 mt-0.5">
                  Daily {effectiveClass} practice challenge &amp; streak builder
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenSidebarSection('daily-activity-zone')}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#2563eb] to-[#1d4ed8] hover:from-[#1d4ed8] hover:to-[#1e40af] text-white text-xs font-black cursor-pointer shadow-sm"
              >
                Open Daily Activity Zone
              </button>
            </div>
          </div>

          {/* Quick Links */}
          <div className="rounded-2xl bg-white border border-sky-200 shadow-sm overflow-hidden">
            <div className="bg-gradient-to-r from-[#0b2358] to-[#1d4ed8] text-white px-4 py-2.5 flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-300" />
              <h2 className="text-sm font-display font-black">Quick Links</h2>
            </div>
            <div className="p-2.5 space-y-1.5 text-xs font-bold">
              <button
                type="button"
                onClick={() => onOpenSidebarSection('my-progress')}
                className="w-full flex items-center justify-between px-3 py-2 rounded-xl hover:bg-sky-50 text-slate-800 cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-blue-600" />
                  <span>My Progress &amp; Profile</span>
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
              </button>
              <button
                type="button"
                onClick={() => onNavigateTab('certificates')}
                className="w-full flex items-center justify-between px-3 py-2 rounded-xl hover:bg-sky-50 text-slate-800 cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <Award className="w-4 h-4 text-amber-600" />
                  <span>Certificates &amp; Reports</span>
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
              </button>
              <button
                type="button"
                onClick={() => onNavigateTab('trilingual-dictionary')}
                className="w-full flex items-center justify-between px-3 py-2 rounded-xl hover:bg-sky-50 text-slate-800 cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-emerald-600" />
                  <span>Trilingual Dictionary</span>
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
              </button>
              <button
                type="button"
                onClick={() => onNavigateTab('thought-of-the-day')}
                className="w-full flex items-center justify-between px-3 py-2 rounded-xl hover:bg-sky-50 text-slate-800 cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <CalendarDays className="w-4 h-4 text-purple-600" />
                  <span>Thought of the Day</span>
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
              </button>
              <button
                type="button"
                onClick={() => onNavigateTab('document-studio')}
                className="w-full flex items-center justify-between px-3 py-2 rounded-xl hover:bg-sky-50 text-slate-800 cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-indigo-600" />
                  <span>Document &amp; PDF Studio</span>
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
              </button>
              <button
                type="button"
                onClick={() => onOpenMembership(effectiveClass, effectiveBoard)}
                className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-950 font-black cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <Crown className="w-4 h-4 text-amber-600" />
                  <span>Subscriptions (₹99/Yr)</span>
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-amber-700" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
