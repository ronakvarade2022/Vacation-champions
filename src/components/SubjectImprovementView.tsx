import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  FlaskConical,
  Languages,
  Layers,
  PenTool,
  Play,
  Presentation,
  RotateCcw,
  Sparkles,
  Volume2,
} from 'lucide-react';
import type { ClassLevel, EducationBoard, SubjectName } from '../types';
import type { InstructionMedium } from '../types/lessonPlanner';
import { ALL_10_CLASSES_META, getSubjectMeta } from '../data/classCurriculumConfig';
import { BOARD_META_LIST } from '../data/boards/boardMeta';
import { getBoardShortLabel } from '../utils/subscriptionAccess';
import { speechService } from '../services/speechService';
import {
  buildPracticeQuestionsForChapter,
  buildProgressKey,
  getReadingAndWritingLabs,
  getSkillModulesForDomain,
  getSubjectsForBoardAndClass,
  loadChapterMaterialSafely,
  loadSubjectImprovementProgress,
  resolveSubjectImprovementContext,
  saveSubjectImprovementProgress,
  type SubjectImprovementProgressMap,
} from '../services/subjectImprovementService';
import {
  ChapterPresentationPlayer,
  SubjectVisualDiagramCard,
} from './ChapterPresentationAndVisuals';

interface SubjectImprovementViewProps {
  initialBoard?: EducationBoard;
  initialClass?: ClassLevel;
  initialSubject?: SubjectName;
  initialMedium?: InstructionMedium;
  onNavigateTab?: (tab: string, subject?: SubjectName) => void;
  onBackHome: () => void;
}

type ImprovementWorkspaceTab =
  | 'skills_lab'
  | 'topics_slides'
  | 'practice'
  | 'assessment'
  | 'progress';

const GRAMMAR_LAB_LESSONS = {
  english: [
    {
      title: 'Articles (A / An / The)',
      rule: 'Use "a" before consonant sounds, "an" before vowel sounds (a, e, i, o, u sounds), and "the" for specific/unique nouns.',
      examples: ['an honest student (silent h)', 'a European country (/j/ sound)', 'the sun rises in the east'],
    },
    {
      title: 'Tenses Quick Matrix',
      rule: 'Simple shows habit/fact; Continuous uses is/was + verb-ing; Perfect uses has/have/had + V3.',
      examples: ['Present Simple: She writes neatly.', 'Present Continuous: She is writing now.', 'Present Perfect: She has written two pages.'],
    },
    {
      title: 'Parts of Speech & Conjunctions',
      rule: 'Nouns name things, verbs express action/state, adjectives describe nouns, and conjunctions (and, but, although) join clauses cleanly.',
      examples: ['Although it rained, the match continued.', 'Prepositions show relation: on, under, between, into.'],
    },
  ],
  marathi: [
    {
      title: 'शब्दांच्या जाती (नाम, सर्वनाम, विशेषण, क्रियापद)',
      rule: 'नामाऐवजी येणारा शब्द सर्वनाम; नामाबद्दल विशेष माहिती सांगणारा शब्द विशेषण; वाक्याचा अर्थ पूर्ण करणारा शब्द क्रियापद.',
      examples: ['नाम: सह्याद्री, पुस्तक', 'सर्वनाम: तो, ती, आपण', 'विशेषण: हुशार मुलगी, हिरवे पान'],
    },
    {
      title: 'काळ व शुद्धलेखनाचे नियम',
      rule: 'वर्तमानकाळ (चालू क्रिया), भूतकाळ (झालेली क्रिया), भविष्यकाळ (होणारी क्रिया). अनुस्वार व ऱ्हस्व-दीर्घ वेलांटी अचूक ठेवावी.',
      examples: ['समानार्थी: आकाश = गगन, नभांगण', 'विरुद्धार्थी: स्वातंत्र्य × पारतंत्र्य', 'म्हण: हातच्या काकणाला आरसा कशाला?'],
    },
  ],
  hindi: [
    {
      title: 'संज्ञा, सर्वनाम, क्रिया और विशेषण',
      rule: 'किसी व्यक्ति/वस्तु/स्थान का नाम संज्ञा है; उसके स्थान पर प्रयुक्त शब्द सर्वनाम और उसकी विशेषता बताने वाला शब्द विशेषण कहलाता है।',
      examples: ['संज्ञा: हिमालय, गंगा', 'सर्वनाम: वह, तुम, हम', 'विशेषण: मीठा आम, ईमानदार छात्र'],
    },
    {
      title: 'पर्यायवाची, विलोम व मुहावरे',
      rule: 'मुहावरों का प्रयोग वाक्य को प्रभावशाली बनाता है; वर्तनी में ह्रस्व-दीर्घ मात्रा का ध्यान रखें।',
      examples: ['पर्यायवाची: सूर्य = रवि, दिनकर', 'विलोम: अंधकार × प्रकाश', 'मुहावरा: कमर कसना (दृढ़ निश्चय करना)'],
    },
  ],
};

