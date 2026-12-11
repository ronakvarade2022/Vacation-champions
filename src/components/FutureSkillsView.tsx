import React, { useEffect, useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  PREMIUM_EXTRA_COURSES,
  hasActiveClassSubscriptionForExtraCourses,
} from '../utils/subscriptionAccess';
import { auth } from '../services/firebase';
import { verifyExtraCourseAccessApi } from '../services/paymentService';
import {
  PremiumExtraCourseBadgeRow,
  PremiumExtraCourseLockCard,
} from './PremiumExtraCourseBadges';
import { UploadedExtraCourseIcon } from './DashboardCardArtwork';
import {
  AI_ACADEMY_MODULES,
  FUTURE_SKILLS_COURSES,
  AIModule,
  AILesson,
} from '../data/futureSkillsData';
import type { AcademyLanguage, AcademySectionKey } from '../data/aiAcademyTypes';
import {
  buildLessonNarrationSegments,
  getAcademyLessonRichData,
  getAcademyUiLabels,
} from '../data/aiAcademyMultilingualData';
import { AI_ACADEMY_HERO_ARTWORK } from './aiAcademy/aiAcademyArtwork';
import { AiAcademyAudioPlayer, type AudioJumpRequest } from './aiAcademy/AiAcademyAudioPlayer';
import { AiAcademyLessonVisual } from './aiAcademy/AiAcademyLessonVisual';
import confetti from 'canvas-confetti';
import {
  Crown,
  Sparkles,
  BookOpen,
  CheckCircle,
  Clock,
  Award,
  RotateCcw,
  ChevronRight,
  ChevronLeft,
  Volume2,
  Lightbulb,
  FlaskConical,
  BookmarkCheck,
  PenTool,
  Layers,
} from 'lucide-react';

interface FutureSkillsViewProps {
  onOpenMembership: () => void;
  onOpenAuth?: () => void;
}

const LANGUAGE_CHIPS: readonly { value: AcademyLanguage; label: string }[] = [
  { value: 'English', label: 'English' },
  { value: 'Marathi', label: 'मराठी' },
  { value: 'Hindi', label: 'हिन्दी' },
];

