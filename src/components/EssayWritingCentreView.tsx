import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  FileText,
  GraduationCap,
  Image as ImageIcon,
  Languages,
  ListChecks,
  Printer,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import {
  getWritingEntryExercises,
  getWritingEntryTierRange,
  WRITING_CLASS_TIERS,
  WRITING_FORMATS,
  WRITING_GUIDE_ENTRIES,
  type WritingClassTier,
  type WritingFormatId,
  type WritingLanguageId,
} from '../data/essayWritingData';
import { parseClassNumberFromLabel } from '../data/grammarCentreData';
import { UniversalPrintPreviewModal } from './productivity/UniversalPrintPreviewModal';
import type { UniversalPdfDocument } from '../utils/universalPdfPrintEngine';
import { LessonAudioNarratorBar } from './LessonAudioNarratorBar';

export interface EssayWritingCentreViewProps {
  initialLanguage?: WritingLanguageId;
  initialBoard?: 'Maharashtra' | 'CBSE' | 'ICSE';
  initialClass?: string;
  initialMedium?: string;
  isTeacherMode?: boolean;
  onBack: () => void;
}

const BOARD_OPTIONS: ('Maharashtra' | 'CBSE' | 'ICSE')[] = ['Maharashtra', 'CBSE', 'ICSE'];
const CLASS_OPTIONS = Array.from({ length: 10 }, (_, idx) => `Class ${idx + 1}`);

