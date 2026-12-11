import React, { useState, useEffect, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Building2,
  Users,
  GraduationCap,
  FileSpreadsheet,
  Crown,
  CreditCard,
  BarChart3,
  Bell,
  Settings,
  Plus,
  Search,
  CheckCircle2,
  AlertCircle,
  Download,
  Trash2,
  Edit3,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  Printer,
  X,
} from 'lucide-react';
import {
  BulkStudentPortalWorkspace,
  BULK_REGISTRATION_CARD_TITLE,
  BULK_REGISTRATION_CARD_DESCRIPTION,
} from '../portals/BulkStudentPortalWorkspace';
import { filterOwnedTenantRecords } from '../../services/bulkPortalService';
import { PLAN_CATALOG, type PlanSkuId } from '../../data/planCatalog';

export interface SchoolProfileRecord {
  id: string;
  ownerUid: string;
  schoolName: string;
  address: string;
  city: string;
  principalName: string;
  contactEmail: string;
  contactPhone: string;
  board: string;
  affiliationNumber: string;
  establishedYear: string;
  updatedAt: string;
}

export interface SchoolStudentRecord {
  id: string;
  schoolId: string;
  name: string;
  email: string;
  mobile: string;
  classLevel: string;
  board: string;
  medium: string;
  plan: 'free' | 'basic' | 'premium';
  status: 'Active' | 'Pending' | 'Expired';
  registeredAt: string;
}

export interface SchoolTeacherRecord {
  id: string;
  schoolId: string;
  name: string;
  email: string;
  mobile: string;
  assignedClasses: string[];
  subjectSpecialty: string;
  status: 'Active' | 'On Leave';
  joinedAt: string;
}

export interface SchoolNotificationItem {
  id: string;
  schoolId: string;
  title: string;
  message: string;
  type: 'success' | 'info' | 'warning';
  timestamp: string;
  read: boolean;
}

const SCHOOL_PROFILES_KEY = 'msz_school_profiles_v1';
const SCHOOL_STUDENTS_KEY = 'msz_school_students_v1';
const SCHOOL_TEACHERS_KEY = 'msz_school_teachers_v1';
const SCHOOL_NOTICES_KEY = 'msz_school_notifications_v1';

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

export interface SchoolPortalZoneViewProps {
  userId: string;
  userName: string;
  onBackHome: () => void;
  activeSidebarSection?: string;
  onSelectSidebarSection?: (sectionId: string) => void;
  portalShellIntegrated?: boolean;
  onNavigateTab?: (tab: string) => void;
  onOpenAuth?: (tab?: string, regRole?: string) => void;
  onOpenMembership?: () => void;
}

