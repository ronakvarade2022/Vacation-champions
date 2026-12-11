import React, { useEffect, useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ALL_18_SKILL_PROGRAMS } from '../../data/skillPrograms/skillProgramsCatalog';
import { downloadTextAsPdf } from '../../utils/realFileExports';
import { UniversalPrintPreviewModal } from '../productivity/UniversalPrintPreviewModal';
import type { UniversalPdfDocument } from '../../utils/universalPdfPrintEngine';
import { DashboardCardIcon } from '../DashboardCardArtwork';
import { hasActiveClassSubscriptionForExtraCourses } from '../../utils/subscriptionAccess';
import type {
  CoachingInstituteRecord,
  IndependentSkillEnrollment,
  InstituteBatchRecord,
  InstituteStudentRecord,
  SkillCourseLevel,
  SkillProgramCategory,
  SkillProgramCurriculum,
  SkillProgramSummary,
} from '../../data/skillPrograms/skillProgramsTypes';
import {
  BulkStudentPortalWorkspace,
  BULK_REGISTRATION_CARD_DESCRIPTION,
  BULK_REGISTRATION_CARD_TITLE,
} from '../portals/BulkStudentPortalWorkspace';
import { filterOwnedTenantRecords } from '../../services/bulkPortalService';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  Building2,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  Clock,
  CreditCard,
  Crown,
  Download,
  Eye,
  EyeOff,
  FileSpreadsheet,
  FileText,
  GraduationCap,
  Layers,
  Lock,
  Plus,
  Printer,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Trophy,
  Users,
  X,
} from 'lucide-react';

const ENROLLMENTS_STORAGE_KEY = 'msz_skill_enrollments_v1';
const INSTITUTES_STORAGE_KEY = 'msz_coaching_institutes_v1';
const BATCHES_STORAGE_KEY = 'msz_coaching_batches_v1';
const INST_STUDENTS_STORAGE_KEY = 'msz_coaching_students_v1';
const INST_CUSTOM_COURSES_KEY = 'msz_coaching_custom_courses_v1';
const INST_TRAINERS_KEY = 'msz_coaching_trainers_v1';

interface InstituteCustomCourse {
  id: string;
  instituteId: string;
  title: string;
  trainer: string;
  materialNote: string;
  quizTitle: string;
}

const CATEGORIES: Array<'All' | SkillProgramCategory> = [
  'All',
  'Numbers & Speed Maths',
  'Language & Communication',
  'Mind Sports & Logic',
  'Coding, Art & Creativity',
  'Wellness, Olympiad & Life Skills',
];

function safeReadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function safeWriteJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

async function loadProgramCurriculum(programId: string): Promise<SkillProgramCurriculum | null> {
  const index = ALL_18_SKILL_PROGRAMS.findIndex((p) => p.id === programId);
  if (index === -1) return null;
  if (index < 9) {
    const mod = await import('../../data/skillPrograms/skillProgramsCurriculumPart1');
    return mod.SKILL_CURRICULA_PART_1[programId] || null;
  }
  const mod = await import('../../data/skillPrograms/skillProgramsCurriculumPart2');
  return mod.SKILL_CURRICULA_PART_2[programId] || null;
}

export interface CoachingInstituteZoneViewProps {
  userId: string;
  userName: string;
  initialMode?: 'programs' | 'institute';
  onNavigateTab: (tab: string) => void;
  onOpenAuth?: (tab?: 'login' | 'teacher' | 'institute_admin' | 'register', registerRole?: 'student' | 'institute_admin') => void;
  onOpenCoreSkillLab?: (programId: 'vedic-maths' | 'abacus' | 'phonics') => void;
  onBackHome: () => void;
  onOpenMembership?: () => void;
  activeSidebarSection?: string;
  onSelectSidebarSection?: (sectionId: string) => void;
  portalShellIntegrated?: boolean;
}