export const EssayWritingCentreView: React.FC<EssayWritingCentreViewProps> = ({
  initialLanguage,
  initialBoard = 'Maharashtra',
  initialClass = 'Class 8',
  initialMedium = 'English',
  isTeacherMode = false,
  onBack,
}) => {
  const defaultLang: WritingLanguageId = useMemo(() => {
    if (initialLanguage) return initialLanguage;
    const med = (initialMedium || '').toLowerCase();
    if (med.includes('marathi')) return 'marathi';
    if (med.includes('hindi')) return 'hindi';
    return 'english';
  }, [initialLanguage, initialMedium]);

  const [languageFilter, setLanguageFilter] = useState<'all' | WritingLanguageId>(defaultLang);
  const [formatFilter, setFormatFilter] = useState<'all' | WritingFormatId>('all');
  const [tierFilter, setTierFilter] = useState<'all' | WritingClassTier>('all');
  const [selectedBoard, setSelectedBoard] = useState<'Maharashtra' | 'CBSE' | 'ICSE'>(initialBoard);
  const [selectedClass, setSelectedClass] = useState<string>(initialClass || 'Class 8');
  const [showAdvancedHigherClass, setShowAdvancedHigherClass] = useState<boolean>(isTeacherMode);
  const [teacherMode, setTeacherMode] = useState<boolean>(isTeacherMode);
  const [selectedId, setSelectedId] = useState<string>(WRITING_GUIDE_ENTRIES[0].id);
  const [copiedId, setCopiedId] = useState<string>('');
  const [selectedOptions, setSelectedOptions] = useState<Record<string, number>>({});
  const [printDoc, setPrintDoc] = useState<UniversalPdfDocument | null>(null);

  const classNum = useMemo(() => parseClassNumberFromLabel(selectedClass), [selectedClass]);

  const filteredEntries = useMemo(() => {
    return WRITING_GUIDE_ENTRIES.filter((entry) => {
      if (languageFilter !== 'all' && entry.language !== languageFilter) return false;
      if (formatFilter !== 'all' && entry.format !== formatFilter) return false;
      if (tierFilter !== 'all' && entry.classTier !== tierFilter) return false;
      if (!showAdvancedHigherClass) {
        const range = getWritingEntryTierRange(entry.classTier);
        if (classNum < range.minClass) return false;
      }
      return true;
    });
  }, [classNum, formatFilter, languageFilter, showAdvancedHigherClass, tierFilter]);

  const activeEntry =
    filteredEntries.find((e) => e.id === selectedId) ||
    filteredEntries[0] ||
    WRITING_GUIDE_ENTRIES[0];

  const activeEntryRange = getWritingEntryTierRange(activeEntry.classTier);
  const isAdvancedForSelectedClass = classNum < activeEntryRange.minClass;
  const activeExercises = useMemo(() => getWritingEntryExercises(activeEntry), [activeEntry]);

  const narratorMedium =
    activeEntry.language === 'marathi'
      ? 'Marathi'
      : activeEntry.language === 'hindi'
      ? 'Hindi'
      : 'English';

  const narratorParagraphs = useMemo(() => {
    return [
      activeEntry.title,
      ...activeEntry.modelComposition
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean),
    ];
  }, [activeEntry]);

  const handleCopyModel = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(''), 2000);
    } catch {
      // Clipboard blocked in non-HTTPS contexts; ignore silently
    }
  };

  const handlePrintGuide = () => {
    const formatMeta = WRITING_FORMATS.find((f) => f.id === activeEntry.format);
    setPrintDoc({
      title: `${formatMeta?.label || 'Writing Guide'} (${selectedBoard} · ${selectedClass}) — ${activeEntry.title}`,
      subtitle: `${activeEntry.classTier} · ${activeEntry.language.toUpperCase()} Model Composition & Format Rules`,
      filename: `writing_${activeEntry.format}_${activeEntry.language}`,
      sections: [
        {
          heading: 'Outline Structure',
          bullets: activeEntry.outlineStructure,
        },
        {
          heading: 'Format & Presentation Tips',
          bullets: activeEntry.formatTips,
        },
        {
          heading: 'Key Vocabulary Support',
          body: activeEntry.vocabularySupport.join('  ·  '),
        },
        {
          heading: 'Model Composition',
          body: activeEntry.modelComposition,
        },
        {
          heading: 'Practice & Comprehension Questions',
          qaItems: activeExercises.map((ex, idx) => ({
            numberLabel: `Q${idx + 1}`,
            question: `${ex.question} [${ex.options.join(' / ')}]`,
            answer: `${ex.options[ex.correctIndex]} — ${ex.explanation}`,
          })),
        },
      ],
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-6 space-y-6">
      {/* Header */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 border border-slate-800 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setTeacherMode((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold cursor-pointer border transition-colors ${
                teacherMode
                  ? 'bg-emerald-400 text-slate-950 border-emerald-300'
                  : 'bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700'
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5" />
              <span>{teacherMode ? 'Teacher Rubric: ON' : 'Teacher Writing Rubric'}</span>
            </button>

            <button
              type="button"
              onClick={handlePrintGuide}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white text-slate-950 hover:bg-slate-100 text-xs font-bold cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print A4 Writing Guide</span>
            </button>
          </div>
        </div>

        <div className="space-y-1.5">
          <p className="text-xs font-medium text-amber-300">
            Complete Academic-Year Writing Series · {selectedBoard} Board · {selectedClass} · All 14 Formats · English, मराठी &amp; हिन्दी
          </p>
          <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight">
            Essay, Letter, Comprehension &amp; Creative Writing Centre
          </h1>
          <p className="text-sm text-slate-300 max-w-3xl">
            Class-wise model compositions, outlines, vocabulary, audio narration, and interactive practice for Essays, Paragraphs, Letters, Applications, Stories, Picture Composition, Dialogue, Notice, Report, Speech, Diary, Creative Writing, Reading Comprehension, and Precis/Summary Writing.
          </p>
        </div>

        {/* Board, Class & Lower-Class Protection Toggle */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
          <div>
            <label className="block text-[11px] font-bold text-slate-300 mb-1">Board</label>
            <select
              value={selectedBoard}
              onChange={(e) => setSelectedBoard(e.target.value as 'Maharashtra' | 'CBSE' | 'ICSE')}
              className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs font-semibold text-white"
            >
              {BOARD_OPTIONS.map((b) => (
                <option key={b} value={b}>
                  {b === 'Maharashtra' ? 'Maharashtra State Board' : `${b} Board`}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-300 mb-1">Registered / Target Class</label>
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs font-semibold text-white"
            >
              {CLASS_OPTIONS.map((cls) => (
                <option key={cls} value={cls}>
                  {cls}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col justify-end">
            <button
              type="button"
              onClick={() => setShowAdvancedHigherClass((prev) => !prev)}
              className={`w-full px-3 py-2 rounded-xl border text-xs font-bold cursor-pointer transition-colors ${
                showAdvancedHigherClass
                  ? 'bg-amber-400/20 border-amber-400 text-amber-200'
                  : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {showAdvancedHigherClass
                ? 'Showing All Higher-Class Formats (Advanced On)'
                : `Filtered for ${selectedClass} (Click to Unlock Higher Classes)`}
            </button>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Language Medium</label>
            <select
              value={languageFilter}
              onChange={(e) => setLanguageFilter(e.target.value as 'all' | WritingLanguageId)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-900"
            >
              <option value="all">All 3 Languages (English / मराठी / हिन्दी)</option>
              <option value="english">English</option>
              <option value="marathi">Marathi (मराठी)</option>
              <option value="hindi">Hindi (हिन्दी)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Writing Format (All 14 Types)</label>
            <select
              value={formatFilter}
              onChange={(e) => setFormatFilter(e.target.value as 'all' | WritingFormatId)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-900"
            >
              <option value="all">All 14 Writing Formats</option>
              {WRITING_FORMATS.map((fmt) => (
                <option key={fmt.id} value={fmt.id}>
                  {fmt.label} ({fmt.marathi} / {fmt.hindi}) — Cl {fmt.minClass}–{fmt.maxClass}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Class Tier</label>
            <select
              value={tierFilter}
              onChange={(e) => setTierFilter(e.target.value as 'all' | WritingClassTier)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-900"
            >
              <option value="all">All Class Tiers (Up to {selectedClass})</option>
              {WRITING_CLASS_TIERS.map((tier) => (
                <option key={tier} value={tier}>
                  {tier}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Main Layout */}
      {filteredEntries.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-2">
          <Sparkles className="w-6 h-6 text-slate-400 mx-auto" />
          <p className="text-sm font-bold text-slate-800">
            This format belongs to a higher class tier than {selectedClass}
          </p>
          <p className="text-xs text-slate-500">
            Higher-class formats (such as Report or Precis Writing for Classes 7–10) are hidden for lower classes unless you enable Advanced Learning.
          </p>
          <button
            type="button"
            onClick={() => {
              setShowAdvancedHigherClass(true);
              setTierFilter('all');
            }}
            className="mt-2 px-4 py-2 rounded-lg bg-indigo-600 text-white text-xs font-bold cursor-pointer"
          >
            Unlock Advanced Higher-Class Samples
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Topics List */}
          <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-4 space-y-2 lg:max-h-[720px] lg:overflow-y-auto">
            <div className="text-sm font-bold text-slate-900 px-1 pb-2 border-b border-slate-100">
              Model Writing Bank ({filteredEntries.length})
            </div>

            {filteredEntries.map((entry) => {
              const fmtMeta = WRITING_FORMATS.find((f) => f.id === entry.format);
              const isSelected = entry.id === activeEntry.id;
              const entryRange = getWritingEntryTierRange(entry.classTier);
              const isHigher = classNum < entryRange.minClass;
              return (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => setSelectedId(entry.id)}
                  className={`w-full text-left p-3.5 rounded-xl border transition-colors cursor-pointer space-y-1 ${
                    isSelected
                      ? 'bg-indigo-600 border-indigo-600 text-white'
                      : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <span
                      className={`text-[11px] font-semibold ${
                        isSelected ? 'text-indigo-100' : 'text-indigo-700'
                      }`}
                    >
                      {fmtMeta?.label} · {entry.classTier} · {entry.language.toUpperCase()}
                    </span>
                    {isHigher && (
                      <span
                        className={`px-1.5 py-0.5 rounded text-[9px] font-extrabold uppercase ${
                          isSelected
                            ? 'bg-amber-300 text-slate-950'
                            : 'bg-amber-100 text-amber-900'
                        }`}
                      >
                        Adv
                      </span>
                    )}
                  </div>
                  <div className="text-xs font-bold leading-snug">{entry.title}</div>
                </button>
              );
            })}
          </div>

          {/* Active Model Composition + Structure */}
          <div className="lg:col-span-8 space-y-5">
            <LessonAudioNarratorBar
              title={activeEntry.title}
              medium={narratorMedium}
              paragraphs={narratorParagraphs}
              compact
            />

            <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-indigo-700">
                    <Languages className="w-3.5 h-3.5" />
                    <span>
                      {WRITING_FORMATS.find((f) => f.id === activeEntry.format)?.label} ·{' '}
                      {activeEntry.classTier} · {activeEntry.language.toUpperCase()} · {selectedBoard}
                    </span>
                    {isAdvancedForSelectedClass && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-100 border border-amber-300 text-amber-900 text-[11px] font-extrabold">
                        <Sparkles className="w-3 h-3" />
                        <span>ADVANCED LEARNING ({activeEntry.classTier})</span>
                      </span>
                    )}
                  </div>
                  <h2 className="text-xl sm:text-2xl font-display font-bold text-slate-900">
                    {activeEntry.title}
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => handleCopyModel(activeEntry.modelComposition, activeEntry.id)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-800 cursor-pointer"
                >
                  {copiedId === activeEntry.id ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy Model Text</span>
                    </>
                  )}
                </button>
              </div>

              {/* Teacher Writing Evaluation Rubric */}
              {teacherMode && (
                <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-bold text-emerald-950">
                    <GraduationCap className="w-4 h-4 text-emerald-700" />
                    <span>
                      Teacher Classroom &amp; Board Marking Scheme ({selectedBoard} · {activeEntry.classTier})
                    </span>
                  </div>
                  <p className="text-xs text-emerald-900 leading-relaxed font-medium">
                    Marking Breakdown: Format &amp; Layout (20%) · Content &amp; Logical Sequence (40%) · Vocabulary &amp; Idiomatic Expression (20%) · Grammatical &amp; Punctuation Accuracy (20%). Ask students to draft the 4-point outline in rough before writing the final composition.
                  </p>
                </div>
              )}

              {/* Picture Composition Illustrated SVG Scene */}
              {activeEntry.format === 'picture_composition' && (
                <div className="p-4 rounded-2xl bg-sky-50/70 border border-sky-200 space-y-2.5">
                  <div className="flex items-center justify-between text-xs font-bold text-sky-950">
                    <span className="inline-flex items-center gap-1.5">
                      <ImageIcon className="w-4 h-4 text-sky-600" />
                      <span>Visual Picture Prompt Scene — Observe Every Labelled Detail</span>
                    </span>
                    <span className="text-[11px] text-sky-700">Primary Visual Illustration</span>
                  </div>
                  <svg
                    viewBox="0 0 680 220"
                    className="w-full h-auto rounded-xl border border-sky-200 bg-white"
                    role="img"
                    aria-label="Children planting saplings in school garden"
                  >
                    <rect x="0" y="0" width="680" height="145" fill="#e0f2fe" />
                    <rect x="0" y="145" width="680" height="75" fill="#bbf7d0" />
                    {/* Sun */}
                    <circle cx="600" cy="45" r="24" fill="#facc15" />
                    {/* Background Trees */}
                    <rect x="85" y="100" width="14" height="50" fill="#78350f" />
                    <circle cx="92" cy="82" r="32" fill="#22c55e" />
                    <rect x="505" y="95" width="16" height="55" fill="#78350f" />
                    <circle cx="513" cy="75" r="35" fill="#16a34a" />
                    {/* Birds */}
                    <path d="M180 42 Q188 32 196 42 Q204 32 212 42" stroke="#0f172a" strokeWidth="2.5" fill="none" />
                    <path d="M235 55 Q242 46 250 55 Q258 46 265 55" stroke="#0f172a" strokeWidth="2.5" fill="none" />
                    {/* Sapling in center */}
                    <ellipse cx="330" cy="175" rx="38" ry="11" fill="#92400e" />
                    <line x1="330" y1="175" x2="330" y2="132" stroke="#15803d" strokeWidth="4" />
                    <ellipse cx="318" cy="142" rx="12" ry="6" fill="#22c55e" />
                    <ellipse cx="342" cy="136" rx="12" ry="6" fill="#22c55e" />
                    {/* Student 1 watering */}
                    <circle cx="250" cy="112" r="13" fill="#fdba74" />
                    <rect x="238" y="125" width="24" height="36" rx="6" fill="#2563eb" />
                    {/* Watering can */}
                    <rect x="275" y="132" width="22" height="16" rx="3" fill="#0284c7" />
                    <line x1="297" y1="138" x2="314" y2="148" stroke="#0284c7" strokeWidth="3" />
                    <circle cx="322" cy="155" r="2" fill="#38bdf8" />
                    <circle cx="328" cy="161" r="2" fill="#38bdf8" />
                    {/* Student 2 planting */}
                    <circle cx="405" cy="115" r="13" fill="#fdba74" />
                    <rect x="393" y="128" width="24" height="35" rx="6" fill="#dc2626" />
                    {/* Signboard */}
                    <rect x="448" y="112" width="125" height="34" rx="5" fill="#fef3c7" stroke="#b45309" strokeWidth="2" />
                    <line x1="510" y1="146" x2="510" y2="178" stroke="#78350f" strokeWidth="4" />
                    <text x="510" y="133" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#78350f">
                      GROW MORE TREES
                    </text>
                    {/* Labels */}
                    <text x="92" y="198" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#14532d">
                      1. Shade Trees
                    </text>
                    <text x="250" y="198" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#1e3a8a">
                      2. Watering Sapling
                    </text>
                    <text x="395" y="198" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#7f1d1d">
                      3. Soil Care
                    </text>
                    <text x="545" y="198" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#78350f">
                      4. Green Message
                    </text>
                  </svg>
                </div>
              )}

              {/* Outline & Format Tips */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                    <ListChecks className="w-4 h-4 text-indigo-600" />
                    <span>Recommended Outline Structure</span>
                  </div>
                  <ol className="list-decimal pl-4 space-y-1 text-xs text-slate-700">
                    {activeEntry.outlineStructure.map((step, idx) => (
                      <li key={idx}>{step}</li>
                    ))}
                  </ol>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                    <FileText className="w-4 h-4 text-amber-600" />
                    <span>Format &amp; Exam Presentation Tips</span>
                  </div>
                  <ul className="list-disc pl-4 space-y-1 text-xs text-slate-700">
                    {activeEntry.formatTips.map((tip, idx) => (
                      <li key={idx}>{tip}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Vocabulary Bank */}
              <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200 text-xs text-amber-950">
                <span className="font-bold">Key Vocabulary Support: </span>
                <span>{activeEntry.vocabularySupport.join(' · ')}</span>
              </div>

              {/* Original Model Composition */}
              <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="text-xs font-bold text-indigo-900">
                  Original Model Composition (Study &amp; Write in Your Own Words)
                </div>
                <div className="text-sm text-slate-800 leading-relaxed whitespace-pre-line font-medium">
                  {activeEntry.modelComposition}
                </div>
              </div>
            </div>

            {/* Interactive Practice & Self-Assessment Exercises */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Writing Format &amp; Comprehension Self-Assessment ({activeExercises.length} Questions)
                  </h3>
                  <p className="text-xs text-slate-500">
                    Verify your understanding of the format rules, vocabulary, and passage comprehension.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedOptions((prev) => {
                      const copy = { ...prev };
                      for (const ex of activeExercises) {
                        delete copy[ex.id];
                      }
                      return copy;
                    });
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Quiz</span>
                </button>
              </div>

              <div className="space-y-4">
                {activeExercises.map((ex, qIdx) => {
                  const chosen = selectedOptions[ex.id];
                  const isAnswered = chosen !== undefined;
                  const isCorrect = chosen === ex.correctIndex;

                  return (
                    <div
                      key={ex.id}
                      className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3"
                    >
                      <div className="text-sm font-bold text-slate-900">
                        Q{qIdx + 1}. {ex.question}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {ex.options.map((opt, oIdx) => {
                          let cls =
                            'bg-white border-slate-300 text-slate-800 hover:bg-indigo-50/50';
                          if (isAnswered) {
                            if (oIdx === ex.correctIndex) {
                              cls =
                                'bg-emerald-50 border-emerald-500 text-emerald-950 font-bold';
                            } else if (chosen === oIdx) {
                              cls = 'bg-rose-50 border-rose-500 text-rose-950 font-bold';
                            }
                          }
                          return (
                            <button
                              key={oIdx}
                              type="button"
                              onClick={() =>
                                setSelectedOptions((prev) => ({ ...prev, [ex.id]: oIdx }))
                              }
                              className={`p-3 rounded-xl border text-left text-xs font-semibold cursor-pointer transition-colors ${cls}`}
                            >
                              {String.fromCharCode(65 + oIdx)}. {opt}
                            </button>
                          );
                        })}
                      </div>

                      {isAnswered && (
                        <div
                          className={`p-3 rounded-xl border text-xs leading-relaxed ${
                            isCorrect
                              ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                              : 'bg-amber-50 border-amber-200 text-amber-950'
                          }`}
                        >
                          <span className="font-bold">
                            {isCorrect ? 'Correct! ' : 'Explanation: '}
                          </span>
                          {ex.explanation}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {printDoc && (
        <UniversalPrintPreviewModal document={printDoc} onClose={() => setPrintDoc(null)} />
      )}
    </div>
  );
};
