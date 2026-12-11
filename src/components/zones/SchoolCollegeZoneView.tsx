import React, { useEffect, useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { INSTITUTION_ACADEMIC_MATERIALS, type InstitutionAcademicMaterial } from '../../data/schoolCollege/academicMaterialsCatalog';
import { downloadTextAsPdf } from '../../utils/realFileExports';
import { UniversalPrintPreviewModal } from '../productivity/UniversalPrintPreviewModal';
import type { UniversalPdfDocument } from '../../utils/universalPdfPrintEngine';
import { DashboardCardIcon } from '../DashboardCardArtwork';
import { EmbeddedDigitalClassroomStage } from '../portals/EmbeddedDigitalClassroomStage';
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
  Bell,
  BookOpen,
  Building2,
  Calendar,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  Crown,
  Download,
  FileSpreadsheet,
  GraduationCap,
  Layers,
  Lock,
  MonitorPlay,
  Plus,
  Printer,
  Search,
  Settings,
  ShieldCheck,
  Trash2,
  Users,
  X,
} from 'lucide-react';

export interface InstitutionRecord {
  id: string;
  ownerUserId: string;
  institutionName: string;
  institutionType: 'School (Std 1–10)' | 'Higher Secondary / Jr College (Std 11–12)' | 'Degree College / UG';
  affiliationOrUniversity: string;
  city: string;
  principalName: string;
  contactEmailOrPhone: string;
  departmentsOrClasses: string[];
  academicYear?: string;
  verificationStatus?: 'PENDING_VERIFICATION' | 'VERIFIED';
  createdAt: string;
}

export interface InstitutionMember {
  id: string;
  institutionId: string;
  role: 'student' | 'faculty';
  fullName: string;
  rollOrCode: string;
  classOrDepartment: string;
  attendancePresent: number;
  attendanceTotal: number;
  latestExamName?: string;
  latestMarksPct?: number;
}

export interface InstitutionNotice {
  id: string;
  institutionId: string;
  title: string;
  audience: 'All Campus' | 'Students Only' | 'Faculty & Staff';
  body: string;
  publishedAt: string;
}

const INST_LIST_KEY = 'msz_institutions_v1';
const INST_MEMBERS_KEY = 'msz_institution_members_v1';
const INST_NOTICES_KEY = 'msz_institution_notices_v1';

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export interface SchoolCollegeZoneViewProps {
  userId: string;
  userName: string;
  onNavigateTab?: (tab: string) => void;
  onOpenMembership?: () => void;
  onOpenAuth?: (tab?: 'school_admin' | 'register', registerRole?: 'school_admin') => void;
  onBackHome: () => void;
  activeSidebarSection?: string;
  onSelectSidebarSection?: (sectionId: string) => void;
  portalShellIntegrated?: boolean;
}

