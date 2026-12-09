import React, { useMemo, useState } from 'react';
import { Eye, Lock, Monitor, ShieldCheck, Smartphone, Sparkles } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { KgClassLevel, StudentProfile } from '../../types';
import {
  getKgClassDisplayLabel,
  getKgDashboardWelcomeTitle,
} from '../../utils/subscriptionAccess';
import { KgStudentDashboard } from '../portals/KgStudentDashboard';

export interface KgPreviewClassOption {
  id: KgClassLevel;
  serial: number;
  buttonLabel: string;
  welcomeTitle: string;
  ageRange: string;
  sampleStudentName: string;
  avatar: string;
  activeColorCls: string;
}

export const KG_PREVIEW_CLASS_OPTIONS: KgPreviewClassOption[] = [
  {
    id: 'Nursery',
    serial: 1,
    buttonLabel: 'Nursery Dashboard Preview',
    welcomeTitle: 'Welcome to Nursery',
    ageRange: 'Age 3–4 Years • Playgroup & Preschool Foundation',
    sampleStudentName: 'Aarohi Joshi (Sample Nursery Preview)',
    avatar: '🧸',
    activeColorCls: 'bg-pink-600 text-white border-pink-700 shadow-sm',
  },
  {
    id: 'LKG',
    serial: 2,
    buttonLabel: 'Junior KG (LKG) Dashboard Preview',
    welcomeTitle: 'Welcome to Junior KG',
    ageRange: 'Age 4–5 Years • Lower Kindergarten',
    sampleStudentName: 'Vihaan Kulkarni (Sample Junior KG Preview)',
    avatar: '🦋',
    activeColorCls: 'bg-sky-600 text-white border-sky-700 shadow-sm',
  },
  {
    id: 'UKG',
    serial: 3,
    buttonLabel: 'Senior KG (UKG) Dashboard Preview',
    welcomeTitle: 'Welcome to Senior KG',
    ageRange: 'Age 5–6 Years • Upper Kindergarten',
    sampleStudentName: 'Anvi Deshmukh (Sample Senior KG Preview)',
    avatar: '🚀',
    activeColorCls: 'bg-emerald-600 text-white border-emerald-700 shadow-sm',
  },
];

export function buildReadOnlySampleKgPreviewStudent(kgClass: KgClassLevel): StudentProfile {
  const option =
    KG_PREVIEW_CLASS_OPTIONS.find((opt) => opt.id === kgClass) || KG_PREVIEW_CLASS_OPTIONS[0];
  return {
    id: `admin_preview_readonly_${kgClass.toLowerCase()}`,
    name: option.sampleStudentName,
    email: `preview.${kgClass.toLowerCase()}@mystudyzone.in`,
    mobile: '9000000000',
    schoolName: 'MyStudyZone Balbharati Preschool (Sample Preview)',
    board: 'Maharashtra',
    primaryBoard: 'Maharashtra',
    educationCategory: 'KG',
    classLevel: kgClass,
    primaryClassLevel: kgClass,
    activeWorkspaceBoard: 'Maharashtra',
    activeWorkspaceClassLevel: kgClass,
    medium: 'English',
    accountRole: 'student',
    avatar: option.avatar,
    parentName: 'Sample Parent (Preview)',
    parentConsent: true,
    isEmailVerified: true,
    isPhoneVerified: true,
    plan: 'free',
    points: 120,
    coins: 60,
    level: 1,
    streakDays: 3,
    lastActiveDate: '2026-12-08',
    badges: ['first-login'],
    attemptedQuestionIds: [],
    attemptedPuzzleIds: [],
    completedStoryIds: [],
    registeredAt: '2026-12-01T00:00:00.000Z',
  };
}

