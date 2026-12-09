import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Gamepad2,
  Layers,
  RotateCcw,
  Sparkles,
  TrendingUp,
  Trophy,
  Volume2,
} from 'lucide-react';
import type { KgClassLevel } from '../../types';
import { getKgClassDisplayLabel } from '../../utils/subscriptionAccess';
import type {
  KgFlashcardCategory,
  KgFlashcardItem,
  KgSubjectId,
} from '../../data/kg/kgFlashcardsData';
import {
  getGamesForClassSubject,
  getListenSoundItems,
  type KgLessonItem,
} from '../../data/kg/kgLessonsAndGamesData';
import {
  KG_PHASE2_GAMES,
  getPhase2ListenSoundItems,
} from '../../data/kg/kgPhase2LessonsAndGamesData';
import {
  KG_PHASE3_GK_GAMES,
  getPhase3GkListenItems,
} from '../../data/kg/kgPhase3GkData';
import {
  KG_PHASE4_COMPUTER_GAMES,
  getPhase4ComputerListenItems,
} from '../../data/kg/kgPhase4ComputerBasicsData';
import {
  KG_PHASE5_GOOD_HABITS_GAMES,
  getPhase5GoodHabitsListenItems,
} from '../../data/kg/kgPhase5GoodHabitsData';
import {
  getExpansionGames,
  getExpansionListenItems,
} from '../../data/kg/kgFullYearExpansionData';
import {
  getPictureAssetById,
  type KgPictureAsset,
} from '../../data/kg/kgPictureLibrary';
import {
  getMergedKgFlashcards,
  getMergedKgLessons,
  getMergedKgPictureLibrary,
  getMergedKgQuestions,
  subscribeKgCmsUpdates,
  syncKgCmsFromFirestore,
} from '../../services/kgCmsFirestoreService';
import {
  computeTotalKgPhase1CompletedCount,
  loadKgPhase1Progress,
  recordKgAssessmentScore,
  recordKgFlashcardReviewed,
  recordKgGameCompleted,
  recordKgLessonCompleted,
  recordKgListenItemHeard,
  recordKgPracticeCompleted,
  type KgPhase1ProgressState,
} from '../../services/kgProgressService';
import { kgAudioService, type KgAudioLang } from '../../services/kgAudioService';
import { KgPictureAssetView } from './KgPictureAssetView';
import { KgInteractiveGameRunner } from './KgInteractiveGameRunner';
import { KgRhymesSectionView } from './KgRhymesSectionView';
import { KgPictureStoriesSectionView } from './KgPictureStoriesSectionView';
import { KgDrawingColouringSectionView } from './KgDrawingColouringSectionView';
import { KgPuzzlesGamesSectionView } from './KgPuzzlesGamesSectionView';
import { KgRevisionSectionView } from './KgRevisionSectionView';
import { KgFinalAssessmentSectionView } from './KgFinalAssessmentSectionView';

export type KgWorkspaceTabId =
  | 'learn'
  | 'flashcards'
  | 'listen'
  | 'play'
  | 'practice'
  | 'assessment'
  | 'progress';

export interface KgSubjectLearningWorkspaceProps {
  kgClass: KgClassLevel;
  initialSubject?: KgSubjectId;
  studentId: string;
  studentName: string;
  isAdminPreview?: boolean;
  canDownloadOrPrint?: boolean;
  onProgressUpdated?: (completedCount: number) => void;
}

const ALL_KG_SUBJECTS: Array<{
  id: KgSubjectId;
  title: string;
  subtitle: string;
  emoji: string;
  pillCls: string;
  audioLang: KgAudioLang;
}> = [
  {
    id: 'english',
    title: 'English',
    subtitle: 'Letters, Pictures & Words',
    emoji: '🔤',
    pillCls: 'from-rose-500 to-pink-600',
    audioLang: 'en-IN',
  },
  {
    id: 'english-phonics',
    title: 'English Phonics',
    subtitle: 'Letter Sounds & Blending',
    emoji: '🔊',
    pillCls: 'from-violet-500 to-purple-600',
    audioLang: 'en-IN',
  },
  {
    id: 'mathematics',
    title: 'Mathematics',
    subtitle: 'Counting, Shapes & Numbers',
    emoji: '🔢',
    pillCls: 'from-amber-500 to-orange-600',
    audioLang: 'en-IN',
  },
  {
    id: 'marathi',
    title: 'मराठी (Marathi)',
    subtitle: 'स्वर, व्यंजन व सोपे शब्द',
    emoji: '🪷',
    pillCls: 'from-orange-500 to-amber-600',
    audioLang: 'mr-IN',
  },
  {
    id: 'hindi',
    title: 'हिंदी (Hindi)',
    subtitle: 'स्वर, व्यंजन और सरल वाक्य',
    emoji: '🦚',
    pillCls: 'from-emerald-500 to-teal-600',
    audioLang: 'hi-IN',
  },
  {
    id: 'environmental-studies',
    title: 'EVS',
    subtitle: 'My World, Animals & Helpers',
    emoji: '🌍',
    pillCls: 'from-sky-500 to-indigo-600',
    audioLang: 'en-IN',
  },
  {
    id: 'general-knowledge',
    title: 'General Knowledge',
    subtitle: 'India, Nature, Safety & Everyday World',
    emoji: '🧠',
    pillCls: 'from-cyan-500 to-teal-600',
    audioLang: 'en-IN',
  },
  {
    id: 'rhymes',
    title: 'Rhymes',
    subtitle: 'English, Hindi & Marathi Songs',
    emoji: '🎵',
    pillCls: 'from-pink-500 to-rose-600',
    audioLang: 'en-IN',
  },
  {
    id: 'stories',
    title: 'Picture Stories',
    subtitle: 'Illustrated Storybooks & Morals',
    emoji: '📖',
    pillCls: 'from-indigo-500 to-purple-600',
    audioLang: 'en-IN',
  },
  {
    id: 'drawing-colouring',
    title: 'Drawing & Colouring',
    subtitle: 'Canvas, Bucket Fill, Dots & Shapes',
    emoji: '🎨',
    pillCls: 'from-pink-500 to-orange-500',
    audioLang: 'en-IN',
  },
  {
    id: 'puzzles-games',
    title: 'Puzzles & Games',
    subtitle: 'Jigsaw, Memory, Logic & Patterns',
    emoji: '🧩',
    pillCls: 'from-indigo-500 to-blue-600',
    audioLang: 'en-IN',
  },
  {
    id: 'computer-basics',
    title: 'Computer Basics',
    subtitle: 'Parts, Devices, Safety & Habits',
    emoji: '💻',
    pillCls: 'from-blue-500 to-cyan-600',
    audioLang: 'en-IN',
  },
  {
    id: 'good-habits',
    title: 'Good Habits & Life Skills',
    subtitle: 'Hygiene, Manners, Safety & Earth',
    emoji: '🌟',
    pillCls: 'from-teal-500 to-emerald-600',
    audioLang: 'en-IN',
  },
  {
    id: 'revision-hub',
    title: 'Revision Activities',
    subtitle: 'All 13 Subjects Practice & Recall',
    emoji: '🔄',
    pillCls: 'from-amber-500 to-orange-600',
    audioLang: 'en-IN',
  },
  {
    id: 'final-assessment',
    title: 'Final Assessments',
    subtitle: 'Gentle Year-End Assessment',
    emoji: '🎓',
    pillCls: 'from-rose-500 to-purple-600',
    audioLang: 'en-IN',
  },
];

const WORKSPACE_7_TABS: Array<{
  id: KgWorkspaceTabId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'learn', label: 'Learn', icon: BookOpen },
  { id: 'flashcards', label: 'Flashcards', icon: Layers },
  { id: 'listen', label: 'Listen', icon: Volume2 },
  { id: 'play', label: 'Play', icon: Gamepad2 },
  { id: 'practice', label: 'Practice', icon: Sparkles },
  { id: 'assessment', label: 'Assessment', icon: Award },
  { id: 'progress', label: 'Progress', icon: TrendingUp },
];

