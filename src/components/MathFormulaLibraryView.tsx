import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  BookOpen,
  Calculator,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  Grid,
  Layers,
  Printer,
  RotateCcw,
  Search,
  Sparkles,
} from 'lucide-react';
import { ClassLevel, EducationBoard, SubjectName } from '../types';
import {
  ALL_CLASS_LEVELS,
  ALL_CUBES_AND_ROOTS_1_TO_100,
  ALL_SQUARES_AND_ROOTS_1_TO_100,
  classLevelToNumber,
  getCubeAndRootData,
  getMathFormulaPracticeQuestion,
  getMultiplicationTableData,
  getSquareAndRootData,
  MATH_FORMULA_ENTRIES,
  MATH_TOPIC_CATEGORIES,
  type MathTopicCategoryId,
} from '../data/mathFormulaLibraryData';
import {
  getEffectiveSyllabusForConsumer,
  getSyllabusStatusPresentation,
} from '../services/centralSyllabusService';
import { UniversalPrintPreviewModal } from './productivity/UniversalPrintPreviewModal';
import type { UniversalPdfDocument } from '../utils/universalPdfPrintEngine';
import { LessonAudioNarratorBar } from './LessonAudioNarratorBar';

export interface MathFormulaLibraryViewProps {
  initialBoard?: EducationBoard;
  initialClass?: ClassLevel;
  initialMedium?: string;
  isTeacherMode?: boolean;
  userId?: string;
  onBack: () => void;
}

type MathHubTab = 'formulas' | 'tables_1_200' | 'squares_1_100' | 'cubes_1_100';

const TABLE_RANGE_GROUPS = [
  { label: 'Tables 1–40', start: 1, end: 40 },
  { label: 'Tables 41–80', start: 41, end: 80 },
  { label: 'Tables 81–120', start: 81, end: 120 },
  { label: 'Tables 121–160', start: 121, end: 160 },
  { label: 'Tables 161–200', start: 161, end: 200 },
];