export const AdminKgDashboardPreviewSection: React.FC = () => {
  const { currentUser, activeRole } = useApp();
  const [selectedKgClass, setSelectedKgClass] = useState<KgClassLevel>('Nursery');
  const [viewportMode, setViewportMode] = useState<'desktop' | 'mobile'>('desktop');

  // Security enforcement: Restrict preview access strictly to authorized administrators
  const isAuthorizedAdmin = Boolean(
    activeRole === 'admin' && currentUser && currentUser.role === 'admin'
  );

  const samplePreviewStudent = useMemo(
    () => buildReadOnlySampleKgPreviewStudent(selectedKgClass),
    [selectedKgClass]
  );

  if (!isAuthorizedAdmin) {
    return (
      <div
        data-testid="kg-preview-unauthorized-guard"
        className="max-w-lg mx-auto my-12 bg-white rounded-3xl p-8 border-2 border-rose-200 shadow-md text-center space-y-4"
      >
        <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-700 mx-auto flex items-center justify-center">
          <Lock className="w-6 h-6" />
        </div>
        <h2 className="text-lg font-display font-black text-slate-900">
          Administrator Authorization Required
        </h2>
        <p className="text-xs text-slate-600 leading-relaxed">
          KG Dashboard Preview Mode is restricted exclusively to authorized platform administrators.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5" data-testid="admin-kg-dashboard-preview-section">
      {/* ADMIN PREVIEW MODE SECURITY & CLASS SWITCHER CONTROL BAR */}
      <div className="bg-slate-900 text-white rounded-3xl p-5 sm:p-6 border-2 border-amber-400/70 shadow-lg space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span
                data-testid="admin-preview-mode-banner-label"
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-amber-400 text-slate-950 text-xs font-black uppercase tracking-wider"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>ADMIN PREVIEW MODE</span>
              </span>
              <span className="text-xs font-bold text-amber-200">
                Read-Only Inspection · Sample Preview Data Only · No Student Records Modified
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-display font-black text-white">
              KG Dashboard Preview (Nursery · Junior KG · Senior KG)
            </h2>
            <p className="text-xs text-slate-300 max-w-3xl">
              Inspect all three Kindergarten student dashboards, welcome titles, 15 learning categories,
              single-section views, and Parent Progress Sections instantly without registering or logging
              in as student accounts.
            </p>
          </div>

          {/* Desktop vs Mobile Responsive Preview Frame Toggle */}
          <div className="flex items-center gap-1.5 bg-slate-800 p-1.5 rounded-2xl border border-slate-700 self-start lg:self-center shrink-0">
            <button
              type="button"
              onClick={() => setViewportMode('desktop')}
              className={`px-3 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer ${
                viewportMode === 'desktop'
                  ? 'bg-amber-400 text-slate-950 shadow-xs'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
              <span>Full Width</span>
            </button>
            <button
              type="button"
              onClick={() => setViewportMode('mobile')}
              className={`px-3 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer ${
                viewportMode === 'mobile'
                  ? 'bg-amber-400 text-slate-950 shadow-xs'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>Mobile Preview (390px)</span>
            </button>
          </div>
        </div>

        {/* 3 REQUIRED CLASS SELECTION BUTTONS */}
        <div className="space-y-2">
          <div className="text-xs font-black uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
            <Eye className="w-3.5 h-3.5 text-amber-400" />
            <span>Select Kindergarten Class Dashboard to Preview:</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {KG_PREVIEW_CLASS_OPTIONS.map((option) => {
              const isSelected = selectedKgClass === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  data-testid={`kg-preview-select-${option.id.toLowerCase()}`}
                  onClick={() => setSelectedKgClass(option.id)}
                  className={`p-4 rounded-2xl border-2 text-left transition-all flex items-center justify-between gap-3 cursor-pointer ${
                    isSelected
                      ? option.activeColorCls
                      : 'bg-slate-800/90 hover:bg-slate-800 text-slate-100 border-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-3xl shrink-0">{option.avatar}</span>
                    <div className="min-w-0">
                      <div className="text-xs font-black uppercase tracking-wider opacity-90">
                        Option {option.serial} · {getKgClassDisplayLabel(option.id)}
                      </div>
                      <div className="text-sm sm:text-base font-display font-black truncate mt-0.5">
                        {option.buttonLabel}
                      </div>
                      <div className="text-[11px] font-bold opacity-85 truncate mt-0.5">
                        Title: &ldquo;{option.welcomeTitle}&rdquo;
                      </div>
                    </div>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-black shrink-0 ${
                      isSelected ? 'bg-white text-slate-950' : 'bg-slate-700 text-slate-200'
                    }`}
                  >
                    {isSelected ? 'Active' : 'Preview'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* READ-ONLY STATUS STRIP */}
      <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-950">
        <div className="flex items-center gap-2 font-black">
          <Sparkles className="w-4 h-4 text-amber-700 shrink-0" />
          <span>
            ADMIN PREVIEW MODE: Viewing {getKgClassDisplayLabel(selectedKgClass)} Dashboard (
            {getKgDashboardWelcomeTitle(selectedKgClass)})
          </span>
        </div>
        <div className="font-bold text-amber-900">
          Sample Student: {samplePreviewStudent.name} · Read-Only Sandbox
        </div>
      </div>

      {/* LIVE RENDERED KG STUDENT DASHBOARD IN READ-ONLY ADMIN PREVIEW MODE */}
      <div
        className={
          viewportMode === 'mobile'
            ? 'max-w-[412px] mx-auto border-[6px] border-slate-900 rounded-[2.5rem] overflow-hidden shadow-2xl bg-white'
            : 'rounded-3xl overflow-hidden border-2 border-slate-200 shadow-md bg-white'
        }
      >
        <KgStudentDashboard
          student={samplePreviewStudent}
          isAdminPreview={true}
          onOpenProfile={() => {
            // Read-only in Admin Preview Mode
          }}
          onLogout={() => {
            // Read-only in Admin Preview Mode
          }}
        />
      </div>
    </div>
  );
};
