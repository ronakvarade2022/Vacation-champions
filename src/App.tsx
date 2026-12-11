import React, { useState, useEffect, Suspense, Component, type ErrorInfo, type ReactNode } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/Header';
import { PublicLandingHomepage } from './components/PublicLandingHomepage';
import { PWAOfflineIndicator } from './components/PWAInstallButton';
import { WhatsAppChannelButton } from './components/WhatsAppChannelButton';
import { SectionLoadingFallback } from './components/SectionLoadingFallback';
import { EXAM_RETURN_TO_DASHBOARD_EVENT } from './hooks/useExamFullscreen';
import { stopPlatformAudioIfLoaded } from './services/lazyAudioBridge';
import { lazyWithRetry, sanitizeDiagnosticErrorMessage } from './utils/lazyWithRetry';
import {
  useSmartTvNavigation,
  safeScrollToTop,
  safeScrollToElementById,
  safeLocalStorageRemove,
  isSmartTvOrSingleWindowBrowser,
} from './utils/smartTvCompatibility';
import { isAuthorizedAdminEmail } from './utils/adminPasswordAuth';

const HelpSupportAssistant = lazyWithRetry(() =>
  import('./components/HelpSupportAssistant').then((m) => ({
    default: m.HelpSupportAssistant,
  }))
);
import { type ActivePortalId } from './components/portals/portalNavConfig';
import {
  getChapterTestLocalResults,
  getChapterWorkflowProgressMap,
} from './utils/studyLibraryLocalStore';

import type { StudyLibrarySectionTab } from './components/StudyMaterialsView';
const HelpSupportView = lazyWithRetry(() =>
  import('./components/HelpSupportView').then((m) => ({ default: m.HelpSupportView }))
);
const GrievanceRedressalView = lazyWithRetry(() =>
  import('./components/GrievanceRedressalView').then((m) => ({ default: m.GrievanceRedressalView }))
);
const TermsAndPrivacyView = lazyWithRetry(() =>
  import('./components/TermsAndPrivacyView').then((m) => ({ default: m.TermsAndPrivacyView }))
);
const AboutUsView = lazyWithRetry(() =>
  import('./components/AboutUsView').then((m) => ({ default: m.AboutUsView }))
);
const ContactUsView = lazyWithRetry(() =>
  import('./components/ContactUsView').then((m) => ({ default: m.ContactUsView }))
);
const FaqsView = lazyWithRetry(() =>
  import('./components/FaqsView').then((m) => ({ default: m.FaqsView }))
);

const SubjectQuizView = lazyWithRetry(() =>
  import('./components/SubjectQuizView').then((m) => ({ default: m.SubjectQuizView }))
);
const DemoSectionView = lazyWithRetry(() =>
  import('./components/DemoSectionView').then((m) => ({ default: m.DemoSectionView }))
);
const MembershipModal = lazyWithRetry(() =>
  import('./components/MembershipModal').then((m) => ({ default: m.MembershipModal }))
);
const PlanUpgradePromptModal = lazyWithRetry(() =>
  import('./components/PlanUpgradePromptModal').then((m) => ({ default: m.PlanUpgradePromptModal }))
);
const AuthModal = lazyWithRetry(() =>
  import('./components/AuthModal').then((m) => ({ default: m.AuthModal }))
);
const PasswordResetModal = lazyWithRetry(() =>
  import('./components/PasswordResetModal').then((m) => ({ default: m.PasswordResetModal }))
);
const StoryWorldView = lazyWithRetry(() =>
  import('./components/StoryWorldView').then((m) => ({ default: m.StoryWorldView }))
);
const DrawingChampionsView = lazyWithRetry(() =>
  import('./components/DrawingChampionsView').then((m) => ({ default: m.DrawingChampionsView }))
);
const PuzzleChampionsView = lazyWithRetry(() =>
  import('./components/PuzzleChampionsView').then((m) => ({ default: m.PuzzleChampionsView }))
);
const CertificatesView = lazyWithRetry(() =>
  import('./components/CertificatesView').then((m) => ({ default: m.CertificatesView }))
);
const CricketChampionsView = lazyWithRetry(() =>
  import('./components/CricketChampionsView').then((m) => ({ default: m.CricketChampionsView }))
);
const StudentProfileView = lazyWithRetry(() =>
  import('./components/StudentProfileView').then((m) => ({ default: m.StudentProfileView }))
);
const ShivajiStoriesView = lazyWithRetry(() =>
  import('./components/ShivajiStoriesView').then((m) => ({ default: m.ShivajiStoriesView }))
);
const SudokuView = lazyWithRetry(() =>
  import('./components/SudokuView').then((m) => ({ default: m.SudokuView }))
);
const FutureSkillsView = lazyWithRetry(() =>
  import('./components/FutureSkillsView').then((m) => ({ default: m.FutureSkillsView }))
);
const ReferralHubView = lazyWithRetry(() =>
  import('./components/ReferralHubView').then((m) => ({ default: m.ReferralHubView }))
);
const WorksheetsView = lazyWithRetry(() =>
  import('./components/WorksheetsView').then((m) => ({ default: m.WorksheetsView }))
);
const StudyMaterialsView = lazyWithRetry(() =>
  import('./components/StudyMaterialsView').then((m) => ({ default: m.StudyMaterialsView }))
);
const PublicZoneExplorerView = lazyWithRetry(() =>
  import('./components/PublicZoneExplorerView').then((m) => ({ default: m.PublicZoneExplorerView }))
);
const AllCoursesExplorerView = lazyWithRetry(() =>
  import('./components/AllCoursesExplorerView').then((m) => ({ default: m.AllCoursesExplorerView }))
);
const OtherProgramsView = lazyWithRetry(() =>
  import('./components/OtherProgramsView').then((m) => ({ default: m.OtherProgramsView }))
);
const AdditionalCurriculumView = lazyWithRetry(() =>
  import('./components/AdditionalCurriculumView').then((m) => ({ default: m.AdditionalCurriculumView }))
);
const ScholarshipChampionsView = lazyWithRetry(() =>
  import('./components/ScholarshipChampionsView').then((m) => ({
    default: m.ScholarshipChampionsView,
  }))
);
const AdminDashboard = lazyWithRetry(() =>
  import('./components/AdminDashboard').then((m) => ({ default: m.AdminDashboard }))
);
const TetCtetView = lazyWithRetry(() =>
  import('./components/TetCtetView').then((m) => ({
    default: m.TetCtetView,
  }))
);
const TeacherLessonPlannerView = lazyWithRetry(() =>
  import('./components/lessonPlanner/TeacherLessonPlannerView').then((m) => ({
    default: m.TeacherLessonPlannerView,
  }))
);
const TeacherDashboard = lazyWithRetry(() =>
  import('./components/TeacherDashboard').then((m) => ({ default: m.TeacherDashboard }))
);
const CoachingInstituteZoneView = lazyWithRetry(() =>
  import('./components/zones/CoachingInstituteZoneView').then((m) => ({
    default: m.CoachingInstituteZoneView,
  }))
);
const ParentZoneView = lazyWithRetry(() =>
  import('./components/zones/ParentZoneView').then((m) => ({ default: m.ParentZoneView }))
);
const SchoolCollegeZoneView = lazyWithRetry(() =>
  import('./components/zones/SchoolCollegeZoneView').then((m) => ({
    default: m.SchoolCollegeZoneView,
  }))
);
const SchoolPortalZoneView = lazyWithRetry(() =>
  import('./components/zones/SchoolPortalZoneView').then((m) => ({
    default: m.SchoolPortalZoneView,
  }))
);
const PortalShellLayout = lazyWithRetry(() =>
  import('./components/portals/PortalShellLayout').then((m) => ({
    default: m.PortalShellLayout,
  }))
);
const StudentPortalHome = lazyWithRetry(() =>
  import('./components/portals/StudentPortalHome').then((m) => ({
    default: m.StudentPortalHome,
  }))
);
const StudentHomeworkWorkspace = lazyWithRetry(() =>
  import('./components/portals/StudentHomeworkWorkspace').then((m) => ({
    default: m.StudentHomeworkWorkspace,
  }))
);
const TeacherPortalHome = lazyWithRetry(() =>
  import('./components/portals/TeacherPortalHome').then((m) => ({
    default: m.TeacherPortalHome,
  }))
);
const BulkStudentPortalWorkspace = lazyWithRetry(() =>
  import('./components/portals/BulkStudentPortalWorkspace').then((m) => ({
    default: m.BulkStudentPortalWorkspace,
  }))
);
const EmbeddedDigitalClassroomStage = lazyWithRetry(() =>
  import('./components/portals/EmbeddedDigitalClassroomStage').then((m) => ({
    default: m.EmbeddedDigitalClassroomStage,
  }))
);
const StudentSubjectsDirectoryWorkspace = lazyWithRetry(() =>
  import('./components/portals/StudentHubWorkspaces').then((m) => ({
    default: m.StudentSubjectsDirectoryWorkspace,
  }))
);
const StudentPracticeCentreHub = lazyWithRetry(() =>
  import('./components/portals/StudentHubWorkspaces').then((m) => ({
    default: m.StudentPracticeCentreHub,
  }))
);
const StudentAILearningZoneHub = lazyWithRetry(() =>
  import('./components/portals/StudentHubWorkspaces').then((m) => ({
    default: m.StudentAILearningZoneHub,
  }))
);
const StudentDailyLearningHub = lazyWithRetry(() =>
  import('./components/portals/StudentHubWorkspaces').then((m) => ({
    default: m.StudentDailyLearningHub,
  }))
);
const StudentRewardsWorkspace = lazyWithRetry(() =>
  import('./components/portals/StudentHubWorkspaces').then((m) => ({
    default: m.StudentRewardsWorkspace,
  }))
);
const PortalHelpSupportWorkspace = lazyWithRetry(() =>
  import('./components/portals/StudentHubWorkspaces').then((m) => ({
    default: m.PortalHelpSupportWorkspace,
  }))
);
const TeacherTeachingToolsWorkspace = lazyWithRetry(() =>
  import('./components/portals/TeacherHubWorkspaces').then((m) => ({
    default: m.TeacherTeachingToolsWorkspace,
  }))
);
const TeacherQuestionPapersHub = lazyWithRetry(() =>
  import('./components/portals/TeacherHubWorkspaces').then((m) => ({
    default: m.TeacherQuestionPapersHub,
  }))
);
const TeacherQuizAndTetHub = lazyWithRetry(() =>
  import('./components/portals/TeacherHubWorkspaces').then((m) => ({
    default: m.TeacherQuizAndTetHub,
  }))
);
const TeacherResourcesHub = lazyWithRetry(() =>
  import('./components/portals/TeacherHubWorkspaces').then((m) => ({
    default: m.TeacherResourcesHub,
  }))
);
const TeacherAIToolsWorkspace = lazyWithRetry(() =>
  import('./components/portals/TeacherHubWorkspaces').then((m) => ({
    default: m.TeacherAIToolsWorkspace,
  }))
);
const TeacherProfessionalStudioHub = lazyWithRetry(() =>
  import('./components/portals/TeacherHubWorkspaces').then((m) => ({
    default: m.TeacherProfessionalStudioHub,
  }))
);
const AIToolsHubView = lazyWithRetry(() =>
  import('./components/aiTools/AIToolsHubView').then((m) => ({
    default: m.AIToolsHubView,
  }))
);
const DocumentPrintSuiteView = lazyWithRetry(() =>
  import('./components/productivity/DocumentPrintSuiteView').then((m) => ({
    default: m.DocumentPrintSuiteView,
  }))
);
const CoreSkillLabView = lazyWithRetry(() =>
  import('./components/skillPrograms/CoreSkillLabView').then((m) => ({
    default: m.CoreSkillLabView,
  }))
);
const TrilingualDictionaryView = lazyWithRetry(() =>
  import('./components/dictionary/TrilingualDictionaryView').then((m) => ({
    default: m.TrilingualDictionaryView,
  }))
);
const ThoughtOfTheDayView = lazyWithRetry(() =>
  import('./components/thoughts/ThoughtOfTheDayView').then((m) => ({
    default: m.ThoughtOfTheDayView,
  }))
);
const SnapSolveView = lazyWithRetry(() =>
  import('./components/snapsolve/SnapSolveView').then((m) => ({
    default: m.SnapSolveView,
  }))
);
const SubjectImprovementView = lazyWithRetry(() =>
  import('./components/SubjectImprovementView').then((m) => ({
    default: m.SubjectImprovementView,
  }))
);
const EducationalGamesCentreView = lazyWithRetry(() =>
  import('./components/EducationalGamesCentreView').then((m) => ({
    default: m.EducationalGamesCentreView,
  }))
);
const PrintableLearningCentreView = lazyWithRetry(() =>
  import('./components/PrintableLearningCentreView').then((m) => ({
    default: m.PrintableLearningCentreView,
  }))
);
const MathFormulaLibraryView = lazyWithRetry(() =>
  import('./components/MathFormulaLibraryView').then((m) => ({
    default: m.MathFormulaLibraryView,
  }))
);
const GrammarCentreView = lazyWithRetry(() =>
  import('./components/GrammarCentreView').then((m) => ({
    default: m.GrammarCentreView,
  }))
);
const EssayWritingCentreView = lazyWithRetry(() =>
  import('./components/EssayWritingCentreView').then((m) => ({
    default: m.EssayWritingCentreView,
  }))
);
const DailyThoughtAndDictionaryWidget = lazyWithRetry(() =>
  import('./components/DailyThoughtAndDictionaryWidget').then((m) => ({
    default: m.DailyThoughtAndDictionaryWidget,
  }))
);
const DailyActivityZoneStudentView = lazyWithRetry(() =>
  import('./components/dailyActivity/DailyActivityZoneStudentView').then((m) => ({
    default: m.DailyActivityZoneStudentView,
  }))
);
const DailyActivityZoneTeacherView = lazyWithRetry(() =>
  import('./components/dailyActivity/DailyActivityZoneTeacherView').then((m) => ({
    default: m.DailyActivityZoneTeacherView,
  }))
);

const PortalLoadingCard: React.FC<{ onReturnHome?: () => void }> = ({ onReturnHome }) => (
  <SectionLoadingFallback label="Loading study workspace..." onReturnHome={onReturnHome} />
);
import { ClassLevel, EducationBoard, PlanSkuId, PortalRole, SubjectName, QuizLevel, SpecialLearningSectionId } from './types';
import type { AuthModalTab, PortalRegisterRole } from './components/AuthModal';
import type { InstructionMedium } from './types/lessonPlanner';
import { MainMenuId, NavSubActionId } from './data/navigationConfig';
import type { ExplorerZoneType } from './components/PublicZoneExplorerView';
import type { SupportNavigationAction } from './data/helpSupportKnowledgeBase';
import type { GlobalSearchJumpTarget } from './components/StudyLibraryGlobalSearch';
import {
  canAccessFeature,
  canAccessSubject,
  getBoardShortLabel,
  getKgClassDisplayLabel,
  getStudentPlanInfo,
  isKgClassLevel,
} from './utils/subscriptionAccess';
import {
  sanitizeReferralCode,
  clearStoredBrowserReferralCodes,
  readActiveUrlReferralCode,
} from './utils/referralCoding';
import { Trophy, ShieldCheck, ShieldAlert, X, RefreshCw, WifiOff, LogIn, ArrowLeft, Bot } from 'lucide-react';

const FEATURE_TITLES: Record<string, string> = {
  stories: 'Story World (45+ Audio Moral Stories)',
  shivaji: 'Chhatrapati Shivaji Maharaj Stories (50 Chapters)',
  drawing: 'Drawing & Colouring Studio',
  cricket: 'Cricket Champions Hub',
  scholarship: 'Maharashtra Scholarship (4th & 7th Std)',
  'tet-ctet': 'TET & CTET Exam Preparation (200 Mock Tests)',
  'future-skills': 'AI Learning Academy & Future Skills',
  'ai-academy': 'AI Learning Academy & Future Skills',
  'additional-curriculum': 'MY STUDYZONE ADDITIONAL CURRICULUM (10 Subjects · Classes 1–10)',
  'teacher-dashboard': 'Teacher & Educator Command Center (Classes 1–10)',
  'ai-tools': 'Student (30 Tools) & Teacher (40 Tools) AI Workspace',
  snapsolve: 'SnapSolve AI – Scan, Solve & Learn',
  'document-studio': 'Document, Image, PDF (19 Tools) & Print Preview Studio',
  'qr-barcode-centre': 'Barcode & QR Generator Centre (15 Tools)',
  'core-skills-lab': 'Vedic Maths, Abacus & Phonics Interactive Lab',
  'trilingual-dictionary': 'English–Marathi–Hindi Trilingual Dictionary (Classes 1–10)',
  'thought-of-the-day': 'Thought of the Day (1,085+ English, Marathi & Hindi Thoughts)',
  'subject-improvement': 'Subject Improvement & Interactive Skill Labs (Classes 1–10)',
  'educational-games': 'Subject Educational Games & Activities Centre',
  'printable-centre': 'Printable A4 Study Sheets, Diagrams & Charts Centre',
  'math-formula-library': 'Mathematics Formula Library (Maharashtra, CBSE & ICSE)',
  'grammar-centre': 'Grammar Learning Centre (English, Marathi & Hindi)',
  'essay-writing-centre': 'Essay & Writing Centre (8 Formats · Classes 1–10)',
  'daily-learning-corner': 'Daily Learning Corner (Thought of the Day & Trilingual Dictionary)',
  'daily-activity-zone': 'DAILY ACTIVITY ZONE',
  certificates: 'Official Champion Certificates & Leaderboard',
  leaderboard: 'Official Champion Certificates & Leaderboard',
  referrals: 'Learn • Share • Grow • Earn Referral Hub',
};