export const MathFormulaLibraryView: React.FC<MathFormulaLibraryViewProps> = ({
  initialBoard = 'Maharashtra',
  initialClass = 'Class 8',
  initialMedium = 'English',
  isTeacherMode = false,
  userId,
  onBack,
}) => {
  const [activeTab, setActiveTab] = useState<MathHubTab>('formulas');
  const [board, setBoard] = useState<EducationBoard>(initialBoard);
  const [classLevel, setClassLevel] = useState<ClassLevel>(initialClass);
  const [medium, setMedium] = useState<'English' | 'Marathi' | 'Hindi'>(() => {
    const m = (initialMedium || '').toLowerCase();
    if (m.includes('marathi')) return 'Marathi';
    if (m.includes('hindi')) return 'Hindi';
    return 'English';
  });
  const [categoryFilter, setCategoryFilter] = useState<MathTopicCategoryId>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showBookmarksOnly, setShowBookmarksOnly] = useState<boolean>(false);
  const [showAdvancedHigherClass, setShowAdvancedHigherClass] = useState<boolean>(isTeacherMode);
  const [teacherMode, setTeacherMode] = useState<boolean>(isTeacherMode);
  const [flashcardMode, setFlashcardMode] = useState<boolean>(false);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [selectedOptions, setSelectedOptions] = useState<Record<string, number>>({});
  const [printDoc, setPrintDoc] = useState<UniversalPdfDocument | null>(null);

  // Interactive Tables 1–200 state
  const [selectedTableNumber, setSelectedTableNumber] = useState<number>(12);
  const [tableRangeIndex, setTableRangeIndex] = useState<number>(0);

  // Interactive Squares & Cubes 1–100 state
  const [selectedSquareNumber, setSelectedSquareNumber] = useState<number>(25);
  const [selectedCubeNumber, setSelectedCubeNumber] = useState<number>(8);

  const storageKey = `msz_math_formula_bookmarks_${userId || 'guest'}`;
  const [bookmarks, setBookmarks] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      setBookmarks(raw ? JSON.parse(raw) : []);
    } catch {
      setBookmarks([]);
    }
  }, [storageKey]);

  const toggleBookmark = (id: string) => {
    setBookmarks((prev) => {
      const next = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      try {
        localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  };

  // Resolve real syllabus chapters via centralSyllabusService (strictly no synthetic chapters)
  const syllabusResolution = useMemo(() => {
    const mathSubjectsToTry: SubjectName[] =
      board === 'Maharashtra' && classLevel === 'Class 10'
        ? ['Mathematics – Algebra', 'Mathematics – Geometry', 'Mathematics']
        : ['Mathematics'];

    const resolutions = mathSubjectsToTry.map((subject) =>
      getEffectiveSyllabusForConsumer({
        board,
        classLevel,
        subject,
        useVerifiedPipelineOverride: true,
      })
    );

    const verifiedResolutions = resolutions.filter((r) => r.mode === 'central_verified');
    if (verifiedResolutions.length > 0) {
      return {
        isVerified: true,
        badgeLabel: 'VERIFIED TEXTBOOK INDEX',
        chapters: verifiedResolutions.flatMap((r) =>
          r.structuredChapters.map((c) => ({
            chapterNumber: c.chapterNumber,
            chapterTitle: c.chapterTitle,
            subjectLabel: r.textbookTitle,
          }))
        ),
        message: verifiedResolutions.map((r) => r.textbookTitle).join(' · '),
      };
    }

    const primary = resolutions[0];
    const presentation = getSyllabusStatusPresentation(primary);
    return {
      isVerified: false,
      badgeLabel: presentation.badgeLabel,
      chapters: [] as { chapterNumber: number; chapterTitle: string; subjectLabel: string }[],
      message: presentation.message,
    };
  }, [board, classLevel]);

  const classNum = classLevelToNumber(classLevel);

  const visibleFormulas = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return MATH_FORMULA_ENTRIES.filter((item) => {
      if (!item.boards.includes(board)) return false;
      if (!showAdvancedHigherClass) {
        if (classNum < item.minClass) return false;
      }
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
      if (showBookmarksOnly && !bookmarks.includes(item.id)) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.formulaExpression.toLowerCase().includes(q) ||
        item.definitionOrProperty.toLowerCase().includes(q) ||
        item.keywords.some((kw) => kw.includes(q))
      );
    });
  }, [board, classNum, categoryFilter, searchQuery, showBookmarksOnly, bookmarks, showAdvancedHigherClass]);

  const activeTablePacket = useMemo(
    () => getMultiplicationTableData(selectedTableNumber),
    [selectedTableNumber]
  );

  const activeSquarePacket = useMemo(
    () => getSquareAndRootData(selectedSquareNumber),
    [selectedSquareNumber]
  );

  const activeCubePacket = useMemo(
    () => getCubeAndRootData(selectedCubeNumber),
    [selectedCubeNumber]
  );

  const tableNarratorParagraphs = useMemo(() => {
    return [
      `Multiplication Table of ${activeTablePacket.baseNumber}`,
      ...activeTablePacket.rows.map((r) =>
        medium === 'Marathi'
          ? r.spokenMarathi
          : medium === 'Hindi'
          ? r.spokenHindi
          : r.spokenEnglish
      ),
      `Mental Math Rule: ${activeTablePacket.mentalMathTip}`,
    ];
  }, [activeTablePacket, medium]);

  const getMatchingVerifiedChapters = (category: MathTopicCategoryId) => {
    if (!syllabusResolution.isVerified) return [];
    const meta = MATH_TOPIC_CATEGORIES.find((c) => c.id === category);
    if (!meta) return [];
    return syllabusResolution.chapters.filter((ch) =>
      meta.chapterMatchKeywords.some((kw) => ch.chapterTitle.toLowerCase().includes(kw))
    );
  };

  const handleOpenPrintPreview = () => {
    if (activeTab === 'tables_1_200') {
      setPrintDoc({
        title: `Multiplication Table of ${activeTablePacket.baseNumber} (1 to 200 Library)`,
        subtitle: `${board} Board · ${classLevel} · Complete Table & Mental Math Tip`,
        filename: `math_table_${activeTablePacket.baseNumber}`,
        sections: [
          {
            heading: `Table of ${activeTablePacket.baseNumber}`,
            bullets: activeTablePacket.rows.map((r) => `${r.expression}  (${r.spokenEnglish})`),
          },
          {
            heading: 'Mental Math Rule',
            body: activeTablePacket.mentalMathTip,
          },
        ],
      });
      return;
    }

    setPrintDoc({
      title: `Mathematics Formula & Concept Library — ${board} (${classLevel})`,
      subtitle: `${visibleFormulas.length} Formulas, Rules, Worked Examples, Tables 1–200 & Roots 1–100`,
      filename: `math_formulas_${board.toLowerCase()}_${classLevel.toLowerCase().replace(/\s+/g, '_')}`,
      sections: [
        {
          heading: 'Curriculum Verification Status',
          body: syllabusResolution.isVerified
            ? `Aligned to verified textbook index: ${syllabusResolution.message}`
            : `${syllabusResolution.badgeLabel}: ${syllabusResolution.message}`,
        },
        {
          heading: 'Formulas & Worked Examples',
          qaItems: visibleFormulas.map((f, i) => ({
            numberLabel: `${i + 1}`,
            question: `${f.title}: ${f.formulaExpression}`,
            answer: `${f.definitionOrProperty} | Rule: ${f.ruleAndUnits} | Example: ${f.workedExample}`,
          })),
        },
      ],
    });
  };

  const activeRangeGroup = TABLE_RANGE_GROUPS[tableRangeIndex] || TABLE_RANGE_GROUPS[0];
  const rangeNumbers = useMemo(() => {
    const len = activeRangeGroup.end - activeRangeGroup.start + 1;
    return Array.from({ length: len }, (_, i) => activeRangeGroup.start + i);
  }, [activeRangeGroup]);

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-6 space-y-6">
      {/* Header */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 border border-slate-800 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setTeacherMode((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold cursor-pointer border ${
                teacherMode
                  ? 'bg-emerald-400 text-slate-950 border-emerald-300'
                  : 'bg-slate-800 hover:bg-slate-700 text-white border-slate-700'
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5" />
              <span>{teacherMode ? 'Teacher Guidance: ON' : 'Teacher Classroom Notes'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setFlashcardMode((v) => !v);
                setRevealedIds({});
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
                flashcardMode
                  ? 'bg-amber-400 text-slate-950'
                  : 'bg-slate-800 hover:bg-slate-700 text-white'
              }`}
            >
              {flashcardMode ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              <span>{flashcardMode ? 'Exit Flashcard Mode' : 'Flashcard Revision Mode'}</span>
            </button>

            <button
              type="button"
              onClick={handleOpenPrintPreview}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white text-slate-950 hover:bg-slate-100 text-xs font-bold cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print A4 Sheet</span>
            </button>
          </div>
        </div>

        <div className="space-y-1">
          <p className="text-xs font-medium text-amber-300">
            Complete Mathematics Learning Library · {board} · {classLevel} · Tables 1–200 · Squares &amp; Cubes 1–100
          </p>
          <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight">
            Mathematics Formula, Tables (1–200) &amp; Roots (1–100) Library
          </h1>
          <p className="text-sm text-slate-300 max-w-3xl">
            Class-wise formulas, visual geometry diagrams, worked examples, interactive Multiplication Tables from 1 to 200 (click any number to view immediately), Square Numbers &amp; Square Roots up to 100, and Cube Numbers &amp; Cube Roots up to 100.
          </p>
        </div>

        {/* 4 Core Math Library Sub-Tabs */}
        <div className="flex flex-wrap gap-2 pt-2">
          <button
            type="button"
            onClick={() => setActiveTab('formulas')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-2 cursor-pointer transition-colors ${
              activeTab === 'formulas'
                ? 'bg-amber-400 text-slate-950'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
            }`}
          >
            <Calculator className="w-4 h-4" />
            <span>1. Class-Wise Formulas, Rules &amp; Practice</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('tables_1_200')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-2 cursor-pointer transition-colors ${
              activeTab === 'tables_1_200'
                ? 'bg-amber-400 text-slate-950'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
            }`}
          >
            <Grid className="w-4 h-4" />
            <span>2. Multiplication Tables (1 to 200)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('squares_1_100')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-2 cursor-pointer transition-colors ${
              activeTab === 'squares_1_100'
                ? 'bg-amber-400 text-slate-950'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>3. Squares &amp; Square Roots (1 to 100)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('cubes_1_100')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-2 cursor-pointer transition-colors ${
              activeTab === 'cubes_1_100'
                ? 'bg-amber-400 text-slate-950'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>4. Cubes &amp; Cube Roots (1 to 100)</span>
          </button>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-3">
            <label className="block text-xs font-bold text-slate-700 mb-1">Education Board</label>
            <select
              value={board}
              onChange={(e) => setBoard(e.target.value as EducationBoard)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-900"
            >
              <option value="Maharashtra">Maharashtra State Board</option>
              <option value="CBSE">CBSE (NCERT)</option>
              <option value="ICSE">ICSE (CISCE)</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-bold text-slate-700 mb-1">Class</label>
            <select
              value={classLevel}
              onChange={(e) => setClassLevel(e.target.value as ClassLevel)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-900"
            >
              {ALL_CLASS_LEVELS.map((cl) => (
                <option key={cl} value={cl}>
                  {cl}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-bold text-slate-700 mb-1">Narration Medium</label>
            <select
              value={medium}
              onChange={(e) => setMedium(e.target.value as 'English' | 'Marathi' | 'Hindi')}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-900"
            >
              <option value="English">English</option>
              <option value="Marathi">Marathi (मराठी)</option>
              <option value="Hindi">Hindi (हिन्दी)</option>
            </select>
          </div>

          <div className="md:col-span-3">
            <label className="block text-xs font-bold text-slate-700 mb-1">Subject Topic</label>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as MathTopicCategoryId)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-900"
            >
              <option value="all">All Topics ({MATH_TOPIC_CATEGORIES.length})</option>
              {MATH_TOPIC_CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.label}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2 flex flex-col justify-end">
            <button
              type="button"
              onClick={() => setShowAdvancedHigherClass((v) => !v)}
              className={`w-full px-3 py-2 rounded-xl border text-xs font-bold cursor-pointer transition-colors ${
                showAdvancedHigherClass
                  ? 'bg-amber-50 border-amber-400 text-amber-900'
                  : 'bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {showAdvancedHigherClass ? 'Advanced Topics: ON' : `${classLevel} Only`}
            </button>
          </div>
        </div>

        {/* Status & Search Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 text-xs">
          <div className="flex flex-wrap items-center gap-2 text-slate-700">
            <span
              className={`px-2.5 py-1 rounded-md font-bold ${
                syllabusResolution.isVerified
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                  : 'bg-amber-50 text-amber-900 border border-amber-200'
              }`}
            >
              {syllabusResolution.badgeLabel}
            </span>
            <span className="text-slate-600">{syllabusResolution.message}</span>
          </div>

          {activeTab === 'formulas' && (
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search Pythagoras, HCF, sin, circle..."
                  className="pl-8 pr-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
                />
              </div>
              <button
                type="button"
                onClick={() => setShowBookmarksOnly((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold cursor-pointer tabular-nums ${
                  showBookmarksOnly
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <Bookmark className="w-3.5 h-3.5" />
                <span>Bookmarked ({bookmarks.length})</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* TAB 2: INTERACTIVE MULTIPLICATION TABLES (1 TO 200)                       */}
      {/* ========================================================================= */}
      {activeTab === 'tables_1_200' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-lg sm:text-xl font-display font-bold text-slate-900">
                  Interactive Multiplication Tables from 1 to 200
                </h2>
                <p className="text-xs text-slate-500">
                  Click any number from 1 to 200 below to immediately display its complete multiplication table, audio narration, and practice drill.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <label className="text-xs font-bold text-slate-700">Jump to Number (1–200):</label>
                <input
                  type="number"
                  min={1}
                  max={200}
                  value={selectedTableNumber}
                  onChange={(e) => {
                    const v = Math.max(1, Math.min(200, Number(e.target.value) || 1));
                    setSelectedTableNumber(v);
                    setTableRangeIndex(Math.floor((v - 1) / 40));
                  }}
                  className="w-20 px-3 py-1.5 rounded-xl border border-indigo-300 text-xs font-extrabold text-indigo-950 text-center"
                />
              </div>
            </div>

            {/* Range Group Switcher (1-40, 41-80, 81-120, 121-160, 161-200) */}
            <div className="flex flex-wrap gap-2">
              {TABLE_RANGE_GROUPS.map((grp, idx) => (
                <button
                  key={grp.label}
                  type="button"
                  onClick={() => setTableRangeIndex(idx)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer border transition-colors ${
                    tableRangeIndex === idx
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {grp.label}
                </button>
              ))}
            </div>

            {/* 40-Number Clickable Grid */}
            <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
              {rangeNumbers.map((num) => {
                const isSelected = num === selectedTableNumber;
                return (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setSelectedTableNumber(num)}
                    className={`py-2.5 px-2 rounded-xl text-xs font-extrabold border cursor-pointer transition-all tabular-nums ${
                      isSelected
                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm scale-105'
                        : 'bg-white text-slate-800 border-slate-200 hover:bg-indigo-50 hover:border-indigo-300'
                    }`}
                  >
                    {num}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Table Display + Audio Narrator + Mental Math Drill */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <span className="text-[11px] font-bold text-indigo-700 uppercase">
                    Complete Table
                  </span>
                  <h3 className="text-xl font-display font-bold text-slate-900">
                    Table of {activeTablePacket.baseNumber}
                  </h3>
                </div>
                <span className="px-3 py-1 rounded-xl bg-indigo-50 text-indigo-900 text-xs font-extrabold">
                  {activeTablePacket.baseNumber} × 1 to 10
                </span>
              </div>

              <div className="space-y-1.5">
                {activeTablePacket.rows.map((r) => (
                  <div
                    key={r.multiplier}
                    className="flex items-center justify-between px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 font-mono text-sm font-bold text-slate-900"
                  >
                    <span>
                      {activeTablePacket.baseNumber} × {r.multiplier}
                    </span>
                    <span className="text-indigo-700">= {r.product.toLocaleString('en-IN')}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7 space-y-5">
              <LessonAudioNarratorBar
                title={`Table of ${activeTablePacket.baseNumber} (${medium} Audio Narration)`}
                medium={medium}
                paragraphs={tableNarratorParagraphs}
                compact
              />

              <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
                <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 space-y-1">
                  <div className="text-xs font-bold text-amber-950">
                    Mental Math Decomposition Strategy for Table of {activeTablePacket.baseNumber}
                  </div>
                  <p className="text-xs text-amber-900 leading-relaxed">
                    {activeTablePacket.mentalMathTip}
                  </p>
                </div>

                {teacherMode && (
                  <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 space-y-1">
                    <div className="text-xs font-bold text-emerald-950">
                      Teacher Classroom Activity (Tables 1–200)
                    </div>
                    <p className="text-xs text-emerald-900 leading-relaxed">
                      For Classes 1–4 focus on rhythmic choral recitation of Tables 1–20. For Classes 5–10 demonstrate how any 2-digit or 3-digit table up to 200 can be computed in 3 seconds mentally using place-value splitting: (Tens × k) + (Units × k).
                    </p>
                  </div>
                )}

                <div className="space-y-3">
                  <h4 className="text-sm font-bold text-slate-900">
                    Quick Practice Drill — Table of {activeTablePacket.baseNumber}
                  </h4>
                  {activeTablePacket.practiceQuestions.map((q, qIdx) => {
                    const chosen = selectedOptions[q.id];
                    const isAnswered = chosen !== undefined;
                    const isCorrect = chosen === q.correctIndex;
                    return (
                      <div
                        key={q.id}
                        className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5"
                      >
                        <div className="text-xs font-bold text-slate-900">
                          Q{qIdx + 1}. {q.question}
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                          {q.options.map((opt, oIdx) => {
                            let cls = 'bg-white border-slate-300 text-slate-800 hover:bg-indigo-50';
                            if (isAnswered) {
                              if (oIdx === q.correctIndex) {
                                cls = 'bg-emerald-50 border-emerald-500 text-emerald-950 font-bold';
                              } else if (chosen === oIdx) {
                                cls = 'bg-rose-50 border-rose-500 text-rose-950 font-bold';
                              }
                            }
                            return (
                              <button
                                key={oIdx}
                                type="button"
                                onClick={() =>
                                  setSelectedOptions((prev) => ({ ...prev, [q.id]: oIdx }))
                                }
                                className={`p-2.5 rounded-xl border text-xs font-bold cursor-pointer ${cls}`}
                              >
                                {opt}
                              </button>
                            );
                          })}
                        </div>
                        {isAnswered && (
                          <div
                            className={`p-2.5 rounded-lg text-xs ${
                              isCorrect
                                ? 'bg-emerald-50 text-emerald-950'
                                : 'bg-amber-50 text-amber-950'
                            }`}
                          >
                            <span className="font-bold">
                              {isCorrect ? 'Correct! ' : 'Solution: '}
                            </span>
                            {q.explanation}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: SQUARES & SQUARE ROOTS (1 TO 100)                                  */}
      {/* ========================================================================= */}
      {activeTab === 'squares_1_100' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-lg sm:text-xl font-display font-bold text-slate-900">
                  Square Numbers (n²) and Square Roots (√n) from 1 to 100
                </h2>
                <p className="text-xs text-slate-500">
                  Click any number 1–100 to view its exact Square, Square Root, Prime Factorization / Long Division explanation, and worked geometric example.Green tiles indicate Perfect Squares.
                </p>
              </div>
            </div>

            {/* 1 to 100 Clickable Grid */}
            <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
              {ALL_SQUARES_AND_ROOTS_1_TO_100.map((entry) => {
                const isSelected = entry.n === selectedSquareNumber;
                return (
                  <button
                    key={entry.n}
                    type="button"
                    onClick={() => setSelectedSquareNumber(entry.n)}
                    className={`p-2 rounded-xl border text-center cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm scale-105'
                        : entry.isPerfectSquare
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-950 hover:bg-emerald-100'
                        : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50'
                    }`}
                  >
                    <div className="text-xs font-extrabold">{entry.n}</div>
                    <div
                      className={`text-[10px] font-semibold ${
                        isSelected ? 'text-indigo-100' : 'text-slate-500'
                      }`}
                    >
                      {entry.n}²={entry.square}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Active Square & Root Detail Panel */}
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="text-xs font-bold text-indigo-700">
                    Selected Number: n = {activeSquarePacket.n}
                  </span>
                  <h3 className="text-xl font-display font-bold text-slate-900">
                    {activeSquarePacket.n}² = {activeSquarePacket.square.toLocaleString('en-IN')} &nbsp;·&nbsp; √{activeSquarePacket.n} = {activeSquarePacket.squareRootFormatted}
                  </h3>
                </div>
                {activeSquarePacket.isPerfectSquare && (
                  <span className="px-3 py-1 rounded-xl bg-emerald-100 border border-emerald-300 text-emerald-900 text-xs font-extrabold">
                    Perfect Square (√{activeSquarePacket.n} = {activeSquarePacket.squareRootFormatted})
                  </span>
                )}
              </div>

              <LessonAudioNarratorBar
                title={`Square & Square Root of ${activeSquarePacket.n}`}
                medium={medium}
                paragraphs={[
                  `For number ${activeSquarePacket.n}, the square is ${activeSquarePacket.square}, and the square root is ${activeSquarePacket.squareRootFormatted}.`,
                  activeSquarePacket.explanation,
                  activeSquarePacket.workedExample,
                ]}
                compact
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="p-4 rounded-xl bg-white border border-slate-200 space-y-1.5">
                  <div className="font-bold text-slate-900">Step-by-Step Method &amp; Radical Form</div>
                  <p className="text-slate-700 leading-relaxed">{activeSquarePacket.explanation}</p>
                  <div className="pt-1 font-mono font-bold text-indigo-900">
                    Simplified Radical: √{activeSquarePacket.n} = {activeSquarePacket.simplifiedRadical}
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-white border border-slate-200 space-y-1.5">
                  <div className="font-bold text-slate-900">Worked Example &amp; Application</div>
                  <p className="text-slate-700 leading-relaxed">{activeSquarePacket.workedExample}</p>
                  <div className="pt-1 font-mono font-bold text-emerald-900">
                    Inverse Check: √{activeSquarePacket.square.toLocaleString('en-IN')} = {activeSquarePacket.n}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 4: CUBES & CUBE ROOTS (1 TO 100)                                      */}
      {/* ========================================================================= */}
      {activeTab === 'cubes_1_100' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-lg sm:text-xl font-display font-bold text-slate-900">
                  Cube Numbers (n³) and Cube Roots (∛n) from 1 to 100
                </h2>
                <p className="text-xs text-slate-500">
                  Click any number 1–100 to view its exact Cube, Cube Root, Prime Triplet explanation, and 3D volume example.Amber tiles mark Perfect Cubes (1, 8, 27, 64).
                </p>
              </div>
            </div>

            <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
              {ALL_CUBES_AND_ROOTS_1_TO_100.map((entry) => {
                const isSelected = entry.n === selectedCubeNumber;
                return (
                  <button
                    key={entry.n}
                    type="button"
                    onClick={() => setSelectedCubeNumber(entry.n)}
                    className={`p-2 rounded-xl border text-center cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm scale-105'
                        : entry.isPerfectCube
                        ? 'bg-amber-50 border-amber-300 text-amber-950 hover:bg-amber-100'
                        : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50'
                    }`}
                  >
                    <div className="text-xs font-extrabold">{entry.n}</div>
                    <div
                      className={`text-[10px] font-semibold truncate ${
                        isSelected ? 'text-indigo-100' : 'text-slate-500'
                      }`}
                    >
                      {entry.n}³={entry.cube}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="text-xs font-bold text-indigo-700">
                    Selected Number: n = {activeCubePacket.n}
                  </span>
                  <h3 className="text-xl font-display font-bold text-slate-900">
                    {activeCubePacket.n}³ = {activeCubePacket.cube.toLocaleString('en-IN')} &nbsp;·&nbsp; ∛{activeCubePacket.n} = {activeCubePacket.cubeRootFormatted}
                  </h3>
                </div>
                {activeCubePacket.isPerfectCube && (
                  <span className="px-3 py-1 rounded-xl bg-amber-100 border border-amber-300 text-amber-900 text-xs font-extrabold">
                    Perfect Cube (∛{activeCubePacket.n} = {activeCubePacket.cubeRootFormatted})
                  </span>
                )}
              </div>

              <LessonAudioNarratorBar
                title={`Cube & Cube Root of ${activeCubePacket.n}`}
                medium={medium}
                paragraphs={[
                  `For number ${activeCubePacket.n}, the cube is ${activeCubePacket.cube}, and the cube root is ${activeCubePacket.cubeRootFormatted}.`,
                  activeCubePacket.explanation,
                  activeCubePacket.workedExample,
                ]}
                compact
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="p-4 rounded-xl bg-white border border-slate-200 space-y-1.5">
                  <div className="font-bold text-slate-900">Prime Triplet &amp; Cube Root Explanation</div>
                  <p className="text-slate-700 leading-relaxed">{activeCubePacket.explanation}</p>
                </div>
                <div className="p-4 rounded-xl bg-white border border-slate-200 space-y-1.5">
                  <div className="font-bold text-slate-900">3D Volume Worked Example</div>
                  <p className="text-slate-700 leading-relaxed">{activeCubePacket.workedExample}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 1: CLASS-WISE FORMULAS, VISUAL DIAGRAMS & PRACTICE                    */}
      {/* ========================================================================= */}
      {activeTab === 'formulas' && (
        <>
          {/* Verified Chapter Mapping Banner when verified */}
          {syllabusResolution.isVerified && syllabusResolution.chapters.length > 0 && (
            <div className="bg-slate-50 rounded-2xl border border-slate-200 p-4 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                <BookOpen className="w-4 h-4 text-indigo-600" />
                <span>
                  Official Verified {board} {classLevel} Mathematics Chapters ({syllabusResolution.chapters.length})
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {syllabusResolution.chapters.map((ch, idx) => (
                  <span
                    key={`${ch.chapterNumber}-${idx}`}
                    className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-[11px] font-medium text-slate-700"
                  >
                    Ch {ch.chapterNumber}: {ch.chapterTitle}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Visual Geometry & Fraction Reference Diagram Card */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-indigo-900">
                Visual Mathematics Concept Diagrams ({classLevel} · Fractions, Geometry &amp; Right-Triangle Law)
              </span>
              <span className="text-[11px] text-slate-500">Vector SVG Diagrams</span>
            </div>
            <svg
              viewBox="0 0 720 140"
              className="w-full h-auto rounded-xl border border-slate-200 bg-slate-50"
              role="img"
              aria-label="Mathematics concept diagrams for fractions, rectangle area, and right triangle"
            >
              {/* 1. Fraction 3/4 circle/bar */}
              <rect x="20" y="25" width="180" height="36" rx="4" fill="#e2e8f0" stroke="#475569" strokeWidth="1.5" />
              <rect x="20" y="25" width="135" height="36" rx="4" fill="#6366f1" />
              <line x1="65" y1="25" x2="65" y2="61" stroke="#ffffff" strokeWidth="2" />
              <line x1="110" y1="25" x2="110" y2="61" stroke="#ffffff" strokeWidth="2" />
              <line x1="155" y1="25" x2="155" y2="61" stroke="#475569" strokeWidth="1.5" />
              <text x="110" y="85" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#1e293b">
                Fraction Model: 3/4 = 0.75 = 75%
              </text>
              <text x="110" y="103" textAnchor="middle" fontSize="10" fill="#475569">
                3 shaded parts out of 4 equal parts
              </text>

              {/* 2. Rectangle Area & Perimeter */}
              <rect x="270" y="22" width="140" height="62" fill="#dcfce7" stroke="#15803d" strokeWidth="2" />
              <text x="340" y="16" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#14532d">
                Length l = 12 cm
              </text>
              <text x="438" y="56" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#14532d">
                b = 5 cm
              </text>
              <text x="340" y="56" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#14532d">
                Area = l × b = 60 cm²
              </text>
              <text x="340" y="105" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#1e293b">
                Perimeter P = 2(l + b) = 34 cm
              </text>

              {/* 3. Right Triangle / Angles */}
              <polygon points="530,90 650,90 530,22" fill="#fef3c7" stroke="#b45309" strokeWidth="2" />
              <rect x="530" y="78" width="12" height="12" fill="none" stroke="#b45309" strokeWidth="1.5" />
              <text x="590" y="106" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#78350f">
                Base b = 4
              </text>
              <text x="506" y="58" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#78350f">
                a = 3
              </text>
              <text x="612" y="50" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#78350f">
                Hyp c = 5
              </text>
              <text x="595" y="124" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#1e293b">
                Area = ½×b×h | c² = a² + b²
              </text>
            </svg>
          </div>

          {/* Formula Cards Grid */}
          {visibleFormulas.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-2">
              <Sparkles className="w-6 h-6 text-slate-400 mx-auto" />
              <p className="text-sm font-bold text-slate-800">
                No formulas match your current filters for {classLevel}
              </p>
              <p className="text-xs text-slate-500">
                Higher-class topics (like Trigonometry or Quadratic Equations) are hidden for lower classes unless you toggle "Advanced Topics: ON".
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {visibleFormulas.map((formula) => {
                const isBookmarked = bookmarks.includes(formula.id);
                const isRevealed = !flashcardMode || Boolean(revealedIds[formula.id]);
                const catMeta = MATH_TOPIC_CATEGORIES.find((c) => c.id === formula.category);
                const matchedChapters = getMatchingVerifiedChapters(formula.category);
                const isHigherClassTopic = classNum < formula.minClass;
                const practiceQ = getMathFormulaPracticeQuestion(formula);
                const chosenAns = selectedOptions[practiceQ.id];

                return (
                  <div
                    key={formula.id}
                    className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between space-y-4"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-0.5">
                          <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold text-indigo-700">
                            <span>
                              {catMeta?.label} · Classes {formula.minClass}–{formula.maxClass}
                            </span>
                            {isHigherClassTopic && (
                              <span className="px-2 py-0.5 rounded bg-amber-100 border border-amber-300 text-amber-900 text-[10px] font-extrabold">
                                ADVANCED LEARNING (Cl {formula.minClass}+)
                              </span>
                            )}
                          </div>
                          <h3 className="text-base font-bold text-slate-900">{formula.title}</h3>
                        </div>

                        <button
                          type="button"
                          onClick={() => toggleBookmark(formula.id)}
                          aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark formula'}
                          className={`p-2 rounded-lg border cursor-pointer shrink-0 ${
                            isBookmarked
                              ? 'bg-amber-50 border-amber-300 text-amber-700'
                              : 'bg-white border-slate-200 text-slate-400 hover:text-slate-700'
                          }`}
                        >
                          <Bookmark className="w-4 h-4" />
                        </button>
                      </div>

                      {matchedChapters.length > 0 ? (
                        <div className="text-[11px] text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-2.5 py-1.5 flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                          <span>
                            Verified Chapter Match: {matchedChapters.slice(0, 2).map((c) => c.chapterTitle).join(', ')}
                          </span>
                        </div>
                      ) : null}

                      {isRevealed ? (
                        <>
                          <div className="p-3.5 rounded-xl bg-slate-900 text-amber-200 font-mono text-xs sm:text-sm font-bold leading-relaxed break-words">
                            {formula.formulaExpression}
                          </div>

                          <div className="space-y-2 text-xs text-slate-700">
                            <p>
                              <span className="font-bold text-slate-900">Definition / Property: </span>
                              {formula.definitionOrProperty}
                            </p>
                            <p>
                              <span className="font-bold text-slate-900">Rule &amp; Units: </span>
                              {formula.ruleAndUnits}
                            </p>
                            <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-800">
                              <span className="font-bold text-indigo-900">Worked Example: </span>
                              {formula.workedExample}
                            </div>
                          </div>

                          <LessonAudioNarratorBar
                            title={formula.title}
                            medium={medium}
                            paragraphs={[
                              `${formula.title}.`,
                              `Definition: ${formula.definitionOrProperty}`,
                              `Rule and units: ${formula.ruleAndUnits}`,
                              `Worked example: ${formula.workedExample}`,
                            ]}
                            compact
                          />
                        </>
                      ) : (
                        <div className="p-6 rounded-xl bg-slate-50 border border-dashed border-slate-300 text-center space-y-2">
                          <p className="text-xs font-semibold text-slate-600">
                            Recall the formula, units, and rule for "{formula.title}" mentally before revealing.
                          </p>
                          <button
                            type="button"
                            onClick={() =>
                              setRevealedIds((prev) => ({ ...prev, [formula.id]: true }))
                            }
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Reveal Formula &amp; Example</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {printDoc && (
        <UniversalPrintPreviewModal document={printDoc} onClose={() => setPrintDoc(null)} />
      )}
    </div>
  );
};