export const FutureSkillsView: React.FC<FutureSkillsViewProps> = ({
  onOpenMembership,
  onOpenAuth,
}) => {
  const { currentStudent } = useApp();

  // Active view: course tracks list vs active AI academy module/lesson
  const [selectedCourseId, setSelectedCourseId] = useState<string>('ai-academy');
  const [activeModuleIndex, setActiveModuleIndex] = useState<number>(0);
  const [activeLessonIndex, setActiveLessonIndex] = useState<number>(0);

  // Synchronized Three-Language selector (preserves lesson & quiz state when switched)
  const [selectedLanguage, setSelectedLanguage] = useState<AcademyLanguage>('English');
  const [activeNarrationSection, setActiveNarrationSection] = useState<AcademySectionKey | null>(
    null
  );
  const [audioJumpRequest, setAudioJumpRequest] = useState<AudioJumpRequest | null>(null);
  const [heroImageFailed, setHeroImageFailed] = useState<boolean>(false);

  // Lesson quiz state
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState<boolean>(false);
  const [quizScore, setQuizScore] = useState<number>(0);

  // Completed lessons stored in localStorage
  const [completedLessons, setCompletedLessons] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem('vc_ai_completed_lessons');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  // Verified Class Subscription check for Premium Extra Course (AI Learning Academy)
  const classSubStatus = hasActiveClassSubscriptionForExtraCourses(currentStudent);
  const activatedCategorySignature = (currentStudent?.activatedCategoryKeys || []).join(',');
  const [serverAccessState, setServerAccessState] = useState<{
    loading: boolean;
    verifiedByServer: boolean;
    allowed: boolean;
    status: 'UNLOCKED' | 'LOCKED' | 'EXPIRED';
  }>({
    loading: Boolean(currentStudent?.id && classSubStatus.unlocked),
    verifiedByServer: false,
    allowed: false,
    status: classSubStatus.status === 'EXPIRED' ? 'EXPIRED' : 'LOCKED',
  });

  useEffect(() => {
    let cancelled = false;
    if (!currentStudent?.id || !classSubStatus.unlocked) {
      setServerAccessState({
        loading: false,
        verifiedByServer: true,
        allowed: false,
        status: classSubStatus.status === 'EXPIRED' ? 'EXPIRED' : 'LOCKED',
      });
      return;
    }

    setServerAccessState((prev) => ({
      ...prev,
      loading: true,
      allowed: false,
    }));

    verifyExtraCourseAccessApi(currentStudent, 'ai-academy').then((res) => {
      if (cancelled) return;
      setServerAccessState({
        loading: false,
        verifiedByServer: res.verifiedByServer,
        allowed: res.allowed,
        status: res.status,
      });
    });

    return () => {
      cancelled = true;
    };
  }, [
    currentStudent?.id,
    currentStudent?.plan,
    currentStudent?.planExpiresAt,
    activatedCategorySignature,
    classSubStatus.unlocked,
    classSubStatus.status,
  ]);

  const isExpired =
    classSubStatus.status === 'EXPIRED' || serverAccessState.status === 'EXPIRED';
  const isUnlocked = Boolean(
    classSubStatus.unlocked &&
      serverAccessState.verifiedByServer &&
      serverAccessState.allowed &&
      auth.currentUser
  );

  const activeModule: AIModule = AI_ACADEMY_MODULES[activeModuleIndex] || AI_ACADEMY_MODULES[0];
  const activeLesson: AILesson =
    activeModule.lessons[activeLessonIndex] || activeModule.lessons[0];

  const richLesson = useMemo(
    () => getAcademyLessonRichData(activeLesson.id),
    [activeLesson.id]
  );
  const localizedContent = richLesson?.localized[selectedLanguage];
  const uiLabels = useMemo(() => getAcademyUiLabels(selectedLanguage), [selectedLanguage]);

  const narrationSegments = useMemo(
    () => buildLessonNarrationSegments(activeLesson.id, selectedLanguage),
    [activeLesson.id, selectedLanguage]
  );

  const totalLessons = 24;
  const completedLessonsCount = Object.keys(completedLessons).length;
  const courseProgressPercent = Math.round((completedLessonsCount / totalLessons) * 100);

  const handleSelectLesson = (modIdx: number, lesIdx: number) => {
    setActiveModuleIndex(modIdx);
    setActiveLessonIndex(lesIdx);
    setQuizAnswers({});
    setQuizSubmitted(false);
    setQuizScore(0);
    setActiveNarrationSection(null);
    setAudioJumpRequest(null);
    window.scrollTo({ top: 300, behavior: 'smooth' });
  };

  const handleStepLesson = (delta: -1 | 1) => {
    const flatIdx = activeModuleIndex * 3 + activeLessonIndex + delta;
    if (flatIdx < 0 || flatIdx >= 24) return;
    const nextMod = Math.floor(flatIdx / 3);
    const nextLes = flatIdx % 3;
    handleSelectLesson(nextMod, nextLes);
  };

  const triggerSectionAudio = (sectionKey: AcademySectionKey) => {
    setAudioJumpRequest({ sectionKey, nonce: Date.now() + Math.random() });
  };

  const handleSelectQuizOption = (qIdx: number, optIdx: number) => {
    if (quizSubmitted) return;
    setQuizAnswers((prev) => ({ ...prev, [qIdx]: optIdx }));
  };

  const handleSubmitQuiz = () => {
    let score = 0;
    activeLesson.quiz.forEach((q, idx) => {
      if (quizAnswers[idx] === q.correctIndex) {
        score++;
      }
    });

    setQuizScore(score);
    setQuizSubmitted(true);

    if (score >= 2) {
      const updated = { ...completedLessons, [activeLesson.id]: true };
      setCompletedLessons(updated);
      try {
        localStorage.setItem('vc_ai_completed_lessons', JSON.stringify(updated));
      } catch (e) {
        console.error(e);
      }

      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
      });
    }
  };

  const sectionCardClass = (sectionKey: AcademySectionKey) =>
    `rounded-2xl border p-4 sm:p-5 transition-colors ${
      activeNarrationSection === sectionKey
        ? 'bg-purple-50/90 border-purple-400 ring-1 ring-purple-200'
        : 'bg-white border-slate-200'
    }`;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16">
      {/* Hero Banner with HD Topic Visual */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-purple-950 via-indigo-950 to-slate-950 text-white p-6 sm:p-8 shadow-xl">
        {!heroImageFailed && (
          <img
            src={AI_ACADEMY_HERO_ARTWORK.src}
            alt={AI_ACADEMY_HERO_ARTWORK.alt}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setHeroImageFailed(true)}
            className="absolute inset-0 w-full h-full object-cover opacity-25 pointer-events-none select-none"
          />
        )}
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start sm:items-center gap-4 max-w-2xl">
            <UploadedExtraCourseIcon courseId="ai-academy" unlocked={isUnlocked} size="md" />
            <div className="space-y-2 min-w-0">
              <div className="inline-flex items-center gap-2 bg-purple-500/35 px-3 py-1 rounded-full text-xs font-extrabold tracking-wider text-purple-100 border border-purple-400/40">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span>FUTURE SKILLS &amp; TECHNOLOGY HUB</span>
              </div>
              <h1 className="text-2xl sm:text-4xl font-display font-extrabold tracking-tight">
                AI Learning Academy &amp; Next-Gen Skills
              </h1>
              <p className="text-purple-100 text-xs sm:text-sm leading-relaxed">
                Learn Artificial Intelligence with synchronized English, मराठी &amp; हिन्दी narration, HD visual diagrams, and interactive assessments across 8 modules and 24 lessons!
              </p>
            </div>
          </div>

          {/* Plan Status Box */}
          <div className="bg-slate-950/80 backdrop-blur-md p-4 rounded-2xl border border-amber-300/35 text-center shrink-0 space-y-2">
            <PremiumExtraCourseBadgeRow
              unlocked={isUnlocked}
              isExpired={isExpired}
              compact
              darkSurface
            />
            <div className="flex items-center justify-center gap-1.5">
              <Crown
                className={`w-4 h-4 ${isUnlocked ? 'text-amber-400 fill-amber-300' : 'text-amber-300'}`}
              />
              <span className="font-extrabold text-sm text-white">
                {isUnlocked
                  ? 'Class Subscription Active'
                  : isExpired
                    ? 'Subscription Expired'
                    : 'Class Plan Required'}
              </span>
            </div>
            {!isUnlocked && (
              <button
                type="button"
                onClick={onOpenMembership}
                className="w-full px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-extrabold text-xs shadow-md cursor-pointer transition-all whitespace-nowrap"
              >
                {isExpired ? 'Renew Class Plan (₹99)' : 'Activate Class Plan (₹99)'}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 4 Course Tracks Switcher */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {FUTURE_SKILLS_COURSES.map((course) => {
          const isSelected = selectedCourseId === course.id;
          const isAiAcademyTrack = course.id === 'ai-academy';
          return (
            <button
              key={course.id}
              onClick={() => setSelectedCourseId(course.id)}
              className={`text-left p-4 rounded-3xl transition-all cursor-pointer border flex flex-col justify-between ${
                isSelected
                  ? 'bg-purple-900 text-white border-purple-500 shadow-lg'
                  : isAiAcademyTrack
                    ? 'bg-gradient-to-br from-amber-50/80 via-white to-purple-50/70 hover:bg-amber-50 border-amber-300 text-slate-800 shadow-xs'
                    : 'bg-white hover:bg-purple-50/50 border-purple-100 text-slate-800 shadow-xs'
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="relative inline-flex items-center">
                    <span className="text-3xl">{course.icon}</span>
                    {isAiAcademyTrack && (
                      <span className="ml-1.5 inline-flex items-center justify-center w-6 h-6 rounded-full bg-amber-400 border border-white shadow-2xs">
                        <Crown className="w-3.5 h-3.5 text-amber-950 fill-amber-200" />
                      </span>
                    )}
                  </div>
                  <span
                    className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full whitespace-nowrap ${
                      course.status === 'ACTIVE'
                        ? isSelected
                          ? 'bg-amber-400 text-amber-950'
                          : 'bg-emerald-100 text-emerald-800'
                        : isSelected
                        ? 'bg-purple-800 text-purple-200'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {course.status === 'ACTIVE' ? 'Active Course' : 'COMING SOON'}
                  </span>
                </div>
                {isAiAcademyTrack && (
                  <PremiumExtraCourseBadgeRow
                    unlocked={isUnlocked}
                    isExpired={isExpired}
                    compact
                    darkSurface={isSelected}
                  />
                )}
                <h3
                  className={`font-display font-extrabold text-sm ${
                    isSelected ? 'text-white' : 'text-slate-900'
                  }`}
                >
                  {course.title}
                </h3>
                <p
                  className={`text-[11px] line-clamp-2 ${
                    isSelected ? 'text-purple-200' : 'text-slate-500'
                  }`}
                >
                  {course.description}
                </p>
              </div>

              <div
                className={`mt-3 pt-2 border-t text-[10px] font-bold flex items-center justify-between ${
                  isSelected
                    ? 'border-purple-800 text-purple-300'
                    : 'border-slate-100 text-slate-400'
                }`}
              >
                <span>
                  {course.modulesCount} Modules • {course.lessonsCount} Lessons
                </span>
                <span>{course.duration}</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Course Content Arena */}
      {selectedCourseId === 'ai-academy' ? (
        <div className="space-y-6">
          {/* AI Learning Academy Overview + Synchronized Language Switcher (shown only when unlocked) */}
          <div className="bg-white rounded-3xl p-5 sm:p-6 border border-purple-200 shadow-md">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="text-2xl">🤖</span>
                  <h2 className="text-xl sm:text-2xl font-display font-extrabold text-slate-900">
                    AI LEARNING ACADEMY
                  </h2>
                  <PremiumExtraCourseBadgeRow
                    unlocked={isUnlocked}
                    isExpired={isExpired}
                    compact
                  />
                </div>
                <p className="text-xs sm:text-sm text-slate-600">
                  Learn Artificial Intelligence from Beginner to Advanced • 8 Modules • 24 Lessons in English, मराठी & हिन्दी.
                </p>

                {isUnlocked && (
                  <div className="pt-1 flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                      Lesson Language:
                    </span>
                    <div
                      className="inline-flex items-center rounded-xl bg-slate-100 p-1 border border-slate-200"
                      role="group"
                      aria-label="Global AI Academy language switcher"
                    >
                      {LANGUAGE_CHIPS.map((langOpt) => {
                        const active = selectedLanguage === langOpt.value;
                        return (
                          <button
                            key={langOpt.value}
                            type="button"
                            onClick={() => setSelectedLanguage(langOpt.value)}
                            aria-pressed={active}
                            className={`px-3 py-1 rounded-lg text-xs font-extrabold whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                              active
                                ? 'bg-purple-700 text-white shadow-xs'
                                : 'text-slate-700 hover:bg-white'
                            }`}
                          >
                            {langOpt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Course Progress (always preserved across lock/expiry) */}
              <div className="bg-purple-50 p-4 rounded-2xl border border-purple-200 min-w-[210px] text-center">
                <div className="flex items-center justify-between text-xs font-bold text-purple-900 mb-1">
                  <span>Course Progress</span>
                  <span>{courseProgressPercent}%</span>
                </div>
                <div className="w-full h-2.5 bg-purple-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-purple-600 to-amber-500 transition-all duration-500 rounded-full"
                    style={{ width: `${courseProgressPercent}%` }}
                  />
                </div>
                <span className="text-[10px] text-slate-500 block mt-1 font-semibold">
                  {completedLessonsCount} of 24 Lessons Mastered
                </span>
              </div>
            </div>
          </div>

          {/* Protected Premium Extra Course Gate */}
          {!isUnlocked ? (
            <PremiumExtraCourseLockCard
              course={PREMIUM_EXTRA_COURSES['ai-academy']}
              isExpired={isExpired}
              isAuthenticated={Boolean(currentStudent)}
              verifying={serverAccessState.loading}
              preservedProgressSummary={
                completedLessonsCount > 0
                  ? `${completedLessonsCount} of ${totalLessons} Lessons Mastered (${courseProgressPercent}%)`
                  : null
              }
              onOpenMembership={onOpenMembership}
              onOpenAuth={onOpenAuth}
            />
          ) : (
            /* Active Lesson Workspace & 8-Module Syllabus Sidebar */
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left Column: Active Lesson Workspace (8 cols) */}
              <div className="lg:col-span-8 space-y-5">
                <div className="bg-white rounded-3xl p-5 sm:p-8 border border-purple-200 shadow-md space-y-6">
                  {/* Lesson Header */}
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-purple-100 pb-4">
                    <div className="space-y-1 min-w-0">
                      <span className="text-[11px] font-extrabold text-purple-700 uppercase tracking-wider block">
                        Module {activeModule.moduleNumber}: {activeModule.title}
                      </span>
                      <h3 className="text-xl sm:text-2xl font-display font-extrabold text-slate-900 leading-snug">
                        Lesson {activeLesson.order}:{' '}
                        {localizedContent?.title || activeLesson.title}
                      </h3>
                      {localizedContent?.subtitle && (
                        <p className="text-xs sm:text-sm text-slate-600 font-medium">
                          {localizedContent.subtitle}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-xs shrink-0">
                      <span className="bg-purple-100 text-purple-900 px-3 py-1 rounded-full font-bold inline-flex items-center gap-1 whitespace-nowrap">
                        <Clock className="w-3.5 h-3.5" />
                        {activeLesson.durationMinutes} min
                      </span>
                      {completedLessons[activeLesson.id] && (
                        <span className="bg-emerald-100 text-emerald-900 px-3 py-1 rounded-full font-bold inline-flex items-center gap-1 whitespace-nowrap">
                          <CheckCircle className="w-3.5 h-3.5" />
                          Passed
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Three-Language Synchronized Audio & Guided Text-Reading Player */}
                  <AiAcademyAudioPlayer
                    lessonId={activeLesson.id}
                    lessonTitle={localizedContent?.title || activeLesson.title}
                    selectedLanguage={selectedLanguage}
                    onLanguageChange={setSelectedLanguage}
                    segments={narrationSegments}
                    jumpRequest={audioJumpRequest}
                    onActiveSectionChange={setActiveNarrationSection}
                  />

                  {richLesson && localizedContent ? (
                    <div className="space-y-5">
                      {/* 1. Lesson Introduction */}
                      <section className={sectionCardClass('introduction')}>
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <h4 className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-purple-900 flex items-center gap-2">
                            <Sparkles className="w-4 h-4 text-purple-600 shrink-0" />
                            {uiLabels.introductionHeading}
                          </h4>
                          <button
                            type="button"
                            onClick={() => triggerSectionAudio('introduction')}
                            className="px-2.5 py-1 rounded-lg bg-purple-50 hover:bg-purple-100 border border-purple-200 text-purple-900 text-[11px] font-bold inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                            {uiLabels.listenSectionBtn}
                          </button>
                        </div>
                        <p className="text-sm sm:text-base text-slate-800 leading-relaxed">
                          {localizedContent.introduction}
                        </p>
                      </section>

                      {/* 2. Simple Explanation */}
                      <section className={sectionCardClass('explanation')}>
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <h4 className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-indigo-900 flex items-center gap-2">
                            <BookOpen className="w-4 h-4 text-indigo-600 shrink-0" />
                            {uiLabels.simpleExplanationHeading}
                          </h4>
                          <button
                            type="button"
                            onClick={() => triggerSectionAudio('explanation')}
                            className="px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-900 text-[11px] font-bold inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                            {uiLabels.listenSectionBtn}
                          </button>
                        </div>
                        <p className="text-sm sm:text-base text-slate-800 leading-relaxed">
                          {localizedContent.simpleExplanation}
                        </p>
                      </section>

                      {/* 3. HD Educational Visuals & Labelled Concept Diagram */}
                      <AiAcademyLessonVisual
                        lesson={richLesson}
                        selectedLanguage={selectedLanguage}
                      />

                      {/* 4. Topic-Wise Teaching (3 Topics with per-topic narration) */}
                      <section className="space-y-3">
                        <div className="flex items-center gap-2">
                          <Layers className="w-4 h-4 text-purple-700 shrink-0" />
                          <h4 className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-slate-900">
                            {uiLabels.topicsHeading}
                          </h4>
                        </div>

                        <div className="grid grid-cols-1 gap-3">
                          {localizedContent.topics.map((topic, tIdx) => {
                            const tKey: AcademySectionKey =
                              tIdx === 0 ? 'topic-0' : tIdx === 1 ? 'topic-1' : 'topic-2';
                            const isSpoken = activeNarrationSection === tKey;
                            return (
                              <div
                                key={tIdx}
                                className={`rounded-2xl border p-4 space-y-2 transition-colors ${
                                  isSpoken
                                    ? 'bg-purple-50/90 border-purple-400 ring-1 ring-purple-200'
                                    : 'bg-slate-50/70 border-slate-200'
                                }`}
                              >
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <h5 className="text-sm sm:text-base font-extrabold text-slate-900">
                                    {topic.topicTitle}
                                  </h5>
                                  <button
                                    type="button"
                                    onClick={() => triggerSectionAudio(tKey)}
                                    className="px-2.5 py-1 rounded-lg bg-white hover:bg-purple-50 border border-purple-200 text-purple-900 text-[11px] font-bold inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                                  >
                                    <Volume2 className="w-3.5 h-3.5 text-purple-700" />
                                    {uiLabels.listenTopicBtn}
                                  </button>
                                </div>
                                <p className="text-xs sm:text-sm text-slate-800 leading-relaxed">
                                  {topic.explanation}
                                </p>
                                <div className="rounded-xl bg-white border border-slate-200 px-3 py-2 text-xs text-slate-700">
                                  <strong className="text-indigo-800">{uiLabels.examplePrefix}</strong>{' '}
                                  {topic.example}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </section>

                      {/* 5. Examples & Demonstrations */}
                      <section className={sectionCardClass('examples')}>
                        <div className="flex items-center justify-between gap-2 mb-3">
                          <h4 className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-teal-900 flex items-center gap-2">
                            <FlaskConical className="w-4 h-4 text-teal-600 shrink-0" />
                            {uiLabels.examplesHeading}
                          </h4>
                          <button
                            type="button"
                            onClick={() => triggerSectionAudio('examples')}
                            className="px-2.5 py-1 rounded-lg bg-teal-50 hover:bg-teal-100 border border-teal-200 text-teal-900 text-[11px] font-bold inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                            {uiLabels.listenSectionBtn}
                          </button>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {localizedContent.examplesAndDemonstrations.map((demo, dIdx) => (
                            <div
                              key={dIdx}
                              className="rounded-xl bg-teal-50/50 border border-teal-200 p-3.5 space-y-1.5"
                            >
                              <h5 className="text-xs sm:text-sm font-extrabold text-teal-950">
                                {demo.title}
                              </h5>
                              <p className="text-xs text-slate-700 leading-relaxed">
                                <strong className="text-slate-900">{uiLabels.scenarioLabel}</strong>{' '}
                                {demo.scenario}
                              </p>
                              <p className="text-xs text-slate-800 leading-relaxed">
                                <strong className="text-teal-900">{uiLabels.howItWorksLabel}</strong>{' '}
                                {demo.howItWorks}
                              </p>
                            </div>
                          ))}
                        </div>
                      </section>

                      {/* 6. Key Points & Summary */}
                      <section className={sectionCardClass('summary')}>
                        <div className="flex items-center justify-between gap-2 mb-3">
                          <h4 className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-purple-900 flex items-center gap-2">
                            <Lightbulb className="w-4 h-4 text-amber-600 shrink-0" />
                            {uiLabels.keyPointsHeading}
                          </h4>
                          <button
                            type="button"
                            onClick={() => triggerSectionAudio('summary')}
                            className="px-2.5 py-1 rounded-lg bg-purple-50 hover:bg-purple-100 border border-purple-200 text-purple-900 text-[11px] font-bold inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                            {uiLabels.listenSectionBtn}
                          </button>
                        </div>

                        <div className="rounded-xl bg-gradient-to-r from-purple-50 to-amber-50 border border-purple-200 p-3.5 mb-3">
                          <span className="text-[11px] font-extrabold uppercase text-purple-900 block mb-1">
                            {uiLabels.summaryHeading}
                          </span>
                          <p className="text-xs sm:text-sm font-semibold text-purple-950 leading-relaxed">
                            {localizedContent.summary}
                          </p>
                        </div>

                        <ul className="space-y-2">
                          {localizedContent.keyPoints.map((kp, kIdx) => (
                            <li
                              key={kIdx}
                              className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-800 leading-relaxed"
                            >
                              <span className="w-5 h-5 rounded-full bg-purple-700 text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                                {kIdx + 1}
                              </span>
                              <span>{kp}</span>
                            </li>
                          ))}
                        </ul>
                      </section>

                      {/* 7. Quick Revision & Memory Guide */}
                      <section className={sectionCardClass('revision')}>
                        <div className="flex items-center justify-between gap-2 mb-3">
                          <h4 className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-amber-900 flex items-center gap-2">
                            <BookmarkCheck className="w-4 h-4 text-amber-600 shrink-0" />
                            {uiLabels.revisionHeading}
                          </h4>
                          <button
                            type="button"
                            onClick={() => triggerSectionAudio('revision')}
                            className="px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-950 text-[11px] font-bold inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                            {uiLabels.listenSectionBtn}
                          </button>
                        </div>

                        <div className="space-y-3">
                          <div className="rounded-xl bg-amber-50 border border-amber-200 p-3">
                            <span className="text-[10px] font-extrabold uppercase text-amber-900 block">
                              {uiLabels.quickRecapLabel}
                            </span>
                            <p className="text-xs sm:text-sm font-bold text-slate-900 mt-0.5">
                              {localizedContent.revision.quickRecap}
                            </p>
                          </div>

                          <div>
                            <span className="text-[11px] font-extrabold uppercase text-slate-500 block mb-2">
                              {uiLabels.glossaryLabel}
                            </span>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                              {localizedContent.revision.glossary.map((item, gIdx) => (
                                <div
                                  key={gIdx}
                                  className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-1"
                                >
                                  <div className="text-xs font-extrabold text-indigo-900">
                                    {item.term}
                                  </div>
                                  <p className="text-[11px] text-slate-700 leading-relaxed">
                                    {item.meaning}
                                  </p>
                                </div>
                              ))}
                            </div>
                          </div>

                          <div className="rounded-xl bg-indigo-50 border border-indigo-200 p-3 text-xs text-indigo-950 font-semibold">
                            <span className="font-extrabold">{uiLabels.memoryTipLabel}: </span>
                            {localizedContent.revision.memoryTip}
                          </div>
                        </div>
                      </section>

                      {/* 8. Practice Activity */}
                      <section className={sectionCardClass('practice')}>
                        <div className="flex items-center justify-between gap-2 mb-3">
                          <h4 className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-emerald-900 flex items-center gap-2">
                            <PenTool className="w-4 h-4 text-emerald-600 shrink-0" />
                            {uiLabels.practiceHeading}
                          </h4>
                          <button
                            type="button"
                            onClick={() => triggerSectionAudio('practice')}
                            className="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-900 text-[11px] font-bold inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                            {uiLabels.listenSectionBtn}
                          </button>
                        </div>

                        <div className="space-y-3">
                          <h5 className="text-sm font-extrabold text-slate-900">
                            {localizedContent.practiceActivity.title}
                          </h5>
                          <ol className="space-y-1.5 list-decimal list-inside text-xs sm:text-sm text-slate-800 leading-relaxed">
                            {localizedContent.practiceActivity.steps.map((st, sIdx) => (
                              <li key={sIdx}>{st}</li>
                            ))}
                          </ol>
                          <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-950 font-semibold">
                            <strong className="font-extrabold">{uiLabels.reflectionLabel}: </strong>
                            {localizedContent.practiceActivity.reflectionQuestion}
                          </div>
                        </div>
                      </section>
                    </div>
                  ) : (
                    <div className="space-y-4 text-slate-800 leading-relaxed text-sm sm:text-base">
                      {activeLesson.readings.map((paragraph, pIdx) => (
                        <p key={pIdx}>{paragraph}</p>
                      ))}
                    </div>
                  )}

                  {/* Lesson Assessment MCQ Quiz (Existing Feature Preserved) */}
                  <div className="pt-4 border-t border-purple-100 space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Award className="w-5 h-5 text-amber-600 shrink-0" />
                        <h4 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider">
                          {uiLabels.quizHeading}
                        </h4>
                      </div>
                      {quizSubmitted && (
                        <span
                          className={`text-xs font-extrabold px-3 py-1 rounded-full ${
                            quizScore >= 2
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          Score: {quizScore} / 3 ({quizScore >= 2 ? 'PASSED' : 'TRY AGAIN'})
                        </span>
                      )}
                    </div>

                    <div className="space-y-4">
                      {activeLesson.quiz.map((q, qIdx) => {
                        const selectedOpt = quizAnswers[qIdx];
                        return (
                          <div
                            key={qIdx}
                            className="p-4 rounded-2xl bg-purple-50/40 border border-purple-100 space-y-2.5"
                          >
                            <p className="text-xs sm:text-sm font-bold text-slate-900">
                              Q{qIdx + 1}. {q.question}
                            </p>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              {q.options.map((opt, optIdx) => {
                                const isSelected = selectedOpt === optIdx;
                                const isCorrect = q.correctIndex === optIdx;
                                return (
                                  <button
                                    key={optIdx}
                                    onClick={() => handleSelectQuizOption(qIdx, optIdx)}
                                    disabled={quizSubmitted}
                                    className={`p-2.5 rounded-xl text-xs text-left font-medium transition-all cursor-pointer border ${
                                      quizSubmitted
                                        ? isCorrect
                                          ? 'bg-emerald-100 border-emerald-400 text-emerald-950 font-bold'
                                          : isSelected
                                          ? 'bg-red-100 border-red-300 text-red-900 font-bold'
                                          : 'bg-white border-slate-200 text-slate-500 opacity-60'
                                        : isSelected
                                        ? 'bg-purple-600 text-white border-purple-700 font-bold shadow-xs'
                                        : 'bg-white hover:bg-purple-50 border-purple-200 text-slate-700'
                                    }`}
                                  >
                                    <span className="font-bold mr-1.5">
                                      {String.fromCharCode(65 + optIdx)}.
                                    </span>
                                    {opt}
                                  </button>
                                );
                              })}
                            </div>

                            {quizSubmitted && (
                              <p className="text-[11px] text-slate-600 italic pt-1">
                                Explanation: {q.explanation}
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {/* Quiz Action & Prev/Next Lesson Controls */}
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                      <div>
                        {!quizSubmitted ? (
                          <button
                            onClick={handleSubmitQuiz}
                            disabled={Object.keys(quizAnswers).length < 3}
                            className="px-6 py-2.5 rounded-xl bg-purple-700 hover:bg-purple-800 disabled:opacity-40 text-white font-extrabold text-xs shadow-md transition-all cursor-pointer whitespace-nowrap"
                          >
                            Submit & Check Answers
                          </button>
                        ) : (
                          <button
                            onClick={() => {
                              setQuizAnswers({});
                              setQuizSubmitted(false);
                              setQuizScore(0);
                            }}
                            className="px-5 py-2 rounded-xl border border-purple-300 bg-white hover:bg-purple-50 text-purple-900 font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            Retake Quiz
                          </button>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleStepLesson(-1)}
                          disabled={activeModuleIndex === 0 && activeLessonIndex === 0}
                          className="px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-40 text-slate-800 font-bold text-xs inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                        >
                          <ChevronLeft className="w-4 h-4" />
                          Prev Lesson
                        </button>
                        <button
                          type="button"
                          onClick={() => handleStepLesson(1)}
                          disabled={activeModuleIndex === 7 && activeLessonIndex === 2}
                          className="px-3.5 py-2 rounded-xl border border-purple-300 bg-purple-50 hover:bg-purple-100 disabled:opacity-40 text-purple-950 font-bold text-xs inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                        >
                          Next Lesson
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: 8 Modules & 24 Lessons Index (4 cols) */}
              <div className="lg:col-span-4 space-y-4">
                <div className="bg-white rounded-3xl p-5 border border-purple-200 shadow-md space-y-3 lg:sticky lg:top-24 lg:max-h-[680px] lg:overflow-y-auto custom-scrollbar">
                  <div className="flex items-center justify-between border-b border-purple-100 pb-2">
                    <span className="text-xs font-extrabold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                      <BookOpen className="w-4 h-4 text-purple-600" />
                      Course Syllabus (8 Modules)
                    </span>
                    <span className="text-[10px] font-bold bg-purple-100 text-purple-800 px-2 py-0.5 rounded-full">
                      24 Lessons
                    </span>
                  </div>

                  <div className="space-y-3">
                    {AI_ACADEMY_MODULES.map((module, mIdx) => (
                      <div key={module.id} className="space-y-1">
                        <div className="px-2 py-1 text-[11px] font-extrabold text-purple-950 flex items-center justify-between bg-purple-50 rounded-lg">
                          <span>
                            {module.icon} Mod {module.moduleNumber}: {module.title}
                          </span>
                          <span className="text-[9px] text-purple-600 font-bold shrink-0 ml-1">
                            {module.badge}
                          </span>
                        </div>

                        <div className="space-y-1 pl-2">
                          {module.lessons.map((lesson, lIdx) => {
                            const isCurrent =
                              activeModuleIndex === mIdx && activeLessonIndex === lIdx;
                            const isDone = completedLessons[lesson.id];
                            const richMeta = getAcademyLessonRichData(lesson.id);
                            const displayLessonTitle =
                              richMeta?.localized[selectedLanguage]?.title || lesson.title;
                            return (
                              <button
                                key={lesson.id}
                                onClick={() => handleSelectLesson(mIdx, lIdx)}
                                className={`w-full text-left p-2 rounded-xl text-xs flex items-center justify-between gap-2 transition-all cursor-pointer ${
                                  isCurrent
                                    ? 'bg-purple-700 text-white font-bold shadow-xs'
                                    : 'hover:bg-purple-50 text-slate-700'
                                }`}
                              >
                                <span className="truncate">
                                  {lesson.order}. {displayLessonTitle}
                                </span>
                                {isDone && (
                                  <CheckCircle
                                    className={`w-3.5 h-3.5 shrink-0 ${
                                      isCurrent ? 'text-amber-300' : 'text-emerald-600'
                                    }`}
                                  />
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Preview / Coming Soon Card for Other Tracks */
        <div className="bg-white rounded-3xl p-10 border border-purple-200 shadow-md text-center max-w-xl mx-auto space-y-4">
          <div className="w-16 h-16 mx-auto rounded-3xl bg-purple-100 text-purple-800 flex items-center justify-center text-3xl">
            {FUTURE_SKILLS_COURSES.find((c) => c.id === selectedCourseId)?.icon}
          </div>
          <h3 className="text-2xl font-display font-extrabold text-slate-900">
            {FUTURE_SKILLS_COURSES.find((c) => c.id === selectedCourseId)?.title}
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 font-medium">
            {FUTURE_SKILLS_COURSES.find((c) => c.id === selectedCourseId)?.description}
          </p>
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-100 text-amber-900 font-extrabold text-xs border border-amber-300">
            <span>COMING SOON FOR ALL SUBSCRIBERS</span>
          </div>
          <div className="pt-2">
            <button
              onClick={() => setSelectedCourseId('ai-academy')}
              className="px-6 py-2.5 rounded-xl bg-purple-700 text-white text-xs font-bold hover:bg-purple-800 cursor-pointer"
            >
              Explore AI Learning Academy
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