export const SchoolCollegeZoneView: React.FC<SchoolCollegeZoneViewProps> = ({
  userId,
  userName,
  onNavigateTab,
  onOpenMembership,
  onOpenAuth,
  onBackHome,
  activeSidebarSection,
  onSelectSidebarSection,
  portalShellIntegrated = false,
}) => {
  const { activeRole, activeBoard } = useApp();
  const isSchoolAdminAuthorized =
    activeRole === 'school_admin' || activeRole === 'admin';

  const [institutions, setInstitutions] = useState<InstitutionRecord[]>(() =>
    readJson<InstitutionRecord[]>(INST_LIST_KEY, [])
  );
  const [members, setMembers] = useState<InstitutionMember[]>(() =>
    readJson<InstitutionMember[]>(INST_MEMBERS_KEY, [])
  );
  const [notices, setNotices] = useState<InstitutionNotice[]>(() =>
    readJson<InstitutionNotice[]>(INST_NOTICES_KEY, [])
  );

  const ownedInstitutions = useMemo(
    () => filterOwnedTenantRecords(institutions, userId, activeRole === 'admin'),
    [institutions, userId, activeRole]
  );

  const [activeInstitutionId, setActiveInstitutionId] = useState<string>(() => {
    const list = filterOwnedTenantRecords(
      readJson<InstitutionRecord[]>(INST_LIST_KEY, []),
      userId,
      activeRole === 'admin'
    );
    return list[0]?.id || '';
  });

  const [internalSection, setInternalSection] = useState<string>('dashboard');
  const activeSection = activeSidebarSection || internalSection;
  const setActiveSection = (sec: string) => {
    setInternalSection(sec);
    onSelectSidebarSection?.(sec);
  };

  // Backwards-compatible mapper for internal search / form switches
  const zoneTab: 'overview' | 'roster' | 'timetable' | 'exams' | 'notices' | 'materials' | 'register' =
    activeSection === 'student-management' || activeSection === 'teacher-management'
      ? 'roster'
      : activeSection === 'class-management'
      ? 'timetable'
      : activeSection === 'examination-centre' || activeSection === 'reports'
      ? 'exams'
      : activeSection === 'announcements'
      ? 'notices'
      : activeSection === 'academic-management'
      ? 'materials'
      : activeSection === 'settings'
      ? 'register'
      : 'overview';

  const setZoneTab = (
    tab: 'overview' | 'roster' | 'timetable' | 'exams' | 'notices' | 'materials' | 'register'
  ) => {
    if (tab === 'roster') setActiveSection('student-management');
    else if (tab === 'timetable') setActiveSection('class-management');
    else if (tab === 'exams') setActiveSection('examination-centre');
    else if (tab === 'notices') setActiveSection('announcements');
    else if (tab === 'materials') setActiveSection('academic-management');
    else if (tab === 'register') setActiveSection('settings');
    else setActiveSection('dashboard');
  };

  const [newDivisionInput, setNewDivisionInput] = useState<string>('');
  const [regAcademicYear, setRegAcademicYear] = useState<string>('2026–27');

  // Registration Form State
  const [regName, setRegName] = useState<string>('');
  const [regType, setRegType] = useState<InstitutionRecord['institutionType']>('School (Std 1–10)');
  const [regAffiliation, setRegAffiliation] = useState<string>('Maharashtra State Board / CBSE / University');
  const [regCity, setRegCity] = useState<string>('');
  const [regPrincipal, setRegPrincipal] = useState<string>(userName || '');
  const [regContact, setRegContact] = useState<string>('');
  const [regDeptsText, setRegDeptsText] = useState<string>('Std 8 Div A, Std 9 Div A, Std 10 Div A');

  // Add Member Form
  const [memRole, setMemRole] = useState<'student' | 'faculty'>('student');
  const [memName, setMemName] = useState<string>('');
  const [memRoll, setMemRoll] = useState<string>('');
  const [memDept, setMemDept] = useState<string>('');

  // Exam Grading Form
  const [examMemberId, setExamMemberId] = useState<string>('');
  const [examTitle, setExamTitle] = useState<string>('Mid-Term Unit Assessment');
  const [examMarksPct, setExamMarksPct] = useState<number>(84);
  const [printingReportStudent, setPrintingReportStudent] = useState<InstitutionMember | null>(null);
  const [printPreviewDoc, setPrintPreviewDoc] = useState<UniversalPdfDocument | null>(null);

  // Notice Composer
  const [noticeTitle, setNoticeTitle] = useState<string>('');
  const [noticeAudience, setNoticeAudience] = useState<InstitutionNotice['audience']>('All Campus');
  const [noticeBody, setNoticeBody] = useState<string>('');

  // Materials Viewer
  const [selectedMaterial, setSelectedMaterial] = useState<InstitutionAcademicMaterial>(
    INSTITUTION_ACADEMIC_MATERIALS[0]
  );
  const [statusBanner, setStatusBanner] = useState<string | null>(null);
  const [collegeSearchQuery, setCollegeSearchQuery] = useState<string>('');
  const [collegeSearchOpen, setCollegeSearchOpen] = useState<boolean>(false);

  useEffect(() => {
    try { localStorage.setItem(INST_LIST_KEY, JSON.stringify(institutions)); } catch {}
  }, [institutions]);
  useEffect(() => {
    try { localStorage.setItem(INST_MEMBERS_KEY, JSON.stringify(members)); } catch {}
  }, [members]);
  useEffect(() => {
    try { localStorage.setItem(INST_NOTICES_KEY, JSON.stringify(notices)); } catch {}
  }, [notices]);

  const activeInstitution = useMemo(
    () => ownedInstitutions.find((i) => i.id === activeInstitutionId) || ownedInstitutions[0] || null,
    [ownedInstitutions, activeInstitutionId]
  );

  // Strict Multi-Tenant Data Partitioning by institutionId
  const instMembers = useMemo(
    () => (activeInstitution ? members.filter((m) => m.institutionId === activeInstitution.id) : []),
    [members, activeInstitution]
  );
  const instStudents = useMemo(() => instMembers.filter((m) => m.role === 'student'), [instMembers]);
  const instFaculty = useMemo(() => instMembers.filter((m) => m.role === 'faculty'), [instMembers]);
  const instNotices = useMemo(
    () => (activeInstitution ? notices.filter((n) => n.institutionId === activeInstitution.id) : []),
    [notices, activeInstitution]
  );

  const handleRegisterInstitution = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName.trim() || !regCity.trim()) return;
    const depts = regDeptsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const created: InstitutionRecord = {
      id: `sch_${Date.now().toString(36)}`,
      ownerUserId: userId,
      institutionName: regName.trim(),
      institutionType: regType,
      affiliationOrUniversity: regAffiliation.trim(),
      city: regCity.trim(),
      principalName: regPrincipal.trim() || userName || 'Principal',
      contactEmailOrPhone: regContact.trim() || 'Campus Office',
      departmentsOrClasses: depts.length > 0 ? depts : ['Division A'],
      academicYear: regAcademicYear.trim() || '2026–27',
      verificationStatus: 'PENDING_VERIFICATION',
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setInstitutions((prev) => [created, ...prev]);
    setActiveInstitutionId(created.id);
    setRegName('');
    setRegCity('');
    setZoneTab('overview');
    setStatusBanner(`Created isolated multi-tenant portal for "${created.institutionName}" (${created.id}).`);
  };

  const handleAddDivision = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeInstitution || !newDivisionInput.trim()) return;
    const val = newDivisionInput.trim();
    if (activeInstitution.departmentsOrClasses.includes(val)) return;
    setInstitutions((prev) =>
      prev.map((inst) =>
        inst.id === activeInstitution.id
          ? { ...inst, departmentsOrClasses: [...inst.departmentsOrClasses, val] }
          : inst
      )
    );
    setNewDivisionInput('');
    setStatusBanner(`Added division/department "${val}".`);
  };

  const handleRemoveDivision = (divName: string) => {
    if (!activeInstitution) return;
    setInstitutions((prev) =>
      prev.map((inst) =>
        inst.id === activeInstitution.id
          ? {
              ...inst,
              departmentsOrClasses: inst.departmentsOrClasses.filter((d) => d !== divName),
            }
          : inst
      )
    );
  };

  const handleChangeAcademicYear = (year: string) => {
    if (!activeInstitution) return;
    setInstitutions((prev) =>
      prev.map((inst) =>
        inst.id === activeInstitution.id ? { ...inst, academicYear: year } : inst
      )
    );
  };

  const handleAddMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeInstitution || !memName.trim()) return;
    const m: InstitutionMember = {
      id: `mem_${Date.now().toString(36)}`,
      institutionId: activeInstitution.id,
      role: memRole,
      fullName: memName.trim(),
      rollOrCode: memRoll.trim() || (memRole === 'student' ? `R-${instStudents.length + 101}` : `FAC-${instFaculty.length + 1}`),
      classOrDepartment: memDept.trim() || activeInstitution.departmentsOrClasses[0] || 'General',
      attendancePresent: 1,
      attendanceTotal: 1,
    };
    setMembers((prev) => [m, ...prev]);
    setMemName('');
    setMemRoll('');
    setStatusBanner(`Added ${memRole} "${m.fullName}" to ${activeInstitution.institutionName}.`);
  };

  const handleMarkAttendance = (memberId: string, present: boolean) => {
    setMembers((prev) =>
      prev.map((m) =>
        m.id === memberId
          ? { ...m, attendancePresent: m.attendancePresent + (present ? 1 : 0), attendanceTotal: m.attendanceTotal + 1 }
          : m
      )
    );
  };

  const handleSaveExamResult = (e: React.FormEvent) => {
    e.preventDefault();
    const targetId = examMemberId || instStudents[0]?.id;
    if (!targetId) return;
    const clampedPct = Math.max(0, Math.min(100, Number(examMarksPct) || 0));
    setMembers((prev) =>
      prev.map((m) =>
        m.id === targetId ? { ...m, latestExamName: examTitle.trim(), latestMarksPct: clampedPct } : m
      )
    );
    setStatusBanner(`Saved ${examTitle.trim()} score (${clampedPct}%) cleanly.`);
  };

  const handlePublishNotice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeInstitution || !noticeTitle.trim() || !noticeBody.trim()) return;
    const n: InstitutionNotice = {
      id: `not_${Date.now().toString(36)}`,
      institutionId: activeInstitution.id,
      title: noticeTitle.trim(),
      audience: noticeAudience,
      body: noticeBody.trim(),
      publishedAt: new Date().toLocaleDateString(),
    };
    setNotices((prev) => [n, ...prev]);
    setNoticeTitle('');
    setNoticeBody('');
  };

  const computeGradeAndGpa = (pct: number) => {
    if (pct >= 90) return { grade: 'O (Outstanding)', gpa: '10.0' };
    if (pct >= 80) return { grade: 'A+ (Distinction)', gpa: '9.0' };
    if (pct >= 70) return { grade: 'A (First Class)', gpa: '8.0' };
    if (pct >= 60) return { grade: 'B+ (Second Class)', gpa: '7.0' };
    if (pct >= 45) return { grade: 'B (Pass)', gpa: '6.0' };
    return { grade: 'Needs Improvement', gpa: '4.0' };
  };

  const [reportDivisionFilter, setReportDivisionFilter] = useState<string>('All');
  const [hwSubject, setHwSubject] = useState<string>('Mathematics');
  const [hwClassDiv, setHwClassDiv] = useState<string>('Std 8 Div A');
  const [hwDetails, setHwDetails] = useState<string>('');

  const avgAttendancePct = useMemo(() => {
    const totals = instStudents.reduce(
      (acc, s) => {
        acc.present += s.attendancePresent;
        acc.total += s.attendanceTotal;
        return acc;
      },
      { present: 0, total: 0 }
    );
    return totals.total > 0 ? Math.round((totals.present / totals.total) * 100) : 0;
  }, [instStudents]);

  return (
    <div
      className={portalShellIntegrated ? 'space-y-5' : 'max-w-7xl mx-auto px-3 sm:px-6 py-6 space-y-6'}
      data-testid="school-college-portal-workspace"
    >
      {/* College & School Welcome Banner + Scoped Search Bar (Shown STRICTLY on Dashboard Overview) */}
      {activeSection === 'dashboard' && (
        <>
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
                  <span>College &amp; School Portal</span>
                </span>
                {activeInstitution && (
                  <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300 text-[11px] font-black">
                    {activeInstitution.institutionType} • {activeInstitution.academicYear || '2026–27'}
                  </span>
                )}
              </div>
              <h1 className="text-2xl sm:text-3xl font-display font-black text-[#0b2358] tracking-tight">
                {activeInstitution
                  ? activeInstitution.institutionName
                  : 'Smart School & College... Digital Campus...'}
              </h1>
              <p className="text-xs sm:text-sm font-semibold text-slate-700 max-w-2xl">
                Unified administration for Schools (Std 1–10), Junior Colleges (Std 11–12), and Degree Colleges — rosters, timetables, Digital Classroom, GPA report cards, and practical manuals.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {ownedInstitutions.length > 0 && (
                <select
                  aria-label="Select active institution"
                  value={activeInstitution?.id || ''}
                  onChange={(e) => setActiveInstitutionId(e.target.value)}
                  className="bg-white text-slate-900 text-xs font-black rounded-xl px-3 py-2.5 border border-sky-300 cursor-pointer"
                >
                  {ownedInstitutions.map((i) => (
                    <option key={i.id} value={i.id}>
                      {i.institutionName} ({i.city})
                    </option>
                  ))}
                </select>
              )}
              <button
                type="button"
                onClick={() => setActiveSection('reports')}
                className="px-4 sm:px-5 py-2.5 rounded-full bg-gradient-to-r from-[#f59e0b] to-[#eab308] hover:from-[#d97706] hover:to-[#ca8a04] text-slate-950 text-xs sm:text-sm font-black inline-flex items-center gap-1.5 cursor-pointer shadow-md"
              >
                <span>View Reports</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              {onOpenMembership && (
                <button
                  type="button"
                  data-testid="school-dashboard-subscription-btn"
                  onClick={onOpenMembership}
                  className="px-4 py-2.5 rounded-xl bg-[#0b2358] hover:bg-[#1d4ed8] text-amber-300 text-xs font-black inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
                >
                  <Crown className="w-3.5 h-3.5" />
                  <span>Subscription Plans</span>
                </button>
              )}
              {!isSchoolAdminAuthorized && onOpenAuth && (
                <button
                  type="button"
                  onClick={() => onOpenAuth('school_admin')}
                  className="px-4 py-2.5 rounded-xl bg-white hover:bg-sky-50 border border-sky-300 text-[#0b2358] text-xs font-black cursor-pointer"
                >
                  Campus Login
                </button>
              )}
            </div>
          </div>

          {/* School & College Portal Scoped Search Bar */}
          <div className="bg-white rounded-3xl border border-slate-200 p-4 sm:p-5 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <span className="text-[10px] font-black uppercase tracking-wider text-sky-700 bg-sky-50 border border-sky-200 px-2.5 py-0.5 rounded-full">
              School &amp; College Portal Content Search
            </span>
            <h2 className="text-sm sm:text-base font-display font-black text-slate-900 mt-1">
              Search Practical &amp; Viva Manuals, Campus ERP Modules, Students/Faculty Roster &amp; Circulars
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { label: 'Physics Lab', query: 'Physics' },
              { label: 'Chemistry Viva', query: 'Chemistry' },
              { label: 'GPA Report Card', query: 'GPA' },
              { label: 'Attendance', query: 'Attendance' },
              { label: 'Notices', query: 'Notice' },
            ].map((chip) => (
              <button
                key={chip.label}
                type="button"
                onClick={() => {
                  setCollegeSearchQuery(chip.query);
                  setCollegeSearchOpen(true);
                }}
                className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-sky-50 text-[11px] font-bold text-slate-700 hover:text-sky-800 border border-slate-200 cursor-pointer"
              >
                {chip.label}
              </button>
            ))}
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            setCollegeSearchOpen(true);
          }}
          className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={collegeSearchQuery}
              onChange={(e) => {
                setCollegeSearchQuery(e.target.value);
                setCollegeSearchOpen(true);
              }}
              onFocus={() => setCollegeSearchOpen(true)}
              placeholder="Search Practical Lab Manuals, Campus Roster, Timetable, Exams/GPA, or Notices..."
              className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs sm:text-sm font-semibold text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-sky-500 focus:bg-white"
            />
            {collegeSearchQuery && (
              <button
                type="button"
                onClick={() => {
                  setCollegeSearchQuery('');
                  setCollegeSearchOpen(false);
                }}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-slate-200 text-slate-500 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-sky-700 hover:bg-sky-800 text-white font-black text-xs sm:text-sm cursor-pointer flex items-center justify-center gap-1.5 shadow-xs shrink-0"
          >
            <Search className="w-4 h-4 text-amber-300" />
            <span>Search College Portal</span>
          </button>
        </form>

        {collegeSearchOpen && collegeSearchQuery.trim().length > 0 && (() => {
          const q = collegeSearchQuery.trim().toLowerCase();
          const matchedManuals = INSTITUTION_ACADEMIC_MATERIALS.filter(
            (m) =>
              m.title.toLowerCase().includes(q) ||
              m.tier.toLowerCase().includes(q) ||
              m.materialType.toLowerCase().includes(q) ||
              m.streamOrSubject.toLowerCase().includes(q) ||
              m.overview.toLowerCase().includes(q)
          );

          const matchedMembers = instMembers.filter(
            (m) =>
              m.fullName.toLowerCase().includes(q) ||
              m.rollOrCode.toLowerCase().includes(q) ||
              m.classOrDepartment.toLowerCase().includes(q) ||
              m.role.toLowerCase().includes(q)
          );

          const matchedNotices = instNotices.filter(
            (n) =>
              n.title.toLowerCase().includes(q) ||
              n.body.toLowerCase().includes(q) ||
              n.audience.toLowerCase().includes(q)
          );

          const erpModules = [
            {
              title: 'Campus Overview & Divisions Management',
              badge: 'Campus ERP',
              desc: 'Academic year configuration, classes/divisions & campus attendance KPIs',
              keywords: 'campus overview division department academic year school college',
              action: () => setZoneTab('overview'),
            },
            {
              title: 'Student & Faculty Roster + Daily Attendance',
              badge: 'Roster',
              desc: 'Enrol students & faculty and mark daily present/absent attendance',
              keywords: 'student faculty roster attendance roll number department',
              action: () => setZoneTab('roster'),
            },
            {
              title: 'Timetable & Academic Calendar',
              badge: 'Timetable',
              desc: 'Weekly lecture schedule and semester assessment milestones',
              keywords: 'timetable calendar schedule lecture practical period',
              action: () => setZoneTab('timetable'),
            },
            {
              title: 'Exam Marks, GPA & PDF Report Cards',
              badge: 'Exams & GPA',
              desc: 'Record unit/semester marks, compute GPA & download PDF report cards',
              keywords: 'exam marks gpa report card grade result assessment pdf',
              action: () => setZoneTab('exams'),
            },
            {
              title: 'Campus Notices & Circulars Board',
              badge: 'Notices',
              desc: 'Publish official circulars for All Campus, Students, or Faculty',
              keywords: 'notice circular announcement board campus',
              action: () => setZoneTab('notices'),
            },
            {
              title: 'Register New School / Junior / Degree College',
              badge: 'Registration',
              desc: 'Create an isolated multi-tenant campus workspace',
              keywords: 'register new institution school junior degree college',
              action: () => setZoneTab('register'),
            },
          ].filter(
            (m) =>
              m.title.toLowerCase().includes(q) ||
              m.desc.toLowerCase().includes(q) ||
              m.keywords.includes(q)
          );

          const totalMatches =
            matchedManuals.length +
            matchedMembers.length +
            matchedNotices.length +
            erpModules.length;

          return (
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5 space-y-3 max-h-96 overflow-y-auto">
              <div className="flex items-center justify-between text-xs font-bold text-slate-600">
                <span>
                  Found {totalMatches} matching School &amp; College Portal item{totalMatches === 1 ? '' : 's'} for &ldquo;{collegeSearchQuery}&rdquo;
                </span>
                <button
                  type="button"
                  onClick={() => setCollegeSearchOpen(false)}
                  className="text-slate-500 hover:text-slate-900 font-black cursor-pointer"
                >
                  Close
                </button>
              </div>

              {totalMatches === 0 ? (
                <div className="text-xs text-slate-600 py-3 text-center">
                  No matching School &amp; College items found. Try searching &ldquo;Physics&rdquo;, &ldquo;Chemistry&rdquo;, &ldquo;GPA&rdquo;, &ldquo;Attendance&rdquo;, or &ldquo;Notice&rdquo;.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {erpModules.map((mod) => (
                    <button
                      key={mod.title}
                      type="button"
                      onClick={() => {
                        mod.action();
                        setCollegeSearchOpen(false);
                      }}
                      className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-white hover:bg-sky-50 border border-slate-200 text-left cursor-pointer transition-colors"
                    >
                      <div className="min-w-0">
                        <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-md bg-sky-100 text-sky-900">
                          {mod.badge}
                        </span>
                        <div className="text-xs font-black text-slate-900 truncate mt-1">{mod.title}</div>
                        <div className="text-[11px] text-slate-500 truncate">{mod.desc}</div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-sky-700 shrink-0" />
                    </button>
                  ))}

                  {matchedManuals.map((man) => (
                    <button
                      key={man.id}
                      type="button"
                      onClick={() => {
                        setSelectedMaterial(man);
                        setZoneTab('materials');
                        setCollegeSearchOpen(false);
                      }}
                      className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-white hover:bg-amber-50 border border-slate-200 text-left cursor-pointer transition-colors"
                    >
                      <div className="min-w-0">
                        <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-md bg-amber-100 text-amber-900">
                          {man.tier} · {man.streamOrSubject}
                        </span>
                        <div className="text-xs font-black text-slate-900 truncate mt-1">{man.title}</div>
                        <div className="text-[11px] text-slate-500 truncate">{man.overview}</div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-amber-700 shrink-0" />
                    </button>
                  ))}

                  {matchedMembers.map((mem) => (
                    <button
                      key={mem.id}
                      type="button"
                      onClick={() => {
                        setZoneTab('roster');
                        setCollegeSearchOpen(false);
                      }}
                      className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-white hover:bg-emerald-50 border border-slate-200 text-left cursor-pointer transition-colors"
                    >
                      <div className="min-w-0">
                        <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-900">
                          {mem.role.toUpperCase()} · {mem.classOrDepartment}
                        </span>
                        <div className="text-xs font-black text-slate-900 truncate mt-1">{mem.fullName}</div>
                        <div className="text-[11px] text-slate-500 truncate">ID: {mem.rollOrCode}</div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-emerald-700 shrink-0" />
                    </button>
                  ))}

                  {matchedNotices.map((not) => (
                    <button
                      key={not.id}
                      type="button"
                      onClick={() => {
                        setZoneTab('notices');
                        setCollegeSearchOpen(false);
                      }}
                      className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-white hover:bg-indigo-50 border border-slate-200 text-left cursor-pointer transition-colors"
                    >
                      <div className="min-w-0">
                        <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-md bg-indigo-100 text-indigo-900">
                          Notice · {not.audience}
                        </span>
                        <div className="text-xs font-black text-slate-900 truncate mt-1">{not.title}</div>
                        <div className="text-[11px] text-slate-500 truncate">{not.body}</div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-indigo-700 shrink-0" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })()}
          </div>
        </>
      )}

      {/* Sub-Tabs (Hidden when inside PortalShellLayout sidebar) */}
      {!portalShellIntegrated && (
        <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-200 pb-2.5">
          {[
            { id: 'dashboard', label: 'Dashboard', icon: Building2 },
            { id: 'student-management', label: `Students (${instStudents.length})`, icon: Users },
            { id: 'teacher-management', label: `Teachers (${instFaculty.length})`, icon: GraduationCap },
            { id: 'bulk-registration', label: 'Bulk Registration', icon: FileSpreadsheet },
            { id: 'class-management', label: 'Classes & Timetable', icon: Layers },
            { id: 'academic-management', label: `Academic Manuals (${INSTITUTION_ACADEMIC_MATERIALS.length})`, icon: BookOpen },
            { id: 'digital-classroom', label: 'Digital Classroom', icon: MonitorPlay },
            { id: 'homework-centre', label: 'Homework Centre', icon: ClipboardCheck },
            { id: 'examination-centre', label: 'Exams & GPA', icon: Award },
            { id: 'reports', label: 'Reports', icon: BarChart3 },
            { id: 'announcements', label: `Announcements (${instNotices.length})`, icon: Bell },
            { id: 'settings', label: 'Settings', icon: Settings },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveSection(t.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-black cursor-pointer flex items-center gap-1.5 ${
                  activeSection === t.id
                    ? 'bg-[#1d4ed8] text-white shadow-xs'
                    : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      )}

      {activeSection !== 'dashboard' && (
        <div className="flex flex-wrap items-center justify-between gap-2 bg-white border border-sky-200 rounded-2xl px-4 py-2.5 text-xs shadow-2xs">
          <div className="flex items-center gap-1.5 font-bold text-slate-600">
            <button
              type="button"
              onClick={() => setActiveSection('dashboard')}
              className="hover:text-[#0b2358] underline cursor-pointer"
            >
              College &amp; School Dashboard
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="font-black text-[#0b2358] capitalize">
              {activeSection.replace(/-/g, ' ')}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setActiveSection('dashboard')}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#0b2358] hover:bg-[#1d4ed8] text-white font-black cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Dashboard</span>
          </button>
        </div>
      )}

      {statusBanner && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-950 text-xs font-bold flex items-center justify-between gap-2">
          <span>{statusBanner}</span>
          <button type="button" onClick={() => setStatusBanner(null)} className="underline cursor-pointer">
            Dismiss
          </button>
        </div>
      )}

      {/* EMBEDDED DIGITAL CLASSROOM */}
      {activeSection === 'digital-classroom' && (
        <EmbeddedDigitalClassroomStage
          portalRole="teacher"
          board={activeBoard}
          classLevel="Class 5"
          medium="English"
          onBackToDashboard={() => setActiveSection('dashboard')}
          onOpenFullSnapSolve={() =>
            onNavigateTab ? onNavigateTab('snapsolve') : setActiveSection('academic-management')
          }
          onNavigateTab={onNavigateTab || (() => setActiveSection('academic-management'))}
          onViewFullReport={() => setActiveSection('reports')}
        />
      )}

      {/* BULK STUDENT REGISTRATION WORKSPACE */}
      {activeSection === 'bulk-registration' && (
        <BulkStudentPortalWorkspace
          portalRole="school_admin"
          portalLabel="School Portal"
          userId={userId}
          userName={userName}
          institutionOrInstituteName={activeInstitution?.institutionName}
          onBackDashboard={() => setActiveSection('dashboard')}
          onOpenAuth={onOpenAuth ? () => onOpenAuth('school_admin') : undefined}
        />
      )}

      {/* IMAGE 1 CAMPUS DASHBOARD OVERVIEW */}
      {activeSection === 'dashboard' && (
        <div className="space-y-5" data-testid="school-college-overview-dashboard">
          {/* PROMINENT BULK STUDENT REGISTRATION CARD */}
          <button
            type="button"
            data-testid="school-bulk-registration-card"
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
                title: `Students (${instStudents.length})`,
                desc: 'Enrolment & Attendance',
                icon: Users,
                tone: 'from-blue-500 to-indigo-600',
              },
              {
                id: 'teacher-management',
                title: `Teachers (${instFaculty.length})`,
                desc: 'Faculty & Staff Roster',
                icon: GraduationCap,
                tone: 'from-rose-500 to-pink-600',
              },
              {
                id: 'class-management',
                title: `Classes (${activeInstitution?.departmentsOrClasses.length || 0})`,
                desc: 'Divisions & Timetable',
                icon: Layers,
                tone: 'from-sky-500 to-cyan-600',
              },
              {
                id: 'academic-management',
                title: 'Academic Manuals',
                desc: `${INSTITUTION_ACADEMIC_MATERIALS.length} School/Jr/UG Guides`,
                icon: BookOpen,
                tone: 'from-indigo-500 to-blue-600',
              },
              {
                id: 'examination-centre',
                title: 'Tests & Exams',
                desc: 'Marks & GPA Cards',
                icon: Award,
                tone: 'from-amber-500 to-orange-600',
              },
              {
                id: 'homework-centre',
                title: 'Homework Centre',
                desc: 'Campus Circulars & Tasks',
                icon: ClipboardCheck,
                tone: 'from-violet-500 to-purple-600',
              },
              {
                id: 'digital-classroom',
                title: 'Digital Classroom',
                desc: '10-Step Smartboard View',
                icon: MonitorPlay,
                tone: 'from-emerald-500 to-teal-600',
              },
              {
                id: 'announcements',
                title: `Announcements (${instNotices.length})`,
                desc: 'Campus Notice Board',
                icon: Bell,
                tone: 'from-orange-500 to-amber-600',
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
            <div className="lg:col-span-5 rounded-2xl bg-white border border-sky-200 p-5 shadow-xs space-y-3">
              <h2 className="text-sm sm:text-base font-display font-black text-[#0b2358]">
                Quick Reports
              </h2>
              <p className="text-xs text-slate-600">
                Inspect attendance and GPA reports by Class / Department or launch printable A4 report cards.
              </p>
              <select
                value={reportDivisionFilter}
                onChange={(e) => setReportDivisionFilter(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold"
              >
                <option value="All">All Classes &amp; Departments</option>
                {(activeInstitution?.departmentsOrClasses || []).map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => setActiveSection('reports')}
                className="w-full py-2.5 rounded-xl bg-[#1d4ed8] hover:bg-blue-800 text-white text-xs font-black cursor-pointer"
              >
                View Report
              </button>
            </div>

            <div className="lg:col-span-7 rounded-2xl bg-white border border-sky-200 p-5 shadow-xs space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm sm:text-base font-display font-black text-[#0b2358]">
                  Campus Metrics Snapshot
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveSection('settings')}
                  className="text-xs font-black text-[#1d4ed8] hover:underline cursor-pointer"
                >
                  Campus Settings →
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-center">
                  <div className="text-lg font-display font-black text-blue-900">{instStudents.length}</div>
                  <div className="text-[10px] font-bold text-slate-600 uppercase">Students</div>
                </div>
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-center">
                  <div className="text-lg font-display font-black text-emerald-900">{instFaculty.length}</div>
                  <div className="text-[10px] font-bold text-slate-600 uppercase">Teachers</div>
                </div>
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-center">
                  <div className="text-lg font-display font-black text-amber-900">{avgAttendancePct}%</div>
                  <div className="text-[10px] font-bold text-slate-600 uppercase">Attendance</div>
                </div>
              </div>
              <p className="text-[11px] text-slate-500 font-medium">
                Campus rosters, attendance, and circulars are stored on this device&apos;s multi-tenant workspace (`{activeInstitution?.id || 'unregistered'}`).
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ACADEMIC LEARNING MATERIALS (Horizontal Selector Above Full-Screen Manual Reader) */}
      {zoneTab === 'materials' && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl p-3.5 border border-slate-200 shadow-xs space-y-2">
            <span className="text-[11px] font-black uppercase tracking-wider text-sky-800 block">
              School, Std 11–12 &amp; UG Practical &amp; Viva Manuals ({INSTITUTION_ACADEMIC_MATERIALS.length})
            </span>
            <div
              role="tablist"
              aria-label="Academic Manuals horizontal navigation"
              data-testid="school-manuals-horizontal-nav"
              className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
            >
              {INSTITUTION_ACADEMIC_MATERIALS.map((mat) => {
                const isSel = selectedMaterial.id === mat.id;
                return (
                  <button
                    key={mat.id}
                    type="button"
                    role="tab"
                    aria-selected={isSel}
                    onClick={() => setSelectedMaterial(mat)}
                    className={`shrink-0 px-3 py-2 rounded-xl border text-left cursor-pointer flex items-center gap-2 whitespace-nowrap transition-all ${
                      isSel
                        ? 'bg-[#0b2358] border-[#0b2358] text-white shadow-sm'
                        : 'bg-slate-50 hover:bg-sky-50 border-slate-200 text-slate-800'
                    }`}
                  >
                    <DashboardCardIcon id={mat.id} title={mat.title} subject={mat.streamOrSubject} size="xs" />
                    <span className="text-xs font-black">{mat.title}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-100 pb-4">
              <div className="space-y-1">
                <span className="text-[11px] font-black uppercase text-sky-700">
                  {selectedMaterial.tier} · {selectedMaterial.materialType}
                </span>
                <h2 className="text-lg font-black text-slate-900">{selectedMaterial.title}</h2>
                <p className="text-xs text-slate-600">{selectedMaterial.overview}</p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setPrintPreviewDoc({
                    title: selectedMaterial.title,
                    subtitle: `${selectedMaterial.tier} · ${selectedMaterial.materialType} · ${selectedMaterial.streamOrSubject}`,
                    headerTag: 'ACADEMIC MANUAL',
                    sections: [
                      { heading: 'Overview', body: selectedMaterial.overview },
                      ...selectedMaterial.sections.map((sec) => ({
                        heading: sec.heading,
                        bullets: sec.points,
                      })),
                      {
                        heading: 'Viva-Voce & Oral Examination Key',
                        qaItems: selectedMaterial.vivaQuestions.map((vq, idx) => ({
                          numberLabel: `Q${idx + 1}`,
                          question: vq.q,
                          answer: vq.a,
                        })),
                      },
                    ],
                    filename: `academic_manual_${selectedMaterial.id}`,
                  })
                }
                className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer flex items-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Preview &amp; Print / PDF (A4)</span>
              </button>
            </div>

            <div className="space-y-4">
              {selectedMaterial.sections.map((sec, idx) => (
                <div key={idx} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                  <h3 className="text-xs font-black text-slate-900">{sec.heading}</h3>
                  <ul className="list-disc pl-5 space-y-1 text-xs text-slate-700">
                    {sec.points.map((pt, i) => (
                      <li key={i}>{pt}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <div className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-200 space-y-2">
              <h3 className="text-xs font-black uppercase text-indigo-950">
                Viva-Voce &amp; Oral Examination Key
              </h3>
              {selectedMaterial.vivaQuestions.map((vq, idx) => (
                <div key={idx} className="text-xs space-y-0.5 bg-white p-2.5 rounded-xl border border-indigo-100">
                  <div className="font-black text-slate-900">Q: {vq.q}</div>
                  <div className="text-emerald-800 font-medium">A: {vq.a}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* INSTITUTION AUTH GATE FOR MANAGEMENT TABS */}
      {activeSection !== 'dashboard' &&
      activeSection !== 'digital-classroom' &&
      activeSection !== 'academic-management' &&
      activeSection !== 'bulk-registration' &&
      !isSchoolAdminAuthorized ? (
        <div className="bg-white rounded-3xl p-8 border border-sky-200 text-center space-y-4">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-sky-100 text-sky-700 flex items-center justify-center">
            <Lock className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-black text-slate-900">
            School &amp; College Administrator Authentication Required
          </h2>
          <p className="text-xs text-slate-600 max-w-md mx-auto leading-relaxed">
            Campus rosters, attendance, timetables, GPA marksheets, and circulars are restricted to School &amp; College accounts. Academic Practical &amp; Viva Manuals remain free to browse.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {onOpenAuth && (
              <>
                <button
                  type="button"
                  onClick={() => onOpenAuth('school_admin')}
                  className="px-5 py-2.5 rounded-xl bg-sky-700 hover:bg-sky-800 text-white text-xs font-black cursor-pointer"
                >
                  School &amp; College Login
                </button>
                <button
                  type="button"
                  onClick={() => onOpenAuth('register', 'school_admin')}
                  className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-black cursor-pointer"
                >
                  Register School / College Account
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => setZoneTab('materials')}
              className="px-5 py-2.5 rounded-xl bg-sky-50 border border-sky-200 text-sky-900 text-xs font-black cursor-pointer"
            >
              Browse Practical &amp; Viva Manuals
            </button>
          </div>
        </div>
      ) : null}

      {/* REGISTER INSTITUTION TAB */}
      {isSchoolAdminAuthorized && zoneTab === 'register' && (
        <form
          onSubmit={handleRegisterInstitution}
          className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4 max-w-3xl text-xs"
        >
          <h2 className="text-base font-black text-slate-900">
            Register New School, Higher Secondary or College Portal
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Institution Name *</label>
              <input
                type="text"
                required
                value={regName}
                onChange={(e) => setRegName(e.target.value)}
                placeholder="e.g. Sahyadri Vidyalaya & Junior College"
                className="w-full px-3 py-2 rounded-xl border border-slate-200"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Institution Type</label>
              <select
                value={regType}
                onChange={(e) => setRegType(e.target.value as InstitutionRecord['institutionType'])}
                className="w-full px-3 py-2 rounded-xl border border-slate-200"
              >
                <option value="School (Std 1–10)">School (Std 1–10)</option>
                <option value="Higher Secondary / Jr College (Std 11–12)">Higher Secondary / Jr College (Std 11–12)</option>
                <option value="Degree College / UG">Degree College / UG</option>
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Board / University Affiliation</label>
              <input
                type="text"
                value={regAffiliation}
                onChange={(e) => setRegAffiliation(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">City / District *</label>
              <input
                type="text"
                required
                value={regCity}
                onChange={(e) => setRegCity(e.target.value)}
                placeholder="e.g. Nashik"
                className="w-full px-3 py-2 rounded-xl border border-slate-200"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Principal / Admin Name</label>
              <input
                type="text"
                value={regPrincipal}
                onChange={(e) => setRegPrincipal(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Contact Email / Phone</label>
              <input
                type="text"
                value={regContact}
                onChange={(e) => setRegContact(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">
              Classes / Divisions / Departments (Comma Separated)
            </label>
            <input
              type="text"
              value={regDeptsText}
              onChange={(e) => setRegDeptsText(e.target.value)}
              placeholder="Std 8 Div A, Std 9 Div A, Std 11 Science, Std 12 Commerce"
              className="w-full px-3 py-2 rounded-xl border border-slate-200"
            />
          </div>

          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-sky-700 hover:bg-sky-800 text-white font-black cursor-pointer"
          >
            Launch Institution Dashboard
          </button>
        </form>
      )}

      {/* GUARD FOR INSTITUTION MANAGEMENT TABS IF NONE REGISTERED YET */}
      {isSchoolAdminAuthorized &&
        activeSection !== 'dashboard' &&
        activeSection !== 'digital-classroom' &&
        activeSection !== 'academic-management' &&
        activeSection !== 'bulk-registration' &&
        activeSection !== 'settings' &&
        !activeInstitution && (
        <div className="bg-white rounded-3xl p-8 border border-slate-200 text-center space-y-3">
          <Building2 className="w-10 h-10 mx-auto text-sky-600" />
          <h2 className="text-base font-black text-slate-900">Register Your School or College First</h2>
          <p className="text-xs text-slate-600 max-w-md mx-auto">
            Create an isolated tenant campus workspace for your School, Junior College, or Degree College to manage rosters, timetables, marks, report cards, and notices.
          </p>
          <button
            type="button"
            onClick={() => setActiveSection('settings')}
            className="px-5 py-2.5 rounded-xl bg-sky-700 text-white text-xs font-black cursor-pointer"
          >
            + Register School / College Now
          </button>
        </div>
      )}

      {/* HOMEWORK CENTRE (Campus Circulars & Homework Dispatch) */}
      {isSchoolAdminAuthorized && activeInstitution && activeSection === 'homework-centre' && (
        <div className="bg-white rounded-3xl p-6 border border-sky-200 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-display font-black text-[#0b2358]">
                Campus Homework Centre
              </h2>
              <p className="text-xs text-slate-500">
                Broadcast division-wide homework circulars to campus notices &amp; coordinate teachers.
              </p>
            </div>
            {onNavigateTab && (
              <button
                type="button"
                onClick={() => onNavigateTab('worksheets')}
                className="px-3.5 py-2 rounded-xl bg-sky-50 border border-sky-200 text-[#0b2358] text-xs font-black cursor-pointer"
              >
                Open Worksheet Generator →
              </button>
            )}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!hwDetails.trim()) return;
              const n: InstitutionNotice = {
                id: `hw_${Date.now().toString(36)}`,
                institutionId: activeInstitution.id,
                title: `Homework (${hwSubject} · ${hwClassDiv})`,
                audience: 'Students Only',
                body: hwDetails.trim(),
                publishedAt: new Date().toLocaleDateString(),
              };
              setNotices((prev) => [n, ...prev]);
              setHwDetails('');
              setStatusBanner(`Published campus homework for ${hwClassDiv} (${hwSubject}).`);
            }}
            className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs"
          >
            <input
              type="text"
              value={hwSubject}
              onChange={(e) => setHwSubject(e.target.value)}
              placeholder="Subject"
              className="px-3 py-2 rounded-xl border border-slate-200"
            />
            <select
              value={hwClassDiv}
              onChange={(e) => setHwClassDiv(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200"
            >
              {activeInstitution.departmentsOrClasses.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#1d4ed8] text-white font-black cursor-pointer"
            >
              Dispatch Homework Notice
            </button>
            <textarea
              rows={2}
              required
              value={hwDetails}
              onChange={(e) => setHwDetails(e.target.value)}
              placeholder="Write chapter reading, worksheet or lab record homework instructions..."
              className="sm:col-span-3 px-3 py-2 rounded-xl border border-slate-200"
            />
          </form>
        </div>
      )}

      {/* CLASS MANAGEMENT: DIVISIONS + TIMETABLE */}
      {isSchoolAdminAuthorized && activeInstitution && activeSection === 'class-management' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div className="group bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-3">
              <DashboardCardIcon id="roster-students" title="Enrolled Students" size="sm" />
              <div className="min-w-0">
                <span className="text-[11px] font-bold text-slate-500 uppercase block">Enrolled Students</span>
                <div className="text-2xl font-black text-slate-900">{instStudents.length}</div>
              </div>
            </div>
            <div className="group bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-3">
              <DashboardCardIcon id="teacher-tools" title="Faculty & Teachers" size="sm" />
              <div className="min-w-0">
                <span className="text-[11px] font-bold text-slate-500 uppercase block">Faculty &amp; Teachers</span>
                <div className="text-2xl font-black text-sky-700">{instFaculty.length}</div>
              </div>
            </div>
            <div className="group bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-3">
              <DashboardCardIcon id="college-campus" title="Classes / Departments" size="sm" />
              <div className="min-w-0">
                <span className="text-[11px] font-bold text-slate-500 uppercase block">Classes / Departments</span>
                <div className="text-2xl font-black text-indigo-700">
                  {activeInstitution.departmentsOrClasses.length}
                </div>
              </div>
            </div>
            <div className="group bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-3">
              <DashboardCardIcon id="lesson-planner" title="Academic Year" size="sm" />
              <div className="min-w-0 flex-1">
                <span className="text-[11px] font-bold text-slate-500 uppercase block">Academic Year</span>
                <select
                  value={activeInstitution.academicYear || '2026–27'}
                  onChange={(e) => handleChangeAcademicYear(e.target.value)}
                  className="w-full mt-1 px-2 py-1 rounded-lg border border-slate-200 bg-slate-50 text-xs font-black text-emerald-700 cursor-pointer"
                >
                  <option value="2025–26">2025–26</option>
                  <option value="2026–27">2026–27</option>
                  <option value="2027–28">2027–28</option>
                </select>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-black text-slate-900">Campus Profile &amp; Active Classes / Divisions</h2>
              <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 font-black text-[10px]">
                {activeInstitution.verificationStatus || 'PENDING_VERIFICATION'} · Tenant {activeInstitution.id}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
                <span className="text-slate-500 font-bold">Type &amp; Affiliation</span>
                <div className="font-black text-slate-900 mt-0.5">
                  {activeInstitution.institutionType} · {activeInstitution.affiliationOrUniversity}
                </div>
              </div>
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
                <span className="text-slate-500 font-bold">Principal / Head</span>
                <div className="font-black text-slate-900 mt-0.5">{activeInstitution.principalName}</div>
              </div>
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
                <span className="text-slate-500 font-bold">Location</span>
                <div className="font-black text-slate-900 mt-0.5">{activeInstitution.city}</div>
              </div>
            </div>

            <form onSubmit={handleAddDivision} className="flex flex-wrap gap-2 pt-1">
              <input
                type="text"
                value={newDivisionInput}
                onChange={(e) => setNewDivisionInput(e.target.value)}
                placeholder="Add new Class / Division / Dept (e.g. Std 10 Div B)"
                className="flex-1 min-w-[220px] px-3 py-2 rounded-xl border border-slate-200"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-sky-700 hover:bg-sky-800 text-white font-black cursor-pointer"
              >
                + Add Class / Division
              </button>
            </form>

            <div className="flex flex-wrap gap-1.5 pt-1">
              {activeInstitution.departmentsOrClasses.map((d) => (
                <span
                  key={d}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-50 border border-sky-200 text-sky-900 font-bold"
                >
                  <span>{d}</span>
                  {activeInstitution.departmentsOrClasses.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveDivision(d)}
                      title={`Remove ${d}`}
                      className="text-rose-600 hover:text-rose-800 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  )}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ROSTER & ATTENDANCE TAB (Student Management / Teacher Management) */}
      {isSchoolAdminAuthorized && activeInstitution && zoneTab === 'roster' && (() => {
        const isTeacherView = activeSection === 'teacher-management';
        const displayedMembers = isTeacherView ? instFaculty : instStudents;
        return (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <form
              onSubmit={handleAddMember}
              className="lg:col-span-4 bg-white rounded-3xl p-5 border border-slate-200 shadow-xs space-y-3 text-xs"
            >
              <h2 className="text-sm font-black text-slate-900">
                {isTeacherView ? 'Add Teacher / Faculty to Campus' : 'Add Student to Campus'}
              </h2>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Role</label>
                <select
                  value={isTeacherView ? 'faculty' : memRole}
                  onChange={(e) => setMemRole(e.target.value as 'student' | 'faculty')}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                >
                  <option value="student">Student</option>
                  <option value="faculty">Faculty / Lecturer</option>
                </select>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={memName}
                  onChange={(e) => setMemName(e.target.value)}
                  placeholder="Full name"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Roll No / Staff Code</label>
                <input
                  type="text"
                  value={memRoll}
                  onChange={(e) => setMemRoll(e.target.value)}
                  placeholder="Auto-assigned if blank"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Division / Department</label>
                <select
                  value={memDept || activeInstitution.departmentsOrClasses[0]}
                  onChange={(e) => setMemDept(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                >
                  {activeInstitution.departmentsOrClasses.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-sky-700 hover:bg-sky-800 text-white font-black cursor-pointer"
              >
                + Save Campus Member
              </button>
            </form>

            <div className="lg:col-span-8 bg-white rounded-3xl p-5 border border-slate-200 shadow-xs space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-black text-slate-900">
                  {isTeacherView
                    ? `Faculty & Teachers Roster (${instFaculty.length})`
                    : `Student Roster & Attendance (${instStudents.length})`}
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveSection(isTeacherView ? 'student-management' : 'teacher-management')}
                  className="text-xs font-black text-[#1d4ed8] hover:underline cursor-pointer"
                >
                  Switch to {isTeacherView ? `Students (${instStudents.length})` : `Teachers (${instFaculty.length})`} →
                </button>
              </div>
              {displayedMembers.length === 0 ? (
                <p className="text-xs text-slate-500">
                  No {isTeacherView ? 'teachers' : 'students'} added yet. Add your first record on the left.
                </p>
              ) : (
                <div className="space-y-2">
                  {displayedMembers.map((m) => (
                    <div key={m.id} className="p-3 rounded-2xl border border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div>
                        <span className="px-2 py-0.5 rounded bg-slate-100 text-[10px] font-black uppercase mr-2">
                          {m.role}
                        </span>
                        <span className="font-black text-slate-900">{m.fullName}</span>
                        <span className="text-slate-500 ml-2">
                          {m.rollOrCode} · {m.classOrDepartment} · Att: {m.attendancePresent}/{m.attendanceTotal}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleMarkAttendance(m.id, true)}
                          className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-bold cursor-pointer"
                        >
                          Present
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMarkAttendance(m.id, false)}
                          className="px-2.5 py-1 rounded-lg bg-slate-200 text-slate-800 font-bold cursor-pointer"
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
        );
      })()}

      {/* TIMETABLE & ACADEMIC CALENDAR */}
      {isSchoolAdminAuthorized && activeInstitution && zoneTab === 'timetable' && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-black text-slate-900">
              Weekly Academic Timetable ({activeInstitution.departmentsOrClasses[0]})
            </h2>
            <button
              type="button"
              onClick={() =>
                setPrintPreviewDoc({
                  title: `Weekly Academic Timetable — ${activeInstitution.institutionName}`,
                  subtitle: `${activeInstitution.departmentsOrClasses[0]} · Academic Year ${activeInstitution.academicYear || '2026–27'}`,
                  headerTag: 'TIMETABLE',
                  paperSize: 'a4',
                  orientation: 'landscape',
                  metaItems: [
                    { label: 'Institution', value: activeInstitution.institutionName },
                    { label: 'Class / Dept', value: activeInstitution.departmentsOrClasses[0] },
                    { label: 'Affiliation', value: activeInstitution.affiliationOrUniversity },
                  ],
                  tables: [
                    {
                      caption: 'Weekly Period Schedule',
                      headers: ['Period / Time', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
                      rows: [
                        ['P1 · 08:30', 'Mathematics', 'Science / Lab', 'Mathematics', 'English', 'Mathematics'],
                        ['P2 · 09:15', 'English', 'Mathematics', 'Social Science', 'Science / Lab', 'Language II'],
                        ['P3 · 10:00', 'Science / Lab', 'Social Science', 'English', 'Mathematics', 'Practical Lab'],
                        ['P4 · 11:00', 'Language II', 'Computer / AI', 'Science', 'Skill Period', 'Sports / Yoga'],
                      ],
                    },
                  ],
                  filename: `timetable_${activeInstitution.institutionName.replace(/\s+/g, '_')}`,
                })
              }
              className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer flex items-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Preview &amp; Print / PDF (A4)</span>
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse border border-slate-200">
              <thead className="bg-slate-900 text-white">
                <tr>
                  <th className="p-2.5 border border-slate-700">Period / Time</th>
                  <th className="p-2.5 border border-slate-700">Mon</th>
                  <th className="p-2.5 border border-slate-700">Tue</th>
                  <th className="p-2.5 border border-slate-700">Wed</th>
                  <th className="p-2.5 border border-slate-700">Thu</th>
                  <th className="p-2.5 border border-slate-700">Fri</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ['P1 · 08:30', 'Mathematics', 'Science / Lab', 'Mathematics', 'English', 'Mathematics'],
                  ['P2 · 09:15', 'English', 'Mathematics', 'Social Science', 'Science / Lab', 'Language II'],
                  ['P3 · 10:00', 'Science / Lab', 'Social Science', 'English', 'Mathematics', 'Practical Lab'],
                  ['P4 · 11:00', 'Language II', 'Computer / AI', 'Science', 'Skill Period', 'Sports / Yoga'],
                ].map((row, idx) => (
                  <tr key={idx} className="even:bg-slate-50">
                    {row.map((cell, cIdx) => (
                      <td key={cIdx} className="p-2.5 border border-slate-200 font-bold text-slate-800">
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* EXAMS, GPA & REPORT CARDS TAB */}
      {isSchoolAdminAuthorized && activeInstitution && zoneTab === 'exams' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <form
            onSubmit={handleSaveExamResult}
            className="lg:col-span-5 bg-white rounded-3xl p-5 border border-slate-200 shadow-xs space-y-3 text-xs"
          >
            <h2 className="text-sm font-black text-slate-900">Record Exam Score &amp; Generate Report Card</h2>
            {instStudents.length === 0 ? (
              <p className="text-slate-500">Add students in Students &amp; Faculty tab first.</p>
            ) : (
              <>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Select Student</label>
                  <select
                    value={examMemberId || instStudents[0]?.id}
                    onChange={(e) => setExamMemberId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  >
                    {instStudents.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.fullName} ({s.rollOrCode})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Examination Name</label>
                  <input
                    type="text"
                    value={examTitle}
                    onChange={(e) => setExamTitle(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Overall Percentage (%)</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={examMarksPct}
                    onChange={(e) => setExamMarksPct(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-black cursor-pointer"
                >
                  Save Marks &amp; Compute GPA
                </button>
              </>
            )}
          </form>

          <div className="lg:col-span-7 bg-white rounded-3xl p-5 border border-slate-200 shadow-xs space-y-3">
            <h2 className="text-sm font-black text-slate-900">Report Cards &amp; Certificates</h2>
            {instStudents.map((s) => {
              const info = typeof s.latestMarksPct === 'number' ? computeGradeAndGpa(s.latestMarksPct) : null;
              return (
                <div key={s.id} className="p-3.5 rounded-2xl border border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div>
                    <div className="font-black text-slate-900">
                      {s.fullName} ({s.classOrDepartment})
                    </div>
                    <div className="text-slate-600">
                      {info
                        ? `${s.latestExamName}: ${s.latestMarksPct}% · Grade ${info.grade} · GPA ${info.gpa}`
                        : 'No exam marks recorded yet'}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPrintingReportStudent(s)}
                    className="px-3 py-1.5 rounded-xl bg-slate-900 text-white font-bold cursor-pointer"
                  >
                    Preview Report Card
                  </button>
                </div>
              );
            })}

            {printingReportStudent && (
              <div className="p-5 rounded-2xl border-2 border-indigo-300 bg-indigo-50/40 space-y-2 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <strong className="text-sm text-slate-950">
                    OFFICIAL ACADEMIC REPORT CARD — {activeInstitution.institutionName}
                  </strong>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        const grade =
                          typeof printingReportStudent.latestMarksPct === 'number'
                            ? computeGradeAndGpa(printingReportStudent.latestMarksPct)
                            : { grade: 'N/A', gpa: 'N/A' };
                        downloadTextAsPdf({
                          title: `Academic Report Card - ${printingReportStudent.fullName}`,
                          subtitle: `${activeInstitution.institutionName} (${activeInstitution.academicYear || '2026–27'})`,
                          metaLines: [
                            `Roll / Code: ${printingReportStudent.rollOrCode} | Division: ${printingReportStudent.classOrDepartment}`,
                            `Affiliation: ${activeInstitution.affiliationOrUniversity} | Principal: ${activeInstitution.principalName}`,
                          ],
                          sections: [
                            {
                              heading: 'Attendance & Academic Performance',
                              body: `Attendance: ${printingReportStudent.attendancePresent} / ${printingReportStudent.attendanceTotal} sessions\nExamination: ${printingReportStudent.latestExamName || 'Term Evaluation'}\nScore: ${printingReportStudent.latestMarksPct ?? '--'}%\nGrade: ${grade.grade}\nGPA: ${grade.gpa}`,
                            },
                          ],
                          filename: `report_card_${printingReportStudent.fullName}`,
                        });
                      }}
                      className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer inline-flex items-center gap-1"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download PDF</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const grade =
                          typeof printingReportStudent.latestMarksPct === 'number'
                            ? computeGradeAndGpa(printingReportStudent.latestMarksPct)
                            : { grade: 'N/A', gpa: 'N/A' };
                        setPrintPreviewDoc({
                          title: `Academic Report Card — ${printingReportStudent.fullName}`,
                          subtitle: `${activeInstitution.institutionName} (${activeInstitution.academicYear || '2026–27'})`,
                          headerTag: 'REPORT CARD',
                          metaItems: [
                            { label: 'Student', value: printingReportStudent.fullName },
                            { label: 'Roll / Code', value: printingReportStudent.rollOrCode },
                            { label: 'Class / Dept', value: printingReportStudent.classOrDepartment },
                            { label: 'Principal', value: activeInstitution.principalName },
                          ],
                          summaryCards: [
                            { label: 'Score (%)', value: `${printingReportStudent.latestMarksPct ?? '--'}%` },
                            { label: 'Grade / GPA', value: `${grade.grade} (${grade.gpa})` },
                            { label: 'Attendance', value: `${printingReportStudent.attendancePresent}/${printingReportStudent.attendanceTotal}` },
                          ],
                          tables: [
                            {
                              caption: 'Examination Result Record',
                              headers: ['Examination', 'Marks %', 'Grade', 'GPA', 'Attendance'],
                              rows: [
                                [
                                  printingReportStudent.latestExamName || 'Term Evaluation',
                                  `${printingReportStudent.latestMarksPct ?? '--'}%`,
                                  String(grade.grade),
                                  String(grade.gpa),
                                  `${printingReportStudent.attendancePresent} / ${printingReportStudent.attendanceTotal}`,
                                ],
                              ],
                            },
                          ],
                          signatures: [activeInstitution.principalName || 'Principal', 'Class Coordinator'],
                          filename: `report_card_${printingReportStudent.fullName.replace(/\s+/g, '_')}`,
                        });
                      }}
                      className="px-3 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold cursor-pointer inline-flex items-center gap-1"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>Preview &amp; Print (A4)</span>
                    </button>
                  </div>
                </div>
                <div>
                  Student: <strong>{printingReportStudent.fullName}</strong> ({printingReportStudent.rollOrCode}) ·{' '}
                  {printingReportStudent.classOrDepartment}
                </div>
                <div>
                  Attendance: {printingReportStudent.attendancePresent}/{printingReportStudent.attendanceTotal} sessions ·{' '}
                  Exam: {printingReportStudent.latestExamName || 'Term Evaluation'} ({printingReportStudent.latestMarksPct ?? '--'}%)
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* NOTICES TAB */}
      {isSchoolAdminAuthorized && activeInstitution && zoneTab === 'notices' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <form
            onSubmit={handlePublishNotice}
            className="lg:col-span-5 bg-white rounded-3xl p-5 border border-slate-200 shadow-xs space-y-3 text-xs"
          >
            <h2 className="text-sm font-black text-slate-900">Publish Campus Notice / Circular</h2>
            <input
              type="text"
              required
              value={noticeTitle}
              onChange={(e) => setNoticeTitle(e.target.value)}
              placeholder="Notice headline"
              className="w-full px-3 py-2 rounded-xl border border-slate-200"
            />
            <select
              value={noticeAudience}
              onChange={(e) => setNoticeAudience(e.target.value as InstitutionNotice['audience'])}
              className="w-full px-3 py-2 rounded-xl border border-slate-200"
            >
              <option value="All Campus">All Campus (Students, Parents &amp; Faculty)</option>
              <option value="Students Only">Students Only</option>
              <option value="Faculty & Staff">Faculty &amp; Staff</option>
            </select>
            <textarea
              rows={3}
              required
              value={noticeBody}
              onChange={(e) => setNoticeBody(e.target.value)}
              placeholder="Circular details, dates, and instructions..."
              className="w-full px-3 py-2 rounded-xl border border-slate-200"
            />
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-sky-700 text-white font-black cursor-pointer"
            >
              Publish Notice
            </button>
          </form>

          <div className="lg:col-span-7 bg-white rounded-3xl p-5 border border-slate-200 shadow-xs space-y-2.5">
            <h2 className="text-sm font-black text-slate-900">Active Campus Circulars ({instNotices.length})</h2>
            {instNotices.length === 0 ? (
              <p className="text-xs text-slate-500">No circulars published yet.</p>
            ) : (
              instNotices.map((n) => (
                <div key={n.id} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <strong className="text-slate-900">{n.title}</strong>
                    <span className="px-2 py-0.5 rounded bg-sky-100 text-sky-900 text-[10px] font-bold">
                      {n.audience} · {n.publishedAt}
                    </span>
                  </div>
                  <p className="text-slate-700">{n.body}</p>
                </div>
              ))
            )}
          </div>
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
