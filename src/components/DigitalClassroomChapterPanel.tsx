import React, { useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Compass,
  Eye,
  FileText,
  GraduationCap,
  Layers,
  Lightbulb,
  MapPin,
  RotateCcw,
  Sparkles,
  Target,
  Users,
} from 'lucide-react';
import type {
  ChapterStudyMaterial,
  ClassLevel,
  EducationBoard,
  SubjectName,
} from '../types';
import type { InstructionMedium } from '../types/lessonPlanner';
import {
  buildCompleteDigitalClassroomPackage,
  type VisualLearningTier,
} from '../data/studyLibrary/digitalClassroomEngine';
import { LessonAudioNarratorBar } from './LessonAudioNarratorBar';

interface DigitalClassroomChapterPanelProps {
  board: EducationBoard;
  classLevel: ClassLevel;
  subject: SubjectName;
  medium: InstructionMedium | string;
  chapter: ChapterStudyMaterial;
  isTeacherMode?: boolean;
  activeSubMode?: 'all' | 'flashcards' | 'teacher_guide' | 'topic_worksheet' | 'visual_learning';
  onOpenFullWorksheets?: () => void;
}

export const DigitalClassroomChapterPanel: React.FC<DigitalClassroomChapterPanelProps> = ({
  board,
  classLevel,
  subject,
  medium,
  chapter,
  isTeacherMode = false,
  activeSubMode = 'all',
  onOpenFullWorksheets,
}) => {
  const pkg = useMemo(
    () =>
      buildCompleteDigitalClassroomPackage({
        board,
        classLevel,
        subject,
        medium,
        chapter,
      }),
    [board, classLevel, subject, medium, chapter]
  );

  // Interactive visual tier preview switcher (defaults to the actual class's age tier, allows teachers/students to inspect visual aids)
  const [selectedVisualTier, setSelectedVisualTier] = useState<VisualLearningTier>(pkg.visualTier);
  React.useEffect(() => {
    setSelectedVisualTier(pkg.visualTier);
  }, [pkg.visualTier, chapter.id]);

  // Teacher guide visibility (open by default for teachers, toggleable for all)
  const [showTeacherGuide, setShowTeacherGuide] = useState<boolean>(
    isTeacherMode || activeSubMode === 'teacher_guide'
  );
  React.useEffect(() => {
    if (isTeacherMode || activeSubMode === 'teacher_guide') {
      setShowTeacherGuide(true);
    }
  }, [isTeacherMode, activeSubMode]);

  // Narration language switcher for Semi-English & bilingual learners
  const [activeNarrationLang, setActiveNarrationLang] = useState<'English' | 'Marathi' | 'Hindi'>(
    pkg.mediumProfile.primaryNarrationLang
  );
  React.useEffect(() => {
    setActiveNarrationLang(pkg.mediumProfile.primaryNarrationLang);
  }, [pkg.mediumProfile.primaryNarrationLang, chapter.id]);

  // Flashcards state
  const [flashcardIdx, setFlashcardIdx] = useState<number>(0);
  const [isFlashcardFlipped, setIsFlashcardFlipped] = useState<boolean>(false);
  const [masteredFlashcards, setMasteredFlashcards] = useState<Record<string, boolean>>({});

  // Picture-word matching interactive game state (Classes 1-5)
  const [selectedPictureId, setSelectedPictureId] = useState<string | null>(null);
  const [matchedPictureIds, setMatchedPictureIds] = useState<Record<string, boolean>>({});
  const [matchFeedback, setMatchFeedback] = useState<string | null>(null);

  // Topic worksheet interactive state
  const [wsSelectedOptions, setWsSelectedOptions] = useState<Record<string, string>>({});
  const [wsShowAnswerKey, setWsShowAnswerKey] = useState<boolean>(false);

  React.useEffect(() => {
    setFlashcardIdx(0);
    setIsFlashcardFlipped(false);
    setSelectedPictureId(null);
    setMatchedPictureIds({});
    setMatchFeedback(null);
    setWsSelectedOptions({});
    setWsShowAnswerKey(false);
  }, [chapter.id]);

  const currentFlashcard = pkg.flashcards[flashcardIdx] || pkg.flashcards[0];
  const masteredCount = Object.values(masteredFlashcards).filter(Boolean).length;

  return (
    <div className="space-y-6">
      {/* 1. BOARD, CLASS & MEDIUM LANGUAGE ACCURACY BANNER (Part 1 — Semi-English & Official Board Rules) */}
      <div className="rounded-2xl bg-gradient-to-r from-slate-900 via-[#0f2952] to-indigo-950 text-white p-4 sm:p-5 border border-indigo-400/30 shadow-sm space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black uppercase tracking-wider">
                Complete Digital Classroom • 21 Learning Components
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-400/20 border border-emerald-300/40 text-emerald-200 text-[11px] font-extrabold">
                {pkg.visualTierLabel}
              </span>
              {pkg.mediumProfile.isSemiEnglish && (
                <span className="px-2.5 py-0.5 rounded-full bg-sky-400/20 border border-sky-300/40 text-sky-200 text-[11px] font-extrabold">
                  Semi-English Subject Language Resolved
                </span>
              )}
            </div>
            <h3 className="text-sm sm:text-base font-black text-white">
              {pkg.mediumProfile.teachingLanguageLabel}
            </h3>
            <p className="text-xs text-sky-100 leading-relaxed">
              {pkg.mediumProfile.mediumGuidanceNote}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="px-3 py-1.5 rounded-xl bg-white/10 border border-white/15 text-xs">
              <span className="text-sky-200 font-semibold">Textbook Language: </span>
              <strong className="text-amber-300">{pkg.mediumProfile.textbookLanguage}</strong>
            </div>
            {pkg.mediumProfile.secondaryNarrationLang && (
              <div className="flex items-center gap-1 bg-white/10 border border-white/15 rounded-xl p-1">
                <span className="text-[10px] font-bold text-sky-200 px-1.5">Voice:</span>
                {(
                  [
                    pkg.mediumProfile.primaryNarrationLang,
                    pkg.mediumProfile.secondaryNarrationLang,
                  ] as const
                ).map((langOpt) =>
                  langOpt ? (
                    <button
                      key={langOpt}
                      type="button"
                      onClick={() => setActiveNarrationLang(langOpt)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-black cursor-pointer transition-colors ${
                        activeNarrationLang === langOpt
                          ? 'bg-amber-400 text-slate-950'
                          : 'text-white hover:bg-white/15'
                      }`}
                    >
                      {langOpt}
                    </button>
                  ) : null
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 2. LEARNING OBJECTIVES & CHAPTER INTRODUCTION NARRATION (Part 2 #1, #2 & Part 6) */}
      {(activeSubMode === 'all' || activeSubMode === 'visual_learning') && (
        <section className="rounded-2xl bg-gradient-to-br from-indigo-50/80 via-white to-sky-50/60 border border-indigo-200 p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0">
                <Target className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-indigo-700">
                  Syllabus Learning Outcomes
                </span>
                <h3 className="text-sm sm:text-base font-black text-slate-900">
                  Chapter Learning Objectives ({board} • {classLevel} • {subject})
                </h3>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-lg bg-indigo-100 text-indigo-900 text-[11px] font-black">
              {pkg.learningObjectives.length} Measurable Outcomes
            </span>
          </div>

          <ul className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {pkg.learningObjectives.map((obj, idx) => (
              <li
                key={idx}
                className="p-3 rounded-xl bg-white border border-indigo-100 text-xs sm:text-sm text-slate-800 flex items-start gap-2.5 shadow-2xs"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span className="leading-relaxed font-medium">{obj}</span>
              </li>
            ))}
          </ul>

          <LessonAudioNarratorBar
            lessonTitle={`Chapter ${chapter.chapterNumber} Introduction & Learning Objectives`}
            narrationParagraphs={[
              `Chapter ${chapter.chapterNumber}: ${chapter.chapterTitle}.`,
              chapter.overview,
              ...pkg.learningObjectives,
            ]}
            languageOrMedium={activeNarrationLang}
            classLevelLabel={classLevel}
            compact={true}
          />
        </section>
      )}

      {/* 3. CLASS-WISE VISUAL LEARNING HUB (Part 4, Part 5 & Part 7) */}
      {(activeSubMode === 'all' || activeSubMode === 'visual_learning') && (
        <section className="rounded-2xl bg-white border-2 border-sky-200 p-4 sm:p-5 space-y-4 shadow-2xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-sky-600 text-white flex items-center justify-center shrink-0">
                <Eye className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-sky-700">
                  Class-Wise Visual &amp; Subject-Specific Teaching
                </span>
                <h3 className="text-sm sm:text-base font-black text-slate-900">
                  {selectedVisualTier === 'primary_1_5'
                    ? 'Classes 1–5 Visual Story, Picture Illustration & Word Matching'
                    : selectedVisualTier === 'middle_6_8'
                    ? 'Classes 6–8 Interactive Concept Map & Comparison Table'
                    : `Classes 9–10 ${pkg.higherClassTimelineOrFlow.visualType}`}
                </h3>
              </div>
            </div>

            {/* Visual Mode Selector (Defaults to student's class tier, allows switching to view all visual aids) */}
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'primary_1_5', label: 'Classes 1–5 Visual' },
                  { id: 'middle_6_8', label: 'Classes 6–8 Concept Map' },
                  { id: 'secondary_9_10', label: 'Classes 9–10 Deep Dive' },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSelectedVisualTier(t.id)}
                  className={`px-2.5 py-1.5 rounded-xl text-[11px] font-black border cursor-pointer transition-all ${
                    selectedVisualTier === t.id
                      ? 'bg-sky-600 text-white border-sky-600 shadow-2xs'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-sky-50'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* TIER 1: CLASSES 1–5 STRONGLY VISUAL LEARNING */}
          {selectedVisualTier === 'primary_1_5' && (
            <div className="space-y-5">
              {/* Colourful Educational SVG Scene + Story-Based Explanation */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center bg-gradient-to-br from-amber-50/70 via-sky-50/60 to-emerald-50/70 rounded-2xl p-4 border border-amber-200">
                <div className="lg:col-span-5">
                  <svg
                    viewBox="0 0 420 260"
                    className="w-full h-auto rounded-2xl bg-white border-2 border-sky-200 shadow-xs"
                    role="img"
                    aria-label={`Visual illustration for ${chapter.chapterTitle}`}
                  >
                    <defs>
                      <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#e0f2fe" />
                        <stop offset="100%" stopColor="#fef9c3" />
                      </linearGradient>
                    </defs>
                    <rect width="420" height="260" rx="16" fill="url(#skyGrad)" />
                    <circle cx="365" cy="48" r="26" fill="#facc15" />
                    <rect x="24" y="28" width="290" height="34" rx="10" fill="#0f2952" />
                    <text x="36" y="49" fill="#fde047" fontSize="12" fontWeight="bold">
                      {subject} • Ch {chapter.chapterNumber} Visual Picture Card
                    </text>

                    {/* 4 Colourful Visual Concept Blocks */}
                    {pkg.pictureWordMatches.slice(0, 4).map((item, idx) => {
                      const col = idx % 2;
                      const row = Math.floor(idx / 2);
                      const bx = 24 + col * 190;
                      const by = 76 + row * 84;
                      const bgColors = ['#fef3c7', '#e0f2fe', '#dcfce7', '#f3e8ff'];
                      const strokeColors = ['#f59e0b', '#0284c7', '#16a34a', '#9333ea'];
                      return (
                        <g key={item.id}>
                          <rect
                            x={bx}
                            y={by}
                            width="178"
                            height="72"
                            rx="12"
                            fill={bgColors[idx]}
                            stroke={strokeColors[idx]}
                            strokeWidth="2"
                          />
                          <text x={bx + 14} y={by + 32} fontSize="22">
                            {item.iconEmoji}
                          </text>
                          <text
                            x={bx + 46}
                            y={by + 28}
                            fill="#0f172a"
                            fontSize="11"
                            fontWeight="bold"
                          >
                            {item.conceptTerm.slice(0, 18)}
                          </text>
                          <text x={bx + 46} y={by + 46} fill="#334155" fontSize="9.5">
                            {item.simpleExplanation.slice(0, 26)}...
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>

                <div className="lg:col-span-7 space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-300 text-slate-950 text-[10px] font-black uppercase">
                      Story-Based Picture Explanation
                    </span>
                    <span className="text-xs font-bold text-slate-600">
                      Characters: {pkg.storyBasedExplanation.characters}
                    </span>
                  </div>
                  <h4 className="text-base font-black text-slate-900">
                    {pkg.storyBasedExplanation.storyTitle}
                  </h4>
                  <div className="space-y-2 text-xs sm:text-sm text-slate-700 leading-relaxed">
                    {pkg.storyBasedExplanation.narrativeParagraphs.map((p, i) => (
                      <p key={i} className="p-2.5 rounded-xl bg-white/90 border border-amber-200/80">
                        {p}
                      </p>
                    ))}
                  </div>
                  <div className="p-2.5 rounded-xl bg-emerald-100/80 border border-emerald-300 text-xs font-bold text-emerald-950">
                    🌟 Big Takeaway: {pkg.storyBasedExplanation.moralOrConceptTakeaway}
                  </div>
                  <LessonAudioNarratorBar
                    lessonTitle={pkg.storyBasedExplanation.storyTitle}
                    narrationParagraphs={[
                      pkg.storyBasedExplanation.storyTitle,
                      ...pkg.storyBasedExplanation.narrativeParagraphs,
                      pkg.storyBasedExplanation.moralOrConceptTakeaway,
                    ]}
                    languageOrMedium={activeNarrationLang}
                    classLevelLabel={classLevel}
                    compact={true}
                  />
                </div>
              </div>

              {/* Interactive Picture-Word Matching & Visual Identification Activity */}
              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-wider text-indigo-700">
                      Interactive Visual Identification Activity
                    </span>
                    <h4 className="text-sm font-black text-slate-900">
                      Picture–Word Concept Matcher (Tap a Picture Card, then Tap its Matching Meaning)
                    </h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedPictureId(null);
                      setMatchedPictureIds({});
                      setMatchFeedback(null);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-white border border-slate-300 text-[11px] font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
                  >
                    Reset Activity
                  </button>
                </div>

                {matchFeedback && (
                  <div className="px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-900">
                    {matchFeedback}
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <div className="text-[11px] font-black uppercase text-slate-500">
                      1. Picture &amp; Term Cards
                    </div>
                    {pkg.pictureWordMatches.map((item) => {
                      const isMatched = Boolean(matchedPictureIds[item.id]);
                      const isSelected = selectedPictureId === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            setSelectedPictureId(item.id);
                            setMatchFeedback(`Selected "${item.conceptTerm}" — now tap its matching explanation on the right!`);
                          }}
                          className={`w-full p-3 rounded-xl border-2 text-left flex items-center justify-between gap-3 cursor-pointer transition-all ${
                            isMatched
                              ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
                              : isSelected
                              ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                              : 'bg-white border-slate-200 hover:border-indigo-300 text-slate-900'
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <span className="text-2xl">{item.iconEmoji}</span>
                            <div>
                              <div className="text-xs font-black">{item.conceptTerm}</div>
                              <div
                                className={`text-[10px] ${
                                  isSelected ? 'text-indigo-200' : 'text-slate-500'
                                }`}
                              >
                                {item.visualLabel}
                              </div>
                            </div>
                          </div>
                          {isMatched && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>

                  <div className="space-y-2">
                    <div className="text-[11px] font-black uppercase text-slate-500">
                      2. Meaning &amp; Visual Clues
                    </div>
                    {[...pkg.pictureWordMatches].reverse().map((item) => {
                      const isMatched = Boolean(matchedPictureIds[item.id]);
                      return (
                        <button
                          key={`${item.id}-target`}
                          type="button"
                          onClick={() => {
                            if (!selectedPictureId) {
                              setMatchFeedback('First tap a Picture & Term Card on the left!');
                              return;
                            }
                            if (selectedPictureId === item.id) {
                              setMatchedPictureIds((prev) => ({ ...prev, [item.id]: true }));
                              setSelectedPictureId(null);
                              setMatchFeedback(`✓ Correct Match! "${item.conceptTerm}" matches "${item.simpleExplanation}".`);
                            } else {
                              setMatchFeedback('Try again! Read the clue carefully and match the right picture card.');
                            }
                          }}
                          className={`w-full p-3 rounded-xl border-2 text-left text-xs leading-relaxed cursor-pointer transition-all ${
                            isMatched
                              ? 'bg-emerald-50 border-emerald-400 text-emerald-950 font-bold'
                              : 'bg-white border-slate-200 hover:border-amber-400 text-slate-700 font-medium'
                          }`}
                        >
                          {item.simpleExplanation}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TIER 2: CLASSES 6–8 BALANCED DIGITAL LEARNING (CONCEPT MAP + COMPARISON CHART) */}
          {selectedVisualTier === 'middle_6_8' && (
            <div className="space-y-5">
              {/* Interactive Visual Concept Map (SVG + Cards) */}
              <div className="rounded-2xl bg-gradient-to-br from-sky-50/70 via-white to-indigo-50/60 border border-sky-200 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-black uppercase tracking-wider text-sky-900">
                    Visual Concept Map — {chapter.chapterTitle}
                  </span>
                  <span className="text-[11px] font-semibold text-slate-600">
                    Connects Central Theme → Sub-Topics → Rules → Real-Life Application
                  </span>
                </div>

                <svg
                  viewBox="0 0 680 210"
                  className="w-full h-auto rounded-xl bg-white border border-slate-200 p-2"
                  role="img"
                  aria-label={`Concept map for ${chapter.chapterTitle}`}
                >
                  {/* Connecting lines */}
                  <line x1="340" y1="48" x2="120" y2="115" stroke="#0284c7" strokeWidth="2.5" />
                  <line x1="340" y1="48" x2="340" y2="115" stroke="#0284c7" strokeWidth="2.5" />
                  <line x1="340" y1="48" x2="560" y2="115" stroke="#0284c7" strokeWidth="2.5" />
                  <line x1="340" y1="145" x2="210" y2="185" stroke="#16a34a" strokeWidth="2" strokeDasharray="4 2" />
                  <line x1="340" y1="145" x2="470" y2="185" stroke="#d97706" strokeWidth="2" strokeDasharray="4 2" />

                  {/* Core node */}
                  <rect x="170" y="12" width="340" height="38" rx="12" fill="#0f2952" />
                  <text x="340" y="35" textAnchor="middle" fill="#fde047" fontSize="12" fontWeight="bold">
                    {chapter.chapterTitle.slice(0, 44)}
                  </text>

                  {/* 3 Subtopic Nodes */}
                  {pkg.conceptMapNodes.slice(1, 4).map((node, idx) => {
                    const cx = 30 + idx * 220;
                    return (
                      <g key={node.id}>
                        <rect
                          x={cx}
                          y="102"
                          width="180"
                          height="44"
                          rx="10"
                          fill="#e0f2fe"
                          stroke="#0284c7"
                          strokeWidth="2"
                        />
                        <text
                          x={cx + 90}
                          y="128"
                          textAnchor="middle"
                          fill="#0f172a"
                          fontSize="10.5"
                          fontWeight="bold"
                        >
                          {node.label.slice(0, 24)}
                        </text>
                      </g>
                    );
                  })}

                  {/* Rule & Application bottom nodes */}
                  <rect x="95" y="166" width="220" height="32" rx="8" fill="#dcfce7" stroke="#16a34a" strokeWidth="1.5" />
                  <text x="205" y="186" textAnchor="middle" fill="#14532d" fontSize="10" fontWeight="bold">
                    Rule: {(pkg.conceptMapNodes[4]?.detail || 'Core Rule').slice(0, 30)}
                  </text>

                  <rect x="365" y="166" width="220" height="32" rx="8" fill="#fef3c7" stroke="#d97706" strokeWidth="1.5" />
                  <text x="475" y="186" textAnchor="middle" fill="#78350f" fontSize="10" fontWeight="bold">
                    App: {(pkg.conceptMapNodes[5]?.label || 'Daily Life Application').slice(0, 28)}
                  </text>
                </svg>

                {/* Structured Comparison Table */}
                <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-900 text-white">
                        {pkg.comparisonTable.headers.map((h, i) => (
                          <th key={i} className="p-3 font-black border-r border-slate-700 last:border-r-0">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {pkg.comparisonTable.rows.map((row, rIdx) => (
                        <tr key={rIdx} className="border-t border-slate-200 odd:bg-white even:bg-slate-50/70">
                          <td className="p-3 font-black text-indigo-950 border-r border-slate-200">
                            {row[0]}
                          </td>
                          <td className="p-3 text-slate-700 border-r border-slate-200 leading-relaxed">
                            {row[1]}
                          </td>
                          <td className="p-3 text-emerald-900 font-medium leading-relaxed">
                            {row[2]}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TIER 3: CLASSES 9–10 CONCEPTUAL & EXAM-ORIENTED TIMELINE / DERIVATION / MAP FLOW */}
          {selectedVisualTier === 'secondary_9_10' && (
            <div className="space-y-4">
              <div className="rounded-2xl bg-gradient-to-br from-slate-50 via-indigo-50/40 to-sky-50/50 border border-indigo-200 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-sm font-black text-indigo-950 flex items-center gap-2">
                    <Compass className="w-4 h-4 text-indigo-700" />
                    <span>{pkg.higherClassTimelineOrFlow.title}</span>
                  </h4>
                  <span className="px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-900 text-[10px] font-black uppercase">
                    Board Exam Analytical Structure
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {pkg.higherClassTimelineOrFlow.points.map((pt, idx) => (
                    <div
                      key={pt.id}
                      className="p-4 rounded-xl bg-white border border-indigo-200/80 shadow-2xs space-y-2 flex flex-col justify-between"
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="px-2 py-0.5 rounded-md bg-[#0f2952] text-amber-300 text-[10px] font-black uppercase">
                            {pt.stepOrEraLabel}
                          </span>
                          <span className="text-xs font-mono font-black text-indigo-600">
                            0{idx + 1}
                          </span>
                        </div>
                        <h5 className="text-xs sm:text-sm font-black text-slate-900">
                          {pt.title}
                        </h5>
                        <p className="text-xs text-slate-700 leading-relaxed">
                          {pt.description}
                        </p>
                      </div>
                      <div className="pt-2 border-t border-slate-100 text-[11px] font-bold text-emerald-800">
                        Exam Weightage Note: {pt.significance}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </section>
      )}

      {/* 4. REAL-LIFE APPLICATIONS OF THIS CHAPTER (Part 2 #9) */}
      {activeSubMode === 'all' && (
        <section className="rounded-2xl bg-emerald-50/60 border border-emerald-200 p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                <Lightbulb className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-emerald-800">
                  Practical Relevance &amp; Competency Connection
                </span>
                <h3 className="text-sm sm:text-base font-black text-slate-900">
                  Real-Life Applications of &ldquo;{chapter.chapterTitle}&rdquo;
                </h3>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {pkg.realLifeApplications.map((app, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-xl bg-white border border-emerald-200/80 shadow-2xs space-y-1.5 flex flex-col justify-between"
              >
                <div className="space-y-1">
                  <span className="text-[10px] font-black uppercase tracking-wider text-emerald-700">
                    Application #{idx + 1}
                  </span>
                  <h4 className="text-xs sm:text-sm font-black text-slate-900">{app.title}</h4>
                  <p className="text-xs text-slate-700 leading-relaxed">{app.scenario}</p>
                </div>
                <div className="pt-1.5 border-t border-slate-100 text-[11px] font-bold text-indigo-800">
                  Linked Principle: {app.principleLinked}
                </div>
              </div>
            ))}
          </div>

          <LessonAudioNarratorBar
            lessonTitle={`Real-Life Applications of ${chapter.chapterTitle}`}
            narrationParagraphs={pkg.realLifeApplications.map(
              (a, idx) => `Application ${idx + 1}: ${a.title}. ${a.scenario}`
            )}
            languageOrMedium={activeNarrationLang}
            classLevelLabel={classLevel}
            compact={true}
          />
        </section>
      )}

      {/* 5. INTERACTIVE CHAPTER FLASHCARDS STUDIO (Part 2 #18, Part 3, Part 4) */}
      {(activeSubMode === 'all' || activeSubMode === 'flashcards') && currentFlashcard && (
        <section className="rounded-2xl bg-gradient-to-br from-amber-50/70 via-white to-orange-50/60 border-2 border-amber-300 p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center shrink-0">
                <Layers className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-amber-800">
                  Active Recall &amp; Self-Revision Deck
                </span>
                <h3 className="text-sm sm:text-base font-black text-slate-900">
                  Interactive Chapter Flashcards ({flashcardIdx + 1} of {pkg.flashcards.length})
                </h3>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-900 text-xs font-black">
                ✓ {masteredCount} / {pkg.flashcards.length} Mastered
              </span>
            </div>
          </div>

          {/* Flippable Card */}
          <div
            onClick={() => setIsFlashcardFlipped((prev) => !prev)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setIsFlashcardFlipped((prev) => !prev);
              }
            }}
            className={`p-6 rounded-2xl border-2 transition-all cursor-pointer min-h-[160px] flex flex-col justify-between gap-4 shadow-sm ${
              isFlashcardFlipped
                ? 'bg-[#0f2952] text-white border-amber-400'
                : 'bg-white text-slate-900 border-amber-300 hover:border-amber-500'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                  isFlashcardFlipped
                    ? 'bg-amber-400 text-slate-950'
                    : 'bg-indigo-100 text-indigo-900'
                }`}
              >
                {isFlashcardFlipped
                  ? `Answer • ${currentFlashcard.category}`
                  : `Question • ${currentFlashcard.category}`}
              </span>
              <span
                className={`text-[11px] font-bold ${
                  isFlashcardFlipped ? 'text-amber-200' : 'text-slate-500'
                }`}
              >
                Click Card to Flip ↻
              </span>
            </div>

            <div className="space-y-2">
              <p className="text-base sm:text-lg font-black leading-snug">
                {isFlashcardFlipped ? currentFlashcard.backAnswer : currentFlashcard.frontPrompt}
              </p>
              {!isFlashcardFlipped && (
                <p className="text-xs text-slate-500 font-medium">
                  💡 Clue: {currentFlashcard.hint}
                </p>
              )}
            </div>

            <div className="flex items-center justify-between text-[11px] font-bold opacity-85 pt-2 border-t border-slate-200/30">
              <span>
                Chapter {chapter.chapterNumber}: {chapter.chapterTitle}
              </span>
              <span>{isFlashcardFlipped ? 'Showing Verified Answer' : 'Tap to Reveal Answer'}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={flashcardIdx <= 0}
                onClick={() => {
                  setFlashcardIdx((i) => Math.max(0, i - 1));
                  setIsFlashcardFlipped(false);
                }}
                className={`px-3 py-1.5 rounded-xl border text-xs font-black inline-flex items-center gap-1 ${
                  flashcardIdx <= 0
                    ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                    : 'bg-white text-slate-800 border-slate-300 hover:bg-slate-50 cursor-pointer'
                }`}
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Previous</span>
              </button>
              <button
                type="button"
                onClick={() => setIsFlashcardFlipped((prev) => !prev)}
                className="px-3.5 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{isFlashcardFlipped ? 'Show Question' : 'Flip Answer'}</span>
              </button>
              <button
                type="button"
                disabled={flashcardIdx >= pkg.flashcards.length - 1}
                onClick={() => {
                  setFlashcardIdx((i) => Math.min(pkg.flashcards.length - 1, i + 1));
                  setIsFlashcardFlipped(false);
                }}
                className={`px-3 py-1.5 rounded-xl border text-xs font-black inline-flex items-center gap-1 ${
                  flashcardIdx >= pkg.flashcards.length - 1
                    ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                    : 'bg-white text-slate-800 border-slate-300 hover:bg-slate-50 cursor-pointer'
                }`}
              >
                <span>Next</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={() =>
                setMasteredFlashcards((prev) => ({
                  ...prev,
                  [currentFlashcard.id]: !prev[currentFlashcard.id],
                }))
              }
              className={`px-3.5 py-1.5 rounded-xl text-xs font-black border cursor-pointer transition-colors ${
                masteredFlashcards[currentFlashcard.id]
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-white text-emerald-800 border-emerald-300 hover:bg-emerald-50'
              }`}
            >
              {masteredFlashcards[currentFlashcard.id] ? '✓ Marked as Mastered' : 'Mark Card Mastered'}
            </button>
          </div>

          <LessonAudioNarratorBar
            lessonTitle={`Flashcard ${flashcardIdx + 1}: ${currentFlashcard.frontPrompt}`}
            narrationParagraphs={[currentFlashcard.narrationText]}
            languageOrMedium={activeNarrationLang}
            classLevelLabel={classLevel}
            compact={true}
          />
        </section>
      )}

      {/* 6. TOPIC-WISE CHAPTER WORKSHEET & ANSWER KEY (Part 2 #13 & Part 3) */}
      {(activeSubMode === 'all' || activeSubMode === 'topic_worksheet') && (
        <section className="rounded-2xl bg-white border-2 border-indigo-200 p-4 sm:p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0">
                <ClipboardCheck className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-indigo-700">
                  In-Chapter Topic Practice &amp; Answer Key
                </span>
                <h3 className="text-sm sm:text-base font-black text-slate-900">
                  Topic-Wise Worksheet — Chapter {chapter.chapterNumber}: {chapter.chapterTitle} (10 Marks)
                </h3>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setWsShowAnswerKey((prev) => !prev)}
                className="px-3.5 py-1.5 rounded-xl bg-[#0f2952] hover:bg-slate-800 text-white text-xs font-black cursor-pointer"
              >
                {wsShowAnswerKey ? 'Hide Worksheet Answer Key' : 'Show Answer Key & Explanations'}
              </button>
              {onOpenFullWorksheets && (
                <button
                  type="button"
                  onClick={onOpenFullWorksheets}
                  className="px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-900 border border-indigo-200 text-xs font-black cursor-pointer"
                >
                  Open Full Subject Worksheets Studio →
                </button>
              )}
            </div>
          </div>

          <div className="space-y-3">
            {pkg.topicWorksheetQuestions.map((wq) => {
              const selectedOpt = wsSelectedOptions[wq.id];
              return (
                <div
                  key={wq.id}
                  className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-md bg-indigo-600 text-white text-[11px] font-black">
                        {wq.qNo}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[10px] font-black text-slate-700 uppercase">
                        {wq.questionType}
                      </span>
                      <span className="text-[11px] font-bold text-indigo-800">
                        Topic: {wq.topicName}
                      </span>
                    </div>
                    <span className="text-[11px] font-bold text-slate-500">
                      {wq.marks} {wq.marks === 1 ? 'Mark' : 'Marks'}
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm font-bold text-slate-900 leading-relaxed">
                    {wq.prompt}
                  </p>

                  {wq.options && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                      {wq.options.map((opt, oIdx) => {
                        const isChosen = selectedOpt === opt;
                        const isCorrect = opt === wq.correctAnswer;
                        return (
                          <button
                            key={oIdx}
                            type="button"
                            onClick={() =>
                              setWsSelectedOptions((prev) => ({ ...prev, [wq.id]: opt }))
                            }
                            className={`p-2.5 rounded-xl border text-left text-xs font-semibold cursor-pointer transition-all ${
                              isChosen
                                ? isCorrect
                                  ? 'bg-emerald-600 text-white border-emerald-600'
                                  : 'bg-rose-600 text-white border-rose-600'
                                : 'bg-white text-slate-800 border-slate-200 hover:border-indigo-300'
                            }`}
                          >
                            ({String.fromCharCode(65 + oIdx)}) {opt}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {(wsShowAnswerKey || (selectedOpt && wq.options)) && (
                    <div className="p-3 rounded-xl bg-emerald-50/80 border border-emerald-200 text-xs space-y-1">
                      <p className="font-black text-emerald-950">
                        ✓ Model Answer: <span className="font-semibold">{wq.correctAnswer}</span>
                      </p>
                      <p className="text-slate-700">
                        <strong>Explanation:</strong> {wq.explanation}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 7. TEACHER'S DETAILED TEACHING GUIDE (Part 2 #5 & Part 3 Teacher Experience) */}
      {(activeSubMode === 'all' || activeSubMode === 'teacher_guide') && (
        <section className="rounded-2xl bg-gradient-to-br from-[#0b1930] via-[#0f2447] to-slate-900 text-white p-4 sm:p-6 border border-teal-400/40 shadow-md space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-teal-400 text-slate-950 flex items-center justify-center shrink-0">
                <GraduationCap className="w-5 h-5" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-teal-400/20 border border-teal-300/40 text-teal-200 text-[10px] font-black uppercase tracking-wider">
                    Teacher&apos;s Detailed Teaching Guide &amp; Pedagogy Blueprint
                  </span>
                  <span className="text-[11px] font-bold text-amber-300">
                    {pkg.teacherGuide.periodAllocationLabel}
                  </span>
                </div>
                <h3 className="text-sm sm:text-base font-black text-white mt-0.5">
                  Ready-to-Teach Classroom Plan for &ldquo;{chapter.chapterTitle}&rdquo;
                </h3>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowTeacherGuide((prev) => !prev)}
              className="px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black cursor-pointer self-start sm:self-center shrink-0"
            >
              {showTeacherGuide ? 'Hide Teaching Guide' : 'Open Teacher Teaching Guide'}
            </button>
          </div>

          {showTeacherGuide && (
            <div className="space-y-4 pt-3 border-t border-slate-700/80">
              {/* Separate Teacher Narration */}
              <div className="bg-white rounded-xl p-2 text-slate-900">
                <LessonAudioNarratorBar
                  lessonTitle={`Teacher Pedagogy Guide: ${chapter.chapterTitle}`}
                  narrationParagraphs={pkg.teacherGuide.teacherNarrationParagraphs}
                  languageOrMedium={activeNarrationLang}
                  classLevelLabel={classLevel}
                  isTeacherMode={true}
                  compact={true}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-xl bg-white/10 border border-white/15 space-y-1.5">
                  <span className="text-[10px] font-black uppercase tracking-wider text-teal-300">
                    1. Pedagogical Approach &amp; Opening Classroom Hook
                  </span>
                  <p className="text-xs font-bold text-amber-200">
                    {pkg.teacherGuide.pedagogyApproach}
                  </p>
                  <p className="text-xs text-slate-200 leading-relaxed">
                    {pkg.teacherGuide.classroomHook}
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-white/10 border border-white/15 space-y-1.5">
                  <span className="text-[10px] font-black uppercase tracking-wider text-amber-300">
                    2. Teaching Aids &amp; Digital Blackboard Layout
                  </span>
                  <ul className="space-y-1 text-xs text-slate-200 list-disc pl-4">
                    {pkg.teacherGuide.teachingAidsRequired.map((aid, idx) => (
                      <li key={idx}>{aid}</li>
                    ))}
                  </ul>
                  <div className="pt-1 text-[11px] text-teal-200 font-semibold">
                    Board Split: {pkg.teacherGuide.blackboardLayoutPlan.join(' | ')}
                  </div>
                </div>
              </div>

              {/* Period-by-Period Teaching Methodology */}
              <div className="p-3.5 rounded-xl bg-white/10 border border-white/15 space-y-2">
                <span className="text-[10px] font-black uppercase tracking-wider text-sky-300">
                  3. Step-by-Step Classroom Teaching Methodology
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {pkg.teacherGuide.teachingMethodologySteps.map((step, i) => (
                    <div
                      key={i}
                      className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-700 text-xs text-slate-200 leading-relaxed"
                    >
                      {step}
                    </div>
                  ))}
                </div>
              </div>

              {/* Classroom Activities & Remedial Teaching Suggestions */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-xl bg-white/10 border border-white/15 space-y-2">
                  <span className="text-[10px] font-black uppercase tracking-wider text-emerald-300">
                    4. Interactive Classroom Activities
                  </span>
                  {pkg.teacherGuide.classroomActivities.map((act, idx) => (
                    <div key={idx} className="p-2.5 rounded-lg bg-slate-900/70 border border-slate-700 space-y-1">
                      <div className="flex items-center justify-between text-xs font-black text-amber-300">
                        <span>{act.title}</span>
                        <span>{act.duration}</span>
                      </div>
                      <p className="text-xs text-slate-200 leading-relaxed">{act.instructions}</p>
                    </div>
                  ))}
                </div>

                <div className="p-3.5 rounded-xl bg-white/10 border border-white/15 space-y-2">
                  <span className="text-[10px] font-black uppercase tracking-wider text-rose-300">
                    5. Remedial Teaching Suggestions &amp; Evaluation Rubric
                  </span>
                  <ul className="space-y-1.5 text-xs text-slate-200 list-disc pl-4">
                    {pkg.teacherGuide.remedialTeachingSuggestions.map((rem, idx) => (
                      <li key={idx} className="leading-relaxed">
                        {rem}
                      </li>
                    ))}
                  </ul>
                  <div className="pt-2 border-t border-white/10 flex flex-wrap gap-1.5">
                    {pkg.teacherGuide.assessmentAndEvaluationRubric.map((rub, rIdx) => (
                      <span
                        key={rIdx}
                        className="px-2 py-0.5 rounded-md bg-slate-900 text-teal-200 border border-slate-700 text-[10px] font-bold"
                      >
                        {rub}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
};