const SCIENCE_EXPERIMENT_CARDS = [
  {
    id: 'exp-xylem',
    title: 'Observation 1: Water Transport Through Stem (Xylem)',
    aim: 'Show how plant stems carry water upward to leaves and petals.',
    steps: [
      'Take a fresh white flower twig or soft celery stem and stand it in a glass with water tinted using food colour.',
      'Observe after 2–3 hours under bright daylight.',
      'Slice the stem gently to spot coloured vascular rings inside.',
    ],
    takeaway: 'Coloured streaks prove narrow xylem vessels transport water upward against gravity.',
  },
  {
    id: 'exp-states',
    title: 'Observation 2: Condensation on Cold Surface (States of Matter)',
    aim: 'Demonstrate conversion of water vapour back to liquid droplets.',
    steps: [
      'Dry the outside of a steel glass completely and fill it with ice-cold water.',
      'Keep it still on a table for 5 minutes and watch the outer wall.',
      'Touch the tiny droplets collecting outside.',
    ],
    takeaway: 'Invisible water vapour in room air loses heat on the cold steel and condenses into liquid drops.',
  },
  {
    id: 'exp-force',
    title: 'Observation 3: Friction & Surface Smoothness',
    aim: 'Compare distance rolled on rough vs smooth surfaces.',
    steps: [
      'Roll a marble down a gentle book ramp onto a smooth tile floor and mark stopping distance.',
      'Repeat from the exact same height onto a rough doormat or sand sheet.',
      'Measure and compare both distances.',
    ],
    takeaway: 'Rough surfaces create greater opposing friction force, stopping motion earlier.',
  },
];

const SOCIAL_TIMELINE_NODES = [
  { era: 'Ancient Heritage', span: 'Pre-600 CE', note: 'Indus Valley town planning, Vedic learning traditions, Mauryan & Gupta administration.' },
  { era: 'Medieval & Swarajya', span: '1200–1750 CE', note: 'Bhakti saints, Deccan Sultanates, Chhatrapati Shivaji Maharaj Swarajya & Ashta Pradhan Mandal.' },
  { era: 'Freedom Movement', span: '1857–1947', note: 'Social reformers (Phule, Ambedkar, Tilak), Non-Cooperation, Civil Disobedience & Independence.' },
  { era: 'Constitutional India', span: '1950–Present', note: 'Parliamentary democracy, Fundamental Rights & Duties, Panchayati Raj & planned development.' },
];