const AppContent: React.FC = () => {
  const {
    activeRole,
    switchRole,
    logout,
    currentUser,
    currentStudent,
    activeBoard,
    isAuthModalOpen,
    setIsAuthModalOpen,
    sessionSecurityNotice,
    clearSessionSecurityNotice,
    isSectionVisible,
    firebaseConnectionStatus,
    firebaseConnectionError,
    isFirebaseReconnecting,
    retryFirebaseConnection,
    recordDailyActivityCompletion,
  } = useApp();
  const [dismissedConnBanner, setDismissedConnBanner] = useState(false);

  useEffect(() => {
    if (firebaseConnectionStatus === 'connected') {
      setDismissedConnBanner(false);
    }
  }, [firebaseConnectionStatus]);

  const [currentTab, setCurrentTab] = useState<string>('public-home');
  const [subviewOriginTab, setSubviewOriginTab] = useState<'dashboard' | 'public-home'>('dashboard');
  const [activeLandingPortal, setActiveLandingPortal] = useState<Exclude<PortalRole, 'admin'>>('student');
  const [activePortalWorkspace, setActivePortalWorkspace] = useState<ActivePortalId>('student');
  const [studentSidebarId, setStudentSidebarId] = useState<string>('dashboard');
  const [teacherSidebarId, setTeacherSidebarId] = useState<string>('dashboard');
  const [parentSidebarId, setParentSidebarId] = useState<string>('dashboard');
  const [schoolSidebarId, setSchoolSidebarId] = useState<string>('dashboard');
  const [schoolPortalSidebarId, setSchoolPortalSidebarId] = useState<string>('dashboard');
  const [instituteSidebarId, setInstituteSidebarId] = useState<string>('dashboard');
  const [dcInitialSubject, setDcInitialSubject] = useState<SubjectName | undefined>(undefined);
  const [dcInitialChapter, setDcInitialChapter] = useState<number | undefined>(undefined);
  const [studentPracticeModule, setStudentPracticeModule] = useState<string>('quizzes');
  const [studentAIModule, setStudentAIModule] = useState<string>('ai-tools');
  const [studentDailyModule, setStudentDailyModule] = useState<string>('daily-activity');
  const [initialCoreSkillProgram, setInitialCoreSkillProgram] = useState<'vedic-maths' | 'abacus' | 'phonics'>('vedic-maths');
  const [dictionaryInitialQuery, setDictionaryInitialQuery] = useState<string | undefined>(undefined);
  const [quizInitialSubject, setQuizInitialSubject] = useState<SubjectName | undefined>(undefined);
  const [quizInitialLevel, setQuizInitialLevel] = useState<QuizLevel | undefined>(undefined);
  const [isAuthOpen, setIsAuthOpen] = useState<boolean>(false);
  const [authDefaultTab, setAuthDefaultTab] = useState<AuthModalTab>('login');
  const [authInitialAdminForgotMode, setAuthInitialAdminForgotMode] = useState<boolean>(false);
  const [authInitialRegisterRole, setAuthInitialRegisterRole] = useState<PortalRegisterRole>('student');
  const [authInitialEmail, setAuthInitialEmail] = useState<string>('');
  const [capturedReferralCode, setCapturedReferralCode] = useState<string>(() => {
    clearStoredBrowserReferralCodes();
    return readActiveUrlReferralCode();
  });
  const [resetOobCode, setResetOobCode] = useState<string>('');
  const [isResetModalOpen, setIsResetModalOpen] = useState<boolean>(false);
  const [isMembershipOpen, setIsMembershipOpen] = useState<boolean>(false);
  const [membershipInitialPlan, setMembershipInitialPlan] = useState<'basic' | 'premium'>('premium');
  const [membershipPlanSku, setMembershipPlanSku] = useState<PlanSkuId>('BOARD_CLASS');
  const [membershipTargetClass, setMembershipTargetClass] = useState<ClassLevel | undefined>(undefined);
  const [membershipTargetBoard, setMembershipTargetBoard] = useState<EducationBoard | undefined>(undefined);
  const [membershipShowAllPlans, setMembershipShowAllPlans] = useState<boolean>(false);

  // Public Home Dashboard & Navigation Explorer State
  const [publicBoard, setPublicBoard] = useState<EducationBoard>('Maharashtra');
  const [publicClass, setPublicClass] = useState<ClassLevel>('Class 5');
  const [homeScrollTarget, setHomeScrollTarget] = useState<string | null>(null);
  const [demoInitialTab, setDemoInitialTab] = useState<
    'overview' | 'live-curriculum' | 'live-quiz' | 'live-puzzles'
  >('overview');
  const [explorerZone, setExplorerZone] = useState<ExplorerZoneType>('study-material');
  const [explorerSubFocus, setExplorerSubFocus] = useState<string>('notes');
  const [dashboardMainSection, setDashboardMainSection] = useState<MainMenuId>('special-learning');
  const [activeSubActionId, setActiveSubActionId] = useState<NavSubActionId | null>(null);
  const [isHelpDrawerOpen, setIsHelpDrawerOpen] = useState<boolean>(false);
  const [worksheetsInitialClass, setWorksheetsInitialClass] = useState<ClassLevel | undefined>(undefined);
  const [worksheetsInitialBoard, setWorksheetsInitialBoard] = useState<EducationBoard | undefined>(undefined);
  const [studyInitialClass, setStudyInitialClass] = useState<ClassLevel | undefined>(undefined);
  const [studyInitialBoard, setStudyInitialBoard] = useState<EducationBoard | undefined>(undefined);
  const [studyInitialChapterNumber, setStudyInitialChapterNumber] = useState<number | undefined>(
    undefined
  );
  const [studyInitialSectionTab, setStudyInitialSectionTab] = useState<
    StudyLibrarySectionTab | undefined
  >(undefined);
  const [studyOpenMasterTemplate, setStudyOpenMasterTemplate] = useState<boolean>(false);
  const [studyInitialPortalView, setStudyInitialPortalView] = useState<
    'student' | 'teacher' | undefined
  >(undefined);
  const [docStudioInitialTab, setDocStudioInitialTab] = useState<
    'images' | 'pdf_office' | 'print_preview' | 'qr_barcode'
  >('images');
  const [aiToolsInitialTarget, setAiToolsInitialTarget] = useState<{
    studioTab?: 'student_30' | 'teacher_40' | 'core_10';
    coreTool?:
      | 'pdf_maker'
      | 'image_generator'
      | 'worksheet_generator'
      | 'question_paper_generator'
      | 'notes_generator'
      | 'presentation_maker'
      | 'quiz_generator'
      | 'resume_maker'
      | 'letter_generator'
      | 'content_generator';
    teacherToolId?: string;
  } | null>(null);
  const [additionalCurriculumContext, setAdditionalCurriculumContext] = useState<{
    board?: EducationBoard;
    classLevel?: ClassLevel;
    medium?: InstructionMedium;
    subjectId?: string;
  } | null>(null);

  const handleGlobalSearchRoute = (target: GlobalSearchJumpTarget) => {
    if (target.board) setStudyInitialBoard(target.board);
    if (target.classLevel) setStudyInitialClass(target.classLevel);
    if (target.subject) setQuizInitialSubject(target.subject);
    setStudyInitialChapterNumber(target.chapterNumber);
    setStudyInitialSectionTab(target.tab as StudyLibrarySectionTab);
    setCurrentTab('study-materials');
    safeScrollToTop();
  };

  const openAdditionalCurriculum = (ctx?: {
    board?: EducationBoard;
    classLevel?: ClassLevel;
    medium?: InstructionMedium;
    subjectId?: string;
  }) => {
    if (currentTab === 'public-home' || currentTab === 'dashboard') {
      setSubviewOriginTab(currentTab);
    }
    setAdditionalCurriculumContext(ctx || null);
    setCurrentTab('additional-curriculum');
    safeScrollToTop();
  };

  const returnToOriginTab = () => {
    setHomeScrollTarget('home-overview');
    if (activePortalWorkspace === 'parent') {
      setParentSidebarId('dashboard');
      setCurrentTab('parent-zone');
    } else if (activePortalWorkspace === 'school_admin') {
      setSchoolSidebarId('dashboard');
      setCurrentTab('school-college-zone');
    } else if (activePortalWorkspace === 'institute_admin') {
      setInstituteSidebarId('dashboard');
      setCurrentTab('coaching-zone');
    } else if (activePortalWorkspace === 'teacher') {
      setTeacherSidebarId('dashboard');
      setCurrentTab('dashboard');
    } else {
      setStudentSidebarId('dashboard');
      setCurrentTab(currentStudent || subviewOriginTab === 'dashboard' ? 'dashboard' : 'public-home');
    }
    safeScrollToTop();
  };

  const handleSelectDashboardSection = (sectionId: MainMenuId) => {
    setDashboardMainSection(sectionId);
    if (sectionId === 'study-material') {
      setStudyInitialSectionTab(undefined);
      setCurrentTab('study-materials');
      safeScrollToTop();
      return;
    }
    const wasOnDashboard = currentTab === 'dashboard' || currentTab === 'public-home';
    if (!wasOnDashboard) {
      setCurrentTab('dashboard');
    }
    if (sectionId === 'home') {
      safeScrollToTop();
      return;
    }
    setTimeout(
      () => {
        if (
          !safeScrollToElementById('second-row-subsections', {
            behavior: 'smooth',
            block: 'nearest',
          })
        ) {
          safeScrollToElementById('two-level-horizontal-navigation', {
            behavior: 'smooth',
            block: 'start',
          });
        }
      },
      wasOnDashboard ? 40 : 160
    );
  };

  // Desktop Site / Smart TV / Mobile View preference
  const [viewMode, setViewMode] = useState<'auto' | 'desktop'>(() => {
    if (typeof window !== 'undefined' && isSmartTvOrSingleWindowBrowser()) {
      return 'desktop';
    }
    return 'auto';
  });

  useEffect(() => {
    safeLocalStorageRemove('mystudyzone_view_mode');

    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('desktop-site-active', viewMode === 'desktop');
      const metaViewport = document.querySelector('meta[name="viewport"]');
      if (metaViewport) {
        metaViewport.setAttribute(
          'content',
          'width=device-width, initial-scale=1.0, viewport-fit=cover'
        );
      }
    }
  }, [viewMode]);

  const isLearningPortal = activeRole === 'student' || activeRole === 'teacher';
  const isTeacherPortal = activeRole === 'teacher' || currentStudent?.accountRole === 'teacher';

  const hadExplicitAuthModalActionRef = React.useRef<boolean>(false);
  useEffect(() => {
    if (isAuthOpen || isAuthModalOpen) {
      hadExplicitAuthModalActionRef.current = true;
    }
  }, [isAuthOpen, isAuthModalOpen]);

  useEffect(() => {
    if (currentStudent) {
      setPublicBoard(activeBoard);
      setPublicClass(currentStudent.classLevel);
      if (
        hadExplicitAuthModalActionRef.current &&
        (currentTab === 'public-home' || currentTab === 'portal-landing')
      ) {
        hadExplicitAuthModalActionRef.current = false;
        setCurrentTab('dashboard');
      }
    }
  }, [currentStudent?.id, activeBoard]);

  useEffect(() => {
    if (activeRole === 'teacher' || currentStudent?.accountRole === 'teacher') {
      setActivePortalWorkspace('teacher');
    } else if (activeRole === 'parent') {
      setActivePortalWorkspace('parent');
    } else if (activeRole === 'school_admin') {
      setActivePortalWorkspace('school_admin');
    } else if (activeRole === 'institute_admin') {
      setActivePortalWorkspace('institute_admin');
    } else if (activeRole === 'student' && (currentStudent || currentUser)) {
      setActivePortalWorkspace('student');
    }
  }, [activeRole, currentStudent?.accountRole, currentStudent?.id, currentUser?.uid]);

  useEffect(() => {
    if (!hadExplicitAuthModalActionRef.current || !currentUser?.uid) return;

    if (activeRole === 'admin' && currentUser?.role === 'admin' && currentTab !== 'admin') {
      hadExplicitAuthModalActionRef.current = false;
      setCurrentTab('admin');
      return;
    }
    if (activeRole === 'parent' && currentUser && (currentTab === 'public-home' || currentTab === 'portal-landing' || currentTab === 'dashboard')) {
      hadExplicitAuthModalActionRef.current = false;
      setActivePortalWorkspace('parent');
      setParentSidebarId('dashboard');
      setCurrentTab('parent-zone');
      return;
    }
    if (activeRole === 'school_admin' && currentUser && (currentTab === 'public-home' || currentTab === 'portal-landing' || currentTab === 'dashboard')) {
      hadExplicitAuthModalActionRef.current = false;
      setActivePortalWorkspace('school_admin');
      setSchoolSidebarId('dashboard');
      setCurrentTab('school-college-zone');
      return;
    }
    if (activeRole === 'institute_admin' && currentUser && (currentTab === 'public-home' || currentTab === 'portal-landing' || currentTab === 'dashboard')) {
      hadExplicitAuthModalActionRef.current = false;
      setActivePortalWorkspace('institute_admin');
      setInstituteSidebarId('dashboard');
      setCurrentTab('coaching-zone');
    }
  }, [activeRole, currentUser?.uid, currentUser?.role]);

  useEffect(() => {
    const handleReturnToDashboard = () => {
      setHomeScrollTarget('home-overview');
      setCurrentTab(currentStudent ? 'dashboard' : 'public-home');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener(EXAM_RETURN_TO_DASHBOARD_EVENT, handleReturnToDashboard);
    return () => {
      window.removeEventListener(EXAM_RETURN_TO_DASHBOARD_EVENT, handleReturnToDashboard);
    };
  }, [currentStudent]);

  // Listen for Latest-Login-Wins session invalidation on superseded devices and redirect cleanly to login
  useEffect(() => {
    const handleForceLoginRedirect = (ev: Event) => {
      const detail = (ev as CustomEvent<{ role?: string }>).detail;
      stopPlatformAudioIfLoaded();
      setIsResetModalOpen(false);
      setIsMembershipOpen(false);
      setIsHelpDrawerOpen(false);
      setUpgradePrompt((prev) => ({ ...prev, isOpen: false }));
      setCurrentTab('public-home');
      const targetTab: AuthModalTab = detail?.role === 'teacher' ? 'teacher' : 'login';
      const targetRole: PortalRegisterRole = detail?.role === 'teacher' ? 'teacher' : 'student';
      setAuthInitialRegisterRole(targetRole);
      setAuthDefaultTab(targetTab);
      setIsAuthOpen(true);
      setIsAuthModalOpen(true);
      safeScrollToTop();
    };
    window.addEventListener('msz-force-login-redirect', handleForceLoginRedirect);
    return () => {
      window.removeEventListener('msz-force-login-redirect', handleForceLoginRedirect);
    };
  }, [setIsAuthModalOpen]);

  // Keep browser tab title dynamic and professional for each portal
  useEffect(() => {
    if (currentTab === 'admin' || (activeRole === 'admin' && currentUser?.role === 'admin')) {
      document.title = 'MyStudyZone – Admin Portal (mystudyzone.in)';
    } else if (activeRole === 'parent' || currentTab === 'parent-zone') {
      document.title = 'MyStudyZone – Parent & Family Zone (mystudyzone.in)';
    } else if (activeRole === 'school_admin' || currentTab === 'school-college-zone') {
      document.title = 'MyStudyZone – School & College Zone (mystudyzone.in)';
    } else if (activeRole === 'institute_admin' || currentTab === 'coaching-zone') {
      document.title = 'MyStudyZone – Coaching & Skill Institute Zone (mystudyzone.in)';
    } else if (currentStudent?.accountRole === 'teacher' || activeRole === 'teacher') {
      document.title = 'MyStudyZone – Teacher Portal (mystudyzone.in)';
    } else if (currentStudent) {
      document.title = `MyStudyZone – Student Portal • ${activeBoard} ${currentStudent.classLevel}`;
    } else {
      document.title = 'MyStudyZone (mystudyzone.in) – Classes 1 to 10 Online Learning Platform';
    }
  }, [currentTab, activeRole, currentUser?.role, currentStudent?.id, currentStudent?.accountRole, currentStudent?.classLevel, activeBoard]);

  // Lightweight idle warm-cache ONLY for login/membership modals on fast non-metered connections
  useEffect(() => {
    if (isSmartTvOrSingleWindowBrowser()) {
      return;
    }
    const conn = typeof navigator !== 'undefined' ? (navigator as any).connection : undefined;
    if (
      conn?.saveData ||
      conn?.effectiveType === '2g' ||
      conn?.effectiveType === 'slow-2g' ||
      conn?.effectiveType === '3g'
    ) {
      return;
    }

    const idlePrefetch = (factory: () => Promise<any>, delay: number) => {
      const safeRun = () => {
        void factory().catch(() => {});
      };
      if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
        return (window as any).requestIdleCallback(safeRun, { timeout: delay + 1500 });
      }
      return setTimeout(safeRun, delay);
    };

    const h1 = idlePrefetch(
      () =>
        Promise.all([
          import('./components/AuthModal'),
          import('./components/MembershipModal'),
        ]),
      2400
    );

    return () => {
      if (typeof window !== 'undefined' && 'cancelIdleCallback' in window) {
        try {
          (window as any).cancelIdleCallback(h1);
        } catch {}
      } else {
        clearTimeout(h1);
      }
    };
  }, []);

  // Detect Firebase Authentication password reset link (?mode=resetPassword&oobCode=...) and referral links (?ref=...)
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const mode = params.get('mode');
      const oobCode = params.get('oobCode');
      const emailParam = params.get('email');
      const portalParam = params.get('portal');
      const pathname = window.location.pathname.toLowerCase();
      const rawRef = params.get('ref') || params.get('referral');

      clearStoredBrowserReferralCodes();

      if (rawRef) {
        const cleanRef = sanitizeReferralCode(rawRef);
        if (cleanRef) {
          setCapturedReferralCode(cleanRef);
        }
        const cleanUrl = new URL(window.location.href);
        cleanUrl.searchParams.delete('ref');
        cleanUrl.searchParams.delete('referral');
        window.history.replaceState({}, document.title, cleanUrl.pathname + cleanUrl.search + cleanUrl.hash);
      }

      if (mode === 'resetPassword' && oobCode) {
        setResetOobCode(oobCode);
        setIsResetModalOpen(true);
      } else if (pathname.startsWith('/register') || rawRef) {
        setAuthDefaultTab('register');
        setIsAuthOpen(true);
        setIsAuthModalOpen(true);
      } else if (pathname.startsWith('/study/')) {
        if (
          currentStudent &&
          currentStudent.accountRole !== 'teacher' &&
          isKgClassLevel(currentStudent.primaryClassLevel || currentStudent.classLevel)
        ) {
          setCurrentTab('dashboard');
          return;
        }
        const parts = window.location.pathname
          .split('/')
          .filter(Boolean)
          .slice(1)
          .map((seg) => decodeURIComponent(seg));
        if (parts.length >= 3) {
          const [rawClass, rawSubject, rawChapter] = parts;
          const classNumMatch = rawClass.match(/\d+/);
          const resolvedNum = classNumMatch ? Math.min(10, Math.max(1, parseInt(classNumMatch[0], 10))) : 5;
          const resolvedClass = `Class ${resolvedNum}` as ClassLevel;
          const resolvedBoard = currentStudent ? activeBoard : publicBoard;

          void Promise.all([
            import('./data/classCurriculumConfig'),
            import('./data/notes/studyMaterialsData'),
          ]).then(([{ getSubjectsForClass }, { getStudyMaterialChaptersIndex }]) => {
            const availSubjects = getSubjectsForClass(resolvedClass, resolvedBoard);
            const normSubj = rawSubject.toLowerCase().replace(/[-_\s]+/g, '');
            const matchedSubject =
              availSubjects.find(
                (s) => s.toLowerCase().replace(/[-_\s–]+/g, '') === normSubj
              ) ||
              availSubjects.find((s) =>
                s.toLowerCase().replace(/[-_\s–]+/g, '').includes(normSubj)
              ) ||
              availSubjects[0] ||
              'English';

            const chList = getStudyMaterialChaptersIndex(
              resolvedBoard,
              resolvedClass,
              matchedSubject,
              currentStudent?.medium || 'English'
            );
            const chapNumParsed = /^\d+$/.test(rawChapter.trim())
              ? parseInt(rawChapter.trim(), 10)
              : null;
            const normChap = rawChapter.toLowerCase().replace(/[-_\s]+/g, '');
            const matchedChap = chapNumParsed
              ? chList.find((c) => c.chapterNumber === chapNumParsed)
              : chList.find((c) =>
                  c.chapterTitle.toLowerCase().replace(/[^a-z0-9]+/g, '').includes(normChap)
                );

            setStudyInitialBoard(resolvedBoard);
            setStudyInitialClass(resolvedClass);
            setQuizInitialSubject(matchedSubject);
            setStudyInitialChapterNumber(matchedChap?.chapterNumber || chapNumParsed || 1);
            setStudyInitialSectionTab('chapter_explanation');
            setStudyOpenMasterTemplate(true);
            setStudyInitialPortalView(isTeacherPortal ? 'teacher' : 'student');
            setCurrentTab('study-materials');
          });
        }
      } else if (portalParam === 'admin' || (emailParam && isAuthorizedAdminEmail(emailParam))) {
        if (emailParam) setAuthInitialEmail(emailParam);
        setAuthDefaultTab('admin');
        setAuthInitialAdminForgotMode(false);
        setIsAuthOpen(true);
        setIsAuthModalOpen(true);
        const cleanUrl = new URL(window.location.href);
        cleanUrl.searchParams.delete('portal');
        cleanUrl.searchParams.delete('email');
        window.history.replaceState({}, document.title, cleanUrl.pathname + cleanUrl.search + cleanUrl.hash);
      } else if (emailParam) {
        setAuthInitialEmail(emailParam);
      }
    } catch {
      // Ignore URL parsing errors
    }
  }, [setIsAuthModalOpen]);

  const clearResetQueryParams = () => {
    try {
      const url = new URL(window.location.href);
      url.searchParams.delete('mode');
      url.searchParams.delete('oobCode');
      url.searchParams.delete('apiKey');
      url.searchParams.delete('lang');
      window.history.replaceState({}, document.title, url.pathname + url.search);
    } catch {
      // Ignore history API errors
    }
  };

  // Upgrade prompt modal state when a student/teacher clicks a locked feature or subject
  const [upgradePrompt, setUpgradePrompt] = useState<{
    isOpen: boolean;
    featureTitle: string;
    requiredPlan: 'basic' | 'premium';
    reasonMessage: string;
  }>({
    isOpen: false,
    featureTitle: '',
    requiredPlan: 'premium',
    reasonMessage: '',
  });

  const isAnyModalOpen =
    isResetModalOpen ||
    upgradePrompt.isOpen ||
    isMembershipOpen ||
    isAuthOpen ||
    isAuthModalOpen ||
    isHelpDrawerOpen;

  // Stop any loaded audio cleanly on tab navigation without eagerly bundling the 134 KB audio engine
  useEffect(() => {
    stopPlatformAudioIfLoaded();
  }, [currentTab]);

  useSmartTvNavigation({
    currentTab,
    setCurrentTab,
    defaultHomeTab:
      activeRole === 'admin' && currentUser?.role === 'admin' ? 'admin' : 'dashboard',
    isModalOpen: isAnyModalOpen,
    closeTopModal: () => {
      if (isResetModalOpen) {
        setIsResetModalOpen(false);
        return true;
      }
      if (upgradePrompt.isOpen) {
        setUpgradePrompt((prev) => ({ ...prev, isOpen: false }));
        return true;
      }
      if (isMembershipOpen) {
        setIsMembershipOpen(false);
        return true;
      }
      if (isAuthOpen || isAuthModalOpen) {
        setIsAuthOpen(false);
        setIsAuthModalOpen(false);
        return true;
      }
      if (isHelpDrawerOpen) {
        setIsHelpDrawerOpen(false);
        return true;
      }
      return false;
    },
  });

  const openMembershipWithPlan = (
    _plan: 'basic' | 'premium' = 'premium',
    targetClass?: ClassLevel,
    targetBoard?: EducationBoard,
    planSku: PlanSkuId = 'BOARD_CLASS',
    showAllPlans: boolean = false
  ) => {
    setMembershipInitialPlan('premium');
    setMembershipPlanSku(planSku || 'BOARD_CLASS');
    setMembershipTargetClass(targetClass || currentStudent?.classLevel || publicClass);
    setMembershipTargetBoard(targetBoard || (currentStudent ? activeBoard : publicBoard));
    setMembershipShowAllPlans(showAllPlans);
    setIsMembershipOpen(true);
  };

  const openAllSubscriptionPlans = () =>
    openMembershipWithPlan(
      'premium',
      currentStudent?.classLevel || publicClass,
      currentStudent ? activeBoard : publicBoard,
      'BOARD_CLASS',
      true
    );

  const openAuthModalWithTab = (
    defaultTab: AuthModalTab = 'login',
    registerRole: PortalRegisterRole = 'student'
  ) => {
    setAuthInitialRegisterRole(registerRole);
    setAuthDefaultTab(defaultTab);
    setIsAuthModalOpen(true);
  };

  const openDemoWithTab = (
    tab: 'overview' | 'demo-mock-tests' | 'live-curriculum' | 'live-quiz' | 'live-puzzles' = 'overview'
  ) => {
    setDemoInitialTab(tab as any);
    setCurrentTab('demo');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigateTab = (
    tab: string,
    subjectParam?: SubjectName,
    levelParam?: QuizLevel,
    subSectionParam?: string
  ) => {
    const isSignedInKgAccount = Boolean(
      currentStudent &&
        currentStudent.accountRole !== 'teacher' &&
        isKgClassLevel(currentStudent.primaryClassLevel || currentStudent.classLevel)
    );
    const kgRestrictedSchoolTabs = new Set([
      'study-materials',
      'study-material',
      'worksheets',
      'quizzes',
      'exam-engine',
      'scholarship',
      'additional-curriculum',
      'math-formula-library',
      'grammar-centre',
      'essay-writing-centre',
      'subject-improvement',
      'dashboard-student-preview',
    ]);
    if (isSignedInKgAccount && kgRestrictedSchoolTabs.has(tab)) {
      setActivePortalWorkspace('student');
      setStudentSidebarId('dashboard');
      setCurrentTab('dashboard');
      safeScrollToTop();
      return;
    }

    if (tab === 'help-support') {
      if (currentTab === 'public-home') {
        setIsHelpDrawerOpen(true);
        return;
      }
      if (activePortalWorkspace === 'student') {
        setStudentSidebarId('help-support');
        setCurrentTab('dashboard');
      } else if (activePortalWorkspace === 'teacher') {
        setTeacherSidebarId('help-support');
        setCurrentTab('dashboard');
      } else if (activePortalWorkspace === 'parent') {
        setParentSidebarId('help-support');
        setCurrentTab('parent-zone');
      } else {
        setIsHelpDrawerOpen(true);
      }
      safeScrollToTop();
      return;
    }

    stopPlatformAudioIfLoaded();

    if (tab === 'demo-mock-tests') {
      openDemoWithTab('demo-mock-tests');
      return;
    }

    if (tab === 'lesson-planner' && (!isTeacherPortal || !currentStudent)) {
      if (activePortalWorkspace === 'teacher') {
        setTeacherSidebarId('lesson-planner');
        setCurrentTab('dashboard');
        safeScrollToTop();
      }
      return;
    }

    if (tab === 'teacher-dashboard' && (!isTeacherPortal || !currentStudent)) {
      openAuthModalWithTab('teacher', 'teacher');
      return;
    }

    const alwaysOpenTabs = new Set([
      'demo', 'demo-mock-tests', 'dashboard', 'dashboard-student-preview', 'public-home', 'portal-landing',
      'explore-zone', 'all-courses', 'other-programs', 'quizzes', 'certificates', 'leaderboard',
      'coaching-zone', 'parent-zone', 'school-college-zone', 'ai-tools', 'snapsolve', 'document-studio', 'qr-barcode-centre',
      'core-skills-lab', 'core-skills-lab-vedic', 'core-skills-lab-abacus', 'core-skills-lab-phonics',
      'trilingual-dictionary', 'thought-of-the-day', 'daily-learning-corner', 'daily-activity-zone',
      'subject-improvement', 'educational-games', 'printable-centre',
      'math-formula-library', 'grammar-centre', 'essay-writing-centre',
      'scholarship', 'tet-ctet', 'drawing', 'stories', 'shivaji', 'cricket', 'puzzles', 'sudoku',
      'future-skills', 'ai-academy', 'profile', 'account', 'subscription',
      'worksheets', 'study-materials', 'study-material', 'lesson-planner', 'teacher-dashboard', 'additional-curriculum',
      'help-support', 'faqs', 'terms', 'privacy', 'disclaimer',
      'grievance', 'about', 'contact', 'referrals', 'admin'
    ]);

    // Check feature restrictions for students & teachers
    if (isLearningPortal && currentStudent && !alwaysOpenTabs.has(tab)) {
      // 1. If navigating to a specific quiz subject, check subject access first
      if (tab === 'quizzes' && subjectParam) {
        const subjAccess = canAccessSubject(currentStudent, subjectParam, undefined, undefined, activeBoard);
        if (!subjAccess.allowed) {
          setUpgradePrompt({
            isOpen: true,
            featureTitle: `${subjectParam} Subject & Quizzes`,
            requiredPlan: 'premium',
            reasonMessage:
              subjAccess.reason ||
              `${subjectParam} is locked on the Free Plan. Upgrade to the ₹99 Premium Plan (365 Days / 1 Year) to unlock all subjects for your Board & Class!`,
          });
          return;
        }
      }

      // 2. Check feature-level access
      const featAccess = canAccessFeature(currentStudent, tab);
      if (!featAccess.allowed) {
        setUpgradePrompt({
          isOpen: true,
          featureTitle: FEATURE_TITLES[tab] || featAccess.featureTitle || 'Premium Learning Feature',
          requiredPlan: 'premium',
          reasonMessage:
            featAccess.upgradeMessage ||
            'Upgrade to the ₹99 Premium Plan (365 Days / 1 Year) to unlock this learning module!',
        });
        return;
      }
    }

    if (currentTab === 'public-home' || currentTab === 'dashboard') {
      setSubviewOriginTab(currentTab);
    }

    if (tab !== 'worksheets') {
      setWorksheetsInitialClass(undefined);
      setWorksheetsInitialBoard(undefined);
    }
    if (tab !== 'study-materials' && tab !== 'study-material') {
      setStudyInitialClass(undefined);
      setStudyInitialBoard(undefined);
      setStudyInitialSectionTab(undefined);
      setStudyOpenMasterTemplate(false);
      setStudyInitialPortalView(undefined);
    } else if (subSectionParam === 'master_chapter_student') {
      setStudyInitialSectionTab('chapter_explanation');
      setStudyOpenMasterTemplate(true);
      setStudyInitialPortalView('student');
    } else if (subSectionParam === 'master_chapter_teacher') {
      setStudyInitialSectionTab('chapter_explanation');
      setStudyOpenMasterTemplate(true);
      setStudyInitialPortalView('teacher');
    } else if (subSectionParam) {
      setStudyOpenMasterTemplate(false);
      setStudyInitialPortalView(undefined);
      const subTabMap: Record<string, StudyLibrarySectionTab> = {
        textbooks: 'textbooks',
        chapter_notes: 'chapter_notes',
        textbook_solutions: 'textbook_solutions',
        class_notebook: 'class_notebook',
        word_meanings: 'word_meanings',
        practice_questions: 'practice_questions',
        short_revision: 'short_revision',
        revision_notes: 'short_revision',
        qa_bank: 'qa_bank',
        chapter_test: 'chapter_test',
        model_papers: 'model_papers',
        pyq_papers: 'pyq_papers',
        video_lessons: 'video_lessons',
        math_hub: 'math_hub',
        science_diagrams: 'science_diagrams',
        english_grammar: 'english_grammar',
        scholarship_olympiad: 'scholarship_olympiad',
      };
      if (subTabMap[subSectionParam]) {
        setStudyInitialSectionTab(subTabMap[subSectionParam]);
      }
    } else {
      setStudyOpenMasterTemplate(false);
      setStudyInitialPortalView(undefined);
    }
    if (tab === 'ai-tools') {
      setAiToolsInitialTarget(null);
    }
    if (tab !== 'trilingual-dictionary') {
      setDictionaryInitialQuery(undefined);
    }

    if (subjectParam) {
      setQuizInitialSubject(subjectParam);
    }
    if (levelParam) {
      setQuizInitialLevel(levelParam);
    }
    if (tab === 'core-skills-lab-vedic') {
      setInitialCoreSkillProgram('vedic-maths');
      setCurrentTab('core-skills-lab');
    } else if (tab === 'core-skills-lab-abacus') {
      setInitialCoreSkillProgram('abacus');
      setCurrentTab('core-skills-lab');
    } else if (tab === 'core-skills-lab-phonics') {
      setInitialCoreSkillProgram('phonics');
      setCurrentTab('core-skills-lab');
    } else {
      setCurrentTab(tab === 'study-material' ? 'study-materials' : tab);
    }
    safeScrollToTop();
  };

  const handleHelpSupportNavigation = (action: SupportNavigationAction) => {
    const { id, targetClass, targetBoard } = action;
    if (targetBoard) {
      setPublicBoard(targetBoard);
    }
    if (targetClass) {
      setPublicClass(targetClass);
    }

    switch (id) {
      case 'open_worksheets': {
        setWorksheetsInitialClass(targetClass);
        setWorksheetsInitialBoard(targetBoard);
        setCurrentTab('worksheets');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      case 'open_syllabus': {
        setStudyInitialClass(targetClass);
        setStudyInitialBoard(targetBoard);
        setCurrentTab('study-materials');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      case 'open_all_courses': {
        handleNavigateTab('all-courses');
        return;
      }
      case 'open_quizzes': {
        handleNavigateTab('quizzes');
        return;
      }
      case 'open_scholarship': {
        handleNavigateTab('scholarship');
        return;
      }
      case 'open_tet_ctet': {
        handleNavigateTab('tet-ctet');
        return;
      }
      case 'open_teacher_resources': {
        setActiveLandingPortal('teacher');
        switchRole('teacher');
        setCurrentTab('dashboard');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      case 'open_lesson_planner': {
        setActiveLandingPortal('teacher');
        switchRole('teacher');
        handleNavigateTab('lesson-planner');
        return;
      }
      case 'open_student_portal': {
        setActiveLandingPortal('student');
        switchRole('student');
        setCurrentTab('dashboard');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      case 'open_parent_portal': {
        setActiveLandingPortal('parent');
        handleNavigateTab('parent-zone');
        return;
      }
      case 'open_college_portal': {
        setActiveLandingPortal('school_admin');
        handleNavigateTab('school-college-zone');
        return;
      }
      case 'open_institute_portal': {
        setActiveLandingPortal('institute_admin');
        handleNavigateTab('coaching-zone');
        return;
      }
      case 'open_ai_tools': {
        handleNavigateTab('ai-tools');
        return;
      }
      case 'open_question_paper_generator': {
        setAiToolsInitialTarget({
          studioTab: 'core_10',
          coreTool: 'question_paper_generator',
          teacherToolId: 't_question_paper',
        });
        setCurrentTab('ai-tools');
        safeScrollToTop();
        return;
      }
      case 'open_dictionary': {
        handleNavigateTab('trilingual-dictionary');
        return;
      }
      case 'open_thought_of_the_day': {
        handleNavigateTab('thought-of-the-day');
        return;
      }
      case 'open_stories': {
        handleNavigateTab('stories');
        return;
      }
      case 'open_shivaji': {
        handleNavigateTab('shivaji');
        return;
      }
      case 'open_drawing': {
        handleNavigateTab('drawing');
        return;
      }
      case 'open_puzzles': {
        handleNavigateTab('puzzles');
        return;
      }
      case 'open_sudoku': {
        handleNavigateTab('sudoku');
        return;
      }
      case 'open_cricket': {
        handleNavigateTab('cricket');
        return;
      }
      case 'open_ai_academy': {
        handleNavigateTab('future-skills');
        return;
      }
      case 'open_other_programs': {
        handleNavigateTab('other-programs');
        return;
      }
      case 'open_demo': {
        openDemoWithTab('overview');
        return;
      }
      case 'open_certificates': {
        handleMenuAction('perf-certificates');
        return;
      }
      case 'open_referrals': {
        handleNavigateTab('referrals');
        return;
      }
      case 'open_profile': {
        handleMenuAction('acc-profile');
        return;
      }
      case 'open_plans': {
        openMembershipWithPlan(
          'premium',
          targetClass || currentStudent?.classLevel || publicClass,
          targetBoard || (currentStudent ? activeBoard : publicBoard)
        );
        return;
      }
      case 'open_login': {
        const portal = action.targetPortal;
        if (portal === 'teacher') openAuthModalWithTab('teacher', 'teacher');
        else if (portal === 'parent') openAuthModalWithTab('parent', 'parent');
        else if (portal === 'college') openAuthModalWithTab('school_admin', 'school_admin');
        else if (portal === 'institute') openAuthModalWithTab('institute_admin', 'institute_admin');
        else openAuthModalWithTab('login', 'student');
        return;
      }
      case 'open_teacher_login': {
        openAuthModalWithTab('teacher', 'teacher');
        return;
      }
      case 'open_register': {
        const portal = action.targetPortal;
        const regRole: PortalRegisterRole =
          portal === 'teacher'
            ? 'teacher'
            : portal === 'parent'
            ? 'parent'
            : portal === 'college'
            ? 'school_admin'
            : portal === 'institute'
            ? 'institute_admin'
            : 'student';
        openAuthModalWithTab('register', regRole);
        return;
      }
      case 'open_password_reset': {
        const portal = action.targetPortal;
        const resetRole: PortalRegisterRole =
          portal === 'teacher'
            ? 'teacher'
            : portal === 'parent'
            ? 'parent'
            : portal === 'college'
            ? 'school_admin'
            : portal === 'institute'
            ? 'institute_admin'
            : 'student';
        openAuthModalWithTab('forgot', resetRole);
        return;
      }
      case 'open_dashboard':
      default: {
        setHomeScrollTarget('home-overview');
        setCurrentTab(currentStudent ? 'dashboard' : 'public-home');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
    }
  };

  const handleMenuAction = (actionId: NavSubActionId) => {
    setActiveSubActionId(actionId);
    const isSignedInLearner = Boolean(isLearningPortal && currentStudent);

    switch (actionId) {
      // SECTION 1: HOME DASHBOARD
      case 'home-overview':
      case 'home-how-it-works':
      case 'home-why-choose-us':
      case 'home-portals': {
        setDashboardMainSection('home');
        setHomeScrollTarget('home-overview');
        setCurrentTab('dashboard');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      // SECTION 2: COURSES (Dedicated Courses Directory Page)
      case 'course-all': {
        handleNavigateTab('all-courses');
        return;
      }
      case 'course-maharashtra':
      case 'course-cbse':
      case 'course-icse': {
        const targetBoard: EducationBoard =
          actionId === 'course-cbse'
            ? 'CBSE'
            : actionId === 'course-icse'
            ? 'ICSE'
            : 'Maharashtra';
        setPublicBoard(targetBoard);
        handleNavigateTab('all-courses');
        return;
      }

      // SECTION 3: SPECIAL LEARNING (Dedicated Enrichment Studio Pages)
      case 'sl-scholarship': {
        handleNavigateTab('scholarship');
        return;
      }
      case 'sl-tet-ctet': {
        handleNavigateTab('tet-ctet');
        return;
      }
      case 'sl-drawing': {
        handleNavigateTab('drawing');
        return;
      }
      case 'sl-stories':
      case 'sl-moral': {
        handleNavigateTab('stories');
        return;
      }
      case 'sl-shivaji': {
        handleNavigateTab('shivaji');
        return;
      }
      case 'sl-gk': {
        handleNavigateTab('cricket');
        return;
      }
      case 'sl-ai-academy': {
        handleNavigateTab('future-skills');
        return;
      }
      case 'sl-ai-tools': {
        handleNavigateTab('ai-tools');
        return;
      }
      case 'sl-document-studio': {
        setDocStudioInitialTab('images');
        handleNavigateTab('document-studio');
        return;
      }
      case 'sl-qr-barcode': {
        setDocStudioInitialTab('qr_barcode');
        handleNavigateTab('qr-barcode-centre');
        return;
      }
      case 'sl-core-skills-lab': {
        setInitialCoreSkillProgram('vedic-maths');
        handleNavigateTab('core-skills-lab');
        return;
      }
      case 'sl-trilingual-dictionary': {
        handleNavigateTab('trilingual-dictionary');
        return;
      }
      case 'sl-thought-of-the-day': {
        handleNavigateTab('thought-of-the-day');
        return;
      }
      case 'sl-daily-learning-corner': {
        handleNavigateTab('daily-learning-corner');
        return;
      }
      case 'sl-math-formula-library': {
        handleNavigateTab('math-formula-library');
        return;
      }
      case 'sl-grammar-centre': {
        handleNavigateTab('grammar-centre');
        return;
      }
      case 'sl-essay-writing-centre': {
        handleNavigateTab('essay-writing-centre');
        return;
      }
      case 'sl-subject-improvement': {
        handleNavigateTab('subject-improvement');
        return;
      }
      case 'sl-additional-curriculum': {
        openAdditionalCurriculum({
          board: currentStudent ? activeBoard : publicBoard,
          classLevel: currentStudent?.classLevel || publicClass,
          medium: (currentStudent?.medium as InstructionMedium | undefined) || 'English',
        });
        return;
      }
      case 'sl-creative':
      case 'sl-programs': {
        handleNavigateTab('other-programs');
        return;
      }

      // SECTION 4: STUDY MATERIAL (100% Free Study Material Library for Visitors, Students & Teachers)
      case 'sm-textbook-learning':
      case 'sm-notes':
      case 'sm-textbook-solutions':
      case 'sm-class-notebook':
      case 'sm-summaries':
      case 'sm-question-banks':
      case 'sm-worksheets':
      case 'sm-pdfs':
      case 'sm-guides':
      case 'sm-special-hubs':
      case 'sm-important-questions':
      case 'sm-printable-centre': {
        if (actionId === 'sm-printable-centre') {
          handleNavigateTab('printable-centre');
          return;
        }
        if (actionId === 'sm-worksheets') {
          handleNavigateTab('worksheets');
          return;
        }
        const tabMap: Record<string, StudyLibrarySectionTab> = {
          'sm-textbook-learning': 'textbooks',
          'sm-notes': 'chapter_notes',
          'sm-textbook-solutions': 'textbook_solutions',
          'sm-class-notebook': 'class_notebook',
          'sm-summaries': 'short_revision',
          'sm-question-banks': 'qa_bank',
          'sm-important-questions': 'qa_bank',
          'sm-pdfs': 'model_papers',
          'sm-guides': 'chapter_test',
          'sm-special-hubs': 'math_hub',
        };
        setStudyInitialSectionTab(tabMap[actionId] || 'textbooks');
        setCurrentTab('study-materials');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      // SECTION 5: PRACTICE ZONE (Maths, English, Science, Reasoning, Brain Puzzles, Sudoku, Vocabulary, Memory Games)
      case 'pz-games': {
        handleNavigateTab('educational-games');
        return;
      }
      case 'pz-puzzles':
      case 'pz-memory': {
        handleNavigateTab('puzzles');
        return;
      }
      case 'pz-sudoku': {
        handleNavigateTab('sudoku');
        return;
      }
      case 'pz-worksheets': {
        handleNavigateTab('worksheets');
        return;
      }
      case 'pz-maths': {
        handleNavigateTab('quizzes', 'Mathematics');
        return;
      }
      case 'pz-english':
      case 'pz-vocabulary': {
        handleNavigateTab('quizzes', 'English');
        return;
      }
      case 'pz-science': {
        handleNavigateTab('quizzes', 'Science');
        return;
      }
      case 'pz-reasoning':
      case 'pz-mcq':
      case 'pz-chapter':
      case 'pz-daily': {
        handleNavigateTab('quizzes');
        return;
      }

      // SECTION 6: EXAM ZONE (Chapter Tests, Subject Tests, Full Syllabus, Scholarship Mocks, Competitive, Timed)
      case 'ez-mock-tests': {
        handleNavigateTab('scholarship');
        return;
      }
      case 'ez-tet-ctet': {
        handleNavigateTab('tet-ctet');
        return;
      }
      case 'ez-chapter-tests':
      case 'ez-subject-tests':
      case 'ez-full-syllabus':
      case 'ez-competitive':
      case 'ez-timed':
      case 'ez-model-papers':
      case 'ez-exam-practice': {
        setExplorerZone('exam-zone');
        setExplorerSubFocus(actionId);
        setCurrentTab('explore-zone');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      // SECTION 7: PERFORMANCE (Personal Test Results, Marks, Accuracy, Courses, Certificates, Achievements)
      case 'perf-certificates': {
        if (isSignedInLearner) {
          handleNavigateTab('certificates');
          return;
        }
        setExplorerZone('performance');
        setExplorerSubFocus(actionId);
        setCurrentTab('explore-zone');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      case 'perf-tracking':
      case 'perf-results':
      case 'perf-marks':
      case 'perf-analysis': {
        setExplorerZone('performance');
        setExplorerSubFocus(actionId);
        setCurrentTab('explore-zone');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      // SECTION 8: PLANS & PRICING (Free, Maharashtra, CBSE, ICSE, Special, Purchased Content)
      case 'plan-free':
      case 'plan-maharashtra':
      case 'plan-cbse':
      case 'plan-icse':
      case 'plan-special':
      case 'plan-purchased': {
        if (actionId === 'plan-cbse') setPublicBoard('CBSE');
        else if (actionId === 'plan-icse') setPublicBoard('ICSE');
        else if (actionId === 'plan-maharashtra') setPublicBoard('Maharashtra');
        setExplorerZone('plans');
        setExplorerSubFocus(actionId);
        setCurrentTab('explore-zone');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      // SECTION 9: MY ACCOUNT (Profile, Personal Info, Purchases, Courses, Refer & Earn, Settings, Password, Help & Support)
      case 'acc-referrals': {
        handleNavigateTab('referrals');
        return;
      }
      case 'acc-support': {
        handleNavigateTab('help-support');
        return;
      }
      case 'acc-register': {
        openAuthModalWithTab('register');
        return;
      }
      case 'acc-profile':
      case 'acc-purchases':
      case 'acc-classes':
      case 'acc-settings':
      case 'acc-login':
      case 'acc-subscription': {
        if (isSignedInLearner) {
          handleNavigateTab('profile');
        } else {
          openAuthModalWithTab(activeRole === 'teacher' ? 'teacher' : 'login');
        }
        return;
      }
    }
  };

  const getActiveMenuId = (): MainMenuId => {
    if (currentTab === 'explore-zone') {
      if (explorerZone === 'study-material') return 'study-material';
      if (explorerZone === 'practice-zone') return 'practice-zone';
      if (explorerZone === 'exam-zone') return 'exam-zone';
      if (explorerZone === 'performance') return 'performance';
      if (explorerZone === 'plans') return 'plans';
    }
    if (currentTab === 'all-courses') return 'courses';
    if (
      currentTab === 'scholarship' ||
      currentTab === 'tet-ctet' ||
      currentTab === 'drawing' ||
      currentTab === 'stories' ||
      currentTab === 'shivaji' ||
      currentTab === 'cricket' ||
      currentTab === 'puzzles' ||
      currentTab === 'sudoku' ||
      currentTab === 'future-skills' ||
      currentTab === 'ai-academy' ||
      currentTab === 'ai-tools' ||
      currentTab === 'snapsolve' ||
      currentTab === 'document-studio' ||
      currentTab === 'qr-barcode-centre' ||
      currentTab === 'core-skills-lab' ||
      currentTab === 'trilingual-dictionary' ||
      currentTab === 'thought-of-the-day' ||
      currentTab === 'daily-learning-corner' ||
      currentTab === 'math-formula-library' ||
      currentTab === 'grammar-centre' ||
      currentTab === 'essay-writing-centre' ||
      currentTab === 'subject-improvement' ||
      currentTab === 'other-programs'
    ) {
      return 'special-learning';
    }
    if (currentTab === 'study-materials') return 'study-material';
    if (currentTab === 'worksheets' || currentTab === 'quizzes') {
      return 'practice-zone';
    }
    if (currentTab === 'certificates' || currentTab === 'leaderboard') return 'performance';
    if (
      currentTab === 'profile' ||
      currentTab === 'account' ||
      currentTab === 'subscription' ||
      currentTab === 'referrals'
    ) {
      return 'account';
    }
    if ((currentTab === 'dashboard' || currentTab === 'public-home') && homeScrollTarget === 'courses-section') {
      return 'courses';
    }
    if ((currentTab === 'dashboard' || currentTab === 'public-home') && homeScrollTarget === 'plans-pricing') {
      return 'plans';
    }
    if (currentTab === 'dashboard' || currentTab === 'public-home') {
      return dashboardMainSection;
    }
    return 'home';
  };

  const handleOpenRolePanel = (
    panel: 'student' | 'teacher' | 'admin',
    intent: 'login' | 'register' = 'login'
  ) => {
    if (panel === 'admin') {
      if (currentUser?.role === 'admin') {
        switchRole('admin');
        setCurrentTab('admin');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      openAuthModalWithTab('admin', 'student');
      return;
    }

    if (panel === 'teacher') {
      if (currentStudent && currentStudent.accountRole === 'teacher' && intent === 'login') {
        switchRole('teacher');
        setCurrentTab('teacher-dashboard');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      openAuthModalWithTab(intent === 'register' ? 'register' : 'teacher', 'teacher');
      return;
    }

    if (activeRole !== 'student') {
      switchRole('student');
    }
    if (currentStudent && currentStudent.accountRole !== 'teacher' && intent === 'login') {
      setCurrentTab('dashboard');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    openAuthModalWithTab(intent === 'register' ? 'register' : 'login', 'student');
  };

  const handleOpenPortalLanding = (portalRole: Exclude<PortalRole, 'admin'>) => {
    setSubviewOriginTab('dashboard');
    setActiveLandingPortal(portalRole);
    setActivePortalWorkspace(portalRole);

    if (portalRole === 'student') {
      if (!currentUser && activeRole !== 'student') {
        switchRole('student');
      } else if (currentStudent && currentStudent.accountRole !== 'teacher' && activeRole !== 'student') {
        switchRole('student');
      }
      setStudentSidebarId('dashboard');
      setCurrentTab('dashboard');
      safeScrollToTop();
      return;
    }

    if (portalRole === 'teacher') {
      if (!currentUser && activeRole !== 'teacher') {
        switchRole('teacher');
      } else if (currentStudent && currentStudent.accountRole === 'teacher' && activeRole !== 'teacher') {
        switchRole('teacher');
      }
      setTeacherSidebarId('dashboard');
      setCurrentTab('dashboard');
      safeScrollToTop();
      return;
    }

    if (portalRole === 'parent') {
      if (!currentUser && activeRole !== 'parent') {
        switchRole('parent');
      }
      setParentSidebarId('dashboard');
      setCurrentTab('parent-zone');
      safeScrollToTop();
      return;
    }

    if (portalRole === 'school') {
      if (!currentUser && activeRole !== 'school_admin') {
        switchRole('school_admin');
      }
      setSchoolPortalSidebarId('dashboard');
      setCurrentTab('school-portal-zone');
      safeScrollToTop();
      return;
    }

    if (portalRole === 'school_admin') {
      if (!currentUser && activeRole !== 'school_admin') {
        switchRole('school_admin');
      }
      setSchoolSidebarId('dashboard');
      setCurrentTab('school-college-zone');
      safeScrollToTop();
      return;
    }

    if (!currentUser && activeRole !== 'institute_admin') {
      switchRole('institute_admin');
    }
    setInstituteSidebarId('dashboard');
    setCurrentTab('coaching-zone');
    safeScrollToTop();
  };

  const handlePortalLogout = async () => {
    stopPlatformAudioIfLoaded();
    if (currentStudent || currentUser) {
      await logout();
    } else if (activeRole !== 'student') {
      switchRole('student');
    }
    setStudentSidebarId('dashboard');
    setTeacherSidebarId('dashboard');
    setParentSidebarId('dashboard');
    setSchoolSidebarId('dashboard');
    setSchoolPortalSidebarId('dashboard');
    setInstituteSidebarId('dashboard');
    setCurrentTab('public-home');
    safeScrollToTop();
  };

  const handlePortalSidebarSelect = (menuId: string) => {
    stopPlatformAudioIfLoaded();
    if (activePortalWorkspace === 'student') {
      setStudentSidebarId(menuId);
      if (menuId === 'worksheets') {
        handleNavigateTab('worksheets');
        return;
      }
      if (menuId === 'practice-centre') setStudentPracticeModule('quizzes');
      if (menuId === 'ai-learning-zone') setStudentAIModule('ai-tools');
      if (menuId === 'daily-learning') setStudentDailyModule('daily-activity');
      setCurrentTab('dashboard');
      safeScrollToTop();
      return;
    }
    if (activePortalWorkspace === 'teacher') {
      setTeacherSidebarId(menuId);
      if (menuId === 'worksheets') {
        handleNavigateTab('worksheets');
        return;
      }
      setCurrentTab('dashboard');
      safeScrollToTop();
      return;
    }
    if (activePortalWorkspace === 'parent') {
      setParentSidebarId(menuId);
      setCurrentTab('parent-zone');
      safeScrollToTop();
      return;
    }
    if (activePortalWorkspace === 'school') {
      setSchoolPortalSidebarId(menuId);
      setCurrentTab('school-portal-zone');
      safeScrollToTop();
      return;
    }
    if (activePortalWorkspace === 'school_admin') {
      setSchoolSidebarId(menuId);
      setCurrentTab('school-college-zone');
      safeScrollToTop();
      return;
    }
    if (activePortalWorkspace === 'institute_admin') {
      setInstituteSidebarId(menuId);
      setCurrentTab('coaching-zone');
      safeScrollToTop();
    }
  };

  const getActivePortalMenuId = (): string => {
    if (activePortalWorkspace === 'parent') return parentSidebarId;
    if (activePortalWorkspace === 'school') return schoolPortalSidebarId;
    if (activePortalWorkspace === 'school_admin') return schoolSidebarId;
    if (activePortalWorkspace === 'institute_admin') return instituteSidebarId;
    if (activePortalWorkspace === 'teacher') {
      if (currentTab === 'dashboard' || currentTab === 'portal-landing') return teacherSidebarId;
      if (currentTab === 'teacher-dashboard') return teacherSidebarId === 'dashboard' ? 'my-classes' : teacherSidebarId;
      if (currentTab === 'lesson-planner') return 'lesson-planner';
      if (currentTab === 'worksheets') return 'worksheets';
      if (currentTab === 'quizzes' || currentTab === 'tet-ctet') return 'quiz-creator';
      if (currentTab === 'study-materials' || currentTab === 'math-formula-library' || currentTab === 'grammar-centre' || currentTab === 'essay-writing-centre' || currentTab === 'additional-curriculum' || currentTab === 'trilingual-dictionary' || currentTab === 'thought-of-the-day') return 'teaching-resources';
      if (currentTab === 'ai-tools' || currentTab === 'snapsolve') return 'teacher-ai-tools';
      if (currentTab === 'document-studio' || currentTab === 'qr-barcode-centre' || currentTab === 'printable-centre' || currentTab === 'certificates') return 'professional-studio';
      if (currentTab === 'daily-activity-zone') return 'daily-activity-zone';
      if (currentTab === 'core-skills-lab') return 'teaching-tools';
      if (currentTab === 'help-support' || currentTab === 'faqs' || currentTab === 'about' || currentTab === 'contact' || currentTab === 'grievance' || currentTab === 'terms' || currentTab === 'privacy' || currentTab === 'refund' || currentTab === 'disclaimer') return 'help-support';
      return teacherSidebarId;
    }
    // Student portal
    if (currentTab === 'dashboard' || currentTab === 'portal-landing') return studentSidebarId;
    if (currentTab === 'study-materials') {
      return studyOpenMasterTemplate ? 'digital-classroom' : 'my-subjects';
    }
    if (currentTab === 'worksheets') return 'worksheets';
    if (
      currentTab === 'quizzes' ||
      currentTab === 'scholarship' ||
      currentTab === 'puzzles' ||
      currentTab === 'sudoku' ||
      currentTab === 'grammar-centre' ||
      currentTab === 'essay-writing-centre' ||
      currentTab === 'math-formula-library' ||
      currentTab === 'subject-improvement' ||
      currentTab === 'educational-games' ||
      currentTab === 'core-skills-lab' ||
      currentTab === 'additional-curriculum' ||
      currentTab === 'all-courses'
    ) {
      return 'practice-centre';
    }
    if (
      currentTab === 'ai-tools' ||
      currentTab === 'snapsolve' ||
      currentTab === 'document-studio' ||
      currentTab === 'qr-barcode-centre' ||
      currentTab === 'future-skills' ||
      currentTab === 'ai-academy' ||
      currentTab === 'printable-centre'
    ) {
      return 'ai-learning-zone';
    }
    if (currentTab === 'daily-activity-zone') {
      return 'daily-activity-zone';
    }
    if (
      currentTab === 'daily-learning-corner' ||
      currentTab === 'trilingual-dictionary' ||
      currentTab === 'thought-of-the-day' ||
      currentTab === 'stories' ||
      currentTab === 'shivaji' ||
      currentTab === 'drawing' ||
      currentTab === 'cricket' ||
      currentTab === 'other-programs'
    ) {
      return 'daily-learning';
    }
    if (currentTab === 'profile' || currentTab === 'account' || currentTab === 'subscription') {
      return 'my-progress';
    }
    if (currentTab === 'certificates' || currentTab === 'leaderboard' || currentTab === 'referrals') {
      return 'rewards';
    }
    if (
      currentTab === 'help-support' ||
      currentTab === 'faqs' ||
      currentTab === 'about' ||
      currentTab === 'contact' ||
      currentTab === 'grievance' ||
      currentTab === 'terms' ||
      currentTab === 'privacy' ||
      currentTab === 'refund' ||
      currentTab === 'disclaimer'
    ) {
      return 'help-support';
    }
    return studentSidebarId;
  };

  const planInfo = getStudentPlanInfo(currentStudent, undefined, currentStudent?.classLevel, activeBoard);
  const isPremiumActive = planInfo.effectivePlan === 'premium' || planInfo.effectivePlan === 'basic';
  const isPublicHomepageView = currentTab === 'public-home';
  const isAdminWorkspace =
    currentTab === 'admin' || (activeRole === 'admin' && currentUser?.role === 'admin');
  const isStandalonePublicSubpage =
    !currentStudent &&
    !currentUser &&
    [
      'demo',
      'explore-zone',
      'grievance',
      'terms',
      'privacy',
      'refund',
      'disclaimer',
      'about',
      'contact',
      'faqs',
    ].includes(currentTab) &&
    subviewOriginTab === 'public-home';
  const usePortalShell =
    !isPublicHomepageView && !isAdminWorkspace && !isStandalonePublicSubpage;

  const effectivePortalBoard = currentStudent ? activeBoard : publicBoard;
  const effectivePortalClass: ClassLevel =
    currentStudent &&
    currentStudent.accountRole !== 'teacher' &&
    isKgClassLevel(currentStudent.primaryClassLevel || currentStudent.classLevel)
      ? (currentStudent.primaryClassLevel || currentStudent.classLevel)
      : currentStudent?.classLevel || publicClass;
  const effectivePortalMedium = (currentStudent?.medium as InstructionMedium | undefined) || 'English';

  const portalShellUserTitle = (() => {
    if (currentStudent) return currentStudent.name;
    if (currentUser?.displayName) return currentUser.displayName;
    if (activePortalWorkspace === 'teacher') return 'Educator Preview';
    if (activePortalWorkspace === 'parent') return 'Parent Preview';
    if (activePortalWorkspace === 'school_admin') return 'Campus Admin';
    if (activePortalWorkspace === 'institute_admin') return 'Institute Preview';
    return 'Guest Learner';
  })();

  const portalShellUserSubtitle = (() => {
    if (activePortalWorkspace === 'teacher') {
      return currentStudent?.accountRole === 'teacher'
        ? `${getKgClassDisplayLabel(effectivePortalClass)} • ${getBoardShortLabel(effectivePortalBoard)}`
        : 'Teacher Preview';
    }
    if (activePortalWorkspace === 'parent') {
      return currentUser ? 'Parent Account' : 'Parent Preview';
    }
    if (activePortalWorkspace === 'school_admin') {
      return currentUser ? 'Campus Principal / Admin' : 'School & College Preview';
    }
    if (activePortalWorkspace === 'institute_admin') {
      return currentUser ? 'Director / Academy Admin' : '18 Skill Programs';
    }
    return `${getKgClassDisplayLabel(effectivePortalClass)} • ${getBoardShortLabel(effectivePortalBoard)}`;
  })();

  const portalShellAuthenticated = Boolean(currentStudent || currentUser);

  return (
    <div
      className={`flex flex-col font-sans ${
        isPublicHomepageView
          ? 'min-h-screen bg-[#e0f2fe] text-slate-900'
          : 'min-h-screen bg-[#e9f2fe] text-slate-900'
      }`}
    >
      {/* Legacy Header only on unauthenticated standalone public subpages */}
      {isStandalonePublicSubpage && (
        <Header
          currentTab={currentTab}
          setCurrentTab={(tab) => handleNavigateTab(tab)}
          onMenuAction={handleMenuAction}
          onSelectMainSection={handleSelectDashboardSection}
          activeMenuId={getActiveMenuId()}
          onOpenAuth={(defaultTab) => openAuthModalWithTab(defaultTab || 'login')}
          onOpenPanel={handleOpenRolePanel}
          onOpenPortalLanding={handleOpenPortalLanding}
          activeLandingPortal={currentTab === 'portal-landing' ? activeLandingPortal : undefined}
          onOpenMembership={(targetClass, targetBoard, showAllPlans) =>
            openMembershipWithPlan('premium', targetClass, targetBoard, 'BOARD_CLASS', Boolean(showAllPlans))
          }
          viewMode={viewMode}
          onToggleViewMode={() =>
            setViewMode((prev) => (prev === 'desktop' ? 'auto' : 'desktop'))
          }
        />
      )}

      {/* Global System Banners (when outside PortalShell or standalone subpages) */}
      {!isPublicHomepageView && (sessionSecurityNotice || (!dismissedConnBanner && (firebaseConnectionStatus === 'offline' || firebaseConnectionStatus === 'error' || firebaseConnectionStatus === 'reconnecting'))) && (
        <div className="max-w-[1600px] w-full mx-auto px-4 pt-3 space-y-2">
          {sessionSecurityNotice && (
            <div className="rounded-2xl bg-rose-50 border-2 border-rose-300 p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-xl bg-rose-100 text-rose-700 shrink-0">
                  <ShieldAlert className="w-5 h-5" />
                </div>
                <div className="space-y-0.5">
                  <p className="text-xs font-black uppercase tracking-wider text-rose-900">
                    Single-Device Session Notice
                  </p>
                  <p className="text-xs sm:text-sm font-bold text-rose-800 leading-snug">
                    {sessionSecurityNotice}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                <button
                  type="button"
                  onClick={() => {
                    clearSessionSecurityNotice();
                    openAuthModalWithTab(activeRole === 'teacher' ? 'teacher' : 'login');
                  }}
                  className="px-4 py-2 rounded-xl bg-rose-700 hover:bg-rose-800 text-white font-black text-xs cursor-pointer transition-colors"
                >
                  Sign In Again
                </button>
                <button
                  type="button"
                  aria-label="Dismiss session notice"
                  onClick={clearSessionSecurityNotice}
                  className="p-2 rounded-xl text-rose-700 hover:bg-rose-100 cursor-pointer transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {!dismissedConnBanner &&
            (firebaseConnectionStatus === 'offline' ||
              firebaseConnectionStatus === 'error' ||
              firebaseConnectionStatus === 'reconnecting') && (
              <div
                role="status"
                data-testid="firebase-connection-banner"
                className={`rounded-2xl border p-3.5 sm:p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  firebaseConnectionStatus === 'reconnecting'
                    ? 'bg-sky-50 border-sky-200 text-sky-950'
                    : 'bg-amber-50 border-amber-300 text-amber-950'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`p-2 rounded-xl shrink-0 ${
                      firebaseConnectionStatus === 'reconnecting'
                        ? 'bg-sky-100 text-sky-700'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {firebaseConnectionStatus === 'reconnecting' ? (
                      <RefreshCw className="w-4 h-4 animate-spin" />
                    ) : (
                      <WifiOff className="w-4 h-4" />
                    )}
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-xs font-black uppercase tracking-wider">
                      {firebaseConnectionStatus === 'reconnecting'
                        ? 'Reconnecting to Cloud Sync...'
                        : 'Cloud Connection Notice'}
                    </p>
                    <p className="text-xs sm:text-sm font-medium leading-snug">
                      {firebaseConnectionError ||
                        'Live cloud synchronization is temporarily unavailable. Saved study materials remain active and will sync automatically when online.'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                  <button
                    type="button"
                    disabled={isFirebaseReconnecting}
                    onClick={() => void retryFirebaseConnection()}
                    className="px-3.5 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 disabled:opacity-60 text-white font-extrabold text-xs inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isFirebaseReconnecting ? 'animate-spin' : ''}`} />
                    <span>{isFirebaseReconnecting ? 'Connecting...' : 'Retry Sync'}</span>
                  </button>
                  <button
                    type="button"
                    aria-label="Dismiss connection notice"
                    onClick={() => setDismissedConnBanner(true)}
                    className="p-1.5 rounded-xl hover:bg-black/5 cursor-pointer transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
        </div>
      )}

      {/* Main Content Arena */}
      <div className="w-full p-0 m-0 flex-1 flex flex-col">
        <AppErrorBoundary
          resetKey={`${currentTab}_${activePortalWorkspace}_${studentSidebarId}_${teacherSidebarId}_${parentSidebarId}_${schoolSidebarId}_${instituteSidebarId}`}
          onResetToHome={returnToOriginTab}
        >
        <Suspense
          fallback={
            <PortalLoadingCard
              onReturnHome={
                currentTab !== 'dashboard' && currentTab !== 'public-home'
                  ? returnToOriginTab
                  : undefined
              }
            />
          }
        >
          {(() => {
            const showPortalSubpageBackStrip =
              usePortalShell &&
              [
                'worksheets',
                'quizzes',
                'tet-ctet',
                'scholarship',
                'certificates',
                'leaderboard',
                'referrals',
                'help-support',
                'faqs',
                'about',
                'contact',
                'grievance',
                'terms',
                'privacy',
                'refund',
                'disclaimer',
                'demo',
                'drawing',
                'stories',
                'shivaji',
                'cricket',
                'puzzles',
                'sudoku',
                'future-skills',
                'ai-academy',
              ].includes(currentTab);

            const workspaceContent = (
              currentTab === 'demo' ? (
            <DemoSectionView
              onUpgradeClick={() => openMembershipWithPlan('premium', publicClass, publicBoard)}
              onRegisterClick={() => openAuthModalWithTab('register')}
              onSignInClick={() => openAuthModalWithTab('login')}
              isAuthenticated={Boolean(currentStudent)}
              initialBoard={currentStudent ? activeBoard : publicBoard}
              initialClass={currentStudent ? currentStudent.classLevel : publicClass}
              initialInteractiveTab={demoInitialTab}
              onBoardSelectionChange={setPublicBoard}
              onClassSelectionChange={setPublicClass}
            />
          ) : currentTab === 'explore-zone' ? (
            <PublicZoneExplorerView
              zone={explorerZone}
              subFocus={explorerSubFocus}
              selectedBoard={currentStudent ? activeBoard : publicBoard}
              selectedClass={currentStudent ? currentStudent.classLevel : publicClass}
              onSelectBoard={setPublicBoard}
              onSelectClass={setPublicClass}
              onOpenDemo={(demoTab) => openDemoWithTab(demoTab || 'overview')}
              onOpenAuth={(tab) => openAuthModalWithTab(tab)}
              onOpenMembership={(targetClass, targetBoard, planSku) =>
                openMembershipWithPlan('premium', targetClass, targetBoard, planSku)
              }
              onNavigateTab={handleNavigateTab}
              onBackHome={() => {
                setHomeScrollTarget('home-overview');
                setCurrentTab('dashboard');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          ) : currentTab === 'public-home' ? (
            <PublicLandingHomepage
              onOpenPortal={handleOpenPortalLanding}
              onNavigateTab={(tab, subSection) => {
                if (tab === 'study-materials' && subSection) {
                  setStudyInitialSectionTab(subSection as StudyLibrarySectionTab);
                  handleNavigateTab('study-materials');
                  return;
                }
                if (tab === 'explore-zone' && subSection === 'exam-zone') {
                  setExplorerZone('exam-zone');
                  setExplorerSubFocus('ez-mock-tests');
                  setCurrentTab('explore-zone');
                  safeScrollToTop();
                  return;
                }
                if (tab === 'explore-zone' && subSection === 'performance') {
                  setExplorerZone('performance');
                  setExplorerSubFocus('perf-tracking');
                  setCurrentTab('explore-zone');
                  safeScrollToTop();
                  return;
                }
                if (tab === 'demo' && subSection === 'live-quiz') {
                  openDemoWithTab('live-quiz');
                  return;
                }
                if (tab === 'certificates' && !currentStudent) {
                  setExplorerZone('performance');
                  setExplorerSubFocus('perf-certificates');
                  setCurrentTab('explore-zone');
                  safeScrollToTop();
                  return;
                }
                handleNavigateTab(tab);
              }}
              onOpenAuth={(defaultTab, regRole) =>
                openAuthModalWithTab(defaultTab, regRole || 'student')
              }
              isAuthenticated={Boolean(currentStudent || currentUser)}
              currentUserName={currentStudent?.name || currentUser?.displayName}
              onOpenMyDashboard={() => {
                if (activeRole === 'parent') setCurrentTab('parent-zone');
                else if (activeRole === 'school_admin') setCurrentTab('school-college-zone');
                else if (activeRole === 'institute_admin') setCurrentTab('coaching-zone');
                else if (activeRole === 'admin' && currentUser?.role === 'admin') setCurrentTab('admin');
                else setCurrentTab('dashboard');
                safeScrollToTop();
              }}
            />
          ) : currentTab === 'referrals' ? (
            <ReferralHubView
              currentUserId={currentStudent?.id || ''}
              userName={currentStudent?.name || ''}
              userEmail={currentStudent?.email || ''}
              userMobile={currentStudent?.mobile || ''}
              initialRole={isTeacherPortal ? 'teacher' : 'student'}
              isAuthenticated={Boolean(currentStudent)}
              onRequestAuth={(tab) => openAuthModalWithTab(tab || 'login')}
              onNavigateUpgrade={() => openMembershipWithPlan('premium')}
            />
          ) : currentTab === 'help-support' ? (
          <HelpSupportView
            onNavigateTab={(t) => handleNavigateTab(t)}
            onOpenMembership={() => openMembershipWithPlan('premium')}
          />
        ) : currentTab === 'grievance' ? (
          <GrievanceRedressalView onNavigateTab={(t) => handleNavigateTab(t)} />
        ) : currentTab === 'terms' ? (
          <TermsAndPrivacyView initialTab="terms" onNavigateTab={(t) => handleNavigateTab(t)} />
        ) : currentTab === 'privacy' ? (
          <TermsAndPrivacyView initialTab="privacy" onNavigateTab={(t) => handleNavigateTab(t)} />
        ) : currentTab === 'refund' ? (
          <TermsAndPrivacyView initialTab="refund" onNavigateTab={(t) => handleNavigateTab(t)} />
        ) : currentTab === 'disclaimer' ? (
          <TermsAndPrivacyView initialTab="disclaimer" onNavigateTab={(t) => handleNavigateTab(t)} />
        ) : currentTab === 'about' ? (
          <AboutUsView
            onNavigateTab={(t) => handleNavigateTab(t)}
            onOpenMembership={() => openMembershipWithPlan('premium')}
          />
        ) : currentTab === 'contact' ? (
          <ContactUsView onNavigateTab={(t) => handleNavigateTab(t)} />
        ) : currentTab === 'faqs' ? (
          <FaqsView
            onNavigateTab={(t) => handleNavigateTab(t)}
            onOpenMembership={() => openMembershipWithPlan('premium')}
          />
          ) : currentTab === 'all-courses' ? (
            <AllCoursesExplorerView
              selectedBoard={publicBoard}
              selectedClass={publicClass}
              onSelectBoard={setPublicBoard}
              onSelectClass={setPublicClass}
              onOpenSubjectPractice={(board, cls, subj, mode, studyTab) => {
                setPublicBoard(board);
                setPublicClass(cls);
                if (mode === 'worksheets') {
                  setWorksheetsInitialBoard(board);
                  setWorksheetsInitialClass(cls);
                  setQuizInitialSubject(subj);
                  setCurrentTab('worksheets');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                  return;
                }
                if (mode === 'study-materials') {
                  setStudyInitialBoard(board);
                  setStudyInitialClass(cls);
                  setQuizInitialSubject(subj);
                  setStudyInitialSectionTab(studyTab || 'textbooks');
                  setCurrentTab('study-materials');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                  return;
                }
                if (currentStudent) {
                  handleNavigateTab(mode, subj);
                } else {
                  openDemoWithTab(mode === 'quizzes' ? 'live-quiz' : 'live-curriculum');
                }
              }}
              onOpenMembership={(targetClass, targetBoard) =>
                openMembershipWithPlan('premium', targetClass, targetBoard)
              }
              onNavigateTab={handleNavigateTab}
              onOpenAdditionalCurriculum={openAdditionalCurriculum}
              onBackHome={returnToOriginTab}
            />
          ) : currentTab === 'other-programs' ? (
            <OtherProgramsView
              onNavigateStudio={(targetTab) => handleNavigateTab(targetTab)}
              onBackHome={returnToOriginTab}
            />
          ) : currentTab === 'portal-landing' ? (
            activePortalWorkspace === 'teacher' ? (
              <TeacherPortalHome
                onOpenSidebarSection={handlePortalSidebarSelect}
                onNavigateTab={handleNavigateTab}
                onOpenAuth={() => openAuthModalWithTab('teacher', 'teacher')}
                onOpenMembership={openAllSubscriptionPlans}
                onSwitchToStudentView={() => {
                  setCurrentTab('dashboard-student-preview');
                  safeScrollToTop();
                }}
              />
            ) : (
              <StudentPortalHome
                selectedBoard={effectivePortalBoard}
                selectedClass={effectivePortalClass}
                onSelectBoard={setPublicBoard}
                onSelectClass={setPublicClass}
                onOpenSidebarSection={handlePortalSidebarSelect}
                onNavigateTab={handleNavigateTab}
                onOpenMembership={(tc, tb) =>
                  openMembershipWithPlan('premium', tc, tb, 'BOARD_CLASS', true)
                }
                onOpenAuth={(tab) => openAuthModalWithTab(tab || 'login', 'student')}
              />
            )
          ) : currentTab === 'ai-tools' ? (
            <AIToolsHubView
              portalMode={
                isTeacherPortal
                  ? 'teacher'
                  : currentStudent
                  ? 'student'
                  : 'all'
              }
              initialStudioTab={aiToolsInitialTarget?.studioTab}
              initialCoreTool={aiToolsInitialTarget?.coreTool}
              initialTeacherToolId={aiToolsInitialTarget?.teacherToolId}
              studentContext={{
                board: currentStudent ? activeBoard : publicBoard,
                classLevel: currentStudent?.classLevel || publicClass,
                medium: currentStudent?.medium || 'English',
                name: currentStudent?.name || currentUser?.displayName || undefined,
              }}
              onOpenDocumentStudio={(subTab) => {
                setDocStudioInitialTab(subTab || 'images');
                handleNavigateTab('document-studio');
              }}
              onOpenSnapSolve={() => handleNavigateTab('snapsolve')}
              onBackHome={returnToOriginTab}
            />
          ) : currentTab === 'snapsolve' ? (
            <SnapSolveView
              portalRole={isTeacherPortal ? 'teacher' : 'student'}
              userId={currentStudent?.id || currentUser?.uid}
              userName={currentStudent?.name || currentUser?.displayName || undefined}
              isAuthenticated={Boolean(currentUser?.uid)}
              defaultLanguage={currentStudent?.medium || 'English'}
              onRequireAuth={() =>
                openAuthModalWithTab(
                  isTeacherPortal ? 'teacher' : 'login',
                  isTeacherPortal ? 'teacher' : 'student'
                )
              }
              onBack={returnToOriginTab}
            />
          ) : currentTab === 'document-studio' || currentTab === 'qr-barcode-centre' ? (
            <DocumentPrintSuiteView
              initialTab={
                currentTab === 'qr-barcode-centre' ? 'qr_barcode' : docStudioInitialTab
              }
              defaultStudentName={currentStudent?.name || currentUser?.displayName || ''}
              defaultSchoolName={currentStudent?.schoolName || 'MyStudyZone'}
              defaultBoardClass={`${currentStudent ? activeBoard : publicBoard} · ${currentStudent?.classLevel || publicClass}`}
              onOpenAiStudio={() => handleNavigateTab('ai-tools')}
              onBackHome={returnToOriginTab}
            />
          ) : currentTab === 'core-skills-lab' ? (
            <CoreSkillLabView
              initialProgram={initialCoreSkillProgram}
              userId={currentStudent?.id || currentUser?.uid}
              student={currentStudent}
              onOpenMembership={() => openMembershipWithPlan('premium', publicClass, publicBoard)}
              onOpenAuth={() => openAuthModalWithTab('login')}
              onBackHome={returnToOriginTab}
            />
          ) : currentTab === 'trilingual-dictionary' ? (
            <TrilingualDictionaryView
              initialSearchQuery={dictionaryInitialQuery}
              onBack={returnToOriginTab}
            />
          ) : currentTab === 'thought-of-the-day' ? (
            <ThoughtOfTheDayView
              onBack={returnToOriginTab}
            />
          ) : currentTab === 'daily-learning-corner' ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white border border-slate-200 px-4 py-3 shadow-xs">
                <button
                  type="button"
                  onClick={returnToOriginTab}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0f2952] hover:bg-[#1e3a8a] text-white text-xs font-bold cursor-pointer"
                >
                  ← Back to Dashboard
                </button>
                <div className="text-xs sm:text-sm font-black text-[#0f2952]">
                  Daily Learning Corner • Thought of the Day &amp; Trilingual Dictionary
                </div>
              </div>
              <DailyThoughtAndDictionaryWidget
                onOpenDictionary={(initialQuery) => {
                  setDictionaryInitialQuery(initialQuery?.trim() || undefined);
                  setCurrentTab('trilingual-dictionary');
                  safeScrollToTop();
                }}
                onOpenThoughts={() => {
                  setCurrentTab('thought-of-the-day');
                  safeScrollToTop();
                }}
              />
            </div>
          ) : currentTab === 'daily-activity-zone' ? (
            isTeacherPortal || currentStudent?.accountRole === 'teacher' ? (
              <DailyActivityZoneTeacherView
                teacherId={currentStudent?.id || currentUser?.uid || 'guest_teacher'}
                teacherName={currentStudent?.name || currentUser?.displayName || 'Teacher'}
                initialBoard={currentStudent ? activeBoard : publicBoard}
                initialClass={currentStudent?.classLevel || publicClass}
                initialMedium={(currentStudent?.medium as InstructionMedium | undefined) || 'English'}
                onBack={returnToOriginTab}
              />
            ) : (
              <DailyActivityZoneStudentView
                studentId={currentStudent?.id || currentUser?.uid || 'guest_student'}
                studentName={currentStudent?.name || currentUser?.displayName || 'Student'}
                board={currentStudent ? activeBoard : publicBoard}
                classLevel={currentStudent?.classLevel || publicClass}
                medium={(currentStudent?.medium as InstructionMedium | undefined) || 'English'}
                streakDays={currentStudent?.streakDays || 0}
                totalPoints={currentStudent?.points || 0}
                onAwardCompletion={recordDailyActivityCompletion}
                onBack={returnToOriginTab}
              />
            )
          ) : currentTab === 'math-formula-library' ? (
            <MathFormulaLibraryView
              initialBoard={currentStudent ? activeBoard : publicBoard}
              initialClass={currentStudent?.classLevel || publicClass}
              initialMedium={(currentStudent?.medium as InstructionMedium | undefined) || 'English'}
              userId={currentStudent?.id || currentUser?.uid}
              isTeacherMode={currentStudent?.accountRole === 'teacher'}
              onBack={returnToOriginTab}
            />
          ) : currentTab === 'grammar-centre' ? (
            <GrammarCentreView
              initialBoard={currentStudent ? activeBoard : publicBoard}
              initialClass={currentStudent?.classLevel || publicClass}
              initialMedium={(currentStudent?.medium as InstructionMedium | undefined) || 'English'}
              isTeacherMode={currentStudent?.accountRole === 'teacher'}
              onBack={returnToOriginTab}
            />
          ) : currentTab === 'essay-writing-centre' ? (
            <EssayWritingCentreView
              initialBoard={currentStudent ? activeBoard : publicBoard}
              initialClass={currentStudent?.classLevel || publicClass}
              initialMedium={(currentStudent?.medium as InstructionMedium | undefined) || 'English'}
              isTeacherMode={currentStudent?.accountRole === 'teacher'}
              onBack={returnToOriginTab}
            />
          ) : currentTab === 'subject-improvement' ? (
            <SubjectImprovementView
              initialBoard={currentStudent ? activeBoard : publicBoard}
              initialClass={currentStudent?.classLevel || publicClass}
              initialSubject={quizInitialSubject}
              initialMedium={(currentStudent?.medium as InstructionMedium | undefined) || 'English'}
              onBackHome={returnToOriginTab}
            />
          ) : currentTab === 'educational-games' ? (
            <EducationalGamesCentreView
              initialBoard={currentStudent ? activeBoard : publicBoard}
              initialClass={currentStudent?.classLevel || publicClass}
              initialSubject={quizInitialSubject}
              onBackHome={returnToOriginTab}
            />
          ) : currentTab === 'printable-centre' ? (
            <PrintableLearningCentreView
              initialBoard={currentStudent ? activeBoard : publicBoard}
              initialClass={currentStudent?.classLevel || publicClass}
              initialSubject={quizInitialSubject}
              onBackHome={returnToOriginTab}
            />
          ) : currentTab === 'coaching-zone' ? (
            <CoachingInstituteZoneView
              userId={currentStudent?.id || currentUser?.uid || 'guest_learner'}
              userName={currentStudent?.name || currentUser?.displayName || 'Learner'}
              initialMode={activeRole === 'institute_admin' ? 'institute' : 'programs'}
              activeSidebarSection={instituteSidebarId}
              onSelectSidebarSection={setInstituteSidebarId}
              portalShellIntegrated
              onNavigateTab={(t) => handleNavigateTab(t)}
              onOpenMembership={openAllSubscriptionPlans}
              onOpenCoreSkillLab={(programId) => {
                setInitialCoreSkillProgram(programId);
                handleNavigateTab('core-skills-lab');
              }}
              onOpenAuth={(tab, regRole) => openAuthModalWithTab(tab || 'login', regRole || 'student')}
              onBackHome={() => {
                setInstituteSidebarId('dashboard');
                setCurrentTab('public-home');
                safeScrollToTop();
              }}
            />
          ) : currentTab === 'parent-zone' ? (
            parentSidebarId === 'help-support' ? (
              <PortalHelpSupportWorkspace
                onBackDashboard={() => setParentSidebarId('dashboard')}
                onNavigateTab={handleNavigateTab}
                onOpenMembership={openAllSubscriptionPlans}
              />
            ) : (
              <ParentZoneView
                activeSidebarSection={parentSidebarId}
                onSelectSidebarSection={setParentSidebarId}
                portalShellIntegrated
                onNavigateTab={(t) => handleNavigateTab(t)}
                onOpenMembership={openAllSubscriptionPlans}
                onOpenAuth={(tab, regRole) => openAuthModalWithTab(tab || 'parent', regRole || 'parent')}
                onBackHome={() => {
                  setParentSidebarId('dashboard');
                  setCurrentTab('public-home');
                  safeScrollToTop();
                }}
              />
            )
          ) : currentTab === 'school-portal-zone' ? (
            <SchoolPortalZoneView
              userId={currentStudent?.id || currentUser?.uid || 'guest_school_admin'}
              userName={currentStudent?.name || currentUser?.displayName || 'School Administrator'}
              activeSidebarSection={schoolPortalSidebarId}
              onSelectSidebarSection={setSchoolPortalSidebarId}
              portalShellIntegrated
              onNavigateTab={(t) => handleNavigateTab(t)}
              onOpenMembership={openAllSubscriptionPlans}
              onOpenAuth={(tab, regRole) => openAuthModalWithTab((tab as AuthModalTab) || 'school', (regRole as PortalRegisterRole) || 'school')}
              onBackHome={() => {
                setSchoolPortalSidebarId('dashboard');
                setCurrentTab('public-home');
                safeScrollToTop();
              }}
            />
          ) : currentTab === 'school-college-zone' ? (
            <SchoolCollegeZoneView
              userId={currentStudent?.id || currentUser?.uid || 'guest_admin'}
              userName={currentStudent?.name || currentUser?.displayName || 'Institution Admin'}
              activeSidebarSection={schoolSidebarId}
              onSelectSidebarSection={setSchoolSidebarId}
              portalShellIntegrated
              onNavigateTab={(t) => handleNavigateTab(t)}
              onOpenMembership={openAllSubscriptionPlans}
              onOpenAuth={(tab, regRole) => openAuthModalWithTab(tab || 'school_admin', regRole || 'school_admin')}
              onBackHome={() => {
                setSchoolSidebarId('dashboard');
                setCurrentTab('public-home');
                safeScrollToTop();
              }}
            />
          ) : currentTab === 'tet-ctet' ? (
            <TetCtetView
              onOpenAuth={() => openAuthModalWithTab('teacher', 'teacher')}
              onOpenMembership={(planSku) =>
                openMembershipWithPlan('premium', publicClass, publicBoard, planSku || 'TET_1Y')
              }
            />
          ) : currentTab === 'worksheets' ? (
            <WorksheetsView
              initialClassLevel={worksheetsInitialClass || currentStudent?.classLevel || publicClass}
              initialBoard={worksheetsInitialBoard || (currentStudent ? activeBoard : publicBoard)}
              initialSubject={quizInitialSubject}
              onOpenAuth={(tab) => openAuthModalWithTab(tab || 'login')}
              onUnlockClick={(targetClass, targetBoard) =>
                openMembershipWithPlan('premium', targetClass, targetBoard)
              }
              onOpenAdditionalCurriculum={openAdditionalCurriculum}
              onNavigateTab={handleNavigateTab}
              onNavigateStudyMaterial={(board, cls, subj, studyTab) => {
                setStudyInitialBoard(board);
                setStudyInitialClass(cls);
                setQuizInitialSubject(subj);
                setStudyInitialSectionTab(studyTab);
                setCurrentTab('study-materials');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          ) : currentTab === 'study-materials' ? (
            <StudyMaterialsView
              initialBoard={studyInitialBoard || (currentStudent ? activeBoard : publicBoard)}
              initialClass={studyInitialClass || currentStudent?.classLevel || publicClass}
              initialSubject={quizInitialSubject}
              initialChapterNumber={studyInitialChapterNumber}
              initialSectionTab={studyInitialSectionTab}
              initialOpenMasterTemplate={studyOpenMasterTemplate}
              initialPortalView={
                studyInitialPortalView ||
                (isTeacherPortal || activePortalWorkspace === 'teacher'
                  ? 'teacher'
                  : 'student')
              }
              onMasterStudioChange={(open) => setStudyOpenMasterTemplate(open)}
              onCloseMasterTemplate={() => {
                setStudyOpenMasterTemplate(false);
                setStudyInitialPortalView(undefined);
              }}
              onBackToDashboard={() => {
                stopPlatformAudioIfLoaded();
                setStudyOpenMasterTemplate(false);
                setStudyInitialPortalView(undefined);
                returnToOriginTab();
              }}
              onNavigateTab={handleNavigateTab}
              onOpenFullSnapSolve={() => {
                setStudyOpenMasterTemplate(false);
                setStudyInitialPortalView(undefined);
                handleNavigateTab('snapsolve', quizInitialSubject);
              }}
              onOpenMembership={(plan, targetClass, targetBoard) =>
                openMembershipWithPlan(plan || 'premium', targetClass, targetBoard)
              }
              onOpenAdditionalCurriculum={openAdditionalCurriculum}
            />
          ) : currentTab === 'quizzes' ? (
            <SubjectQuizView
              initialBoard={currentStudent ? activeBoard : publicBoard}
              initialClass={currentStudent?.classLevel || publicClass}
              initialSubject={quizInitialSubject}
              initialLevel={quizInitialLevel}
              onOpenMembership={(plan, targetClass, targetBoard) =>
                openMembershipWithPlan(plan || 'premium', targetClass, targetBoard)
              }
              onOpenAdditionalCurriculum={openAdditionalCurriculum}
              onNavigateTab={handleNavigateTab}
              onNavigateStudyMaterial={(board, cls, subj, studyTab) => {
                setStudyInitialBoard(board);
                setStudyInitialClass(cls);
                setQuizInitialSubject(subj);
                setStudyInitialSectionTab(studyTab);
                setCurrentTab('study-materials');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          ) : currentTab === 'leaderboard' || currentTab === 'certificates' ? (
            <CertificatesView />
          ) : currentTab === 'additional-curriculum' ? (
            <AdditionalCurriculumView
              initialBoard={
                additionalCurriculumContext?.board ||
                (currentStudent ? activeBoard : publicBoard)
              }
              initialClass={
                additionalCurriculumContext?.classLevel ||
                currentStudent?.classLevel ||
                publicClass
              }
              initialMedium={
                additionalCurriculumContext?.medium ||
                (currentStudent?.medium as InstructionMedium | undefined) ||
                'English'
              }
              initialSubjectId={additionalCurriculumContext?.subjectId}
              portalMode={isTeacherPortal || activePortalWorkspace === 'teacher' ? 'teacher' : 'student'}
              userId={currentStudent?.id || 'guest-student'}
              userName={currentStudent?.name || (isTeacherPortal ? 'Teacher' : 'Student')}
              onNavigateTab={handleNavigateTab}
              onBack={returnToOriginTab}
            />
          ) : (['scholarship', 'drawing', 'stories', 'shivaji', 'cricket', 'puzzles', 'sudoku', 'future-skills', 'ai-academy'] as const).includes(currentTab as 'scholarship') ? (
            (() => {
              const sectionKeyMap: Record<string, SpecialLearningSectionId> = {
                scholarship: 'scholarship',
                drawing: 'drawing',
                stories: 'stories',
                shivaji: 'shivaji',
                cricket: 'gk_cricket',
                puzzles: 'creative_activities',
                sudoku: 'creative_activities',
                'future-skills': 'future_skills',
                'ai-academy': 'future_skills',
              };
              const visKey = sectionKeyMap[currentTab];
              if (visKey && !isSectionVisible(visKey)) {
                return (
                  <div className="max-w-lg mx-auto my-12 bg-white rounded-3xl p-8 border border-amber-200 shadow-sm text-center space-y-4">
                    <h2 className="text-xl font-display font-extrabold text-slate-900">
                      Section Temporarily Hidden
                    </h2>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      This Special Learning section is currently hidden for your account view by the platform administrator.
                    </p>
                    <button
                      type="button"
                      onClick={returnToOriginTab}
                      className="px-5 py-2.5 rounded-xl bg-slate-900 text-white font-bold text-xs cursor-pointer"
                    >
                      Return to Home
                    </button>
                  </div>
                );
              }
              if (currentTab === 'scholarship') {
                return (
                  <ScholarshipChampionsView
                    onOpenAuth={() => openAuthModalWithTab('login')}
                    onOpenMembership={(planSku) =>
                      openMembershipWithPlan('premium', publicClass, publicBoard, planSku || 'SCHOLARSHIP_COMBO')
                    }
                  />
                );
              }
              if (currentTab === 'drawing') {
                return <DrawingChampionsView onOpenAuth={() => openAuthModalWithTab('login')} />;
              }
              if (currentTab === 'stories') {
                return (
                  <StoryWorldView
                    onOpenAuth={() => openAuthModalWithTab('login')}
                    onOpenMembership={() => openMembershipWithPlan('premium', publicClass, publicBoard)}
                  />
                );
              }
              if (currentTab === 'shivaji') {
                return (
                  <ShivajiStoriesView
                    onOpenAuth={() => openAuthModalWithTab('login')}
                    onOpenMembership={() => openMembershipWithPlan('premium', publicClass, publicBoard)}
                  />
                );
              }
              if (currentTab === 'cricket') {
                return (
                  <CricketChampionsView
                    onOpenAuth={() => openAuthModalWithTab('login')}
                    onOpenMembership={() => openMembershipWithPlan('premium', publicClass, publicBoard)}
                  />
                );
              }
              if (currentTab === 'puzzles') {
                return <PuzzleChampionsView />;
              }
              if (currentTab === 'sudoku') {
                return <SudokuView />;
              }
              return (
                <FutureSkillsView
                  onOpenAuth={() => openAuthModalWithTab('login')}
                  onOpenMembership={() => openMembershipWithPlan('premium', publicClass, publicBoard)}
                />
              );
            })()
          ) : currentTab === 'dashboard-student-preview' ? (
            <div className="space-y-4">
              <div className="rounded-2xl bg-[#0b2358] text-white px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs font-semibold">
                  Educator Student-View Preview • Currently viewing {getBoardShortLabel(effectivePortalBoard)} {effectivePortalClass}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setActivePortalWorkspace('teacher');
                    setTeacherSidebarId('dashboard');
                    setCurrentTab('dashboard');
                    safeScrollToTop();
                  }}
                  className="px-4 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black cursor-pointer"
                >
                  Return to Teacher Dashboard
                </button>
              </div>
              <StudentPortalHome
                selectedBoard={effectivePortalBoard}
                selectedClass={effectivePortalClass}
                onSelectBoard={setPublicBoard}
                onSelectClass={setPublicClass}
                onOpenSidebarSection={(menuId) => {
                  setActivePortalWorkspace('student');
                  handlePortalSidebarSelect(menuId);
                }}
                onNavigateTab={handleNavigateTab}
                onOpenMembership={(tc, tb) =>
                  openMembershipWithPlan('premium', tc, tb, 'BOARD_CLASS', true)
                }
                onOpenAuth={(tab) => openAuthModalWithTab(tab || 'login', 'student')}
              />
            </div>
          ) : (currentTab === 'profile' || currentTab === 'account' || currentTab === 'subscription') ? (
            currentStudent ? (
              <StudentProfileView
                onOpenMembership={(plan, targetClass, targetBoard) =>
                  openMembershipWithPlan(plan || 'premium', targetClass, targetBoard, 'BOARD_CLASS', true)
                }
                onNavigateTab={(t) => handleNavigateTab(t)}
                onBackDashboard={returnToOriginTab}
              />
            ) : (
              <div className="bg-white rounded-2xl border border-sky-200 p-8 text-center space-y-4 shadow-sm">
                <h2 className="text-lg font-display font-black text-[#0b2358]">
                  Sign In to Sync Your Profile &amp; Subscriptions
                </h2>
                <p className="text-xs text-slate-600 max-w-md mx-auto">
                  Your local study progress ({Object.keys(getChapterWorkflowProgressMap()).length} chapters explored, {Object.keys(getChapterTestLocalResults()).length} chapter tests) is saved on this device. Sign in to sync across devices.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => openAuthModalWithTab('login', 'student')}
                    className="px-5 py-2.5 rounded-xl bg-[#1d4ed8] text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <LogIn className="w-4 h-4" />
                    <span>Sign In / Register</span>
                  </button>
                  <button
                    type="button"
                    onClick={returnToOriginTab}
                    className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-800 text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Back to Dashboard</span>
                  </button>
                </div>
              </div>
            )
          ) : currentTab === 'teacher-dashboard' ? (
            <TeacherDashboard
              onNavigateTab={handleNavigateTab}
              onGlobalSearchJump={handleGlobalSearchRoute}
              onOpenAdditionalCurriculum={openAdditionalCurriculum}
              onSwitchToStudentView={() => {
                setCurrentTab('dashboard-student-preview');
                safeScrollToTop();
              }}
            />
          ) : currentTab === 'lesson-planner' ? (
            currentStudent && isTeacherPortal ? (
              <TeacherLessonPlannerView
                currentTeacher={currentStudent}
                initialBoard={activeBoard}
                initialClass={currentStudent.classLevel}
                onReturnOverview={returnToOriginTab}
                onOpenAdditionalCurriculum={openAdditionalCurriculum}
              />
            ) : (
              <div className="bg-white rounded-2xl border border-sky-200 p-8 text-center space-y-4 shadow-sm">
                <h2 className="text-lg font-display font-black text-[#0b2358]">
                  Teacher Sign In Required for Lesson Planner
                </h2>
                <p className="text-xs text-slate-600 max-w-md mx-auto">
                  Sign in with your Teacher account to save annual, monthly, and daily chapter lesson plans and export official PDFs.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => openAuthModalWithTab('teacher', 'teacher')}
                    className="px-5 py-2.5 rounded-xl bg-[#1d4ed8] text-white text-xs font-black cursor-pointer"
                  >
                    Teacher Sign In
                  </button>
                  <button
                    type="button"
                    onClick={returnToOriginTab}
                    className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-800 text-xs font-black cursor-pointer"
                  >
                    Back to Dashboard
                  </button>
                </div>
              </div>
            )
          ) : isAdminWorkspace ? (
            activeRole === 'admin' && currentUser?.role === 'admin' ? (
              <AdminDashboard />
            ) : (
              <div className="max-w-md mx-auto my-16 bg-white rounded-3xl p-8 border border-rose-200 shadow-lg text-center space-y-4">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-rose-100 text-rose-700 flex items-center justify-center">
                  <ShieldCheck className="w-7 h-7" />
                </div>
                <h2 className="text-xl font-display font-extrabold text-slate-900">
                  Administrator Authentication Required
                </h2>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Please sign in with your authorized Administrator account to access the Admin Console.
                </p>
                <button
                  type="button"
                  onClick={() => openAuthModalWithTab('admin')}
                  className="px-6 py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-black text-xs cursor-pointer"
                >
                  Open Admin Sign In
                </button>
              </div>
            )
          ) : activePortalWorkspace === 'parent' ? (
            parentSidebarId === 'help-support' ? (
              <PortalHelpSupportWorkspace
                onBackDashboard={() => setParentSidebarId('dashboard')}
                onNavigateTab={handleNavigateTab}
                onOpenMembership={openAllSubscriptionPlans}
              />
            ) : (
              <ParentZoneView
                activeSidebarSection={parentSidebarId}
                onSelectSidebarSection={setParentSidebarId}
                portalShellIntegrated
                onNavigateTab={(t) => handleNavigateTab(t)}
                onOpenMembership={openAllSubscriptionPlans}
                onOpenAuth={(tab, regRole) => openAuthModalWithTab(tab || 'parent', regRole || 'parent')}
                onBackHome={() => {
                  setParentSidebarId('dashboard');
                  setCurrentTab('public-home');
                  safeScrollToTop();
                }}
              />
            )
          ) : activePortalWorkspace === 'school_admin' ? (
            <SchoolCollegeZoneView
              userId={currentStudent?.id || currentUser?.uid || 'guest_admin'}
              userName={currentStudent?.name || currentUser?.displayName || 'Institution Admin'}
              activeSidebarSection={schoolSidebarId}
              onSelectSidebarSection={setSchoolSidebarId}
              portalShellIntegrated
              onNavigateTab={(t) => handleNavigateTab(t)}
              onOpenMembership={openAllSubscriptionPlans}
              onOpenAuth={(tab, regRole) => openAuthModalWithTab(tab || 'school_admin', regRole || 'school_admin')}
              onBackHome={() => {
                setSchoolSidebarId('dashboard');
                setCurrentTab('public-home');
                safeScrollToTop();
              }}
            />
          ) : activePortalWorkspace === 'institute_admin' ? (
            <CoachingInstituteZoneView
              userId={currentStudent?.id || currentUser?.uid || 'guest_learner'}
              userName={currentStudent?.name || currentUser?.displayName || 'Learner'}
              initialMode="institute"
              activeSidebarSection={instituteSidebarId}
              onSelectSidebarSection={setInstituteSidebarId}
              portalShellIntegrated
              onNavigateTab={(t) => handleNavigateTab(t)}
              onOpenMembership={openAllSubscriptionPlans}
              onOpenCoreSkillLab={(programId) => {
                setInitialCoreSkillProgram(programId);
                handleNavigateTab('core-skills-lab');
              }}
              onOpenAuth={(tab, regRole) => openAuthModalWithTab(tab || 'institute_admin', regRole || 'institute_admin')}
              onBackHome={() => {
                setInstituteSidebarId('dashboard');
                setCurrentTab('public-home');
                safeScrollToTop();
              }}
            />
          ) : activePortalWorkspace === 'teacher' ? (
            (() => {
              const teacherCommonProps = {
                board: effectivePortalBoard,
                classLevel: effectivePortalClass,
                medium: effectivePortalMedium,
                onBackDashboard: () => {
                  setTeacherSidebarId('dashboard');
                  setCurrentTab('dashboard');
                  safeScrollToTop();
                },
                onNavigateTab: handleNavigateTab,
                onGlobalSearchJump: handleGlobalSearchRoute,
                onOpenAdditionalCurriculum: openAdditionalCurriculum,
                onOpenMembership: (tc?: ClassLevel, tb?: EducationBoard, sku?: any) =>
                  openMembershipWithPlan('premium', tc, tb, sku, true),
                onOpenAuth: () => openAuthModalWithTab('teacher', 'teacher'),
              };

              if (teacherSidebarId === 'bulk-registration') {
                return (
                  <BulkStudentPortalWorkspace
                    portalRole="teacher"
                    portalLabel="Teacher Portal"
                    userId={currentStudent?.id || currentUser?.uid}
                    userName={currentStudent?.name || currentUser?.displayName || 'Educator'}
                    userEmail={currentStudent?.email || currentUser?.email || ''}
                    institutionOrInstituteName={currentStudent?.schoolName}
                    onBackDashboard={teacherCommonProps.onBackDashboard}
                    onOpenAuth={teacherCommonProps.onOpenAuth}
                  />
                );
              }
              if (teacherSidebarId === 'my-classes') {
                return (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 bg-white border border-sky-200 rounded-2xl px-4 py-2.5 shadow-2xs">
                      <button
                        type="button"
                        onClick={teacherCommonProps.onBackDashboard}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#0b2358] hover:bg-[#1d4ed8] text-white text-xs font-black cursor-pointer"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        <span>Back to Dashboard</span>
                      </button>
                      <span className="text-xs font-extrabold text-[#0b2358]">
                        My Classes &amp; Attendance Roster
                      </span>
                    </div>
                    <TeacherDashboard
                      controlledTab="roster"
                      hideBackToOverviewBar
                      onNavigateTab={handleNavigateTab}
                      onGlobalSearchJump={handleGlobalSearchRoute}
                      onOpenAdditionalCurriculum={openAdditionalCurriculum}
                      onSwitchToStudentView={() => setCurrentTab('dashboard-student-preview')}
                    />
                  </div>
                );
              }
              if (teacherSidebarId === 'lesson-planner') {
                return currentStudent && isTeacherPortal ? (
                  <TeacherLessonPlannerView
                    currentTeacher={currentStudent}
                    initialBoard={activeBoard}
                    initialClass={currentStudent.classLevel}
                    onReturnOverview={teacherCommonProps.onBackDashboard}
                    onOpenAdditionalCurriculum={openAdditionalCurriculum}
                  />
                ) : (
                  <div className="bg-white rounded-2xl border border-sky-200 p-8 text-center space-y-4 shadow-sm">
                    <h2 className="text-lg font-display font-black text-[#0b2358]">
                      Teacher Sign In Required for Lesson Planner
                    </h2>
                    <p className="text-xs text-slate-600 max-w-md mx-auto">
                      Sign in with your Teacher account to create, edit, and export Annual, Monthly, and Daily Lesson Plans.
                    </p>
                    <div className="flex flex-wrap justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => openAuthModalWithTab('teacher', 'teacher')}
                        className="px-5 py-2.5 rounded-xl bg-[#1d4ed8] text-white text-xs font-black cursor-pointer"
                      >
                        Teacher Sign In / Register
                      </button>
                      <button
                        type="button"
                        onClick={teacherCommonProps.onBackDashboard}
                        className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-800 text-xs font-black cursor-pointer"
                      >
                        Back to Dashboard
                      </button>
                    </div>
                  </div>
                );
              }
              if (teacherSidebarId === 'daily-activity-zone') {
                return (
                  <DailyActivityZoneTeacherView
                    teacherId={currentStudent?.id || currentUser?.uid || 'guest_teacher'}
                    teacherName={currentStudent?.name || currentUser?.displayName || 'Teacher'}
                    initialBoard={effectivePortalBoard}
                    initialClass={effectivePortalClass}
                    initialMedium={effectivePortalMedium}
                    onBack={teacherCommonProps.onBackDashboard}
                  />
                );
              }
              if (teacherSidebarId === 'teaching-tools') {
                return <TeacherTeachingToolsWorkspace {...teacherCommonProps} />;
              }
              if (teacherSidebarId === 'question-papers') {
                return <TeacherQuestionPapersHub {...teacherCommonProps} />;
              }
              if (teacherSidebarId === 'quiz-creator') {
                return <TeacherQuizAndTetHub {...teacherCommonProps} />;
              }
              if (teacherSidebarId === 'student-reports') {
                return (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 bg-white border border-sky-200 rounded-2xl px-4 py-2.5 shadow-2xs">
                      <button
                        type="button"
                        onClick={teacherCommonProps.onBackDashboard}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#0b2358] hover:bg-[#1d4ed8] text-white text-xs font-black cursor-pointer"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        <span>Back to Dashboard</span>
                      </button>
                      <span className="text-xs font-extrabold text-[#0b2358]">
                        Student Reports &amp; Class Analytics
                      </span>
                    </div>
                    <TeacherDashboard
                      controlledTab="analytics"
                      hideBackToOverviewBar
                      onNavigateTab={handleNavigateTab}
                      onGlobalSearchJump={handleGlobalSearchRoute}
                      onOpenAdditionalCurriculum={openAdditionalCurriculum}
                    />
                  </div>
                );
              }
              if (teacherSidebarId === 'homework') {
                return (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 bg-white border border-sky-200 rounded-2xl px-4 py-2.5 shadow-2xs">
                      <button
                        type="button"
                        onClick={teacherCommonProps.onBackDashboard}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#0b2358] hover:bg-[#1d4ed8] text-white text-xs font-black cursor-pointer"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        <span>Back to Dashboard</span>
                      </button>
                      <span className="text-xs font-extrabold text-[#0b2358]">
                        Homework Dispatch &amp; Evaluation
                      </span>
                    </div>
                    <TeacherDashboard
                      controlledTab="assignments"
                      hideBackToOverviewBar
                      onNavigateTab={handleNavigateTab}
                      onGlobalSearchJump={handleGlobalSearchRoute}
                      onOpenAdditionalCurriculum={openAdditionalCurriculum}
                    />
                  </div>
                );
              }
              if (teacherSidebarId === 'teaching-resources') {
                return <TeacherResourcesHub {...teacherCommonProps} />;
              }
              if (teacherSidebarId === 'teacher-ai-tools') {
                return <TeacherAIToolsWorkspace {...teacherCommonProps} />;
              }
              if (teacherSidebarId === 'professional-studio') {
                return <TeacherProfessionalStudioHub {...teacherCommonProps} />;
              }
              if (teacherSidebarId === 'help-support') {
                return (
                  <PortalHelpSupportWorkspace
                    onBackDashboard={teacherCommonProps.onBackDashboard}
                    onNavigateTab={handleNavigateTab}
                    onOpenMembership={openAllSubscriptionPlans}
                  />
                );
              }
              return (
                <TeacherPortalHome
                  onOpenSidebarSection={handlePortalSidebarSelect}
                  onNavigateTab={handleNavigateTab}
                  onOpenAuth={() => openAuthModalWithTab('teacher', 'teacher')}
                  onOpenMembership={openAllSubscriptionPlans}
                  onSwitchToStudentView={() => {
                    setCurrentTab('dashboard-student-preview');
                    safeScrollToTop();
                  }}
                />
              );
            })()
          ) : (
            (() => {
              const backToStudentHome = () => {
                setStudentSidebarId('dashboard');
                setCurrentTab('dashboard');
                safeScrollToTop();
              };

              const isSignedInKgStudent = Boolean(
                currentStudent &&
                  currentStudent.accountRole !== 'teacher' &&
                  (currentStudent.primaryClassLevel === 'Nursery' ||
                    currentStudent.primaryClassLevel === 'LKG' ||
                    currentStudent.primaryClassLevel === 'UKG' ||
                    currentStudent.classLevel === 'Nursery' ||
                    currentStudent.classLevel === 'LKG' ||
                    currentStudent.classLevel === 'UKG')
              );

              if (
                isSignedInKgStudent &&
                studentSidebarId !== 'my-progress' &&
                studentSidebarId !== 'help-support'
              ) {
                return (
                  <StudentPortalHome
                    selectedBoard={effectivePortalBoard}
                    selectedClass={effectivePortalClass}
                    onSelectBoard={setPublicBoard}
                    onSelectClass={setPublicClass}
                    onOpenSidebarSection={handlePortalSidebarSelect}
                    onNavigateTab={handleNavigateTab}
                    onOpenMembership={(tc, tb) =>
                      openMembershipWithPlan('premium', tc, tb, 'BOARD_CLASS', true)
                    }
                    onOpenAuth={(tab) => openAuthModalWithTab(tab || 'login', 'student')}
                  />
                );
              }

              if (studentSidebarId === 'my-subjects') {
                return (
                  <StudentSubjectsDirectoryWorkspace
                    board={effectivePortalBoard}
                    classLevel={effectivePortalClass}
                    medium={effectivePortalMedium}
                    onOpenDigitalClassroom={(subj, chNum) => {
                      setDcInitialSubject(subj);
                      setDcInitialChapter(chNum);
                      setStudentSidebarId('digital-classroom');
                      setCurrentTab('dashboard');
                      safeScrollToTop();
                    }}
                    onOpenStudyLibrary={(subj) => {
                      handleNavigateTab('study-materials', subj);
                    }}
                    onBackDashboard={backToStudentHome}
                  />
                );
              }
              if (studentSidebarId === 'digital-classroom') {
                return (
                  <EmbeddedDigitalClassroomStage
                    board={effectivePortalBoard}
                    classLevel={effectivePortalClass}
                    medium={effectivePortalMedium}
                    portalRole="student"
                    initialSubject={dcInitialSubject}
                    initialChapterNumber={dcInitialChapter}
                    onBackToDashboard={backToStudentHome}
                    onOpenFullSnapSolve={() => handleNavigateTab('snapsolve', dcInitialSubject)}
                    onNavigateTab={handleNavigateTab}
                    onViewFullReport={() => setStudentSidebarId('my-progress')}
                  />
                );
              }
              if (studentSidebarId === 'practice-centre') {
                return (
                  <StudentPracticeCentreHub
                    board={effectivePortalBoard}
                    classLevel={effectivePortalClass}
                    medium={effectivePortalMedium}
                    initialModule={studentPracticeModule}
                    onBackDashboard={backToStudentHome}
                    onNavigateTab={handleNavigateTab}
                    onOpenMembership={(tc, tb, sku) => openMembershipWithPlan('premium', tc, tb, sku)}
                    onOpenAuth={(tab) => openAuthModalWithTab(tab || 'login', 'student')}
                    onOpenStudyLibrary={(b, cls, subj, studyTab) => {
                      setStudyInitialBoard(b);
                      setStudyInitialClass(cls);
                      setQuizInitialSubject(subj);
                      setStudyInitialSectionTab(studyTab);
                      setCurrentTab('study-materials');
                      safeScrollToTop();
                    }}
                    onOpenAdditionalCurriculum={openAdditionalCurriculum}
                  />
                );
              }
              if (studentSidebarId === 'ai-learning-zone') {
                return (
                  <StudentAILearningZoneHub
                    board={effectivePortalBoard}
                    classLevel={effectivePortalClass}
                    medium={effectivePortalMedium}
                    initialModule={studentAIModule}
                    onBackDashboard={backToStudentHome}
                    onNavigateTab={handleNavigateTab}
                    onOpenMembership={(tc, tb, sku) => openMembershipWithPlan('premium', tc, tb, sku)}
                    onOpenAuth={(tab) => openAuthModalWithTab(tab || 'login', 'student')}
                  />
                );
              }
              if (studentSidebarId === 'daily-activity-zone') {
                return (
                  <DailyActivityZoneStudentView
                    studentId={currentStudent?.id || currentUser?.uid || 'guest_student'}
                    studentName={currentStudent?.name || currentUser?.displayName || 'Student'}
                    board={effectivePortalBoard}
                    classLevel={effectivePortalClass}
                    medium={effectivePortalMedium}
                    streakDays={currentStudent?.streakDays || 0}
                    totalPoints={currentStudent?.points || 0}
                    onAwardCompletion={recordDailyActivityCompletion}
                    onBack={backToStudentHome}
                  />
                );
              }
              if (studentSidebarId === 'daily-learning') {
                return (
                  <StudentDailyLearningHub
                    board={effectivePortalBoard}
                    classLevel={effectivePortalClass}
                    medium={effectivePortalMedium}
                    initialModule={studentDailyModule}
                    onBackDashboard={backToStudentHome}
                    onNavigateTab={handleNavigateTab}
                    onOpenMembership={(tc, tb, sku) => openMembershipWithPlan('premium', tc, tb, sku)}
                    onOpenAuth={(tab) => openAuthModalWithTab(tab || 'login', 'student')}
                  />
                );
              }
              if (studentSidebarId === 'homework') {
                return (
                  <StudentHomeworkWorkspace
                    onBackToDashboard={backToStudentHome}
                    onOpenAuth={() => openAuthModalWithTab('login', 'student')}
                    onOpenWorksheets={() => handlePortalSidebarSelect('worksheets')}
                  />
                );
              }
              if (studentSidebarId === 'my-progress') {
                if (currentStudent) {
                  return (
                    <StudentProfileView
                      onOpenMembership={(plan, tc, tb) =>
                        openMembershipWithPlan(plan || 'premium', tc, tb, 'BOARD_CLASS', true)
                      }
                      onNavigateTab={(t) => handleNavigateTab(t)}
                      onBackDashboard={backToStudentHome}
                    />
                  );
                }
                const wfCount = Object.keys(getChapterWorkflowProgressMap()).length;
                const localTestCount = Object.keys(getChapterTestLocalResults()).length;
                return (
                  <div className="space-y-4" data-testid="student-guest-progress-view">
                    <div className="rounded-2xl bg-white border border-sky-200 p-6 shadow-xs space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h2 className="text-lg font-display font-black text-[#0b2358]">
                          My Learning Progress ({effectivePortalClass} • {getBoardShortLabel(effectivePortalBoard)})
                        </h2>
                        <button
                          type="button"
                          onClick={backToStudentHome}
                          className="px-3.5 py-1.5 rounded-xl bg-slate-100 text-slate-800 text-xs font-black cursor-pointer"
                        >
                          ← Back to Dashboard
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                        <div className="p-4 rounded-xl bg-sky-50 border border-sky-200">
                          <div className="font-bold text-slate-600">Chapters Practiced (Device)</div>
                          <div className="text-2xl font-display font-black text-[#0b2358] mt-1">{wfCount}</div>
                        </div>
                        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200">
                          <div className="font-bold text-slate-600">Chapter Tests Attempted</div>
                          <div className="text-2xl font-display font-black text-emerald-900 mt-1">{localTestCount}</div>
                        </div>
                        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200">
                          <div className="font-bold text-slate-600">Cloud Account Sync</div>
                          <div className="text-sm font-black text-amber-900 mt-1">Sign in to save XP &amp; Certificates</div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => openAuthModalWithTab('login', 'student')}
                        className="px-5 py-2.5 rounded-xl bg-[#1d4ed8] hover:bg-blue-800 text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <LogIn className="w-4 h-4" />
                        <span>Student Sign In / Register</span>
                      </button>
                    </div>
                  </div>
                );
              }
              if (studentSidebarId === 'rewards') {
                return (
                  <StudentRewardsWorkspace
                    onBackDashboard={backToStudentHome}
                    onOpenMembership={() => openMembershipWithPlan('premium', effectivePortalClass, effectivePortalBoard)}
                    onOpenAuth={(tab) => openAuthModalWithTab(tab || 'login', 'student')}
                  />
                );
              }
              if (studentSidebarId === 'help-support') {
                return (
                  <PortalHelpSupportWorkspace
                    onBackDashboard={backToStudentHome}
                    onNavigateTab={handleNavigateTab}
                    onOpenMembership={() => openMembershipWithPlan('premium')}
                  />
                );
              }
              return (
                <StudentPortalHome
                  selectedBoard={effectivePortalBoard}
                  selectedClass={effectivePortalClass}
                  onSelectBoard={setPublicBoard}
                  onSelectClass={setPublicClass}
                  onOpenSidebarSection={handlePortalSidebarSelect}
                  onNavigateTab={handleNavigateTab}
                  onOpenMembership={(tc, tb) =>
                    openMembershipWithPlan('premium', tc, tb, 'BOARD_CLASS', true)
                  }
                  onOpenAuth={(tab) => openAuthModalWithTab(tab || 'login', 'student')}
                />
              );
            })()
          )
            );

            if (usePortalShell) {
              return (
                <PortalShellLayout
                  portalId={activePortalWorkspace}
                  activeMenuId={getActivePortalMenuId()}
                  onSelectMenu={handlePortalSidebarSelect}
                  userDisplayName={portalShellUserTitle}
                  userSubtitle={portalShellUserSubtitle}
                  isAuthenticated={portalShellAuthenticated}
                  onOpenAuth={() => {
                    const role = activePortalWorkspace;
                    openAuthModalWithTab(role === 'student' ? 'login' : role, role);
                  }}
                  onOpenProfile={() => handleNavigateTab('profile')}
                  onOpenMembership={openAllSubscriptionPlans}
                  onOpenHelpSupport={() => handlePortalSidebarSelect('help-support')}
                  onGoPublicHome={() => {
                    stopPlatformAudioIfLoaded();
                    setCurrentTab('public-home');
                    safeScrollToTop();
                  }}
                  onLogout={() => {
                    void handlePortalLogout();
                  }}
                  quickHeaderPillText={
                    activePortalWorkspace === 'teacher' ? 'Student Preview' : undefined
                  }
                  onQuickHeaderPillClick={
                    activePortalWorkspace === 'teacher'
                      ? () => {
                          setCurrentTab('dashboard-student-preview');
                          safeScrollToTop();
                        }
                      : undefined
                  }
                >
                  {showPortalSubpageBackStrip && (
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-white/95 border border-sky-200 px-4 py-2.5 shadow-xs">
                      <button
                        type="button"
                        onClick={returnToOriginTab}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#0b2358] hover:bg-[#1342a0] text-white text-xs font-black cursor-pointer transition-colors"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        <span>Back to Portal Dashboard</span>
                      </button>
                      <span className="text-xs font-bold text-slate-600">
                        {FEATURE_TITLES[currentTab] || 'MyStudyZone Workspace'}
                      </span>
                    </div>
                  )}
                  {workspaceContent}
                </PortalShellLayout>
              );
            }

            if (isPublicHomepageView) {
              return workspaceContent;
            }

            return (
              <main className="w-full p-0 m-0 flex-1 flex flex-col">
                {workspaceContent}
              </main>
            );
          })()}
        </Suspense>
        </AppErrorBoundary>
      </div>

      {/* Global Modals (Mounted on-demand inside Suspense so initial page render is ultra-fast) */}
      <Suspense fallback={null}>
        {isMembershipOpen && (
          <MembershipModal
            isOpen={isMembershipOpen}
            onClose={() => {
              setIsMembershipOpen(false);
              setMembershipShowAllPlans(false);
            }}
            initialSelectedPlan={membershipInitialPlan}
            initialPlanSku={membershipPlanSku}
            initialSelectedClass={membershipTargetClass}
            initialSelectedBoard={membershipTargetBoard}
            initialShowAllPlans={membershipShowAllPlans}
            onRequestAuth={(defaultTab) => openAuthModalWithTab(defaultTab || 'login')}
          />
        )}

        {upgradePrompt.isOpen && (
          <PlanUpgradePromptModal
            isOpen={upgradePrompt.isOpen}
            onClose={() => setUpgradePrompt((prev) => ({ ...prev, isOpen: false }))}
            currentStudent={currentStudent}
            targetClass={currentStudent?.classLevel}
            targetBoard={activeBoard}
            featureTitle={upgradePrompt.featureTitle}
            requiredPlan={upgradePrompt.requiredPlan}
            upgradeMessage={upgradePrompt.reasonMessage}
            onSelectUpgradePlan={() => {
              setUpgradePrompt((prev) => ({ ...prev, isOpen: false }));
              openMembershipWithPlan('premium', currentStudent?.classLevel, activeBoard);
            }}
            onTryDemo={() => {
              setUpgradePrompt((prev) => ({ ...prev, isOpen: false }));
              setCurrentTab('demo');
            }}
          />
        )}

        {(isAuthModalOpen || isAuthOpen) && (
          <AuthModal
            isOpen={isAuthModalOpen || isAuthOpen}
            defaultTab={authDefaultTab}
            initialAdminForgotMode={authInitialAdminForgotMode}
            initialRegisterRole={authInitialRegisterRole}
            initialEmail={authInitialEmail}
            initialBoard={publicBoard}
            initialClass={publicClass}
            initialReferralCode={capturedReferralCode}
            onClearReferralCode={() => setCapturedReferralCode('')}
            onPortalAuthSuccess={(role) => {
              setActivePortalWorkspace(role === 'admin' ? 'student' : role);
              if (role === 'parent') {
                setParentSidebarId('dashboard');
                setCurrentTab('parent-zone');
              } else if (role === 'school_admin') {
                setSchoolSidebarId('dashboard');
                setCurrentTab('school-college-zone');
              } else if (role === 'institute_admin') {
                setInstituteSidebarId('dashboard');
                setCurrentTab('coaching-zone');
              } else if (role === 'admin') {
                setCurrentTab('admin');
              } else if (role === 'teacher') {
                setTeacherSidebarId('dashboard');
                setCurrentTab('dashboard');
              } else {
                setStudentSidebarId('dashboard');
                setCurrentTab('dashboard');
              }
              safeScrollToTop();
            }}
            onExistingAccountProceedToSubscription={(targetClass, targetBoard) => {
              openMembershipWithPlan('premium', targetClass, targetBoard);
            }}
            onClose={() => {
              setIsAuthModalOpen(false);
              setIsAuthOpen(false);
              setAuthDefaultTab('login');
              setAuthInitialAdminForgotMode(false);
              setAuthInitialRegisterRole('student');
            }}
          />
        )}

        {isResetModalOpen && (
          <PasswordResetModal
            isOpen={isResetModalOpen}
            oobCode={resetOobCode}
            onClose={() => {
              setIsResetModalOpen(false);
              clearResetQueryParams();
            }}
            onRequestAnotherLink={(email) => {
              setIsResetModalOpen(false);
              clearResetQueryParams();
              if (email) setAuthInitialEmail(email);
              if (isAuthorizedAdminEmail(email)) {
                setAuthDefaultTab('admin');
                setAuthInitialAdminForgotMode(true);
              } else {
                setAuthDefaultTab('forgot');
                setAuthInitialAdminForgotMode(false);
              }
              setIsAuthModalOpen(true);
            }}
            onProceedToLogin={(email) => {
              setIsResetModalOpen(false);
              clearResetQueryParams();
              if (email) setAuthInitialEmail(email);
              if (isAuthorizedAdminEmail(email)) {
                setAuthDefaultTab('admin');
              } else {
                setAuthDefaultTab('login');
              }
              setAuthInitialAdminForgotMode(false);
              setIsAuthModalOpen(true);
            }}
          />
        )}
      </Suspense>

      {/* Unified AI-Powered Help & Support Assistant (lazy-loaded on click) */}
      {!isHelpDrawerOpen ? (
        <div className="fixed bottom-4 right-4 z-40 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsHelpDrawerOpen(true)}
            className="group flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-gradient-to-r from-indigo-900 via-blue-800 to-indigo-900 hover:from-indigo-800 hover:to-blue-700 text-white shadow-xl border-2 border-amber-400/90 transition-all cursor-pointer hover:scale-[1.02]"
            aria-label="Open MyStudyZone AI Help & Support Assistant"
          >
            <span className="w-7 h-7 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center shadow-xs">
              <Bot className="w-4 h-4" />
            </span>
            <div className="text-left leading-tight">
              <div className="text-xs font-extrabold tracking-wide flex items-center gap-1.5">
                <span>AI Help &amp; Support</span>
                <span className="inline-block w-2 h-2 rounded-full bg-amber-400" />
              </div>
              <div className="text-[10px] text-amber-200 font-semibold hidden sm:block">
                {currentTab === 'public-home' ? 'Homepage' : 'Instant Help'}
              </div>
            </div>
          </button>
        </div>
      ) : (
        <Suspense fallback={null}>
          <HelpSupportAssistant
            isOpen={isHelpDrawerOpen}
            onOpenChange={setIsHelpDrawerOpen}
            onNavigateAction={handleHelpSupportNavigation}
            activeTab={currentTab}
            activePortalContext={
              currentTab === 'public-home'
                ? 'homepage'
                : activePortalWorkspace === 'parent'
                ? 'parent'
                : activePortalWorkspace === 'school_admin'
                ? 'college'
                : activePortalWorkspace === 'institute_admin'
                ? 'institute'
                : activePortalWorkspace === 'teacher'
                ? 'teacher'
                : 'student'
            }
          />
        </Suspense>
      )}

      {/* Non-intrusive PWA Offline Connectivity Banner */}
      <PWAOfflineIndicator />

      {/* Standalone Footer ONLY on unauthenticated standalone public subpages (Portals use PortalShellLayout's footer) */}
      {isStandalonePublicSubpage && (
        <footer className="bg-slate-950 text-slate-400 border-t border-slate-800 py-4 text-[11px]">
          <div
            className={`mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 ${
              viewMode === 'desktop'
                ? 'max-w-[1840px] w-full px-4 sm:px-6 lg:px-8 2xl:px-10'
                : 'msz-container px-4 sm:px-6 lg:px-8 2xl:px-10'
            }`}
          >
            <div className="flex items-center gap-2 font-display font-bold text-slate-300">
              <Trophy className="w-3.5 h-3.5 text-amber-400" />
              <span>MyStudyZone.in</span>
            </div>
            <WhatsAppChannelButton variant="footer" testId="app-footer-whatsapp-btn" />
            <p>© {new Date().getFullYear()} MyStudyZone.in. All rights reserved.</p>
          </div>
        </footer>
      )}
    </div>
  );
};

interface AppErrorBoundaryProps {
  children: ReactNode;
  resetKey?: string;
  onResetToHome?: () => void;
}

interface AppErrorBoundaryState {
  hasError: boolean;
  diagnosticMessage: string;
  retryCount: number;
}

class AppErrorBoundary extends Component<AppErrorBoundaryProps, AppErrorBoundaryState> {
  constructor(props: AppErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      diagnosticMessage: '',
      retryCount: 0,
    };
  }

  static getDerivedStateFromError(error: Error): Partial<AppErrorBoundaryState> {
    return {
      hasError: true,
      diagnosticMessage: sanitizeDiagnosticErrorMessage(error),
    };
  }

  componentDidUpdate(prevProps: AppErrorBoundaryProps) {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({
        hasError: false,
        diagnosticMessage: '',
      });
    }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    const safeMsg = sanitizeDiagnosticErrorMessage(error);
    const safeStack = sanitizeDiagnosticErrorMessage(info?.componentStack || '');
    console.error('[MyStudyZone ErrorBoundary]:', safeMsg, safeStack);
  }

  private handleTryAgain = () => {
    try {
      sessionStorage.removeItem('msz_chunk_retry_ts');
      sessionStorage.removeItem('msz_preload_recovery_ts');
    } catch {
      // Ignore storage access restrictions on Smart TV WebViews
    }
    this.setState((prev) => ({
      hasError: false,
      diagnosticMessage: '',
      retryCount: prev.retryCount + 1,
    }));
  };

  private handleReturnHome = () => {
    try {
      sessionStorage.removeItem('msz_chunk_retry_ts');
      sessionStorage.removeItem('msz_preload_recovery_ts');
    } catch {
      // Ignore storage access restrictions
    }
    this.setState(
      {
        hasError: false,
        diagnosticMessage: '',
      },
      () => {
        if (this.props.onResetToHome) {
          this.props.onResetToHome();
        } else if (typeof window !== 'undefined') {
          window.location.href = '/';
        }
      }
    );
  };

  private handleReloadPage = () => {
    try {
      sessionStorage.removeItem('msz_chunk_retry_ts');
      sessionStorage.removeItem('msz_preload_recovery_ts');
    } catch {
      // Ignore storage errors
    }
    if (typeof window !== 'undefined') {
      window.location.reload();
    }
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          className="min-h-[60vh] bg-amber-50 flex items-center justify-center p-4"
          style={{
            minHeight: this.props.onResetToHome ? '60vh' : '100vh',
            backgroundColor: '#fffbeb',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '24px',
            boxSizing: 'border-box',
            fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
          }}
        >
          <div
            className="max-w-lg w-full bg-white rounded-3xl border border-amber-200 shadow-lg p-6 text-center space-y-4"
            style={{
              maxWidth: '520px',
              width: '100%',
              backgroundColor: '#ffffff',
              borderRadius: '24px',
              border: '2px solid #fde68a',
              boxShadow: '0 10px 30px rgba(15, 23, 42, 0.08)',
              padding: '28px',
              textAlign: 'center',
              boxSizing: 'border-box',
            }}
          >
            <h1
              className="text-xl font-display font-extrabold text-slate-900"
              style={{
                fontSize: '22px',
                fontWeight: 800,
                color: '#0f172a',
                margin: '0 0 12px 0',
              }}
            >
              MyStudyZone Quick Recovery
            </h1>
            <p
              className="text-sm text-slate-600"
              style={{
                fontSize: '15px',
                lineHeight: 1.55,
                color: '#475569',
                margin: '0 0 16px 0',
              }}
            >
              A temporary network or browser issue interrupted loading this view. Your account, tests, and progress are completely safe.
            </p>
            {this.state.diagnosticMessage && (
              <p
                className="text-xs font-mono text-slate-500 bg-slate-50 rounded-xl px-3 py-2 border border-slate-200 break-words"
                style={{
                  fontSize: '12px',
                  fontFamily: 'monospace',
                  color: '#64748b',
                  backgroundColor: '#f8fafc',
                  borderRadius: '10px',
                  padding: '8px 12px',
                  border: '1px solid #e2e8f0',
                  margin: '0 0 16px 0',
                  wordBreak: 'break-word',
                }}
              >
                Diagnostic: {this.state.diagnosticMessage}
              </p>
            )}
            <div
              className="flex flex-col sm:flex-row flex-wrap gap-2.5 justify-center pt-1"
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '10px',
                justifyContent: 'center',
                paddingTop: '4px',
              }}
            >
              <button
                type="button"
                onClick={this.handleTryAgain}
                className="px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-sm cursor-pointer"
                style={{
                  padding: '11px 20px',
                  borderRadius: '12px',
                  backgroundColor: '#d97706',
                  color: '#ffffff',
                  fontWeight: 700,
                  fontSize: '14px',
                  border: 'none',
                  cursor: 'pointer',
                }}
              >
                Try Again
              </button>
              {this.props.onResetToHome && (
                <button
                  type="button"
                  onClick={this.handleReturnHome}
                  className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm cursor-pointer"
                  style={{
                    padding: '11px 20px',
                    borderRadius: '12px',
                    backgroundColor: '#0f172a',
                    color: '#ffffff',
                    fontWeight: 700,
                    fontSize: '14px',
                    border: 'none',
                    cursor: 'pointer',
                  }}
                >
                  Return to Home Dashboard
                </button>
              )}
              <button
                type="button"
                onClick={this.handleReloadPage}
                className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-sm cursor-pointer"
                style={{
                  padding: '11px 20px',
                  borderRadius: '12px',
                  backgroundColor: '#f1f5f9',
                  color: '#1e293b',
                  fontWeight: 700,
                  fontSize: '14px',
                  border: '1px solid #cbd5e1',
                  cursor: 'pointer',
                }}
              >
                Reload Page
              </button>
            </div>
          </div>
        </div>
      );
    }
    return <React.Fragment key={this.state.retryCount}>{this.props.children}</React.Fragment>;
  }
}

export default function App() {
  return (
    <AppErrorBoundary>
      <AppProvider>
        <AppContent />
      </AppProvider>
    </AppErrorBoundary>
  );
}
