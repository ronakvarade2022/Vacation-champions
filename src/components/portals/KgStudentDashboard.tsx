import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Award,
  BookOpen,
  CheckCircle2,
  Compass,
  Gamepad2,
  HeartHandshake,
  Laptop,
  LogOut,
  Music,
  Palette,
  ShieldCheck,
  Sparkles,
  Star,
  TrendingUp,
  Trophy,
  User,
  Volume2,
} from 'lucide-react';
import { ClassLevel, EducationBoard, KgClassLevel, StudentProfile } from '../../types';
import {
  getBoardDisplayName,
  getKgClassDisplayLabel,
  getKgDashboardWelcomeTitle,
  isKgClassLevel,
  normalizeClassLevelValue,
} from '../../utils/subscriptionAccess';
import type { KgSubjectId } from '../../data/kg/kgFlashcardsData';
import {
  computeTotalKgPhase1CompletedCount,
  KG_PHASE1_PROGRESS_EVENT,
  loadKgPhase1Progress,
} from '../../services/kgProgressService';
import { KgSubjectLearningWorkspace } from '../kg/KgSubjectLearningWorkspace';

export type KgSectionId =
  | 'my-learning'
  | 'english'
  | 'mathematics'
  | 'marathi'
  | 'hindi'
  | 'environmental-studies'
  | 'general-knowledge'
  | 'rhymes'
  | 'stories'
  | 'drawing-colouring'
  | 'puzzles-games'
  | 'computer-basics'
  | 'good-habits'
  | 'my-progress'
  | 'my-achievements';

export interface KgDashboardSectionItem {
  id: KgSectionId;
  serial: number;
  title: string;
  marathiSubLabel: string;
  shortTag: string;
  emoji: string;
  cardBg: string;
  borderCls: string;
  shadowCls: string;
  badgeBg: string;
  iconBg: string;
  audioText: string;
  kind: 'learning' | 'progress' | 'achievements';
}

export const KG_DASHBOARD_15_SECTIONS: KgDashboardSectionItem[] = [
  {
    id: 'my-learning',
    serial: 1,
    title: 'My Learning',
    marathiSubLabel: 'माझा अभ्यास',
    shortTag: 'Daily Preschool Hub',
    emoji: '🎒',
    cardBg: 'from-sky-400 via-sky-500 to-blue-600',
    borderCls: 'border-sky-300',
    shadowCls: 'shadow-[0_6px_0_#0369a1]',
    badgeBg: 'bg-sky-900/30 text-white',
    iconBg: 'bg-white/25',
    audioText: 'My Learning',
    kind: 'learning',
  },
  {
    id: 'english',
    serial: 2,
    title: 'English',
    marathiSubLabel: 'इंग्रजी (ABC & Phonics)',
    shortTag: 'Letters & Sounds',
    emoji: '🔤',
    cardBg: 'from-rose-400 via-pink-500 to-rose-600',
    borderCls: 'border-rose-300',
    shadowCls: 'shadow-[0_6px_0_#be123c]',
    badgeBg: 'bg-rose-900/30 text-white',
    iconBg: 'bg-white/25',
    audioText: 'English',
    kind: 'learning',
  },
  {
    id: 'mathematics',
    serial: 3,
    title: 'Mathematics',
    marathiSubLabel: 'गणित (Numbers & Shapes)',
    shortTag: 'Counting & Shapes',
    emoji: '🔢',
    cardBg: 'from-amber-400 via-orange-500 to-amber-600',
    borderCls: 'border-amber-300',
    shadowCls: 'shadow-[0_6px_0_#b45309]',
    badgeBg: 'bg-amber-900/30 text-white',
    iconBg: 'bg-white/25',
    audioText: 'Mathematics',
    kind: 'learning',
  },
  {
    id: 'marathi',
    serial: 4,
    title: 'Marathi',
    marathiSubLabel: 'मराठी (अ आ इ ई • बालभारती)',
    shortTag: 'मुळाक्षरे व शब्द',
    emoji: '🪔',
    cardBg: 'from-emerald-400 via-emerald-500 to-teal-600',
    borderCls: 'border-emerald-300',
    shadowCls: 'shadow-[0_6px_0_#047857]',
    badgeBg: 'bg-emerald-900/30 text-white',
    iconBg: 'bg-white/25',
    audioText: 'Marathi',
    kind: 'learning',
  },
  {
    id: 'hindi',
    serial: 5,
    title: 'Hindi',
    marathiSubLabel: 'हिंदी (स्वर और व्यंजन)',
    shortTag: 'अक्षर और शब्द',
    emoji: '🌺',
    cardBg: 'from-violet-400 via-purple-500 to-indigo-600',
    borderCls: 'border-violet-300',
    shadowCls: 'shadow-[0_6px_0_#6d28d9]',
    badgeBg: 'bg-purple-900/30 text-white',
    iconBg: 'bg-white/25',
    audioText: 'Hindi',
    kind: 'learning',
  },
  {
    id: 'environmental-studies',
    serial: 6,
    title: 'Environmental Studies',
    marathiSubLabel: 'परिसर अभ्यास (My World)',
    shortTag: 'Nature & Surroundings',
    emoji: '🌱',
    cardBg: 'from-lime-500 via-green-500 to-emerald-600',
    borderCls: 'border-lime-300',
    shadowCls: 'shadow-[0_6px_0_#15803d]',
    badgeBg: 'bg-green-900/30 text-white',
    iconBg: 'bg-white/25',
    audioText: 'Environmental Studies',
    kind: 'learning',
  },
  {
    id: 'general-knowledge',
    serial: 7,
    title: 'General Knowledge',
    marathiSubLabel: 'सामान्य ज्ञान (GK)',
    shortTag: 'Animals, Fruits & Colours',
    emoji: '🦁',
    cardBg: 'from-cyan-400 via-teal-500 to-cyan-600',
    borderCls: 'border-cyan-300',
    shadowCls: 'shadow-[0_6px_0_#0e7490]',
    badgeBg: 'bg-cyan-900/30 text-white',
    iconBg: 'bg-white/25',
    audioText: 'General Knowledge',
    kind: 'learning',
  },
  {
    id: 'rhymes',
    serial: 8,
    title: 'Rhymes',
    marathiSubLabel: 'बडबडगीते व कविता',
    shortTag: 'Sing Along Songs',
    emoji: '🎵',
    cardBg: 'from-fuchsia-400 via-pink-500 to-purple-600',
    borderCls: 'border-fuchsia-300',
    shadowCls: 'shadow-[0_6px_0_#a21caf]',
    badgeBg: 'bg-fuchsia-900/30 text-white',
    iconBg: 'bg-white/25',
    audioText: 'Rhymes',
    kind: 'learning',
  },
  {
    id: 'stories',
    serial: 9,
    title: 'Stories',
    marathiSubLabel: 'छान छान गोष्टी',
    shortTag: 'Picture Tales',
    emoji: '📖',
    cardBg: 'from-orange-400 via-red-500 to-rose-600',
    borderCls: 'border-orange-300',
    shadowCls: 'shadow-[0_6px_0_#c2410c]',
    badgeBg: 'bg-orange-900/30 text-white',
    iconBg: 'bg-white/25',
    audioText: 'Stories',
    kind: 'learning',
  },
  {
    id: 'drawing-colouring',
    serial: 10,
    title: 'Drawing & Colouring',
    marathiSubLabel: 'चित्रकला आणि रंगकाम',
    shortTag: 'Colours & Art',
    emoji: '🎨',
    cardBg: 'from-pink-400 via-rose-500 to-orange-500',
    borderCls: 'border-pink-300',
    shadowCls: 'shadow-[0_6px_0_#be185d]',
    badgeBg: 'bg-pink-900/30 text-white',
    iconBg: 'bg-white/25',
    audioText: 'Drawing and Colouring',
    kind: 'learning',
  },
  {
    id: 'puzzles-games',
    serial: 11,
    title: 'Puzzles & Games',
    marathiSubLabel: 'कोडी आणि खेळ',
    shortTag: 'Fun Brain Play',
    emoji: '🧩',
    cardBg: 'from-indigo-400 via-blue-500 to-indigo-600',
    borderCls: 'border-indigo-300',
    shadowCls: 'shadow-[0_6px_0_#3730a3]',
    badgeBg: 'bg-indigo-900/30 text-white',
    iconBg: 'bg-white/25',
    audioText: 'Puzzles and Games',
    kind: 'learning',
  },
  {
    id: 'computer-basics',
    serial: 12,
    title: 'Computer Basics',
    marathiSubLabel: 'संगणक ओळख',
    shortTag: 'Smart Tech Intro',
    emoji: '💻',
    cardBg: 'from-blue-400 via-sky-500 to-indigo-600',
    borderCls: 'border-blue-300',
    shadowCls: 'shadow-[0_6px_0_#1d4ed8]',
    badgeBg: 'bg-blue-900/30 text-white',
    iconBg: 'bg-white/25',
    audioText: 'Computer Basics',
    kind: 'learning',
  },
  {
    id: 'good-habits',
    serial: 13,
    title: 'Good Habits',
    marathiSubLabel: 'चांगल्या सवयी व संस्कार',
    shortTag: 'Manners & Values',
    emoji: '🌟',
    cardBg: 'from-teal-400 via-emerald-500 to-green-600',
    borderCls: 'border-teal-300',
    shadowCls: 'shadow-[0_6px_0_#0f766e]',
    badgeBg: 'bg-teal-900/30 text-white',
    iconBg: 'bg-white/25',
    audioText: 'Good Habits',
    kind: 'learning',
  },
  {
    id: 'my-progress',
    serial: 14,
    title: 'My Progress',
    marathiSubLabel: 'माझी प्रगती (Parent Report)',
    shortTag: 'Parent Progress Corner',
    emoji: '📊',
    cardBg: 'from-amber-500 via-yellow-500 to-orange-500',
    borderCls: 'border-yellow-300',
    shadowCls: 'shadow-[0_6px_0_#b45309]',
    badgeBg: 'bg-amber-950/30 text-white',
    iconBg: 'bg-white/25',
    audioText: 'My Progress',
    kind: 'progress',
  },
  {
    id: 'my-achievements',
    serial: 15,
    title: 'My Achievements',
    marathiSubLabel: 'माझे यश व स्टार बॅजेस',
    shortTag: 'Stars & Badges',
    emoji: '🏆',
    cardBg: 'from-purple-500 via-fuchsia-500 to-pink-600',
    borderCls: 'border-purple-300',
    shadowCls: 'shadow-[0_6px_0_#7e22ce]',
    badgeBg: 'bg-purple-950/30 text-white',
    iconBg: 'bg-white/25',
    audioText: 'My Achievements',
    kind: 'achievements',
  },
];