const CATEGORY_LABELS: Record<KgFlashcardCategory, string> = {
  alphabet_az: 'A–Z Alphabet',
  capital_small: 'Capital & Small',
  alphabet_picture: 'Alphabet + Pictures',
  vocabulary_picture: 'Picture Words',
  word_recognition: 'Word Cards',
  letter_sound: 'Letter Sounds',
  sound_picture_match: 'Sound + Picture',
  beginning_sound: 'Beginning Sounds',
  rhyming_words: 'Rhyming Words',
  cvc_words: 'CVC Words',
  numbers: 'Numbers',
  counting_picture: 'Counting Pictures',
  number_names: 'Number Names',
  shapes: 'Shapes',
  colours: 'Colours',
  addition_subtraction: 'Add & Subtract',
  marathi_swar: 'मराठी स्वर',
  marathi_vyanjan: 'मराठी व्यंजन',
  marathi_words: 'मराठी शब्द',
  marathi_sentences: 'मराठी वाक्ये',
  hindi_swar: 'हिंदी स्वर',
  hindi_vyanjan: 'हिंदी व्यंजन',
  hindi_words: 'हिंदी शब्द',
  hindi_sentences: 'हिंदी वाक्य',
  evs_body_senses: 'Body & Senses',
  evs_family_home: 'Family & School',
  evs_fruits_vegetables: 'Fruits & Veggies',
  evs_animals_birds: 'Animals & Homes',
  evs_nature_seasons: 'Nature & Water',
  evs_helpers_safety: 'Helpers & Safety',
  evs_habits_living: 'Habits & Living',
  gk_family_school: 'Family & School',
  gk_colours_shapes_food: 'Colours, Food & Clothes',
  gk_animals_birds_insects: 'Animals, Birds & Insects',
  gk_vehicles_helpers: 'Vehicles & Helpers',
  gk_india_festivals: 'India, Symbols & Festivals',
  gk_nature_weather_time: 'Nature, Weather & Calendar',
  gk_safety_objects: 'Body, Safety & Objects',
  comp_parts: 'Computer Parts',
  comp_devices: 'Audio & Smart Devices',
  comp_actions_uses: 'Actions & Uses',
  comp_safety_habits: 'Safety & Digital Habits',
  habits_hygiene: 'Hygiene & Cleanliness',
  habits_food_tidiness: 'Food & Tidiness',
  habits_manners_respect: 'Manners & Kindness',
  habits_safety_earth: 'Safety, Earth & Care',
};

function resolvePictureAudioForLang(
  pic: KgPictureAsset | null | undefined,
  lang: KgAudioLang
): string | undefined {
  if (!pic) return undefined;
  if (lang === 'mr-IN') return pic.marathiAudioUrl || pic.customAudioUrl;
  if (lang === 'hi-IN') return pic.hindiAudioUrl || pic.customAudioUrl;
  return pic.customAudioUrl;
}