export const CoachingInstituteZoneView: React.FC<CoachingInstituteZoneViewProps> = ({
  userId,
  userName,
  initialMode = 'programs',
  onNavigateTab,
  onOpenAuth,
  onOpenCoreSkillLab,
  onBackHome,
  onOpenMembership,
  activeSidebarSection,
  onSelectSidebarSection,
  portalShellIntegrated = false,
}) => {
  const { activeRole, currentStudent } = useApp();
  const isInstituteAdminAuthorized =
    activeRole === 'institute_admin' || activeRole === 'admin';
  const extraSkillSub = hasActiveClassSubscriptionForExtraCourses(currentStudent);

  const [internalSection, setInternalSection] = useState<string>(() =>
    initialMode === 'programs' ? 'courses' : 'dashboard'
  );
  const activeSection = activeSidebarSection || internalSection;
  const setActiveSection = (sec: string) => {
    setInternalSection(sec);
    onSelectSidebarSection?.(sec);
  };

  // Compatibility mapping for internal course player / ERP tabs
  const zoneMode: 'programs' | 'institute' =
    activeSection === 'courses' || activeSection === 'academic-resources' ? 'programs' : 'institute';
  const setZoneMode = (mode: 'programs' | 'institute') => {
    setActiveSection(mode === 'programs' ? 'courses' : 'student-management');
  };
  const [selectedCategory, setSelectedCategory] = useState<'All' | SkillProgramCategory>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [instituteSearchQuery, setInstituteSearchQuery] = useState<string>('');
  const [instituteSearchOpen, setInstituteSearchOpen] = useState<boolean>(false);

  // Program Explorer & Learning Player state
  const [selectedProgram, setSelectedProgram] = useState<SkillProgramSummary | null>(null);
  const [loadedCurriculum, setLoadedCurriculum] = useState<SkillProgramCurriculum | null>(null);
  const [loadingCurriculum, setLoadingCurriculum] = useState<boolean>(false);
  const [activeLessonIndex, setActiveLessonIndex] = useState<number>(0);
  const [courseViewTab, setCourseViewTab] = useState<'lessons' | 'worksheets' | 'quiz' | 'certificate'>('lessons');
  const [revealedExerciseAnswers, setRevealedExerciseAnswers] = useState<Record<number, boolean>>({});
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState<boolean>(false);
  const [projectSubmissionText, setProjectSubmissionText] = useState<string>('');
  const [levelFilter, setLevelFilter] = useState<'All' | SkillCourseLevel>('All');
  const [printPreviewDoc, setPrintPreviewDoc] = useState<UniversalPdfDocument | null>(null);

  // Independent Enrolments (Decoupled from institutes)
  const [enrollments, setEnrollments] = useState<IndependentSkillEnrollment[]>(() =>
    safeReadJson<IndependentSkillEnrollment[]>(ENROLLMENTS_STORAGE_KEY, [])
  );

  // Institute Portal state (Multi-tenant separated by instituteId & ownerUserId)
  const [institutes, setInstitutes] = useState<CoachingInstituteRecord[]>(() =>
    safeReadJson<CoachingInstituteRecord[]>(INSTITUTES_STORAGE_KEY, [])
  );
  const [batches, setBatches] = useState<InstituteBatchRecord[]>(() =>
    safeReadJson<InstituteBatchRecord[]>(BATCHES_STORAGE_KEY, [])
  );
  const [instituteStudents, setInstituteStudents] = useState<InstituteStudentRecord[]>(() =>
    safeReadJson<InstituteStudentRecord[]>(INST_STUDENTS_STORAGE_KEY, [])
  );
  const ownedInstitutes = useMemo(
    () => filterOwnedTenantRecords(institutes, userId, activeRole === 'admin'),
    [institutes, userId, activeRole]
  );

  const [activeInstituteId, setActiveInstituteId] = useState<string>(() => {
    const list = filterOwnedTenantRecords(
      safeReadJson<CoachingInstituteRecord[]>(INSTITUTES_STORAGE_KEY, []),
      userId,
      activeRole === 'admin'
    );
    return list[0]?.id || '';
  });
  const [internalInstSubTab, setInternalInstSubTab] = useState<'batches' | 'students' | 'fees' | 'courses' | 'register'>('batches');
  const instSubTab: 'batches' | 'students' | 'fees' | 'courses' | 'register' =
    activeSection === 'student-management'
      ? 'students'
      : activeSection === 'faculty-management'
      ? 'courses'
      : activeSection === 'examination-centre'
      ? 'fees'
      : activeSection === 'settings'
      ? 'register'
      : internalInstSubTab;
  const setInstSubTab = (tab: 'batches' | 'students' | 'fees' | 'courses' | 'register') => {
    setInternalInstSubTab(tab);
    if (tab === 'students') setActiveSection('student-management');
    else if (tab === 'courses') setActiveSection('faculty-management');
    else if (tab === 'fees') setActiveSection('examination-centre');
    else if (tab === 'register') setActiveSection('settings');
    else setActiveSection('teaching-resources');
  };
  const [customCourses, setCustomCourses] = useState<InstituteCustomCourse[]>(() =>
    safeReadJson<InstituteCustomCourse[]>(INST_CUSTOM_COURSES_KEY, [])
  );
  const [trainers, setTrainers] = useState<Array<{ id: string; instituteId: string; name: string; specialty: string }>>(() =>
    safeReadJson(INST_TRAINERS_KEY, [])
  );
  const [newCourseTitle, setNewCourseTitle] = useState('');
  const [newCourseMaterial, setNewCourseMaterial] = useState('');
  const [newCourseQuiz, setNewCourseQuiz] = useState('');
  const [newTrainerName, setNewTrainerName] = useState('');
  const [newTrainerSpec, setNewTrainerSpec] = useState('Abacus & Vedic Maths');

  // Institute registration form state
  const [regInstName, setRegInstName] = useState<string>('');
  const [regInstType, setRegInstType] = useState<CoachingInstituteRecord['instituteType']>('Abacus & Vedic Maths Centre');
  const [regCity, setRegCity] = useState<string>('');
  const [regDirector, setRegDirector] = useState<string>(userName || '');
  const [regPhone, setRegPhone] = useState<string>('');
  const [regPrograms, setRegPrograms] = useState<string[]>(['abacus', 'vedic-maths', 'mental-maths']);

  // Batch creation state
  const [newBatchName, setNewBatchName] = useState<string>('');
  const [newBatchProgram, setNewBatchProgram] = useState<string>('abacus');
  const [newBatchTrainer, setNewBatchTrainer] = useState<string>('');
  const [newBatchSchedule, setNewBatchSchedule] = useState<string>('Mon-Wed-Fri · 5:00 PM');

  // Student admission state inside Institute
  const [stuName, setStuName] = useState<string>('');
  const [stuMobile, setStuMobile] = useState<string>('');
  const [stuGrade, setStuGrade] = useState<string>('Class 5');
  const [stuBatchId, setStuBatchId] = useState<string>('');
  const [stuFeeTotal, setStuFeeTotal] = useState<number>(2500);
  const [stuFeePaid, setStuFeePaid] = useState<number>(1000);
  const [zoneNotice, setZoneNotice] = useState<string | null>(null);

  useEffect(() => {
    safeWriteJson(ENROLLMENTS_STORAGE_KEY, enrollments);
  }, [enrollments]);

  useEffect(() => {
    safeWriteJson(INSTITUTES_STORAGE_KEY, institutes);
  }, [institutes]);

  useEffect(() => {
    safeWriteJson(BATCHES_STORAGE_KEY, batches);
  }, [batches]);

  useEffect(() => {
    safeWriteJson(INST_STUDENTS_STORAGE_KEY, instituteStudents);
  }, [instituteStudents]);

  useEffect(() => {
    safeWriteJson(INST_CUSTOM_COURSES_KEY, customCourses);
  }, [customCourses]);

  useEffect(() => {
    safeWriteJson(INST_TRAINERS_KEY, trainers);
  }, [trainers]);

  const myEnrollments = useMemo(
    () => enrollments.filter((e) => e.userId === userId),
    [enrollments, userId]
  );

  const visiblePrograms = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return ALL_18_SKILL_PROGRAMS.filter((p) => {
      if (selectedCategory !== 'All' && p.category !== selectedCategory) return false;
      if (q) {
        return (
          p.title.toLowerCase().includes(q) ||
          p.tagline.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [selectedCategory, searchQuery]);

  const activeEnrollment = useMemo(() => {
    if (!selectedProgram) return null;
    return myEnrollments.find((e) => e.programId === selectedProgram.id) || null;
  }, [myEnrollments, selectedProgram]);

  const openProgramPlayer = async (program: SkillProgramSummary) => {
    setSelectedProgram(program);
    setActiveLessonIndex(0);
    setCourseViewTab('lessons');
    setRevealedExerciseAnswers({});
    setQuizAnswers({});
    setQuizSubmitted(false);
    setLevelFilter('All');
    setLoadingCurriculum(true);
    try {
      const data = await loadProgramCurriculum(program.id);
      setLoadedCurriculum(data);
    } finally {
      setLoadingCurriculum(false);
    }
  };

  const handleIndependentEnroll = (program: SkillProgramSummary) => {
    if (myEnrollments.some((e) => e.programId === program.id)) {
      void openProgramPlayer(program);
      return;
    }
    const newRec: IndependentSkillEnrollment = {
      id: `enr_${Date.now().toString(36)}`,
      userId,
      studentName: userName || 'Learner',
      programId: program.id,
      programTitle: program.title,
      enrolledAt: new Date().toISOString().slice(0, 10),
      completedModuleIds: [],
    };
    setEnrollments((prev) => [newRec, ...prev]);
    setZoneNotice(`Independently enrolled in "${program.title}". No institute membership required!`);
    void openProgramPlayer(program);
  };

  const toggleModuleComplete = (moduleId: string) => {
    if (!selectedProgram) return;
    setEnrollments((prev) => {
      const existing = prev.find((e) => e.userId === userId && e.programId === selectedProgram.id);
      if (!existing) {
        const created: IndependentSkillEnrollment = {
          id: `enr_${Date.now().toString(36)}`,
          userId,
          studentName: userName || 'Learner',
          programId: selectedProgram.id,
          programTitle: selectedProgram.title,
          enrolledAt: new Date().toISOString().slice(0, 10),
          completedModuleIds: [moduleId],
        };
        return [created, ...prev];
      }
      return prev.map((e) => {
        if (e.id !== existing.id) return e;
        const exists = e.completedModuleIds.includes(moduleId);
        return {
          ...e,
          completedModuleIds: exists
            ? e.completedModuleIds.filter((id) => id !== moduleId)
            : [...e.completedModuleIds, moduleId],
        };
      });
    });
  };

  const handleSubmitSkillQuiz = () => {
    if (!loadedCurriculum || !selectedProgram) return;
    let score = 0;
    loadedCurriculum.quiz.forEach((q) => {
      if (quizAnswers[q.id] === q.correctIndex) score += 1;
    });
    const total = loadedCurriculum.quiz.length;
    setQuizSubmitted(true);

    setEnrollments((prev) => {
      const existing = prev.find((e) => e.userId === userId && e.programId === selectedProgram.id);
      const passed = score * 100 >= total * 60;
      const certCode = passed ? `MSZ-SKL-${selectedProgram.number}-${Date.now().toString().slice(-4)}` : undefined;
      if (!existing) {
        return [
          {
            id: `enr_${Date.now().toString(36)}`,
            userId,
            studentName: userName || 'Learner',
            programId: selectedProgram.id,
            programTitle: selectedProgram.title,
            enrolledAt: new Date().toISOString().slice(0, 10),
            completedModuleIds: [],
            quizBestScore: score,
            quizTotal: total,
            certificateIssuedAt: passed ? new Date().toISOString().slice(0, 10) : undefined,
            certificateCode: certCode,
          },
          ...prev,
        ];
      }
      return prev.map((e) => {
        if (e.id !== existing.id) return e;
        const best = Math.max(e.quizBestScore || 0, score);
        const nowPassed = best * 100 >= total * 60;
        return {
          ...e,
          quizBestScore: best,
          quizTotal: total,
          certificateIssuedAt: e.certificateIssuedAt || (nowPassed ? new Date().toISOString().slice(0, 10) : undefined),
          certificateCode: e.certificateCode || (nowPassed ? certCode : undefined),
        };
      });
    });
  };

  const handleRegisterInstitute = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regInstName.trim() || !regCity.trim()) return;
    const newInst: CoachingInstituteRecord = {
      id: `inst_${Date.now().toString(36)}`,
      ownerUserId: userId,
      instituteName: regInstName.trim(),
      instituteType: regInstType,
      city: regCity.trim(),
      contactPhone: regPhone.trim() || 'Not provided',
      directorName: regDirector.trim() || userName || 'Director',
      programIdsOffered: regPrograms.length > 0 ? regPrograms : ['abacus'],
      createdAt: new Date().toISOString().slice(0, 10),
      published: true,
    };
    setInstitutes((prev) => [newInst, ...prev]);
    setActiveInstituteId(newInst.id);
    setRegInstName('');
    setRegCity('');
    setRegPhone('');
    setInstSubTab('batches');
    setZoneNotice(`Institute "${newInst.instituteName}" registered with isolated tenant ID ${newInst.id}.`);
  };

  const activeInstitute = useMemo(
    () => ownedInstitutes.find((i) => i.id === activeInstituteId) || ownedInstitutes[0] || null,
    [ownedInstitutes, activeInstituteId]
  );

  const instituteBatches = useMemo(
    () => (activeInstitute ? batches.filter((b) => b.instituteId === activeInstitute.id) : []),
    [batches, activeInstitute]
  );

  const activeInstStudents = useMemo(
    () => (activeInstitute ? instituteStudents.filter((s) => s.instituteId === activeInstitute.id) : []),
    [instituteStudents, activeInstitute]
  );

  const handleCreateBatch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeInstitute || !newBatchName.trim()) return;
    const batch: InstituteBatchRecord = {
      id: `batch_${Date.now().toString(36)}`,
      instituteId: activeInstitute.id,
      batchName: newBatchName.trim(),
      programId: newBatchProgram,
      trainerName: newBatchTrainer.trim() || activeInstitute.directorName,
      schedule: newBatchSchedule.trim(),
      studentIds: [],
    };
    setBatches((prev) => [batch, ...prev]);
    setNewBatchName('');
    setNewBatchTrainer('');
    setZoneNotice(`Created batch "${batch.batchName}" under ${activeInstitute.instituteName}.`);
  };

  const handleAddInstituteStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeInstitute || !stuName.trim()) return;
    const targetBatchId = stuBatchId || instituteBatches[0]?.id || 'unassigned';
    const targetBatch = instituteBatches.find((b) => b.id === targetBatchId);
    const stu: InstituteStudentRecord = {
      id: `istu_${Date.now().toString(36)}`,
      instituteId: activeInstitute.id,
      name: stuName.trim(),
      mobile: stuMobile.trim() || 'Not specified',
      grade: stuGrade,
      programId: targetBatch?.programId || activeInstitute.programIdsOffered[0] || 'abacus',
      batchId: targetBatchId,
      feeTotalInr: Number(stuFeeTotal) || 0,
      feePaidInr: Number(stuFeePaid) || 0,
      attendancePresent: 1,
      attendanceTotal: 1,
    };
    setInstituteStudents((prev) => [stu, ...prev]);
    setStuName('');
    setStuMobile('');
    setZoneNotice(`Enrolled "${stu.name}" in ${activeInstitute.instituteName}.`);
  };

  const handleMarkAttendance = (studentId: string, present: boolean) => {
    setInstituteStudents((prev) =>
      prev.map((s) =>
        s.id === studentId
          ? {
              ...s,
              attendancePresent: s.attendancePresent + (present ? 1 : 0),
              attendanceTotal: s.attendanceTotal + 1,
            }
          : s
      )
    );
  };

  const handleCollectFee = (studentId: string, addAmount: number) => {
    setInstituteStudents((prev) =>
      prev.map((s) =>
        s.id === studentId
          ? { ...s, feePaidInr: Math.min(s.feeTotalInr, s.feePaidInr + addAmount) }
          : s
      )
    );
  };

  const handleIssueInstituteCertificate = (studentId: string) => {
    setInstituteStudents((prev) =>
      prev.map((s) =>
        s.id === studentId
          ? { ...s, certificateCode: s.certificateCode || `MSZ-INST-${Date.now().toString().slice(-5)}` }
          : s
      )
    );
  };

  const filteredModules = useMemo(() => {
    if (!loadedCurriculum) return [];
    if (levelFilter === 'All') return loadedCurriculum.modules;
    return loadedCurriculum.modules.filter((m) => m.level === levelFilter);
  }, [loadedCurriculum, levelFilter]);

  const totalFeeCollected = useMemo(
    () => activeInstStudents.reduce((acc, s) => acc + s.feePaidInr, 0),
    [activeInstStudents]
  );
  const activeTrainersCount = useMemo(
    () =>
      activeInstitute
        ? trainers.filter((t) => t.instituteId === activeInstitute.id).length
        : 0,
    [trainers, activeInstitute]
  );
  const avgInstAttendancePct = useMemo(() => {
    const totals = activeInstStudents.reduce(
      (acc, s) => {
        acc.p += s.attendancePresent;
        acc.t += s.attendanceTotal;
        return acc;
      },
      { p: 0, t: 0 }
    );
    return totals.t > 0 ? Math.round((totals.p / totals.t) * 100) : 0;
  }, [activeInstStudents]);

  return (
    <div
      className={portalShellIntegrated ? 'space-y-5' : 'max-w-7xl mx-auto px-3 sm:px-6 py-6 space-y-6'}
      data-testid="institute-portal-workspace"
    >
      {/* Image-1 Institute Welcome Banner (Only on Dashboard Overview) */}
      {activeSection === 'dashboard' && !selectedProgram && (
      <div className="rounded-2xl bg-gradient-to-r from-[#bfe2ff] via-[#dff0ff] to-[#e9f7ff] border border-sky-200 p-5 sm:p-6 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            {!portalShellIntegrated && (
              <button
                type="button"
                onClick={onBackHome}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0b2358] text-white text-xs font-extrabold cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Home</span>
              </button>
            )}
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1d4ed8] text-white text-[11px] font-black">
              <Building2 className="w-3.5 h-3.5" />
              <span>Institute &amp; Coaching Portal</span>
            </span>
            <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300 text-[11px] font-black">
              18 Skill Programs • {myEnrollments.length} Active Enrolment{myEnrollments.length === 1 ? '' : 's'}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-display font-black text-[#0b2358] tracking-tight">
            {activeInstitute
              ? activeInstitute.instituteName
              : 'Build Knowledge... Build Success...'}
          </h1>
          <p className="text-xs sm:text-sm font-semibold text-slate-700 max-w-2xl">
            Manage coaching batches, student admissions, faculty, fee ledgers, and 18 verified Abacus, Vedic Maths, Phonics, Coding &amp; Skill programs.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {ownedInstitutes.length > 0 && (
            <select
              aria-label="Select active institute"
              value={activeInstitute?.id || ''}
              onChange={(e) => setActiveInstituteId(e.target.value)}
              className="bg-white text-slate-900 text-xs font-black rounded-xl px-3 py-2.5 border border-sky-300 cursor-pointer"
            >
              {ownedInstitutes.map((inst) => (
                <option key={inst.id} value={inst.id}>
                  {inst.instituteName} ({inst.city})
                </option>
              ))}
            </select>
          )}
          <button
            type="button"
            onClick={() => {
              setSelectedProgram(null);
              setActiveSection('courses');
            }}
            className="px-5 py-2.5 rounded-full bg-gradient-to-r from-[#f59e0b] to-[#eab308] hover:from-[#d97706] hover:to-[#ca8a04] text-slate-950 text-xs sm:text-sm font-black inline-flex items-center gap-1.5 cursor-pointer shadow-md"
          >
            <span>Explore 18 Programs</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          {onOpenMembership && (
            <button
              type="button"
              data-testid="institute-dashboard-subscription-btn"
              onClick={onOpenMembership}
              className="px-4 py-2.5 rounded-full bg-gradient-to-r from-indigo-700 to-purple-700 hover:from-indigo-800 hover:to-purple-800 text-white text-xs sm:text-sm font-black inline-flex items-center gap-1.5 cursor-pointer shadow-md"
            >
              <Crown className="w-4 h-4 text-amber-300" />
              <span>Subscription Plans</span>
            </button>
          )}
          {!isInstituteAdminAuthorized && onOpenAuth && (
            <button
              type="button"
              onClick={() => onOpenAuth('institute_admin')}
              className="px-4 py-2.5 rounded-xl bg-[#0b2358] hover:bg-[#1d4ed8] text-white text-xs font-black cursor-pointer"
            >
              Institute Login
            </button>
          )}
        </div>
      </div>
      )}

      {(activeSection !== 'dashboard' || Boolean(selectedProgram)) && (
        <div className="flex flex-wrap items-center justify-between gap-2 bg-white border border-sky-200 rounded-2xl px-4 py-2.5 text-xs shadow-2xs">
          <div className="flex flex-wrap items-center gap-2 font-bold text-slate-600">
            <button
              type="button"
              data-testid="institute-back-to-dashboard"
              onClick={() => {
                setSelectedProgram(null);
                setLoadedCurriculum(null);
                setActiveSection('dashboard');
              }}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#0b2358] hover:bg-[#1d4ed8] text-white font-black cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Dashboard</span>
            </button>
            {selectedProgram && (
              <button
                type="button"
                onClick={() => {
                  setSelectedProgram(null);
                  setLoadedCurriculum(null);
                  setActiveSection('courses');
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-black cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>All 18 Skill Programs</span>
              </button>
            )}
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="font-black text-[#0b2358] capitalize">
              {selectedProgram
                ? `${selectedProgram.number}. ${selectedProgram.title}`
                : activeSection.replace(/-/g, ' ')}
            </span>
          </div>
          {onOpenMembership && (
            <button
              type="button"
              onClick={onOpenMembership}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-amber-100 hover:bg-amber-200 border border-amber-300 text-amber-950 font-black cursor-pointer"
            >
              <Crown className="w-3.5 h-3.5 text-amber-700" />
              <span>All Plans</span>
            </button>
          )}
        </div>
      )}

      {/* BULK STUDENT REGISTRATION WORKSPACE */}
      {activeSection === 'bulk-registration' && !selectedProgram && (
        <BulkStudentPortalWorkspace
          portalRole="institute_admin"
          portalLabel="Institute / College Portal"
          userId={userId}
          userName={userName}
          institutionOrInstituteName={activeInstitute?.instituteName}
          onBackDashboard={() => setActiveSection('dashboard')}
          onOpenAuth={onOpenAuth ? () => onOpenAuth('institute_admin') : undefined}
        />
      )}

      {/* IMAGE 1 INSTITUTE DASHBOARD OVERVIEW */}
      {activeSection === 'dashboard' && !selectedProgram && (
        <div className="space-y-5" data-testid="institute-overview-dashboard">
          {/* PROMINENT BULK STUDENT REGISTRATION CARD */}
          <button
            type="button"
            data-testid="institute-bulk-registration-card"
            onClick={() => setActiveSection('bulk-registration')}
            className="w-full rounded-2xl bg-gradient-to-r from-emerald-50 via-white to-sky-50 border border-emerald-300 hover:border-emerald-500 p-4 sm:p-5 text-left shadow-xs hover:shadow-md transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="flex items-start gap-3.5 min-w-0">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-700 text-white flex items-center justify-center shadow-sm shrink-0">
                <FileSpreadsheet className="w-6 h-6" />
              </div>
              <div className="space-y-1 min-w-0">
                <div className="text-sm sm:text-base font-display font-black text-[#0b2358]">
                  {BULK_REGISTRATION_CARD_TITLE}
                </div>
                <p className="text-xs text-slate-700 leading-relaxed">
                  {BULK_REGISTRATION_CARD_DESCRIPTION}
                </p>
              </div>
            </div>
            <span className="px-4 min-h-[44px] rounded-xl bg-[#0b2358] text-white text-xs font-black inline-flex items-center justify-center gap-1.5 shrink-0 self-start sm:self-center">
              <span>Open Bulk Registration</span>
              <ArrowRight className="w-4 h-4" />
            </span>
          </button>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              {
                id: 'student-management',
                title: 'Student Records',
                desc: `${activeInstStudents.length} Enrolled`,
                icon: Users,
                tone: 'from-blue-500 to-indigo-600',
              },
              {
                id: 'faculty-management',
                title: 'Faculty Management',
                desc: `${activeTrainersCount} Trainers`,
                icon: ShieldCheck,
                tone: 'from-sky-500 to-blue-600',
              },
              {
                id: 'courses',
                title: '18 Skill Courses',
                desc: 'Abacus, Vedic, Coding & More',
                icon: GraduationCap,
                tone: 'from-indigo-500 to-violet-600',
              },
              {
                id: 'examination-centre',
                title: 'Examinations & Fees',
                desc: `₹${totalFeeCollected} Collected`,
                icon: Award,
                tone: 'from-amber-500 to-orange-600',
              },
              {
                id: 'performance-reports',
                title: 'Performance Reports',
                desc: 'Printable A4 Batch Reports',
                icon: FileText,
                tone: 'from-emerald-500 to-teal-600',
              },
              {
                id: 'teaching-resources',
                title: 'Teaching Resources',
                desc: 'Batches & Print Studio',
                icon: Building2,
                tone: 'from-cyan-500 to-sky-600',
              },
              {
                id: 'analytics',
                title: 'Institute Analytics',
                desc: 'Attendance & Enrolments',
                icon: BarChart3,
                tone: 'from-rose-500 to-pink-600',
              },
              {
                id: 'settings',
                title: 'Settings',
                desc: 'Register / Switch Academy',
                icon: Settings,
                tone: 'from-slate-600 to-slate-800',
              },
            ].map((tile) => {
              const Icon = tile.icon;
              return (
                <button
                  key={tile.id}
                  type="button"
                  onClick={() => setActiveSection(tile.id)}
                  className="group rounded-2xl bg-white border border-sky-200 hover:border-blue-400 p-4 text-left shadow-xs hover:shadow-md transition-all cursor-pointer flex flex-col justify-between gap-2.5"
                >
                  <div
                    className={`w-10 h-10 rounded-xl bg-gradient-to-br ${tile.tone} text-white flex items-center justify-center shadow-xs`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs sm:text-sm font-display font-black text-slate-900 leading-snug">
                      {tile.title}
                    </div>
                    <div className="text-[11px] font-semibold text-slate-500 mt-0.5">{tile.desc}</div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-7 rounded-2xl bg-white border border-sky-200 p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm sm:text-base font-display font-black text-[#0b2358]">
                  Institute Overview
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveSection('analytics')}
                  className="text-xs font-black text-[#1d4ed8] hover:underline cursor-pointer"
                >
                  View Analytics →
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-center">
                  <div className="text-xl font-display font-black text-blue-900">
                    {activeInstStudents.length}
                  </div>
                  <div className="text-[10px] font-bold text-slate-600 uppercase">Total Students</div>
                </div>
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-center">
                  <div className="text-xl font-display font-black text-emerald-900">
                    {activeTrainersCount}
                  </div>
                  <div className="text-[10px] font-bold text-slate-600 uppercase">Faculty</div>
                </div>
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-center">
                  <div className="text-xl font-display font-black text-amber-900">
                    {instituteBatches.length}
                  </div>
                  <div className="text-[10px] font-bold text-slate-600 uppercase">Active Batches</div>
                </div>
              </div>
              <p className="text-[11px] text-slate-500 font-medium">
                Attendance Rate: <strong>{avgInstAttendancePct}%</strong> • Collected Fees: <strong>₹{totalFeeCollected}</strong> (stored in local device academy workspace).
              </p>
            </div>

            <div className="lg:col-span-5 rounded-2xl bg-white border border-sky-200 p-5 shadow-xs space-y-3">
              <h2 className="text-sm sm:text-base font-display font-black text-[#0b2358]">
                Interactive Core Skill Studios
              </h2>
              <div className="grid grid-cols-1 gap-2">
                {[
                  { id: 'vedic-maths' as const, label: 'Vedic Maths Speed Drill Lab (16 Sutras)' },
                  { id: 'abacus' as const, label: 'Japanese Soroban Abacus Simulator' },
                  { id: 'phonics' as const, label: '4-Level Phonics & Pronunciation Studio' },
                ].map((lab) => (
                  <button
                    key={lab.id}
                    type="button"
                    onClick={() =>
                      onOpenCoreSkillLab
                        ? onOpenCoreSkillLab(lab.id)
                        : onNavigateTab(`core-skills-lab-${lab.id}`)
                    }
                    className="p-2.5 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-left text-xs font-black text-[#0b2358] flex items-center justify-between cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <Sparkles className="w-3.5 h-3.5 text-[#1d4ed8]" />
                      <span>{lab.label}</span>
                    </span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PERFORMANCE REPORTS VIEW */}
      {activeSection === 'performance-reports' && !selectedProgram && (
        <div className="bg-white rounded-3xl p-6 border border-sky-200 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-display font-black text-[#0b2358]">
                Institute Performance &amp; Fee Summary Reports
              </h2>
              <p className="text-xs text-slate-500">
                Export A4 batch attendance, enrolment, and fee ledger summary reports.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                setPrintPreviewDoc({
                  title: `Performance Report — ${activeInstitute?.instituteName || 'MyStudyZone Institute'}`,
                  subtitle: `Batches: ${instituteBatches.length} · Students: ${activeInstStudents.length} · Average Attendance: ${avgInstAttendancePct}%`,
                  headerTag: 'INSTITUTE REPORT',
                  metaItems: [
                    { label: 'Institute', value: activeInstitute?.instituteName || 'Coaching Workspace' },
                    { label: 'Director', value: activeInstitute?.directorName || userName },
                    { label: 'Total Collected', value: `₹${totalFeeCollected}` },
                  ],
                  summaryCards: [
                    { label: 'Students', value: `${activeInstStudents.length}` },
                    { label: 'Batches', value: `${instituteBatches.length}` },
                    { label: 'Attendance', value: `${avgInstAttendancePct}%` },
                  ],
                  tables: [
                    {
                      caption: 'Enrolled Students & Fee Status',
                      headers: ['Student', 'Grade', 'Program', 'Attendance', 'Fee Paid / Total'],
                      rows:
                        activeInstStudents.length > 0
                          ? activeInstStudents.map((s) => [
                              s.name,
                              s.grade,
                              s.programId,
                              `${s.attendancePresent}/${s.attendanceTotal}`,
                              `₹${s.feePaidInr} / ₹${s.feeTotalInr}`,
                            ])
                          : [['No students admitted yet', '-', '-', '0/0', '₹0 / ₹0']],
                    },
                  ],
                  filename: 'institute_performance_report',
                })
              }
              className="px-4 py-2 rounded-xl bg-[#0b2358] hover:bg-[#1d4ed8] text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Preview &amp; Print / PDF (A4)</span>
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <div className="font-bold text-slate-500">Independent Course Enrolments</div>
              <div className="text-xl font-black text-slate-900 mt-1">{myEnrollments.length}</div>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <div className="font-bold text-slate-500">Academy Batch Students</div>
              <div className="text-xl font-black text-slate-900 mt-1">{activeInstStudents.length}</div>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <div className="font-bold text-slate-500">Fees Collected</div>
              <div className="text-xl font-black text-emerald-700 mt-1">₹{totalFeeCollected}</div>
            </div>
          </div>
        </div>
      )}

      {/* ANALYTICS VIEW */}
      {activeSection === 'analytics' && !selectedProgram && (
        <div className="bg-white rounded-3xl p-6 border border-sky-200 shadow-xs space-y-4">
          <h2 className="text-base font-display font-black text-[#0b2358]">
            Institute Analytics (Live Workspace Data)
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-4 rounded-2xl bg-blue-50 border border-blue-200">
              <div className="font-bold text-blue-800 uppercase text-[10px]">Active Skill Programs</div>
              <div className="text-2xl font-display font-black text-blue-950 mt-1">
                {ALL_18_SKILL_PROGRAMS.length}
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200">
              <div className="font-bold text-emerald-800 uppercase text-[10px]">Avg Batch Attendance</div>
              <div className="text-2xl font-display font-black text-emerald-950 mt-1">
                {avgInstAttendancePct}%
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200">
              <div className="font-bold text-amber-800 uppercase text-[10px]">Fee Collected</div>
              <div className="text-2xl font-display font-black text-amber-950 mt-1">
                ₹{totalFeeCollected}
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-indigo-50 border border-indigo-200">
              <div className="font-bold text-indigo-800 uppercase text-[10px]">Active Batches</div>
              <div className="text-2xl font-display font-black text-indigo-950 mt-1">
                {instituteBatches.length}
              </div>
            </div>
          </div>
          {instituteBatches.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-xs font-black uppercase text-slate-600">Batch Enrolment Distribution</h3>
              {instituteBatches.map((b) => {
                const count = activeInstStudents.filter((s) => s.batchId === b.id).length;
                const pct = activeInstStudents.length > 0 ? Math.round((count / activeInstStudents.length) * 100) : 0;
                return (
                  <div key={b.id} className="space-y-1 text-xs">
                    <div className="flex justify-between font-bold text-slate-800">
                      <span>{b.batchName}</span>
                      <span>{count} students ({pct}%)</span>
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
                      <div className="h-full bg-[#1d4ed8]" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Coaching & Skill Institute Portal Scoped Search Bar (Only on Dashboard Overview) */}
      {activeSection === 'dashboard' && !selectedProgram && (
      <div className="bg-white rounded-3xl border border-slate-200 p-4 sm:p-5 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <span className="text-[10px] font-black uppercase tracking-wider text-teal-800 bg-teal-50 border border-teal-200 px-2.5 py-0.5 rounded-full">
              Coaching &amp; Skill Institute Portal Search
            </span>
            <h2 className="text-sm sm:text-base font-display font-black text-slate-900 mt-1">
              Search 18 Skill Development Programs, Core Labs (Vedic Maths, Abacus, Phonics), Batches, Students &amp; Fee Ledger
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { label: 'Abacus', query: 'Abacus' },
              { label: 'Vedic Maths', query: 'Vedic Maths' },
              { label: 'Phonics', query: 'Phonics' },
              { label: 'Batches', query: 'Batches' },
              { label: 'Fee Ledger', query: 'Fee' },
            ].map((chip) => (
              <button
                key={chip.label}
                type="button"
                onClick={() => {
                  setInstituteSearchQuery(chip.query);
                  setInstituteSearchOpen(true);
                }}
                className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-teal-50 text-[11px] font-bold text-slate-700 hover:text-teal-800 border border-slate-200 cursor-pointer"
              >
                {chip.label}
              </button>
            ))}
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            setInstituteSearchOpen(true);
            if (zoneMode === 'programs') {
              setSearchQuery(instituteSearchQuery);
            }
          }}
          className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={instituteSearchQuery}
              onChange={(e) => {
                setInstituteSearchQuery(e.target.value);
                setInstituteSearchOpen(true);
              }}
              onFocus={() => setInstituteSearchOpen(true)}
              placeholder="Search 18 Skill Programs (Abacus, Vedic Maths, Chess, Coding...), Institute Batches, Students, or Fees..."
              className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs sm:text-sm font-semibold text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-teal-500 focus:bg-white"
            />
            {instituteSearchQuery && (
              <button
                type="button"
                onClick={() => {
                  setInstituteSearchQuery('');
                  setInstituteSearchOpen(false);
                }}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-slate-200 text-slate-500 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-black text-xs sm:text-sm cursor-pointer flex items-center justify-center gap-1.5 shadow-xs shrink-0"
          >
            <Search className="w-4 h-4 text-amber-300" />
            <span>Search Institute Portal</span>
          </button>
        </form>

        {instituteSearchOpen && instituteSearchQuery.trim().length > 0 && (() => {
          const q = instituteSearchQuery.trim().toLowerCase();
          const matchedPrograms = ALL_18_SKILL_PROGRAMS.filter(
            (p) =>
              p.title.toLowerCase().includes(q) ||
              p.tagline.toLowerCase().includes(q) ||
              p.category.toLowerCase().includes(q)
          );

          const matchedBatches = instituteBatches.filter(
            (b) =>
              b.batchName.toLowerCase().includes(q) ||
              b.programId.toLowerCase().includes(q) ||
              b.trainerName.toLowerCase().includes(q) ||
              b.schedule.toLowerCase().includes(q)
          );

          const matchedInstStudents = activeInstStudents.filter(
            (s) =>
              s.name.toLowerCase().includes(q) ||
              s.grade.toLowerCase().includes(q) ||
              s.programId.toLowerCase().includes(q)
          );

          const erpAndLabModules = [
            {
              title: 'Interactive Vedic Maths Speed Drill Lab',
              badge: 'Interactive Lab',
              desc: '16 Sutras, step-by-step mental math solver & 60-second timer drills',
              keywords: 'vedic maths speed drill mental math sutra lab',
              action: () =>
                onOpenCoreSkillLab
                  ? onOpenCoreSkillLab('vedic-maths')
                  : onNavigateTab('core-skills-lab'),
            },
            {
              title: 'Interactive Japanese Soroban Abacus Simulator',
              badge: 'Interactive Lab',
              desc: 'Live clickable 7-rod Heaven & Earth beads abacus with target challenges',
              keywords: 'abacus soroban beads simulator mental calculation lab',
              action: () =>
                onOpenCoreSkillLab
                  ? onOpenCoreSkillLab('abacus')
                  : onNavigateTab('core-skills-lab'),
            },
            {
              title: 'Interactive 4-Level Phonics & Pronunciation Audio Studio',
              badge: 'Interactive Lab',
              desc: 'Web Speech API pronunciation, blending cards & word builder',
              keywords: 'phonics reading pronunciation audio speaking lab',
              action: () =>
                onOpenCoreSkillLab
                  ? onOpenCoreSkillLab('phonics')
                  : onNavigateTab('core-skills-lab'),
            },
            {
              title: 'Institute Batches & Schedule Allocation',
              badge: 'Academy ERP',
              desc: 'Create & manage coaching batches, timings, and assigned trainers',
              keywords: 'batch schedule timing trainer allocation coaching',
              action: () => {
                setZoneMode('institute');
                setSelectedProgram(null);
                setInstSubTab('batches');
              },
            },
            {
              title: 'Enrolled Academy Students & Daily Attendance',
              badge: 'Academy ERP',
              desc: 'Enrol coaching students, mark daily batch attendance & issue certificates',
              keywords: 'student attendance enrollment certificate academy',
              action: () => {
                setZoneMode('institute');
                setSelectedProgram(null);
                setInstSubTab('students');
              },
            },
            {
              title: 'Academy Fee Collection & Pending Balance Ledger',
              badge: 'Fee Ledger',
              desc: 'Track collected fees, pending balances & record installment payments',
              keywords: 'fee ledger payment balance installment collection',
              action: () => {
                setZoneMode('institute');
                setSelectedProgram(null);
                setInstSubTab('fees');
              },
            },
            {
              title: 'Custom Courses & Trainer Assignment',
              badge: 'Courses & Faculty',
              desc: 'Create custom academy courses, assign trainers & attach study notes',
              keywords: 'custom course trainer faculty syllabus quiz',
              action: () => {
                setZoneMode('institute');
                setSelectedProgram(null);
                setInstSubTab('courses');
              },
            },
            {
              title: 'Register Coaching Institute / Skill Academy',
              badge: 'Registration',
              desc: 'Register an Abacus centre, Vedic Maths academy, or coaching institute',
              keywords: 'register coaching institute skill academy centre',
              action: () => {
                setZoneMode('institute');
                setSelectedProgram(null);
                setInstSubTab('register');
              },
            },
          ].filter(
            (m) =>
              m.title.toLowerCase().includes(q) ||
              m.desc.toLowerCase().includes(q) ||
              m.keywords.includes(q)
          );

          const totalMatches =
            matchedPrograms.length +
            matchedBatches.length +
            matchedInstStudents.length +
            erpAndLabModules.length;

          return (
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5 space-y-3 max-h-96 overflow-y-auto">
              <div className="flex items-center justify-between text-xs font-bold text-slate-600">
                <span>
                  Found {totalMatches} matching Coaching &amp; Skill Institute item{totalMatches === 1 ? '' : 's'} for &ldquo;{instituteSearchQuery}&rdquo;
                </span>
                <button
                  type="button"
                  onClick={() => setInstituteSearchOpen(false)}
                  className="text-slate-500 hover:text-slate-900 font-black cursor-pointer"
                >
                  Close
                </button>
              </div>

              {totalMatches === 0 ? (
                <div className="text-xs text-slate-600 py-3 text-center">
                  No matching items found. Try searching &ldquo;Abacus&rdquo;, &ldquo;Vedic Maths&rdquo;, &ldquo;Phonics&rdquo;, &ldquo;Chess&rdquo;, &ldquo;Batches&rdquo;, or &ldquo;Fee&rdquo;.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {erpAndLabModules.map((mod) => (
                    <button
                      key={mod.title}
                      type="button"
                      onClick={() => {
                        mod.action();
                        setInstituteSearchOpen(false);
                      }}
                      className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-white hover:bg-teal-50 border border-slate-200 text-left cursor-pointer transition-colors"
                    >
                      <div className="min-w-0">
                        <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-md bg-teal-100 text-teal-900">
                          {mod.badge}
                        </span>
                        <div className="text-xs font-black text-slate-900 truncate mt-1">{mod.title}</div>
                        <div className="text-[11px] text-slate-500 truncate">{mod.desc}</div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-teal-700 shrink-0" />
                    </button>
                  ))}

                  {matchedPrograms.map((prog) => (
                    <button
                      key={prog.id}
                      type="button"
                      onClick={() => {
                        setZoneMode('programs');
                        void openProgramPlayer(prog);
                        setInstituteSearchOpen(false);
                      }}
                      className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-white hover:bg-amber-50 border border-slate-200 text-left cursor-pointer transition-colors"
                    >
                      <div className="min-w-0">
                        <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-md bg-amber-100 text-amber-900">
                          Program #{prog.number} · {prog.category}
                        </span>
                        <div className="text-xs font-black text-slate-900 truncate mt-1">{prog.title}</div>
                        <div className="text-[11px] text-slate-500 truncate">{prog.tagline}</div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-amber-700 shrink-0" />
                    </button>
                  ))}

                  {matchedBatches.map((batch) => (
                    <button
                      key={batch.id}
                      type="button"
                      onClick={() => {
                        setZoneMode('institute');
                        setSelectedProgram(null);
                        setInstSubTab('batches');
                        setInstituteSearchOpen(false);
                      }}
                      className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-white hover:bg-indigo-50 border border-slate-200 text-left cursor-pointer transition-colors"
                    >
                      <div className="min-w-0">
                        <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-md bg-indigo-100 text-indigo-900">
                          Batch · {batch.programId}
                        </span>
                        <div className="text-xs font-black text-slate-900 truncate mt-1">{batch.batchName}</div>
                        <div className="text-[11px] text-slate-500 truncate">
                          Trainer: {batch.trainerName} · {batch.schedule}
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-indigo-700 shrink-0" />
                    </button>
                  ))}

                  {matchedInstStudents.map((stu) => (
                    <button
                      key={stu.id}
                      type="button"
                      onClick={() => {
                        setZoneMode('institute');
                        setSelectedProgram(null);
                        setInstSubTab('students');
                        setInstituteSearchOpen(false);
                      }}
                      className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-white hover:bg-emerald-50 border border-slate-200 text-left cursor-pointer transition-colors"
                    >
                      <div className="min-w-0">
                        <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-900">
                          Academy Student · {stu.grade}
                        </span>
                        <div className="text-xs font-black text-slate-900 truncate mt-1">{stu.name}</div>
                        <div className="text-[11px] text-slate-500 truncate">Program: {stu.programId}</div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-emerald-700 shrink-0" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })()}
      </div>
      )}

      {zoneNotice && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-950 text-xs font-bold flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{zoneNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => setZoneNotice(null)}
            className="text-emerald-700 hover:text-emerald-950 text-xs font-black cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* VIEW 1: SPECIFIC SKILL COURSE PLAYER */}
      {zoneMode === 'programs' && selectedProgram && (
        <div className="space-y-5">
          {/* Sub-Nav Bar inside Course Player */}
          <div className="bg-white rounded-2xl p-3 border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { id: 'lessons' as const, label: 'Step-by-Step Lessons', icon: BookOpen },
                { id: 'worksheets' as const, label: 'Worksheets & Project', icon: FileText },
                { id: 'quiz' as const, label: 'Scored Assessment Quiz', icon: ClipboardCheck },
                { id: 'certificate' as const, label: 'Progress & Certificate', icon: Award },
              ].map((t) => {
                const Icon = t.icon;
                const active = courseViewTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setCourseViewTab(t.id)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-black cursor-pointer flex items-center gap-1.5 transition-all ${
                      active
                        ? 'bg-slate-900 text-white shadow-xs'
                        : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {onOpenCoreSkillLab &&
                (selectedProgram.id === 'vedic-maths' ||
                  selectedProgram.id === 'abacus' ||
                  selectedProgram.id === 'phonics') && (
                  <button
                    type="button"
                    onClick={() =>
                      onOpenCoreSkillLab(selectedProgram.id as 'vedic-maths' | 'abacus' | 'phonics')
                    }
                    className="px-3.5 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black cursor-pointer"
                  >
                    Open Interactive Practice Studio
                  </button>
                )}
              {selectedProgram.recommendedLinkedRoute && (
                <button
                  type="button"
                  onClick={() => onNavigateTab(selectedProgram.recommendedLinkedRoute!)}
                  className="px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-800 text-xs font-bold cursor-pointer"
                >
                  Open Companion Practice Studio
                </button>
              )}
              {!activeEnrollment ? (
                <button
                  type="button"
                  onClick={() => handleIndependentEnroll(selectedProgram)}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black cursor-pointer shadow-xs"
                >
                  + Enrol Independently (Free Tracking)
                </button>
              ) : (
                <span className="px-3 py-1.5 rounded-xl bg-emerald-100 text-emerald-900 border border-emerald-300 text-xs font-black">
                  ✓ Enrolled ({activeEnrollment.completedModuleIds.length}/{loadedCurriculum?.modules.length || 3} Levels Done)
                </span>
              )}
            </div>
          </div>

          {loadingCurriculum && (
            <div className="p-8 bg-white rounded-3xl border border-slate-200 text-center text-xs font-bold text-slate-600">
              Loading verified curriculum modules, worked examples, and quiz bank...
            </div>
          )}

          {/* LESSONS TAB (Horizontal Curriculum Levels Above Full-Width Reading Area) */}
          {!loadingCurriculum && loadedCurriculum && courseViewTab === 'lessons' && (
            <div className="space-y-4">
              {/* Horizontal Module Selector Bar directly above Lesson Reader */}
              <div className="bg-white rounded-2xl p-3.5 border border-slate-200 shadow-xs space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-600">
                    <span className="font-black uppercase tracking-wider text-slate-700">
                      Curriculum Modules ({filteredModules.length})
                    </span>
                    <span className="hidden sm:inline text-slate-300">•</span>
                    <span className="hidden md:inline">
                      <strong>Prerequisites:</strong> {loadedCurriculum.prerequisites}
                    </span>
                  </div>
                  <select
                    aria-label="Filter module level"
                    value={levelFilter}
                    onChange={(e) => {
                      setLevelFilter(e.target.value as 'All' | SkillCourseLevel);
                      setActiveLessonIndex(0);
                    }}
                    className="text-xs font-bold border border-slate-200 rounded-lg px-2.5 py-1 bg-slate-50 cursor-pointer"
                  >
                    <option value="All">All Levels (3)</option>
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>

                <div
                  role="tablist"
                  aria-label="Skill Course Curriculum Modules"
                  data-testid="institute-lessons-horizontal-nav"
                  className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
                >
                  {filteredModules.map((mod, idx) => {
                    const isDone = activeEnrollment?.completedModuleIds.includes(mod.id);
                    const isSel = activeLessonIndex === idx;
                    return (
                      <button
                        key={mod.id}
                        type="button"
                        role="tab"
                        aria-selected={isSel}
                        onClick={() => {
                          setActiveLessonIndex(idx);
                          setRevealedExerciseAnswers({});
                        }}
                        className={`shrink-0 flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                          isSel
                            ? 'bg-gradient-to-r from-[#0b2358] to-[#1d4ed8] border-[#0b2358] text-white shadow-sm'
                            : 'bg-slate-50 hover:bg-sky-50 border-slate-200 text-slate-800'
                        }`}
                      >
                        <span
                          className={`px-2 py-0.5 rounded-md text-[10px] font-black shrink-0 ${
                            isSel
                              ? 'bg-amber-400 text-slate-950'
                              : mod.level === 'Beginner'
                              ? 'bg-emerald-100 text-emerald-900'
                              : mod.level === 'Intermediate'
                              ? 'bg-amber-100 text-amber-900'
                              : 'bg-purple-100 text-purple-900'
                          }`}
                        >
                          {mod.level}
                        </span>
                        <span className="text-xs font-black whitespace-nowrap">
                          {mod.title}
                        </span>
                        <span className={`text-[10px] font-bold flex items-center gap-0.5 shrink-0 ${isSel ? 'text-sky-200' : 'text-slate-500'}`}>
                          <Clock className="w-3 h-3" />
                          {mod.durationMinutes}m
                        </span>
                        {isDone && (
                          <CheckCircle2 className={`w-3.5 h-3.5 shrink-0 ${isSel ? 'text-emerald-300' : 'text-emerald-600'}`} />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Full-Width Active Lesson Detail */}
              <div>
                {(() => {
                  const mod = filteredModules[activeLessonIndex] || filteredModules[0];
                  if (!mod) return null;
                  const isDone = activeEnrollment?.completedModuleIds.includes(mod.id);
                  return (
                    <div className="bg-white rounded-3xl p-5 sm:p-7 border border-slate-200 shadow-xs space-y-6">
                      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                        <div className="space-y-1">
                          <span className="text-[11px] font-black uppercase tracking-wider text-indigo-700">
                            {mod.level} Module · {mod.durationMinutes} Minutes
                          </span>
                          <h2 className="text-lg sm:text-xl font-display font-black text-slate-900">
                            {mod.title}
                          </h2>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleModuleComplete(mod.id)}
                          className={`px-4 py-2 rounded-xl text-xs font-black cursor-pointer transition-colors flex items-center gap-1.5 ${
                            isDone
                              ? 'bg-emerald-600 text-white'
                              : 'bg-slate-900 hover:bg-slate-800 text-white'
                          }`}
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          <span>{isDone ? 'Completed ✓' : 'Mark Lesson Complete'}</span>
                        </button>
                      </div>

                      {/* Learning Objectives */}
                      <div className="p-4 rounded-2xl bg-sky-50/70 border border-sky-200 space-y-1.5">
                        <h3 className="text-xs font-black text-sky-950 uppercase tracking-wider">
                          Learning Objectives
                        </h3>
                        <ul className="list-disc pl-5 space-y-1 text-xs text-slate-800 font-medium">
                          {mod.objectives.map((obj, idx) => (
                            <li key={idx}>{obj}</li>
                          ))}
                        </ul>
                      </div>

                      {/* Core Concept Explanation */}
                      <div className="space-y-2.5">
                        <h3 className="text-sm font-black text-slate-900">
                          Step-by-Step Method &amp; Concept Rules
                        </h3>
                        {mod.conceptExplanation.map((para, idx) => (
                          <p key={idx} className="text-xs sm:text-sm text-slate-700 leading-relaxed bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
                            {para}
                          </p>
                        ))}
                      </div>

                      {/* Worked Examples */}
                      <div className="space-y-3">
                        <h3 className="text-sm font-black text-slate-900">Worked Examples</h3>
                        {mod.workedExamples.map((ex, idx) => (
                          <div key={idx} className="p-4 rounded-2xl bg-indigo-50/60 border border-indigo-200 space-y-2">
                            <div className="text-xs font-black text-indigo-950">{ex.prompt}</div>
                            <ol className="list-decimal pl-5 space-y-1 text-xs text-slate-700">
                              {ex.steps.map((step, sIdx) => (
                                <li key={sIdx}>{step}</li>
                              ))}
                            </ol>
                            <div className="text-xs font-black text-emerald-800 bg-emerald-100/70 inline-block px-2.5 py-1 rounded-lg">
                              Result: {ex.finalAnswer}
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Practice Exercises with Hidden-by-Default Answer Keys */}
                      <div className="space-y-3">
                        <h3 className="text-sm font-black text-slate-900">
                          Guided Practice Exercises ({mod.practiceExercises.length})
                        </h3>
                        <div className="space-y-2.5">
                          {mod.practiceExercises.map((ex) => {
                            const isShown = Boolean(revealedExerciseAnswers[ex.qNo]);
                            return (
                              <div key={ex.qNo} className="p-3.5 rounded-2xl border border-slate-200 bg-white space-y-2">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <span className="text-xs font-bold text-slate-900">
                                    Q{ex.qNo}. {ex.question}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setRevealedExerciseAnswers((prev) => ({
                                        ...prev,
                                        [ex.qNo]: !prev[ex.qNo],
                                      }))
                                    }
                                    className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-[11px] font-bold cursor-pointer flex items-center gap-1"
                                  >
                                    {isShown ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                                    <span>{isShown ? 'Hide Answer' : 'Check Answer'}</span>
                                  </button>
                                </div>
                                {ex.hint && !isShown && (
                                  <p className="text-[11px] text-slate-500">Hint: {ex.hint}</p>
                                )}
                                {isShown && (
                                  <div className="p-2 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-900">
                                    Answer: {ex.answer}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </div>
            </div>
          )}

          {/* WORKSHEETS & CAPSTONE PROJECT TAB */}
          {!loadingCurriculum && loadedCurriculum && courseViewTab === 'worksheets' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-black text-slate-900">
                    Printable Practice Worksheets
                  </h2>
                  <button
                    type="button"
                    onClick={() =>
                      setPrintPreviewDoc({
                        title: `${selectedProgram.title} — Practice Worksheets`,
                        subtitle: `${selectedProgram.category} · ${loadedCurriculum.worksheetActivities.length} Practice Sheets`,
                        headerTag: 'WORKSHEET',
                        sections: loadedCurriculum.worksheetActivities.map((ws) => ({
                          heading: ws.title,
                          body: ws.instructions,
                          bullets: ws.tasks,
                        })),
                        filename: `${selectedProgram.id}_practice_worksheets`,
                      })
                    }
                    className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer flex items-center gap-1.5"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Preview &amp; Print / PDF (A4)</span>
                  </button>
                </div>
                {loadedCurriculum.worksheetActivities.map((ws, i) => (
                  <div key={i} className="p-4 rounded-2xl bg-amber-50/60 border border-amber-200 space-y-2">
                    <h3 className="text-sm font-black text-slate-900">{ws.title}</h3>
                    <p className="text-xs text-slate-600">{ws.instructions}</p>
                    <ul className="space-y-1.5 text-xs font-bold text-slate-800 pt-1">
                      {ws.tasks.map((t, idx) => (
                        <li key={idx} className="p-2 rounded-xl bg-white border border-amber-100">
                          {t}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>

              <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
                <h2 className="text-base font-black text-slate-900">
                  Capstone Project: {loadedCurriculum.capstoneProject.title}
                </h2>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {loadedCurriculum.capstoneProject.brief}
                </p>
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
                  <span className="text-[11px] font-black uppercase text-slate-600">Evaluation Rubric</span>
                  <ul className="list-disc pl-5 text-xs text-slate-700 space-y-1">
                    {loadedCurriculum.capstoneProject.rubric.map((r, idx) => (
                      <li key={idx}>{r}</li>
                    ))}
                  </ul>
                </div>
                <textarea
                  rows={4}
                  value={projectSubmissionText}
                  onChange={(e) => setProjectSubmissionText(e.target.value)}
                  placeholder="Write your project notes, observations, or link your practice log here..."
                  className="w-full p-3 rounded-xl border border-slate-200 text-xs"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!projectSubmissionText.trim()) return;
                    setEnrollments((prev) =>
                      prev.map((e) =>
                        e.userId === userId && e.programId === selectedProgram.id
                          ? { ...e, projectSubmittedNote: projectSubmissionText.trim() }
                          : e
                      )
                    );
                    setZoneNotice('Capstone project notes saved to your independent learner profile.');
                  }}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black cursor-pointer"
                >
                  Save Project Submission
                </button>
              </div>
            </div>
          )}

          {/* QUIZ TAB */}
          {!loadingCurriculum && loadedCurriculum && courseViewTab === 'quiz' && (
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <h2 className="text-base font-black text-slate-900">
                    Skill Certification Quiz ({loadedCurriculum.quiz.length} Questions)
                  </h2>
                  <p className="text-xs text-slate-500">
                    Score 60% or above to unlock your printable Skill Completion Certificate.
                  </p>
                </div>
                {quizSubmitted && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuizAnswers({});
                      setQuizSubmitted(false);
                    }}
                    className="px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold cursor-pointer"
                  >
                    Retake Quiz
                  </button>
                )}
              </div>

              <div className="space-y-4">
                {loadedCurriculum.quiz.map((q, idx) => {
                  const chosen = quizAnswers[q.id];
                  return (
                    <div key={q.id} className="p-4 rounded-2xl border border-slate-200 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-black text-slate-900">
                          {idx + 1}. {q.question}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-slate-100 text-[10px] font-bold text-slate-600">
                          {q.level}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {q.options.map((opt, optIdx) => {
                          const isSelected = chosen === optIdx;
                          const isCorrect = q.correctIndex === optIdx;
                          let cls = 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-800';
                          if (quizSubmitted) {
                            if (isCorrect) cls = 'bg-emerald-100 border-emerald-400 text-emerald-950';
                            else if (isSelected) cls = 'bg-rose-100 border-rose-400 text-rose-950';
                          } else if (isSelected) {
                            cls = 'bg-indigo-600 border-indigo-700 text-white';
                          }
                          return (
                            <button
                              key={optIdx}
                              type="button"
                              disabled={quizSubmitted}
                              onClick={() =>
                                setQuizAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                              }
                              className={`p-2.5 rounded-xl border text-left text-xs font-bold cursor-pointer transition-colors ${cls}`}
                            >
                              {String.fromCharCode(65 + optIdx)}. {opt}
                            </button>
                          );
                        })}
                      </div>

                      {quizSubmitted && (
                        <div className="p-2.5 rounded-xl bg-sky-50 border border-sky-200 text-xs text-sky-950">
                          <strong>Explanation:</strong> {q.explanation}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {!quizSubmitted ? (
                <button
                  type="button"
                  onClick={handleSubmitSkillQuiz}
                  className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black cursor-pointer shadow-sm"
                >
                  Submit &amp; Score Assessment
                </button>
              ) : (
                <div className="p-4 rounded-2xl bg-indigo-50 border border-indigo-200 flex flex-wrap items-center justify-between gap-3">
                  <div className="text-sm font-black text-indigo-950">
                    Your Score:{' '}
                    {loadedCurriculum.quiz.filter((q) => quizAnswers[q.id] === q.correctIndex).length} /{' '}
                    {loadedCurriculum.quiz.length}
                  </div>
                  <button
                    type="button"
                    onClick={() => setCourseViewTab('certificate')}
                    className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black cursor-pointer"
                  >
                    View Progress &amp; Certificate
                  </button>
                </div>
              )}
            </div>
          )}

          {/* PROGRESS & CERTIFICATE TAB */}
          {courseViewTab === 'certificate' && (
            <div className="bg-white rounded-3xl p-6 sm:p-8 border-2 border-amber-300 shadow-sm space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-amber-100 pb-4">
                <div>
                  <h2 className="text-lg font-black text-slate-900">
                    Skill Program Progress &amp; Completion Certificate
                  </h2>
                  <p className="text-xs text-slate-600">{selectedProgram.certificationRule}</p>
                </div>
                {activeEnrollment?.certificateCode && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        downloadTextAsPdf({
                          title: `Certificate of Skill Achievement - ${selectedProgram.title}`,
                          subtitle: `Awarded to ${activeEnrollment.studentName}`,
                          metaLines: [
                            `Certificate ID: ${activeEnrollment.certificateCode}`,
                            `Category: ${selectedProgram.category} | Quiz Score: ${activeEnrollment.quizBestScore}/${activeEnrollment.quizTotal}`,
                            `Date Issued: ${activeEnrollment.certificateIssuedAt || new Date().toISOString().slice(0, 10)}`,
                          ],
                          sections: [
                            {
                              heading: 'Verification Statement',
                              body: `This certifies that ${activeEnrollment.studentName} has successfully completed the curriculum assessment for ${selectedProgram.title} on MyStudyZone Coaching & Skill Development Zone (mystudyzone.in).`,
                            },
                          ],
                          filename: `certificate_${selectedProgram.id}_${activeEnrollment.studentName}`,
                        })
                      }
                      className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black cursor-pointer flex items-center gap-1.5"
                    >
                      <Download className="w-4 h-4" />
                      <span>Download PDF</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setPrintPreviewDoc({
                          title: `Certificate of Skill Achievement — ${selectedProgram.title}`,
                          subtitle: `Awarded to ${activeEnrollment.studentName} · MyStudyZone Coaching & Skill Academy`,
                          headerTag: 'SKILL CERTIFICATE',
                          paperSize: 'a4',
                          orientation: 'landscape',
                          metaItems: [
                            { label: 'Learner', value: activeEnrollment.studentName },
                            { label: 'Program', value: selectedProgram.title },
                            { label: 'Certificate ID', value: activeEnrollment.certificateCode || '' },
                            { label: 'Quiz Score', value: `${activeEnrollment.quizBestScore}/${activeEnrollment.quizTotal}` },
                          ],
                          sections: [
                            {
                              heading: 'Verification Statement',
                              body: `This certifies that ${activeEnrollment.studentName} has successfully completed the curriculum assessment for ${selectedProgram.title} (${selectedProgram.category}) on MyStudyZone (mystudyzone.in).`,
                            },
                          ],
                          signatures: ['Academy Director', `Issued: ${activeEnrollment.certificateIssuedAt || new Date().toISOString().slice(0, 10)}`],
                          filename: `certificate_${selectedProgram.id}_${activeEnrollment.studentName.replace(/\s+/g, '_')}`,
                        })
                      }
                      className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-black cursor-pointer flex items-center gap-1.5"
                    >
                      <Printer className="w-4 h-4" />
                      <span>Preview &amp; Print (A4)</span>
                    </button>
                  </div>
                )}
              </div>

              {activeEnrollment?.certificateCode ? (
                <div className="p-6 sm:p-10 rounded-3xl bg-gradient-to-br from-amber-50 via-white to-indigo-50 border-4 border-double border-amber-400 text-center space-y-3">
                  <Trophy className="w-12 h-12 mx-auto text-amber-500" />
                  <p className="text-[11px] font-black uppercase tracking-widest text-amber-800">
                    MyStudyZone · Certificate of Skill Achievement
                  </p>
                  <h3 className="text-2xl font-display font-black text-slate-900">
                    {activeEnrollment.studentName}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-700 max-w-xl mx-auto">
                    has successfully completed the assessment for{' '}
                    <strong>{selectedProgram.title}</strong> ({selectedProgram.category}) as an independent learner.
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-4 pt-3 text-xs font-bold text-slate-600">
                    <span>Best Quiz Score: {activeEnrollment.quizBestScore}/{activeEnrollment.quizTotal}</span>
                    <span>•</span>
                    <span>Certificate ID: {activeEnrollment.certificateCode}</span>
                    <span>•</span>
                    <span>Date: {activeEnrollment.certificateIssuedAt}</span>
                  </div>
                </div>
              ) : (
                <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 text-center space-y-2">
                  <Award className="w-10 h-10 mx-auto text-slate-400" />
                  <h3 className="text-sm font-black text-slate-900">Certificate Locked</h3>
                  <p className="text-xs text-slate-600 max-w-md mx-auto">
                    Score at least 60% in the Skill Certification Quiz (3/5) to unlock your official downloadable Certificate ID.
                  </p>
                  <button
                    type="button"
                    onClick={() => setCourseViewTab('quiz')}
                    className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-black cursor-pointer"
                  >
                    Go to Certification Quiz
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* VIEW 2: ALL 18 PROGRAMS DIRECTORY (DEFAULT) */}
      {zoneMode === 'programs' && !selectedProgram && (
        <div className="space-y-5">
          {/* Search & Category Filter */}
          <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search Abacus, Vedic Maths, Chess, Rubik's Cube, Phonics..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold"
                />
              </div>
              <span className="text-xs font-bold text-slate-600">
                Showing {visiblePrograms.length} of 18 Learning Programs
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-xl text-[11px] font-black cursor-pointer transition-colors ${
                    selectedCategory === cat
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* 18 Programs Card Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {visiblePrograms.map((prog) => {
              const enr = myEnrollments.find((e) => e.programId === prog.id);
              const isPremiumSkill =
                prog.id === 'abacus' || prog.id === 'vedic-maths' || prog.id === 'phonics';
              return (
                <div
                  key={prog.id}
                  className="group bg-white rounded-3xl p-5 border border-slate-200 hover:border-indigo-300 shadow-xs flex flex-col justify-between gap-4 transition-all"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <DashboardCardIcon
                          id={prog.id}
                          title={prog.title}
                          size="md"
                          isExtraCourse={isPremiumSkill}
                          unlocked={isPremiumSkill ? extraSkillSub.unlocked : undefined}
                        />
                        <div className="min-w-0">
                          <span className="px-2 py-0.5 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-800 text-[10px] font-black inline-block mb-1">
                            #{prog.number} · {prog.category}
                          </span>
                          <h2 className="text-base font-display font-black text-slate-900 leading-snug">
                            {prog.title}
                          </h2>
                        </div>
                      </div>
                      {enr && (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900 text-[10px] font-black shrink-0">
                          Enrolled
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">{prog.tagline}</p>

                    <div className="flex flex-wrap gap-2 text-[10px] font-bold text-slate-500 pt-1">
                      <span>{prog.ageGroup}</span>
                      <span>•</span>
                      <span>{prog.durationWeeks} Weeks Track</span>
                    </div>

                    <ul className="space-y-1 text-[11px] text-slate-700 pt-1">
                      {prog.outcomes.slice(0, 2).map((o, i) => (
                        <li key={i} className="flex items-start gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{o}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => handleIndependentEnroll(prog)}
                      className="flex-1 py-2 px-3 rounded-xl bg-slate-900 hover:bg-indigo-700 text-white text-xs font-black cursor-pointer transition-colors"
                    >
                      {enr ? 'Continue Course' : 'Enrol & Start Learning'}
                    </button>
                    {onOpenCoreSkillLab &&
                      (prog.id === 'vedic-maths' ||
                        prog.id === 'abacus' ||
                        prog.id === 'phonics') && (
                        <button
                          type="button"
                          onClick={() =>
                            onOpenCoreSkillLab(prog.id as 'vedic-maths' | 'abacus' | 'phonics')
                          }
                          className="py-2 px-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black cursor-pointer"
                        >
                          Practice Lab
                        </button>
                      )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* VIEW 3: COACHING INSTITUTE & SKILL ACADEMY OWNER PORTAL */}
      {(activeSection === 'student-management' ||
        activeSection === 'faculty-management' ||
        activeSection === 'teaching-resources' ||
        activeSection === 'examination-centre' ||
        activeSection === 'settings') &&
        !isInstituteAdminAuthorized && (
        <div className="bg-white rounded-3xl p-8 border border-amber-200 text-center space-y-4">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center">
            <Lock className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-black text-slate-900">
            Coaching Institute Portal Authentication Required
          </h2>
          <p className="text-xs text-slate-600 max-w-md mx-auto leading-relaxed">
            Sign in or register as a Coaching &amp; Skill Institute Administrator to manage batches, trainers, fee ledgers, and issue certificates. Independent students can continue using the 18 Skill Programs freely!
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {onOpenAuth && (
              <>
                <button
                  type="button"
                  onClick={() => onOpenAuth('institute_admin')}
                  className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-black cursor-pointer"
                >
                  Coaching Institute Login
                </button>
                <button
                  type="button"
                  onClick={() => onOpenAuth('register', 'institute_admin')}
                  className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-black cursor-pointer"
                >
                  Register Coaching Institute
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => setActiveSection('courses')}
              className="px-5 py-2.5 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-900 text-xs font-black cursor-pointer"
            >
              Browse 18 Skill Programs
            </button>
          </div>
        </div>
      )}

      {(activeSection === 'student-management' ||
        activeSection === 'faculty-management' ||
        activeSection === 'teaching-resources' ||
        activeSection === 'examination-centre' ||
        activeSection === 'settings') &&
        isInstituteAdminAuthorized && (
        <div className="space-y-5">
          {/* Sub-Tabs & Institute Selector */}
          <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { id: 'batches' as const, label: `Batches & Schedule (${instituteBatches.length})`, icon: Layers },
                { id: 'students' as const, label: `Student Roster & Attendance (${activeInstStudents.length})`, icon: Users },
                { id: 'courses' as const, label: `Courses, Trainers & Quizzes`, icon: BookOpen },
                { id: 'fees' as const, label: 'Fee Ledger & Certificates', icon: CreditCard },
                { id: 'register' as const, label: '+ Register Institute', icon: Plus },
              ].map((t) => {
                const Icon = t.icon;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setInstSubTab(t.id)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-black cursor-pointer flex items-center gap-1.5 ${
                      instSubTab === t.id
                        ? 'bg-emerald-700 text-white'
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>

            {ownedInstitutes.length > 0 && (
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-900 text-[10px] font-black">
                  Status: {(activeInstitute as any)?.verificationStatus || 'PENDING_VERIFICATION'}
                </span>
                <select
                  value={activeInstitute?.id || ''}
                  onChange={(e) => setActiveInstituteId(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-emerald-300 bg-emerald-50 text-emerald-950 text-xs font-black cursor-pointer"
                >
                  {ownedInstitutes.map((inst) => (
                    <option key={inst.id} value={inst.id}>
                      {inst.instituteName} ({inst.city})
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* REGISTER INSTITUTE TAB */}
          {(instSubTab === 'register' || ownedInstitutes.length === 0) && (
            <form
              onSubmit={handleRegisterInstitute}
              className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4 max-w-3xl"
            >
              <h2 className="text-base font-black text-slate-900">
                Register Coaching Institute / Abacus Centre / Skill Academy
              </h2>
              <p className="text-xs text-slate-600">
                Each registered academy maintains isolated student batches, attendance registers, fee ledgers, and completion certificates.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Institute / Academy Name *</label>
                  <input
                    type="text"
                    required
                    value={regInstName}
                    onChange={(e) => setRegInstName(e.target.value)}
                    placeholder="e.g. BrightMind Abacus & Vedic Academy"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Institute Category</label>
                  <select
                    value={regInstType}
                    onChange={(e) => setRegInstType(e.target.value as CoachingInstituteRecord['instituteType'])}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  >
                    <option value="Abacus & Vedic Maths Centre">Abacus &amp; Vedic Maths Centre</option>
                    <option value="Coaching Class">Coaching Class</option>
                    <option value="Skill Academy">Skill Academy</option>
                    <option value="Multi-Program Institute">Multi-Program Institute</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">City / Town *</label>
                  <input
                    type="text"
                    required
                    value={regCity}
                    onChange={(e) => setRegCity(e.target.value)}
                    placeholder="e.g. Pune"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Director / Coordinator Name</label>
                  <input
                    type="text"
                    value={regDirector}
                    onChange={(e) => setRegDirector(e.target.value)}
                    placeholder="Your name"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Contact Phone</label>
                  <input
                    type="tel"
                    value={regPhone}
                    onChange={(e) => setRegPhone(e.target.value)}
                    placeholder="10-digit contact"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">
                  Programs Offered by Your Institute ({regPrograms.length} selected)
                </label>
                <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto p-2 bg-slate-50 rounded-xl border border-slate-200">
                  {ALL_18_SKILL_PROGRAMS.map((p) => {
                    const checked = regPrograms.includes(p.id);
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() =>
                          setRegPrograms((prev) =>
                            checked ? prev.filter((id) => id !== p.id) : [...prev, p.id]
                          )
                        }
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer border ${
                          checked
                            ? 'bg-emerald-600 text-white border-emerald-700'
                            : 'bg-white text-slate-700 border-slate-200'
                        }`}
                      >
                        {p.number}. {p.title}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black cursor-pointer"
              >
                Create Coaching Institute Workspace
              </button>
            </form>
          )}

          {/* BATCHES & SCHEDULE TAB */}
          {activeInstitute && instSubTab === 'batches' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <form
                onSubmit={handleCreateBatch}
                className="lg:col-span-5 bg-white rounded-3xl p-5 border border-slate-200 shadow-xs space-y-3 text-xs"
              >
                <h2 className="text-sm font-black text-slate-900">Create New Batch</h2>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Batch Name *</label>
                  <input
                    type="text"
                    required
                    value={newBatchName}
                    onChange={(e) => setNewBatchName(e.target.value)}
                    placeholder="e.g. Evening Abacus Batch A"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Program</label>
                  <select
                    value={newBatchProgram}
                    onChange={(e) => setNewBatchProgram(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  >
                    {ALL_18_SKILL_PROGRAMS.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.number}. {p.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Assigned Trainer</label>
                  <input
                    type="text"
                    value={newBatchTrainer}
                    onChange={(e) => setNewBatchTrainer(e.target.value)}
                    placeholder={activeInstitute.directorName}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Class Schedule</label>
                  <input
                    type="text"
                    value={newBatchSchedule}
                    onChange={(e) => setNewBatchSchedule(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black cursor-pointer"
                >
                  + Add Batch
                </button>
              </form>

              <div className="lg:col-span-7 bg-white rounded-3xl p-5 border border-slate-200 shadow-xs space-y-3">
                <h2 className="text-sm font-black text-slate-900">
                  Active Batches ({instituteBatches.length})
                </h2>
                {instituteBatches.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    No batches created yet for {activeInstitute.instituteName}. Add your first batch on the left.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {instituteBatches.map((b) => {
                      const prog = ALL_18_SKILL_PROGRAMS.find((p) => p.id === b.programId);
                      const count = activeInstStudents.filter((s) => s.batchId === b.id).length;
                      return (
                        <div key={b.id} className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <div className="text-xs font-black text-slate-900">{b.batchName}</div>
                            <div className="text-[11px] text-slate-600">
                              {prog?.title} · Trainer: {b.trainerName} · {b.schedule}
                            </div>
                          </div>
                          <span className="px-2.5 py-1 rounded-full bg-indigo-100 text-indigo-900 text-[11px] font-black">
                            {count} Students
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STUDENTS & ATTENDANCE TAB */}
          {activeInstitute && instSubTab === 'students' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <form
                onSubmit={handleAddInstituteStudent}
                className="lg:col-span-4 bg-white rounded-3xl p-5 border border-slate-200 shadow-xs space-y-3 text-xs"
              >
                <h2 className="text-sm font-black text-slate-900">Admit Student to Institute</h2>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Student Full Name *</label>
                  <input
                    type="text"
                    required
                    value={stuName}
                    onChange={(e) => setStuName(e.target.value)}
                    placeholder="e.g. Aarav Deshmukh"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Parent Mobile</label>
                    <input
                      type="tel"
                      value={stuMobile}
                      onChange={(e) => setStuMobile(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">School Class</label>
                    <input
                      type="text"
                      value={stuGrade}
                      onChange={(e) => setStuGrade(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200"
                    />
                  </div>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Assign Batch</label>
                  <select
                    value={stuBatchId}
                    onChange={(e) => setStuBatchId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  >
                    {instituteBatches.length === 0 ? (
                      <option value="unassigned">General Batch</option>
                    ) : (
                      instituteBatches.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.batchName}
                        </option>
                      ))
                    )}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Total Course Fee (₹)</label>
                    <input
                      type="number"
                      value={stuFeeTotal}
                      onChange={(e) => setStuFeeTotal(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Paid Today (₹)</label>
                    <input
                      type="number"
                      value={stuFeePaid}
                      onChange={(e) => setStuFeePaid(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black cursor-pointer"
                >
                  + Enrol Student
                </button>
              </form>

              <div className="lg:col-span-8 bg-white rounded-3xl p-5 border border-slate-200 shadow-xs space-y-3">
                <h2 className="text-sm font-black text-slate-900">
                  Student Roster &amp; Daily Attendance
                </h2>
                {activeInstStudents.length === 0 ? (
                  <p className="text-xs text-slate-500">No students enrolled yet.</p>
                ) : (
                  <div className="space-y-2.5">
                    {activeInstStudents.map((stu) => (
                      <div key={stu.id} className="p-3.5 rounded-2xl border border-slate-200 flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <div className="text-xs font-black text-slate-900">
                            {stu.name} ({stu.grade})
                          </div>
                          <div className="text-[11px] text-slate-500">
                            Mobile: {stu.mobile} · Attendance: {stu.attendancePresent}/{stu.attendanceTotal} sessions
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleMarkAttendance(stu.id, true)}
                            className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold cursor-pointer"
                          >
                            + Present
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMarkAttendance(stu.id, false)}
                            className="px-2.5 py-1 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-800 text-[11px] font-bold cursor-pointer"
                          >
                            Absent
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* CUSTOM COURSES, TRAINERS, MATERIALS & QUIZZES TAB */}
          {activeInstitute && instSubTab === 'courses' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 text-xs">
              <div className="lg:col-span-6 bg-white rounded-3xl p-5 border border-slate-200 shadow-xs space-y-3">
                <h2 className="text-sm font-black text-slate-900">
                  Manage Custom Courses, Materials &amp; Quizzes
                </h2>
                <input
                  type="text"
                  value={newCourseTitle}
                  onChange={(e) => setNewCourseTitle(e.target.value)}
                  placeholder="Course title (e.g. Level 2 Rapid Soroban)"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
                <input
                  type="text"
                  value={newCourseQuiz}
                  onChange={(e) => setNewCourseQuiz(e.target.value)}
                  placeholder="Quiz / Assignment prompt title"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
                <textarea
                  rows={2}
                  value={newCourseMaterial}
                  onChange={(e) => setNewCourseMaterial(e.target.value)}
                  placeholder="Study notes / weekly practice instructions..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!newCourseTitle.trim()) return;
                    setCustomCourses((prev) => [
                      {
                        id: `crs_${Date.now().toString(36)}`,
                        instituteId: activeInstitute.id,
                        title: newCourseTitle.trim(),
                        trainer: activeInstitute.directorName,
                        materialNote: newCourseMaterial.trim() || 'Weekly practice sheets',
                        quizTitle: newCourseQuiz.trim() || 'Unit Evaluation',
                      },
                      ...prev,
                    ]);
                    setNewCourseTitle('');
                    setNewCourseMaterial('');
                    setNewCourseQuiz('');
                  }}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black cursor-pointer"
                >
                  + Add Custom Course &amp; Materials
                </button>

                <div className="space-y-2 pt-2">
                  {customCourses
                    .filter((c) => c.instituteId === activeInstitute.id)
                    .map((c) => (
                      <div key={c.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                        <div className="font-black text-slate-900">{c.title}</div>
                        <div className="text-slate-600">Material: {c.materialNote}</div>
                        <div className="text-indigo-700 font-bold">Assessment: {c.quizTitle}</div>
                      </div>
                    ))}
                </div>
              </div>

              <div className="lg:col-span-6 bg-white rounded-3xl p-5 border border-slate-200 shadow-xs space-y-3">
                <h2 className="text-sm font-black text-slate-900">Trainers &amp; Faculty Directory</h2>
                <div className="flex flex-wrap gap-2">
                  <input
                    type="text"
                    value={newTrainerName}
                    onChange={(e) => setNewTrainerName(e.target.value)}
                    placeholder="Trainer full name"
                    className="flex-1 min-w-[140px] px-3 py-2 rounded-xl border border-slate-200"
                  />
                  <input
                    type="text"
                    value={newTrainerSpec}
                    onChange={(e) => setNewTrainerSpec(e.target.value)}
                    placeholder="Specialization"
                    className="flex-1 min-w-[140px] px-3 py-2 rounded-xl border border-slate-200"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newTrainerName.trim()) return;
                      setTrainers((prev) => [
                        {
                          id: `trn_${Date.now().toString(36)}`,
                          instituteId: activeInstitute.id,
                          name: newTrainerName.trim(),
                          specialty: newTrainerSpec.trim() || 'Skill Trainer',
                        },
                        ...prev,
                      ]);
                      setNewTrainerName('');
                    }}
                    className="px-4 py-2 rounded-xl bg-slate-900 text-white font-black cursor-pointer"
                  >
                    + Add Trainer
                  </button>
                </div>

                <div className="space-y-2 pt-2">
                  {trainers
                    .filter((t) => t.instituteId === activeInstitute.id)
                    .map((t) => (
                      <div key={t.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                        <span className="font-black text-slate-900">{t.name}</span>
                        <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900 font-bold">
                          {t.specialty}
                        </span>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          )}

          {/* FEE LEDGER & CERTIFICATES TAB */}
          {activeInstitute && instSubTab === 'fees' && (
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-black text-slate-900">
                  Institute Fee Ledger &amp; Completion Certificates
                </h2>
                <span className="text-xs font-bold text-emerald-800">
                  Total Collected: ₹{activeInstStudents.reduce((acc, s) => acc + s.feePaidInr, 0)}
                </span>
              </div>

              {activeInstStudents.length === 0 ? (
                <p className="text-xs text-slate-500">Admit students first to track fees and issue certificates.</p>
              ) : (
                <div className="space-y-2.5">
                  {activeInstStudents.map((stu) => {
                    const balance = Math.max(0, stu.feeTotalInr - stu.feePaidInr);
                    return (
                      <div key={stu.id} className="p-3.5 rounded-2xl border border-slate-200 flex flex-wrap items-center justify-between gap-3">
                        <div className="text-xs space-y-0.5">
                          <div className="font-black text-slate-900">{stu.name}</div>
                          <div className="text-slate-600">
                            Paid: ₹{stu.feePaidInr} / ₹{stu.feeTotalInr} ·{' '}
                            <strong className={balance === 0 ? 'text-emerald-700' : 'text-amber-700'}>
                              Balance: ₹{balance}
                            </strong>
                          </div>
                          {stu.certificateCode && (
                            <div className="text-emerald-700 font-bold">
                              ✓ Issued Certificate: {stu.certificateCode}
                            </div>
                          )}
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          {balance > 0 && (
                            <button
                              type="button"
                              onClick={() => handleCollectFee(stu.id, balance)}
                              className="px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-[11px] font-black cursor-pointer"
                            >
                              Mark ₹{balance} Paid
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              handleIssueInstituteCertificate(stu.id);
                              if (stu.certificateCode) {
                                downloadTextAsPdf({
                                  title: `Institute Completion Certificate - ${stu.name}`,
                                  subtitle: activeInstitute.instituteName,
                                  metaLines: [
                                    `Certificate ID: ${stu.certificateCode} | Grade: ${stu.grade}`,
                                    `Director: ${activeInstitute.directorName} | City: ${activeInstitute.city}`,
                                  ],
                                  sections: [
                                    {
                                      heading: 'Certification',
                                      body: `This certifies that ${stu.name} (${stu.grade}) has successfully completed training at ${activeInstitute.instituteName} (${activeInstitute.instituteType}).`,
                                    },
                                  ],
                                  filename: `institute_certificate_${stu.name}`,
                                });
                              }
                            }}
                            className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-black cursor-pointer"
                          >
                            {stu.certificateCode ? 'Download PDF Certificate' : 'Issue Certificate'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      )}
      {printPreviewDoc && (
        <UniversalPrintPreviewModal
          document={printPreviewDoc}
          onClose={() => setPrintPreviewDoc(null)}
        />
      )}
    </div>
  );
};
