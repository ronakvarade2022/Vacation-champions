import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BarChart3,
  Bot,
  Briefcase,
  CalendarDays,
  CheckCircle2,
  CheckSquare,
  Crown,
  Eye,
  FileSpreadsheet,
  FileText,
  GraduationCap,
  Library,
  LogIn,
  MonitorPlay,
  Search,
  Sparkles,
  Trophy,
  Users,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getBoardShortLabel } from '../../utils/subscriptionAccess';
import { DashboardCardIcon } from '../DashboardCardArtwork';

export interface TeacherPortalHomeProps {
  onOpenSidebarSection: (menuId: string) => void;
  onNavigateTab: (tab: string) => void;
  onOpenAuth: () => void;
  onOpenMembership?: () => void;
  onSwitchToStudentView?: () => void;
}

export const TeacherPortalHome: React.FC<TeacherPortalHomeProps> = ({
  onOpenSidebarSection,
  onNavigateTab,
  onOpenAuth,
  onOpenMembership,
  onSwitchToStudentView,
}) => {
  const { currentStudent, studentsList, activeBoard, notifications } = useApp();
  const [teacherCardQuery, setTeacherCardQuery] = useState('');

  const isSignedInTeacher = Boolean(
    currentStudent && currentStudent.accountRole === 'teacher'
  );

  const classMetrics = useMemo(() => {
    const learners = studentsList.filter((s) => s.accountRole !== 'teacher');
    const totalStudents = learners.length;
    const totalPoints = learners.reduce((acc, s) => acc + (s.points || 0), 0);
    const avgXp = totalStudents > 0 ? Math.round(totalPoints / totalStudents) : 0;
    const pendingGrading = learners.reduce(
      (acc, s) =>
        acc +
        (s.assignments || []).filter((a) => String(a.status).toLowerCase() === 'submitted').length,
      0
    );
    const totalWorksheets = learners.reduce(
      (acc, s) => acc + (s.completedWorksheetIds?.length || 0),
      0
    );
    return {
      totalStudents,
      avgXp,
      pendingGrading,
      totalWorksheets,
    };
  }, [studentsList]);

  const teacherQuickGrid = [
    {
      id: 'my-classes',
      title: 'My Classes',
      desc: 'Roster & Attendance',
      icon: Users,
      tone: 'from-blue-500 to-indigo-600 border-blue-200 bg-blue-50/70',
      onClick: () => onOpenSidebarSection('my-classes'),
    },
    {
      id: 'lesson-planner',
      title: 'Lesson Planner',
      desc: 'Annual, Monthly & Daily',
      icon: CalendarDays,
      tone: 'from-amber-500 to-orange-600 border-amber-200 bg-amber-50/70',
      onClick: () => onOpenSidebarSection('lesson-planner'),
    },
    {
      id: 'teaching-tools',
      title: '130 Teacher Tools',
      desc: 'Pedagogy & Class Utilities',
      icon: Wrench,
      tone: 'from-sky-500 to-cyan-600 border-sky-200 bg-sky-50/70',
      onClick: () => onOpenSidebarSection('teaching-tools'),
    },
    {
      id: 'worksheets',
      title: 'Worksheet Generator',
      desc: 'Board & Chapter Sheets',
      icon: FileText,
      tone: 'from-emerald-500 to-teal-600 border-emerald-200 bg-emerald-50/70',
      onClick: () => onOpenSidebarSection('worksheets'),
    },
    {
      id: 'question-papers',
      title: 'Question Paper Maker',
      desc: 'Model Papers & PYQs',
      icon: FileSpreadsheet,
      tone: 'from-indigo-500 to-violet-600 border-indigo-200 bg-indigo-50/70',
      onClick: () => onOpenSidebarSection('question-papers'),
    },
    {
      id: 'quiz-creator',
      title: 'Quiz Creator & TET',
      desc: 'Quizzes + 200 TET Mocks',
      icon: Trophy,
      tone: 'from-yellow-500 to-amber-600 border-yellow-200 bg-yellow-50/70',
      onClick: () => onOpenSidebarSection('quiz-creator'),
    },
    {
      id: 'teaching-resources',
      title: 'Teaching Resources',
      desc: 'Digital Classroom & Notes',
      icon: Library,
      tone: 'from-teal-500 to-green-600 border-teal-200 bg-teal-50/70',
      onClick: () => onOpenSidebarSection('teaching-resources'),
    },
    {
      id: 'teacher-ai-tools',
      title: '40 Teacher AI Tools',
      desc: 'AI Rubrics, Plans & SnapSolve',
      icon: Bot,
      tone: 'from-violet-500 to-purple-600 border-violet-200 bg-violet-50/70',
      onClick: () => onOpenSidebarSection('teacher-ai-tools'),
    },
    {
      id: 'daily-activity-zone',
      title: 'Daily Activity Zone',
      desc: 'Classroom Demo & Team Challenge',
      icon: Zap,
      customArtworkId: 'daily-activity',
      tone: 'from-amber-500 to-rose-500 border-amber-200 bg-amber-50/70',
      onClick: () => onOpenSidebarSection('daily-activity-zone'),
    },
    {
      id: 'bulk-registration',
      title: 'BULK STUDENT REGISTRATION',
      desc: 'Register multiple students together using one Excel file and manage their subscriptions through one combined payment.',
      icon: FileSpreadsheet,
      tone: 'from-emerald-600 to-teal-700 border-emerald-200 bg-emerald-50/70',
      onClick: () => onOpenSidebarSection('bulk-registration'),
    },
  ];

  const normalizedTeacherQuery = teacherCardQuery.trim().toLowerCase();
  const filteredTeacherGrid = normalizedTeacherQuery
    ? teacherQuickGrid.filter(
        (item) =>
          item.title.toLowerCase().includes(normalizedTeacherQuery) ||
          item.desc.toLowerCase().includes(normalizedTeacherQuery)
      )
    : teacherQuickGrid;

  const teacherName = currentStudent?.name || 'Educator';

  return (
    <div className="space-y-5" data-testid="teacher-portal-dashboard">
      {!isSignedInTeacher && (
        <div className="rounded-2xl bg-white border border-sky-200 px-4 py-3 flex flex-wrap items-center justify-between gap-3 shadow-2xs">
          <div className="text-xs sm:text-sm font-bold text-slate-800">
            Teacher Portal Preview • Sign in with a Teacher account to dispatch live homework, manage classroom rosters, and save Firestore lesson plans.
          </div>
          <button
            type="button"
            onClick={onOpenAuth}
            className="px-4 py-2 rounded-xl bg-[#1d4ed8] hover:bg-blue-800 text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Teacher Login / Register</span>
          </button>
        </div>
      )}

      {/* TOP ROW: Teacher Welcome Banner + Quick Actions */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch">
        <div className="xl:col-span-8 rounded-2xl bg-gradient-to-r from-[#0e2d5c] via-[#154580] to-[#0d627a] text-white border border-sky-400/30 p-5 sm:p-6 shadow-md flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-white/15 border border-white/25 text-amber-300 text-[11px] font-black uppercase tracking-wider">
                {getBoardShortLabel(currentStudent?.board || activeBoard)} •{' '}
                {currentStudent?.classLevel || 'Classes 1–10'}
              </span>
              {currentStudent?.qualification && (
                <span className="px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-[11px] font-bold">
                  {currentStudent.qualification}
                </span>
              )}
            </div>
            <h1 className="text-2xl sm:text-3xl font-display font-black tracking-tight">
              Teach Smart... Inspire Greatness...
            </h1>
            <p className="text-xs sm:text-sm text-sky-100 max-w-xl">
              Welcome, {teacherName}. Organize classes, prepare lesson plans, dispatch homework, and generate exam papers from one connected workspace.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onOpenSidebarSection('teaching-resources')}
              className="px-5 py-2.5 rounded-full bg-gradient-to-r from-[#f59e0b] to-[#eab308] hover:from-[#d97706] hover:to-[#ca8a04] text-slate-950 font-black text-xs sm:text-sm inline-flex items-center gap-1.5 cursor-pointer shadow-md"
            >
              <span>Explore Resources</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('tet-ctet')}
              className="px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
            >
              <GraduationCap className="w-4 h-4 text-amber-300" />
              <span>MAHA TET &amp; CTET (200 Mocks)</span>
            </button>
            {onOpenMembership && (
              <button
                type="button"
                data-testid="teacher-dashboard-subscription-btn"
                onClick={onOpenMembership}
                className="px-4 py-2.5 rounded-full bg-white hover:bg-amber-50 text-[#0b2358] text-xs font-black inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
              >
                <Crown className="w-4 h-4 text-amber-600" />
                <span>Subscription Plans</span>
              </button>
            )}
            {onSwitchToStudentView && (
              <button
                type="button"
                onClick={onSwitchToStudentView}
                className="px-4 py-2.5 rounded-xl bg-slate-900/60 hover:bg-slate-900 border border-white/20 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5 text-sky-300" />
                <span>Student View Preview</span>
              </button>
            )}
          </div>
        </div>

        {/* Right Quick Actions Card */}
        <div className="xl:col-span-4 rounded-2xl bg-white border border-sky-200 shadow-sm overflow-hidden flex flex-col">
          <div className="bg-gradient-to-r from-[#1d4ed8] to-[#0284c7] text-white px-4 py-2.5 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-300" />
            <h2 className="text-sm font-display font-black">Quick Actions</h2>
          </div>
          <div className="p-3 space-y-2 flex-1 flex flex-col justify-center">
            <button
              type="button"
              onClick={() => onOpenSidebarSection('worksheets')}
              className="w-full p-2.5 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 flex items-center gap-3 text-left cursor-pointer"
            >
              <FileText className="w-4 h-4 text-blue-600 shrink-0" />
              <span className="text-xs font-black text-slate-900">Create Worksheet</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenSidebarSection('question-papers')}
              className="w-full p-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 flex items-center gap-3 text-left cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-600 shrink-0" />
              <span className="text-xs font-black text-slate-900">Prepare Test / Exam Paper</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenSidebarSection('quiz-creator')}
              className="w-full p-2.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 flex items-center gap-3 text-left cursor-pointer"
            >
              <Trophy className="w-4 h-4 text-amber-600 shrink-0" />
              <span className="text-xs font-black text-slate-900">Create Quiz / Open TET Hub</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenSidebarSection('lesson-planner')}
              className="w-full p-2.5 rounded-xl bg-violet-50 hover:bg-violet-100 border border-violet-200 flex items-center gap-3 text-left cursor-pointer"
            >
              <CalendarDays className="w-4 h-4 text-violet-600 shrink-0" />
              <span className="text-xs font-black text-slate-900">Open Lesson Planner</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenSidebarSection('daily-activity-zone')}
              className="w-full p-2.5 rounded-xl bg-orange-50 hover:bg-orange-100 border border-orange-200 flex items-center gap-3 text-left cursor-pointer"
            >
              <Zap className="w-4 h-4 text-orange-600 shrink-0" />
              <span className="text-xs font-black text-slate-900">Open Daily Activity Zone</span>
            </button>
            {onOpenMembership && (
              <button
                type="button"
                onClick={onOpenMembership}
                className="w-full p-2.5 rounded-xl bg-amber-100/80 hover:bg-amber-200 border border-amber-300 flex items-center gap-3 text-left cursor-pointer"
              >
                <Crown className="w-4 h-4 text-amber-700 shrink-0" />
                <span className="text-xs font-black text-amber-950">View All Subscription Plans</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* PROMINENT BULK STUDENT REGISTRATION CARD */}
      <button
        type="button"
        data-testid="teacher-bulk-registration-card"
        onClick={() => onOpenSidebarSection('bulk-registration')}
        className="w-full rounded-2xl bg-gradient-to-r from-emerald-50 via-white to-sky-50 border border-emerald-300 hover:border-emerald-500 p-4 sm:p-5 text-left shadow-xs hover:shadow-md transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3"
      >
        <div className="flex items-start gap-3.5 min-w-0">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-700 text-white flex items-center justify-center shadow-sm shrink-0">
            <FileSpreadsheet className="w-6 h-6" />
          </div>
          <div className="space-y-1 min-w-0">
            <div className="text-sm sm:text-base font-display font-black text-[#0b2358]">
              BULK STUDENT REGISTRATION
            </div>
            <p className="text-xs text-slate-700 leading-relaxed">
              Register multiple students together using one Excel file and manage their subscriptions through one combined payment.
            </p>
          </div>
        </div>
        <span className="px-4 min-h-[44px] rounded-xl bg-[#0b2358] text-white text-xs font-black inline-flex items-center justify-center gap-1.5 shrink-0 self-start sm:self-center">
          <span>Open Bulk Registration</span>
          <ArrowRight className="w-4 h-4" />
        </span>
      </button>

      {/* BOTTOM ROW: Teacher Quick-Access Grid + Class Overview Card */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        <div className="xl:col-span-9 space-y-4">
          <div className="bg-white rounded-2xl border border-sky-200 px-3.5 py-2.5 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span className="text-xs font-display font-black text-[#0b2358]">
              Teacher Dashboard Sections ({filteredTeacherGrid.length})
            </span>
            <div className="relative w-full sm:w-72">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={teacherCardQuery}
                onChange={(e) => setTeacherCardQuery(e.target.value)}
                placeholder="Search teacher tools, papers, daily activity..."
                className="w-full pl-8 pr-7 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-800 focus:outline-none focus:border-blue-500"
              />
              {teacherCardQuery && (
                <button
                  type="button"
                  onClick={() => setTeacherCardQuery('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {filteredTeacherGrid.map((item) => {
              const Icon = item.icon;
              const customArtId = (item as { customArtworkId?: string }).customArtworkId;
              return (
                <button
                  key={item.id}
                  type="button"
                  data-testid={`teacher-card-${item.id}`}
                  onClick={item.onClick}
                  className={`group rounded-2xl border p-4 text-left shadow-xs hover:shadow-md transition-all cursor-pointer flex flex-col justify-between gap-2.5 bg-white hover:-translate-y-0.5 ${item.tone.split(' ').slice(2).join(' ')}`}
                >
                  {customArtId ? (
                    <DashboardCardIcon id={customArtId} title={item.title} size="sm" />
                  ) : (
                    <div
                      className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${item.tone.split(' ').slice(0, 2).join(' ')} text-white flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                  )}
                  <div>
                    <div className="text-sm font-display font-black text-slate-900 leading-snug">
                      {item.title}
                    </div>
                    <div className="text-[11px] font-semibold text-slate-600 mt-0.5">
                      {item.desc}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <button
              type="button"
              onClick={() => onOpenSidebarSection('homework')}
              className="p-4 rounded-2xl bg-white border border-sky-200 hover:border-blue-400 text-left flex items-center gap-3 shadow-2xs cursor-pointer"
            >
              <CheckSquare className="w-5 h-5 text-emerald-600 shrink-0" />
              <div>
                <div className="text-sm font-black text-slate-900">Homework Dispatch &amp; Grading</div>
                <div className="text-[11px] text-slate-500">
                  {classMetrics.pendingGrading} pending review
                </div>
              </div>
            </button>
            <button
              type="button"
              onClick={() => onOpenSidebarSection('student-reports')}
              className="p-4 rounded-2xl bg-white border border-sky-200 hover:border-blue-400 text-left flex items-center gap-3 shadow-2xs cursor-pointer"
            >
              <BarChart3 className="w-5 h-5 text-blue-600 shrink-0" />
              <div>
                <div className="text-sm font-black text-slate-900">Student Reports &amp; PTM PDF</div>
                <div className="text-[11px] text-slate-500">Class analytics &amp; printables</div>
              </div>
            </button>
            <button
              type="button"
              onClick={() => onOpenSidebarSection('professional-studio')}
              className="p-4 rounded-2xl bg-white border border-sky-200 hover:border-blue-400 text-left flex items-center gap-3 shadow-2xs cursor-pointer"
            >
              <Briefcase className="w-5 h-5 text-purple-600 shrink-0" />
              <div>
                <div className="text-sm font-black text-slate-900">Professional Studio</div>
                <div className="text-[11px] text-slate-500">19 PDF/Image/QR utilities</div>
              </div>
            </button>
          </div>
        </div>

        {/* Right Rail: Real Class Overview & Digital Classroom Launch */}
        <div className="xl:col-span-3 space-y-4">
          <div className="rounded-2xl bg-white border border-sky-200 shadow-sm overflow-hidden">
            <div className="bg-gradient-to-r from-[#0b2358] to-[#1d4ed8] text-white px-4 py-2.5 flex items-center gap-2">
              <Users className="w-4 h-4 text-amber-300" />
              <h2 className="text-sm font-display font-black">Class Overview</h2>
            </div>
            <div className="p-4 space-y-3">
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200">
                  <div className="text-lg font-display font-black text-amber-900 tabular-nums">
                    {classMetrics.totalStudents}
                  </div>
                  <div className="text-[10px] font-bold text-slate-600">Students</div>
                </div>
                <div className="p-2.5 rounded-xl bg-sky-50 border border-sky-200">
                  <div className="text-lg font-display font-black text-sky-900 tabular-nums">
                    {classMetrics.totalWorksheets}
                  </div>
                  <div className="text-[10px] font-bold text-slate-600">Worksheets</div>
                </div>
                <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200">
                  <div className="text-lg font-display font-black text-emerald-900 tabular-nums">
                    {classMetrics.avgXp}
                  </div>
                  <div className="text-[10px] font-bold text-slate-600">Avg XP</div>
                </div>
              </div>
              <div className="text-[11px] text-slate-600 flex items-center gap-1.5 font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>
                  {notifications.filter((n) => !n.read).length} unread alerts • Live roster sync
                </span>
              </div>
              <button
                type="button"
                onClick={() => onOpenSidebarSection('my-classes')}
                className="w-full py-2 rounded-xl bg-[#0b2358] hover:bg-[#1d4ed8] text-white text-xs font-black cursor-pointer"
              >
                Manage Class Roster
              </button>
            </div>
          </div>

          <div className="rounded-2xl bg-white border border-sky-200 p-4 shadow-sm space-y-2.5">
            <div className="flex items-center gap-2 text-sm font-display font-black text-[#0b2358]">
              <MonitorPlay className="w-4 h-4 text-[#1d4ed8]" />
              <span>Smartboard Classroom</span>
            </div>
            <p className="text-xs text-slate-600">
              Launch the 10-step Teacher Smartboard view with teaching cues &amp; 25M exam blueprints.
            </p>
            <button
              type="button"
              onClick={() => onOpenSidebarSection('teaching-resources')}
              className="w-full py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Award className="w-3.5 h-3.5" />
              <span>Open Digital Classroom</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