export const KgSubjectLearningWorkspace: React.FC<KgSubjectLearningWorkspaceProps> = ({
  kgClass,
  initialSubject = 'english',
  studentId,
  studentName,
  isAdminPreview = false,
  canDownloadOrPrint = true,
  onProgressUpdated,
}) => {
  const classDisplay = getKgClassDisplayLabel(kgClass);

  const [activeSubject, setActiveSubject] = useState<KgSubjectId>(initialSubject);
  const [activeTab, setActiveTab] = useState<KgWorkspaceTabId>('learn');
  const [cmsRevision, setCmsRevision] = useState(0);

  // Live sync with Admin CMS & Firestore published records
  useEffect(() => {
    void syncKgCmsFromFirestore({ includeUnpublished: false });
    const unsub = subscribeKgCmsUpdates(() => {
      setCmsRevision((r) => r + 1);
    });
    return () => {
      unsub();
      kgAudioService.stopAll();
    };
  }, []);

  // Sync subject if parent switches card cleanly
  useEffect(() => {
    setActiveSubject(initialSubject);
  }, [initialSubject]);

  // Genuine Progress State (never auto-completes untouched items)
  const [progress, setProgress] = useState<KgPhase1ProgressState>(() =>
    loadKgPhase1Progress(studentId, kgClass, isAdminPreview)
  );

  useEffect(() => {
    setProgress(loadKgPhase1Progress(studentId, kgClass, isAdminPreview));
  }, [studentId, kgClass, isAdminPreview]);

  useEffect(() => {
    onProgressUpdated?.(computeTotalKgPhase1CompletedCount(progress));
  }, [progress, onProgressUpdated]);

  // Published Picture Library + Subject Content strictly filtered to `kgClass` + `published`
  const pictureLibrary: KgPictureAsset[] = useMemo(() => {
    void cmsRevision;
    return getMergedKgPictureLibrary({ includeUnpublished: false, includeUnapproved: false });
  }, [cmsRevision]);

  const lessons: KgLessonItem[] = useMemo(() => {
    void cmsRevision;
    return getMergedKgLessons(kgClass, activeSubject, { includeUnpublished: false });
  }, [kgClass, activeSubject, cmsRevision]);

  const flashcards: KgFlashcardItem[] = useMemo(() => {
    void cmsRevision;
    return getMergedKgFlashcards(kgClass, activeSubject, { includeUnpublished: false });
  }, [kgClass, activeSubject, cmsRevision]);

  const listenItems = useMemo(
    () => [
      ...getListenSoundItems(kgClass, activeSubject),
      ...getPhase2ListenSoundItems(kgClass, activeSubject),
      ...getPhase3GkListenItems(kgClass, activeSubject),
      ...getPhase4ComputerListenItems(kgClass, activeSubject),
      ...getPhase5GoodHabitsListenItems(kgClass, activeSubject),
      ...getExpansionListenItems(kgClass, activeSubject),
    ],
    [kgClass, activeSubject]
  );

  const games = useMemo(
    () => [
      ...getGamesForClassSubject(kgClass, activeSubject),
      ...KG_PHASE2_GAMES.filter((g) => g.kgClass === kgClass && g.subject === activeSubject),
      ...KG_PHASE3_GK_GAMES.filter((g) => g.kgClass === kgClass && g.subject === activeSubject),
      ...KG_PHASE4_COMPUTER_GAMES.filter((g) => g.kgClass === kgClass && g.subject === activeSubject),
      ...KG_PHASE5_GOOD_HABITS_GAMES.filter((g) => g.kgClass === kgClass && g.subject === activeSubject),
      ...getExpansionGames(kgClass, activeSubject),
    ],
    [kgClass, activeSubject]
  );

  const practiceQuestions = useMemo(() => {
    void cmsRevision;
    return getMergedKgQuestions(kgClass, activeSubject, 'practice', { includeUnpublished: false });
  }, [kgClass, activeSubject, cmsRevision]);

  const assessmentQuestions = useMemo(() => {
    void cmsRevision;
    return getMergedKgQuestions(kgClass, activeSubject, 'assessment', { includeUnpublished: false });
  }, [kgClass, activeSubject, cmsRevision]);

  // TAB 1: LEARN STATE
  const [selectedTerm, setSelectedTerm] = useState<'All' | 'Term 1' | 'Term 2' | 'Term 3'>('All');
  const [selectedLessonIndex, setSelectedLessonIndex] = useState(0);
  const [showTeachingGuide, setShowTeachingGuide] = useState(true);
  const [revealedQaMap, setRevealedQaMap] = useState<Record<string, boolean>>({});

  const filteredLessons = useMemo(() => {
    if (selectedTerm === 'All') return lessons;
    return lessons.filter((les) => (les.term || 'Term 1') === selectedTerm);
  }, [lessons, selectedTerm]);

  useEffect(() => {
    setSelectedTerm('All');
    setSelectedLessonIndex(0);
    setRevealedQaMap({});
  }, [kgClass, activeSubject]);

  useEffect(() => {
    setSelectedLessonIndex(0);
    setRevealedQaMap({});
  }, [selectedTerm]);

  const activeLesson = filteredLessons[selectedLessonIndex] || filteredLessons[0] || null;

  // TAB 2: FLASHCARDS STATE
  const [selectedFlashcardCategory, setSelectedFlashcardCategory] = useState<'all' | KgFlashcardCategory>('all');
  const [flashcardIndex, setFlashcardIndex] = useState(0);
  const [isCardFlipped, setIsCardFlipped] = useState(false);

  const availableCategories = useMemo(() => {
    const cats = new Set<KgFlashcardCategory>();
    flashcards.forEach((c) => cats.add(c.category));
    return Array.from(cats);
  }, [flashcards]);

  const filteredFlashcards = useMemo(() => {
    if (selectedFlashcardCategory === 'all') return flashcards;
    return flashcards.filter((c) => c.category === selectedFlashcardCategory);
  }, [flashcards, selectedFlashcardCategory]);

  useEffect(() => {
    setSelectedFlashcardCategory('all');
    setFlashcardIndex(0);
    setIsCardFlipped(false);
  }, [kgClass, activeSubject]);

  useEffect(() => {
    setFlashcardIndex(0);
    setIsCardFlipped(false);
  }, [selectedFlashcardCategory]);

  const activeFlashcard = filteredFlashcards[flashcardIndex] || null;

  const currentSubjectMeta =
    ALL_KG_SUBJECTS.find((s) => s.id === activeSubject) || ALL_KG_SUBJECTS[0];
  const activeAudioLang: KgAudioLang = currentSubjectMeta.audioLang;

  // TAB 3: LISTEN AUDIO STATUS STATE
  const [activeListenId, setActiveListenId] = useState<string | null>(null);
  const [activeCardAudioKey, setActiveCardAudioKey] = useState<string | null>(null);
  const [activeCardAudioStatus, setActiveCardAudioStatus] = useState<'idle' | 'loading' | 'playing'>('idle');
  const [audioNotice, setAudioNotice] = useState<string | null>(null);

  useEffect(() => {
    if (activeAudioLang === 'mr-IN' || activeAudioLang === 'hi-IN') {
      const voiceInfo = kgAudioService.inspectBrowserVoice(activeAudioLang);
      setAudioNotice(voiceInfo.notice || null);
    } else {
      setAudioNotice(null);
    }
  }, [activeAudioLang]);

  const handleFlipFlashcard = () => {
    if (!activeFlashcard) return;
    const nextFlipped = !isCardFlipped;
    setIsCardFlipped(nextFlipped);
    kgAudioService.playCardFlipSound();
    if (nextFlipped) {
      setProgress((prev) =>
        recordKgFlashcardReviewed(prev, activeSubject, activeFlashcard.id, isAdminPreview)
      );
      const cardLang = activeFlashcard.audioLang || activeAudioLang;
      const cardPic = getPictureAssetById(activeFlashcard.pictureId, pictureLibrary);
      void kgAudioService.playPronunciation(activeFlashcard.audioText, {
        lang: cardLang,
        customAudioUrl:
          activeFlashcard.customAudioUrl || resolvePictureAudioForLang(cardPic, cardLang),
        phoneticCue: activeFlashcard.phoneticPronunciation,
        callbacks: {
          onError: (reason) => setAudioNotice(reason),
        },
      });
    }
  };

  const handlePrevFlashcard = () => {
    if (filteredFlashcards.length === 0) return;
    setIsCardFlipped(false);
    setFlashcardIndex((prev) => (prev - 1 + filteredFlashcards.length) % filteredFlashcards.length);
  };

  const handleNextFlashcard = () => {
    if (filteredFlashcards.length === 0) return;
    setIsCardFlipped(false);
    setFlashcardIndex((prev) => (prev + 1) % filteredFlashcards.length);
  };

  // TAB 4: PLAY GAME STATE
  const [selectedGameIndex, setSelectedGameIndex] = useState(0);
  useEffect(() => {
    setSelectedGameIndex(0);
  }, [kgClass, activeSubject]);
  const activeGame = games[selectedGameIndex] || games[0] || null;

  // TAB 5: PRACTICE STATE
  const [practiceChoices, setPracticeChoices] = useState<Record<string, { optionId: string; correct: boolean }>>({});
  useEffect(() => {
    setPracticeChoices({});
  }, [kgClass, activeSubject]);

  // TAB 6: ASSESSMENT STATE
  const [assessmentAnswers, setAssessmentAnswers] = useState<Record<string, string>>({});
  const [assessmentSubmitted, setAssessmentSubmitted] = useState(false);
  useEffect(() => {
    setAssessmentAnswers({});
    setAssessmentSubmitted(false);
  }, [kgClass, activeSubject]);

  const handleSubmitAssessment = () => {
    if (assessmentQuestions.length === 0) return;
    let correctCount = 0;
    for (const q of assessmentQuestions) {
      const picked = assessmentAnswers[q.id];
      const opt = q.options.find((o) => o.id === picked);
      if (opt?.isCorrect) correctCount++;
    }
    setAssessmentSubmitted(true);
    kgAudioService.playCelebrationFanfare();
    setProgress((prev) =>
      recordKgAssessmentScore(
        prev,
        activeSubject,
        correctCount,
        assessmentQuestions.length,
        isAdminPreview
      )
    );
  };

  const subjectCompletedLessons = progress.completedLessonIdsBySubject[activeSubject] || [];
  const subjectReviewedFlashcards = progress.viewedFlashcardIdsBySubject[activeSubject] || [];
  const subjectHeardListen = progress.heardListenIdsBySubject[activeSubject] || [];
  const subjectCompletedGames = progress.completedGameIdsBySubject[activeSubject] || [];
  const subjectCompletedPractice = progress.completedPracticeIdsBySubject[activeSubject] || [];
  const subjectAssessmentBest = progress.assessmentBestScoreBySubject[activeSubject];

  return (
    <div
      data-testid="kg-subject-learning-workspace"
      className="space-y-5"
    >
      {/* TOP BAR: ALL KG SUBJECTS SWITCHER + AGE LEVEL PILL */}
      <div className="bg-white rounded-[2rem] border-4 border-sky-200 p-4 sm:p-5 shadow-md space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-100 to-pink-100 border-2 border-amber-300 flex items-center justify-center text-3xl shrink-0">
              {currentSubjectMeta.emoji}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-950 text-[11px] font-black uppercase">
                  {classDisplay}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-950 text-[11px] font-black">
                  Visual Learning Studio
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-display font-black text-slate-900 mt-0.5">
                {currentSubjectMeta.title} — {classDisplay}
              </h2>
            </div>
          </div>

          {/* All Phase 1 & Phase 2 Subject Switcher Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            {ALL_KG_SUBJECTS.map((subj) => {
              const isSelected = subj.id === activeSubject;
              return (
                <button
                  key={subj.id}
                  type="button"
                  data-testid={`kg-subject-switch-${subj.id}`}
                  onClick={() => setActiveSubject(subj.id)}
                  className={`min-h-[44px] px-3.5 py-2 rounded-2xl text-xs sm:text-sm font-black border-2 flex items-center gap-1.5 transition-all whitespace-nowrap cursor-pointer ${
                    isSelected
                      ? `bg-gradient-to-r ${subj.pillCls} text-white border-white shadow-md scale-[1.02]`
                      : 'bg-slate-50 hover:bg-amber-50 text-slate-800 border-slate-200'
                  }`}
                >
                  <span>{subj.emoji}</span>
                  <span>{subj.title}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 7 CHILD-FRIENDLY TABS (Learn · Flashcards · Listen · Play · Practice · Assessment · Progress) */}
        {activeSubject !== 'rhymes' &&
          activeSubject !== 'stories' &&
          activeSubject !== 'drawing-colouring' &&
          activeSubject !== 'puzzles-games' &&
          activeSubject !== 'revision-hub' &&
          activeSubject !== 'final-assessment' && (
            <div
              role="tablist"
              aria-label="Kindergarten Subject Learning Tabs"
              className="flex items-center gap-2 overflow-x-auto pb-1 pt-1 border-t border-slate-100"
            >
              {WORKSPACE_7_TABS.map((tab) => {
                const Icon = tab.icon;
                const isCurrent = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isCurrent}
                    data-testid={`kg-workspace-tab-${tab.id}`}
                    onClick={() => setActiveTab(tab.id)}
                    className={`min-h-[46px] shrink-0 px-4 py-2 rounded-2xl text-xs sm:text-sm font-black border-2 flex items-center gap-2 transition-all whitespace-nowrap cursor-pointer ${
                      isCurrent
                        ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                        : 'bg-sky-50/70 hover:bg-amber-100/70 text-slate-800 border-sky-200'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          )}
      </div>

      {/* ===================================================================== */}
      {/* DEDICATED STUDIOS: RHYMES, STORIES, DRAWING & COLOURING, PUZZLES      */}
      {/* ===================================================================== */}
      {activeSubject === 'rhymes' && (
        <KgRhymesSectionView
          kgClass={kgClass}
          classDisplayName={classDisplay}
          pictureLibrary={pictureLibrary}
          progress={progress}
          isAdminPreview={isAdminPreview}
          cmsRevision={cmsRevision}
          onProgressChange={setProgress}
        />
      )}

      {activeSubject === 'stories' && (
        <KgPictureStoriesSectionView
          kgClass={kgClass}
          classDisplayName={classDisplay}
          pictureLibrary={pictureLibrary}
          progress={progress}
          isAdminPreview={isAdminPreview}
          cmsRevision={cmsRevision}
          onProgressChange={setProgress}
        />
      )}

      {activeSubject === 'drawing-colouring' && (
        <KgDrawingColouringSectionView
          kgClass={kgClass}
          classDisplayName={classDisplay}
          studentId={studentId}
          studentName={studentName}
          progress={progress}
          isAdminPreview={isAdminPreview}
          canDownloadOrPrint={canDownloadOrPrint}
          cmsRevision={cmsRevision}
          onProgressChange={setProgress}
        />
      )}

      {activeSubject === 'puzzles-games' && (
        <KgPuzzlesGamesSectionView
          kgClass={kgClass}
          classDisplayName={classDisplay}
          pictureLibrary={pictureLibrary}
          progress={progress}
          isAdminPreview={isAdminPreview}
          cmsRevision={cmsRevision}
          onProgressChange={setProgress}
        />
      )}

      {activeSubject === 'revision-hub' && (
        <KgRevisionSectionView
          kgClass={kgClass}
          classDisplayName={classDisplay}
          pictureLibrary={pictureLibrary}
          progress={progress}
          isAdminPreview={isAdminPreview}
          cmsRevision={cmsRevision}
          onProgressChange={setProgress}
          onOpenDrawingStudio={() => setActiveSubject('drawing-colouring')}
        />
      )}

      {activeSubject === 'final-assessment' && (
        <KgFinalAssessmentSectionView
          kgClass={kgClass}
          classDisplayName={classDisplay}
          studentName={studentName}
          pictureLibrary={pictureLibrary}
          progress={progress}
          isAdminPreview={isAdminPreview}
          cmsRevision={cmsRevision}
          onProgressChange={setProgress}
        />
      )}

      {/* ===================================================================== */}
      {/* TAB 1: LEARN (Illustrated Age-Differentiated Lessons)                 */}
      {/* ===================================================================== */}
      {activeSubject !== 'rhymes' &&
        activeSubject !== 'stories' &&
        activeSubject !== 'drawing-colouring' &&
        activeSubject !== 'puzzles-games' &&
        activeSubject !== 'revision-hub' &&
        activeSubject !== 'final-assessment' &&
        activeTab === 'learn' && (
        <div data-testid="kg-panel-learn" className="space-y-5">
          {lessons.length === 0 ? (
            <div className="bg-white rounded-[2rem] border-4 border-amber-200 p-8 text-center space-y-2">
              <p className="text-lg font-display font-black text-slate-900">
                No published lessons in {currentSubjectMeta.title} for {classDisplay} yet.
              </p>
              <p className="text-xs font-bold text-slate-600">
                An administrator can publish new lessons from the KG Content CMS.
              </p>
            </div>
          ) : (
            <>
              {/* Academic Year Term Filter */}
              <div className="flex flex-wrap items-center gap-2">
                {(['All', 'Term 1', 'Term 2', 'Term 3'] as const).map((termOption) => {
                  const termCount =
                    termOption === 'All'
                      ? lessons.length
                      : lessons.filter((l) => (l.term || 'Term 1') === termOption).length;
                  const isTermActive = selectedTerm === termOption;
                  return (
                    <button
                      key={termOption}
                      type="button"
                      onClick={() => setSelectedTerm(termOption)}
                      className={`min-h-[40px] px-3.5 py-1.5 rounded-2xl text-xs font-black border-2 transition-all cursor-pointer ${
                        isTermActive
                          ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-amber-50'
                      }`}
                    >
                      {termOption === 'All' ? 'All Terms' : termOption} ({termCount})
                    </button>
                  );
                })}
              </div>

              {/* Lesson Selector Pills */}
              <div className="flex flex-wrap items-center gap-2.5">
                {filteredLessons.map((les, idx) => {
                  const isCurrent = idx === selectedLessonIndex;
                  const isDone = subjectCompletedLessons.includes(les.id);
                  const termTag = les.term || 'Term 1';
                  return (
                    <button
                      key={les.id}
                      type="button"
                      onClick={() => {
                        setSelectedLessonIndex(idx);
                        setRevealedQaMap({});
                      }}
                      className={`min-h-[48px] px-4 py-2 rounded-2xl text-xs sm:text-sm font-black border-2 flex items-center gap-2 transition-all cursor-pointer ${
                        isCurrent
                          ? 'bg-indigo-600 text-white border-indigo-700 shadow-md'
                          : 'bg-white hover:bg-sky-50 text-slate-800 border-slate-200'
                      }`}
                    >
                      <span className="text-lg">{les.heroEmoji}</span>
                      <span>
                        Ch {idx + 1}: {les.title}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                          isCurrent ? 'bg-white/20 text-white' : 'bg-amber-100 text-amber-900'
                        }`}
                      >
                        {termTag}
                      </span>
                      {isDone && (
                        <CheckCircle2
                          className={`w-4 h-4 ${isCurrent ? 'text-yellow-300' : 'text-emerald-600'}`}
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              {activeLesson && (
                <div className="bg-white rounded-[2rem] border-4 border-amber-300 shadow-lg overflow-hidden">
                  {/* Lesson Banner */}
                  <div className="bg-gradient-to-r from-sky-500 via-indigo-500 to-purple-500 p-5 sm:p-7 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <KgPictureAssetView
                        asset={getPictureAssetById(activeLesson.heroPictureId, pictureLibrary)}
                        size="sm"
                      />
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="px-2.5 py-0.5 rounded-full bg-white/20 text-white text-[11px] font-black uppercase">
                            {classDisplay} • {currentSubjectMeta.title}
                          </span>
                          <span className="px-2.5 py-0.5 rounded-full bg-yellow-300/95 text-slate-950 text-[11px] font-black">
                            {activeLesson.term || 'Term 1'}
                            {activeLesson.monthUnit ? ` • ${activeLesson.monthUnit}` : ''}
                          </span>
                        </div>
                        <h3 className="text-xl sm:text-3xl font-display font-black mt-1">
                          {activeLesson.title}
                        </h3>
                        <p className="text-xs sm:text-sm font-bold text-white/90">
                          {activeLesson.subtitle}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          const lessonKey = `lesson-banner-${activeLesson.id}`;
                          setAudioNotice(null);
                          setActiveCardAudioKey(lessonKey);
                          setActiveCardAudioStatus('loading');
                          void kgAudioService.playPronunciation(activeLesson.audioNarration, {
                            lang: activeLesson.audioLang || activeAudioLang,
                            customAudioUrl: activeLesson.customAudioUrl,
                            callbacks: {
                              onPlaying: () => {
                                setActiveCardAudioKey(lessonKey);
                                setActiveCardAudioStatus('playing');
                              },
                              onComplete: () => {
                                setActiveCardAudioKey((prev) => (prev === lessonKey ? null : prev));
                                setActiveCardAudioStatus('idle');
                              },
                              onError: (reason) => {
                                setActiveCardAudioKey((prev) => (prev === lessonKey ? null : prev));
                                setActiveCardAudioStatus('idle');
                                setAudioNotice(reason);
                              },
                            },
                          });
                        }}
                        className="min-h-[48px] px-4 py-2 rounded-2xl bg-yellow-300 hover:bg-yellow-200 text-slate-950 font-black text-xs sm:text-sm flex items-center gap-1.5 shadow-[0_3px_0_#ca8a04] cursor-pointer"
                      >
                        <Volume2 className="w-5 h-5" />
                        <span>
                          {activeCardAudioKey === `lesson-banner-${activeLesson.id}` && activeCardAudioStatus === 'loading'
                            ? 'Loading Audio...'
                            : activeCardAudioKey === `lesson-banner-${activeLesson.id}` && activeCardAudioStatus === 'playing'
                            ? 'Playing Lesson...'
                            : 'Listen to Lesson'}
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* Picture Cards Grid */}
                  <div className="p-5 sm:p-7 space-y-5">
                    {audioNotice && (
                      <div className="px-4 py-2.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs font-bold text-amber-950">
                        {audioNotice}
                      </div>
                    )}

                    <div className="px-4 py-3 rounded-2xl bg-amber-50 border border-amber-200 text-xs sm:text-sm font-extrabold text-amber-950">
                      🎯 Learning Goal: {activeLesson.objective} — Tap any picture card to hear it!
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {activeLesson.cards.map((card, cIdx) => {
                        const cardKey = `${activeLesson.id}-card-${cIdx}`;
                        const cardPic = getPictureAssetById(card.pictureId, pictureLibrary);
                        const cardLang = card.audioLang || activeLesson.audioLang || activeAudioLang;
                        const isCardActive = activeCardAudioKey === cardKey && activeCardAudioStatus !== 'idle';
                        return (
                          <button
                            key={cardKey}
                            type="button"
                            onClick={() => {
                              setAudioNotice(null);
                              setActiveCardAudioKey(cardKey);
                              setActiveCardAudioStatus('loading');
                              void kgAudioService.playPronunciation(card.audioText, {
                                lang: cardLang,
                                customAudioUrl: resolvePictureAudioForLang(cardPic, cardLang),
                                phoneticCue: card.phoneticHint,
                                callbacks: {
                                  onPlaying: () => {
                                    setActiveCardAudioKey(cardKey);
                                    setActiveCardAudioStatus('playing');
                                  },
                                  onComplete: () => {
                                    setActiveCardAudioKey((prev) => (prev === cardKey ? null : prev));
                                    setActiveCardAudioStatus('idle');
                                  },
                                  onError: (reason) => {
                                    setActiveCardAudioKey((prev) => (prev === cardKey ? null : prev));
                                    setActiveCardAudioStatus('idle');
                                    setAudioNotice(reason);
                                  },
                                },
                              });
                            }}
                            className={`group p-4 rounded-3xl bg-gradient-to-b from-white to-sky-50/70 border-2 shadow-xs hover:shadow-md flex flex-col items-center text-center gap-3 transition-all cursor-pointer ${
                              isCardActive
                                ? 'border-indigo-500 ring-2 ring-indigo-300 shadow-md'
                                : 'border-sky-200 hover:border-indigo-400'
                            }`}
                          >
                            <KgPictureAssetView
                              asset={cardPic}
                              count={card.countingQuantity}
                              size="md"
                            />
                            <div className="space-y-0.5">
                              <div className="text-lg sm:text-xl font-display font-black text-slate-900">
                                {card.label}
                              </div>
                              {card.subLabel && (
                                <div className="text-xs font-bold text-slate-600">
                                  {card.subLabel}
                                </div>
                              )}
                              {card.phoneticHint && (
                                <div className="text-[11px] font-bold text-indigo-700">
                                  🗣️ {card.phoneticHint}
                                </div>
                              )}
                            </div>
                            <span
                              className={`px-3 py-1 rounded-full text-[11px] font-black inline-flex items-center gap-1 transition-colors ${
                                isCardActive
                                  ? 'bg-indigo-600 text-white'
                                  : 'bg-indigo-100 group-hover:bg-indigo-600 group-hover:text-white text-indigo-950'
                              }`}
                            >
                              <Volume2 className="w-3.5 h-3.5" />
                              <span>
                                {activeCardAudioKey === cardKey && activeCardAudioStatus === 'loading'
                                  ? 'Loading...'
                                  : activeCardAudioKey === cardKey && activeCardAudioStatus === 'playing'
                                  ? 'Playing...'
                                  : 'Tap to Hear'}
                              </span>
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Complete 12-Part Chapter Teaching Guide, Worksheet & Quick Q&A */}
                    {activeLesson.teachingGuide && (
                      <div className="rounded-3xl border-2 border-indigo-200 bg-indigo-50/40 overflow-hidden">
                        <div className="px-4 sm:px-5 py-3.5 bg-indigo-100/70 border-b border-indigo-200 flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <BookOpen className="w-5 h-5 text-indigo-700" />
                            <h4 className="text-sm sm:text-base font-display font-black text-indigo-950">
                              Teacher &amp; Parent Chapter Teaching Guide + Worksheet
                            </h4>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                void kgAudioService.playPronunciation(
                                  `${activeLesson.teachingGuide?.introduction || ''} ${activeLesson.teachingGuide?.teachingExplanation || ''}`,
                                  {
                                    lang: activeLesson.audioLang || activeAudioLang,
                                    callbacks: { onError: (reason) => setAudioNotice(reason) },
                                  }
                                )
                              }
                              className="px-3 py-1.5 rounded-xl bg-white hover:bg-indigo-600 hover:text-white text-indigo-900 border border-indigo-300 text-xs font-black inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                            >
                              <Volume2 className="w-3.5 h-3.5" />
                              <span>Listen Guide</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setShowTeachingGuide((prev) => !prev)}
                              className="px-3 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-black cursor-pointer"
                            >
                              {showTeachingGuide ? 'Hide Guide' : 'Show Guide'}
                            </button>
                          </div>
                        </div>

                        {showTeachingGuide && (
                          <div className="p-4 sm:p-5 space-y-4 text-xs sm:text-sm text-slate-800">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div className="p-4 rounded-2xl bg-white border border-indigo-100 space-y-2">
                                <h5 className="font-black text-indigo-950">
                                  1. Chapter Introduction &amp; Learning Objectives
                                </h5>
                                <p className="font-semibold text-slate-700 leading-relaxed">
                                  {activeLesson.teachingGuide.introduction}
                                </p>
                                <ul className="list-disc pl-5 space-y-1 text-slate-700 font-semibold">
                                  {activeLesson.teachingGuide.learningObjectives.map((obj, idx) => (
                                    <li key={idx}>{obj}</li>
                                  ))}
                                </ul>
                              </div>

                              <div className="p-4 rounded-2xl bg-white border border-sky-100 space-y-2">
                                <h5 className="font-black text-sky-950">
                                  2. Step-by-Step Teaching Explanation
                                </h5>
                                <p className="font-semibold text-slate-700 leading-relaxed">
                                  {activeLesson.teachingGuide.teachingExplanation}
                                </p>
                                <div className="pt-1">
                                  <span className="font-black text-sky-900">Key Concepts:</span>
                                  <div className="flex flex-wrap gap-1.5 mt-1.5">
                                    {activeLesson.teachingGuide.keyConcepts.map((kc, idx) => (
                                      <span
                                        key={idx}
                                        className="px-2.5 py-1 rounded-xl bg-sky-50 border border-sky-200 text-sky-950 text-xs font-bold"
                                      >
                                        {kc}
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                              <div className="p-3.5 rounded-2xl bg-white border border-emerald-100 space-y-1.5">
                                <h5 className="font-black text-emerald-900">
                                  3. Everyday Life Examples
                                </h5>
                                <ul className="list-disc pl-4 space-y-1 text-slate-700 font-semibold text-xs">
                                  {activeLesson.teachingGuide.everydayExamples.map((ex, idx) => (
                                    <li key={idx}>{ex}</li>
                                  ))}
                                </ul>
                              </div>
                              <div className="p-3.5 rounded-2xl bg-white border border-amber-100 space-y-1.5">
                                <h5 className="font-black text-amber-950">
                                  4. Guided Parent / Teacher Activities
                                </h5>
                                <ul className="list-disc pl-4 space-y-1 text-slate-700 font-semibold text-xs">
                                  {activeLesson.teachingGuide.teacherGuidedActivities.map((act, idx) => (
                                    <li key={idx}>{act}</li>
                                  ))}
                                </ul>
                              </div>
                              <div className="p-3.5 rounded-2xl bg-white border border-purple-100 space-y-1.5">
                                <h5 className="font-black text-purple-950">
                                  5. Independent Practice &amp; Revision
                                </h5>
                                <ul className="list-disc pl-4 space-y-1 text-slate-700 font-semibold text-xs">
                                  {activeLesson.teachingGuide.independentExercises.map((ex, idx) => (
                                    <li key={idx}>{ex}</li>
                                  ))}
                                  {activeLesson.teachingGuide.revisionPoints.map((rp, idx) => (
                                    <li key={`rp-${idx}`} className="text-purple-900">
                                      ★ {rp}
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            </div>

                            {/* Structured Practice Worksheet */}
                            <div className="p-4 rounded-2xl bg-amber-50/90 border border-amber-200 space-y-2">
                              <h5 className="font-black text-amber-950">
                                📝 {activeLesson.teachingGuide.worksheet.title}
                              </h5>
                              <p className="text-xs font-semibold text-amber-900">
                                {activeLesson.teachingGuide.worksheet.instructions}
                              </p>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                {activeLesson.teachingGuide.worksheet.items.map((itemText, idx) => (
                                  <div
                                    key={idx}
                                    className="p-3 rounded-xl bg-white border border-amber-200/80"
                                  >
                                    <div className="font-black text-slate-900 text-xs">
                                      Task {idx + 1}
                                    </div>
                                    <div className="text-xs font-semibold text-slate-700 mt-0.5">
                                      {itemText}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>

                            {/* Interactive Oral / Quick Q&A Check */}
                            <div className="p-4 rounded-2xl bg-white border border-indigo-200 space-y-2.5">
                              <h5 className="font-black text-indigo-950">
                                💬 Quick Check Questions &amp; Answers
                              </h5>
                              <div className="space-y-2">
                                {activeLesson.teachingGuide.assessmentChecks.map((qa, idx) => {
                                  const qaKey = `${activeLesson.id}-qa-${idx}`;
                                  const isRevealed = Boolean(revealedQaMap[qaKey]);
                                  return (
                                    <div
                                      key={qaKey}
                                      className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                                    >
                                      <div className="space-y-1">
                                        <div className="font-black text-slate-900 text-xs sm:text-sm">
                                          Q{idx + 1}: {qa.question}
                                        </div>
                                        {qa.oralPrompt && (
                                          <div className="text-[11px] font-bold text-indigo-700">
                                            🗣️ Tip: {qa.oralPrompt}
                                          </div>
                                        )}
                                        {isRevealed && (
                                          <div className="text-xs font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200 inline-block">
                                            Answer: {qa.answer}
                                          </div>
                                        )}
                                      </div>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          setRevealedQaMap((prev) => ({
                                            ...prev,
                                            [qaKey]: !prev[qaKey],
                                          }))
                                        }
                                        className="shrink-0 px-3 py-1.5 rounded-xl bg-indigo-100 hover:bg-indigo-200 text-indigo-950 text-xs font-black cursor-pointer"
                                      >
                                        {isRevealed ? 'Hide Answer' : 'Show Answer'}
                                      </button>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Explicit Manual Lesson Completion Control (Never falsely auto-marked) */}
                    <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100">
                      <p className="text-xs font-bold text-slate-600">
                        Finished exploring all pictures in this lesson?
                      </p>
                      <button
                        type="button"
                        data-testid={`kg-complete-lesson-btn-${activeLesson.id}`}
                        onClick={() => {
                          kgAudioService.playCelebrationFanfare();
                          setProgress((prev) =>
                            recordKgLessonCompleted(
                              prev,
                              activeSubject,
                              activeLesson.id,
                              isAdminPreview
                            )
                          );
                        }}
                        className={`min-h-[48px] px-5 py-2.5 rounded-2xl font-black text-xs sm:text-sm flex items-center gap-2 transition-all cursor-pointer ${
                          subjectCompletedLessons.includes(activeLesson.id)
                            ? 'bg-emerald-100 text-emerald-950 border-2 border-emerald-400'
                            : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-[0_4px_0_#047857] active:translate-y-0.5'
                        }`}
                      >
                        <CheckCircle2 className="w-5 h-5" />
                        <span>
                          {subjectCompletedLessons.includes(activeLesson.id)
                            ? 'Lesson Completed ★'
                            : 'I Learned This Lesson ⭐'}
                        </span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 2: FLASHCARDS (Interactive Flip Deck + Audio + Next/Prev)         */}
      {/* ===================================================================== */}
      {activeSubject !== 'rhymes' &&
        activeSubject !== 'stories' &&
        activeSubject !== 'drawing-colouring' &&
        activeSubject !== 'puzzles-games' &&
        activeSubject !== 'revision-hub' &&
        activeSubject !== 'final-assessment' &&
        activeTab === 'flashcards' && (
        <div data-testid="kg-panel-flashcards" className="space-y-5">
          {/* Category Filter Chips */}
          {availableCategories.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedFlashcardCategory('all')}
                className={`min-h-[42px] px-4 py-1.5 rounded-2xl text-xs font-black border-2 cursor-pointer transition-all ${
                  selectedFlashcardCategory === 'all'
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-amber-50'
                }`}
              >
                All Cards ({flashcards.length})
              </button>
              {availableCategories.map((cat) => {
                const count = flashcards.filter((c) => c.category === cat).length;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedFlashcardCategory(cat)}
                    className={`min-h-[42px] px-4 py-1.5 rounded-2xl text-xs font-black border-2 cursor-pointer transition-all ${
                      selectedFlashcardCategory === cat
                        ? 'bg-indigo-600 text-white border-indigo-700'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-sky-50'
                    }`}
                  >
                    {CATEGORY_LABELS[cat]} ({count})
                  </button>
                );
              })}
            </div>
          )}

          {!activeFlashcard ? (
            <div className="bg-white rounded-[2rem] border-4 border-amber-200 p-8 text-center">
              <p className="text-lg font-display font-black text-slate-900">
                No published flashcards in this category yet.
              </p>
            </div>
          ) : (
            <div className="max-w-2xl mx-auto space-y-4">
              {/* Simple Child Instruction + Card Counter */}
              <div className="flex flex-wrap items-center justify-between gap-2 px-2">
                <span className="px-3 py-1 rounded-full bg-purple-100 text-purple-950 text-xs font-black border border-purple-200">
                  {activeFlashcard.deckTitle}
                </span>
                <span className="text-xs font-black text-slate-700">
                  Card {flashcardIndex + 1} of {filteredFlashcards.length} •{' '}
                  {subjectReviewedFlashcards.length} Flipped
                </span>
              </div>

              <div className="px-4 py-2.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs sm:text-sm font-extrabold text-amber-950 text-center">
                💡 {activeFlashcard.instruction}
              </div>

              {/* 3D Flip Flashcard Surface */}
              <div className="kg-flip-perspective">
                <div
                  role="button"
                  tabIndex={0}
                  data-testid="kg-flashcard-flip-surface"
                  onClick={handleFlipFlashcard}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleFlipFlashcard();
                    }
                  }}
                  aria-label="Flip flashcard to reveal answer"
                  className={`kg-flip-inner min-h-[380px] sm:min-h-[410px] cursor-pointer ${
                    isCardFlipped ? 'is-flipped' : ''
                  }`}
                >
                  {/* FRONT FACE */}
                  <div className="kg-flip-face absolute inset-0 bg-gradient-to-br from-white via-sky-50 to-amber-50 rounded-[2.25rem] border-4 border-sky-400 shadow-xl p-6 sm:p-8 flex flex-col items-center justify-between text-center">
                    <div className="w-full flex items-center justify-between">
                      <span className="px-3 py-1 rounded-full bg-sky-100 text-sky-950 text-[11px] font-black uppercase">
                        Front Side
                      </span>
                      <span className="px-3 py-1 rounded-full bg-amber-200 text-amber-950 text-[11px] font-black">
                        Tap Card to Flip ↻
                      </span>
                    </div>

                    <div className="flex flex-col items-center gap-4 my-2">
                      {(activeFlashcard.pictureId || activeFlashcard.customImageUrl) && (
                        <KgPictureAssetView
                          asset={getPictureAssetById(activeFlashcard.pictureId, pictureLibrary)}
                          customImageUrl={activeFlashcard.customImageUrl}
                          count={activeFlashcard.countingQuantity}
                          size={activeFlashcard.countingQuantity && activeFlashcard.countingQuantity > 1 ? 'xl' : 'lg'}
                        />
                      )}

                      <div className="text-4xl sm:text-6xl font-display font-black text-slate-900 tracking-tight">
                        {activeFlashcard.frontPrimary}
                      </div>

                      {activeFlashcard.frontSecondary && (
                        <p className="text-sm sm:text-base font-bold text-slate-600">
                          {activeFlashcard.frontSecondary}
                        </p>
                      )}
                    </div>

                    <span className="text-xs font-black text-indigo-700">
                      👆 Tap anywhere on this card to reveal the answer!
                    </span>
                  </div>

                  {/* BACK FACE (REVEALED ANSWER) */}
                  <div className="kg-flip-face kg-flip-face-back absolute inset-0 bg-gradient-to-br from-emerald-50 via-yellow-50 to-pink-50 rounded-[2.25rem] border-4 border-emerald-400 shadow-xl p-6 sm:p-8 flex flex-col items-center justify-between text-center">
                    <div className="w-full flex items-center justify-between">
                      <span className="px-3 py-1 rounded-full bg-emerald-600 text-white text-[11px] font-black uppercase">
                        Answer Revealed ★
                      </span>
                      <span className="px-3 py-1 rounded-full bg-white border border-emerald-300 text-emerald-950 text-[11px] font-black">
                        Tap to Flip Back ↺
                      </span>
                    </div>

                    <div className="flex flex-col items-center gap-3 my-2">
                      {(activeFlashcard.pictureId || activeFlashcard.customImageUrl) && (
                        <KgPictureAssetView
                          asset={getPictureAssetById(activeFlashcard.pictureId, pictureLibrary)}
                          customImageUrl={activeFlashcard.customImageUrl}
                          count={activeFlashcard.countingQuantity}
                          size="md"
                        />
                      )}
                      <div className="text-3xl sm:text-5xl font-display font-black text-emerald-950">
                        {activeFlashcard.backTitle}
                      </div>
                      <p className="text-sm sm:text-lg font-extrabold text-slate-700 max-w-md">
                        {activeFlashcard.backSubtitle}
                      </p>
                      {activeFlashcard.phoneticPronunciation && (
                        <p className="text-xs sm:text-sm font-black text-indigo-700">
                          🗣️ {activeFlashcard.phoneticPronunciation}
                        </p>
                      )}
                    </div>

                    <span className="text-xs font-black text-emerald-700">
                      🌟 Great job! Use Next or Listen below!
                    </span>
                  </div>
                </div>
              </div>

              {audioNotice && (
                <div className="px-4 py-2.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs font-bold text-amber-950 text-center">
                  {audioNotice}
                </div>
              )}

              {/* Large Child-Friendly Flashcard Controls */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                <button
                  type="button"
                  data-testid="kg-flashcard-prev-btn"
                  onClick={handlePrevFlashcard}
                  className="min-h-[54px] px-4 py-2.5 rounded-2xl bg-white hover:bg-slate-50 text-slate-900 border-2 border-slate-300 font-black text-sm flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                  <span>Previous</span>
                </button>

                <button
                  type="button"
                  data-testid="kg-flashcard-listen-btn"
                  onClick={() => {
                    const cardLang = activeFlashcard.audioLang || activeAudioLang;
                    const cardPic = getPictureAssetById(activeFlashcard.pictureId, pictureLibrary);
                    void kgAudioService.playPronunciation(activeFlashcard.audioText, {
                      lang: cardLang,
                      customAudioUrl:
                        activeFlashcard.customAudioUrl ||
                        resolvePictureAudioForLang(cardPic, cardLang),
                      phoneticCue: activeFlashcard.phoneticPronunciation,
                      callbacks: { onError: (reason) => setAudioNotice(reason) },
                    });
                  }}
                  className="min-h-[54px] px-4 py-2.5 rounded-2xl bg-yellow-300 hover:bg-yellow-200 text-slate-950 border-2 border-yellow-500 font-black text-sm flex items-center justify-center gap-1.5 shadow-[0_3px_0_#ca8a04] cursor-pointer"
                >
                  <Volume2 className="w-5 h-5" />
                  <span>Listen</span>
                </button>

                <button
                  type="button"
                  onClick={handleFlipFlashcard}
                  className="min-h-[54px] px-4 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-sm flex items-center justify-center gap-1.5 shadow-[0_3px_0_#312e81] cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>{isCardFlipped ? 'Show Front' : 'Reveal Answer'}</span>
                </button>

                <button
                  type="button"
                  data-testid="kg-flashcard-next-btn"
                  onClick={handleNextFlashcard}
                  className="min-h-[54px] px-4 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm flex items-center justify-center gap-1.5 shadow-[0_3px_0_#047857] cursor-pointer"
                >
                  <span>Next</span>
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 3: LISTEN (Audio Soundboard with Replay & Progress)               */}
      {/* ===================================================================== */}
      {activeSubject !== 'rhymes' &&
        activeSubject !== 'stories' &&
        activeSubject !== 'drawing-colouring' &&
        activeSubject !== 'puzzles-games' &&
        activeSubject !== 'revision-hub' &&
        activeSubject !== 'final-assessment' &&
        activeTab === 'listen' && (
        <div data-testid="kg-panel-listen" className="bg-white rounded-[2rem] border-4 border-violet-200 p-5 sm:p-7 shadow-lg space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h3 className="text-xl sm:text-2xl font-display font-black text-slate-900">
                Tap &amp; Listen Soundboard — {classDisplay}
              </h3>
              <p className="text-xs sm:text-sm font-bold text-slate-600">
                Tap any card to hear clear voice pronunciation, phonetic sound, and example words!
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                if (activeListenId) {
                  const found = listenItems.find((i) => i.id === activeListenId);
                  if (found) {
                    const lang = found.audioLang || activeAudioLang;
                    const pic = getPictureAssetById(found.pictureId, pictureLibrary);
                    void kgAudioService.playPronunciation(found.audioText, {
                      lang,
                      customAudioUrl: resolvePictureAudioForLang(pic, lang),
                      phoneticCue: found.phoneticHint,
                      callbacks: { onError: (reason) => setAudioNotice(reason) },
                    });
                    return;
                  }
                }
                if (kgAudioService.getLastPlaybackSummary()) {
                  void kgAudioService.replayLast({
                    onError: (reason) => setAudioNotice(reason),
                  });
                } else if (listenItems[0]) {
                  const first = listenItems[0];
                  const lang = first.audioLang || activeAudioLang;
                  const pic = getPictureAssetById(first.pictureId, pictureLibrary);
                  setActiveListenId(first.id);
                  void kgAudioService.playPronunciation(first.audioText, {
                    lang,
                    customAudioUrl: resolvePictureAudioForLang(pic, lang),
                    phoneticCue: first.phoneticHint,
                    callbacks: { onError: (reason) => setAudioNotice(reason) },
                  });
                }
              }}
              className="min-h-[46px] px-4 py-2 rounded-2xl bg-violet-600 hover:bg-violet-700 text-white font-black text-xs sm:text-sm flex items-center gap-2 shrink-0 cursor-pointer"
            >
              <Volume2 className="w-4 h-4" />
              <span>Replay Last Sound</span>
            </button>
          </div>

          {audioNotice && (
            <div className="px-4 py-2.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs font-bold text-amber-950">
              {audioNotice}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {listenItems.map((item) => {
              const pic = getPictureAssetById(item.pictureId, pictureLibrary);
              const isPlaying = activeListenId === item.id;
              const isHeard = subjectHeardListen.includes(item.id);
              const itemLang = item.audioLang || activeAudioLang;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveListenId(item.id);
                    setProgress((prev) =>
                      recordKgListenItemHeard(prev, activeSubject, item.id, isAdminPreview)
                    );
                    void kgAudioService.playPronunciation(item.audioText, {
                      lang: itemLang,
                      customAudioUrl: resolvePictureAudioForLang(pic, itemLang),
                      phoneticCue: item.phoneticHint,
                      callbacks: {
                        onError: (reason) => setAudioNotice(reason),
                      },
                    });
                  }}
                  className={`p-4 rounded-3xl border-3 text-left flex items-center gap-4 transition-all cursor-pointer ${
                    isPlaying
                      ? 'bg-amber-50 border-amber-400 shadow-md scale-[1.01]'
                      : isHeard
                        ? 'bg-emerald-50/50 border-emerald-200 hover:border-violet-400'
                        : 'bg-slate-50/60 border-slate-200 hover:border-violet-400'
                  }`}
                >
                  <KgPictureAssetView
                    asset={pic}
                    count={item.countingQuantity}
                    size="sm"
                  />
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-2xl font-display font-black text-slate-900">
                        {item.displayToken}
                      </span>
                      <span className="w-9 h-9 rounded-full bg-violet-100 text-violet-800 flex items-center justify-center shrink-0">
                        <Volume2 className="w-4 h-4" />
                      </span>
                    </div>
                    <div className="text-sm font-black text-slate-800 truncate">{item.title}</div>
                    <div className="text-xs font-bold text-slate-600">{item.phoneticHint}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 4: PLAY (Interactive Visual Games)                                */}
      {/* ===================================================================== */}
      {activeSubject !== 'rhymes' &&
        activeSubject !== 'stories' &&
        activeSubject !== 'drawing-colouring' &&
        activeSubject !== 'puzzles-games' &&
        activeSubject !== 'revision-hub' &&
        activeSubject !== 'final-assessment' &&
        activeTab === 'play' && (
        <div data-testid="kg-panel-play" className="space-y-4">
          <div className="flex flex-wrap items-center gap-2.5">
            {games.map((g, idx) => {
              const isCurrent = idx === selectedGameIndex;
              const isWon = subjectCompletedGames.includes(g.id);
              return (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setSelectedGameIndex(idx)}
                  className={`min-h-[46px] px-4 py-2 rounded-2xl text-xs sm:text-sm font-black border-2 flex items-center gap-2 transition-all cursor-pointer ${
                    isCurrent
                      ? 'bg-indigo-600 text-white border-indigo-700 shadow-sm'
                      : 'bg-white hover:bg-indigo-50 text-slate-800 border-slate-200'
                  }`}
                >
                  <Gamepad2 className="w-4 h-4" />
                  <span>{g.title}</span>
                  {isWon && (
                    <CheckCircle2
                      className={`w-4 h-4 ${isCurrent ? 'text-yellow-300' : 'text-emerald-600'}`}
                    />
                  )}
                </button>
              );
            })}
          </div>

          {activeGame && (
            <KgInteractiveGameRunner
              game={activeGame}
              pictureLibrary={pictureLibrary}
              isAlreadyCompleted={subjectCompletedGames.includes(activeGame.id)}
              onGameCompleted={(gameId) =>
                setProgress((prev) =>
                  recordKgGameCompleted(prev, activeSubject, gameId, isAdminPreview)
                )
              }
            />
          )}
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 5: PRACTICE (Picture-Based Interactive Practice Exercises)        */}
      {/* ===================================================================== */}
      {activeSubject !== 'rhymes' &&
        activeSubject !== 'stories' &&
        activeSubject !== 'drawing-colouring' &&
        activeSubject !== 'puzzles-games' &&
        activeSubject !== 'revision-hub' &&
        activeSubject !== 'final-assessment' &&
        activeTab === 'practice' && (
        <div data-testid="kg-panel-practice" className="space-y-5">
          {practiceQuestions.map((pq, idx) => {
            const picked = practiceChoices[pq.id];
            const promptPic = getPictureAssetById(pq.promptPictureId, pictureLibrary);
            const isCompleted = subjectCompletedPractice.includes(pq.id);

            return (
              <div
                key={pq.id}
                className="bg-white rounded-[2rem] border-4 border-emerald-200 p-5 sm:p-7 shadow-md space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-950 text-xs font-black">
                    Practice {idx + 1} • {classDisplay}
                  </span>
                  {isCompleted && (
                    <span className="px-3 py-1 rounded-full bg-yellow-200 text-slate-950 text-xs font-black inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                      <span>Completed</span>
                    </span>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <h3 className="text-lg sm:text-2xl font-display font-black text-slate-900">
                    {pq.prompt}
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      void kgAudioService.playPronunciation(pq.audioText, {
                        lang: pq.audioLang || activeAudioLang,
                        callbacks: { onError: (reason) => setAudioNotice(reason) },
                      })
                    }
                    className="min-h-[44px] px-4 py-2 rounded-2xl bg-yellow-300 hover:bg-yellow-200 text-slate-950 font-black text-xs border-2 border-yellow-500 flex items-center gap-1.5 self-start cursor-pointer"
                  >
                    <Volume2 className="w-4 h-4" />
                    <span>Listen</span>
                  </button>
                </div>

                {promptPic && (
                  <div className="flex justify-center py-2">
                    <KgPictureAssetView
                      asset={promptPic}
                      count={pq.promptCount}
                      size="lg"
                    />
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  {pq.options.map((opt) => {
                    const optPic = getPictureAssetById(opt.pictureId, pictureLibrary);
                    const isSelected = picked?.optionId === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setPracticeChoices((prev) => ({
                            ...prev,
                            [pq.id]: { optionId: opt.id, correct: opt.isCorrect },
                          }));
                          if (opt.isCorrect) {
                            kgAudioService.playSuccessChime();
                            setProgress((prev) =>
                              recordKgPracticeCompleted(prev, activeSubject, pq.id, isAdminPreview)
                            );
                          } else {
                            kgAudioService.playTryAgainTone();
                          }
                        }}
                        className={`min-h-[96px] p-4 rounded-3xl border-3 flex flex-col items-center justify-center gap-2 transition-all cursor-pointer ${
                          isSelected && opt.isCorrect
                            ? 'bg-emerald-50 border-emerald-500 shadow-sm'
                            : isSelected && !opt.isCorrect
                              ? 'bg-amber-50 border-amber-400'
                              : 'bg-slate-50/70 border-slate-200 hover:border-emerald-400'
                        }`}
                      >
                        {optPic && (
                          <KgPictureAssetView
                            asset={optPic}
                            count={opt.countingQuantity}
                            size="sm"
                          />
                        )}
                        <span className="text-lg font-display font-black text-slate-900">
                          {opt.label}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {picked && (
                  <div
                    className={`p-3.5 rounded-2xl border-2 text-xs sm:text-sm font-black ${
                      picked.correct
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                        : 'bg-amber-50 border-amber-300 text-amber-950'
                    }`}
                  >
                    {picked.correct
                      ? `🌟 ${pq.encouragement}`
                      : '😊 Good try! Tap Listen and pick another picture.'}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 6: ASSESSMENT (Age-Appropriate Visual Quiz)                       */}
      {/* ===================================================================== */}
      {activeSubject !== 'rhymes' &&
        activeSubject !== 'stories' &&
        activeSubject !== 'drawing-colouring' &&
        activeSubject !== 'puzzles-games' &&
        activeSubject !== 'revision-hub' &&
        activeSubject !== 'final-assessment' &&
        activeTab === 'assessment' && (
        <div data-testid="kg-panel-assessment" className="bg-white rounded-[2rem] border-4 border-rose-200 p-5 sm:p-7 shadow-lg space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h3 className="text-xl sm:text-2xl font-display font-black text-slate-900">
                {classDisplay} Visual Assessment — {currentSubjectMeta.title}
              </h3>
              <p className="text-xs sm:text-sm font-bold text-slate-600">
                Choose the best picture or answer for each question, then tap Check My Stars!
              </p>
            </div>
            {subjectAssessmentBest && (
              <span className="px-3.5 py-1.5 rounded-full bg-amber-100 text-amber-950 border border-amber-300 text-xs font-black">
                Best Score: {subjectAssessmentBest.correct}/{subjectAssessmentBest.total} ({subjectAssessmentBest.percent}%)
              </span>
            )}
          </div>

          <div className="space-y-5">
            {assessmentQuestions.map((aq, idx) => {
              const selectedOptId = assessmentAnswers[aq.id];
              const promptPic = getPictureAssetById(aq.promptPictureId, pictureLibrary);
              return (
                <div
                  key={aq.id}
                  className="p-4 sm:p-5 rounded-3xl bg-slate-50/70 border-2 border-slate-200 space-y-4"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm sm:text-base font-display font-black text-slate-900">
                      Q{idx + 1}. {aq.prompt}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        void kgAudioService.playPronunciation(aq.audioText, {
                          lang: aq.audioLang || activeAudioLang,
                          callbacks: { onError: (reason) => setAudioNotice(reason) },
                        })
                      }
                      className="min-h-[40px] px-3 py-1.5 rounded-xl bg-yellow-300 text-slate-950 text-xs font-black flex items-center gap-1 shrink-0 cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>Hear</span>
                    </button>
                  </div>

                  {promptPic && (
                    <div className="flex justify-center">
                      <KgPictureAssetView asset={promptPic} count={aq.promptCount} size="md" />
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {aq.options.map((opt) => {
                      const optPic = getPictureAssetById(opt.pictureId, pictureLibrary);
                      const isPicked = selectedOptId === opt.id;
                      let cardCls = 'bg-white border-slate-200 hover:border-indigo-400';
                      if (assessmentSubmitted) {
                        if (opt.isCorrect) cardCls = 'bg-emerald-50 border-emerald-500';
                        else if (isPicked) cardCls = 'bg-amber-50 border-amber-400';
                      } else if (isPicked) {
                        cardCls = 'bg-indigo-50 border-indigo-500 shadow-xs';
                      }

                      return (
                        <button
                          key={opt.id}
                          type="button"
                          disabled={assessmentSubmitted}
                          onClick={() =>
                            setAssessmentAnswers((prev) => ({ ...prev, [aq.id]: opt.id }))
                          }
                          className={`min-h-[90px] p-3.5 rounded-2xl border-3 flex flex-col items-center justify-center gap-2 transition-all cursor-pointer ${cardCls}`}
                        >
                          {optPic && (
                            <KgPictureAssetView
                              asset={optPic}
                              count={opt.countingQuantity}
                              size="xs"
                            />
                          )}
                          <span className="text-base font-display font-black text-slate-900">
                            {opt.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            {!assessmentSubmitted ? (
              <button
                type="button"
                data-testid="kg-submit-assessment-btn"
                onClick={handleSubmitAssessment}
                className="min-h-[54px] px-7 py-3 rounded-2xl bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700 text-white font-black text-sm sm:text-base shadow-[0_4px_0_#9f1239] flex items-center gap-2 cursor-pointer"
              >
                <Trophy className="w-5 h-5" />
                <span>Check My Stars</span>
              </button>
            ) : (
              <div className="w-full p-5 rounded-3xl bg-gradient-to-r from-emerald-50 to-amber-50 border-2 border-emerald-300 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-14 h-14 rounded-2xl bg-yellow-300 border-2 border-yellow-500 flex items-center justify-center text-3xl shrink-0">
                    🏆
                  </div>
                  <div>
                    <h4 className="text-lg font-display font-black text-slate-900">
                      Well Done, {studentName}!
                    </h4>
                    <p className="text-xs sm:text-sm font-bold text-slate-700">
                      Score:{' '}
                      {
                        assessmentQuestions.filter(
                          (q) => q.options.find((o) => o.id === assessmentAnswers[q.id])?.isCorrect
                        ).length
                      }{' '}
                      out of {assessmentQuestions.length} correct!
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setAssessmentAnswers({});
                    setAssessmentSubmitted(false);
                  }}
                  className="min-h-[46px] px-5 py-2 rounded-2xl bg-slate-900 text-white font-black text-xs cursor-pointer"
                >
                  Try Quiz Again
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 7: PROGRESS (Strict Per-Class & Per-Subject Genuine Metrics)      */}
      {/* ===================================================================== */}
      {activeSubject !== 'rhymes' &&
        activeSubject !== 'stories' &&
        activeSubject !== 'drawing-colouring' &&
        activeSubject !== 'puzzles-games' &&
        activeSubject !== 'revision-hub' &&
        activeSubject !== 'final-assessment' &&
        activeTab === 'progress' && (
        <div data-testid="kg-panel-progress" className="bg-white rounded-[2rem] border-4 border-amber-300 p-5 sm:p-7 shadow-lg space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h3 className="text-xl sm:text-2xl font-display font-black text-slate-900">
                {studentName}&apos;s {classDisplay} Progress — {currentSubjectMeta.title}
              </h3>
              <p className="text-xs sm:text-sm font-bold text-slate-600">
                Tracks only real completed lessons, flipped flashcards, heard sounds, won games &amp; quizzes.
              </p>
            </div>
            <span className="px-3 py-1 rounded-full bg-indigo-100 text-indigo-950 text-xs font-black">
              {classDisplay} Class-Locked Report
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="p-4 rounded-3xl bg-sky-50 border-2 border-sky-200 space-y-1">
              <span className="text-[11px] font-black uppercase text-sky-900">
                1. Lessons Completed
              </span>
              <div className="text-2xl font-display font-black text-slate-900">
                {subjectCompletedLessons.length} / {lessons.length}
              </div>
              <p className="text-xs font-bold text-slate-600">
                Marked complete after reading pictures
              </p>
            </div>

            <div className="p-4 rounded-3xl bg-indigo-50 border-2 border-indigo-200 space-y-1">
              <span className="text-[11px] font-black uppercase text-indigo-900">
                2. Flashcards Flipped
              </span>
              <div className="text-2xl font-display font-black text-slate-900">
                {subjectReviewedFlashcards.length} / {flashcards.length}
              </div>
              <p className="text-xs font-bold text-slate-600">
                Cards flipped &amp; answered
              </p>
            </div>

            <div className="p-4 rounded-3xl bg-violet-50 border-2 border-violet-200 space-y-1">
              <span className="text-[11px] font-black uppercase text-violet-900">
                3. Listen Sounds Heard
              </span>
              <div className="text-2xl font-display font-black text-slate-900">
                {subjectHeardListen.length} / {listenItems.length}
              </div>
              <p className="text-xs font-bold text-slate-600">
                Audio pronunciations played
              </p>
            </div>

            <div className="p-4 rounded-3xl bg-amber-50 border-2 border-amber-200 space-y-1">
              <span className="text-[11px] font-black uppercase text-amber-900">
                4. Visual Games Won
              </span>
              <div className="text-2xl font-display font-black text-slate-900">
                {subjectCompletedGames.length} / {games.length}
              </div>
              <p className="text-xs font-bold text-slate-600">
                Interactive games solved
              </p>
            </div>

            <div className="p-4 rounded-3xl bg-emerald-50 border-2 border-emerald-200 space-y-1">
              <span className="text-[11px] font-black uppercase text-emerald-900">
                5. Practice Solved
              </span>
              <div className="text-2xl font-display font-black text-slate-900">
                {subjectCompletedPractice.length} / {practiceQuestions.length}
              </div>
              <p className="text-xs font-bold text-slate-600">
                Picture exercises solved correctly
              </p>
            </div>

            <div className="p-4 rounded-3xl bg-rose-50 border-2 border-rose-200 space-y-1">
              <span className="text-[11px] font-black uppercase text-rose-900">
                6. Visual Assessment
              </span>
              <div className="text-2xl font-display font-black text-slate-900">
                {subjectAssessmentBest
                  ? `${subjectAssessmentBest.percent}% (${subjectAssessmentBest.correct}/${subjectAssessmentBest.total})`
                  : 'Not attempted yet'}
              </div>
              <p className="text-xs font-bold text-slate-600">
                Best verified quiz score
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