export const SubjectImprovementView: React.FC<SubjectImprovementViewProps> = ({
  initialBoard = 'Maharashtra',
  initialClass = 'Class 5',
  initialSubject,
  initialMedium = 'English',
  onNavigateTab,
  onBackHome,
}) => {
  const [board, setBoard] = useState<EducationBoard>(initialBoard);
  const [classLevel, setClassLevel] = useState<ClassLevel>(initialClass);
  const [medium, setMedium] = useState<InstructionMedium>(initialMedium);

  const availableSubjects = useMemo(
    () => getSubjectsForBoardAndClass(board, classLevel),
    [board, classLevel]
  );

  const [subject, setSubject] = useState<SubjectName>(() =>
    initialSubject && availableSubjects.includes(initialSubject)
      ? initialSubject
      : availableSubjects[0] || 'Mathematics'
  );

  useEffect(() => {
    if (!availableSubjects.includes(subject)) {
      setSubject(availableSubjects[0] || 'Mathematics');
    }
  }, [availableSubjects, subject]);

  const context = useMemo(
    () => resolveSubjectImprovementContext({ board, classLevel, subject, medium }),
    [board, classLevel, subject, medium]
  );

  const [selectedChapterNumber, setSelectedChapterNumber] = useState<number>(1);
  useEffect(() => {
    if (context.syllabus.structuredChapters.length > 0) {
      setSelectedChapterNumber(context.syllabus.structuredChapters[0].chapterNumber);
    } else {
      setSelectedChapterNumber(1);
    }
  }, [context.syllabus.entryId, context.syllabus.structuredChapters]);

  const activeChapterSummary = useMemo(
    () =>
      context.syllabus.structuredChapters.find(
        (c) => c.chapterNumber === selectedChapterNumber
      ) || context.syllabus.structuredChapters[0] || null,
    [context.syllabus.structuredChapters, selectedChapterNumber]
  );

  const chapterMaterial = useMemo(() => {
    if (!context.isVerified || !activeChapterSummary) return null;
    return loadChapterMaterialSafely({
      board,
      classLevel,
      subject,
      chapterNumber: activeChapterSummary.chapterNumber,
      medium,
    });
  }, [context.isVerified, activeChapterSummary, board, classLevel, subject, medium]);

  const [activeTab, setActiveTab] = useState<ImprovementWorkspaceTab>('skills_lab');
  const [progressMap, setProgressMap] = useState<SubjectImprovementProgressMap>(() =>
    loadSubjectImprovementProgress()
  );

  // Interactive Maths Lab states
  const [numberLineVal, setNumberLineVal] = useState<number>(3);
  const [selectedTable, setSelectedTable] = useState<number>(7);
  const [fracNumerator, setFracNumerator] = useState<number>(3);
  const [fracDenominator, setFracDenominator] = useState<number>(4);
  const [rectLen, setRectLen] = useState<number>(12);
  const [rectBreadth, setRectBreadth] = useState<number>(8);
  const [percentBase, setPercentBase] = useState<number>(200);
  const [percentRate, setPercentRate] = useState<number>(15);

  // Language writing lab state
  const [writingDraft, setWritingDraft] = useState<string>('');
  const [speechNotice, setSpeechNotice] = useState<string>('');

  // Practice & Assessment state
  const [practiceAnswers, setPracticeAnswers] = useState<Record<string, number>>({});
  const [assessmentAnswers, setAssessmentAnswers] = useState<Record<string, number>>({});
  const [assessmentSubmitted, setAssessmentSubmitted] = useState<boolean>(false);

  useEffect(() => {
    setPracticeAnswers({});
    setAssessmentAnswers({});
    setAssessmentSubmitted(false);
    setSpeechNotice('');
  }, [context.syllabus.entryId, selectedChapterNumber]);

  const skillModules = useMemo(() => getSkillModulesForDomain(context.domain), [context.domain]);
  const readingLabs = useMemo(() => getReadingAndWritingLabs(context.domain), [context.domain]);

  const practiceQuestions = useMemo(() => {
    if (!context.isVerified || !activeChapterSummary) return [];
    return buildPracticeQuestionsForChapter({
      domain: context.domain,
      subject,
      classLevel,
      chapterTitle: activeChapterSummary.chapterTitle,
      chapterMaterial,
    });
  }, [context.isVerified, context.domain, subject, classLevel, activeChapterSummary, chapterMaterial]);

  const progressKey = buildProgressKey(board, classLevel, subject, selectedChapterNumber);
  const currentChapterProgress = progressMap[progressKey] || {
    completedSkills: [],
    bestPracticeScore: 0,
    bestAssessmentScore: 0,
    attempts: 0,
    lastPracticedAt: '',
  };

  const handleMarkSkillPracticed = (skillId: string) => {
    const updated = saveSubjectImprovementProgress(progressKey, (prev) => ({
      ...prev,
      completedSkills: prev.completedSkills.includes(skillId)
        ? prev.completedSkills
        : [...prev.completedSkills, skillId],
    }));
    setProgressMap(updated);
  };

  const handlePracticeSelect = (qId: string, optionIdx: number, correctIdx: number) => {
    const next = { ...practiceAnswers, [qId]: optionIdx };
    setPracticeAnswers(next);
    const totalCorrect = practiceQuestions.filter((q) => next[q.id] === q.correctIndex).length;
    const pct = practiceQuestions.length > 0 ? Math.round((totalCorrect / practiceQuestions.length) * 100) : 0;
    if (optionIdx === correctIdx || pct > 0) {
      const updated = saveSubjectImprovementProgress(progressKey, (prev) => ({
        ...prev,
        bestPracticeScore: Math.max(prev.bestPracticeScore, pct),
      }));
      setProgressMap(updated);
    }
  };

  const handleSubmitAssessment = () => {
    if (practiceQuestions.length === 0) return;
    setAssessmentSubmitted(true);
    const correct = practiceQuestions.filter((q) => assessmentAnswers[q.id] === q.correctIndex).length;
    const pct = Math.round((correct / practiceQuestions.length) * 100);
    const updated = saveSubjectImprovementProgress(progressKey, (prev) => ({
      ...prev,
      bestAssessmentScore: Math.max(prev.bestAssessmentScore, pct),
      attempts: prev.attempts + 1,
    }));
    setProgressMap(updated);
  };

  const handleSpeak = (text: string, lang: 'en-IN' | 'mr-IN' | 'hi-IN') => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setSpeechNotice('Audio speech synthesis is unavailable in this browser.');
      return;
    }
    setSpeechNotice('');
    void speechService.speakSimpleText(text, lang, {
      rate: 0.92,
      onState: (info) => {
        if (info.error) setSpeechNotice(info.error);
      },
    });
  };

  const subjMeta = getSubjectMeta(subject, board);

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-5 space-y-6 pb-16">
      {/* Top Bar */}
      <div className="bg-gradient-to-r from-[#0f2952] via-[#1e3a8a] to-[#0c4a6e] rounded-3xl p-5 sm:p-7 text-white shadow-lg border border-sky-400/30 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-extrabold text-white cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>

          <div className="text-xs font-bold text-amber-300">
            Subject Improvement Studio · Board → Class → Subject → Chapter → Skill Mastery
          </div>
        </div>

        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-display font-black tracking-tight">
            {subjMeta.icon} Subject Improvement &amp; Foundation Mastery
          </h1>
          <p className="text-xs sm:text-sm text-sky-100 max-w-3xl leading-relaxed">
            Strengthen core concepts in English, Marathi, Hindi, Mathematics, Science, and Social Science with interactive skill labs, visual SVG models, step-by-step solving, and verified textbook alignment.
          </p>
        </div>

        {/* Hierarchy Selectors: Board -> Class -> Medium -> Subject */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-white/15">
          <div>
            <label className="block text-[11px] font-bold text-sky-200 uppercase mb-1">1. Education Board</label>
            <select
              value={board}
              onChange={(e) => setBoard(e.target.value as EducationBoard)}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-900/90 border border-white/25 text-xs font-bold text-white cursor-pointer"
            >
              {BOARD_META_LIST.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.fullName} ({b.shortLabel})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-sky-200 uppercase mb-1">2. Class (1–10)</label>
            <select
              value={classLevel}
              onChange={(e) => setClassLevel(e.target.value as ClassLevel)}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-900/90 border border-white/25 text-xs font-bold text-white cursor-pointer"
            >
              {ALL_10_CLASSES_META.map((c) => (
                <option key={c.classLevel} value={c.classLevel}>
                  {c.classLevel} ({c.shortLabel})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-sky-200 uppercase mb-1">3. Medium</label>
            <select
              value={medium}
              onChange={(e) => setMedium(e.target.value as InstructionMedium)}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-900/90 border border-white/25 text-xs font-bold text-white cursor-pointer"
            >
              <option value="English">English Medium</option>
              <option value="Semi-English">Semi-English Medium</option>
              <option value="Marathi">Marathi Medium (मराठी)</option>
              <option value="Hindi">Hindi Medium (हिन्दी)</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-sky-200 uppercase mb-1">4. Subject ({availableSubjects.length})</label>
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value as SubjectName)}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-900/90 border border-white/25 text-xs font-bold text-white cursor-pointer"
            >
              {availableSubjects.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Strict Syllabus Verification Gate */}
      {!context.isVerified ? (
        <div className="bg-amber-50 border-2 border-amber-300 rounded-3xl p-6 space-y-3">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-6 h-6 text-amber-700 shrink-0 mt-0.5" />
            <div className="space-y-1.5">
              <div className="text-xs font-black uppercase tracking-wider text-amber-900">
                [PENDING VERIFICATION] — {getBoardShortLabel(board)} · {classLevel} · {subject}
              </div>
              <h2 className="text-lg font-black text-amber-950">
                Official Chapter Index Verification Pending
              </h2>
              <p className="text-xs sm:text-sm text-amber-900 leading-relaxed">
                {context.syllabus.verificationNote ||
                  'MyStudyZone strictly publishes verified textbook chapter indexes and never fabricates synthetic chapters. Select another verified subject or return later once syllabus verification completes.'}
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT: Verified Chapter List */}
          <aside className="lg:col-span-4 bg-white rounded-3xl border border-slate-200 p-4 space-y-3 shadow-xs">
            <div className="pb-2 border-b border-slate-100">
              <div className="text-[11px] font-black uppercase tracking-wider text-emerald-700">
                Verified Textbook Chapters ({context.syllabus.structuredChapters.length})
              </div>
              <h2 className="text-sm font-black text-slate-900 mt-0.5">
                {context.syllabus.textbookTitle}
              </h2>
              <p className="text-[11px] text-slate-500">
                {context.syllabus.publisher} · {context.syllabus.academicYearEdition}
              </p>
            </div>

            <div className="space-y-1.5 max-h-[540px] overflow-y-auto pr-1">
              {context.syllabus.structuredChapters.map((ch) => {
                const isSelected = ch.chapterNumber === selectedChapterNumber;
                const chKey = buildProgressKey(board, classLevel, subject, ch.chapterNumber);
                const chProg = progressMap[chKey];
                return (
                  <button
                    key={ch.chapterNumber}
                    type="button"
                    onClick={() => setSelectedChapterNumber(ch.chapterNumber)}
                    className={`w-full text-left p-3 rounded-xl border transition cursor-pointer flex items-start justify-between gap-2 ${
                      isSelected
                        ? 'bg-[#0f2952] text-white border-[#0f2952] shadow-xs'
                        : 'bg-slate-50 hover:bg-sky-50 text-slate-800 border-slate-200'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className={`text-[10px] font-bold ${isSelected ? 'text-amber-300' : 'text-slate-500'}`}>
                        Chapter {ch.chapterNumber}
                      </div>
                      <div className="text-xs font-extrabold leading-snug">{ch.chapterTitle}</div>
                    </div>
                    {chProg && chProg.bestAssessmentScore >= 60 && (
                      <CheckCircle2 className={`w-4 h-4 shrink-0 ${isSelected ? 'text-emerald-300' : 'text-emerald-600'}`} />
                    )}
                  </button>
                );
              })}
            </div>
          </aside>

          {/* RIGHT: Active Chapter Improvement Workspace */}
          <div className="lg:col-span-8 space-y-5">
            {/* Workspace Navigation Tabs */}
            <div className="bg-white rounded-2xl border border-slate-200 p-2 flex items-center gap-1.5 overflow-x-auto">
              {[
                { id: 'skills_lab' as const, label: '1. Interactive Skill Lab', icon: Sparkles },
                { id: 'topics_slides' as const, label: '2. Topics, Diagrams & Slides', icon: Presentation },
                { id: 'practice' as const, label: '3. Guided Practice', icon: PenTool },
                { id: 'assessment' as const, label: '4. Chapter Assessment', icon: ClipboardCheck },
                { id: 'progress' as const, label: '5. Mastery Progress', icon: Award },
              ].map((t) => {
                const Icon = t.icon;
                const active = activeTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setActiveTab(t.id)}
                    className={`shrink-0 whitespace-nowrap min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer transition ${
                      active
                        ? 'bg-[#0f2952] text-white'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>

            {speechNotice && (
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs font-semibold text-amber-900">
                {speechNotice}
              </div>
            )}

            {/* TAB 1: SUBJECT-SPECIFIC INTERACTIVE SKILL LAB */}
            {activeTab === 'skills_lab' && (
              <div className="space-y-5">
                {/* Skill Overview Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {skillModules.map((mod) => {
                    const done = currentChapterProgress.completedSkills.includes(mod.id);
                    return (
                      <div
                        key={mod.id}
                        className="p-4 rounded-2xl bg-white border border-slate-200 flex flex-col justify-between gap-3"
                      >
                        <div>
                          <div className="text-[11px] font-bold text-indigo-700 uppercase">
                            {mod.skillFocus}
                          </div>
                          <h3 className="text-sm font-black text-slate-900 mt-0.5">{mod.title}</h3>
                          <p className="text-xs text-slate-600 mt-1 leading-relaxed">{mod.subtitle}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleMarkSkillPracticed(mod.id)}
                          className={`self-start px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer inline-flex items-center gap-1.5 ${
                            done
                              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                              : 'bg-slate-900 text-white hover:bg-slate-800'
                          }`}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{done ? 'Practised ✓' : 'Mark Skill Practised'}</span>
                        </button>
                      </div>
                    );
                  })}
                </div>

                {/* LANGUAGE LABS (ENGLISH / MARATHI / HINDI) */}
                {(context.domain === 'english' ||
                  context.domain === 'marathi' ||
                  context.domain === 'hindi') && (
                  <div className="space-y-5">
                    {/* Grammar & Vocabulary Rules */}
                    <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
                          <Languages className="w-4 h-4 text-indigo-600" />
                          <span>
                            {context.domain === 'marathi'
                              ? 'मराठी व्याकरण, शुद्धलेखन व शब्दसंग्रह सराव'
                              : context.domain === 'hindi'
                              ? 'हिन्दी व्याकरण, वर्तनी व शब्द संपदा अभ्यास'
                              : 'English Grammar, Punctuation & Vocabulary Rules'}
                          </span>
                        </h3>
                        <button
                          type="button"
                          onClick={() =>
                            handleSpeak(
                              GRAMMAR_LAB_LESSONS[context.domain as 'english' | 'marathi' | 'hindi'][0].rule,
                              context.domain === 'marathi'
                                ? 'mr-IN'
                                : context.domain === 'hindi'
                                ? 'hi-IN'
                                : 'en-IN'
                            )
                          }
                          className="px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-800 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                          <span>Listen Rule</span>
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {GRAMMAR_LAB_LESSONS[
                          context.domain as 'english' | 'marathi' | 'hindi'
                        ].map((g, i) => (
                          <div
                            key={i}
                            className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2"
                          >
                            <div className="text-xs font-black text-[#0f2952]">{g.title}</div>
                            <p className="text-xs text-slate-700 leading-relaxed">{g.rule}</p>
                            <ul className="space-y-1 text-[11px] text-slate-600">
                              {g.examples.map((ex, ei) => (
                                <li key={ei}>• {ex}</li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Reading Comprehension + Writing Lab */}
                    {readingLabs.map((lab) => (
                      <div
                        key={lab.id}
                        className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="text-sm font-black text-slate-900">{lab.title}</h3>
                          <button
                            type="button"
                            onClick={() => handleSpeak(lab.passage, lab.lang)}
                            className="px-3 py-1.5 rounded-lg bg-[#0f2952] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <Play className="w-3.5 h-3.5" />
                            <span>Read Aloud</span>
                          </button>
                        </div>

                        <p className="p-4 rounded-xl bg-amber-50/60 border border-amber-200 text-xs sm:text-sm text-slate-800 leading-relaxed">
                          {lab.passage}
                        </p>

                        <div className="space-y-2">
                          <div className="text-xs font-black text-slate-900">{lab.writingPrompt}</div>
                          <textarea
                            rows={4}
                            value={writingDraft}
                            onChange={(e) => setWritingDraft(e.target.value)}
                            placeholder="Write your paragraph, letter, or practice sentences here..."
                            className="w-full p-3 rounded-xl border border-slate-300 text-xs sm:text-sm focus:outline-hidden focus:border-indigo-600"
                          />
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
                            {lab.writingChecklist.map((chk, ci) => (
                              <div
                                key={ci}
                                className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-[11px] font-medium text-slate-700"
                              >
                                ✓ {chk}
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* MATHEMATICS INTERACTIVE LAB */}
                {context.domain === 'mathematics' && (
                  <div className="space-y-5">
                    {/* Number Line + Multiplication Tables */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
                        <h3 className="text-sm font-black text-slate-900">
                          Interactive Number Line (-10 to +10)
                        </h3>
                        <input
                          type="range"
                          min={-10}
                          max={10}
                          value={numberLineVal}
                          onChange={(e) => setNumberLineVal(Number(e.target.value))}
                          className="w-full accent-indigo-600 cursor-pointer"
                        />
                        <div className="flex justify-between text-[10px] font-mono text-slate-500 tabular-nums">
                          <span>-10</span>
                          <span>-5</span>
                          <span>0</span>
                          <span>+5</span>
                          <span>+10</span>
                        </div>
                        <div className="p-3 rounded-xl bg-indigo-50 border border-indigo-200 text-xs space-y-1 tabular-nums">
                          <div>
                            Selected Integer: <strong className="text-indigo-950">{numberLineVal}</strong>
                          </div>
                          <div>
                            Predecessor: <strong>{numberLineVal - 1}</strong> · Successor:{' '}
                            <strong>{numberLineVal + 1}</strong> · Additive Inverse:{' '}
                            <strong>{-numberLineVal}</strong>
                          </div>
                        </div>
                      </div>

                      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="text-sm font-black text-slate-900">
                            Multiplication Table Explorer (1–20)
                          </h3>
                          <select
                            value={selectedTable}
                            onChange={(e) => setSelectedTable(Number(e.target.value))}
                            className="px-2.5 py-1 rounded-lg border border-slate-300 text-xs font-bold cursor-pointer"
                          >
                            {Array.from({ length: 20 }, (_, i) => i + 1).map((n) => (
                              <option key={n} value={n}>
                                Table of {n}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 text-center tabular-nums">
                          {Array.from({ length: 10 }, (_, i) => i + 1).map((m) => (
                            <div
                              key={m}
                              className="p-2 rounded-lg bg-slate-50 border border-slate-200 text-xs font-bold text-slate-800"
                            >
                              {selectedTable} × {m} = <span className="text-indigo-700">{selectedTable * m}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Fraction Visualizer & Step-by-Step Geometry/Percentage Solver */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
                        <h3 className="text-sm font-black text-slate-900">
                          Fraction &amp; Percentage Visualizer
                        </h3>
                        <div className="grid grid-cols-2 gap-3 text-xs">
                          <div>
                            <label className="font-bold text-slate-700 block mb-1">
                              Numerator: {fracNumerator}
                            </label>
                            <input
                              type="range"
                              min={1}
                              max={fracDenominator}
                              value={Math.min(fracNumerator, fracDenominator)}
                              onChange={(e) => setFracNumerator(Number(e.target.value))}
                              className="w-full accent-emerald-600 cursor-pointer"
                            />
                          </div>
                          <div>
                            <label className="font-bold text-slate-700 block mb-1">
                              Denominator: {fracDenominator}
                            </label>
                            <input
                              type="range"
                              min={2}
                              max={12}
                              value={fracDenominator}
                              onChange={(e) => {
                                const nextD = Number(e.target.value);
                                setFracDenominator(nextD);
                                if (fracNumerator > nextD) setFracNumerator(nextD);
                              }}
                              className="w-full accent-indigo-600 cursor-pointer"
                            />
                          </div>
                        </div>
                        <div className="flex gap-1 h-8 rounded-lg overflow-hidden border border-slate-300">
                          {Array.from({ length: fracDenominator }).map((_, i) => (
                            <div
                              key={i}
                              className={`flex-1 ${
                                i < fracNumerator ? 'bg-indigo-600' : 'bg-slate-100'
                              }`}
                            />
                          ))}
                        </div>
                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1 tabular-nums">
                          <div>
                            Fraction: <strong>{fracNumerator}/{fracDenominator}</strong> = Decimal{' '}
                            <strong>{(fracNumerator / fracDenominator).toFixed(2)}</strong> = Percentage{' '}
                            <strong>{Math.round((fracNumerator / fracDenominator) * 100)}%</strong>
                          </div>
                        </div>
                      </div>

                      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
                        <h3 className="text-sm font-black text-slate-900">
                          Step-by-Step Geometry &amp; Percentage Method Solver
                        </h3>
                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <label className="space-y-1">
                            <span className="font-bold text-slate-700">Length (cm)</span>
                            <input
                              type="number"
                              min={1}
                              max={200}
                              value={rectLen}
                              onChange={(e) => setRectLen(Math.max(1, Number(e.target.value) || 1))}
                              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 font-bold"
                            />
                          </label>
                          <label className="space-y-1">
                            <span className="font-bold text-slate-700">Breadth (cm)</span>
                            <input
                              type="number"
                              min={1}
                              max={200}
                              value={rectBreadth}
                              onChange={(e) => setRectBreadth(Math.max(1, Number(e.target.value) || 1))}
                              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 font-bold"
                            />
                          </label>
                        </div>
                        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs space-y-1 tabular-nums">
                          <div className="font-black text-emerald-950">Step-by-Step Solution:</div>
                          <div>1. Perimeter = 2 × (l + b) = 2 × ({rectLen} + {rectBreadth}) = 2 × {rectLen + rectBreadth} = <strong>{2 * (rectLen + rectBreadth)} cm</strong></div>
                          <div>2. Area = l × b = {rectLen} × {rectBreadth} = <strong>{rectLen * rectBreadth} sq. cm</strong></div>
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-xs pt-1">
                          <label className="space-y-1">
                            <span className="font-bold text-slate-700">Amount (₹)</span>
                            <input
                              type="number"
                              min={1}
                              value={percentBase}
                              onChange={(e) => setPercentBase(Math.max(1, Number(e.target.value) || 1))}
                              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 font-bold"
                            />
                          </label>
                          <label className="space-y-1">
                            <span className="font-bold text-slate-700">Rate (%)</span>
                            <input
                              type="number"
                              min={1}
                              max={100}
                              value={percentRate}
                              onChange={(e) => setPercentRate(Math.max(1, Number(e.target.value) || 1))}
                              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 font-bold"
                            />
                          </label>
                        </div>
                        <div className="text-xs font-bold text-slate-700 tabular-nums">
                          Method: ({percentRate} / 100) × {percentBase} = <span className="text-indigo-700">{((percentRate / 100) * percentBase).toFixed(2)}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* SCIENCE PRACTICAL & VISUAL LAB */}
                {context.domain === 'science' && (
                  <div className="space-y-4">
                    <SubjectVisualDiagramCard
                      subject={subject}
                      chapterTitle={activeChapterSummary?.chapterTitle || ''}
                    />
                    <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
                      <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
                        <FlaskConical className="w-4 h-4 text-emerald-700" />
                        <span>Safe Home &amp; Classroom Science Observations</span>
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        {SCIENCE_EXPERIMENT_CARDS.map((exp) => (
                          <div
                            key={exp.id}
                            className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs"
                          >
                            <div className="font-black text-slate-900">{exp.title}</div>
                            <p className="text-slate-600">{exp.aim}</p>
                            <ol className="list-decimal pl-4 space-y-1 text-slate-700">
                              {exp.steps.map((st, si) => (
                                <li key={si}>{st}</li>
                              ))}
                            </ol>
                            <div className="pt-1 font-bold text-emerald-800">{exp.takeaway}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* SOCIAL SCIENCE TIMELINE & MAP LAB */}
                {context.domain === 'social_science' && (
                  <div className="space-y-4">
                    <SubjectVisualDiagramCard
                      subject={subject}
                      chapterTitle={activeChapterSummary?.chapterTitle || ''}
                    />
                    <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
                      <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
                        <Compass className="w-4 h-4 text-amber-700" />
                        <span>Chronological History &amp; Civics Timeline</span>
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                        {SOCIAL_TIMELINE_NODES.map((node, ni) => (
                          <div
                            key={ni}
                            className="p-3.5 rounded-xl bg-amber-50/50 border border-amber-200 space-y-1 text-xs"
                          >
                            <div className="text-[11px] font-black text-amber-900">{node.span}</div>
                            <div className="font-black text-slate-900">{node.era}</div>
                            <p className="text-slate-700 leading-relaxed">{node.note}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* OTHER SUBJECTS LAB */}
                {context.domain === 'other' && chapterMaterial && (
                  <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
                    <h3 className="text-sm font-black text-slate-900">
                      Core Chapter Skill Focus: {chapterMaterial.chapterTitle}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                      {chapterMaterial.overview}
                    </p>
                    <ul className="space-y-2 text-xs text-slate-800">
                      {chapterMaterial.keyPoints.slice(0, 5).map((kp, i) => (
                        <li key={i} className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                          • {kp}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: TOPICS, INTERACTIVE DIAGRAMS & CHAPTER SLIDE PRESENTATION */}
            {activeTab === 'topics_slides' && chapterMaterial && (
              <div className="space-y-5">
                <ChapterPresentationPlayer
                  chapter={chapterMaterial}
                  board={board}
                  classLevel={classLevel}
                  subject={subject}
                  medium={medium}
                />

                <SubjectVisualDiagramCard
                  subject={subject}
                  chapterTitle={chapterMaterial.chapterTitle}
                />

                {chapterMaterial.topicWiseExplanations &&
                  chapterMaterial.topicWiseExplanations.length > 0 && (
                    <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
                      <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
                        <Layers className="w-4 h-4 text-indigo-600" />
                        <span>Chapter Topic Breakdown</span>
                      </h3>
                      <div className="space-y-2.5">
                        {chapterMaterial.topicWiseExplanations.map((topic, ti) => (
                          <div
                            key={ti}
                            className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5"
                          >
                            <div className="text-xs sm:text-sm font-black text-[#0f2952]">
                              {topic.topicTitle}
                            </div>
                            <p className="text-xs text-slate-700 leading-relaxed">{topic.explanation}</p>
                            <div className="text-[11px] font-semibold text-emerald-800">
                              Key Takeaway: {topic.keyTakeaway}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
              </div>
            )}

            {/* TAB 3: GUIDED PRACTICE WITH STEP-BY-STEP EXPLANATIONS */}
            {activeTab === 'practice' && (
              <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div>
                    <h3 className="text-sm font-black text-slate-900">
                      Guided Practice · {activeChapterSummary?.chapterTitle}
                    </h3>
                    <p className="text-xs text-slate-500">
                      Instant feedback and step-by-step working for every question.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPracticeAnswers({})}
                    className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset Practice</span>
                  </button>
                </div>

                <div className="space-y-4">
                  {practiceQuestions.map((q, qi) => {
                    const chosen = practiceAnswers[q.id];
                    const isAnswered = chosen !== undefined;
                    const isRight = chosen === q.correctIndex;
                    return (
                      <div
                        key={q.id}
                        className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="text-xs sm:text-sm font-bold text-slate-900">
                            Q{qi + 1}. {q.prompt}
                          </div>
                          <span className="text-[10px] font-bold text-indigo-700 shrink-0">
                            {q.skillTag}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {q.options.map((opt, oi) => {
                            const selected = chosen === oi;
                            let btnStyle = 'bg-white border-slate-300 text-slate-800 hover:bg-sky-50';
                            if (isAnswered) {
                              if (oi === q.correctIndex) {
                                btnStyle = 'bg-emerald-50 border-emerald-500 text-emerald-950 font-bold';
                              } else if (selected) {
                                btnStyle = 'bg-rose-50 border-rose-500 text-rose-950 font-bold';
                              }
                            }
                            return (
                              <button
                                key={oi}
                                type="button"
                                onClick={() => handlePracticeSelect(q.id, oi, q.correctIndex)}
                                className={`p-2.5 rounded-lg border text-left text-xs cursor-pointer transition ${btnStyle}`}
                              >
                                {String.fromCharCode(65 + oi)}. {opt}
                              </button>
                            );
                          })}
                        </div>

                        {isAnswered && (
                          <div
                            className={`p-3 rounded-lg border text-xs space-y-1.5 ${
                              isRight
                                ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                                : 'bg-amber-50 border-amber-200 text-amber-950'
                            }`}
                          >
                            <div className="font-bold">
                              {isRight ? 'Correct!' : 'Review Explanation:'} {q.explanation}
                            </div>
                            {q.stepByStep && q.stepByStep.length > 0 && (
                              <ul className="list-disc pl-4 space-y-0.5">
                                {q.stepByStep.map((st, si) => (
                                  <li key={si}>{st}</li>
                                ))}
                              </ul>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB 4: SCORED CHAPTER ASSESSMENT */}
            {activeTab === 'assessment' && (
              <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div>
                    <h3 className="text-sm font-black text-slate-900">
                      Chapter Mastery Assessment ({practiceQuestions.length} Questions)
                    </h3>
                    <p className="text-xs text-slate-500">
                      Answer all questions and submit to update your Chapter Mastery score.
                    </p>
                  </div>
                  {assessmentSubmitted && (
                    <button
                      type="button"
                      onClick={() => {
                        setAssessmentAnswers({});
                        setAssessmentSubmitted(false);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-bold cursor-pointer"
                    >
                      Retake Assessment
                    </button>
                  )}
                </div>

                {assessmentSubmitted && (
                  <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-300 flex flex-wrap items-center justify-between gap-2">
                    <div className="text-sm font-black text-emerald-950 tabular-nums">
                      Score:{' '}
                      {practiceQuestions.filter((q) => assessmentAnswers[q.id] === q.correctIndex).length} /{' '}
                      {practiceQuestions.length} (
                      {Math.round(
                        (practiceQuestions.filter((q) => assessmentAnswers[q.id] === q.correctIndex).length /
                          Math.max(1, practiceQuestions.length)) *
                          100
                      )}
                      %)
                    </div>
                    <span className="text-xs font-bold text-emerald-800">
                      Saved to Mastery Progress
                    </span>
                  </div>
                )}

                <div className="space-y-3">
                  {practiceQuestions.map((q, qi) => (
                    <div
                      key={q.id}
                      className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5"
                    >
                      <div className="text-xs sm:text-sm font-bold text-slate-900">
                        {qi + 1}. {q.prompt}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {q.options.map((opt, oi) => {
                          const selected = assessmentAnswers[q.id] === oi;
                          let cls = 'bg-white border-slate-300 text-slate-800';
                          if (assessmentSubmitted) {
                            if (oi === q.correctIndex) {
                              cls = 'bg-emerald-50 border-emerald-500 text-emerald-950 font-bold';
                            } else if (selected) {
                              cls = 'bg-rose-50 border-rose-500 text-rose-950 font-bold';
                            }
                          } else if (selected) {
                            cls = 'bg-indigo-600 border-indigo-600 text-white font-bold';
                          }
                          return (
                            <button
                              key={oi}
                              type="button"
                              disabled={assessmentSubmitted}
                              onClick={() =>
                                setAssessmentAnswers((prev) => ({ ...prev, [q.id]: oi }))
                              }
                              className={`p-2.5 rounded-lg border text-left text-xs cursor-pointer transition ${cls}`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>

                {!assessmentSubmitted && practiceQuestions.length > 0 && (
                  <button
                    type="button"
                    onClick={handleSubmitAssessment}
                    className="px-5 py-2.5 rounded-xl bg-[#0f2952] hover:bg-[#1e3a8a] text-white text-xs font-black cursor-pointer"
                  >
                    Submit Assessment &amp; Record Progress
                  </button>
                )}
              </div>
            )}

            {/* TAB 5: PERSISTENT PROGRESS TRACKING */}
            {activeTab === 'progress' && (
              <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
                <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
                  <Award className="w-4 h-4 text-amber-600" />
                  <span>
                    Subject Improvement Progress · {board} · {classLevel} · {subject}
                  </span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 tabular-nums">
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="text-[11px] font-bold text-slate-500 uppercase">Skills Practised</div>
                    <div className="text-2xl font-black text-slate-900 mt-1">
                      {currentChapterProgress.completedSkills.length} / {skillModules.length}
                    </div>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="text-[11px] font-bold text-slate-500 uppercase">Best Practice Accuracy</div>
                    <div className="text-2xl font-black text-indigo-700 mt-1">
                      {currentChapterProgress.bestPracticeScore}%
                    </div>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="text-[11px] font-bold text-slate-500 uppercase">Best Assessment Score</div>
                    <div className="text-2xl font-black text-emerald-700 mt-1">
                      {currentChapterProgress.bestAssessmentScore}% ({currentChapterProgress.attempts} tries)
                    </div>
                  </div>
                </div>

                {onNavigateTab && (
                  <div className="pt-2 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => onNavigateTab('study-materials', subject)}
                      className="px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>Open Full Study Notes</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigateTab('educational-games', subject)}
                      className="px-3.5 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Play {subject} Educational Games</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
