import React, { useState, Suspense } from 'react';
import {
  ArrowLeft,
  Award,
  BookOpen,
  Bot,
  Briefcase,
  Calculator,
  CalendarDays,
  FileSpreadsheet,
  FileText,
  GraduationCap,
  Library,
  MonitorPlay,
  PenTool,
  Sparkles,
  Trophy,
  Wrench,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { ClassLevel, EducationBoard, SubjectName } from '../../types';
import type { InstructionMedium } from '../../types/lessonPlanner';
import { lazyWithRetry } from '../../utils/lazyWithRetry';
import { SectionLoadingFallback } from '../SectionLoadingFallback';
import { EmbeddedDigitalClassroomStage } from './EmbeddedDigitalClassroomStage';

const StudyMaterialsView = lazyWithRetry(() =>
  import('../StudyMaterialsView').then((m) => ({ default: m.StudyMaterialsView }))
);
const SubjectQuizView = lazyWithRetry(() =>
  import('../SubjectQuizView').then((m) => ({ default: m.SubjectQuizView }))
);
const TetCtetView = lazyWithRetry(() =>
  import('../TetCtetView').then((m) => ({ default: m.TetCtetView }))
);
const AIToolsHubView = lazyWithRetry(() =>
  import('../aiTools/AIToolsHubView').then((m) => ({ default: m.AIToolsHubView }))
);
const SnapSolveView = lazyWithRetry(() =>
  import('../snapsolve/SnapSolveView').then((m) => ({ default: m.SnapSolveView }))
);
const DocumentPrintSuiteView = lazyWithRetry(() =>
  import('../productivity/DocumentPrintSuiteView').then((m) => ({ default: m.DocumentPrintSuiteView }))
);
const PrintableLearningCentreView = lazyWithRetry(() =>
  import('../PrintableLearningCentreView').then((m) => ({ default: m.PrintableLearningCentreView }))
);
const CertificatesView = lazyWithRetry(() =>
  import('../CertificatesView').then((m) => ({ default: m.CertificatesView }))
);
const GrammarCentreView = lazyWithRetry(() =>
  import('../GrammarCentreView').then((m) => ({ default: m.GrammarCentreView }))
);
const EssayWritingCentreView = lazyWithRetry(() =>
  import('../EssayWritingCentreView').then((m) => ({ default: m.EssayWritingCentreView }))
);
const MathFormulaLibraryView = lazyWithRetry(() =>
  import('../MathFormulaLibraryView').then((m) => ({ default: m.MathFormulaLibraryView }))
);
const AdditionalCurriculumView = lazyWithRetry(() =>
  import('../AdditionalCurriculumView').then((m) => ({ default: m.AdditionalCurriculumView }))
);
const TrilingualDictionaryView = lazyWithRetry(() =>
  import('../dictionary/TrilingualDictionaryView').then((m) => ({
    default: m.TrilingualDictionaryView,
  }))
);
const ThoughtOfTheDayView = lazyWithRetry(() =>
  import('../thoughts/ThoughtOfTheDayView').then((m) => ({ default: m.ThoughtOfTheDayView }))
);
const DailyActivityZoneTeacherView = lazyWithRetry(() =>
  import('../dailyActivity/DailyActivityZoneTeacherView').then((m) => ({
    default: m.DailyActivityZoneTeacherView,
  }))
);
const CoreSkillLabView = lazyWithRetry(() =>
  import('../skillPrograms/CoreSkillLabView').then((m) => ({ default: m.CoreSkillLabView }))
);
const TeacherDashboard = lazyWithRetry(() =>
  import('../TeacherDashboard').then((m) => ({ default: m.TeacherDashboard }))
);

const TeacherHubHeader: React.FC<{
  title: string;
  subtitle: string;
  onBackDashboard: () => void;
}> = ({ title, subtitle, onBackDashboard }) => (
  <div className="rounded-2xl bg-white border border-sky-200 px-4 py-3 shadow-2xs flex flex-wrap items-center justify-between gap-3">
    <div className="flex items-center gap-3">
      <button
        type="button"
        onClick={onBackDashboard}
        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0b2358] hover:bg-[#1d4ed8] text-white text-xs font-black cursor-pointer transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back to Teacher Dashboard</span>
      </button>
      <div>
        <h1 className="text-sm sm:text-base font-display font-black text-[#0b2358]">{title}</h1>
        <p className="text-[11px] font-semibold text-slate-500">{subtitle}</p>
      </div>
    </div>
  </div>
);

interface TeacherWorkspaceCommonProps {
  board: EducationBoard;
  classLevel: ClassLevel;
  medium: InstructionMedium;
  onBackDashboard: () => void;
  onNavigateTab: (tab: string, subject?: SubjectName) => void;
  onGlobalSearchJump: (target: any) => void;
  onOpenAdditionalCurriculum: (ctx?: any) => void;
  onOpenMembership: (targetClass?: ClassLevel, targetBoard?: EducationBoard, planSku?: any) => void;
  onOpenAuth: () => void;
}

/* -------------------------------------------------------------------------- */
/* 1. TEACHER TOOLS (130 TOOLS + DAILY ACTIVITY + SKILL LABS)                 */
/* -------------------------------------------------------------------------- */
export const TeacherTeachingToolsWorkspace: React.FC<TeacherWorkspaceCommonProps> = ({
  board,
  classLevel,
  medium,
  onBackDashboard,
  onNavigateTab,
  onGlobalSearchJump,
  onOpenAdditionalCurriculum,
  onOpenMembership,
  onOpenAuth,
}) => {
  const { currentStudent, currentUser } = useApp();
  const [subTab, setSubTab] = useState<'tools-130' | 'daily-zone' | 'skill-labs'>('tools-130');

  return (
    <div className="space-y-4" data-testid="teacher-teaching-tools-hub">
      <TeacherHubHeader
        title="Teaching Tools Suite (130 Educator Utilities)"
        subtitle="Classroom pedagogy tools, Daily Teacher Challenge Zone & Abacus/Vedic/Phonics Labs"
        onBackDashboard={onBackDashboard}
      />

      <div className="rounded-2xl bg-white border border-sky-200 p-2.5 flex flex-wrap gap-1.5 shadow-2xs">
        {[
          { id: 'tools-130' as const, label: '130 Teacher Tools', icon: Wrench },
          { id: 'daily-zone' as const, label: 'Daily Activity Studio', icon: CalendarDays },
          { id: 'skill-labs' as const, label: 'Abacus / Vedic / Phonics Lab', icon: Sparkles },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-black inline-flex items-center gap-1.5 cursor-pointer ${
                subTab === t.id
                  ? 'bg-[#1d4ed8] text-white shadow-xs'
                  : 'bg-slate-50 hover:bg-sky-50 text-slate-700 border border-slate-200'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      <Suspense fallback={<SectionLoadingFallback label="Loading Teaching Tools..." />}>
        {subTab === 'tools-130' && (
          <TeacherDashboard
            controlledTab="tools"
            hideBackToOverviewBar
            onNavigateTab={onNavigateTab}
            onGlobalSearchJump={onGlobalSearchJump}
            onOpenAdditionalCurriculum={onOpenAdditionalCurriculum}
          />
        )}
        {subTab === 'daily-zone' && (
          <DailyActivityZoneTeacherView
            teacherId={currentStudent?.id || currentUser?.uid || 'guest_teacher'}
            teacherName={currentStudent?.name || currentUser?.displayName || 'Teacher'}
            initialBoard={board}
            initialClass={classLevel}
            initialMedium={medium}
            onBack={onBackDashboard}
          />
        )}
        {subTab === 'skill-labs' && (
          <CoreSkillLabView
            initialProgram="vedic-maths"
            userId={currentStudent?.id || currentUser?.uid}
            student={currentStudent}
            onOpenMembership={() => onOpenMembership(classLevel, board)}
            onOpenAuth={onOpenAuth}
            onBackHome={onBackDashboard}
          />
        )}
      </Suspense>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 2. QUESTION PAPERS HUB                                                     */
/* -------------------------------------------------------------------------- */
export const TeacherQuestionPapersHub: React.FC<TeacherWorkspaceCommonProps> = ({
  board,
  classLevel,
  medium,
  onBackDashboard,
  onNavigateTab,
  onOpenAdditionalCurriculum,
  onOpenMembership,
  onOpenAuth,
}) => {
  const { currentStudent, currentUser } = useApp();
  const [subTab, setSubTab] = useState<'ai-paper-maker' | 'model-papers' | 'snapsolve'>('ai-paper-maker');

  return (
    <div className="space-y-4" data-testid="teacher-question-papers-hub">
      <TeacherHubHeader
        title="Question Paper Maker & Model Exam Papers"
        subtitle="Generate Board-Pattern Question Papers (25M/40M/80M) or browse Model & PYQ Papers"
        onBackDashboard={onBackDashboard}
      />

      <div className="rounded-2xl bg-white border border-sky-200 p-2.5 flex flex-wrap gap-1.5 shadow-2xs">
        {[
          { id: 'ai-paper-maker' as const, label: 'Question Paper Generator', icon: FileSpreadsheet },
          { id: 'model-papers' as const, label: 'Board Model & PYQ Papers', icon: BookOpen },
          { id: 'snapsolve' as const, label: 'SnapSolve Question Helper', icon: Sparkles },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-black inline-flex items-center gap-1.5 cursor-pointer ${
                subTab === t.id
                  ? 'bg-[#1d4ed8] text-white shadow-xs'
                  : 'bg-slate-50 hover:bg-sky-50 text-slate-700 border border-slate-200'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      <Suspense fallback={<SectionLoadingFallback label="Loading Question Paper Studio..." />}>
        {subTab === 'ai-paper-maker' && (
          <AIToolsHubView
            portalMode="teacher"
            initialStudioTab="core_10"
            initialCoreTool="question_paper_generator"
            initialTeacherToolId="t_question_paper"
            studentContext={{
              board,
              classLevel,
              medium,
              name: currentStudent?.name || currentUser?.displayName || undefined,
            }}
            onOpenDocumentStudio={() => onNavigateTab('document-studio')}
            onOpenSnapSolve={() => setSubTab('snapsolve')}
            onBackHome={onBackDashboard}
          />
        )}
        {subTab === 'model-papers' && (
          <StudyMaterialsView
            initialBoard={board}
            initialClass={classLevel}
            initialSectionTab="model_papers"
            initialPortalView="teacher"
            onBackToDashboard={onBackDashboard}
            onNavigateTab={onNavigateTab}
            onOpenMembership={(plan, tc, tb) => onOpenMembership(tc || classLevel, tb || board)}
            onOpenAdditionalCurriculum={onOpenAdditionalCurriculum}
          />
        )}
        {subTab === 'snapsolve' && (
          <SnapSolveView
            portalRole="teacher"
            userId={currentStudent?.id || currentUser?.uid}
            userName={currentStudent?.name || currentUser?.displayName || undefined}
            isAuthenticated={Boolean(currentUser?.uid)}
            defaultLanguage={medium}
            onRequireAuth={onOpenAuth}
            onBack={onBackDashboard}
          />
        )}
      </Suspense>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 3. QUIZ CREATOR & TET / CTET HUB                                           */
/* -------------------------------------------------------------------------- */
export const TeacherQuizAndTetHub: React.FC<TeacherWorkspaceCommonProps> = ({
  board,
  classLevel,
  medium,
  onBackDashboard,
  onNavigateTab,
  onOpenAdditionalCurriculum,
  onOpenMembership,
  onOpenAuth,
}) => {
  const { currentStudent, currentUser } = useApp();
  const [subTab, setSubTab] = useState<'quiz-creator' | 'subject-quizzes' | 'tet-ctet'>('quiz-creator');

  return (
    <div className="space-y-4" data-testid="teacher-quiz-tet-hub">
      <TeacherHubHeader
        title="Quiz Creator & MAHA TET / CTET Hub"
        subtitle="Create chapter quizzes, preview student assessments & practice 200 MAHA TET / CTET mock tests"
        onBackDashboard={onBackDashboard}
      />

      <div className="rounded-2xl bg-white border border-sky-200 p-2.5 flex flex-wrap gap-1.5 shadow-2xs">
        {[
          { id: 'quiz-creator' as const, label: 'AI Quiz Generator', icon: Sparkles },
          { id: 'subject-quizzes' as const, label: 'Class Subject Quizzes', icon: Trophy },
          { id: 'tet-ctet' as const, label: 'MAHA TET & CTET (200 Mocks)', icon: GraduationCap },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-black inline-flex items-center gap-1.5 cursor-pointer ${
                subTab === t.id
                  ? 'bg-[#1d4ed8] text-white shadow-xs'
                  : 'bg-slate-50 hover:bg-sky-50 text-slate-700 border border-slate-200'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      <Suspense fallback={<SectionLoadingFallback label="Loading Quiz & TET Hub..." />}>
        {subTab === 'quiz-creator' && (
          <AIToolsHubView
            portalMode="teacher"
            initialStudioTab="core_10"
            initialCoreTool="quiz_generator"
            studentContext={{
              board,
              classLevel,
              medium,
              name: currentStudent?.name || currentUser?.displayName || undefined,
            }}
            onOpenDocumentStudio={() => onNavigateTab('document-studio')}
            onOpenSnapSolve={() => onNavigateTab('snapsolve')}
            onBackHome={onBackDashboard}
          />
        )}
        {subTab === 'subject-quizzes' && (
          <SubjectQuizView
            initialBoard={board}
            initialClass={classLevel}
            onOpenMembership={(plan, tc, tb) => onOpenMembership(tc || classLevel, tb || board)}
            onOpenAdditionalCurriculum={onOpenAdditionalCurriculum}
            onNavigateTab={onNavigateTab}
            onNavigateStudyMaterial={() => onNavigateTab('study-materials')}
          />
        )}
        {subTab === 'tet-ctet' && (
          <TetCtetView
            onOpenAuth={onOpenAuth}
            onOpenMembership={(planSku) => onOpenMembership(classLevel, board, planSku || 'TET_1Y')}
          />
        )}
      </Suspense>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 4. TEACHING RESOURCES (DIGITAL CLASSROOM + LIBRARY + GRAMMAR/ESSAYS/ETC.)  */
/* -------------------------------------------------------------------------- */
export const TeacherResourcesHub: React.FC<TeacherWorkspaceCommonProps> = ({
  board,
  classLevel,
  medium,
  onBackDashboard,
  onNavigateTab,
  onOpenAdditionalCurriculum,
  onOpenMembership,
}) => {
  const { currentStudent, currentUser } = useApp();
  const [subTab, setSubTab] = useState<
    'digital-classroom' | 'study-library' | 'grammar' | 'essays' | 'formulas' | 'additional' | 'dictionary' | 'thought'
  >('digital-classroom');

  const tabs = [
    { id: 'digital-classroom' as const, label: 'Smartboard Classroom', icon: MonitorPlay },
    { id: 'study-library' as const, label: 'Full Study Library', icon: Library },
    { id: 'grammar' as const, label: 'Grammar Centre', icon: BookOpen },
    { id: 'essays' as const, label: 'Essay Writing', icon: PenTool },
    { id: 'formulas' as const, label: 'Maths Formulas', icon: Calculator },
    { id: 'additional' as const, label: 'Additional Curriculum', icon: Sparkles },
    { id: 'dictionary' as const, label: 'Trilingual Dictionary', icon: BookOpen },
    { id: 'thought' as const, label: 'Thought of the Day', icon: Award },
  ];

  return (
    <div className="space-y-4" data-testid="teacher-teaching-resources-hub">
      <TeacherHubHeader
        title="Teaching Resources & Smartboard Classroom"
        subtitle="Present 10-step chapters, textbook notes, grammar, essays, formulas & reference libraries"
        onBackDashboard={onBackDashboard}
      />

      <div className="rounded-2xl bg-white border border-sky-200 p-2.5 flex flex-wrap gap-1.5 shadow-2xs">
        {tabs.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`px-3 py-2 rounded-xl text-xs font-black inline-flex items-center gap-1.5 cursor-pointer ${
                subTab === t.id
                  ? 'bg-[#1d4ed8] text-white shadow-xs'
                  : 'bg-slate-50 hover:bg-sky-50 text-slate-700 border border-slate-200'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      <Suspense fallback={<SectionLoadingFallback label="Loading Teaching Resource..." />}>
        {subTab === 'digital-classroom' && (
          <EmbeddedDigitalClassroomStage
            portalRole="teacher"
            board={board}
            classLevel={classLevel}
            medium={medium}
            onBackToDashboard={onBackDashboard}
            onOpenFullSnapSolve={() => onNavigateTab('snapsolve')}
            onNavigateTab={onNavigateTab}
            onViewFullReport={() => onNavigateTab('student-reports')}
          />
        )}
        {subTab === 'study-library' && (
          <StudyMaterialsView
            initialBoard={board}
            initialClass={classLevel}
            initialPortalView="teacher"
            onBackToDashboard={onBackDashboard}
            onNavigateTab={onNavigateTab}
            onOpenMembership={(plan, tc, tb) => onOpenMembership(tc || classLevel, tb || board)}
            onOpenAdditionalCurriculum={onOpenAdditionalCurriculum}
          />
        )}
        {subTab === 'grammar' && (
          <GrammarCentreView
            initialBoard={board}
            initialClass={classLevel}
            initialMedium={medium}
            isTeacherMode
            onBack={onBackDashboard}
          />
        )}
        {subTab === 'essays' && (
          <EssayWritingCentreView
            initialBoard={board}
            initialClass={classLevel}
            initialMedium={medium}
            isTeacherMode
            onBack={onBackDashboard}
          />
        )}
        {subTab === 'formulas' && (
          <MathFormulaLibraryView
            initialBoard={board}
            initialClass={classLevel}
            initialMedium={medium}
            userId={currentStudent?.id || currentUser?.uid}
            isTeacherMode
            onBack={onBackDashboard}
          />
        )}
        {subTab === 'additional' && (
          <AdditionalCurriculumView
            initialBoard={board}
            initialClass={classLevel}
            initialMedium={medium}
            portalMode="teacher"
            userId={currentStudent?.id || 'guest-teacher'}
            userName={currentStudent?.name || 'Teacher'}
            onNavigateTab={onNavigateTab}
            onBack={onBackDashboard}
          />
        )}
        {subTab === 'dictionary' && <TrilingualDictionaryView onBack={onBackDashboard} />}
        {subTab === 'thought' && <ThoughtOfTheDayView onBack={onBackDashboard} />}
      </Suspense>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 5. TEACHER AI TOOLS (40 TOOLS + SNAPSOLVE)                                 */
/* -------------------------------------------------------------------------- */
export const TeacherAIToolsWorkspace: React.FC<TeacherWorkspaceCommonProps> = ({
  board,
  classLevel,
  medium,
  onBackDashboard,
  onNavigateTab,
  onOpenAuth,
}) => {
  const { currentStudent, currentUser } = useApp();
  const [subTab, setSubTab] = useState<'ai-40' | 'snapsolve'>('ai-40');

  return (
    <div className="space-y-4" data-testid="teacher-ai-tools-hub">
      <TeacherHubHeader
        title="Teacher AI Tools (40 Educator AI Assistants)"
        subtitle="Lesson prep, rubrics, differentiated worksheets, PTM summaries & SnapSolve AI"
        onBackDashboard={onBackDashboard}
      />

      <div className="rounded-2xl bg-white border border-sky-200 p-2.5 flex flex-wrap gap-1.5 shadow-2xs">
        <button
          type="button"
          onClick={() => setSubTab('ai-40')}
          className={`px-3.5 py-2 rounded-xl text-xs font-black inline-flex items-center gap-1.5 cursor-pointer ${
            subTab === 'ai-40'
              ? 'bg-[#1d4ed8] text-white'
              : 'bg-slate-50 border border-slate-200 text-slate-700'
          }`}
        >
          <Bot className="w-3.5 h-3.5" />
          <span>40 Teacher AI Tools</span>
        </button>
        <button
          type="button"
          onClick={() => setSubTab('snapsolve')}
          className={`px-3.5 py-2 rounded-xl text-xs font-black inline-flex items-center gap-1.5 cursor-pointer ${
            subTab === 'snapsolve'
              ? 'bg-[#1d4ed8] text-white'
              : 'bg-slate-50 border border-slate-200 text-slate-700'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>SnapSolve AI</span>
        </button>
      </div>

      <Suspense fallback={<SectionLoadingFallback label="Loading Teacher AI Studio..." />}>
        {subTab === 'ai-40' ? (
          <AIToolsHubView
            portalMode="teacher"
            initialStudioTab="teacher_40"
            studentContext={{
              board,
              classLevel,
              medium,
              name: currentStudent?.name || currentUser?.displayName || undefined,
            }}
            onOpenDocumentStudio={() => onNavigateTab('document-studio')}
            onOpenSnapSolve={() => setSubTab('snapsolve')}
            onBackHome={onBackDashboard}
          />
        ) : (
          <SnapSolveView
            portalRole="teacher"
            userId={currentStudent?.id || currentUser?.uid}
            userName={currentStudent?.name || currentUser?.displayName || undefined}
            isAuthenticated={Boolean(currentUser?.uid)}
            defaultLanguage={medium}
            onRequireAuth={onOpenAuth}
            onBack={onBackDashboard}
          />
        )}
      </Suspense>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 6. PROFESSIONAL STUDIO (19 PDF/DOC TOOLS + PRINTABLES + CERTIFICATES)      */
/* -------------------------------------------------------------------------- */
export const TeacherProfessionalStudioHub: React.FC<TeacherWorkspaceCommonProps> = ({
  board,
  classLevel,
  onBackDashboard,
  onNavigateTab,
}) => {
  const { currentStudent, currentUser } = useApp();
  const [subTab, setSubTab] = useState<'doc-suite' | 'printable-centre' | 'certificates'>('doc-suite');

  return (
    <div className="space-y-4" data-testid="teacher-professional-studio-hub">
      <TeacherHubHeader
        title="Teacher Professional Studio"
        subtitle="19 Document/PDF/QR tools, Printable Classroom Charts & Official Certificates"
        onBackDashboard={onBackDashboard}
      />

      <div className="rounded-2xl bg-white border border-sky-200 p-2.5 flex flex-wrap gap-1.5 shadow-2xs">
        {[
          { id: 'doc-suite' as const, label: 'Document, PDF & QR Studio', icon: Briefcase },
          { id: 'printable-centre' as const, label: 'Printable A4 Charts', icon: FileText },
          { id: 'certificates' as const, label: 'Student Certificates', icon: Award },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-black inline-flex items-center gap-1.5 cursor-pointer ${
                subTab === t.id
                  ? 'bg-[#1d4ed8] text-white'
                  : 'bg-slate-50 border border-slate-200 text-slate-700'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      <Suspense fallback={<SectionLoadingFallback label="Loading Professional Studio..." />}>
        {subTab === 'doc-suite' && (
          <DocumentPrintSuiteView
            initialTab="images"
            defaultStudentName={currentStudent?.name || currentUser?.displayName || ''}
            defaultSchoolName={currentStudent?.schoolName || 'MyStudyZone'}
            defaultBoardClass={`${board} · ${classLevel}`}
            onOpenAiStudio={() => onNavigateTab('ai-tools')}
            onBackHome={onBackDashboard}
          />
        )}
        {subTab === 'printable-centre' && (
          <PrintableLearningCentreView
            initialBoard={board}
            initialClass={classLevel}
            onBackHome={onBackDashboard}
          />
        )}
        {subTab === 'certificates' && <CertificatesView />}
      </Suspense>
    </div>
  );
};