interface KgClassProgressState {
  studentId: string;
  kgClass: ClassLevel;
  accessedSectionIds: KgSectionId[];
  completedActivityCount: number;
  lastAccessedAt: string | null;
}

function getKgProgressStorageKey(studentId: string, kgClass: ClassLevel): string {
  return `msz_kg_progress_v1_${studentId}_${kgClass}`;
}

function loadKgClassProgress(studentId: string, kgClass: ClassLevel): KgClassProgressState {
  if (typeof window === 'undefined') {
    return {
      studentId,
      kgClass,
      accessedSectionIds: [],
      completedActivityCount: 0,
      lastAccessedAt: null,
    };
  }
  try {
    const raw = window.localStorage.getItem(getKgProgressStorageKey(studentId, kgClass));
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.studentId === studentId && parsed.kgClass === kgClass) {
        return {
          studentId,
          kgClass,
          accessedSectionIds: Array.isArray(parsed.accessedSectionIds) ? parsed.accessedSectionIds : [],
          completedActivityCount: Number(parsed.completedActivityCount) || 0,
          lastAccessedAt: parsed.lastAccessedAt || null,
        };
      }
    }
  } catch {
    // Ignore parse errors
  }
  return {
    studentId,
    kgClass,
    accessedSectionIds: [],
    completedActivityCount: 0,
    lastAccessedAt: null,
  };
}

function saveKgClassProgress(state: KgClassProgressState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      getKgProgressStorageKey(state.studentId, state.kgClass),
      JSON.stringify(state)
    );
  } catch {
    // Ignore storage write errors
  }
}

function speakChildFriendlyAudio(text: string): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.9;
    utterance.pitch = 1.15;
    utterance.lang = 'en-IN';
    window.speechSynthesis.speak(utterance);
  } catch {
    // Ignore speech synthesis errors on unsupported browsers
  }
}

function getSamplePreviewProgress(studentId: string, kgClass: ClassLevel): KgClassProgressState {
  if (kgClass === 'Nursery') {
    return {
      studentId,
      kgClass: 'Nursery',
      accessedSectionIds: ['my-learning', 'english', 'rhymes', 'stories', 'drawing-colouring'],
      completedActivityCount: 4,
      lastAccessedAt: '2026-12-08T10:00:00.000Z',
    };
  }
  if (kgClass === 'LKG') {
    return {
      studentId,
      kgClass: 'LKG',
      accessedSectionIds: [
        'my-learning',
        'english',
        'mathematics',
        'marathi',
        'rhymes',
        'stories',
        'drawing-colouring',
        'puzzles-games',
      ],
      completedActivityCount: 6,
      lastAccessedAt: '2026-12-08T10:00:00.000Z',
    };
  }
  return {
    studentId,
    kgClass: 'UKG',
    accessedSectionIds: [
      'my-learning',
      'english',
      'mathematics',
      'marathi',
      'hindi',
      'environmental-studies',
      'general-knowledge',
      'rhymes',
      'stories',
      'drawing-colouring',
      'puzzles-games',
      'computer-basics',
      'good-habits',
    ],
    completedActivityCount: 12,
    lastAccessedAt: '2026-12-08T10:00:00.000Z',
  };
}

export interface KgStudentDashboardProps {
  student: StudentProfile;
  onOpenProfile: () => void;
  onLogout: () => Promise<void> | void;
  isAdminPreview?: boolean;
}

