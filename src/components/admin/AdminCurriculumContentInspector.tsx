import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  ExternalLink,
  FileSpreadsheet,
  FileText,
  HelpCircle,
  Layers,
  Library,
  Lock,
  PlayCircle,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { SubjectVisualDiagramCard } from '../ChapterPresentationAndVisuals';
import { LessonAudioNarratorBar } from '../LessonAudioNarratorBar';
import { useApp } from '../../context/AppContext';
import type {
  ChapterStudyMaterial,
  ClassLevel,
  EducationBoard,
  InstructionMedium,
  QuizLevel,
  SubjectName,
} from '../../types';
import { ALL_10_CLASSES, getSubjectsForClass } from '../../data/classCurriculumConfig';
import { getOfficialTextbooksForBoardClass } from '../../data/studyLibrary/textbookLibraryData';
import {
  getStudyMaterialChaptersIndex,
  getStudyMaterialForChapter,
} from '../../data/notes/studyMaterialsData';
import {
  getAllWorksheetsForClass,
  preloadWorksheetsForClassAndSubject,
} from '../../data/worksheetsData';
import { getExamPapersForSubject } from '../../data/studyLibrary/examPapersData';
import { getVideoLessonsForSubject } from '../../data/studyLibrary/videoLessonsData';
import {
  GRAMMAR_LANGUAGES,
  GRAMMAR_TOPIC_CLASS_METADATA,
  GRAMMAR_TOPICS,
  parseClassNumberFromLabel,
  type GrammarLanguageId,
} from '../../data/grammarCentreData';
import {
  WRITING_FORMATS,
  WRITING_GUIDE_ENTRIES,
  getWritingEntryTierRange,
  type WritingLanguageId,
} from '../../data/essayWritingData';
import {
  CURATED_MASTER_ACTIVITY_BANK,
  isActivityApplicableForStudent,
} from '../../data/dailyActivityBank';
import {
  getEffectiveSyllabusForConsumer,
  listCentralSyllabusEntries,
} from '../../services/centralSyllabusService';
import { getAvailableMediumsForBoard } from '../../services/specialContentFirestoreService';
import {
  fetchExternalChapterBundle,
  loadExternalSyllabusManifest,
  mergeSingleExternalVerifiedChapter,
  type ExternalChapterBundlePayload,
  type ExternalSyllabusManifest,
} from '../../services/studyContentDeliveryService';
import { ALL_BOARDS, getBoardDisplayName } from '../../utils/subscriptionAccess';
import type { AdminJumpTarget } from './adminCatalogConfig';

interface AdminCurriculumContentInspectorProps {
  initialBoard?: EducationBoard;
  initialClass?: ClassLevel;
  onJumpToSection?: (target: AdminJumpTarget) => void;
}

type InspectorTabId =
  | 'syllabus'
  | 'chapters'
  | 'worksheets'
  | 'quizzes'
  | 'extras'
  | 'matrix';

function isValidExternalUrl(raw?: string | null): boolean {
  if (!raw || typeof raw !== 'string') return false;
  const trimmed = raw.trim();
  if (!trimmed || trimmed === '#' || trimmed.includes('example.com')) return false;
  return /^https?:\/\/[^\s]+$/i.test(trimmed);
}

function mapMediumToLangId(medium: InstructionMedium): GrammarLanguageId & WritingLanguageId {
  if (medium === 'Marathi') return 'marathi';
  if (medium === 'Hindi') return 'hindi';
  return 'english';
}

