import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  Printer,
  Search,
  Sparkles,
} from 'lucide-react';
import { ClassLevel, EducationBoard, SubjectName } from '../types';
import {
  ALL_CLASS_LEVELS,
  MATH_FORMULA_ENTRIES,
  MATH_TOPIC_CATEGORIES,
  type MathTopicCategoryId,
  classLevelToNumber,
} from '../data/mathFormulaLibraryData';
import {
  getEffectiveSyllabusForConsumer,
  getSyllabusStatusPresentation,
} from '../services/centralSyllabusService';
import { UniversalPrintPreviewModal } from './productivity/UniversalPrintPreviewModal';
import type { UniversalPdfDocument } from '../utils/universalPdfPrintEngine';

export interface MathFormulaLibraryViewProps {
  initialBoard?: EducationBoard;
  initialClass?: ClassLevel;
  userId?: string;
  onBack: () => void;
}

export const MathFormulaLibraryView: React.FC<MathFormulaLibraryViewProps> = ({
  initialBoard = 'Maharashtra',
  initialClass = 'Class 8',
  userId,
  onBack,
}) => {
  const [board, setBoard] = useState<EducationBoard>(initialBoard);
  const [classLevel, setClassLevel] = useState<ClassLevel>(initialClass);
  const [categoryFilter, setCategoryFilter] = useState<MathTopicCategoryId>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showBookmarksOnly, setShowBookmarksOnly] = useState<boolean>(false);
  const [flashcardMode, setFlashcardMode] = useState<boolean>(false);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [printDoc, setPrintDoc] = useState<UniversalPdfDocument | null>(null);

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
      if (classNum < item.minClass || classNum > item.maxClass) return false;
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
  }, [board, classNum, categoryFilter, searchQuery, showBookmarksOnly, bookmarks]);

  const getMatchingVerifiedChapters = (category: MathTopicCategoryId) => {
    if (!syllabusResolution.isVerified) return [];
    const meta = MATH_TOPIC_CATEGORIES.find((c) => c.id === category);
    if (!meta) return [];
    return syllabusResolution.chapters.filter((ch) =>
      meta.chapterMatchKeywords.some((kw) => ch.chapterTitle.toLowerCase().includes(kw))
    );
  };

  const handleOpenPrintPreview = () => {
    setPrintDoc({
      title: `Mathematics Formula Library — ${board} (${classLevel})`,
      subtitle: `${visibleFormulas.length} Formulas, Definitions, Rules & Worked Examples`,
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
              <span>Print A4 Formula Sheet</span>
            </button>
          </div>
        </div>

        <div className="space-y-1">
          <p className="text-xs font-medium text-amber-300">
            Academic Learning Centre · Maharashtra · CBSE · ICSE (Classes 1–10)
          </p>
          <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight">
            Mathematics Formula &amp; Concept Library
          </h1>
          <p className="text-sm text-slate-300 max-w-3xl">
            Search verified Mathematics formulas, definitions, units, and worked examples organized by Board, Class, and Subject Topic. Bookmark key formulas or switch to Flashcard Mode for exam revision.
          </p>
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

          <div className="md:col-span-4">
            <label className="block text-xs font-bold text-slate-700 mb-1">Search Formula / Keyword</label>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Pythagoras, HCF, sin, circle, interest..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 bg-white text-xs"
              />
            </div>
          </div>
        </div>

        {/* Status & Bookmarks Strip */}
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
      </div>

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

      {/* Formula Cards Grid */}
      {visibleFormulas.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-2">
          <Sparkles className="w-6 h-6 text-slate-400 mx-auto" />
          <p className="text-sm font-bold text-slate-800">No formulas match your current filters</p>
          <p className="text-xs text-slate-500">
            Try switching to "All Topics", clearing the search box, or disabling Bookmarks Only.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {visibleFormulas.map((formula) => {
            const isBookmarked = bookmarks.includes(formula.id);
            const isRevealed = !flashcardMode || Boolean(revealedIds[formula.id]);
            const catMeta = MATH_TOPIC_CATEGORIES.find((c) => c.id === formula.category);
            const matchedChapters = getMatchingVerifiedChapters(formula.category);

            return (
              <div
                key={formula.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-0.5">
                      <div className="text-[11px] font-semibold text-indigo-700">
                        {catMeta?.label} · Classes {formula.minClass}–{formula.maxClass}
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
                  ) : !syllabusResolution.isVerified ? (
                    <div className="text-[11px] text-amber-900 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1">
                      Textbook Chapter Index: [PENDING VERIFICATION] for {board} {classLevel}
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

      {printDoc && (
        <UniversalPrintPreviewModal document={printDoc} onClose={() => setPrintDoc(null)} />
      )}
    </div>
  );
};