export const KgStudentDashboard: React.FC<KgStudentDashboardProps> = ({
  student,
  onOpenProfile,
  onLogout,
  isAdminPreview = false,
}) => {
  // Strictly lock the KG student to their single registered KG class (Nursery, LKG, or UKG)
  const registeredKgClass: ClassLevel = useMemo(() => {
    const primary = normalizeClassLevelValue(student.primaryClassLevel);
    if (primary && isKgClassLevel(primary)) return primary;
    const current = normalizeClassLevelValue(student.classLevel);
    if (current && isKgClassLevel(current)) return current;
    return 'Nursery';
  }, [student.primaryClassLevel, student.classLevel]);

  const welcomeTitle = getKgDashboardWelcomeTitle(registeredKgClass);
  const classDisplayName = getKgClassDisplayLabel(registeredKgClass);
  const boardName = getBoardDisplayName(student.board || ('Maharashtra' as EducationBoard));

  const [activeSectionId, setActiveSectionId] = useState<KgSectionId | null>(null);
  const [activeHubWorkspaceMode, setActiveHubWorkspaceMode] = useState<
    'revision-hub' | 'final-assessment' | null
  >(null);
  const [preferredKgSubject, setPreferredKgSubject] = useState<KgSubjectId>('english');
  const [phase1ProgressSnapshot, setPhase1ProgressSnapshot] = useState(() =>
    loadKgPhase1Progress(student.id, registeredKgClass as KgClassLevel, isAdminPreview)
  );
  const [phase1CompletedCount, setPhase1CompletedCount] = useState<number>(() =>
    computeTotalKgPhase1CompletedCount(
      loadKgPhase1Progress(student.id, registeredKgClass as KgClassLevel, isAdminPreview)
    )
  );
  const [urlClassBlockedNotice, setUrlClassBlockedNotice] = useState<string | null>(null);
  const [kgProgress, setKgProgress] = useState<KgClassProgressState>(() =>
    isAdminPreview
      ? getSamplePreviewProgress(student.id, registeredKgClass)
      : loadKgClassProgress(student.id, registeredKgClass)
  );

  // Sync class-isolated progress when student or registered KG class changes
  useEffect(() => {
    setActiveHubWorkspaceMode(null);
    if (isAdminPreview) {
      setActiveSectionId(null);
      setKgProgress(getSamplePreviewProgress(student.id, registeredKgClass));
      setPhase1ProgressSnapshot(
        loadKgPhase1Progress(student.id, registeredKgClass as KgClassLevel, true)
      );
      setPhase1CompletedCount(0);
      return;
    }
    const nextP1 = loadKgPhase1Progress(student.id, registeredKgClass as KgClassLevel, false);
    setKgProgress(loadKgClassProgress(student.id, registeredKgClass));
    setPhase1ProgressSnapshot(nextP1);
    setPhase1CompletedCount(computeTotalKgPhase1CompletedCount(nextP1));
  }, [student.id, registeredKgClass, isAdminPreview]);

  useEffect(() => {
    if (typeof window === 'undefined' || isAdminPreview) return;
    const onProgressChange = () => {
      const nextP1 = loadKgPhase1Progress(student.id, registeredKgClass as KgClassLevel, false);
      setPhase1ProgressSnapshot(nextP1);
      setPhase1CompletedCount(computeTotalKgPhase1CompletedCount(nextP1));
    };
    window.addEventListener(KG_PHASE1_PROGRESS_EVENT, onProgressChange);
    return () => window.removeEventListener(KG_PHASE1_PROGRESS_EVENT, onProgressChange);
  }, [student.id, registeredKgClass, isAdminPreview]);

  // URL Parameter Guard (Part 4 Requirement 5: Do not allow accessing another class by changing URL parameters)
  useEffect(() => {
    if (typeof window === 'undefined' || isAdminPreview) return;
    const params = new URLSearchParams(window.location.search);
    const urlClassParam = params.get('class') || params.get('classLevel') || params.get('kgClass');
    if (urlClassParam) {
      const normalizedParam = normalizeClassLevelValue(urlClassParam);
      if (normalizedParam && normalizedParam !== registeredKgClass) {
        setUrlClassBlockedNotice(
          `Access Restricted: Your account is registered for ${classDisplayName} only. Switching to ${getKgClassDisplayLabel(
            normalizedParam
          )} via URL parameter is not permitted.`
        );
        params.delete('class');
        params.delete('classLevel');
        params.delete('kgClass');
        const cleanQuery = params.toString();
        const nextUrl = `${window.location.pathname}${cleanQuery ? `?${cleanQuery}` : ''}${window.location.hash}`;
        window.history.replaceState({}, '', nextUrl);
      }
    }
  }, [registeredKgClass, classDisplayName, isAdminPreview]);

  const handleOpenSection = (section: KgDashboardSectionItem) => {
    setActiveHubWorkspaceMode(null);
    setActiveSectionId(section.id);
    if (
      section.id === 'english' ||
      section.id === 'mathematics' ||
      section.id === 'marathi' ||
      section.id === 'hindi' ||
      section.id === 'environmental-studies' ||
      section.id === 'general-knowledge' ||
      section.id === 'rhymes' ||
      section.id === 'stories' ||
      section.id === 'drawing-colouring' ||
      section.id === 'puzzles-games' ||
      section.id === 'computer-basics' ||
      section.id === 'good-habits'
    ) {
      setPreferredKgSubject(section.id);
    }
    speakChildFriendlyAudio(section.audioText);

    if (section.kind === 'learning') {
      setKgProgress((prev) => {
        const nextAccessed = prev.accessedSectionIds.includes(section.id)
          ? prev.accessedSectionIds
          : [...prev.accessedSectionIds, section.id];
        const nextState: KgClassProgressState = {
          ...prev,
          accessedSectionIds: nextAccessed,
          lastAccessedAt: new Date().toISOString(),
        };
        if (!isAdminPreview) {
          saveKgClassProgress(nextState);
        }
        return nextState;
      });
    }
  };

  const activeSection = useMemo(
    () => KG_DASHBOARD_15_SECTIONS.find((s) => s.id === activeSectionId) || null,
    [activeSectionId]
  );

  const learningSectionsList = useMemo(
    () => KG_DASHBOARD_15_SECTIONS.filter((s) => s.kind === 'learning'),
    []
  );

  const accessedSubjectsNames = useMemo(() => {
    return kgProgress.accessedSectionIds
      .map((id) => KG_DASHBOARD_15_SECTIONS.find((s) => s.id === id)?.title)
      .filter(Boolean) as string[];
  }, [kgProgress.accessedSectionIds]);

  const earnedKgAchievements = useMemo(() => {
    const list: { id: string; title: string; subtitle: string; emoji: string; unlocked: boolean }[] = [
      {
        id: 'kg-welcome-star',
        title: `${classDisplayName} Welcome Star`,
        subtitle: `Joined ${classDisplayName} on MyStudyZone`,
        emoji: '⭐',
        unlocked: true,
      },
      {
        id: 'kg-curious-explorer',
        title: 'Curious Little Explorer',
        subtitle: 'Explored your first Kindergarten subject card',
        emoji: '🌈',
        unlocked: kgProgress.accessedSectionIds.length >= 1,
      },
      {
        id: 'kg-rainbow-learner',
        title: 'Rainbow Subject Learner',
        subtitle: 'Explored 5 or more Kindergarten subject sections',
        emoji: '🎨',
        unlocked: kgProgress.accessedSectionIds.length >= 5,
      },
      {
        id: 'kg-super-champion',
        title: `${classDisplayName} Super Champion`,
        subtitle: 'Explored all 13 Kindergarten learning categories',
        emoji: '👑',
        unlocked: kgProgress.accessedSectionIds.length >= 13,
      },
    ];
    return list;
  }, [classDisplayName, kgProgress.accessedSectionIds.length]);

  const classTheme = useMemo(() => {
    if (registeredKgClass === 'Nursery') {
      return {
        bannerBg: 'from-pink-500 via-rose-500 to-orange-400',
        borderCls: 'border-pink-300',
        pillCls: 'bg-pink-100 text-pink-900 border-pink-300',
        mascot: '🧸',
        ageGroup: 'Early Childhood • Nursery (Age 3–4 Years)',
      };
    }
    if (registeredKgClass === 'LKG') {
      return {
        bannerBg: 'from-sky-500 via-indigo-500 to-purple-500',
        borderCls: 'border-sky-300',
        pillCls: 'bg-sky-100 text-sky-900 border-sky-300',
        mascot: '🦋',
        ageGroup: 'Early Childhood • Junior KG / LKG (Age 4–5 Years)',
      };
    }
    return {
      bannerBg: 'from-emerald-500 via-teal-500 to-cyan-500',
      borderCls: 'border-emerald-300',
      pillCls: 'bg-emerald-100 text-emerald-900 border-emerald-300',
      mascot: '🚀',
      ageGroup: 'Early Childhood • Senior KG / UKG (Age 5–6 Years)',
    };
  }, [registeredKgClass]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50/70 via-sky-50/60 to-pink-50/70 pb-16">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 pt-4 space-y-6">
        {/* URL Parameter Tampering Security Notice */}
        {urlClassBlockedNotice && (
          <div className="p-3.5 rounded-2xl bg-rose-50 border-2 border-rose-300 text-rose-950 text-xs sm:text-sm font-extrabold flex items-center justify-between gap-3 shadow-xs">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-rose-600 shrink-0" />
              <span>{urlClassBlockedNotice}</span>
            </div>
            <button
              type="button"
              onClick={() => setUrlClassBlockedNotice(null)}
              className="px-3 py-1 rounded-xl bg-rose-200/80 hover:bg-rose-300 text-rose-950 font-black text-xs cursor-pointer"
            >
              OK
            </button>
          </div>
        )}

        {/* CHILD-FRIENDLY KG HERO BANNER WITH EXACT WELCOME TITLE */}
        <div
          className={`relative overflow-hidden rounded-[2rem] bg-gradient-to-r ${classTheme.bannerBg} p-5 sm:p-8 text-white shadow-xl border-4 border-white`}
        >
          {/* Decorative playful background bubbles */}
          <div className="pointer-events-none select-none absolute -top-8 -right-8 w-40 h-40 rounded-full bg-white/15 blur-xs" />
          <div className="pointer-events-none select-none absolute -bottom-10 left-1/3 w-36 h-36 rounded-full bg-yellow-300/20 blur-xs" />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="flex items-start sm:items-center gap-4">
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-[1.75rem] bg-white/25 backdrop-blur-md border-4 border-white/60 flex items-center justify-center text-5xl sm:text-6xl shadow-lg shrink-0">
                {student.avatar || classTheme.mascot}
              </div>

              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  {isAdminPreview && (
                    <span
                      data-testid="kg-admin-preview-badge"
                      className="px-3 py-1 rounded-full bg-amber-400 text-slate-950 font-black text-xs uppercase tracking-wider shadow-xs border border-amber-200"
                    >
                      ADMIN PREVIEW MODE • READ-ONLY
                    </span>
                  )}
                  <span className="px-3 py-1 rounded-full bg-white text-slate-900 font-black text-xs uppercase tracking-wider shadow-xs">
                    KINDERGARTEN (KG) • {classDisplayName}
                  </span>
                  <span className="px-3 py-1 rounded-full bg-black/20 text-white font-extrabold text-xs border border-white/30">
                    {boardName} • Balbharati Preschool Approach
                  </span>
                </div>

                {/* EXACT REQUIRED DASHBOARD TITLE: Welcome to Nursery / Welcome to Junior KG / Welcome to Senior KG */}
                <h1 className="text-2xl sm:text-4xl lg:text-5xl font-display font-black tracking-tight text-white drop-shadow-xs">
                  {welcomeTitle}
                </h1>

                <p className="text-sm sm:text-base font-extrabold text-white/95 flex flex-wrap items-center gap-2">
                  <span>Hello, {student.name}! 👋</span>
                  <span className="text-xs bg-white/20 px-2.5 py-0.5 rounded-full border border-white/30">
                    {classTheme.ageGroup}
                  </span>
                </p>
              </div>
            </div>

            {/* Child-Friendly Audio Greeting + Parent Profile & Logout Controls */}
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() =>
                  speakChildFriendlyAudio(
                    `${welcomeTitle}! Hello ${student.name}, tap any colourful card to explore your ${classDisplayName} dashboard.`
                  )
                }
                className="min-h-[48px] px-4 py-2.5 rounded-2xl bg-yellow-300 hover:bg-yellow-200 text-slate-950 font-black text-xs sm:text-sm flex items-center gap-2 shadow-[0_4px_0_#ca8a04] active:translate-y-0.5 transition-all cursor-pointer"
              >
                <Volume2 className="w-5 h-5 text-slate-950" />
                <span>Listen</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const progSec = KG_DASHBOARD_15_SECTIONS.find((s) => s.id === 'my-progress');
                  if (progSec) handleOpenSection(progSec);
                }}
                className="min-h-[48px] px-4 py-2.5 rounded-2xl bg-white/20 hover:bg-white/30 text-white font-black text-xs sm:text-sm border-2 border-white/50 flex items-center gap-2 transition-all cursor-pointer"
              >
                <TrendingUp className="w-4 h-4" />
                <span>Parent Corner</span>
              </button>

              {!isAdminPreview && (
                <>
                  <button
                    type="button"
                    onClick={onOpenProfile}
                    className="min-h-[48px] px-4 py-2.5 rounded-2xl bg-white text-slate-900 hover:bg-amber-50 font-black text-xs sm:text-sm flex items-center gap-2 shadow-md transition-all cursor-pointer"
                  >
                    <User className="w-4 h-4 text-indigo-600" />
                    <span>My Profile</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => void onLogout()}
                    className="min-h-[48px] px-4 py-2.5 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white font-black text-xs sm:text-sm border-2 border-white/40 flex items-center gap-1.5 shadow-md transition-all cursor-pointer"
                    title="Sign Out"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Logout</span>
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        {/* SINGLE-SECTION FOCUSED VIEW WHEN ANY OF THE 15 CARDS IS CLICKED */}
        {activeSection ? (
          <div className="space-y-5 animate-in fade-in duration-200">
            {/* Top Navigation Bar with Back to Dashboard Button + Horizontal Section Switcher */}
            <div className="bg-white rounded-3xl p-3.5 sm:p-4 border-4 border-sky-200 shadow-md space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setActiveSectionId(null)}
                  className="min-h-[48px] inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-[#0b2358] hover:bg-indigo-700 text-white text-sm font-black shadow-[0_4px_0_#1e1b4b] active:translate-y-0.5 transition-all cursor-pointer"
                >
                  <ArrowLeft className="w-5 h-5" />
                  <span>Back to Dashboard</span>
                </button>

                <div className="flex items-center gap-2">
                  <span className="px-3.5 py-1.5 rounded-full bg-amber-100 text-amber-950 border-2 border-amber-300 text-xs font-black">
                    {welcomeTitle} • Section {activeSection.serial} of 15
                  </span>
                  <button
                    type="button"
                    onClick={() => speakChildFriendlyAudio(activeSection.audioText)}
                    className="min-h-[42px] px-3.5 py-1.5 rounded-2xl bg-yellow-300 hover:bg-yellow-200 text-slate-950 font-black text-xs flex items-center gap-1.5 border-2 border-yellow-500 cursor-pointer"
                  >
                    <Volume2 className="w-4 h-4" />
                    <span>Say Name</span>
                  </button>
                </div>
              </div>

              {/* Horizontal Quick-Switch Buttons for all 15 KG Sections */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1.5 pt-1">
                {KG_DASHBOARD_15_SECTIONS.map((sec) => {
                  const isCurrent = sec.id === activeSection.id;
                  return (
                    <button
                      key={sec.id}
                      type="button"
                      onClick={() => handleOpenSection(sec)}
                      className={`shrink-0 px-3.5 py-2 rounded-2xl text-xs font-black border-2 flex items-center gap-1.5 transition-all cursor-pointer ${
                        isCurrent
                          ? 'bg-slate-900 text-white border-slate-900 shadow-sm scale-[1.02]'
                          : 'bg-slate-50 hover:bg-amber-50 text-slate-800 border-slate-200'
                      }`}
                    >
                      <span className="text-base">{sec.emoji}</span>
                      <span>
                        {sec.serial}. {sec.title}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* CONTENT FOR SECTIONS 1–13 */}
            {activeSection.kind === 'learning' && (
              activeSection.id === 'english' ||
              activeSection.id === 'mathematics' ||
              activeSection.id === 'marathi' ||
              activeSection.id === 'hindi' ||
              activeSection.id === 'environmental-studies' ||
              activeSection.id === 'general-knowledge' ||
              activeSection.id === 'rhymes' ||
              activeSection.id === 'stories' ||
              activeSection.id === 'drawing-colouring' ||
              activeSection.id === 'puzzles-games' ||
              activeSection.id === 'computer-basics' ||
              activeSection.id === 'good-habits' ? (
                <KgSubjectLearningWorkspace
                  kgClass={registeredKgClass as KgClassLevel}
                  initialSubject={preferredKgSubject}
                  studentId={student.id}
                  studentName={student.name}
                  isAdminPreview={isAdminPreview}
                  canDownloadOrPrint={!isAdminPreview}
                  onProgressUpdated={(count) => setPhase1CompletedCount(count)}
                />
              ) : activeSection.id === 'my-learning' && activeHubWorkspaceMode ? (
                <div className="space-y-4">
                  <button
                    type="button"
                    onClick={() => setActiveHubWorkspaceMode(null)}
                    className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-sky-100 hover:bg-sky-200 text-sky-950 font-black text-xs sm:text-sm border-2 border-sky-300 cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Back to My Learning Subject Hub</span>
                  </button>
                  <KgSubjectLearningWorkspace
                    kgClass={registeredKgClass as KgClassLevel}
                    initialSubject={activeHubWorkspaceMode}
                    studentId={student.id}
                    studentName={student.name}
                    isAdminPreview={isAdminPreview}
                    canDownloadOrPrint={!isAdminPreview}
                    onProgressUpdated={(count) => setPhase1CompletedCount(count)}
                  />
                </div>
              ) : activeSection.id === 'my-learning' ? (
                <div className="bg-white rounded-[2rem] border-4 border-sky-300 shadow-xl p-6 sm:p-8 space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b-2 border-slate-100 pb-4">
                    <div>
                      <span className="px-3 py-1 rounded-full bg-sky-100 text-sky-950 text-xs font-black uppercase">
                        {classDisplayName} • Visual Learning Hub
                      </span>
                      <h2 className="text-2xl sm:text-3xl font-display font-black text-slate-900 mt-1">
                        Choose a Subject to Start Learning!
                      </h2>
                      <p className="text-xs sm:text-sm font-bold text-slate-600">
                        Interactive flashcards, colourful picture lessons, audio phonics &amp; languages, and visual games made for {classDisplayName}.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <button
                      type="button"
                      onClick={() => {
                        setPreferredKgSubject('english');
                        setActiveSectionId('english');
                      }}
                      className="p-6 rounded-3xl bg-gradient-to-br from-rose-400 via-pink-500 to-rose-600 text-white text-left border-4 border-white shadow-[0_6px_0_#be123c] hover:scale-[1.02] transition-all cursor-pointer space-y-2"
                    >
                      <span className="text-4xl block">🔤</span>
                      <h3 className="text-xl font-display font-black">English</h3>
                      <p className="text-xs font-extrabold text-white/90">
                        Capital &amp; small letters, alphabet flashcards &amp; picture words
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setPreferredKgSubject('english-phonics');
                        setActiveSectionId('english');
                      }}
                      className="p-6 rounded-3xl bg-gradient-to-br from-violet-400 via-purple-500 to-indigo-600 text-white text-left border-4 border-white shadow-[0_6px_0_#5b21b6] hover:scale-[1.02] transition-all cursor-pointer space-y-2"
                    >
                      <span className="text-4xl block">🔊</span>
                      <h3 className="text-xl font-display font-black">English Phonics</h3>
                      <p className="text-xs font-extrabold text-white/90">
                        Letter sounds, beginning sounds, rhyming words &amp; CVC blending
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setPreferredKgSubject('mathematics');
                        setActiveSectionId('mathematics');
                      }}
                      className="p-6 rounded-3xl bg-gradient-to-br from-amber-400 via-orange-500 to-amber-600 text-white text-left border-4 border-white shadow-[0_6px_0_#b45309] hover:scale-[1.02] transition-all cursor-pointer space-y-2"
                    >
                      <span className="text-4xl block">🔢</span>
                      <h3 className="text-xl font-display font-black">Mathematics</h3>
                      <p className="text-xs font-extrabold text-white/90">
                        Counting pictures, number names, shapes, colours &amp; operations
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setPreferredKgSubject('marathi');
                        setActiveSectionId('marathi');
                      }}
                      className="p-6 rounded-3xl bg-gradient-to-br from-emerald-400 via-emerald-500 to-teal-600 text-white text-left border-4 border-white shadow-[0_6px_0_#047857] hover:scale-[1.02] transition-all cursor-pointer space-y-2"
                    >
                      <span className="text-4xl block">🪷</span>
                      <h3 className="text-xl font-display font-black">मराठी (Marathi)</h3>
                      <p className="text-xs font-extrabold text-white/90">
                        स्वर, व्यंजन, फळे, फुले, प्राणी आणि सोपी मराठी वाक्ये
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setPreferredKgSubject('hindi');
                        setActiveSectionId('hindi');
                      }}
                      className="p-6 rounded-3xl bg-gradient-to-br from-indigo-400 via-purple-500 to-fuchsia-600 text-white text-left border-4 border-white shadow-[0_6px_0_#6d28d9] hover:scale-[1.02] transition-all cursor-pointer space-y-2"
                    >
                      <span className="text-4xl block">🦚</span>
                      <h3 className="text-xl font-display font-black">हिंदी (Hindi)</h3>
                      <p className="text-xs font-extrabold text-white/90">
                        स्वर, व्यंजन, दो-तीन अक्षर शब्द और सरल हिंदी वाक्य
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setPreferredKgSubject('environmental-studies');
                        setActiveSectionId('environmental-studies');
                      }}
                      className="p-6 rounded-3xl bg-gradient-to-br from-lime-500 via-green-500 to-emerald-600 text-white text-left border-4 border-white shadow-[0_6px_0_#15803d] hover:scale-[1.02] transition-all cursor-pointer space-y-2"
                    >
                      <span className="text-4xl block">🌍</span>
                      <h3 className="text-xl font-display font-black">EVS — My World</h3>
                      <p className="text-xs font-extrabold text-white/90">
                        Body parts, senses, animals &amp; homes, helpers, safety &amp; living things
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setPreferredKgSubject('general-knowledge');
                        setActiveSectionId('general-knowledge');
                      }}
                      className="p-6 rounded-3xl bg-gradient-to-br from-cyan-500 via-teal-500 to-emerald-600 text-white text-left border-4 border-white shadow-[0_6px_0_#0f766e] hover:scale-[1.02] transition-all cursor-pointer space-y-2"
                    >
                      <span className="text-4xl block">🧠</span>
                      <h3 className="text-xl font-display font-black">General Knowledge (GK)</h3>
                      <p className="text-xs font-extrabold text-white/90">
                        India&apos;s symbols, places, festivals, seasons, calendar, helpers &amp; safety
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setPreferredKgSubject('rhymes');
                        setActiveSectionId('rhymes');
                      }}
                      className="p-6 rounded-3xl bg-gradient-to-br from-pink-500 via-rose-500 to-red-500 text-white text-left border-4 border-white shadow-[0_6px_0_#be123c] hover:scale-[1.02] transition-all cursor-pointer space-y-2"
                    >
                      <span className="text-4xl block">🎵</span>
                      <h3 className="text-xl font-display font-black">Rhymes (EN · HI · MR)</h3>
                      <p className="text-xs font-extrabold text-white/90">
                        Sing-along English, Hindi &amp; Marathi action rhymes with full audio playback
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setPreferredKgSubject('stories');
                        setActiveSectionId('stories');
                      }}
                      className="p-6 rounded-3xl bg-gradient-to-br from-indigo-500 via-purple-500 to-violet-600 text-white text-left border-4 border-white shadow-[0_6px_0_#5b21b6] hover:scale-[1.02] transition-all cursor-pointer space-y-2"
                    >
                      <span className="text-4xl block">📖</span>
                      <h3 className="text-xl font-display font-black">Picture Stories</h3>
                      <p className="text-xs font-extrabold text-white/90">
                        Illustrated moral stories in English, Hindi &amp; Marathi with narration
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setPreferredKgSubject('drawing-colouring');
                        setActiveSectionId('drawing-colouring');
                      }}
                      className="p-6 rounded-3xl bg-gradient-to-br from-pink-500 via-rose-500 to-orange-500 text-white text-left border-4 border-white shadow-[0_6px_0_#be185d] hover:scale-[1.02] transition-all cursor-pointer space-y-2"
                    >
                      <span className="text-4xl block">🎨</span>
                      <h3 className="text-xl font-display font-black">Drawing &amp; Colouring</h3>
                      <p className="text-xs font-extrabold text-white/90">
                        Tap-to-fill colouring canvas, brush, dot-to-dot &amp; saved art portfolio
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setPreferredKgSubject('puzzles-games');
                        setActiveSectionId('puzzles-games');
                      }}
                      className="p-6 rounded-3xl bg-gradient-to-br from-indigo-500 via-blue-500 to-indigo-700 text-white text-left border-4 border-white shadow-[0_6px_0_#3730a3] hover:scale-[1.02] transition-all cursor-pointer space-y-2"
                    >
                      <span className="text-4xl block">🧩</span>
                      <h3 className="text-xl font-display font-black">Puzzles &amp; Brain Games</h3>
                      <p className="text-xs font-extrabold text-white/90">
                        Jigsaw tiles, memory cards, odd-one-out, patterns &amp; logic puzzles
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setPreferredKgSubject('computer-basics');
                        setActiveSectionId('computer-basics');
                      }}
                      className="p-6 rounded-3xl bg-gradient-to-br from-blue-500 via-sky-500 to-cyan-600 text-white text-left border-4 border-white shadow-[0_6px_0_#0369a1] hover:scale-[1.02] transition-all cursor-pointer space-y-2"
                    >
                      <span className="text-4xl block">💻</span>
                      <h3 className="text-xl font-display font-black">Computer Basics</h3>
                      <p className="text-xs font-extrabold text-white/90">
                        Monitor, CPU, keyboard, mouse, tablet, safety &amp; digital habits
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setPreferredKgSubject('good-habits');
                        setActiveSectionId('good-habits');
                      }}
                      className="p-6 rounded-3xl bg-gradient-to-br from-teal-500 via-emerald-500 to-green-600 text-white text-left border-4 border-white shadow-[0_6px_0_#0f766e] hover:scale-[1.02] transition-all cursor-pointer space-y-2"
                    >
                      <span className="text-4xl block">🌟</span>
                      <h3 className="text-xl font-display font-black">Good Habits &amp; Life Skills</h3>
                      <p className="text-xs font-extrabold text-white/90">
                        Hygiene, golden words, healthy food, road safety &amp; caring for Earth
                      </p>
                    </button>

                    <button
                      type="button"
                      data-testid="kg-hub-open-revision"
                      onClick={() => {
                        setActiveHubWorkspaceMode('revision-hub');
                        speakChildFriendlyAudio(`Revision Activities for ${classDisplayName}`);
                      }}
                      className="p-6 rounded-3xl bg-gradient-to-br from-amber-500 via-orange-500 to-rose-500 text-white text-left border-4 border-white shadow-[0_6px_0_#c2410c] hover:scale-[1.02] transition-all cursor-pointer space-y-2"
                    >
                      <span className="text-4xl block">🔄</span>
                      <h3 className="text-xl font-display font-black">Revision Activities</h3>
                      <p className="text-xs font-extrabold text-white/90">
                        Quick picture review &amp; mixed challenges across all 13 KG subjects
                      </p>
                    </button>

                    <button
                      type="button"
                      data-testid="kg-hub-open-final-assessment"
                      onClick={() => {
                        setActiveHubWorkspaceMode('final-assessment');
                        speakChildFriendlyAudio(`Kindergarten Final Assessments for ${classDisplayName}`);
                      }}
                      className="p-6 rounded-3xl bg-gradient-to-br from-rose-500 via-fuchsia-500 to-purple-600 text-white text-left border-4 border-white shadow-[0_6px_0_#86198f] hover:scale-[1.02] transition-all cursor-pointer space-y-2"
                    >
                      <span className="text-4xl block">🎓</span>
                      <h3 className="text-xl font-display font-black">Final Assessments</h3>
                      <p className="text-xs font-extrabold text-white/90">
                        Calm, untimed visual assessment across all 13 subjects with star review
                      </p>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="bg-white rounded-[2rem] border-4 border-amber-300 shadow-xl overflow-hidden">
                  <div
                    className={`bg-gradient-to-r ${activeSection.cardBg} p-6 sm:p-8 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4`}
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-20 h-20 rounded-3xl bg-white/25 backdrop-blur-md border-4 border-white/60 flex items-center justify-center text-5xl shadow-md shrink-0">
                        {activeSection.emoji}
                      </div>
                      <div>
                        <span className="inline-block px-3 py-0.5 rounded-full bg-black/25 text-white text-xs font-black uppercase tracking-wider">
                          {classDisplayName} • Category {activeSection.serial}
                        </span>
                        <h2 className="text-2xl sm:text-4xl font-display font-black mt-1">
                          {activeSection.title}
                        </h2>
                        <p className="text-sm sm:text-base font-extrabold text-white/90">
                          {activeSection.marathiSubLabel} • {activeSection.shortTag}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => speakChildFriendlyAudio(`${activeSection.title} for ${classDisplayName}`)}
                      className="min-h-[48px] px-5 py-2.5 rounded-2xl bg-white text-slate-900 font-black text-xs sm:text-sm flex items-center gap-2 shadow-md hover:bg-amber-50 cursor-pointer shrink-0"
                    >
                      <Volume2 className="w-5 h-5 text-pink-600" />
                      <span>Listen</span>
                    </button>
                  </div>

                  <div className="p-6 sm:p-10 text-center space-y-6">
                    <div className="w-24 h-24 rounded-full bg-amber-100 border-4 border-amber-300 mx-auto flex items-center justify-center text-5xl shadow-inner">
                      {activeSection.emoji}
                    </div>

                    <div className="max-w-xl mx-auto space-y-2">
                      <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300 text-xs font-black uppercase">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        <span>{classDisplayName} Section Ready</span>
                      </span>
                      <h3 className="text-xl sm:text-2xl font-display font-black text-slate-900">
                        {activeSection.title} ({classDisplayName})
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-600 font-bold leading-relaxed">
                        This {classDisplayName} subject section is configured and ready for official Maharashtra State Board / Balbharati preschool learning modules to be added.
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => setActiveSectionId(null)}
                        className="min-h-[52px] px-7 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-black text-sm sm:text-base shadow-[0_5px_0_#312e81] active:translate-y-0.5 transition-all flex items-center gap-2 cursor-pointer"
                      >
                        <ArrowLeft className="w-5 h-5" />
                        <span>Back to {classDisplayName} Dashboard</span>
                      </button>
                    </div>
                  </div>
                </div>
              )
            )}

            {/* CONTENT FOR SECTION 14 (MY PROGRESS) & SECTION 15 (MY ACHIEVEMENTS) */}
            {(activeSection.kind === 'progress' || activeSection.kind === 'achievements') && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                {/* Parent Progress Summary Card */}
                <div className="lg:col-span-7 bg-white rounded-[2rem] p-6 sm:p-8 border-4 border-amber-300 shadow-lg space-y-5">
                  <div className="flex items-center justify-between gap-3 border-b-2 border-amber-100 pb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-14 h-14 rounded-2xl bg-amber-100 border-2 border-amber-300 flex items-center justify-center text-3xl">
                        📊
                      </div>
                      <div>
                        <span className="text-[11px] font-black uppercase tracking-wider text-amber-800 block">
                          Parent-Friendly Progress Report
                        </span>
                        <h2 className="text-xl sm:text-2xl font-display font-black text-slate-900">
                          {student.name}&apos;s {classDisplayName} Progress
                        </h2>
                      </div>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 font-black text-xs border border-emerald-300">
                      {classDisplayName} Only
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="p-4 rounded-2xl bg-pink-50 border-2 border-pink-200">
                      <span className="text-[11px] font-black uppercase text-pink-800 block">
                        Registered Class
                      </span>
                      <p className="text-lg font-display font-black text-slate-900 mt-1">
                        {classDisplayName}
                      </p>
                      <span className="text-[11px] font-bold text-pink-700">
                        Isolated Class Profile
                      </span>
                    </div>

                    <div className="p-4 rounded-2xl bg-sky-50 border-2 border-sky-200">
                      <span className="text-[11px] font-black uppercase text-sky-800 block">
                        Activities Completed
                      </span>
                      <p className="text-2xl font-display font-black text-slate-900 mt-1">
                        {kgProgress.completedActivityCount + phase1CompletedCount}
                      </p>
                      <span className="text-[11px] font-bold text-sky-700">
                        In {classDisplayName}
                      </span>
                    </div>

                    <div className="p-4 rounded-2xl bg-emerald-50 border-2 border-emerald-200">
                      <span className="text-[11px] font-black uppercase text-emerald-800 block">
                        Subjects Accessed
                      </span>
                      <p className="text-2xl font-display font-black text-slate-900 mt-1">
                        {kgProgress.accessedSectionIds.length} / 13
                      </p>
                      <span className="text-[11px] font-bold text-emerald-700">
                        KG Learning Sections
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs font-black text-slate-700">
                      <span>Progress Summary ({classDisplayName} Exploration)</span>
                      <span>{Math.round((kgProgress.accessedSectionIds.length / 13) * 100)}%</span>
                    </div>
                    <div className="w-full h-4 rounded-full bg-slate-100 border border-slate-200 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-emerald-500 via-teal-500 to-sky-500 transition-all duration-300"
                        style={{
                          width: `${Math.min(100, Math.round((kgProgress.accessedSectionIds.length / 13) * 100))}%`,
                        }}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-xs font-black uppercase tracking-wider text-slate-600">
                      Revision &amp; Final Assessment Milestone ({classDisplayName}):
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200">
                        <span className="text-[11px] font-black uppercase text-amber-900 block">
                          Revision Sets Completed
                        </span>
                        <p className="text-base font-display font-black text-slate-900 mt-0.5">
                          {phase1ProgressSnapshot.completedRevisionIds.length} Completed
                        </p>
                      </div>
                      <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200">
                        <span className="text-[11px] font-black uppercase text-rose-900 block">
                          Kindergarten Final Assessment
                        </span>
                        <p className="text-base font-display font-black text-slate-900 mt-0.5">
                          {(() => {
                            const finalAttempt =
                              phase1ProgressSnapshot.finalAssessmentAttemptsByKey[
                                `${registeredKgClass}_all-13-subjects`
                              ];
                            return finalAttempt
                              ? `${finalAttempt.percent}% (${finalAttempt.score}/${finalAttempt.total})`
                              : 'Not attempted yet';
                          })()}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-xs font-black uppercase tracking-wider text-slate-600">
                      Subjects Accessed in {classDisplayName}:
                    </h3>
                    {accessedSubjectsNames.length === 0 ? (
                      <p className="text-xs font-bold text-slate-500 bg-slate-50 p-3 rounded-xl border border-slate-200">
                        No subject cards opened yet. Tap any colourful subject card on the {classDisplayName} dashboard to start exploring!
                      </p>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {accessedSubjectsNames.map((subj) => (
                          <span
                            key={subj}
                            className="px-3 py-1.5 rounded-xl bg-indigo-50 text-indigo-950 border border-indigo-200 text-xs font-black flex items-center gap-1.5"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            <span>{subj}</span>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* My Achievements Card */}
                <div className="lg:col-span-5 bg-white rounded-[2rem] p-6 sm:p-8 border-4 border-purple-300 shadow-lg space-y-4">
                  <div className="flex items-center gap-3 border-b-2 border-purple-100 pb-4">
                    <div className="w-14 h-14 rounded-2xl bg-purple-100 border-2 border-purple-300 flex items-center justify-center text-3xl">
                      🏆
                    </div>
                    <div>
                      <span className="text-[11px] font-black uppercase tracking-wider text-purple-800 block">
                        Star Badges &amp; Rewards
                      </span>
                      <h2 className="text-xl sm:text-2xl font-display font-black text-slate-900">
                        My Achievements
                      </h2>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {earnedKgAchievements.map((ach) => (
                      <div
                        key={ach.id}
                        className={`p-3.5 rounded-2xl border-2 flex items-center gap-3 ${
                          ach.unlocked
                            ? 'bg-gradient-to-r from-amber-50 to-yellow-50 border-amber-300'
                            : 'bg-slate-50 border-slate-200 opacity-70'
                        }`}
                      >
                        <div className="w-12 h-12 rounded-2xl bg-white border-2 border-amber-200 flex items-center justify-center text-2xl shrink-0 shadow-2xs">
                          {ach.emoji}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-xs sm:text-sm font-black text-slate-900 truncate">
                              {ach.title}
                            </p>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${
                                ach.unlocked
                                  ? 'bg-emerald-600 text-white'
                                  : 'bg-slate-200 text-slate-600'
                              }`}
                            >
                              {ach.unlocked ? 'Unlocked ★' : 'Locked'}
                            </span>
                          </div>
                          <p className="text-[11px] font-bold text-slate-600 mt-0.5">
                            {ach.subtitle}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : (
          /* MAIN KG DASHBOARD: ALL 15 COLOURFUL SUBJECT & PROGRESS CARDS + PARENT PROGRESS SECTION */
          <>
            {/* Section Heading */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-white/90 backdrop-blur-xs rounded-3xl px-5 py-4 border-2 border-amber-200 shadow-xs">
              <div className="flex items-center gap-3">
                <span className="text-3xl">🎨</span>
                <div>
                  <h2 className="text-lg sm:text-xl font-display font-black text-slate-900">
                    {classDisplayName} Learning Dashboard (15 Categories)
                  </h2>
                  <p className="text-xs text-slate-600 font-bold">
                    Tap any big colourful card below to open that section!
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 self-start sm:self-center">
                <span className="px-3 py-1.5 rounded-2xl bg-emerald-100 text-emerald-900 border border-emerald-300 text-xs font-black flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-700" />
                  <span>Class Locked: {classDisplayName}</span>
                </span>
              </div>
            </div>

            {/* 15 LARGE COLOURFUL CHILD-FRIENDLY SUBJECT & ACTIVITY CARDS */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5">
              {KG_DASHBOARD_15_SECTIONS.map((sec) => {
                const isExplored = kgProgress.accessedSectionIds.includes(sec.id);
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => handleOpenSection(sec)}
                    className={`group relative overflow-hidden rounded-[2rem] bg-gradient-to-br ${sec.cardBg} p-5 text-left text-white border-4 border-white ${sec.shadowCls} hover:scale-[1.02] active:translate-y-1 transition-all cursor-pointer flex flex-col justify-between min-h-[210px]`}
                  >
                    {/* Top Row: Number Badge + Explored Star */}
                    <div className="flex items-center justify-between gap-2 w-full">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-black ${sec.badgeBg} backdrop-blur-xs border border-white/30`}
                      >
                        #{sec.serial}
                      </span>
                      {isExplored && (
                        <span className="px-2.5 py-0.5 rounded-full bg-yellow-300 text-slate-950 text-[10px] font-black flex items-center gap-1 shadow-2xs">
                          <Star className="w-3 h-3 fill-slate-950" />
                          <span>Explored</span>
                        </span>
                      )}
                    </div>

                    {/* Center Large Child-Friendly Illustration Emoji */}
                    <div className="my-3 flex items-center justify-center">
                      <div
                        className={`w-20 h-20 rounded-3xl ${sec.iconBg} backdrop-blur-xs border-2 border-white/50 flex items-center justify-center text-5xl shadow-inner group-hover:scale-110 transition-transform`}
                      >
                        {sec.emoji}
                      </div>
                    </div>

                    {/* Bottom Large Readable Title & Minimal Subtitle */}
                    <div className="space-y-1">
                      <h3 className="text-lg sm:text-xl font-display font-black leading-tight text-white drop-shadow-2xs">
                        {sec.title}
                      </h3>
                      <p className="text-xs font-extrabold text-white/90 truncate">
                        {sec.marathiSubLabel}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* PART 5: DEDICATED PARENT-FRIENDLY PROGRESS SECTION ON THE KG DASHBOARD */}
            <div className="bg-white rounded-[2rem] p-5 sm:p-7 border-4 border-indigo-200 shadow-md space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b-2 border-slate-100 pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-indigo-100 text-indigo-700 flex items-center justify-center text-2xl shrink-0 border border-indigo-200">
                    👨‍👩‍👧
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg sm:text-xl font-display font-black text-slate-900">
                        Parent Progress Section ({classDisplayName})
                      </h2>
                      <span className="px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-900 text-[11px] font-black">
                        Class-Isolated Tracking
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 font-bold mt-0.5">
                      Summary of {student.name}&apos;s registered Kindergarten class, subjects accessed, learning activities completed, and achievements.
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const progSec = KG_DASHBOARD_15_SECTIONS.find((s) => s.id === 'my-progress');
                      if (progSec) handleOpenSection(progSec);
                    }}
                    className="px-4 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs cursor-pointer shadow-xs"
                  >
                    Open Full Progress Report →
                  </button>
                  {!isAdminPreview && (
                    <button
                      type="button"
                      onClick={onOpenProfile}
                      className="px-4 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-black text-xs cursor-pointer"
                    >
                      Account &amp; Profile
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
                {/* 1. Registered Class */}
                <div className="p-4 rounded-2xl bg-pink-50/80 border-2 border-pink-200">
                  <span className="text-[11px] font-black uppercase text-pink-800 block">
                    1. Registered Class
                  </span>
                  <p className="text-lg font-display font-black text-slate-900 mt-1">
                    {classDisplayName}
                  </p>
                  <span className="text-[11px] font-bold text-pink-700 block mt-0.5">
                    {boardName}
                  </span>
                </div>

                {/* 2. Learning Activities Completed */}
                <div className="p-4 rounded-2xl bg-sky-50/80 border-2 border-sky-200">
                  <span className="text-[11px] font-black uppercase text-sky-800 block">
                    2. Activities Completed
                  </span>
                  <p className="text-2xl font-display font-black text-slate-900 mt-1">
                    {kgProgress.completedActivityCount + phase1CompletedCount}
                  </p>
                  <span className="text-[11px] font-bold text-sky-700 block mt-0.5">
                    Real {classDisplayName} activities finished
                  </span>
                </div>

                {/* 3. Subjects Accessed */}
                <div className="p-4 rounded-2xl bg-emerald-50/80 border-2 border-emerald-200">
                  <span className="text-[11px] font-black uppercase text-emerald-800 block">
                    3. Subjects Accessed
                  </span>
                  <p className="text-2xl font-display font-black text-slate-900 mt-1">
                    {kgProgress.accessedSectionIds.length} of {learningSectionsList.length}
                  </p>
                  <span className="text-[11px] font-bold text-emerald-700 block mt-0.5 truncate">
                    {accessedSubjectsNames.length > 0
                      ? accessedSubjectsNames.slice(0, 3).join(', ')
                      : 'Tap cards above to explore'}
                  </span>
                </div>

                {/* 4. Progress Summary */}
                <div className="p-4 rounded-2xl bg-amber-50/80 border-2 border-amber-200">
                  <span className="text-[11px] font-black uppercase text-amber-900 block">
                    4. Progress Summary
                  </span>
                  <p className="text-2xl font-display font-black text-slate-900 mt-1">
                    {Math.round((kgProgress.accessedSectionIds.length / learningSectionsList.length) * 100)}%
                  </p>
                  <span className="text-[11px] font-bold text-amber-800 block mt-0.5">
                    Dashboard Categories Explored
                  </span>
                </div>

                {/* 5. Achievements */}
                <div className="p-4 rounded-2xl bg-purple-50/80 border-2 border-purple-200">
                  <span className="text-[11px] font-black uppercase text-purple-900 block">
                    5. Achievements
                  </span>
                  <p className="text-2xl font-display font-black text-slate-900 mt-1">
                    {earnedKgAchievements.filter((a) => a.unlocked).length} / {earnedKgAchievements.length}
                  </p>
                  <span className="text-[11px] font-bold text-purple-800 block mt-0.5">
                    {classDisplayName} Star Badges
                  </span>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
