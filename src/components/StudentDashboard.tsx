import React, { useEffect, useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  ClassLevel,
  EducationBoard,
  PlanSkuId,
  PortalRole,
  QuizLevel,
  SubjectName,
} from '../types';
import type { InstructionMedium } from '../types/lessonPlanner';
import { BOARD_META_LIST } from '../data/boards/boardMeta';
import {
  ALL_10_CLASSES_META,
  getSubjectMeta,
  getSubjectsForClass,
} from '../data/classCurriculumConfig';
import {
  getAvailableMediumsForBoard,
} from '../services/specialContentFirestoreService';
import {
  formatStandardOrdinal,
  getBoardShortLabel,
  getClassSubscriptionInfo,
  hasActiveClassSubscriptionForExtraCourses,
  PREMIUM_EXTRA_COURSE_ACTIVATE_MESSAGE,
  type PremiumExtraCourseId,
} from '../utils/subscriptionAccess';
import { PremiumExtraCourseBadgeRow } from './PremiumExtraCourseBadges';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Crown,
  GraduationCap,
  Layers,
  Lock,
  LogIn,
  PlusCircle,
  SlidersHorizontal,
  UserPlus,
} from 'lucide-react';
import type { AuthModalTab, PortalRegisterRole } from './AuthModal';
import type { MainMenuId, NavSubActionId } from '../data/navigationConfig';
import type { GlobalSearchJumpTarget } from './StudyLibraryGlobalSearch';
import { WhatsAppChannelButton } from './WhatsAppChannelButton';
import { DashboardCardIcon } from './DashboardCardArtwork';

export interface StudentDashboardProps {
  onNavigateTab?: (tab: string, subject?: SubjectName, level?: QuizLevel, subSection?: string) => void;
  onOpenMembership?: (
    plan?: 'basic' | 'premium',
    targetClass?: ClassLevel,
    targetBoard?: EducationBoard,
    planSku?: PlanSkuId
  ) => void;
  viewMode?: 'auto' | 'desktop';
  onToggleViewMode?: () => void;
  onMenuAction?: (actionId: NavSubActionId) => void;
  onGlobalSearchJump?: (target: GlobalSearchJumpTarget) => void;
  onOpenDemo?: (
    demoTab?: 'overview' | 'demo-mock-tests' | 'live-curriculum' | 'live-quiz' | 'live-puzzles'
  ) => void;
  activeMainSection?: MainMenuId;
  onSelectMainSection?: (section: MainMenuId) => void;
  activeSubActionId?: NavSubActionId;
  onOpenPanel?: (panel: 'student' | 'teacher' | 'admin', intent?: 'login' | 'register') => void;

  // Optional overrides when rendered via PublicHomeDashboard
  selectedBoard?: EducationBoard;
  selectedClass?: ClassLevel;
  onSelectBoard?: (b: EducationBoard) => void;
  onSelectClass?: (c: ClassLevel) => void;
  onNavigateZone?: (tab: string, subSection?: string, subject?: SubjectName) => void;
  onOpenAuth?: (tab: AuthModalTab, registerRole?: PortalRegisterRole) => void;
  onOpenPortalLanding?: (portalRole: Exclude<PortalRole, 'admin'>) => void;
}

type ApprovedStudentSectionId =
  | 'my-subjects'
  | 'grammar-writing-library'
  | 'special-learning-programmes'
  | 'knowledge-skill-development'
  | 'homework-assessment'
  | 'ai-learning-studio'
  | 'professional-studio'
  | null;

interface ActivatedClassProfile {
  key: string;
  board: EducationBoard;
  classLevel: ClassLevel;
  medium: InstructionMedium;
}

interface HorizontalSubItemCard {
  id: string;
  icon: string;
  title: string;
  description: string;
  badge: string;
  pastelClass: string;
  extraCourseId?: PremiumExtraCourseId;
  onClick: () => void;
}

const ACTIVATED_CLASSES_STORAGE_PREFIX = 'msz_activated_classes_v1_';