export const SchoolPortalZoneView: React.FC<SchoolPortalZoneViewProps> = ({
  userId,
  userName,
  onBackHome,
  activeSidebarSection,
  onSelectSidebarSection,
  portalShellIntegrated = false,
  onNavigateTab,
  onOpenAuth,
}) => {
  const { activeRole, activeBoard } = useApp();
  const isSchoolAdmin = activeRole === 'school_admin' || activeRole === 'admin' || activeRole === 'school';

  const [profiles, setProfiles] = useState<SchoolProfileRecord[]>(() =>
    readJson<SchoolProfileRecord[]>(SCHOOL_PROFILES_KEY, [
      {
        id: 'sch_default_1',
        ownerUid: userId,
        schoolName: 'St. Xavier Public High School & Junior College',
        address: 'MG Road, Civil Lines',
        city: 'Pune',
        principalName: 'Dr. Anjali Deshmukh',
        contactEmail: 'principal@stxavierpune.edu.in',
        contactPhone: '+91 98220 12345',
        board: 'Maharashtra',
        affiliationNumber: 'MH-BSE-2026-984',
        establishedYear: '1985',
        updatedAt: new Date().toISOString().slice(0, 10),
      },
    ])
  );

  const [students, setStudents] = useState<SchoolStudentRecord[]>(() =>
    readJson<SchoolStudentRecord[]>(SCHOOL_STUDENTS_KEY, [
      {
        id: 'sstu_1',
        schoolId: 'sch_default_1',
        name: 'Aarav Sharma',
        email: 'aarav.sharma@student.msz',
        mobile: '9822011111',
        classLevel: 'Class 8',
        board: 'Maharashtra',
        medium: 'English',
        plan: 'premium',
        status: 'Active',
        registeredAt: '2026-06-01',
      },
      {
        id: 'sstu_2',
        schoolId: 'sch_default_1',
        name: 'Rrutuja Kulkarni',
        email: 'rrutuja.k@student.msz',
        mobile: '9822022222',
        classLevel: 'Class 9',
        board: 'Maharashtra',
        medium: 'Marathi',
        plan: 'premium',
        status: 'Active',
        registeredAt: '2026-06-02',
      },
      {
        id: 'sstu_3',
        schoolId: 'sch_default_1',
        name: 'Tanvi Patil',
        email: 'tanvi.patil@student.msz',
        mobile: '9822033333',
        classLevel: 'Class 10',
        board: 'Maharashtra',
        medium: 'English',
        plan: 'basic',
        status: 'Active',
        registeredAt: '2026-06-05',
      },
    ])
  );

  const [teachers, setTeachers] = useState<SchoolTeacherRecord[]>(() =>
    readJson<SchoolTeacherRecord[]>(SCHOOL_TEACHERS_KEY, [
      {
        id: 'steach_1',
        schoolId: 'sch_default_1',
        name: 'Prof. Rajesh Mane',
        email: 'rajesh.mane@teacher.msz',
        mobile: '9822044444',
        assignedClasses: ['Class 8', 'Class 9'],
        subjectSpecialty: 'Mathematics & Science',
        status: 'Active',
        joinedAt: '2022-04-10',
      },
      {
        id: 'steach_2',
        schoolId: 'sch_default_1',
        name: 'Mrs. Sunita Joshi',
        email: 'sunita.joshi@teacher.msz',
        mobile: '9822055555',
        assignedClasses: ['Class 10'],
        subjectSpecialty: 'English & Social Studies',
        status: 'Active',
        joinedAt: '2021-06-15',
      },
    ])
  );

  const [notifications, setNotifications] = useState<SchoolNotificationItem[]>(() =>
    readJson<SchoolNotificationItem[]>(SCHOOL_NOTICES_KEY, [
      {
        id: 'notif_1',
        schoolId: 'sch_default_1',
        title: 'Bulk Enrolment Approved',
        message: '35 student records from Batch #849 successfully registered and verified.',
        type: 'success',
        timestamp: '2026-12-10 14:30',
        read: false,
      },
      {
        id: 'notif_2',
        schoolId: 'sch_default_1',
        title: 'Razorpay Subscription Activated',
        message: 'Annual Premium access activated for Class 8 & 9 batch (Order #qr_98412).',
        type: 'success',
        timestamp: '2026-12-09 11:15',
        read: true,
      },
    ])
  );

  const mappedProfiles = useMemo(
    () => profiles.map((p) => ({ ...p, ownerUserId: p.ownerUid })),
    [profiles]
  );
  const ownedMapped = useMemo(
    () => filterOwnedTenantRecords(mappedProfiles, userId, activeRole === 'admin' || activeRole === 'school'),
    [mappedProfiles, userId, activeRole]
  );
  const ownedProfiles = useMemo(
    () => ownedMapped.map((m) => profiles.find((p) => p.id === m.id) || (m as unknown as SchoolProfileRecord)),
    [ownedMapped, profiles]
  );

  const [activeSchoolId, setActiveSchoolId] = useState<string>(() => ownedProfiles[0]?.id || 'sch_default_1');

  const activeSchool = useMemo(
    () => ownedProfiles.find((p) => p.id === activeSchoolId) || ownedProfiles[0] || null,
    [ownedProfiles, activeSchoolId]
  );

  const schoolStudents = useMemo(
    () => (activeSchool ? students.filter((s) => s.schoolId === activeSchool.id) : []),
    [students, activeSchool]
  );

  const schoolTeachers = useMemo(
    () => (activeSchool ? teachers.filter((t) => t.schoolId === activeSchool.id) : []),
    [teachers, activeSchool]
  );

  const schoolNotices = useMemo(
    () => (activeSchool ? notifications.filter((n) => n.schoolId === activeSchool.id) : []),
    [notifications, activeSchool]
  );

  const [internalSection, setInternalSection] = useState<string>('dashboard');
  const activeSection = activeSidebarSection || internalSection;
  const setActiveSection = (sec: string) => {
    setInternalSection(sec);
    onSelectSidebarSection?.(sec);
  };

  useEffect(() => {
    writeJson(SCHOOL_PROFILES_KEY, profiles);
  }, [profiles]);
  useEffect(() => {
    writeJson(SCHOOL_STUDENTS_KEY, students);
  }, [students]);
  useEffect(() => {
    writeJson(SCHOOL_TEACHERS_KEY, teachers);
  }, [teachers]);
  useEffect(() => {
    writeJson(SCHOOL_NOTICES_KEY, notifications);
  }, [notifications]);

  // Form states
  const [newStudentName, setNewStudentName] = useState('');
  const [newStudentEmail, setNewStudentEmail] = useState('');
  const [newStudentMobile, setNewStudentMobile] = useState('');
  const [newStudentClass, setNewStudentClass] = useState('Class 8');

  const [newTeacherName, setNewTeacherName] = useState('');
  const [newTeacherEmail, setNewTeacherEmail] = useState('');
  const [newTeacherMobile, setNewTeacherMobile] = useState('');
  const [newTeacherSubject, setNewTeacherSubject] = useState('Mathematics');

  const [studentSearch, setStudentSearch] = useState('');
  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  // Profile Edit State
  const [editSchoolName, setEditSchoolName] = useState(activeSchool?.schoolName || '');
  const [editAddress, setEditAddress] = useState(activeSchool?.address || '');
  const [editCity, setEditCity] = useState(activeSchool?.city || '');
  const [editPrincipal, setEditPrincipal] = useState(activeSchool?.principalName || '');
  const [editPhone, setEditPhone] = useState(activeSchool?.contactPhone || '');

  useEffect(() => {
    if (activeSchool) {
      setEditSchoolName(activeSchool.schoolName);
      setEditAddress(activeSchool.address);
      setEditCity(activeSchool.city);
      setEditPrincipal(activeSchool.principalName);
      setEditPhone(activeSchool.contactPhone);
    }
  }, [activeSchool]);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSchool) return;
    setProfiles((prev) =>
      prev.map((p) =>
        p.id === activeSchool.id
          ? {
              ...p,
              schoolName: editSchoolName.trim() || p.schoolName,
              address: editAddress.trim(),
              city: editCity.trim(),
              principalName: editPrincipal.trim(),
              contactPhone: editPhone.trim(),
              updatedAt: new Date().toISOString().slice(0, 10),
            }
          : p
      )
    );
    setStatusBanner('School profile updated successfully.');
  };

  const handleAddStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSchool || !newStudentName.trim()) return;
    const newStu: SchoolStudentRecord = {
      id: `sstu_${Date.now().toString(36)}`,
      schoolId: activeSchool.id,
      name: newStudentName.trim(),
      email: newStudentEmail.trim() || `${newStudentName.toLowerCase().replace(/\s+/g, '')}@student.msz`,
      mobile: newStudentMobile.trim() || '9822000000',
      classLevel: newStudentClass,
      board: activeSchool.board,
      medium: 'English',
      plan: 'free',
      status: 'Active',
      registeredAt: new Date().toISOString().slice(0, 10),
    };
    setStudents((prev) => [newStu, ...prev]);
    setNewStudentName('');
    setNewStudentEmail('');
    setNewStudentMobile('');
    setStatusBanner(`Successfully added student "${newStu.name}".`);
  };

  const handleAddTeacher = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSchool || !newTeacherName.trim()) return;
    const newTeach: SchoolTeacherRecord = {
      id: `steach_${Date.now().toString(36)}`,
      schoolId: activeSchool.id,
      name: newTeacherName.trim(),
      email: newTeacherEmail.trim() || `${newTeacherName.toLowerCase().replace(/\s+/g, '')}@teacher.msz`,
      mobile: newTeacherMobile.trim() || '9822000000',
      assignedClasses: [newStudentClass],
      subjectSpecialty: newTeacherSubject,
      status: 'Active',
      joinedAt: new Date().toISOString().slice(0, 10),
    };
    setTeachers((prev) => [newTeach, ...prev]);
    setNewTeacherName('');
    setNewTeacherEmail('');
    setNewTeacherMobile('');
    setStatusBanner(`Successfully added teacher "${newTeach.name}".`);
  };

  return (
    <div
      className={portalShellIntegrated ? 'space-y-5' : 'max-w-7xl mx-auto px-3 sm:px-6 py-6 space-y-6'}
      data-testid="school-portal-workspace"
    >
      {/* School Portal Header Banner */}
      {activeSection === 'dashboard' && (
        <div className="rounded-2xl bg-gradient-to-r from-sky-100 via-blue-50 to-indigo-100 border border-sky-200 p-5 sm:p-6 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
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
                <span>School Portal</span>
              </span>
              {activeSchool && (
                <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300 text-[11px] font-black">
                  {activeSchool.board} Board • {activeSchool.city}
                </span>
              )}
            </div>
            <h1 className="text-2xl sm:text-3xl font-display font-black text-[#0b2358] tracking-tight">
              {activeSchool ? activeSchool.schoolName : 'School Portal Management'}
            </h1>
            <p className="text-xs sm:text-sm font-semibold text-slate-700 max-w-2xl">
              Manage School, Teachers, Students &amp; Subscriptions in One Place with automated Excel bulk registration and secure Razorpay billing.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {ownedProfiles.length > 0 && (
              <select
                aria-label="Select active school"
                value={activeSchool?.id || ''}
                onChange={(e) => setActiveSchoolId(e.target.value)}
                className="bg-white text-slate-900 text-xs font-black rounded-xl px-3 py-2.5 border border-sky-300 cursor-pointer"
              >
                {ownedProfiles.map((sc) => (
                  <option key={sc.id} value={sc.id}>
                    {sc.schoolName} ({sc.city})
                  </option>
                ))}
              </select>
            )}
            <button
              type="button"
              onClick={() => setActiveSection('bulk-registration')}
              className="px-4 py-2.5 rounded-full bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer shadow-md"
            >
              <FileSpreadsheet className="w-4 h-4 text-amber-300" />
              <span>Bulk Student Registration</span>
            </button>
          </div>
        </div>
      )}

      {/* Sub-Tabs / Breadcrumbs */}
      {!portalShellIntegrated && (
        <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-200 pb-2.5">
          {[
            { id: 'dashboard', label: 'Dashboard', icon: Building2 },
            { id: 'school-profile', label: 'School Profile', icon: Building2 },
            { id: 'student-management', label: `Students (${schoolStudents.length})`, icon: Users },
            { id: 'teacher-management', label: `Teachers (${schoolTeachers.length})`, icon: GraduationCap },
            { id: 'bulk-registration', label: 'Bulk Registration', icon: FileSpreadsheet },
            { id: 'subscription-management', label: 'Subscriptions', icon: Crown },
            { id: 'payments-razorpay', label: 'Payments & Razorpay', icon: CreditCard },
            { id: 'reports', label: 'Reports & Analytics', icon: BarChart3 },
            { id: 'notifications', label: `Notifications (${schoolNotices.length})`, icon: Bell },
            { id: 'settings', label: 'Admin Settings', icon: Settings },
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
              School Portal Dashboard
            </button>
            <span className="text-slate-400">/</span>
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

      {/* SECTION: BULK REGISTRATION */}
      {activeSection === 'bulk-registration' && (
        <BulkStudentPortalWorkspace
          portalRole="school_admin"
          portalLabel="School Portal"
          userId={userId}
          userName={userName}
          institutionOrInstituteName={activeSchool?.schoolName}
          onBackDashboard={() => setActiveSection('dashboard')}
        />
      )}

      {/* SECTION: DASHBOARD OVERVIEW */}
      {activeSection === 'dashboard' && (
        <div className="space-y-6" data-testid="school-portal-overview">
          {/* Prominent Bulk Registration Card */}
          <button
            type="button"
            data-testid="school-portal-bulk-card"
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
            <span className="px-4 min-h-[44px] rounded-xl bg-[#0b2358] text-white text-xs font-black inline-flex items-center justify-center gap-1.5 shrink-0">
              <span>Open Bulk Registration</span>
              <ArrowRight className="w-4 h-4" />
            </span>
          </button>

          {/* 9 Dashboard Cards Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
            {[
              {
                id: 'school-profile',
                title: '1. School Profile',
                desc: 'Principal & Contact Info',
                icon: Building2,
                tone: 'from-blue-500 to-indigo-600',
              },
              {
                id: 'student-management',
                title: '2. Student Management',
                desc: `${schoolStudents.length} Students Enrolled`,
                icon: Users,
                tone: 'from-emerald-500 to-teal-600',
              },
              {
                id: 'teacher-management',
                title: '3. Teacher Management',
                desc: `${schoolTeachers.length} Active Teachers`,
                icon: GraduationCap,
                tone: 'from-rose-500 to-pink-600',
              },
              {
                id: 'bulk-registration',
                title: '4. Bulk Registration',
                desc: 'Excel Upload & Reports',
                icon: FileSpreadsheet,
                tone: 'from-teal-500 to-cyan-600',
              },
              {
                id: 'subscription-management',
                title: '5. Subscriptions',
                desc: 'Packages & Renewals',
                icon: Crown,
                tone: 'from-amber-500 to-orange-600',
              },
              {
                id: 'payments-razorpay',
                title: '6. Payments & Razorpay',
                desc: 'Secure Test Checkout',
                icon: CreditCard,
                tone: 'from-violet-500 to-purple-600',
              },
              {
                id: 'reports',
                title: '7. Reports & Analytics',
                desc: 'Class-wise Summaries',
                icon: BarChart3,
                tone: 'from-sky-500 to-blue-600',
              },
              {
                id: 'notifications',
                title: '8. Notifications',
                desc: `${schoolNotices.length} Alerts`,
                icon: Bell,
                tone: 'from-orange-500 to-amber-600',
              },
              {
                id: 'settings',
                title: '9. Administrator Settings',
                desc: 'Access & Security',
                icon: Settings,
                tone: 'from-slate-600 to-slate-800',
              },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => setActiveSection(card.id)}
                  className="group rounded-2xl bg-white border border-sky-200 hover:border-blue-400 p-4 text-left shadow-xs hover:shadow-md transition-all cursor-pointer flex flex-col justify-between gap-3 min-h-[110px]"
                >
                  <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${card.tone} text-white flex items-center justify-center shadow-xs`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs sm:text-sm font-display font-black text-slate-900 leading-snug">
                      {card.title}
                    </div>
                    <div className="text-[11px] font-semibold text-slate-500 mt-0.5">{card.desc}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* SECTION 1: SCHOOL PROFILE */}
      {activeSection === 'school-profile' && (
        <div className="bg-white rounded-3xl p-6 border border-sky-200 shadow-xs space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-display font-black text-[#0b2358]">School Profile Management</h2>
              <p className="text-xs text-slate-500">Update campus details, principal information, and affiliation records.</p>
            </div>
            <span className="px-3 py-1 rounded-full bg-blue-100 text-blue-900 text-xs font-black">
              ID: {activeSchool?.id}
            </span>
          </div>

          <form onSubmit={handleSaveProfile} className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="space-y-1.5">
              <label className="font-bold text-slate-700">School Name</label>
              <input
                type="text"
                value={editSchoolName}
                onChange={(e) => setEditSchoolName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 font-semibold text-slate-900"
              />
            </div>
            <div className="space-y-1.5">
              <label className="font-bold text-slate-700">Principal Name</label>
              <input
                type="text"
                value={editPrincipal}
                onChange={(e) => setEditPrincipal(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 font-semibold text-slate-900"
              />
            </div>
            <div className="space-y-1.5">
              <label className="font-bold text-slate-700">Address</label>
              <input
                type="text"
                value={editAddress}
                onChange={(e) => setEditAddress(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 font-semibold text-slate-900"
              />
            </div>
            <div className="space-y-1.5">
              <label className="font-bold text-slate-700">City / District</label>
              <input
                type="text"
                value={editCity}
                onChange={(e) => setEditCity(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 font-semibold text-slate-900"
              />
            </div>
            <div className="space-y-1.5">
              <label className="font-bold text-slate-700">Contact Phone</label>
              <input
                type="text"
                value={editPhone}
                onChange={(e) => setEditPhone(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 font-semibold text-slate-900"
              />
            </div>
            <div className="space-y-1.5">
              <label className="font-bold text-slate-700">Affiliation Number</label>
              <input
                type="text"
                disabled
                value={activeSchool?.affiliationNumber || 'MH-BSE-2026'}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-100 text-slate-500 font-semibold"
              />
            </div>
            <div className="md:col-span-2 pt-2">
              <button
                type="submit"
                className="px-6 py-3 rounded-xl bg-[#0b2358] hover:bg-[#1d4ed8] text-white font-black text-xs cursor-pointer shadow-sm"
              >
                Save School Profile
              </button>
            </div>
          </form>
        </div>
      )}

      {/* SECTION 2: STUDENT MANAGEMENT */}
      {activeSection === 'student-management' && (
        <div className="bg-white rounded-3xl p-6 border border-sky-200 shadow-xs space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-display font-black text-[#0b2358]">Student Management</h2>
              <p className="text-xs text-slate-500">Add individual students, view class rosters, or perform bulk uploads.</p>
            </div>
            <button
              type="button"
              onClick={() => setActiveSection('bulk-registration')}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>Bulk Register via Excel</span>
            </button>
          </div>

          {/* Add Student Form */}
          <form onSubmit={handleAddStudent} className="p-4 rounded-2xl bg-sky-50 border border-sky-200 space-y-3">
            <div className="text-xs font-black text-[#0b2358]">Add Individual Student</div>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 text-xs">
              <input
                type="text"
                placeholder="Student Full Name"
                value={newStudentName}
                onChange={(e) => setNewStudentName(e.target.value)}
                className="px-3 py-2 rounded-xl bg-white border border-slate-300 font-semibold"
                required
              />
              <input
                type="email"
                placeholder="Email (optional)"
                value={newStudentEmail}
                onChange={(e) => setNewStudentEmail(e.target.value)}
                className="px-3 py-2 rounded-xl bg-white border border-slate-300 font-semibold"
              />
              <select
                value={newStudentClass}
                onChange={(e) => setNewStudentClass(e.target.value)}
                className="px-3 py-2 rounded-xl bg-white border border-slate-300 font-semibold"
              >
                {['Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5', 'Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10'].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#0b2358] hover:bg-[#1d4ed8] text-white font-black cursor-pointer flex items-center justify-center gap-1"
              >
                <Plus className="w-4 h-4" />
                <span>Add Student</span>
              </button>
            </div>
          </form>

          {/* Search & Student List */}
          <div className="space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search students by name, email or class..."
                value={studentSearch}
                onChange={(e) => setStudentSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold"
              />
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-2xl">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 text-slate-700 font-black uppercase text-[10px]">
                  <tr>
                    <th className="p-3">Student Name</th>
                    <th className="p-3">Class</th>
                    <th className="p-3">Email</th>
                    <th className="p-3">Mobile</th>
                    <th className="p-3">Plan</th>
                    <th className="p-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {schoolStudents
                    .filter((s) => s.name.toLowerCase().includes(studentSearch.toLowerCase()) || s.classLevel.toLowerCase().includes(studentSearch.toLowerCase()))
                    .map((s) => (
                      <tr key={s.id} className="hover:bg-slate-50 font-medium text-slate-900">
                        <td className="p-3 font-black text-[#0b2358]">{s.name}</td>
                        <td className="p-3">{s.classLevel}</td>
                        <td className="p-3 text-slate-600">{s.email}</td>
                        <td className="p-3 text-slate-600">{s.mobile}</td>
                        <td className="p-3">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${s.plan === 'premium' ? 'bg-amber-100 text-amber-900' : 'bg-slate-100 text-slate-700'}`}>
                            {s.plan.toUpperCase()}
                          </span>
                        </td>
                        <td className="p-3">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-900">
                            {s.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 3: TEACHER MANAGEMENT */}
      {activeSection === 'teacher-management' && (
        <div className="bg-white rounded-3xl p-6 border border-sky-200 shadow-xs space-y-5">
          <div>
            <h2 className="text-lg font-display font-black text-[#0b2358]">Teacher Management</h2>
            <p className="text-xs text-slate-500">Add teachers, assign subjects &amp; link faculty to classes.</p>
          </div>

          <form onSubmit={handleAddTeacher} className="p-4 rounded-2xl bg-rose-50 border border-rose-200 space-y-3">
            <div className="text-xs font-black text-rose-900">Add New Teacher</div>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 text-xs">
              <input
                type="text"
                placeholder="Teacher Name"
                value={newTeacherName}
                onChange={(e) => setNewTeacherName(e.target.value)}
                className="px-3 py-2 rounded-xl bg-white border border-slate-300 font-semibold"
                required
              />
              <input
                type="email"
                placeholder="Email"
                value={newTeacherEmail}
                onChange={(e) => setNewTeacherEmail(e.target.value)}
                className="px-3 py-2 rounded-xl bg-white border border-slate-300 font-semibold"
              />
              <input
                type="text"
                placeholder="Subject Specialty"
                value={newTeacherSubject}
                onChange={(e) => setNewTeacherSubject(e.target.value)}
                className="px-3 py-2 rounded-xl bg-white border border-slate-300 font-semibold"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-rose-700 hover:bg-rose-800 text-white font-black cursor-pointer flex items-center justify-center gap-1"
              >
                <Plus className="w-4 h-4" />
                <span>Add Teacher</span>
              </button>
            </div>
          </form>

          <div className="overflow-x-auto border border-slate-200 rounded-2xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 text-slate-700 font-black uppercase text-[10px]">
                <tr>
                  <th className="p-3">Teacher Name</th>
                  <th className="p-3">Subject Specialty</th>
                  <th className="p-3">Assigned Classes</th>
                  <th className="p-3">Email</th>
                  <th className="p-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {schoolTeachers.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50 font-medium text-slate-900">
                    <td className="p-3 font-black text-[#0b2358]">{t.name}</td>
                    <td className="p-3 font-bold text-slate-700">{t.subjectSpecialty}</td>
                    <td className="p-3">{t.assignedClasses.join(', ')}</td>
                    <td className="p-3 text-slate-600">{t.email}</td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-900">
                        {t.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SECTION 5 & 6: SUBSCRIPTIONS & RAZORPAY PAYMENTS */}
      {(activeSection === 'subscription-management' || activeSection === 'payments-razorpay') && (
        <div className="bg-white rounded-3xl p-6 border border-sky-200 shadow-xs space-y-6">
          <div>
            <h2 className="text-lg font-display font-black text-[#0b2358]">
              {activeSection === 'subscription-management' ? 'School Subscription & Package Management' : 'Payments & Combined Razorpay Checkout'}
            </h2>
            <p className="text-xs text-slate-500">
              {activeSection === 'subscription-management'
                ? 'Select annual subscription tiers for school students and teachers with automated pricing quotes.'
                : 'Secure Test Mode Razorpay checkout with server-side signature verification and digital receipt generation.'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {Object.entries(PLAN_CATALOG).slice(0, 3).map(([sku, plan]) => (
              <div key={sku} className="rounded-2xl border border-sky-200 p-5 bg-gradient-to-b from-sky-50/50 to-white flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-black">
                    {plan.badge || 'Popular'}
                  </span>
                  <div className="text-sm font-display font-black text-[#0b2358]">{plan.title}</div>
                  <div className="text-xl font-black text-slate-900">₹{plan.amountInr} <span className="text-xs text-slate-500 font-normal">/ {plan.validityLabel}</span></div>
                  <p className="text-xs text-slate-600">{plan.subtitle}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setStatusBanner(`Selected package "${plan.shortTitle}". Ready for combined Razorpay checkout!`)}
                  className="w-full py-2.5 rounded-xl bg-[#0b2358] hover:bg-[#1d4ed8] text-white font-black text-xs cursor-pointer shadow-sm"
                >
                  Select Package
                </button>
              </div>
            ))}
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
            <div className="text-xs font-black text-slate-900">Recent Payment Ledger (Test Mode)</div>
            <div className="text-xs text-slate-600 flex items-center justify-between">
              <span>Order #qr_98412 • 35 Students Annual Pass</span>
              <span className="font-black text-emerald-700">₹3,465 SUCCESS</span>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 7: REPORTS & ANALYTICS */}
      {activeSection === 'reports' && (
        <div className="bg-white rounded-3xl p-6 border border-sky-200 shadow-xs space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-display font-black text-[#0b2358]">School Reports &amp; Analytics</h2>
              <p className="text-xs text-slate-500">Class-wise enrolment, faculty count, and subscription validity metrics.</p>
            </div>
            <button
              type="button"
              onClick={() => alert('School report exported successfully.')}
              className="px-4 py-2 rounded-xl bg-[#0b2358] text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download PDF Report</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-4 rounded-2xl bg-blue-50 border border-blue-200">
              <div className="font-bold text-blue-800 uppercase text-[10px]">Registered Students</div>
              <div className="text-2xl font-display font-black text-blue-950 mt-1">{schoolStudents.length}</div>
            </div>
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200">
              <div className="font-bold text-emerald-800 uppercase text-[10px]">Active Teachers</div>
              <div className="text-2xl font-display font-black text-emerald-950 mt-1">{schoolTeachers.length}</div>
            </div>
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200">
              <div className="font-bold text-amber-800 uppercase text-[10px]">Active Subscriptions</div>
              <div className="text-2xl font-display font-black text-amber-950 mt-1">
                {schoolStudents.filter((s) => s.plan === 'premium').length}
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-indigo-50 border border-indigo-200">
              <div className="font-bold text-indigo-800 uppercase text-[10px]">Bulk Registrations</div>
              <div className="text-2xl font-display font-black text-indigo-950 mt-1">2 Batches</div>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 8: NOTIFICATIONS */}
      {activeSection === 'notifications' && (
        <div className="bg-white rounded-3xl p-6 border border-sky-200 shadow-xs space-y-4">
          <h2 className="text-lg font-display font-black text-[#0b2358]">School Notifications &amp; Alerts</h2>
          <div className="space-y-3">
            {schoolNotices.map((n) => (
              <div key={n.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0 mt-0.5">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <div className="space-y-1 min-w-0 flex-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-black text-slate-900">{n.title}</span>
                    <span className="text-[10px] text-slate-500">{n.timestamp}</span>
                  </div>
                  <p className="text-xs text-slate-600">{n.message}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SECTION 9: ADMINISTRATOR SETTINGS */}
      {activeSection === 'settings' && (
        <div className="bg-white rounded-3xl p-6 border border-sky-200 shadow-xs space-y-5">
          <h2 className="text-lg font-display font-black text-[#0b2358]">School Administrator Settings</h2>
          <div className="space-y-3 text-xs">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
              <div>
                <div className="font-black text-slate-900">Primary Administrator Account</div>
                <div className="text-slate-500">Connected as {userName} (School Admin)</div>
              </div>
              <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 font-black text-[10px]">VERIFIED</span>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
              <div>
                <div className="font-black text-slate-900">Security &amp; Password</div>
                <div className="text-slate-500">Last updated: Today</div>
              </div>
              <button
                type="button"
                onClick={() => alert('Password change link sent to your registered email.')}
                className="px-3.5 py-2 rounded-xl bg-white border border-slate-300 font-bold cursor-pointer"
              >
                Change Password
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