export const AdminCurriculumContentInspector: React.FC<AdminCurriculumContentInspectorProps> = ({
  initialBoard = 'Maharashtra',
  initialClass = 'Class 5',
  onJumpToSection,
}) => {
  const { allQuestions, ensureContentBankHydrated } = useApp();

  const [selectedBoard, setSelectedBoard] = useState<EducationBoard>(initialBoard);
  const [selectedClass, setSelectedClass] = useState<ClassLevel>(initialClass);

  const availableMediums = useMemo(
    () => getAvailableMediumsForBoard(selectedBoard),
    [selectedBoard]
  );
  const [selectedMedium, setSelectedMedium] = useState<InstructionMedium>(
    availableMediums[0] || 'English'
  );

  const availableSubjects = useMemo(
    () => getSubjectsForClass(selectedClass, selectedBoard),
    [selectedClass, selectedBoard]
  );
  const [selectedSubject, setSelectedSubject] = useState<SubjectName>(
    availableSubjects[0] || 'Mathematics'
  );

  const [activeTab, setActiveTab] = useState<InspectorTabId>('syllabus');
  const [selectedChapterNumber, setSelectedChapterNumber] = useState<number>(1);
  const [selectedWorksheetId, setSelectedWorksheetId] = useState<string>('');
  const [quizLevelFilter, setQuizLevelFilter] = useState<'ALL' | QuizLevel>('ALL');

  // Live async hydration & external bundle health state
  const [manifest, setManifest] = useState<ExternalSyllabusManifest | null>(null);
  const [externalBundle, setExternalBundle] = useState<ExternalChapterBundlePayload | null>(null);
  const [bundleLoading, setBundleLoading] = useState<boolean>(false);
  const [bundleError, setBundleError] = useState<string | null>(null);
  const [hydrationState, setHydrationState] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle');
  const [hydrationError, setHydrationError] = useState<string | null>(null);

  useEffect(() => {
    setSelectedBoard(initialBoard);
  }, [initialBoard]);

  useEffect(() => {
    setSelectedClass(initialClass);
  }, [initialClass]);

  useEffect(() => {
    if (!availableMediums.includes(selectedMedium as Exclude<typeof availableMediums[number], never>)) {
      setSelectedMedium(availableMediums[0] || 'English');
    }
  }, [availableMediums, selectedMedium]);

  useEffect(() => {
    if (!availableSubjects.includes(selectedSubject)) {
      setSelectedSubject(availableSubjects[0] || 'Mathematics');
    }
  }, [availableSubjects, selectedSubject]);

  useEffect(() => {
    let active = true;
    setHydrationState('loading');
    setHydrationError(null);
    Promise.all([
      ensureContentBankHydrated('all'),
      loadExternalSyllabusManifest().catch(() => null),
    ])
      .then(([, loadedManifest]) => {
        if (!active) return;
        setManifest(loadedManifest);
        setHydrationState('ready');
      })
      .catch((err) => {
        if (!active) return;
        setHydrationState('error');
        setHydrationError(
          err instanceof Error ? err.message : 'Failed to hydrate curriculum bank.'
        );
      });
    return () => {
      active = false;
    };
  }, [ensureContentBankHydrated]);

  useEffect(() => {
    let active = true;
    setBundleLoading(true);
    setBundleError(null);
    fetchExternalChapterBundle({
      board: selectedBoard,
      classLevel: selectedClass,
      subject: selectedSubject,
      medium: selectedMedium,
    })
      .then((bundle) => {
        if (!active) return;
        setExternalBundle(bundle);
      })
      .catch((err) => {
        if (!active) return;
        setExternalBundle(null);
        setBundleError(err instanceof Error ? err.message : 'Unable to fetch syllabus bundle.');
      })
      .finally(() => {
        if (active) setBundleLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedBoard, selectedClass, selectedSubject, selectedMedium]);

  // Core student-facing curriculum datasets (100% read-only)
  const effectiveSyllabus = useMemo(
    () =>
      getEffectiveSyllabusForConsumer({
        board: selectedBoard,
        classLevel: selectedClass,
        subject: selectedSubject,
        medium: selectedMedium,
      }),
    [selectedBoard, selectedClass, selectedSubject, selectedMedium]
  );

  const textbooksForClass = useMemo(
    () => getOfficialTextbooksForBoardClass(selectedBoard, selectedClass, selectedMedium),
    [selectedBoard, selectedClass, selectedMedium]
  );

  const subjectTextbook = useMemo(
    () => textbooksForClass.find((t) => t.subject === selectedSubject) || null,
    [textbooksForClass, selectedSubject]
  );

  const chaptersIndex = useMemo(
    () =>
      getStudyMaterialChaptersIndex(
        selectedBoard,
        selectedClass,
        selectedSubject,
        selectedMedium
      ),
    [selectedBoard, selectedClass, selectedSubject, selectedMedium]
  );

  useEffect(() => {
    if (chaptersIndex.length > 0 && !chaptersIndex.some((c) => c.chapterNumber === selectedChapterNumber)) {
      setSelectedChapterNumber(chaptersIndex[0].chapterNumber);
    }
  }, [chaptersIndex, selectedChapterNumber]);

  const activeChapterMaterial: ChapterStudyMaterial | null = useMemo(() => {
    if (chaptersIndex.length === 0) return null;
    const base = getStudyMaterialForChapter(
      selectedBoard,
      selectedClass,
      selectedSubject,
      selectedChapterNumber,
      selectedMedium
    );
    return mergeSingleExternalVerifiedChapter(base, selectedChapterNumber, externalBundle);
  }, [
    chaptersIndex.length,
    selectedBoard,
    selectedClass,
    selectedSubject,
    selectedChapterNumber,
    selectedMedium,
    externalBundle,
  ]);

  const [wsRev, setWsRev] = useState(0);
  useEffect(() => {
    let cancelled = false;
    void preloadWorksheetsForClassAndSubject(selectedClass, selectedBoard).then(() => {
      if (!cancelled) setWsRev((r) => r + 1);
    });
    return () => {
      cancelled = true;
    };
  }, [selectedClass, selectedBoard]);

  const classWorksheets = useMemo(() => {
    void wsRev;
    return getAllWorksheetsForClass(selectedClass, selectedBoard);
  }, [selectedClass, selectedBoard, wsRev]);

  const subjectWorksheets = useMemo(
    () => classWorksheets.filter((w) => w.subject === selectedSubject),
    [classWorksheets, selectedSubject]
  );

  useEffect(() => {
    if (subjectWorksheets.length > 0) {
      if (!subjectWorksheets.some((w) => w.id === selectedWorksheetId)) {
        setSelectedWorksheetId(subjectWorksheets[0].id);
      }
    } else {
      setSelectedWorksheetId('');
    }
  }, [subjectWorksheets, selectedWorksheetId]);

  const activeWorksheet = useMemo(
    () => subjectWorksheets.find((w) => w.id === selectedWorksheetId) || subjectWorksheets[0] || null,
    [subjectWorksheets, selectedWorksheetId]
  );

  const subjectQuestions = useMemo(
    () =>
      allQuestions.filter(
        (q) =>
          (q.board || 'Maharashtra') === selectedBoard &&
          q.classLevel === selectedClass &&
          q.subject === selectedSubject
      ),
    [allQuestions, selectedBoard, selectedClass, selectedSubject]
  );

  const filteredQuestions = useMemo(
    () =>
      quizLevelFilter === 'ALL'
        ? subjectQuestions
        : subjectQuestions.filter((q) => q.level === quizLevelFilter),
    [subjectQuestions, quizLevelFilter]
  );

  const questionCountsByLevel = useMemo(() => {
    const counts: Record<QuizLevel, number> = { 1: 0, 2: 0, 3: 0, 4: 0 };
    for (const q of subjectQuestions) {
      const lvl = (q.level ?? 1) as QuizLevel;
      if (lvl >= 1 && lvl <= 4) {
        counts[lvl] += 1;
      }
    }
    return counts;
  }, [subjectQuestions]);

  const classNum = parseClassNumberFromLabel(selectedClass);
  const langId = mapMediumToLangId(selectedMedium);

  const applicableGrammar = useMemo(
    () =>
      GRAMMAR_TOPICS.filter((topic) => {
        const meta = GRAMMAR_TOPIC_CLASS_METADATA[topic.id];
        if (!meta) return true;
        return classNum >= meta.minClass && classNum <= meta.maxClass;
      }),
    [classNum]
  );

  const applicableWritingEntries = useMemo(
    () =>
      WRITING_GUIDE_ENTRIES.filter((entry) => {
        const range = getWritingEntryTierRange(entry.classTier);
        const matchesClass = classNum >= range.minClass && classNum <= range.maxClass;
        const matchesLang = entry.language === langId || entry.language === 'english';
        return matchesClass && matchesLang;
      }),
    [classNum, langId]
  );

  const applicableDailyActivities = useMemo(() => {
    const forClassMedium = CURATED_MASTER_ACTIVITY_BANK.filter((item) =>
      isActivityApplicableForStudent(item, selectedBoard, selectedClass, selectedMedium)
    );
    const matchingSubject = forClassMedium.filter((a) => a.subject === selectedSubject);
    return {
      subjectMatches: matchingSubject,
      allClassCount: forClassMedium.length,
    };
  }, [selectedBoard, selectedClass, selectedMedium, selectedSubject]);

  const examPapers = useMemo(
    () => getExamPapersForSubject(selectedBoard, selectedClass, selectedSubject, selectedMedium),
    [selectedBoard, selectedClass, selectedSubject, selectedMedium]
  );

  const videoLessons = useMemo(
    () => getVideoLessonsForSubject(selectedBoard, selectedClass, selectedSubject, selectedMedium),
    [selectedBoard, selectedClass, selectedSubject, selectedMedium]
  );

  // Health & Missing Content Diagnostics for Selected (Board, Class, Medium, Subject)
  const diagnostics = useMemo(() => {
    const issues: { severity: 'error' | 'warning'; area: string; detail: string }[] = [];

    if (hydrationState === 'error') {
      issues.push({
        severity: 'error',
        area: 'Question Bank Hydration',
        detail: hydrationError || 'Failed to load full question bank.',
      });
    }
    if (bundleError) {
      issues.push({
        severity: 'error',
        area: 'External Syllabus Bundle',
        detail: bundleError,
      });
    }
    if (!effectiveSyllabus.chapterTitles || effectiveSyllabus.chapterTitles.length === 0) {
      issues.push({
        severity: 'error',
        area: 'Syllabus Chapters',
        detail: `No syllabus chapters found for ${selectedBoard} · ${selectedClass} · ${selectedSubject}.`,
      });
    }
    if (
      effectiveSyllabus.mode !== 'legacy_fallback' &&
      effectiveSyllabus.verificationStatus !== 'VERIFIED'
    ) {
      issues.push({
        severity: 'warning',
        area: 'Syllabus Verification',
        detail: `Status is ${effectiveSyllabus.verificationStatus} (awaiting VERIFIED lock).`,
      });
    }
    if (chaptersIndex.length === 0) {
      issues.push({
        severity: 'error',
        area: 'Study Material Index',
        detail: 'Study material chapter list returned empty.',
      });
    }
    if (activeChapterMaterial) {
      if (!activeChapterMaterial.keyPoints || activeChapterMaterial.keyPoints.length === 0) {
        issues.push({
          severity: 'warning',
          area: `Chapter ${activeChapterMaterial.chapterNumber} Notes`,
          detail: 'Key study notes array is empty.',
        });
      }
      if (
        !activeChapterMaterial.textbookExerciseSolutions ||
        activeChapterMaterial.textbookExerciseSolutions.length === 0
      ) {
        issues.push({
          severity: 'warning',
          area: `Chapter ${activeChapterMaterial.chapterNumber} Solutions`,
          detail: 'Textbook exercise solutions section is empty for this chapter.',
        });
      }
    }
    if (subjectWorksheets.length === 0) {
      issues.push({
        severity: 'warning',
        area: 'Worksheets',
        detail: `No worksheets mapped directly to ${selectedSubject} in ${selectedClass} (${selectedBoard}).`,
      });
    }
    if (subjectQuestions.length === 0) {
      issues.push({
        severity: 'warning',
        area: 'Quiz Question Bank',
        detail: `0 quiz questions loaded for ${selectedBoard} · ${selectedClass} · ${selectedSubject}.`,
      });
    } else {
      const missingLevels = ([1, 2, 3, 4] as QuizLevel[]).filter(
        (lvl) => questionCountsByLevel[lvl] === 0
      );
      if (missingLevels.length > 0) {
        issues.push({
          severity: 'warning',
          area: 'Quiz Level Coverage',
          detail: `No questions in Level(s): ${missingLevels.join(', ')}.`,
        });
      }
    }

    if (subjectTextbook) {
      if (!isValidExternalUrl(subjectTextbook.officialReadUrl)) {
        issues.push({
          severity: 'warning',
          area: 'Textbook Official URL',
          detail: 'Official textbook read URL is missing or malformed.',
        });
      }
      if (
        subjectTextbook.secondaryPortalUrl &&
        !isValidExternalUrl(subjectTextbook.secondaryPortalUrl)
      ) {
        issues.push({
          severity: 'warning',
          area: 'Textbook Secondary Portal URL',
          detail: 'Secondary textbook portal URL is malformed.',
        });
      }
    }

    const brokenVideoCount = videoLessons.filter(
      (v) => !isValidExternalUrl(v.officialVideoPortalUrl) && !isValidExternalUrl(v.embedUrl)
    ).length;
    if (brokenVideoCount > 0) {
      issues.push({
        severity: 'warning',
        area: 'Video Lesson Links',
        detail: `${brokenVideoCount} video lesson(s) have missing/invalid portal URLs.`,
      });
    }

    const brokenPaperCount = [...examPapers.modelPapers, ...examPapers.pyqPapers].filter(
      (p) => !isValidExternalUrl(p.officialPortalUrl)
    ).length;
    if (brokenPaperCount > 0) {
      issues.push({
        severity: 'warning',
        area: 'Exam Paper Links',
        detail: `${brokenPaperCount} paper(s) have missing/invalid official portal URLs.`,
      });
    }

    return issues;
  }, [
    hydrationState,
    hydrationError,
    bundleError,
    effectiveSyllabus,
    selectedBoard,
    selectedClass,
    selectedSubject,
    chaptersIndex.length,
    activeChapterMaterial,
    subjectWorksheets.length,
    subjectQuestions.length,
    questionCountsByLevel,
    subjectTextbook,
    videoLessons,
    examPapers,
  ]);

  // All 10 Classes Matrix for Selected Board
  const classMatrixRows = useMemo(() => {
    return ALL_10_CLASSES.map((cls) => {
      const subjects = getSubjectsForClass(cls, selectedBoard);
      const textbooks = getOfficialTextbooksForBoardClass(selectedBoard, cls);
      const syllabusEntries = listCentralSyllabusEntries({
        board: selectedBoard,
        classLevel: cls,
      });
      const verifiedCount = syllabusEntries.filter(
        (e) => e.verificationStatus === 'VERIFIED'
      ).length;
      const chaptersTotal = textbooks.reduce((sum, tb) => sum + tb.totalChapters, 0);
      const worksheetsTotal = getAllWorksheetsForClass(cls, selectedBoard).length;
      const questionsTotal = allQuestions.filter(
        (q) => (q.board || 'Maharashtra') === selectedBoard && q.classLevel === cls
      ).length;
      const activitiesTotal = CURATED_MASTER_ACTIVITY_BANK.filter((a) =>
        isActivityApplicableForStudent(a, selectedBoard, cls, selectedMedium)
      ).length;

      const isHealthy =
        subjects.length > 0 &&
        textbooks.length > 0 &&
        chaptersTotal > 0 &&
        worksheetsTotal > 0;

      return {
        classLevel: cls,
        subjectsCount: subjects.length,
        textbooksCount: textbooks.length,
        syllabusCount: syllabusEntries.length,
        verifiedCount,
        chaptersTotal,
        worksheetsTotal,
        questionsTotal,
        activitiesTotal,
        isHealthy,
      };
    });
  }, [selectedBoard, selectedMedium, allQuestions]);

  const currentClassIdx = ALL_10_CLASSES.indexOf(selectedClass);
  const handlePrevClass = () => {
    if (currentClassIdx > 0) setSelectedClass(ALL_10_CLASSES[currentClassIdx - 1]);
  };
  const handleNextClass = () => {
    if (currentClassIdx < ALL_10_CLASSES.length - 1) {
      setSelectedClass(ALL_10_CLASSES[currentClassIdx + 1]);
    }
  };

  return (
    <div className="space-y-5">
      {/* Read-Only Governance Header */}
      <div className="rounded-3xl bg-gradient-to-r from-emerald-950 via-slate-900 to-indigo-950 text-white p-5 sm:p-6 shadow-md border border-emerald-500/30">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-[11px] font-black uppercase tracking-wider">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Read-Only Curriculum &amp; Content Inspector</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-display font-black tracking-tight">
              All Boards &amp; Classes (Std 1–10) Live Student Content Audit
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 max-w-3xl leading-relaxed">
              Inspect genuine student-facing syllabus, chapters, notes, textbook solutions, worksheets,
              grammar, essays, quizzes &amp; activities across Maharashtra State Board, CBSE, and ICSE.
              <span className="text-amber-300 font-bold">
                {' '}
                Strictly read-only — does not alter student profiles, subscriptions, or permissions.
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0 text-xs">
            <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 border border-white/15 font-bold">
              <Lock className="w-3.5 h-3.5 text-amber-300" />
              <span>Zero Student Mutations</span>
            </span>
            {onJumpToSection && (
              <button
                type="button"
                onClick={() =>
                  onJumpToSection({
                    categoryId: 'student_learning',
                    subsectionId: 'study-library-cms',
                    board: selectedBoard,
                    classLevel: selectedClass,
                  })
                }
                className="px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black cursor-pointer transition-colors"
              >
                Open Study Library CMS
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 4-Way Board -> Class -> Medium -> Subject Selector */}
      <div className="bg-white rounded-3xl p-4 sm:p-5 border-2 border-indigo-100 shadow-xs space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          {/* Board Selector */}
          <div>
            <label
              htmlFor="admin-inspector-board"
              className="block text-[11px] font-black uppercase tracking-wider text-slate-600 mb-1"
            >
              1. Education Board
            </label>
            <select
              id="admin-inspector-board"
              value={selectedBoard}
              onChange={(e) => setSelectedBoard(e.target.value as EducationBoard)}
              className="w-full px-3 py-2.5 rounded-xl border-2 border-slate-200 focus:border-indigo-500 bg-slate-50 font-bold text-slate-900 cursor-pointer"
            >
              {ALL_BOARDS.map((b) => (
                <option key={b} value={b}>
                  {getBoardDisplayName(b)}
                </option>
              ))}
            </select>
          </div>

          {/* Class Selector with Quick Prev / Next */}
          <div>
            <label
              htmlFor="admin-inspector-class"
              className="block text-[11px] font-black uppercase tracking-wider text-slate-600 mb-1"
            >
              2. Class (Standard 1–10)
            </label>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handlePrevClass}
                disabled={currentClassIdx <= 0}
                title="Previous Class"
                className="p-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-indigo-50 disabled:opacity-40 text-slate-700 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <select
                id="admin-inspector-class"
                value={selectedClass}
                onChange={(e) => setSelectedClass(e.target.value as ClassLevel)}
                className="flex-1 px-3 py-2.5 rounded-xl border-2 border-slate-200 focus:border-indigo-500 bg-slate-50 font-bold text-slate-900 cursor-pointer"
              >
                {ALL_10_CLASSES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleNextClass}
                disabled={currentClassIdx >= ALL_10_CLASSES.length - 1}
                title="Next Class"
                className="p-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-indigo-50 disabled:opacity-40 text-slate-700 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Medium Selector */}
          <div>
            <label
              htmlFor="admin-inspector-medium"
              className="block text-[11px] font-black uppercase tracking-wider text-slate-600 mb-1"
            >
              3. Instruction Medium ({availableMediums.length})
            </label>
            <select
              id="admin-inspector-medium"
              value={selectedMedium}
              onChange={(e) => setSelectedMedium(e.target.value as InstructionMedium)}
              className="w-full px-3 py-2.5 rounded-xl border-2 border-slate-200 focus:border-indigo-500 bg-slate-50 font-bold text-slate-900 cursor-pointer"
            >
              {availableMediums.map((m) => (
                <option key={m} value={m}>
                  {m} Medium
                </option>
              ))}
            </select>
          </div>

          {/* Subject Selector */}
          <div>
            <label
              htmlFor="admin-inspector-subject"
              className="block text-[11px] font-black uppercase tracking-wider text-slate-600 mb-1"
            >
              4. Subject ({availableSubjects.length} in Class)
            </label>
            <select
              id="admin-inspector-subject"
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value as SubjectName)}
              className="w-full px-3 py-2.5 rounded-xl border-2 border-slate-200 focus:border-indigo-500 bg-slate-50 font-bold text-slate-900 cursor-pointer"
            >
              {availableSubjects.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* 1-Click Class Strip (1 to 10) */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {ALL_10_CLASSES.map((cls) => {
            const active = cls === selectedClass;
            return (
              <button
                key={cls}
                type="button"
                onClick={() => setSelectedClass(cls)}
                className={`px-3 py-1.5 rounded-xl text-xs font-black shrink-0 transition-all cursor-pointer ${
                  active
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-slate-100 hover:bg-indigo-50 text-slate-700'
                }`}
              >
                {cls}
              </button>
            );
          })}
        </div>
      </div>

      {/* Live Loading & Content Health Diagnostics Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
        <div className="p-3.5 rounded-2xl bg-gradient-to-br from-emerald-50 to-white border border-emerald-200">
          <div className="text-[10px] font-black uppercase text-emerald-700">Syllabus Status</div>
          <div className="text-sm font-black text-slate-900 mt-1">
            {effectiveSyllabus.verificationStatus}
          </div>
          <div className="text-[11px] text-slate-600 truncate">{effectiveSyllabus.mode}</div>
        </div>

        <div className="p-3.5 rounded-2xl bg-gradient-to-br from-sky-50 to-white border border-sky-200">
          <div className="text-[10px] font-black uppercase text-sky-700">Chapters / Units</div>
          <div className="text-lg font-black text-slate-900 mt-0.5 tabular-nums">
            {chaptersIndex.length}
          </div>
          <div className="text-[11px] text-slate-600">
            {bundleLoading
              ? 'Checking JSON...'
              : externalBundle
              ? 'JSON + Built-In'
              : manifest
              ? 'Built-In Verified'
              : 'Local Verified'}
          </div>
        </div>

        <div className="p-3.5 rounded-2xl bg-gradient-to-br from-amber-50 to-white border border-amber-200">
          <div className="text-[10px] font-black uppercase text-amber-800">Notes &amp; Solutions</div>
          <div className="text-lg font-black text-slate-900 mt-0.5 tabular-nums">
            {activeChapterMaterial
              ? `${activeChapterMaterial.keyPoints.length} / ${activeChapterMaterial.textbookExerciseSolutions?.length || 0}`
              : '0 / 0'}
          </div>
          <div className="text-[11px] text-slate-600">Active Ch {selectedChapterNumber}</div>
        </div>

        <div className="p-3.5 rounded-2xl bg-gradient-to-br from-violet-50 to-white border border-violet-200">
          <div className="text-[10px] font-black uppercase text-violet-700">Worksheets</div>
          <div className="text-lg font-black text-slate-900 mt-0.5 tabular-nums">
            {subjectWorksheets.length}
          </div>
          <div className="text-[11px] text-slate-600">{classWorksheets.length} in {selectedClass}</div>
        </div>

        <div className="p-3.5 rounded-2xl bg-gradient-to-br from-rose-50 to-white border border-rose-200">
          <div className="text-[10px] font-black uppercase text-rose-700">Quiz Questions</div>
          <div className="text-lg font-black text-slate-900 mt-0.5 tabular-nums">
            {subjectQuestions.length}
          </div>
          <div className="text-[11px] text-slate-600">
            {hydrationState === 'loading' ? 'Hydrating bank...' : 'Levels 1–4'}
          </div>
        </div>

        <div className="p-3.5 rounded-2xl bg-gradient-to-br from-teal-50 to-white border border-teal-200">
          <div className="text-[10px] font-black uppercase text-teal-700">Health Diagnostics</div>
          <div className="text-sm font-black text-slate-900 mt-1 flex items-center gap-1">
            {diagnostics.length === 0 ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span className="text-emerald-800">All Clean</span>
              </>
            ) : (
              <>
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                <span className="text-amber-800">{diagnostics.length} Alert(s)</span>
              </>
            )}
          </div>
          <div className="text-[11px] text-slate-600">
            {examPapers.modelPapers.length + examPapers.pyqPapers.length} Papers · {videoLessons.length} Videos
          </div>
        </div>
      </div>

      {/* Diagnostic Issues / Gaps Panel */}
      {diagnostics.length > 0 ? (
        <div className="rounded-2xl bg-amber-50 border border-amber-300 p-4 space-y-2 text-xs">
          <div className="font-black text-amber-950 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              Content &amp; Link Health Alerts for {selectedBoard} · {selectedClass} · {selectedSubject}
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {diagnostics.map((d, idx) => (
              <div
                key={`${d.area}-${idx}`}
                className={`p-2.5 rounded-xl border flex items-start gap-2 ${
                  d.severity === 'error'
                    ? 'bg-rose-50 border-rose-200 text-rose-900'
                    : 'bg-white border-amber-200 text-slate-800'
                }`}
              >
                {d.severity === 'error' ? (
                  <XCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                )}
                <div>
                  <span className="font-black">{d.area}: </span>
                  <span>{d.detail}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 font-bold text-emerald-900">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              {selectedBoard} · {selectedClass} ({selectedMedium}) · {selectedSubject}: Syllabus, chapters,
              notes, solutions, worksheets, quizzes &amp; portal links loaded with zero errors.
            </span>
          </div>
          {bundleLoading && (
            <span className="inline-flex items-center gap-1 text-emerald-700 font-bold">
              <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Checking JSON bundle...
            </span>
          )}
        </div>
      )}

      {/* Inspector View Tabs */}
      <div className="bg-white rounded-2xl p-2 border border-slate-200 shadow-xs flex flex-wrap gap-1.5 text-xs">
        {[
          { id: 'syllabus' as const, label: 'Syllabus & Textbooks', icon: Library },
          { id: 'chapters' as const, label: `Chapters, Notes & Solutions (${chaptersIndex.length})`, icon: BookOpen },
          { id: 'worksheets' as const, label: `Worksheets (${subjectWorksheets.length})`, icon: FileSpreadsheet },
          { id: 'quizzes' as const, label: `Quizzes & Questions (${subjectQuestions.length})`, icon: HelpCircle },
          { id: 'extras' as const, label: 'Grammar, Essays, Activities & Media', icon: Sparkles },
          { id: 'matrix' as const, label: 'All Classes (1–10) Health Matrix', icon: Activity },
        ].map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`px-3.5 py-2 rounded-xl font-black flex items-center gap-1.5 transition-all cursor-pointer ${
                active
                  ? 'bg-slate-900 text-amber-300 shadow-xs'
                  : 'bg-slate-50 hover:bg-indigo-50 text-slate-700'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: SYLLABUS & TEXTBOOKS */}
      {activeTab === 'syllabus' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 text-xs">
          <div className="lg:col-span-5 bg-white rounded-3xl p-5 border border-slate-200 shadow-xs space-y-4">
            <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
              <Layers className="w-4 h-4 text-indigo-600" />
              <span>Official Textbook &amp; Link Verification</span>
            </h3>

            {subjectTextbook ? (
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="font-black text-sm text-slate-900">{subjectTextbook.bookTitle}</div>
                <div className="text-slate-600">
                  Publisher: <strong>{subjectTextbook.publisher}</strong> · Edition {subjectTextbook.editionYear}
                </div>
                <div className="text-slate-600">
                  Syllabus Code: <span className="font-mono font-bold">{subjectTextbook.syllabusCode}</span> ·{' '}
                  {subjectTextbook.totalChapters} Chapters
                </div>
                <div className="text-slate-600">
                  Supported Mediums: <strong>{subjectTextbook.mediums.join(', ')}</strong>
                </div>
                <div className="pt-2 flex flex-wrap gap-2">
                  <a
                    href={subjectTextbook.officialReadUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl font-bold border ${
                      isValidExternalUrl(subjectTextbook.officialReadUrl)
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                        : 'bg-rose-50 text-rose-800 border-rose-200'
                    }`}
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>{subjectTextbook.officialPortalName}</span>
                  </a>
                  {subjectTextbook.secondaryPortalUrl && (
                    <a
                      href={subjectTextbook.secondaryPortalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl font-bold bg-sky-50 text-sky-800 border border-sky-200 hover:bg-sky-100"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>{subjectTextbook.secondaryPortalName}</span>
                    </a>
                  )}
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900">
                No dedicated standalone textbook record found for <strong>{selectedSubject}</strong> in{' '}
                {selectedBoard} {selectedClass}; uses integrated syllabus index ({effectiveSyllabus.chapterTitles.length} units).
              </div>
            )}

            <div className="space-y-2">
              <div className="font-black text-slate-700 uppercase text-[11px]">
                All Textbooks in {selectedBoard} · {selectedClass} ({textbooksForClass.length})
              </div>
              <div className="max-h-72 overflow-y-auto space-y-1.5 pr-1">
                {textbooksForClass.map((tb) => (
                  <button
                    key={tb.id}
                    type="button"
                    onClick={() => {
                      if (availableSubjects.includes(tb.subject)) setSelectedSubject(tb.subject);
                    }}
                    className={`w-full text-left p-2.5 rounded-xl border transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                      tb.subject === selectedSubject
                        ? 'bg-indigo-50 border-indigo-400 text-indigo-950'
                        : 'bg-slate-50 border-slate-200 hover:bg-slate-100 text-slate-800'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="font-bold truncate">{tb.subject}</div>
                      <div className="text-[11px] text-slate-500 truncate">{tb.bookTitle}</div>
                    </div>
                    <span className="font-black text-[11px] shrink-0">{tb.totalChapters} Ch</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 bg-white rounded-3xl p-5 border border-slate-200 shadow-xs space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-black text-slate-900">
                Complete Class Syllabus: {selectedBoard} · {selectedClass} · {selectedSubject} ({selectedMedium})
              </h3>
              <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-900 font-black text-[10px]">
                {effectiveSyllabus.chapterTitles.length} Chapters / Units
              </span>
            </div>
            <p className="text-slate-600">
              Textbook Reference: <strong>{effectiveSyllabus.textbookTitle}</strong> ({effectiveSyllabus.publisher})
            </p>

            {effectiveSyllabus.chapterTitles.length === 0 ? (
              <div className="p-6 rounded-2xl bg-rose-50 border border-rose-200 text-rose-900 font-bold">
                Empty syllabus section: no chapters defined for this combination.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[460px] overflow-y-auto pr-1">
                {effectiveSyllabus.chapterTitles.map((chTitle: string, idx: number) => (
                  <button
                    key={`${chTitle}-${idx}`}
                    type="button"
                    onClick={() => {
                      setSelectedChapterNumber(idx + 1);
                      setActiveTab('chapters');
                    }}
                    className="p-3 rounded-2xl border border-slate-200 bg-slate-50 hover:bg-indigo-50 hover:border-indigo-300 text-left flex items-start justify-between gap-2 cursor-pointer transition-colors"
                  >
                    <div>
                      <span className="text-[10px] font-black uppercase text-indigo-700">
                        Unit / Ch {idx + 1}
                      </span>
                      <div className="font-bold text-slate-900 mt-0.5">{chTitle}</div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 shrink-0 mt-1" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: CHAPTERS, STUDY NOTES & TEXTBOOK EXERCISE SOLUTIONS */}
      {activeTab === 'chapters' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 text-xs">
          {/* Chapter Selector List */}
          <div className="lg:col-span-4 bg-white rounded-3xl p-4 border border-slate-200 shadow-xs space-y-3">
            <div className="font-black text-slate-900 text-sm">
              Chapters ({chaptersIndex.length})
            </div>
            {chaptersIndex.length === 0 ? (
              <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 font-bold">
                No chapters found for {selectedSubject}.
              </div>
            ) : (
              <div className="max-h-[600px] overflow-y-auto space-y-1.5 pr-1">
                {chaptersIndex.map((ch) => {
                  const active = ch.chapterNumber === selectedChapterNumber;
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => setSelectedChapterNumber(ch.chapterNumber)}
                      className={`w-full text-left p-3 rounded-2xl border transition-all cursor-pointer ${
                        active
                          ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                          : 'bg-slate-50 hover:bg-indigo-50 border-slate-200 text-slate-800'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className={`text-[10px] font-black uppercase ${active ? 'text-amber-300' : 'text-indigo-700'}`}>
                          Chapter {ch.chapterNumber}
                        </span>
                        <span className={`text-[10px] font-bold ${active ? 'text-emerald-300' : 'text-emerald-700'}`}>
                          {ch.isSyllabusVerified ? 'Verified' : 'Check'}
                        </span>
                      </div>
                      <div className="font-bold mt-0.5 leading-snug">{ch.chapterTitle}</div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Full Student-Facing Chapter Study Material Viewer */}
          <div className="lg:col-span-8 bg-white rounded-3xl p-5 border border-slate-200 shadow-xs space-y-5 max-h-[680px] overflow-y-auto">
            {!activeChapterMaterial ? (
              <div className="p-8 text-center text-slate-500 font-bold">
                Select a chapter on the left to inspect its student-facing notes and textbook solutions.
              </div>
            ) : (
              <>
                <div className="border-b border-slate-200 pb-4 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="px-2.5 py-1 rounded-full bg-indigo-100 text-indigo-900 font-black text-[10px]">
                      {selectedBoard} · {selectedClass} · {selectedMedium} · {selectedSubject}
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-900 font-black text-[10px]">
                      {activeChapterMaterial.completenessStatus || 'Verified Student Content'}
                    </span>
                  </div>
                  <h3 className="text-lg font-display font-black text-slate-900">
                    Ch {activeChapterMaterial.chapterNumber}: {activeChapterMaterial.chapterTitle}
                  </h3>
                  <p className="text-slate-600 leading-relaxed">{activeChapterMaterial.overview}</p>
                </div>

                {/* Audio Narration & Topic Visual Model */}
                <LessonAudioNarratorBar
                  lessonTitle={`${activeChapterMaterial.chapterTitle} — Complete Teacher Explanation`}
                  narrationParagraphs={[
                    activeChapterMaterial.overview,
                    ...(activeChapterMaterial.detailedExplanation || []),
                    ...(activeChapterMaterial.topicWiseExplanations || []).map(
                      (t) => `${t.topicTitle}. ${t.explanation}`
                    ),
                  ]}
                  languageOrMedium={
                    selectedSubject === 'Marathi' || selectedMedium === 'Marathi'
                      ? 'Marathi'
                      : selectedSubject === 'Hindi' || selectedMedium === 'Hindi'
                      ? 'Hindi'
                      : 'English'
                  }
                  classLevelLabel={`${selectedClass} Inspector`}
                  compact
                />

                <SubjectVisualDiagramCard
                  subject={selectedSubject}
                  chapterTitle={activeChapterMaterial.chapterTitle}
                  classLevel={selectedClass}
                  chapterLabels={activeChapterMaterial.diagramsAndVisuals?.[0]?.labels}
                  visualTitle={activeChapterMaterial.diagramsAndVisuals?.[0]?.title}
                  visualDescription={activeChapterMaterial.diagramsAndVisuals?.[0]?.description}
                  compact
                />

                {/* Complete Step-by-Step Teaching Explanations & Topic-Wise Breakdown */}
                {((activeChapterMaterial.detailedExplanation?.length ?? 0) > 0 ||
                  (activeChapterMaterial.topicWiseExplanations?.length ?? 0) > 0) && (
                  <div className="space-y-2.5">
                    <div className="font-black text-slate-900 text-sm">
                      Complete Teaching Explanations ({activeChapterMaterial.detailedExplanation?.length || 0} Paragraphs ·{' '}
                      {activeChapterMaterial.topicWiseExplanations?.length || 0} Topics)
                    </div>
                    <div className="space-y-2">
                      {activeChapterMaterial.detailedExplanation?.map((para, pIdx) => (
                        <p key={pIdx} className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 leading-relaxed">
                          {para}
                        </p>
                      ))}
                    </div>
                    {activeChapterMaterial.topicWiseExplanations &&
                      activeChapterMaterial.topicWiseExplanations.length > 0 && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {activeChapterMaterial.topicWiseExplanations.map((topic, tIdx) => (
                            <div key={tIdx} className="p-3 rounded-xl bg-indigo-50/50 border border-indigo-200 space-y-1">
                              <div className="font-black text-[#0f2952]">{topic.topicTitle}</div>
                              <p className="text-slate-700 leading-relaxed">{topic.explanation}</p>
                            </div>
                          ))}
                        </div>
                      )}
                  </div>
                )}

                {/* Key Notes & Formulas */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl bg-sky-50/70 border border-sky-200 space-y-2">
                    <div className="font-black text-sky-950">
                      Key Study Notes ({activeChapterMaterial.keyPoints.length})
                    </div>
                    <ul className="space-y-1.5 text-slate-700 list-disc pl-4">
                      {activeChapterMaterial.keyPoints.map((kp, i) => (
                        <li key={i}>{kp}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-2">
                    <div className="font-black text-amber-950">
                      Formulas &amp; Core Rules ({activeChapterMaterial.formulasAndRules.length})
                    </div>
                    {activeChapterMaterial.formulasAndRules.length === 0 ? (
                      <p className="text-slate-500">No formula entries for this chapter.</p>
                    ) : (
                      <ul className="space-y-1.5 text-slate-700 list-disc pl-4">
                        {activeChapterMaterial.formulasAndRules.map((fr, i) => (
                          <li key={i}>{fr}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>

                {/* Textbook Exercise Solutions */}
                <div className="space-y-2.5">
                  <div className="font-black text-slate-900 text-sm flex items-center justify-between">
                    <span>
                      Textbook Exercise Solutions (
                      {activeChapterMaterial.textbookExerciseSolutions?.length || 0})
                    </span>
                    <span className="text-[11px] font-bold text-slate-500">
                      Solved Examples: {activeChapterMaterial.solvedExamples.length} · Notebook Exercises:{' '}
                      {activeChapterMaterial.classNotebookExercises?.length || 0}
                    </span>
                  </div>

                  {!activeChapterMaterial.textbookExerciseSolutions?.length ? (
                    <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 font-semibold">
                      No structured textbook exercise solutions present for this chapter.
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {activeChapterMaterial.textbookExerciseSolutions.map((sol) => (
                        <div
                          key={sol.id}
                          className="p-4 rounded-2xl border border-slate-200 bg-slate-50/80 space-y-1.5"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-black text-indigo-900">
                              {sol.qNo} · {sol.typeLabel} ({sol.marks} Marks)
                            </span>
                            <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 font-bold text-[10px]">
                              {sol.verificationStatus}
                            </span>
                          </div>
                          <div className="font-bold text-slate-900">{sol.question}</div>
                          <div className="text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-xl p-2.5">
                            <strong>Answer:</strong> {sol.answer}
                          </div>
                          {sol.stepByStepExplanation && (
                            <div className="text-slate-600 text-[11px]">
                              <strong>Explanation:</strong> {sol.stepByStepExplanation}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Solved Examples & Revision Checklist */}
                {activeChapterMaterial.solvedExamples.length > 0 && (
                  <div className="space-y-2">
                    <div className="font-black text-slate-900 text-sm">
                      Solved Examples ({activeChapterMaterial.solvedExamples.length})
                    </div>
                    <div className="space-y-2">
                      {activeChapterMaterial.solvedExamples.map((ex, i) => (
                        <div key={i} className="p-3 rounded-2xl bg-indigo-50/60 border border-indigo-200 space-y-1">
                          <div className="font-bold text-slate-900">{ex.prompt}</div>
                          <div className="text-slate-700">{ex.solution}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: WORKSHEETS */}
      {activeTab === 'worksheets' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 text-xs">
          <div className="lg:col-span-4 bg-white rounded-3xl p-4 border border-slate-200 shadow-xs space-y-3">
            <div className="font-black text-slate-900 text-sm">
              {selectedSubject} Worksheets ({subjectWorksheets.length})
            </div>
            {subjectWorksheets.length === 0 ? (
              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900">
                No worksheets mapped directly to <strong>{selectedSubject}</strong> in {selectedClass}.
                Total worksheets in {selectedClass}: <strong>{classWorksheets.length}</strong>.
              </div>
            ) : (
              <div className="max-h-[560px] overflow-y-auto space-y-2 pr-1">
                {subjectWorksheets.map((ws) => {
                  const active = activeWorksheet?.id === ws.id;
                  return (
                    <button
                      key={ws.id}
                      type="button"
                      onClick={() => setSelectedWorksheetId(ws.id)}
                      className={`w-full text-left p-3.5 rounded-2xl border cursor-pointer transition-all ${
                        active
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-slate-50 hover:bg-indigo-50 border-slate-200 text-slate-900'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className={`text-[10px] font-black uppercase ${active ? 'text-amber-300' : 'text-indigo-700'}`}>
                          WS #{ws.worksheetNumber} · {ws.difficultyLevel || 'Standard'}
                        </span>
                        <span className="text-[10px] font-bold">
                          {ws.questions.length} Qs · {ws.totalMarks}M
                        </span>
                      </div>
                      <div className="font-bold mt-1">{ws.title}</div>
                      <div className={`text-[11px] mt-0.5 truncate ${active ? 'text-slate-300' : 'text-slate-500'}`}>
                        {ws.chapterName}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="lg:col-span-8 bg-white rounded-3xl p-5 border border-slate-200 shadow-xs space-y-4 max-h-[640px] overflow-y-auto">
            {!activeWorksheet ? (
              <div className="p-6 text-slate-500 font-bold text-center">
                No worksheet selected for preview.
              </div>
            ) : (
              <>
                <div className="border-b border-slate-200 pb-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-base font-black text-slate-900">{activeWorksheet.title}</h3>
                    <p className="text-slate-600">
                      Chapter: <strong>{activeWorksheet.chapterName}</strong> · Duration:{' '}
                      {activeWorksheet.durationMinutes} min · Total Marks: {activeWorksheet.totalMarks}
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-violet-100 text-violet-900 font-black text-[10px]">
                    ID: {activeWorksheet.id}
                  </span>
                </div>

                <div className="space-y-3">
                  {activeWorksheet.questions.map((q) => (
                    <div
                      key={q.id}
                      className="p-4 rounded-2xl border border-slate-200 bg-slate-50 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-black text-indigo-800">
                          Q{q.number}. [{q.format}] · {q.marks} Marks
                        </span>
                        <span className="text-[11px] text-slate-500">{q.chapterTitle}</span>
                      </div>
                      <div className="font-bold text-slate-900">{q.prompt}</div>
                      {q.options && q.options.some(Boolean) && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                          {q.options.map((opt, idx) => (
                            <div
                              key={idx}
                              className={`px-3 py-1.5 rounded-xl border ${
                                idx === q.correctIndex
                                  ? 'bg-emerald-50 border-emerald-300 text-emerald-950 font-bold'
                                  : 'bg-white border-slate-200 text-slate-700'
                              }`}
                            >
                              {String.fromCharCode(65 + idx)}. {opt}
                            </div>
                          ))}
                        </div>
                      )}
                      {q.modelWrittenAnswer && (
                        <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900">
                          <strong>Model Answer:</strong> {q.modelWrittenAnswer}
                        </div>
                      )}
                      <div className="text-[11px] text-slate-600">
                        <strong>Explanation:</strong> {q.explanation}
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: QUIZZES (LEVELS 1 TO 4) */}
      {activeTab === 'quizzes' && (
        <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-xs space-y-4 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-black text-slate-900">
                Quiz Question Bank — {selectedBoard} · {selectedClass} · {selectedSubject}
              </h3>
              <p className="text-slate-500">
                Inspect questions and verified answer keys across Levels 1–4.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setQuizLevelFilter('ALL')}
                className={`px-3 py-1.5 rounded-xl font-black cursor-pointer ${
                  quizLevelFilter === 'ALL'
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-700'
                }`}
              >
                All ({subjectQuestions.length})
              </button>
              {([1, 2, 3, 4] as QuizLevel[]).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setQuizLevelFilter(lvl)}
                  className={`px-3 py-1.5 rounded-xl font-black cursor-pointer ${
                    quizLevelFilter === lvl
                      ? 'bg-indigo-600 text-white'
                      : questionCountsByLevel[lvl] === 0
                      ? 'bg-amber-50 text-amber-800 border border-amber-200'
                      : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  Level {lvl} ({questionCountsByLevel[lvl]})
                </button>
              ))}
            </div>
          </div>

          {filteredQuestions.length === 0 ? (
            <div className="p-6 rounded-2xl bg-amber-50 border border-amber-200 text-amber-950 font-bold">
              No quiz questions found for this filter ({selectedBoard} · {selectedClass} · {selectedSubject}).
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[580px] overflow-y-auto pr-1">
              {filteredQuestions.slice(0, 60).map((q, idx) => (
                <div
                  key={q.id}
                  className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2 py-0.5 rounded bg-indigo-100 text-indigo-900 font-black text-[10px]">
                      #{idx + 1} · Level {q.level ?? 1} · {q.questionType || 'mcq'}
                    </span>
                    <span className="text-[11px] font-bold text-slate-500 truncate">
                      {q.topic || 'General'}
                    </span>
                  </div>
                  <div className="font-bold text-slate-900">{q.questionText}</div>
                  <div className="grid grid-cols-1 gap-1">
                    {q.options.map((opt, optIdx) => (
                      <div
                        key={optIdx}
                        className={`px-2.5 py-1 rounded-lg border ${
                          optIdx === q.correctIndex
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-900 font-bold'
                            : 'bg-white border-slate-200 text-slate-700'
                        }`}
                      >
                        {String.fromCharCode(65 + optIdx)}. {opt}
                      </div>
                    ))}
                  </div>
                  <div className="text-[11px] text-slate-600">
                    <strong>Explanation:</strong> {q.explanation}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 5: GRAMMAR, ESSAYS, DAILY ACTIVITIES, PAPERS & VIDEOS */}
      {activeTab === 'extras' && (
        <div className="space-y-5 text-xs">
          {/* Grammar & Essays */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-black text-slate-900">
                  Grammar Modules ({applicableGrammar.length} Topics for {selectedClass})
                </h3>
                <span className="text-[11px] font-bold text-emerald-700">
                  {GRAMMAR_LANGUAGES.find((l) => l.id === langId)?.label}
                </span>
              </div>
              <div className="max-h-80 overflow-y-auto space-y-2 pr-1">
                {applicableGrammar.map((g) => {
                  const content = g.content[langId] || g.content.english;
                  return (
                    <div key={g.id} className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                      <div className="font-black text-slate-900">
                        {g.order}. {content.topicHeading}
                      </div>
                      <p className="text-slate-600">{content.summary}</p>
                      <div className="text-[11px] font-bold text-indigo-700">
                        {content.rules.length} Rules · {content.exercises.length} Practice Exercises
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-black text-slate-900">
                  Essays &amp; Writing Studio ({applicableWritingEntries.length} Guides for {selectedClass})
                </h3>
                <span className="text-[11px] font-bold text-indigo-700">
                  {WRITING_FORMATS.length} Total Formats
                </span>
              </div>
              <div className="max-h-80 overflow-y-auto space-y-2 pr-1">
                {applicableWritingEntries.map((entry) => (
                  <div key={entry.id} className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-black text-slate-900">{entry.title}</span>
                      <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-900 font-bold text-[10px]">
                        {entry.format} · {entry.language}
                      </span>
                    </div>
                    <p className="text-slate-600 line-clamp-3">{entry.modelComposition}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Daily Activities, Papers & Video Lessons */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-xs space-y-3">
              <h3 className="text-sm font-black text-slate-900 flex items-center gap-1.5">
                <ClipboardCheck className="w-4 h-4 text-amber-600" />
                <span>
                  Daily Activity Zone ({applicableDailyActivities.subjectMatches.length} for {selectedSubject} /{' '}
                  {applicableDailyActivities.allClassCount} in Class)
                </span>
              </h3>
              <div className="max-h-72 overflow-y-auto space-y-2 pr-1">
                {(applicableDailyActivities.subjectMatches.length > 0
                  ? applicableDailyActivities.subjectMatches
                  : CURATED_MASTER_ACTIVITY_BANK.filter((a) =>
                      isActivityApplicableForStudent(a, selectedBoard, selectedClass, selectedMedium)
                    ).slice(0, 12)
                ).map((act) => (
                  <div key={act.id} className="p-3 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-1">
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-black text-slate-900">{act.title}</span>
                      <span className="text-[10px] font-bold text-amber-900">{act.difficulty}</span>
                    </div>
                    <p className="text-slate-700">{act.prompt}</p>
                    <div className="text-[11px] font-bold text-emerald-800">
                      Status: {act.verificationStatus} · +{act.starsReward} Stars
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-xs space-y-3">
              <h3 className="text-sm font-black text-slate-900 flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-indigo-600" />
                <span>
                  Model Papers ({examPapers.modelPapers.length}) &amp; PYQs ({examPapers.pyqPapers.length})
                </span>
              </h3>
              <div className="max-h-72 overflow-y-auto space-y-2 pr-1">
                {[...examPapers.modelPapers, ...examPapers.pyqPapers].map((paper) => (
                  <div key={paper.id} className="p-3 rounded-2xl bg-indigo-50/70 border border-indigo-200 space-y-1">
                    <div className="font-black text-slate-900">{paper.title}</div>
                    <div className="text-slate-600">
                      {paper.yearOrTerm} · {paper.totalMarks} Marks · {paper.durationLabel}
                    </div>
                    <a
                      href={paper.officialPortalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-indigo-700 font-bold hover:underline"
                    >
                      <ExternalLink className="w-3 h-3" />
                      <span>{paper.officialPortalName}</span>
                    </a>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-xs space-y-3">
              <h3 className="text-sm font-black text-slate-900 flex items-center gap-1.5">
                <PlayCircle className="w-4 h-4 text-rose-600" />
                <span>Video Lessons ({videoLessons.length})</span>
              </h3>
              <div className="max-h-72 overflow-y-auto space-y-2 pr-1">
                {videoLessons.map((vid) => (
                  <div key={vid.id} className="p-3 rounded-2xl bg-rose-50/70 border border-rose-200 space-y-1">
                    <div className="font-black text-slate-900">
                      Ch {vid.chapterNumber}: {vid.lessonTitle}
                    </div>
                    <div className="text-slate-600">
                      {vid.providerName} · {vid.durationLabel}
                    </div>
                    <a
                      href={vid.officialVideoPortalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-rose-700 font-bold hover:underline"
                    >
                      <ExternalLink className="w-3 h-3" />
                      <span>Verify Portal Video Link</span>
                    </a>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: CLASSES 1–10 COMPLETE HEALTH MATRIX */}
      {activeTab === 'matrix' && (
        <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-xs space-y-4 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-black text-slate-900">
                {getBoardDisplayName(selectedBoard)} · All Classes (Std 1–10) Content Matrix ({selectedMedium})
              </h3>
              <p className="text-slate-500">
                Click any row&rsquo;s &ldquo;Inspect Class&rdquo; button to switch immediately without touching any student profile.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-[11px] font-black uppercase text-slate-600 bg-slate-50">
                  <th className="py-2.5 px-3">Class</th>
                  <th className="py-2.5 px-3">Subjects</th>
                  <th className="py-2.5 px-3">Textbooks</th>
                  <th className="py-2.5 px-3">Verified Syllabus</th>
                  <th className="py-2.5 px-3">Chapters</th>
                  <th className="py-2.5 px-3">Worksheets</th>
                  <th className="py-2.5 px-3">Quiz Qs</th>
                  <th className="py-2.5 px-3">Activities</th>
                  <th className="py-2.5 px-3">Health</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {classMatrixRows.map((row) => (
                  <tr
                    key={row.classLevel}
                    className={row.classLevel === selectedClass ? 'bg-indigo-50/70' : 'hover:bg-slate-50'}
                  >
                    <td className="py-2.5 px-3 font-black text-slate-900">{row.classLevel}</td>
                    <td className="py-2.5 px-3 tabular-nums font-bold">{row.subjectsCount}</td>
                    <td className="py-2.5 px-3 tabular-nums font-bold">{row.textbooksCount}</td>
                    <td className="py-2.5 px-3 tabular-nums font-bold">
                      {row.verifiedCount}/{row.syllabusCount}
                    </td>
                    <td className="py-2.5 px-3 tabular-nums font-bold">{row.chaptersTotal}</td>
                    <td className="py-2.5 px-3 tabular-nums font-bold">{row.worksheetsTotal}</td>
                    <td className="py-2.5 px-3 tabular-nums font-bold">{row.questionsTotal}</td>
                    <td className="py-2.5 px-3 tabular-nums font-bold">{row.activitiesTotal}</td>
                    <td className="py-2.5 px-3">
                      {row.isHealthy ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900 font-black text-[10px]">
                          <CheckCircle2 className="w-3 h-3" /> OK
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 font-black text-[10px]">
                          <AlertTriangle className="w-3 h-3" /> Check
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedClass(row.classLevel);
                          setActiveTab('syllabus');
                        }}
                        className="px-3 py-1 rounded-xl bg-slate-900 hover:bg-indigo-700 text-white font-bold cursor-pointer"
                      >
                        Inspect Class
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