export const StudentDashboard: React.FC<StudentDashboardProps> = ({
  onNavigateTab,
  onOpenMembership,
  onOpenDemo,
  onOpenPanel,
  selectedBoard: propSelectedBoard,
  selectedClass: propSelectedClass,
  onSelectBoard,
  onSelectClass,
  onNavigateZone,
  onOpenAuth,
}) => {
  const {
    currentStudent,
    activeBoard,
    switchActiveBoardAndClass,
    updateStudentMedium,
    setIsAuthModalOpen,
  } = useApp();

  const [activeSection, setActiveSection] = useState<ApprovedStudentSectionId>(null);
  const [showBoardClassModal, setShowBoardClassModal] = useState(false);

  const isAuthenticated = Boolean(currentStudent);
  const effectiveBoard: EducationBoard =
    propSelectedBoard || (currentStudent ? activeBoard : 'Maharashtra');
  const effectiveClass: ClassLevel =
    propSelectedClass || currentStudent?.classLevel || 'Class 5';

  const availableMediums = useMemo(
    () => getAvailableMediumsForBoard(effectiveBoard),
    [effectiveBoard]
  );

  const [effectiveMedium, setEffectiveMedium] = useState<InstructionMedium>(() => {
    const studentMed = currentStudent?.medium as InstructionMedium | undefined;
    if (studentMed && availableMediums.includes(studentMed)) return studentMed;
    return availableMediums[0] || 'English';
  });

  useEffect(() => {
    const studentMed = currentStudent?.medium as InstructionMedium | undefined;
    if (studentMed && availableMediums.includes(studentMed)) {
      setEffectiveMedium(studentMed);
    } else if (!availableMediums.includes(effectiveMedium)) {
      setEffectiveMedium(availableMediums[0] || 'English');
    }
  }, [availableMediums, currentStudent?.medium, effectiveMedium]);

  // Persistent Activated Classes for Active-Class System (Part 13)
  const storageKey = `${ACTIVATED_CLASSES_STORAGE_PREFIX}${currentStudent?.id || 'guest'}`;
  const [activatedClasses, setActivatedClasses] = useState<ActivatedClassProfile[]>(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw) as ActivatedClassProfile[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return [
      {
        key: `${effectiveBoard}__${effectiveClass}__${effectiveMedium}`,
        board: effectiveBoard,
        classLevel: effectiveClass,
        medium: effectiveMedium,
      },
    ];
  });

  useEffect(() => {
    const activeKey = `${effectiveBoard}__${effectiveClass}__${effectiveMedium}`;
    setActivatedClasses((prev) => {
      const exists = prev.some((p) => p.key === activeKey);
      const next = exists
        ? prev
        : [
            ...prev,
            {
              key: activeKey,
              board: effectiveBoard,
              classLevel: effectiveClass,
              medium: effectiveMedium,
            },
          ];
      try {
        localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }, [effectiveBoard, effectiveClass, effectiveMedium, storageKey]);

  const currentClassUnlocked = currentStudent
    ? getClassSubscriptionInfo(currentStudent, effectiveClass, effectiveBoard).isPaidActive
    : false;

  const subjectsForCurrentClass = getSubjectsForClass(effectiveClass, effectiveBoard);

  const handleSelectBoard = (board: EducationBoard) => {
    const nextMediums = getAvailableMediumsForBoard(board);
    const nextMed = nextMediums.includes(effectiveMedium)
      ? effectiveMedium
      : nextMediums[0] || 'English';
    setEffectiveMedium(nextMed);
    if (onSelectBoard) {
      onSelectBoard(board);
    }
    if (currentStudent) {
      void switchActiveBoardAndClass(board, effectiveClass);
      updateStudentMedium(nextMed as InstructionMedium);
    }
  };

  const handleSelectClass = (cls: ClassLevel) => {
    if (onSelectClass) {
      onSelectClass(cls);
    }
    if (currentStudent) {
      void switchActiveBoardAndClass(effectiveBoard, cls);
    }
  };

  const handleSelectMedium = (med: InstructionMedium) => {
    setEffectiveMedium(med);
    if (currentStudent) {
      updateStudentMedium(med);
    }
  };

  const handleSwitchActivatedClass = (prof: ActivatedClassProfile) => {
    if (onSelectBoard) onSelectBoard(prof.board);
    if (onSelectClass) onSelectClass(prof.classLevel);
    setEffectiveMedium(prof.medium);
    if (currentStudent) {
      void switchActiveBoardAndClass(prof.board, prof.classLevel);
      updateStudentMedium(prof.medium as InstructionMedium);
    }
  };

  const navigateToSection = (tab: string, subSection?: string, subject?: SubjectName) => {
    if (onNavigateZone) {
      onNavigateZone(tab, subSection, subject);
      return;
    }
    if (onNavigateTab) {
      onNavigateTab(tab, subject, undefined, subSection);
    }
  };

  const triggerOpenAuth = (tab: AuthModalTab = 'login', role: PortalRegisterRole = 'student') => {
    if (onOpenAuth) {
      onOpenAuth(tab, role);
      return;
    }
    if (onOpenPanel) {
      onOpenPanel('student', tab === 'register' ? 'register' : 'login');
      return;
    }
    setIsAuthModalOpen(true);
  };

  const triggerOpenPricing = (targetClass?: ClassLevel, targetBoard?: EducationBoard) => {
    if (onOpenMembership) {
      onOpenMembership('premium', targetClass || effectiveClass, targetBoard || effectiveBoard);
    }
  };

  const pastelThemes = [
    'bg-sky-50/85 border-sky-200 hover:border-sky-400',
    'bg-emerald-50/85 border-emerald-200 hover:border-emerald-400',
    'bg-amber-50/85 border-amber-200 hover:border-amber-400',
    'bg-purple-50/85 border-purple-200 hover:border-purple-400',
    'bg-rose-50/85 border-rose-200 hover:border-rose-400',
    'bg-indigo-50/85 border-indigo-200 hover:border-indigo-400',
    'bg-teal-50/85 border-teal-200 hover:border-teal-400',
  ];

  // Approved 7 Student Dashboard Sections (Part 10 & Part 11)
  const approvedMainSections: {
    id: Exclude<ApprovedStudentSectionId, null>;
    numberLabel: string;
    icon: string;
    title: string;
    description: string;
    badge: string;
    pastelClass: string;
  }[] = [
    {
      id: 'my-subjects',
      numberLabel: 'Section 1',
      icon: '📘',
      title: 'My Subjects',
      description: `Complete digital classroom chapters, notes, visuals, narration, textbook solutions & tests for ${effectiveBoard} ${effectiveClass} (${effectiveMedium} Medium)`,
      badge: `${subjectsForCurrentClass.length} Subjects`,
      pastelClass: 'bg-sky-50/90 border-sky-200 hover:border-sky-500',
    },
    {
      id: 'grammar-writing-library',
      numberLabel: 'Section 2',
      icon: '✍️',
      title: 'Grammar & Writing Library',
      description: 'Complete class-wise English, Marathi & Hindi Grammar (17 topics), Essay & Writing Series (14 formats) & Vocabulary',
      badge: '3 Languages • Narrated',
      pastelClass: 'bg-emerald-50/90 border-emerald-200 hover:border-emerald-500',
    },
    {
      id: 'special-learning-programmes',
      numberLabel: 'Section 3',
      icon: '🏅',
      title: 'Special Learning Programmes',
      description: 'Exam Zone, Scholarship Programme (Std 4 & 7), Soroban Abacus, Vedic Mathematics, Phonics, Olympiad & Logical Reasoning',
      badge: '7 Programmes',
      pastelClass: 'bg-amber-50/90 border-amber-200 hover:border-amber-500',
    },
    {
      id: 'knowledge-skill-development',
      numberLabel: 'Section 4',
      icon: '🌍',
      title: 'Knowledge & Skill Development',
      description: 'General Knowledge, Current Affairs, Trilingual Dictionary, Reading Corner, Moral Stories, Suvichar & Life Skills',
      badge: '9 Skill Modules',
      pastelClass: 'bg-purple-50/90 border-purple-200 hover:border-purple-500',
    },
    {
      id: 'homework-assessment',
      numberLabel: 'Section 5',
      icon: '📝',
      title: 'Homework & Assessment',
      description: 'Assigned Homework & Worksheets, Teacher Assignments, Online Chapter Tests, Quizzes, Model/PYQ Exam Papers & Results',
      badge: '7 Assessment Hubs',
      pastelClass: 'bg-rose-50/90 border-rose-200 hover:border-rose-500',
    },
    {
      id: 'ai-learning-studio',
      numberLabel: 'Section 6',
      icon: '📸',
      title: 'AI Learning Studio',
      description: 'SnapSolve AI step-by-step photo question solver & 30+ interactive smart student learning tools',
      badge: 'AI Powered',
      pastelClass: 'bg-indigo-50/90 border-indigo-200 hover:border-indigo-500',
    },
    {
      id: 'professional-studio',
      numberLabel: 'Section 7',
      icon: '🖨️',
      title: 'Professional Studio',
      description: 'Document & PDF Studio, Printable A4 Learning Centre (Tables 1–200, Diagrams, Maps) & QR Certificate Studio',
      badge: 'PDF • Print • QR',
      pastelClass: 'bg-teal-50/90 border-teal-200 hover:border-teal-500',
    },
  ];

  // Sub-items for each of the 7 Approved Sections — Single-Source Content Rule (Zero Duplicates)
  const sectionDefinitions: Record<
    Exclude<ApprovedStudentSectionId, null>,
    {
      title: string;
      subtitle: string;
      icon: string;
      headerGradient: string;
      items: HorizontalSubItemCard[];
    }
  > = {
    'my-subjects': {
      title: `My Subjects — ${getBoardShortLabel(effectiveBoard)} • ${effectiveClass} (${effectiveMedium} Medium)`,
      subtitle: 'Click any horizontal subject card below to open its chapters, notes, visuals, narration, textbook solutions, and practice tests',
      icon: '📘',
      headerGradient: 'from-[#0f296b] via-[#1d4ed8] to-[#0284c7]',
      items: [
        {
          id: 'master-chapter-studio-student',
          icon: '🚀',
          title: 'Master Chapter Studio (8-in-1 Student View)',
          description: 'All 8 sections in one view: Video & Audio Narration, 4 Smart Concept Blocks, Revision Mind Map, Solutions, A4 Worksheets, MCQ Quiz, Matching Game & SnapSolve',
          badge: `${effectiveClass} · 8-in-1 Studio`,
          pastelClass: 'bg-indigo-50/90 border-indigo-300 hover:border-indigo-600',
          onClick: () =>
            navigateToSection('study-materials', 'master_chapter_student', subjectsForCurrentClass[0]),
        },
        ...subjectsForCurrentClass.map((sub, idx) => {
          const sMeta = getSubjectMeta(sub, effectiveBoard);
          return {
            id: `sub-${sub}`,
            icon: sMeta.icon,
            title: sub,
            description: `${sMeta.description} • Notes, Audio Narration, Visuals, Solutions & Chapter Tests`,
            badge: `${effectiveClass} • ${effectiveMedium}`,
            pastelClass: pastelThemes[idx % pastelThemes.length],
            onClick: () => navigateToSection('study-materials', undefined, sub),
          };
        }),
        {
          id: 'textbook-exercise-solutions-direct',
          icon: '📘',
          title: 'Textbook Chapter-wise Exercise Solutions',
          description: 'Complete step-by-step solved textbook exercises and back-of-chapter answers for every subject',
          badge: `${effectiveClass} Solutions`,
          pastelClass: 'bg-sky-50/90 border-sky-200 hover:border-sky-500',
          onClick: () => navigateToSection('study-materials', 'textbook_solutions'),
        },
        {
          id: 'video-lessons-presentations-direct',
          icon: '🎬',
          title: 'Chapter Video Lessons & Narrated Visual Presentations',
          description: 'Slide-by-slide visual chapter presentations and concept video lessons with voice narration',
          badge: 'Visual & Audio',
          pastelClass: 'bg-amber-50/90 border-amber-200 hover:border-amber-500',
          onClick: () => navigateToSection('study-materials', 'video_lessons'),
        },
        {
          id: 'math-formula-hub-direct',
          icon: '📐',
          title: 'Mathematics Learning Library (Tables 1–200, Squares 1–100, Cubes 1–100)',
          description: 'Interactive clickable multiplication tables 1 to 200, squares, cubes, roots, formulas & step-by-step solved examples',
          badge: 'Complete Math Hub',
          pastelClass: 'bg-indigo-50/90 border-indigo-200 hover:border-indigo-500',
          onClick: () => navigateToSection('math-formula-library'),
        },
        {
          id: 'subject-improvement-direct',
          icon: '🧭',
          title: 'Subject Improvement & Science Practical Lab',
          description: 'Visual slides, labelled SVG science diagrams, laboratory experiments & guided revision',
          badge: 'Visual & Practical Lab',
          pastelClass: 'bg-emerald-50/90 border-emerald-200 hover:border-emerald-500',
          onClick: () => navigateToSection('subject-improvement'),
        },
      ],
    },
    'grammar-writing-library': {
      title: 'Grammar & Writing Library',
      subtitle: 'Single-source progressive learning for English, Marathi & Hindi Grammar (17 topics), Essay & Writing Series (14 formats), and Vocabulary',
      icon: '✍️',
      headerGradient: 'from-emerald-700 via-teal-700 to-slate-900',
      items: [
        {
          id: 'complete-grammar-series',
          icon: '🔤',
          title: 'Complete Grammar Learning Series (English • मराठी • हिन्दी — All 17 Topics)',
          description: 'Parts of Speech, Tenses, Articles, Prepositions, Voice, Speech, विरामचिन्हे, काळ, संज्ञा, सर्वनाम, मुहावरे & Practice Exercises',
          badge: `${effectiveClass} • 3 Languages`,
          pastelClass: 'bg-sky-50/90 border-sky-200 hover:border-sky-500',
          onClick: () => navigateToSection('grammar-centre'),
        },
        {
          id: 'complete-essay-writing-series',
          icon: '📝',
          title: 'Complete Essay, Comprehension & Writing Series (All 14 Formats)',
          description: 'Essays, Paragraphs, Letters, Applications, Stories, Picture Composition, Dialogue, Notice, Report, Speech, Diary, Comprehension & Precis',
          badge: '14 Formats • 3 Lang',
          pastelClass: 'bg-purple-50/90 border-purple-200 hover:border-purple-500',
          onClick: () => navigateToSection('essay-writing-centre'),
        },
        {
          id: 'vocabulary-word-meanings-library',
          icon: '📖',
          title: 'Chapter Vocabulary, Synonyms, Antonyms & Idioms Library',
          description: 'Class-wise chapter word meanings, pronunciation guides, synonyms, antonyms & usage examples',
          badge: `${effectiveClass} Vocabulary`,
          pastelClass: 'bg-emerald-50/90 border-emerald-200 hover:border-emerald-500',
          onClick: () => navigateToSection('study-materials', 'word_meanings'),
        },
      ],
    },
    'special-learning-programmes': {
      title: 'Special Learning Programmes',
      subtitle: 'Dedicated academic enrichment, competitive exam preparation, mental arithmetic, and phonics',
      icon: '🏅',
      headerGradient: 'from-amber-600 via-orange-600 to-rose-700',
      items: [
        {
          id: 'exam-zone',
          icon: '🎯',
          title: 'Exam Zone — Fast-Track Revision Notes & Board Exam Preparation',
          description: 'Chapter-wise quick revision sheets, key definitions, memory maps & high-scoring exam checklists',
          badge: 'Exam Zone',
          pastelClass: 'bg-sky-50/90 border-sky-200 hover:border-sky-500',
          onClick: () => navigateToSection('study-materials', 'short_revision'),
        },
        {
          id: 'scholarship-programme',
          icon: '🏆',
          title: 'Scholarship Programme (MSCE Primary & Upper Primary)',
          description: 'Complete Paper I & Paper II syllabus notes, intelligence tests & mock papers for Scholarship examinations',
          badge: 'Scholarship Prep',
          pastelClass: 'bg-amber-50/90 border-amber-200 hover:border-amber-500',
          onClick: () => navigateToSection('scholarship'),
        },
        {
          id: 'abacus-programme',
          icon: '🧮',
          title: 'Abacus — Japanese Soroban Mental Arithmetic Lab',
          description: '12-step Soroban bead mastery, bead recognition, Flash Anzan & speed mental calculation drills',
          badge: 'Soroban Abacus',
          pastelClass: 'bg-emerald-50/90 border-amber-300 hover:border-amber-500',
          extraCourseId: 'abacus',
          onClick: () => navigateToSection('core-skills-lab-abacus'),
        },
        {
          id: 'vedic-mathematics',
          icon: '🔢',
          title: 'Vedic Mathematics — 16 Sutras & High-Speed Calculation',
          description: 'All 16 Vedic Sutras, rapid multiplication/division tricks, 60-second speed drills & printable practice sheets',
          badge: '16 Sutras',
          pastelClass: 'bg-purple-50/90 border-amber-300 hover:border-amber-500',
          extraCourseId: 'vedic-maths',
          onClick: () => navigateToSection('core-skills-lab-vedic'),
        },
        {
          id: 'phonics-programme',
          icon: '🔤',
          title: 'Phonics — Sound Blending, Digraphs & Sight Words Lab',
          description: 'A–Z phonetic sounds, beginning/middle/ending sound identification, consonant blends & audio pronunciation',
          badge: 'Audio Phonics',
          pastelClass: 'bg-rose-50/90 border-amber-300 hover:border-amber-500',
          extraCourseId: 'phonics',
          onClick: () => navigateToSection('core-skills-lab-phonics'),
        },
        {
          id: 'olympiad-programme',
          icon: '🥇',
          title: 'Olympiad — Mathematics, Science & English Olympiad Hub',
          description: 'Higher-Order Thinking Skills (HOTS) problems, competitive challengers & logical achiever sections',
          badge: 'IMO • NSO • IEO',
          pastelClass: 'bg-indigo-50/90 border-indigo-200 hover:border-indigo-500',
          onClick: () => navigateToSection('study-materials', 'scholarship_olympiad'),
        },
        {
          id: 'logical-reasoning',
          icon: '🧠',
          title: 'Logical Reasoning, Aptitude & Brain Sudoku',
          description: 'Number series, coding-decoding, pattern puzzles, critical thinking & daily Sudoku grids',
          badge: 'Aptitude & Logic',
          pastelClass: 'bg-teal-50/90 border-teal-200 hover:border-teal-500',
          onClick: () => navigateToSection('puzzles'),
        },
        {
          id: 'vacation-champion-programmes',
          icon: '🌟',
          title: 'Vacation Champion Quiz Packs & Enrichment Programmes',
          description: 'Seasonal championship quiz challenges, spoken English, handwriting & holistic skill tracks',
          badge: 'Vacation Champions',
          pastelClass: 'bg-amber-50/90 border-amber-200 hover:border-amber-500',
          onClick: () => navigateToSection('other-programs'),
        },
      ],
    },
    'knowledge-skill-development': {
      title: 'Knowledge & Skill Development',
      subtitle: 'Holistic knowledge modules, trilingual dictionary, moral stories, life skills, and creative arts',
      icon: '🌍',
      headerGradient: 'from-purple-700 via-indigo-700 to-slate-900',
      items: [
        {
          id: 'general-knowledge',
          icon: '🌍',
          title: 'General Knowledge (GK)',
          description: 'India, Maharashtra, World Geography, Science inventions, space & sports capsules',
          badge: 'GK Treasury',
          pastelClass: 'bg-sky-50/90 border-sky-200 hover:border-sky-500',
          onClick: () => navigateToSection('cricket'),
        },
        {
          id: 'current-affairs',
          icon: '📰',
          title: 'Current Affairs & Daily Learning Corner',
          description: 'Student-friendly national & science updates, daily thought & 5 daily trilingual vocabulary words',
          badge: 'Daily Updates',
          pastelClass: 'bg-amber-50/90 border-amber-200 hover:border-amber-500',
          onClick: () => navigateToSection('daily-learning-corner'),
        },
        {
          id: 'trilingual-dictionary-single',
          icon: '📖',
          title: 'Trilingual Dictionary (English • मराठी • हिन्दी)',
          description: 'Instant word lookup across English, Marathi & Hindi with part of speech, meanings, synonyms, sentence usage & voice audio',
          badge: 'Eng • Mar • Hin',
          pastelClass: 'bg-emerald-50/90 border-emerald-200 hover:border-emerald-500',
          onClick: () => navigateToSection('trilingual-dictionary'),
        },
        {
          id: 'reading-corner',
          icon: '📚',
          title: 'Reading Corner & Chhatrapati Shivaji Maharaj History',
          description: 'Inspiring historical episodes, biographies, forts & value-building reading passages with audio narration',
          badge: 'Narrated Reading',
          pastelClass: 'bg-rose-50/90 border-rose-200 hover:border-rose-500',
          onClick: () => navigateToSection('shivaji'),
        },
        {
          id: 'moral-education',
          icon: '🌟',
          title: 'Moral Education & Inspirational Stories',
          description: 'Illustrated moral stories with character-building values, comprehension reflections & audio narration',
          badge: 'Values & Ethics',
          pastelClass: 'bg-amber-50/90 border-amber-200 hover:border-amber-500',
          onClick: () => navigateToSection('stories'),
        },
        {
          id: 'thought-of-the-day-single',
          icon: '🌅',
          title: 'Thought of the Day (1,085+ Trilingual Suvichar)',
          description: 'Daily motivational quotes and personality thoughts in English, Marathi & Hindi with meaning explanations',
          badge: '1,085+ Suvichar',
          pastelClass: 'bg-purple-50/90 border-purple-200 hover:border-purple-500',
          onClick: () => navigateToSection('thought-of-the-day'),
        },
        {
          id: 'additional-curriculum-life-skills',
          icon: '💻',
          title: 'Computer Education, Environmental Awareness & Financial Literacy',
          description: 'Structured digital literacy, coding basics, biodiversity & smart money management modules',
          badge: 'Life Skills Track',
          pastelClass: 'bg-indigo-50/90 border-indigo-200 hover:border-indigo-500',
          onClick: () => navigateToSection('additional-curriculum'),
        },
        {
          id: 'creative-activities',
          icon: '🎨',
          title: 'Creative Activities, Drawing & Art Studio',
          description: 'Digital drawing canvas, step-by-step sketching & colouring templates',
          badge: 'Art Studio',
          pastelClass: 'bg-rose-50/90 border-rose-200 hover:border-rose-500',
          onClick: () => navigateToSection('drawing'),
        },
        {
          id: 'educational-subject-games',
          icon: '🎮',
          title: 'Interactive Educational Games & Subject Challenges',
          description: 'Curriculum-mapped learning games for vocabulary, mental maths, science & geography',
          badge: 'Learning Games',
          pastelClass: 'bg-teal-50/90 border-teal-200 hover:border-teal-500',
          onClick: () => navigateToSection('educational-games'),
        },
      ],
    },
    'homework-assessment': {
      title: 'Homework & Assessment',
      subtitle: 'Access teacher-assigned homework, worksheets, online tests, quizzes, exam papers, and performance reports',
      icon: '📝',
      headerGradient: 'from-rose-600 via-pink-700 to-slate-900',
      items: [
        {
          id: 'assigned-homework-worksheets',
          icon: '📬',
          title: 'Assigned Homework & Chapter Worksheets (With Answer Keys)',
          description: 'Complete daily homework dispatched by your teacher and interactive chapter-wise practice worksheets',
          badge: 'Homework & Worksheets',
          pastelClass: 'bg-sky-50/90 border-sky-200 hover:border-sky-500',
          onClick: () => navigateToSection('worksheets'),
        },
        {
          id: 'teacher-assignments',
          icon: '📋',
          title: 'Teacher Assignments & Class Notebook Checklists',
          description: 'Review teacher-assigned chapter exercises, structured notebook Q&A & project tasks',
          badge: 'Assignments',
          pastelClass: 'bg-emerald-50/90 border-emerald-200 hover:border-emerald-500',
          onClick: () => navigateToSection('study-materials', 'class_notebook'),
        },
        {
          id: 'online-tests',
          icon: '⏱️',
          title: 'Online Chapter Tests (Instant Evaluation)',
          description: 'Take chapter-wise 10-MCQ timed tests with detailed explanations and score tracking',
          badge: 'Chapter Tests',
          pastelClass: 'bg-purple-50/90 border-purple-200 hover:border-purple-500',
          onClick: () => navigateToSection('study-materials', 'chapter_test'),
        },
        {
          id: 'quiz-participation',
          icon: '🎯',
          title: 'Subject-wise Quiz — 4 Difficulty Levels (Basic, Intermediate, Advanced, Expert)',
          description: 'Participate in Level 1 (Easy), Level 2 (Medium), Level 3 (Hard) & Level 4 (Expert Challenge) subject quizzes across 10 formats',
          badge: '4 Difficulty Levels',
          pastelClass: 'bg-rose-50/90 border-rose-200 hover:border-rose-500',
          onClick: () => navigateToSection('quizzes'),
        },
        {
          id: 'model-examination-papers',
          icon: '📄',
          title: 'Model Question Papers (Sets 1, 2 & Term I with Marking Scheme)',
          description: 'Subject-specific 40-mark and 80-mark Model Question Papers with complete step-by-step answer keys',
          badge: 'Model Papers',
          pastelClass: 'bg-indigo-50/90 border-indigo-200 hover:border-indigo-500',
          onClick: () => navigateToSection('study-materials', 'model_papers'),
        },
        {
          id: 'pyq-examination-papers',
          icon: '🗂️',
          title: 'Previous Year Question Papers (Solved PYQ Archive)',
          description: 'Past examination papers with solved answers, examiner tips & chapter weightage breakdown',
          badge: 'Solved PYQs',
          pastelClass: 'bg-amber-50/90 border-amber-200 hover:border-amber-500',
          onClick: () => navigateToSection('study-materials', 'pyq_papers'),
        },
        {
          id: 'performance-reports',
          icon: '📊',
          title: 'My Results, Academic Performance Reports & Profile',
          description: 'Detailed subject-wise mastery breakdown, test scores, chapter completion progress & account profile',
          badge: 'Results & Analytics',
          pastelClass: 'bg-teal-50/90 border-teal-200 hover:border-teal-500',
          onClick: () => {
            if (isAuthenticated && onNavigateTab) {
              onNavigateTab('profile');
            } else {
              triggerOpenAuth('login', 'student');
            }
          },
        },
      ],
    },
    'ai-learning-studio': {
      title: 'AI Learning Studio',
      subtitle: 'Smart academic assistance, photo question solver, and interactive study tools',
      icon: '📸',
      headerGradient: 'from-indigo-700 via-blue-700 to-slate-900',
      items: [
        {
          id: 'snapsolve-ai',
          icon: '📸',
          title: 'SnapSolve AI — Scan, Solve & Understand Step-by-Step',
          description: 'Upload or capture a photo/PDF of any textbook problem for clear step-by-step explanation & A4 PDF export',
          badge: 'Photo Solver',
          pastelClass: 'bg-sky-50/90 border-sky-200 hover:border-sky-500',
          onClick: () => navigateToSection('snapsolve'),
        },
        {
          id: 'student-ai-tools',
          icon: '✨',
          title: 'Interactive Student Learning Tools (30+ Smart Utilities)',
          description: 'Concept explainers, study timetable planners, revision flashcards & formula helpers',
          badge: '30+ Tools',
          pastelClass: 'bg-indigo-50/90 border-indigo-200 hover:border-indigo-500',
          onClick: () => navigateToSection('ai-tools'),
        },
        {
          id: 'ai-learning-academy-future-skills',
          icon: '🤖',
          title: 'AI Learning Academy & Future Skills Track',
          description: 'Age-appropriate Artificial Intelligence concepts, prompt literacy, coding logic & digital citizenship lessons',
          badge: 'AI Academy',
          pastelClass: 'bg-purple-50/90 border-amber-300 hover:border-amber-500',
          extraCourseId: 'ai-academy',
          onClick: () => navigateToSection('future-skills'),
        },
      ],
    },
    'professional-studio': {
      title: 'Professional Studio — Document, PDF, Print & QR',
      subtitle: 'Zero-server-cost browser utilities for creating A4 study sheets, merging/converting PDFs, and QR certificates',
      icon: '🖨️',
      headerGradient: 'from-teal-700 via-emerald-700 to-slate-900',
      items: [
        {
          id: 'document-pdf-studio',
          icon: '📄',
          title: 'Document & PDF Studio (19 Utilities)',
          description: 'Convert images and notes to PDF, merge/split study files, add page numbers & watermark in browser',
          badge: 'PDF Studio',
          pastelClass: 'bg-purple-50/90 border-purple-200 hover:border-purple-500',
          onClick: () => navigateToSection('document-studio'),
        },
        {
          id: 'printable-a4-centre',
          icon: '🖨️',
          title: 'Printable A4 Learning Centre',
          description: 'Print-ready A4 Maths formula sheets, Tables 1–200, SVG Science diagrams, maps & grammar charts',
          badge: 'A4 Print Ready',
          pastelClass: 'bg-amber-50/90 border-amber-200 hover:border-amber-500',
          onClick: () => navigateToSection('printable-centre'),
        },
        {
          id: 'qr-certificate-studio',
          icon: '🔳',
          title: 'QR Code & Verifiable Achievement Certificate Studio',
          description: 'Generate study resource QR codes and download QR-verifiable student achievement certificates',
          badge: 'QR & Certificates',
          pastelClass: 'bg-teal-50/90 border-teal-200 hover:border-teal-500',
          onClick: () => navigateToSection('certificates'),
        },
      ],
    },
  };

  // ==================== FULL-SCREEN DEDICATED SECTION VIEW (Part 14) ====================
  if (activeSection !== null) {
    const sec = sectionDefinitions[activeSection];
    return (
      <div className="space-y-5 animate-in fade-in duration-200">
        {/* Top Back Button + Breadcrumb Navigation Bar (Part 14) */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white rounded-2xl p-3.5 sm:px-5 border border-slate-200 shadow-xs">
          <button
            type="button"
            onClick={() => setActiveSection(null)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-xs sm:text-sm transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Student Dashboard</span>
          </button>

          {/* Breadcrumb Trail */}
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm font-black text-slate-700"
          >
            <button
              type="button"
              onClick={() => setActiveSection(null)}
              className="text-slate-500 hover:text-indigo-700 cursor-pointer"
            >
              Student Dashboard
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-slate-600">
              {getBoardShortLabel(effectiveBoard)} • {effectiveClass} ({effectiveMedium})
            </span>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-indigo-700">{sec.title}</span>
          </nav>
        </div>

        {/* Dedicated Full-Screen Section Header Banner */}
        <div
          className={`rounded-3xl bg-gradient-to-r ${sec.headerGradient} text-white p-6 sm:p-7 shadow-lg`}
        >
          <div className="flex items-center gap-3.5">
            <DashboardCardIcon id={activeSection} title={sec.title} size="md" />
            <div>
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-300">
                Active Class: {effectiveBoard} Board • {effectiveClass} • {effectiveMedium} Medium
              </span>
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight mt-0.5">
                {sec.title}
              </h2>
              <p className="text-xs sm:text-sm text-white/90 mt-1">{sec.subtitle}</p>
            </div>
          </div>
        </div>

        {/* Clean vertical list for My Subjects, grid for other sections */}
        <div
          className={
            activeSection === 'my-subjects'
              ? 'flex flex-col gap-3 max-w-4xl'
              : 'grid grid-cols-1 md:grid-cols-2 gap-3.5'
          }
        >
          {sec.items.map((item) => {
            const isExtraCourse = Boolean(item.extraCourseId);
            const extraCourseStatus = isExtraCourse
              ? hasActiveClassSubscriptionForExtraCourses(currentStudent)
              : null;
            const isExtraUnlocked = Boolean(extraCourseStatus?.unlocked);
            const isExtraExpired = extraCourseStatus?.status === 'EXPIRED';

            return (
              <button
                key={item.id}
                type="button"
                onClick={item.onClick}
                className={`group p-4 sm:p-5 rounded-2xl border-2 ${item.pastelClass} text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md flex items-center justify-between gap-4 cursor-pointer`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <DashboardCardIcon
                    id={item.extraCourseId || item.id}
                    title={item.title}
                    size="md"
                    isExtraCourse={isExtraCourse}
                    unlocked={isExtraCourse ? isExtraUnlocked : undefined}
                  />
                  <div className="min-w-0 space-y-1">
                    {isExtraCourse && (
                      <PremiumExtraCourseBadgeRow
                        unlocked={isExtraUnlocked}
                        isExpired={isExtraExpired}
                        compact
                      />
                    )}
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm sm:text-base font-black text-slate-900 group-hover:text-indigo-800 leading-snug">
                        {item.title}
                      </h3>
                      <span className="px-2 py-0.5 rounded-full bg-white border border-slate-200 text-[10px] font-black text-slate-700 shrink-0">
                        {item.badge}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 font-medium leading-relaxed line-clamp-2">
                      {item.description}
                    </p>
                    {isExtraCourse && !isExtraUnlocked && (
                      <p className="text-[11px] font-extrabold text-amber-800 flex items-center gap-1 pt-0.5">
                        <Lock className="w-3 h-3 shrink-0" />
                        <span>{PREMIUM_EXTRA_COURSE_ACTIVATE_MESSAGE}</span>
                      </p>
                    )}
                  </div>
                </div>
                <div
                  className={`shrink-0 flex items-center gap-1 px-3 py-1.5 rounded-xl border text-xs font-extrabold transition-colors ${
                    isExtraCourse && !isExtraUnlocked
                      ? 'bg-slate-900 border-slate-900 text-amber-300 group-hover:bg-amber-500 group-hover:text-slate-950 group-hover:border-amber-500'
                      : 'bg-white border-slate-200 text-indigo-700 group-hover:bg-indigo-600 group-hover:text-white group-hover:border-indigo-600'
                  }`}
                >
                  {isExtraCourse && !isExtraUnlocked ? (
                    <>
                      <Lock className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Unlock</span>
                    </>
                  ) : (
                    <>
                      <span className="hidden sm:inline">Explore</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // ==================== MAIN STUDENT DASHBOARD (ONE ACTIVE CLASS + 7 APPROVED SECTIONS) ====================
  return (
    <div className="space-y-5">
      {/* 1. ACTIVE-CLASS HEADER & MULTI-CLASS ACTIVATION BAR (Part 13) */}
      <div className="rounded-3xl bg-gradient-to-r from-[#0f296b] via-[#1d4ed8] to-[#0284c7] text-white p-5 sm:p-6 shadow-lg border border-sky-300/40">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          {/* Student Identity & Active Class Only */}
          <div className="flex items-center gap-3.5">
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-white/15 backdrop-blur-md border-2 border-white/30 flex items-center justify-center text-3xl shadow-inner shrink-0">
              {isAuthenticated && currentStudent ? currentStudent.avatar : '🎓'}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-amber-300 text-slate-950 text-[11px] font-black uppercase tracking-wider">
                  Active Class Profile
                </span>
                <span className="px-3 py-0.5 rounded-full bg-white text-[#0f296b] text-xs font-black shadow-2xs">
                  {getBoardShortLabel(effectiveBoard)} Board • Standard {formatStandardOrdinal(effectiveClass)} ({effectiveClass}) • {effectiveMedium} Medium
                </span>
                {isAuthenticated && (
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-black inline-flex items-center gap-1 ${
                      currentClassUnlocked
                        ? 'bg-emerald-400 text-slate-950'
                        : 'bg-rose-500/90 text-white'
                    }`}
                  >
                    {currentClassUnlocked ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" /> Active Plan
                      </>
                    ) : (
                      <>
                        <Lock className="w-3 h-3" /> Demo Mode
                      </>
                    )}
                  </span>
                )}
              </div>
              <h1 className="text-xl sm:text-2xl lg:text-3xl font-black tracking-tight mt-1">
                {isAuthenticated && currentStudent
                  ? `Welcome, ${currentStudent.name}!`
                  : 'MyStudyZone Complete Digital Classroom'}
              </h1>
              <p className="text-xs sm:text-sm text-sky-100 font-medium mt-0.5">
                Every subject. Every class. Every chapter. One complete digital classroom.
              </p>
            </div>
          </div>

          {/* Right Controls: Change Class / Activate Another Class + WhatsApp Channel + Auth / Plan Action */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setShowBoardClassModal((prev) => !prev)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white/15 hover:bg-white/25 text-white font-extrabold text-xs sm:text-sm border border-white/30 transition-all cursor-pointer"
            >
              <SlidersHorizontal className="w-4 h-4 text-amber-300" />
              <span>Change Class / Activate Another Class</span>
            </button>
            <WhatsAppChannelButton variant="primary" testId="student-portal-whatsapp-btn" />

            {!isAuthenticated ? (
              <>
                <button
                  type="button"
                  onClick={() => triggerOpenAuth('login', 'student')}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-white text-[#0f296b] hover:bg-sky-50 font-black text-xs sm:text-sm shadow-md transition-all cursor-pointer"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Student Login</span>
                </button>
                <button
                  type="button"
                  onClick={() => triggerOpenAuth('register', 'student')}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-amber-300 to-yellow-400 hover:from-amber-400 hover:to-yellow-500 text-slate-950 font-black text-xs sm:text-sm shadow-md transition-all cursor-pointer"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Register</span>
                </button>
              </>
            ) : (
              !currentClassUnlocked && (
                <button
                  type="button"
                  onClick={() => triggerOpenPricing(effectiveClass, effectiveBoard)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-amber-300 to-yellow-400 hover:from-amber-400 hover:to-yellow-500 text-slate-950 font-black text-xs sm:text-sm shadow-md transition-all cursor-pointer"
                >
                  <Crown className="w-4 h-4" />
                  <span>Unlock {effectiveClass} (₹99/Yr)</span>
                </button>
              )
            )}
          </div>
        </div>

        {/* Quick 1-Click Switcher for Student's Already-Activated Classes (Only shown when > 1 class activated) */}
        {activatedClasses.length > 1 && (
          <div className="mt-4 pt-3.5 border-t border-white/20 flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-black uppercase tracking-wider text-amber-300 flex items-center gap-1">
              <Layers className="w-3.5 h-3.5" />
              <span>Your Activated Classes:</span>
            </span>
            {activatedClasses.map((prof) => {
              const isCurrent =
                prof.board === effectiveBoard &&
                prof.classLevel === effectiveClass &&
                prof.medium === effectiveMedium;
              return (
                <button
                  key={prof.key}
                  type="button"
                  onClick={() => handleSwitchActivatedClass(prof)}
                  className={`px-3 py-1 rounded-xl text-xs font-extrabold transition-all cursor-pointer border ${
                    isCurrent
                      ? 'bg-amber-300 text-slate-950 border-white shadow-xs'
                      : 'bg-white/10 text-white border-white/20 hover:bg-white/20'
                  }`}
                >
                  {getBoardShortLabel(prof.board)} • {prof.classLevel} ({prof.medium})
                </button>
              );
            })}
          </div>
        )}

        {/* Collapsible Change Class / Activate Another Class Drawer (Hidden unless explicitly clicked — Part 13) */}
        {showBoardClassModal && (
          <div className="mt-5 pt-5 border-t border-white/20 bg-slate-950/45 rounded-2xl p-4 space-y-4 animate-in fade-in duration-150">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs sm:text-sm font-black text-amber-300 flex items-center gap-1.5">
                <GraduationCap className="w-4 h-4" />
                <span>
                  Activate or Switch Active Board, Medium &amp; Class (Previous Progress Is Always Preserved)
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowBoardClassModal(false)}
                className="px-3 py-1 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-slate-950 text-xs font-black cursor-pointer"
              >
                Set Active Class ✓
              </button>
            </div>

            {/* 1. Official Education Boards */}
            <div className="space-y-1.5">
              <span className="text-[11px] font-black uppercase tracking-wider text-sky-200">
                1. Select Education Board
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {BOARD_META_LIST.map((bMeta) => {
                  const isSel = effectiveBoard === bMeta.id;
                  return (
                    <button
                      key={bMeta.id}
                      type="button"
                      onClick={() => handleSelectBoard(bMeta.id)}
                      className={`p-3 rounded-xl border-2 text-left transition-all cursor-pointer flex items-center justify-between ${
                        isSel
                          ? 'bg-white text-slate-900 border-amber-300 shadow-md'
                          : 'bg-white/10 text-white border-white/15 hover:bg-white/20'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="text-xl shrink-0">{bMeta.icon}</span>
                        <div className="min-w-0">
                          <div className="text-xs sm:text-sm font-black truncate">{bMeta.shortLabel}</div>
                          <div className={`text-[10px] truncate ${isSel ? 'text-slate-600' : 'text-sky-200'}`}>
                            {bMeta.affiliationLabel}
                          </div>
                        </div>
                      </div>
                      {isSel && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Official Board-Specific Mediums (Maharashtra: 4 incl. Semi-English; CBSE: English/Hindi; ICSE: English) */}
            <div className="space-y-1.5">
              <span className="text-[11px] font-black uppercase tracking-wider text-sky-200">
                2. Select Official Medium for {effectiveBoard} Board
              </span>
              <div className="flex flex-wrap gap-2">
                {availableMediums.map((med) => {
                  const isSel = effectiveMedium === med;
                  return (
                    <button
                      key={med}
                      type="button"
                      onClick={() => handleSelectMedium(med)}
                      className={`px-3.5 py-2 rounded-xl border-2 text-xs font-black transition-all cursor-pointer ${
                        isSel
                          ? 'bg-emerald-400 text-slate-950 border-white shadow-xs'
                          : 'bg-white/10 text-white border-white/20 hover:bg-white/20'
                      }`}
                    >
                      {med} Medium
                      {effectiveBoard === 'Maharashtra' && med === 'Semi-English'
                        ? ' (Maths/Sci in English • Social Sci in Marathi)'
                        : ''}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3. Select Class (Classes 1 to 10) */}
            <div className="space-y-1.5">
              <span className="text-[11px] font-black uppercase tracking-wider text-sky-200">
                3. Select or Activate Class (Standard 1 to 10)
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-10 gap-2">
                {ALL_10_CLASSES_META.map((clsMeta) => {
                  const cls = clsMeta.classLevel;
                  const isSelected = effectiveClass === cls;
                  const unlocked = currentStudent
                    ? getClassSubscriptionInfo(currentStudent, cls, effectiveBoard).isPaidActive
                    : false;
                  return (
                    <button
                      key={cls}
                      type="button"
                      onClick={() => {
                        handleSelectClass(cls);
                        setShowBoardClassModal(false);
                      }}
                      className={`py-2.5 px-2 rounded-xl border-2 text-center transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-amber-300 text-slate-950 border-white font-black shadow-md'
                          : unlocked
                          ? 'bg-emerald-500/30 text-white border-emerald-300/60 font-bold hover:bg-emerald-500/40'
                          : 'bg-white/10 text-white border-white/15 font-bold hover:bg-white/20'
                      }`}
                    >
                      <div className="text-xs font-black">{cls}</div>
                      <div className="text-[10px] opacity-85 mt-0.5 flex items-center justify-center gap-0.5">
                        <PlusCircle className="w-2.5 h-2.5" />
                        <span>Std {formatStandardOrdinal(cls)}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* DAILY ACTIVITY ZONE — Daily 20 Mixed Interactive Tasks (Single Authoritative Card) */}
      <section className="rounded-3xl bg-gradient-to-r from-indigo-950 via-indigo-900 to-sky-900 text-white p-5 sm:p-6 shadow-md border border-indigo-400/30">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5 min-w-0">
            <DashboardCardIcon id="daily-activity" title="DAILY ACTIVITY ZONE" size="md" />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-amber-300 text-slate-950 text-[10px] font-black uppercase tracking-wider">
                  20 Fresh Activities Daily
                </span>
                <span className="text-[11px] font-bold text-sky-200">
                  {effectiveBoard} · {effectiveClass} · {effectiveMedium} Medium
                </span>
              </div>
              <h2 className="text-lg sm:text-xl font-black tracking-tight mt-1">
                DAILY ACTIVITY ZONE
              </h2>
              <p className="text-xs sm:text-sm text-sky-100 mt-0.5 leading-relaxed">
                Practice 20 mixed interactive tasks across Math, Languages, Science labs, Map puzzles, Money &amp; Logic — refreshed every day.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigateToSection('daily-activity-zone')}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-amber-300 hover:bg-amber-400 text-slate-950 font-black text-xs sm:text-sm shadow-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Start Today&apos;s 20 Activities</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* 2. APPROVED 7-SECTION STUDENT DASHBOARD SEQUENCE (Single-Source Horizontal Rectangular Cards) */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <div>
            <h2 className="text-lg sm:text-xl font-black text-slate-900">
              Complete Digital Classroom — 7 Learning Sections
            </h2>
            <p className="text-xs text-slate-500 font-medium">
              Click any horizontal section card below to open its full-screen workspace with breadcrumb navigation
            </p>
          </div>
          <span className="px-3 py-1 rounded-full bg-indigo-50 text-indigo-800 border border-indigo-200 text-xs font-extrabold">
            One Active Class = One Clear Dashboard
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {approvedMainSections.map((sec) => (
            <button
              key={sec.id}
              type="button"
              onClick={() => setActiveSection(sec.id)}
              className={`group p-4 sm:p-5 rounded-2xl border-2 ${sec.pastelClass} text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md flex items-center justify-between gap-4 cursor-pointer`}
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <DashboardCardIcon id={sec.id} title={sec.title} size="md" />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[10px] font-black uppercase tracking-wider text-indigo-700">
                      {sec.numberLabel}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-white border border-slate-200 text-[10px] font-black text-slate-700">
                      {sec.badge}
                    </span>
                  </div>
                  <h3 className="text-base sm:text-lg font-black text-slate-900 group-hover:text-indigo-800 leading-snug mt-0.5">
                    {sec.title}
                  </h3>
                  <p className="text-xs text-slate-600 font-medium mt-0.5 line-clamp-2 leading-relaxed">
                    {sec.description}
                  </p>
                </div>
              </div>
              <div className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-extrabold text-indigo-700 group-hover:bg-indigo-600 group-hover:text-white group-hover:border-indigo-600 transition-colors">
                <span className="hidden sm:inline">Explore</span>
                <ArrowRight className="w-4 h-4" />
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};

