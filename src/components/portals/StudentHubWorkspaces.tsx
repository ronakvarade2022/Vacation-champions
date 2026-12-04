import React, { useMemo, useState, Suspense } from 'react';
import {
  ArrowLeft,
  Award,
  BookOpen,
  Bot,
  Calculator,
  CalendarDays,
  CheckCircle2,
  Crown,
  FileText,
  FlaskConical,
  Gamepad2,
  GraduationCap,
  HelpCircle,
  MonitorPlay,
  PenTool,
  Puzzle,
  Sparkles,
  Star,
  Trophy,
  Zap,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getSubjectsForClass } from '../../data/classCurriculumConfig';
import { getStudyMaterialChaptersIndex } from '../../data/notes/studyMaterialsData';
import { getChapterWorkflowProgressMap } from '../../utils/studyLibraryLocalStore';
import { getBoardShortLabel } from '../../utils/subscriptionAccess';
import type { ClassLevel, EducationBoard, SubjectName } from '../../types';
import type { InstructionMedium } from '../../types/lessonPlanner';
import { lazyWithRetry } from '../../utils/lazyWithRetry';
import { SectionLoadingFallback } from '../SectionLoadingFallback';
import { DashboardCardIcon } from '../DashboardCardArtwork';

const SubjectQuizView = lazyWithRetry(() =>
  import('../SubjectQuizView').then((m) => ({ default: m.SubjectQuizView }))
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
const SubjectImprovementView = lazyWithRetry(() =>
  import('../SubjectImprovementView').then((m) => ({ default: m.SubjectImprovementView }))
);
const EducationalGamesCentreView = lazyWithRetry(() =>
  import('../EducationalGamesCentreView').then((m) => ({ default: m.EducationalGamesCentreView }))
);
const PuzzleChampionsView = lazyWithRetry(() =>
  import('../PuzzleChampionsView').then((m) => ({ default: m.PuzzleChampionsView }))
);
const SudokuView = lazyWithRetry(() =>
  import('../SudokuView').then((m) => ({ default: m.SudokuView }))
);
const ScholarshipChampionsView = lazyWithRetry(() =>
  import('../ScholarshipChampionsView').then((m) => ({ default: m.ScholarshipChampionsView }))
);
const CoreSkillLabView = lazyWithRetry(() =>
  import('../skillPrograms/CoreSkillLabView').then((m) => ({ default: m.CoreSkillLabView }))
);
const AdditionalCurriculumView = lazyWithRetry(() =>
  import('../AdditionalCurriculumView').then((m) => ({ default: m.AdditionalCurriculumView }))
);
const AIToolsHubView = lazyWithRetry(() =>
  import('../aiTools/AIToolsHubView').then((m) => ({ default: m.AIToolsHubView }))
);
const SnapSolveView = lazyWithRetry(() =>
  import('../snapsolve/SnapSolveView').then((m) => ({ default: m.SnapSolveView }))
);
const FutureSkillsView = lazyWithRetry(() =>
  import('../FutureSkillsView').then((m) => ({ default: m.FutureSkillsView }))
);
const DocumentPrintSuiteView = lazyWithRetry(() =>
  import('../productivity/DocumentPrintSuiteView').then((m) => ({ default: m.DocumentPrintSuiteView }))
);
const PrintableLearningCentreView = lazyWithRetry(() =>
  import('../PrintableLearningCentreView').then((m) => ({ default: m.PrintableLearningCentreView }))
);
const DailyActivityZoneStudentView = lazyWithRetry(() =>
  import('../dailyActivity/DailyActivityZoneStudentView').then((m) => ({
    default: m.DailyActivityZoneStudentView,
  }))
);
const TrilingualDictionaryView = lazyWithRetry(() =>
  import('../dictionary/TrilingualDictionaryView').then((m) => ({
    default: m.TrilingualDictionaryView,
  }))
);
const ThoughtOfTheDayView = lazyWithRetry(() =>
  import('../thoughts/ThoughtOfTheDayView').then((m) => ({ default: m.ThoughtOfTheDayView }))
);
const StoryWorldView = lazyWithRetry(() =>
  import('../StoryWorldView').then((m) => ({ default: m.StoryWorldView }))
);
const ShivajiStoriesView = lazyWithRetry(() =>
  import('../ShivajiStoriesView').then((m) => ({ default: m.ShivajiStoriesView }))
);
const CricketChampionsView = lazyWithRetry(() =>
  import('../CricketChampionsView').then((m) => ({ default: m.CricketChampionsView }))
);
const DrawingChampionsView = lazyWithRetry(() =>
  import('../DrawingChampionsView').then((m) => ({ default: m.DrawingChampionsView }))
);
const CertificatesView = lazyWithRetry(() =>
  import('../CertificatesView').then((m) => ({ default: m.CertificatesView }))
);
const ReferralHubView = lazyWithRetry(() =>
  import('../ReferralHubView').then((m) => ({ default: m.ReferralHubView }))
);
const HelpSupportView = lazyWithRetry(() =>
  import('../HelpSupportView').then((m) => ({ default: m.HelpSupportView }))
);
const FaqsView = lazyWithRetry(() =>
  import('../FaqsView').then((m) => ({ default: m.FaqsView }))
);
const AboutUsView = lazyWithRetry(() =>
  import('../AboutUsView').then((m) => ({ default: m.AboutUsView }))
);
const ContactUsView = lazyWithRetry(() =>
  import('../ContactUsView').then((m) => ({ default: m.ContactUsView }))
);
const GrievanceRedressalView = lazyWithRetry(() =>
  import('../GrievanceRedressalView').then((m) => ({ default: m.GrievanceRedressalView }))
);
const TermsAndPrivacyView = lazyWithRetry(() =>
  import('../TermsAndPrivacyView').then((m) => ({ default: m.TermsAndPrivacyView }))
);

interface SharedStudentHubProps {
  board: EducationBoard;
  classLevel: ClassLevel;
  medium: InstructionMedium;
  onBackDashboard: () => void;
  onNavigateTab: (tab: string, subject?: SubjectName) => void;
  onOpenMembership: (targetClass?: ClassLevel, targetBoard?: EducationBoard, planSku?: any) => void;
  onOpenAuth: (tab?: 'login' | 'register') => void;
}

const HubBackBar: React.FC<{
  title: string;
  subtitle: string;
  onBack: () => void;
}> = ({ title, subtitle, onBack }) => (
  <div className="rounded-2xl bg-white border border-sky-200 px-4 py-3 shadow-2xs flex flex-wrap items-center justify-between gap-3">
    <div className="flex items-center gap-3">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0b2358] hover:bg-[#1d4ed8] text-white text-xs font-black cursor-pointer transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back to Dashboard</span>
      </button>
      <div>
        <h1 className="text-sm sm:text-base font-display font-black text-[#0b2358]">{title}</h1>
        <p className="text-[11px] font-semibold text-slate-500">{subtitle}</p>
      </div>
    </div>
  </div>
);

/* -------------------------------------------------------------------------- */
/* 1. MY SUBJECTS DIRECTORY                                                   */
/* -------------------------------------------------------------------------- */
export const StudentSubjectsDirectoryWorkspace: React.FC<{
  board: EducationBoard;
  classLevel: ClassLevel;
  medium: InstructionMedium;
  onOpenDigitalClassroom: (subject: SubjectName, chapterNumber?: number) => void;
  onOpenStudyLibrary: (subject: SubjectName) => void;
  onBackDashboard: () => void;
}> = ({
  board,
  classLevel,
  medium,
  onOpenDigitalClassroom,
  onOpenStudyLibrary,
  onBackDashboard,
}) => {
  const subjects = useMemo(() => getSubjectsForClass(classLevel, board), [classLevel, board]);
  const [selectedSubject, setSelectedSubject] = useState<SubjectName>(subjects[0] || 'English');
  const workflowMap = useMemo(() => getChapterWorkflowProgressMap(), []);

  const chapters = useMemo(
    () => getStudyMaterialChaptersIndex(board, classLevel, selectedSubject, medium),
    [board, classLevel, selectedSubject, medium]
  );

  return (
    <div className="space-y-4" data-testid="student-my-subjects-view">
      <HubBackBar
        title="My Subjects & Chapter Explorer"
        subtitle={`${getBoardShortLabel(board)} • ${classLevel} (${medium} Medium)`}
        onBack={onBackDashboard}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Clean vertical list of existing subjects with educational icons */}
        <div className="lg:col-span-4 rounded-2xl bg-white border border-sky-200 p-4 shadow-xs space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-black uppercase tracking-wider text-slate-600">
              Subjects ({subjects.length})
            </h2>
            <span className="text-[11px] font-bold text-[#1d4ed8]">{classLevel}</span>
          </div>
          <div className="space-y-1.5">
            {subjects.map((subj) => {
              const active = selectedSubject === subj;
              return (
                <button
                  key={subj}
                  type="button"
                  onClick={() => setSelectedSubject(subj)}
                  className={`w-full p-2.5 rounded-xl border text-left flex items-center justify-between gap-2.5 cursor-pointer transition-all ${
                    active
                      ? 'bg-[#eff6ff] border-[#1d4ed8] shadow-2xs ring-1 ring-blue-300'
                      : 'bg-white hover:bg-slate-50 border-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <DashboardCardIcon id={subj.toLowerCase()} title={subj} subject={subj} size="xs" />
                    <span className="text-xs sm:text-sm font-black text-slate-900 truncate">
                      {subj}
                    </span>
                  </div>
                  <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[10px] font-bold text-slate-600 shrink-0">
                    Open
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Chapters inside Selected Subject */}
        <div className="lg:col-span-8 rounded-2xl bg-white border border-sky-200 p-4 sm:p-5 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-[#1d4ed8]">
                {getBoardShortLabel(board)} • {classLevel}
              </span>
              <h2 className="text-lg font-display font-black text-[#0b2358]">
                {selectedSubject} Chapters ({chapters.length})
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onOpenDigitalClassroom(selectedSubject, chapters[0]?.chapterNumber || 1)}
                className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#2563eb] to-[#0284c7] text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                <MonitorPlay className="w-3.5 h-3.5" />
                <span>Launch Digital Classroom</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenStudyLibrary(selectedSubject)}
                className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Full Study Library</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {chapters.map((ch) => {
              const stepKey = `${board}__${classLevel}__${selectedSubject}__${ch.chapterNumber}`;
              const doneSteps = Object.values(workflowMap[stepKey] || {}).filter(Boolean).length;
              return (
                <button
                  key={ch.chapterNumber}
                  type="button"
                  onClick={() => onOpenDigitalClassroom(selectedSubject, ch.chapterNumber)}
                  className="p-3.5 rounded-xl border border-slate-200 hover:border-blue-400 bg-slate-50/70 hover:bg-sky-50 text-left flex items-start justify-between gap-2.5 cursor-pointer transition-all"
                >
                  <div className="min-w-0 space-y-1">
                    <span className="inline-block px-2 py-0.5 rounded-md bg-blue-100 text-blue-900 text-[10px] font-black">
                      Chapter {ch.chapterNumber}
                    </span>
                    <div className="text-xs sm:text-sm font-black text-slate-900 leading-snug">
                      {ch.chapterTitle}
                    </div>
                    <div className="text-[11px] font-semibold text-slate-500">
                      {doneSteps > 0 ? `${doneSteps} steps completed` : '10-Step Classroom Ready'}
                    </div>
                  </div>
                  <MonitorPlay className="w-4 h-4 text-[#1d4ed8] shrink-0 mt-1" />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 2. PRACTICE CENTRE HUB                                                     */
/* -------------------------------------------------------------------------- */
export const StudentPracticeCentreHub: React.FC<
  SharedStudentHubProps & {
    initialModule?: string;
    onOpenStudyLibrary: (board: EducationBoard, cls: ClassLevel, subj: SubjectName, tab: any) => void;
    onOpenAdditionalCurriculum: (ctx?: any) => void;
  }
> = ({
  board,
  classLevel,
  medium,
  onBackDashboard,
  onNavigateTab,
  onOpenMembership,
  onOpenAuth,
  onOpenStudyLibrary,
  onOpenAdditionalCurriculum,
  initialModule = 'quizzes',
}) => {
  const { currentStudent, currentUser } = useApp();
  const [moduleId, setModuleId] = useState<string>(initialModule);

  const tabs = [
    { id: 'quizzes', label: 'Subject Quizzes', icon: Trophy },
    { id: 'grammar', label: 'Grammar Centre', icon: BookOpen },
    { id: 'essays', label: 'Essay & Writing', icon: PenTool },
    { id: 'formulas', label: 'Maths Formulas', icon: Calculator },
    { id: 'improvement', label: 'Skill Improvement', icon: FlaskConical },
    { id: 'games', label: 'Educational Games', icon: Gamepad2 },
    { id: 'puzzles', label: 'Brain Puzzles', icon: Puzzle },
    { id: 'sudoku', label: 'Sudoku', icon: Puzzle },
    { id: 'scholarship', label: 'MSCE Scholarship', icon: GraduationCap },
    { id: 'core-skills', label: 'Abacus / Vedic / Phonics', icon: Sparkles },
    { id: 'additional', label: 'Additional Curriculum', icon: Crown },
  ];

  return (
    <div className="space-y-4" data-testid="student-practice-centre-hub">
      <HubBackBar
        title="Practice Centre"
        subtitle={`${getBoardShortLabel(board)} • ${classLevel} Interactive Practice, Labs & Olympiad Prep`}
        onBack={onBackDashboard}
      />

      <div className="rounded-2xl bg-white border border-sky-200 p-2.5 flex flex-wrap gap-1.5 shadow-2xs">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = moduleId === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setModuleId(t.id)}
              className={`px-3 py-2 rounded-xl text-xs font-black inline-flex items-center gap-1.5 cursor-pointer transition-all ${
                active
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

      <Suspense fallback={<SectionLoadingFallback label="Loading Practice Studio..." />}>
        {moduleId === 'quizzes' && (
          <SubjectQuizView
            initialBoard={board}
            initialClass={classLevel}
            onOpenMembership={(plan, tc, tb) => onOpenMembership(tc || classLevel, tb || board)}
            onOpenAdditionalCurriculum={onOpenAdditionalCurriculum}
            onNavigateTab={onNavigateTab}
            onNavigateStudyMaterial={onOpenStudyLibrary}
          />
        )}
        {moduleId === 'grammar' && (
          <GrammarCentreView
            initialBoard={board}
            initialClass={classLevel}
            initialMedium={medium}
            onBack={onBackDashboard}
          />
        )}
        {moduleId === 'essays' && (
          <EssayWritingCentreView
            initialBoard={board}
            initialClass={classLevel}
            initialMedium={medium}
            onBack={onBackDashboard}
          />
        )}
        {moduleId === 'formulas' && (
          <MathFormulaLibraryView
            initialBoard={board}
            initialClass={classLevel}
            initialMedium={medium}
            userId={currentStudent?.id || currentUser?.uid}
            onBack={onBackDashboard}
          />
        )}
        {moduleId === 'improvement' && (
          <SubjectImprovementView
            initialBoard={board}
            initialClass={classLevel}
            initialMedium={medium}
            onBackHome={onBackDashboard}
          />
        )}
        {moduleId === 'games' && (
          <EducationalGamesCentreView
            initialBoard={board}
            initialClass={classLevel}
            onBackHome={onBackDashboard}
          />
        )}
        {moduleId === 'puzzles' && <PuzzleChampionsView />}
        {moduleId === 'sudoku' && <SudokuView />}
        {moduleId === 'scholarship' && (
          <ScholarshipChampionsView
            onOpenAuth={() => onOpenAuth('login')}
            onOpenMembership={(planSku) => onOpenMembership(classLevel, board, planSku || 'SCHOLARSHIP_COMBO')}
          />
        )}
        {moduleId === 'core-skills' && (
          <CoreSkillLabView
            initialProgram="vedic-maths"
            userId={currentStudent?.id || currentUser?.uid}
            student={currentStudent}
            onOpenMembership={() => onOpenMembership(classLevel, board)}
            onOpenAuth={() => onOpenAuth('login')}
            onBackHome={onBackDashboard}
          />
        )}
        {moduleId === 'additional' && (
          <AdditionalCurriculumView
            initialBoard={board}
            initialClass={classLevel}
            initialMedium={medium}
            portalMode="student"
            userId={currentStudent?.id || 'guest-student'}
            userName={currentStudent?.name || 'Student'}
            onNavigateTab={onNavigateTab}
            onBack={onBackDashboard}
          />
        )}
      </Suspense>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 3. AI LEARNING ZONE HUB                                                    */
/* -------------------------------------------------------------------------- */
export const StudentAILearningZoneHub: React.FC<
  SharedStudentHubProps & { initialModule?: string }
> = ({
  board,
  classLevel,
  medium,
  onBackDashboard,
  onOpenMembership,
  onOpenAuth,
  initialModule = 'ai-tools',
}) => {
  const { currentStudent, currentUser } = useApp();
  const [moduleId, setModuleId] = useState<string>(initialModule);

  const tabs = [
    { id: 'ai-tools', label: '30 Student AI Tools', icon: Bot },
    { id: 'snapsolve', label: 'SnapSolve AI', icon: Sparkles },
    { id: 'future-skills', label: 'AI Academy & Future Skills', icon: GraduationCap },
    { id: 'document-studio', label: 'PDF & Document Studio', icon: FileText },
    { id: 'printable-centre', label: 'Printable A4 Charts', icon: FileText },
  ];

  return (
    <div className="space-y-4" data-testid="student-ai-learning-hub">
      <HubBackBar
        title="AI Learning Zone"
        subtitle="Guided Study Assistants, SnapSolve Doubt Helper & Printable PDF Studio"
        onBack={onBackDashboard}
      />

      <div className="rounded-2xl bg-white border border-sky-200 p-2.5 flex flex-wrap gap-1.5 shadow-2xs">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = moduleId === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setModuleId(t.id)}
              className={`px-3 py-2 rounded-xl text-xs font-black inline-flex items-center gap-1.5 cursor-pointer transition-all ${
                active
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

      <Suspense fallback={<SectionLoadingFallback label="Loading AI Learning Tool..." />}>
        {moduleId === 'ai-tools' && (
          <AIToolsHubView
            portalMode="student"
            studentContext={{
              board,
              classLevel,
              medium,
              name: currentStudent?.name || currentUser?.displayName || undefined,
            }}
            onOpenDocumentStudio={() => setModuleId('document-studio')}
            onOpenSnapSolve={() => setModuleId('snapsolve')}
            onBackHome={onBackDashboard}
          />
        )}
        {moduleId === 'snapsolve' && (
          <SnapSolveView
            portalRole="student"
            userId={currentStudent?.id || currentUser?.uid}
            userName={currentStudent?.name || currentUser?.displayName || undefined}
            isAuthenticated={Boolean(currentUser?.uid)}
            defaultLanguage={medium}
            onRequireAuth={() => onOpenAuth('login')}
            onBack={onBackDashboard}
          />
        )}
        {moduleId === 'future-skills' && (
          <FutureSkillsView
            onOpenAuth={() => onOpenAuth('login')}
            onOpenMembership={() => onOpenMembership(classLevel, board)}
          />
        )}
        {moduleId === 'document-studio' && (
          <DocumentPrintSuiteView
            initialTab="images"
            defaultStudentName={currentStudent?.name || currentUser?.displayName || ''}
            defaultSchoolName={currentStudent?.schoolName || 'MyStudyZone'}
            defaultBoardClass={`${board} · ${classLevel}`}
            onOpenAiStudio={() => setModuleId('ai-tools')}
            onBackHome={onBackDashboard}
          />
        )}
        {moduleId === 'printable-centre' && (
          <PrintableLearningCentreView
            initialBoard={board}
            initialClass={classLevel}
            onBackHome={onBackDashboard}
          />
        )}
      </Suspense>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 4. DAILY LEARNING HUB                                                      */
/* -------------------------------------------------------------------------- */
export const StudentDailyLearningHub: React.FC<
  SharedStudentHubProps & { initialModule?: string }
> = ({
  board,
  classLevel,
  medium,
  onBackDashboard,
  onOpenMembership,
  onOpenAuth,
  initialModule = 'daily-activity',
}) => {
  const { currentStudent, currentUser, recordDailyActivityCompletion } = useApp();
  const [moduleId, setModuleId] = useState<string>(initialModule);

  const tabs = [
    { id: 'daily-activity', label: 'Daily Challenge & Activity', icon: CalendarDays },
    { id: 'dictionary', label: 'Trilingual Dictionary', icon: BookOpen },
    { id: 'thought', label: 'Thought of the Day (1,085+)', icon: Star },
    { id: 'stories', label: 'Story World (45+)', icon: Sparkles },
    { id: 'shivaji', label: 'Shivaji Maharaj (50)', icon: Award },
    { id: 'drawing', label: 'Drawing Studio', icon: PenTool },
    { id: 'cricket', label: 'GK & Cricket Quiz', icon: Trophy },
  ];

  return (
    <div className="space-y-4" data-testid="student-daily-learning-hub">
      <HubBackBar
        title="Daily Learning & Enrichment Zone"
        subtitle="Daily Streak Challenges, Trilingual Dictionary, Moral Stories & Creative Corner"
        onBack={onBackDashboard}
      />

      <div className="rounded-2xl bg-white border border-sky-200 p-2.5 flex flex-wrap gap-1.5 shadow-2xs">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = moduleId === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setModuleId(t.id)}
              className={`px-3 py-2 rounded-xl text-xs font-black inline-flex items-center gap-1.5 cursor-pointer transition-all ${
                active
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

      <Suspense fallback={<SectionLoadingFallback label="Loading Daily Learning Studio..." />}>
        {moduleId === 'daily-activity' && (
          <DailyActivityZoneStudentView
            studentId={currentStudent?.id || currentUser?.uid || 'guest_student'}
            studentName={currentStudent?.name || currentUser?.displayName || 'Student'}
            board={board}
            classLevel={classLevel}
            medium={medium}
            streakDays={currentStudent?.streakDays || 0}
            totalPoints={currentStudent?.points || 0}
            onAwardCompletion={recordDailyActivityCompletion}
            onBack={onBackDashboard}
          />
        )}
        {moduleId === 'dictionary' && <TrilingualDictionaryView onBack={onBackDashboard} />}
        {moduleId === 'thought' && <ThoughtOfTheDayView onBack={onBackDashboard} />}
        {moduleId === 'stories' && (
          <StoryWorldView
            onOpenAuth={() => onOpenAuth('login')}
            onOpenMembership={() => onOpenMembership(classLevel, board)}
          />
        )}
        {moduleId === 'shivaji' && (
          <ShivajiStoriesView
            onOpenAuth={() => onOpenAuth('login')}
            onOpenMembership={() => onOpenMembership(classLevel, board)}
          />
        )}
        {moduleId === 'drawing' && (
          <DrawingChampionsView onOpenAuth={() => onOpenAuth('login')} />
        )}
        {moduleId === 'cricket' && (
          <CricketChampionsView
            onOpenAuth={() => onOpenAuth('login')}
            onOpenMembership={() => onOpenMembership(classLevel, board)}
          />
        )}
      </Suspense>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 5. REWARDS, CERTIFICATES & REFERRAL HUB                                    */
/* -------------------------------------------------------------------------- */
export const StudentRewardsWorkspace: React.FC<{
  onBackDashboard: () => void;
  onOpenMembership: () => void;
  onOpenAuth: (tab?: 'login' | 'register') => void;
}> = ({ onBackDashboard, onOpenMembership, onOpenAuth }) => {
  const { currentStudent } = useApp();
  const [subTab, setSubTab] = useState<'certificates' | 'referrals'>('certificates');

  const xp = currentStudent?.points || 0;
  const streak = currentStudent?.streakDays || 0;
  const badges = currentStudent?.badges || [];

  return (
    <div className="space-y-4" data-testid="student-rewards-workspace">
      <HubBackBar
        title="Rewards, Certificates & Referrals"
        subtitle="Track XP points, earned badges, official certificates & cashback referrals"
        onBack={onBackDashboard}
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="rounded-2xl bg-white border border-amber-200 p-4 shadow-2xs flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
            <Star className="w-5 h-5 fill-amber-400" />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase text-slate-500">Total Points</div>
            <div className="text-xl font-display font-black text-slate-900">{xp} XP</div>
          </div>
        </div>
        <div className="rounded-2xl bg-white border border-emerald-200 p-4 shadow-2xs flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
            <Zap className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase text-slate-500">Learning Streak</div>
            <div className="text-xl font-display font-black text-emerald-800">{streak} Days</div>
          </div>
        </div>
        <div className="rounded-2xl bg-white border border-blue-200 p-4 shadow-2xs flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase text-slate-500">Unlocked Badges</div>
            <div className="text-xl font-display font-black text-blue-900">{badges.length}</div>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setSubTab('certificates')}
          className={`px-4 py-2 rounded-xl text-xs font-black cursor-pointer ${
            subTab === 'certificates'
              ? 'bg-[#1d4ed8] text-white'
              : 'bg-white border border-slate-200 text-slate-700'
          }`}
        >
          Official Certificates &amp; Leaderboard
        </button>
        <button
          type="button"
          onClick={() => setSubTab('referrals')}
          className={`px-4 py-2 rounded-xl text-xs font-black cursor-pointer ${
            subTab === 'referrals'
              ? 'bg-[#1d4ed8] text-white'
              : 'bg-white border border-slate-200 text-slate-700'
          }`}
        >
          Refer &amp; Earn Rewards
        </button>
      </div>

      <Suspense fallback={<SectionLoadingFallback label="Loading Rewards..." />}>
        {subTab === 'certificates' ? (
          <CertificatesView />
        ) : (
          <ReferralHubView
            currentUserId={currentStudent?.id || ''}
            userName={currentStudent?.name || ''}
            userEmail={currentStudent?.email || ''}
            userMobile={currentStudent?.mobile || ''}
            initialRole="student"
            isAuthenticated={Boolean(currentStudent)}
            onRequestAuth={(tab) => onOpenAuth(tab === 'register' ? 'register' : 'login')}
            onNavigateUpgrade={onOpenMembership}
          />
        )}
      </Suspense>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 6. SHARED HELP & SUPPORT IN-PORTAL WORKSPACE                               */
/* -------------------------------------------------------------------------- */
export const PortalHelpSupportWorkspace: React.FC<{
  onBackDashboard: () => void;
  onNavigateTab: (t: string) => void;
  onOpenMembership: () => void;
}> = ({ onBackDashboard, onNavigateTab, onOpenMembership }) => {
  const [subPage, setSubPage] = useState<'help' | 'faqs' | 'about' | 'contact' | 'grievance' | 'terms'>('help');

  return (
    <div className="space-y-4" data-testid="portal-help-support-workspace">
      <HubBackBar
        title="Help, FAQs & Support Desk"
        subtitle="Guides, account assistance, policies & contact information"
        onBack={onBackDashboard}
      />

      <div className="rounded-2xl bg-white border border-sky-200 p-2.5 flex flex-wrap gap-1.5 shadow-2xs">
        {[
          { id: 'help' as const, label: 'Help Center', icon: HelpCircle },
          { id: 'faqs' as const, label: 'FAQs', icon: BookOpen },
          { id: 'contact' as const, label: 'Contact Us', icon: Sparkles },
          { id: 'about' as const, label: 'About Us', icon: GraduationCap },
          { id: 'grievance' as const, label: 'Grievance Desk', icon: Award },
          { id: 'terms' as const, label: 'Terms & Privacy', icon: FileText },
        ].map((item) => {
          const Icon = item.icon;
          const active = subPage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSubPage(item.id)}
              className={`px-3 py-2 rounded-xl text-xs font-black inline-flex items-center gap-1.5 cursor-pointer ${
                active
                  ? 'bg-[#1d4ed8] text-white'
                  : 'bg-slate-50 hover:bg-sky-50 text-slate-700 border border-slate-200'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      <Suspense fallback={<SectionLoadingFallback label="Loading Support Center..." />}>
        {subPage === 'help' && (
          <HelpSupportView onNavigateTab={onNavigateTab} onOpenMembership={onOpenMembership} />
        )}
        {subPage === 'faqs' && (
          <FaqsView onNavigateTab={onNavigateTab} onOpenMembership={onOpenMembership} />
        )}
        {subPage === 'contact' && <ContactUsView onNavigateTab={onNavigateTab} />}
        {subPage === 'about' && (
          <AboutUsView onNavigateTab={onNavigateTab} onOpenMembership={onOpenMembership} />
        )}
        {subPage === 'grievance' && <GrievanceRedressalView onNavigateTab={onNavigateTab} />}
        {subPage === 'terms' && (
          <TermsAndPrivacyView initialTab="terms" onNavigateTab={onNavigateTab} />
        )}
      </Suspense>
    </div>
  );
};
