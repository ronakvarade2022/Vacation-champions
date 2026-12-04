import React, { useState, useEffect, useMemo } from 'react';
import {
  BookOpen,
  Volume2,
  Video,
  FileText,
  HelpCircle,
  Award,
  Gamepad2,
  Sparkles,
  ChevronRight,
  ChevronDown,
  CheckCircle2,
  Bookmark,
  Printer,
  Lightbulb,
  ShieldAlert,
  Pause,
  Play,
  Square,
  RotateCcw,
  ExternalLink,
  Copy,
  Check,
  Network,
  GraduationCap,
  Users,
  ClipboardList,
  Presentation,
  Layers,
  Target,
  LifeBuoy,
  FileCheck2,
  LayoutGrid,
  X,
} from 'lucide-react';
import { speechService, type StoryLanguage } from '../services/speechService';
import {
  printChapterStudySheetA4,
  printExamPaperA4,
  printTeacherWorksheetA4,
} from '../utils/studyMaterialPdfExporter';
import {
  getStudyLibraryBookmarks,
  toggleStudyLibraryBookmark,
} from '../utils/studyLibraryLocalStore';
import { SubjectVisualDiagramCard } from './ChapterPresentationAndVisuals';
import type {
  ChapterStudyMaterial,
  ClassLevel,
  EducationBoard,
  SubjectName,
} from '../types';
import type { ChapterIndexSummary } from '../data/notes/studyMaterialsData';
import type { MasterChapterSchema } from '../utils/masterChapterAdapter';

export type { MasterChapterSchema };

export type PortalViewMode = 'student' | 'teacher';

export type StudentSectionId =
  | 'video'
  | 'explanation'
  | 'revision'
  | 'solutions'
  | 'worksheets'
  | 'quiz'
  | 'games'
  | 'snapsolve';

export type TeacherSectionId =
  | 'lesson-plan'
  | 'teaching-flow'
  | 'differentiated-worksheets'
  | 'multimedia-aids'
  | 'exam-blueprint'
  | 'solution-key'
  | 'diagnostic-quiz'
  | 'remedial-support';

const STUDENT_SECTIONS: {
  id: StudentSectionId;
  num: number;
  label: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  { id: 'video', num: 1, label: 'Video & Audio', icon: Video },
  { id: 'explanation', num: 2, label: 'Smart Explanation', icon: Lightbulb },
  { id: 'revision', num: 3, label: 'Revision Notes', icon: BookOpen },
  { id: 'solutions', num: 4, label: 'Textbook Q&A', icon: FileText },
  { id: 'worksheets', num: 5, label: 'Worksheets', icon: Award },
  { id: 'quiz', num: 6, label: 'Quiz', icon: HelpCircle },
  { id: 'games', num: 7, label: 'Games', icon: Gamepad2 },
  { id: 'snapsolve', num: 8, label: 'SnapSolve', icon: Sparkles },
];

const TEACHER_SECTIONS: {
  id: TeacherSectionId;
  num: number;
  label: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  { id: 'lesson-plan', num: 1, label: 'Lesson Plan', icon: ClipboardList },
  { id: 'teaching-flow', num: 2, label: 'Blackboard Flow', icon: LayoutGrid },
  { id: 'differentiated-worksheets', num: 3, label: 'Tiered Worksheets', icon: Layers },
  { id: 'multimedia-aids', num: 4, label: 'Smartboard Aids', icon: Presentation },
  { id: 'exam-blueprint', num: 5, label: '25M Blueprint', icon: Target },
  { id: 'solution-key', num: 6, label: 'Key & Rubric', icon: FileCheck2 },
  { id: 'diagnostic-quiz', num: 7, label: 'Diagnostic & Exit', icon: HelpCircle },
  { id: 'remedial-support', num: 8, label: 'Remedial Support', icon: LifeBuoy },
];

const PLAYBACK_RATES = [0.75, 1.0, 1.25, 1.5] as const;

interface ChapterSelectorContext {
  boards: EducationBoard[];
  classes: ClassLevel[];
  subjects: SubjectName[];
  chapters: ChapterIndexSummary[];
  onChangeBoard: (board: EducationBoard) => void;
  onChangeClass: (cls: ClassLevel) => void;
  onChangeSubject: (subj: SubjectName) => void;
  onChangeChapterIdx: (idx: number) => void;
  selectedChapterIdx: number;
}

interface MasterChapterTemplateProps {
  chapterData: MasterChapterSchema;
  rawChapterMaterial?: ChapterStudyMaterial;
  initialPortalView?: PortalViewMode;
  initialSection?: StudentSectionId;
  selectorContext?: ChapterSelectorContext;
  onClose?: () => void;
  onOpenFullSnapSolve?: () => void;
}

export const MasterChapterTemplate: React.FC<MasterChapterTemplateProps> = ({
  chapterData,
  rawChapterMaterial,
  initialPortalView = 'student',
  initialSection,
  selectorContext,
  onClose,
  onOpenFullSnapSolve,
}) => {
  const [portalView, setPortalView] = useState<PortalViewMode>(initialPortalView);
  const [activeStudentJump, setActiveStudentJump] = useState<StudentSectionId>(
    initialSection || 'video'
  );
  const [activeTeacherJump, setActiveTeacherJump] = useState<TeacherSectionId>('lesson-plan');
  const [visitedStudentSections, setVisitedStudentSections] = useState<StudentSectionId[]>([
    initialSection || 'video',
  ]);
  const [visitedTeacherSections, setVisitedTeacherSections] = useState<TeacherSectionId[]>([
    'lesson-plan',
  ]);

  // Persisted Bookmark State
  const [isBookmarked, setIsBookmarked] = useState<boolean>(() =>
    getStudyLibraryBookmarks().some((b) => b.id === chapterData.id)
  );
  const [copiedRoute, setCopiedRoute] = useState<boolean>(false);

  // Audio Narration State & Playback Rate
  const [speechRate, setSpeechRate] = useState<number>(1.0);
  const [speechState, setSpeechState] = useState<'idle' | 'playing' | 'paused'>('idle');
  const [speechError, setSpeechError] = useState<string | null>(null);

  // Student Section 3: Interactive Mind Map
  const [selectedMindMapId, setSelectedMindMapId] = useState<string | null>(
    chapterData.revisionNotes.mindMapNodes?.[0]?.id || null
  );

  // Student Section 4: Textbook Solutions Accordion Expand/Collapse
  const [expandAllSolutions, setExpandAllSolutions] = useState<boolean>(false);

  // Student Section 5: Practice Worksheet & 20-Mark Unit Test
  const [worksheetAnswers, setWorksheetAnswers] = useState<Record<number, number>>({});
  const [worksheetChecked, setWorksheetChecked] = useState<boolean>(false);
  const [revealedUnitTestKeys, setRevealedUnitTestKeys] = useState<Record<number, boolean>>({});

  // Student Section 6: Interactive MCQ Quiz
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState<boolean>(false);

  // Student Section 7: Matching Game
  const [gameShuffleNonce, setGameShuffleNonce] = useState<number>(0);
  const [selectedTerm, setSelectedTerm] = useState<string | null>(null);
  const [matchedPairs, setMatchedPairs] = useState<Record<string, string>>({});
  const [gameMistakeMsg, setGameMistakeMsg] = useState<string | null>(null);

  // Student Section 8 & Floating SnapSolve Assistant + Teacher Section 8
  const [snapQuery, setSnapQuery] = useState<string>('');
  const [snapAnswer, setSnapAnswer] = useState<string | null>(null);
  const [floatingSnapOpen, setFloatingSnapOpen] = useState<boolean>(false);
  const [teacherDoubtQuery, setTeacherDoubtQuery] = useState<string>('');
  const [teacherDoubtAnswer, setTeacherDoubtAnswer] = useState<string | null>(null);

  // Teacher Section 3: Differentiated Worksheets Toggle
  const [teacherWorksheetTier, setTeacherWorksheetTier] = useState<'both' | 'foundation' | 'advanced'>('both');
  const [showTeacherWorksheetKeys, setShowTeacherWorksheetKeys] = useState<boolean>(false);

  // Teacher Section 7: 5-Minute Diagnostic Classroom Quiz
  const [diagAnswers, setDiagAnswers] = useState<Record<number, number>>({});
  const [diagRevealed, setDiagRevealed] = useState<boolean>(false);

  useEffect(() => {
    setPortalView(initialPortalView);
  }, [initialPortalView]);

  useEffect(() => {
    if (initialSection && portalView === 'student') {
      const el = document.getElementById(`student-sec-${initialSection}`);
      if (el) {
        setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' }), 120);
      }
    }
  }, [initialSection, portalView]);

  useEffect(() => {
    setIsBookmarked(getStudyLibraryBookmarks().some((b) => b.id === chapterData.id));
    setSelectedMindMapId(chapterData.revisionNotes.mindMapNodes?.[0]?.id || null);
    setWorksheetAnswers({});
    setWorksheetChecked(false);
    setRevealedUnitTestKeys({});
    setQuizAnswers({});
    setQuizSubmitted(false);
    setSelectedTerm(null);
    setMatchedPairs({});
    setGameMistakeMsg(null);
    setSnapQuery('');
    setSnapAnswer(null);
    setTeacherDoubtQuery('');
    setTeacherDoubtAnswer(null);
    setDiagAnswers({});
    setDiagRevealed(false);
    setSpeechState('idle');
    speechService.stop();
  }, [chapterData.id]);

  useEffect(() => {
    return () => {
      speechService.stop();
    };
  }, []);

  const shuffledMatches = useMemo(() => {
    const list = chapterData.game.pairs.map((p) => p.match);
    const arr = [...list];
    let seed =
      chapterData.id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0) +
      gameShuffleNonce * 31;
    for (let i = arr.length - 1; i > 0; i--) {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      const j = seed % (i + 1);
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }, [chapterData.id, chapterData.game.pairs, gameShuffleNonce]);

  const completedProgress = useMemo(() => {
    if (portalView === 'teacher') {
      return Math.min(100, Math.round((visitedTeacherSections.length / TEACHER_SECTIONS.length) * 100));
    }
    return Math.min(100, Math.round((visitedStudentSections.length / STUDENT_SECTIONS.length) * 100));
  }, [portalView, visitedStudentSections.length, visitedTeacherSections.length]);

  const narrationLanguage: StoryLanguage =
    chapterData.medium === 'Marathi' || chapterData.subject === 'Marathi'
      ? 'Marathi'
      : chapterData.medium === 'Hindi' || chapterData.subject === 'Hindi'
      ? 'Hindi'
      : 'English';

  const jumpToStudentSection = (id: StudentSectionId) => {
    setActiveStudentJump(id);
    setVisitedStudentSections((prev) => (prev.includes(id) ? prev : [...prev, id]));
    const el = document.getElementById(`student-sec-${id}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const jumpToTeacherSection = (id: TeacherSectionId) => {
    setActiveTeacherJump(id);
    setVisitedTeacherSections((prev) => (prev.includes(id) ? prev : [...prev, id]));
    const el = document.getElementById(`teacher-sec-${id}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleToggleBookmark = () => {
    const res = toggleStudyLibraryBookmark({
      id: chapterData.id,
      title: `Ch ${chapterData.chapterNumber}: ${chapterData.chapterTitle}`,
      board: chapterData.board,
      classLevel: chapterData.classLevel,
      subject: chapterData.subject,
      category: 'chapter_explanation',
      chapterNumber: chapterData.chapterNumber,
    });
    setIsBookmarked(res.bookmarked);
  };

  const studyRoutePath = useMemo(() => {
    const clsSlug = encodeURIComponent(chapterData.classLevel.toLowerCase().replace(/\s+/g, '-'));
    const subjSlug = encodeURIComponent(chapterData.subject.toLowerCase().replace(/\s+/g, '-'));
    const chapSlug = encodeURIComponent(String(chapterData.chapterNumber));
    return `/study/${clsSlug}/${subjSlug}/${chapSlug}`;
  }, [chapterData.classLevel, chapterData.subject, chapterData.chapterNumber]);

  const handleCopyShareRoute = () => {
    const fullUrl =
      typeof window !== 'undefined' ? `${window.location.origin}${studyRoutePath}` : studyRoutePath;
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      void navigator.clipboard.writeText(fullUrl).then(() => {
        setCopiedRoute(true);
        setTimeout(() => setCopiedRoute(false), 2000);
      });
    }
  };

  const handlePrintChapterStudySheet = () => {
    const chapterMaterial: ChapterStudyMaterial =
      rawChapterMaterial || {
        id: chapterData.id,
        board: chapterData.board,
        classLevel: chapterData.classLevel,
        subject: chapterData.subject,
        chapterNumber: chapterData.chapterNumber,
        chapterTitle: chapterData.chapterTitle,
        textbookRef: chapterData.textbookRef || `${chapterData.board} Official Textbook`,
        overview: chapterData.overview,
        detailedExplanation: chapterData.smartExplanation.blocks.map(
          (b) => `${b.title}: ${b.content}`
        ),
        keyPoints: chapterData.revisionNotes.summaryPoints,
        keyDefinitions: chapterData.game.pairs.map((p) => ({
          term: p.term,
          meaning: p.match,
        })),
        formulasAndRules: chapterData.revisionNotes.formulas.map(
          (f) => `${f.name}: ${f.formula} — ${f.description}`
        ),
        solvedExamples: chapterData.textbookSolutions.map((s) => ({
          prompt: s.question,
          solution: s.solution,
        })),
        revisionChecklist: chapterData.revisionNotes.summaryPoints,
        chapterSummary: chapterData.overview,
        shortRevisionNotes: {
          onePageSummary: chapterData.overview,
          quickRevisionPoints: chapterData.revisionNotes.summaryPoints,
          memoryTricks: chapterData.smartExplanation.blocks
            .map((b) => b.proTip || '')
            .filter(Boolean),
          importantFacts: [],
        },
        qaBank: [],
        textbookExerciseSolutions: chapterData.textbookSolutions.map((s, idx) => ({
          id: `${chapterData.id}-sol-${idx}`,
          qNo: s.qNo || `Q${idx + 1}`,
          questionType: 'answer_briefly',
          typeLabel: s.typeLabel || 'Textbook Solution',
          marks: s.marks || 2,
          question: s.question,
          conceptUsed: s.conceptUsed,
          formulaExplained: s.formulaExplained,
          answer: s.solution,
          stepByStepExplanation: s.solution,
          verificationStatus: 'VERIFIED_TEXTBOOK_ALIGNMENT',
        })),
      };

    printChapterStudySheetA4({
      mode: 'chapter_notes',
      board: chapterData.board,
      classLevel: chapterData.classLevel,
      subject: chapterData.subject,
      chapter: chapterMaterial,
    });
  };

  const handleListenChapter = () => {
    setSpeechError(null);
    if (speechState === 'playing') {
      speechService.pause();
      setSpeechState('paused');
      return;
    }
    if (speechState === 'paused') {
      speechService.resume();
      setSpeechState('playing');
      return;
    }
    const paragraphs = [
      chapterData.overview,
      ...chapterData.smartExplanation.blocks.map((b) => `${b.title}. ${b.content}`),
      ...chapterData.revisionNotes.summaryPoints,
    ].filter((t) => typeof t === 'string' && t.trim().length > 0);

    speechService.setRate(speechRate);
    void speechService.startStoryNarration(
      paragraphs,
      narrationLanguage,
      (st) => {
        if (st.error) setSpeechError(st.error);
        if (st.isPlaying) setSpeechState('playing');
        else if (st.isPaused) setSpeechState('paused');
        else if (st.status === 'completed' || st.status === 'stopped') setSpeechState('idle');
      },
      () => setSpeechState('idle')
    );
  };

  const handleStopSpeech = () => {
    speechService.stop();
    setSpeechState('idle');
  };

  const handleRateChange = (nextRate: number) => {
    setSpeechRate(nextRate);
    speechService.setRate(nextRate);
  };

  const searchChapterForDoubt = (rawQuery: string, isTeacherMode: boolean): string => {
    const q = rawQuery.trim();
    if (!q) return '';
    const tokens = q
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((t) => t.length > 2);

    const candidates: { source: string; text: string; score: number }[] = [];

    chapterData.textbookSolutions.forEach((sol) => {
      const hay = `${sol.question} ${sol.solution}`.toLowerCase();
      const score = tokens.reduce((acc, tk) => acc + (hay.includes(tk) ? 2 : 0), 0);
      if (score > 0) {
        candidates.push({
          source: `Textbook Solution (${sol.qNo || 'Exercise'})`,
          text: `${sol.question}\n${sol.solution}`,
          score,
        });
      }
    });

    chapterData.smartExplanation.blocks.forEach((blk) => {
      const hay = `${blk.title} ${blk.content} ${blk.proTip || ''}`.toLowerCase();
      const score = tokens.reduce((acc, tk) => acc + (hay.includes(tk) ? 1 : 0), 0);
      if (score > 0) {
        candidates.push({
          source: `Concept Block — ${blk.title}`,
          text: `${blk.content}${blk.proTip ? `\nPro-Tip: ${blk.proTip}` : ''}${
            isTeacherMode && blk.commonPitfall ? `\nWatch Out (Misconception): ${blk.commonPitfall}` : ''
          }`,
          score,
        });
      }
    });

    chapterData.revisionNotes.formulas.forEach((fm) => {
      const hay = `${fm.name} ${fm.formula} ${fm.description}`.toLowerCase();
      const score = tokens.reduce((acc, tk) => acc + (hay.includes(tk) ? 2 : 0), 0);
      if (score > 0) {
        candidates.push({
          source: `Key Rule / Formula — ${fm.name}`,
          text: `${fm.formula} (${fm.description})`,
          score,
        });
      }
    });

    candidates.sort((a, b) => b.score - a.score);
    if (candidates.length > 0) {
      return `Matched from ${candidates[0].source} in "${chapterData.chapterTitle}":\n\n${candidates[0].text}`;
    }

    if (isTeacherMode) {
      return `Teacher Doubt Guidance for "${q}" (${chapterData.board} ${chapterData.classLevel} ${chapterData.subject} · Ch ${chapterData.chapterNumber}):\n\n1. Anchor Explanation: ${chapterData.overview}\n2. Classroom Analogy: ${chapterData.smartExplanation.blocks[0]?.realLifeAnalogy || chapterData.overview}\n3. Recommended Follow-Up: Pair the learner with Tier 1 Foundation practice or use the Concept Matching terms.`;
    }
    return `Chapter Guidance for "${q}" (${chapterData.board} ${chapterData.classLevel} ${chapterData.subject} · Ch ${chapterData.chapterNumber}):\n\n${chapterData.overview}\n\nTip: Try specific keywords from the chapter or open the Camera / PDF SnapSolve Scanner for full image-based solutions.`;
  };

  const liveQuizScore = useMemo(() => {
    const qs = chapterData.quiz.questions;
    let correct = 0;
    let answered = 0;
    qs.forEach((q, idx) => {
      if (typeof quizAnswers[idx] === 'number') {
        answered++;
        if (quizAnswers[idx] === q.answer) correct++;
      }
    });
    return {
      correct,
      answered,
      total: qs.length,
      pct: qs.length > 0 ? Math.round((correct / qs.length) * 100) : 0,
    };
  }, [chapterData.quiz.questions, quizAnswers]);

  const liveDiagScore = useMemo(() => {
    const qs = chapterData.teacher.diagnosticAndExitTickets.rapidMcqs;
    let correct = 0;
    let answered = 0;
    qs.forEach((q, idx) => {
      if (typeof diagAnswers[idx] === 'number') {
        answered++;
        if (diagAnswers[idx] === q.answer) correct++;
      }
    });
    return { correct, answered, total: qs.length };
  }, [chapterData.teacher.diagnosticAndExitTickets.rapidMcqs, diagAnswers]);

  const showFallback = Boolean(chapterData.isMissingData || !chapterData.chapterTitle);

  return (
    <div className="w-full min-h-screen bg-slate-950 text-slate-100 antialiased">
      {/* FULL-WIDTH STICKY NAVIGATION & PORTAL SWITCHER */}
      <header className="sticky top-0 z-40 w-full bg-slate-900/95 backdrop-blur-md border-b border-slate-800">
        <div className="w-full px-4 sm:px-8 lg:px-12 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                title="Back to Study Library"
              >
                <ChevronRight className="w-4 h-4 rotate-180" />
                <span>Back</span>
              </button>
            )}
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs text-slate-400 truncate">
                <span className="text-amber-400 font-semibold">{chapterData.board}</span>
                <span aria-hidden="true">·</span>
                <span>{chapterData.classLevel}</span>
                <span aria-hidden="true">·</span>
                <span>{chapterData.subject}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono text-slate-400 hidden sm:inline">{studyRoutePath}</span>
              </div>
              <h1 className="text-base sm:text-xl font-display font-bold text-white truncate">
                Ch {chapterData.chapterNumber}: {chapterData.chapterTitle}
              </h1>
            </div>
          </div>

          {/* Primary Dual Portal Switcher: [Student View] | [Teacher View] */}
          <div
            role="tablist"
            aria-label="Portal View Switcher"
            className="flex items-center gap-1 p-1 bg-slate-950 border border-slate-800 rounded-xl shrink-0"
          >
            <button
              type="button"
              role="tab"
              aria-selected={portalView === 'student'}
              onClick={() => setPortalView('student')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                portalView === 'student'
                  ? 'bg-amber-500 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5" />
              <span>Student View</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={portalView === 'teacher'}
              onClick={() => setPortalView('teacher')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                portalView === 'teacher'
                  ? 'bg-emerald-500 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Teacher View</span>
            </button>
          </div>

          {/* Utility Controls */}
          <div className="flex items-center gap-2 shrink-0">
            <span className="hidden lg:inline text-xs text-slate-300 tabular-nums pr-1">
              {completedProgress}% Reviewed
            </span>
            <button
              type="button"
              onClick={handleCopyShareRoute}
              className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 transition-colors cursor-pointer flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap shrink-0"
              title="Copy direct chapter link"
            >
              {copiedRoute ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{copiedRoute ? 'Copied' : 'Share'}</span>
            </button>
            <button
              type="button"
              onClick={handleToggleBookmark}
              className={`px-2.5 py-1.5 rounded-xl border transition-colors cursor-pointer flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap shrink-0 ${
                isBookmarked
                  ? 'bg-amber-500/15 border-amber-400/50 text-amber-300'
                  : 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700'
              }`}
            >
              <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-current' : ''}`} />
              <span className="hidden sm:inline">{isBookmarked ? 'Saved' : 'Bookmark'}</span>
            </button>
            <button
              type="button"
              onClick={handlePrintChapterStudySheet}
              className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 transition-colors cursor-pointer flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap shrink-0"
            >
              <Printer className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Print A4</span>
            </button>
          </div>
        </div>

        {/* Completion Progress Bar */}
        <div className="w-full bg-slate-800 h-1 overflow-hidden">
          <div
            className={`h-1 transition-all duration-300 ${
              portalView === 'teacher'
                ? 'bg-gradient-to-r from-emerald-500 to-sky-400'
                : 'bg-gradient-to-r from-amber-500 to-emerald-400'
            }`}
            style={{ width: `${completedProgress}%` }}
          />
        </div>

        {/* Quick-Jump Section Bar (8 Student Sections or 8 Teacher Sections) */}
        <nav
          aria-label="Chapter Sections Navigation"
          className="w-full px-4 sm:px-8 lg:px-12 py-2 flex items-center gap-1.5 overflow-x-auto scrollbar-none text-xs"
        >
          {portalView === 'student'
            ? STUDENT_SECTIONS.map((sec) => {
                const Icon = sec.icon;
                const isActive = activeStudentJump === sec.id;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => jumpToStudentSection(sec.id)}
                    className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1.5 border font-semibold ${
                      isActive
                        ? 'bg-amber-500 text-slate-950 border-amber-400'
                        : 'bg-slate-900 text-slate-300 border-slate-800 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span className="tabular-nums">{sec.num}.</span>
                    <span>{sec.label}</span>
                  </button>
                );
              })
            : TEACHER_SECTIONS.map((sec) => {
                const Icon = sec.icon;
                const isActive = activeTeacherJump === sec.id;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => jumpToTeacherSection(sec.id)}
                    className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1.5 border font-semibold ${
                      isActive
                        ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                        : 'bg-slate-900 text-slate-300 border-slate-800 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span className="tabular-nums">{sec.num}.</span>
                    <span>{sec.label}</span>
                  </button>
                );
              })}
        </nav>
      </header>

      {/* LIVE FULL-WIDTH CLASS / SUBJECT / CHAPTER SELECTOR STRIP */}
      {selectorContext && (
        <div className="w-full bg-slate-900/70 border-b border-slate-800 px-4 sm:px-8 lg:px-12 py-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
            <div>
              <label className="block text-xs text-slate-400 mb-1">Board</label>
              <select
                value={chapterData.board}
                onChange={(e) => selectorContext.onChangeBoard(e.target.value as EducationBoard)}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs font-semibold text-white focus:outline-none focus:border-amber-400"
              >
                {selectorContext.boards.map((b) => (
                  <option key={b} value={b}>
                    {b} Board
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">Class / Standard</label>
              <select
                value={chapterData.classLevel}
                onChange={(e) => selectorContext.onChangeClass(e.target.value as ClassLevel)}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs font-semibold text-white focus:outline-none focus:border-amber-400"
              >
                {selectorContext.classes.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">Subject</label>
              <select
                value={chapterData.subject}
                onChange={(e) => selectorContext.onChangeSubject(e.target.value as SubjectName)}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs font-semibold text-white focus:outline-none focus:border-amber-400"
              >
                {selectorContext.subjects.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">
                Chapter ({selectorContext.chapters.length} Available)
              </label>
              <select
                value={selectorContext.selectedChapterIdx}
                onChange={(e) => selectorContext.onChangeChapterIdx(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs font-semibold text-white focus:outline-none focus:border-amber-400"
              >
                {selectorContext.chapters.length === 0 ? (
                  <option value={0}>No chapters published</option>
                ) : (
                  selectorContext.chapters.map((ch, idx) => (
                    <option key={ch.id} value={idx}>
                      Ch {ch.chapterNumber}: {ch.chapterTitle}
                    </option>
                  ))
                )}
              </select>
            </div>
          </div>
        </div>
      )}

      {/* EMERGENCY FALLBACK WHEN CHAPTER DATA IS UNAVAILABLE */}
      {showFallback ? (
        <section className="w-full px-4 sm:px-8 lg:px-12 py-14 text-center space-y-4">
          <ShieldAlert className="w-10 h-10 text-amber-400 mx-auto" />
          <h2 className="text-xl font-display font-bold text-white text-balance">
            {chapterData.chapterTitle || 'Requested Chapter'} study materials updating soon.
          </h2>
          <p className="text-sm text-slate-300 max-w-xl mx-auto">
            {chapterData.chapterTitle || 'Requested Chapter'} study materials updating soon. Need instant help? Ask SnapSolve.
          </p>
          {onOpenFullSnapSolve && (
            <button
              type="button"
              onClick={onOpenFullSnapSolve}
              className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs cursor-pointer inline-flex items-center gap-2 whitespace-nowrap"
            >
              <Sparkles className="w-4 h-4" />
              <span>Ask SnapSolve</span>
            </button>
          )}
        </section>
      ) : portalView === 'student' ? (
        /* ===================================================================
           PART A: STUDENT PORTAL — 8 INDEPENDENT FULL-WIDTH STANDALONE SECTIONS
           DIRECTLY ON MAIN PAGE BACKGROUND (ZERO OUTER CONTAINER CARD)
           =================================================================== */
        <>
          {/* SECTION 1: VISUAL & AUDIO PRIMER */}
          <section
            id="student-sec-video"
            className="scroll-mt-32 w-full px-4 sm:px-8 lg:px-12 py-8 sm:py-10 border-b border-slate-800 space-y-6"
          >
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="text-xs font-semibold text-amber-400 flex items-center gap-1.5">
                  <Video className="w-3.5 h-3.5" />
                  <span>SECTION 1 · Visual &amp; Audio Primer</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-display font-bold text-white text-balance">
                  {chapterData.videoPrimer?.title || chapterData.chapterTitle}
                </h2>
                <p className="text-xs text-slate-400">
                  {chapterData.videoPrimer?.providerName || `${chapterData.board} Curriculum`} · Duration{' '}
                  {chapterData.videoPrimer?.duration || '12–15 mins'}
                </p>
              </div>

              {/* Web Speech API Listen + Playback Rate Controls */}
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-1 bg-slate-900 border border-slate-800 rounded-xl p-1">
                  {PLAYBACK_RATES.map((rateOpt) => (
                    <button
                      key={rateOpt}
                      type="button"
                      onClick={() => handleRateChange(rateOpt)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-mono tabular-nums cursor-pointer transition-colors whitespace-nowrap ${
                        Math.abs(speechRate - rateOpt) < 0.01
                          ? 'bg-amber-500 text-slate-950 font-bold'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {rateOpt}x
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleListenChapter}
                  className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                >
                  {speechState === 'playing' ? (
                    <>
                      <Pause className="w-3.5 h-3.5" />
                      <span>Pause Narration</span>
                    </>
                  ) : speechState === 'paused' ? (
                    <>
                      <Play className="w-3.5 h-3.5" />
                      <span>Resume Narration</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>Listen ({narrationLanguage})</span>
                    </>
                  )}
                </button>

                {(speechState === 'playing' || speechState === 'paused') && (
                  <button
                    type="button"
                    onClick={handleStopSpeech}
                    className="px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-rose-300 font-semibold text-xs flex items-center gap-1 cursor-pointer whitespace-nowrap"
                  >
                    <Square className="w-3 h-3" />
                    <span>Stop</span>
                  </button>
                )}
              </div>
            </div>

            {speechError && (
              <div className="p-3 rounded-xl bg-rose-950/50 border border-rose-500/30 text-xs text-rose-200">
                {speechError}
              </div>
            )}

            {/* Full-Width Responsive Player */}
            {chapterData.videoPrimer?.embedUrl ? (
              <div className="w-full aspect-video max-h-[540px] rounded-2xl overflow-hidden bg-black border border-slate-800">
                <iframe
                  src={chapterData.videoPrimer.embedUrl}
                  title={chapterData.videoPrimer.title}
                  className="w-full h-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            ) : chapterData.videoPrimer?.directVideoUrl ? (
              <div className="w-full aspect-video max-h-[540px] rounded-2xl overflow-hidden bg-black border border-slate-800">
                <video src={chapterData.videoPrimer.directVideoUrl} controls className="w-full h-full" />
              </div>
            ) : (
              <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                <div className="lg:col-span-7 rounded-2xl overflow-hidden bg-white text-slate-900 border border-slate-800">
                  <SubjectVisualDiagramCard
                    subject={chapterData.subject}
                    chapterTitle={chapterData.chapterTitle}
                    classLevel={chapterData.classLevel}
                    chapterLabels={chapterData.teacher.multimediaAids.visualGuides[0]?.labels}
                    visualTitle={chapterData.teacher.multimediaAids.visualGuides[0]?.title}
                    visualDescription={chapterData.teacher.multimediaAids.visualGuides[0]?.description}
                    narrationLanguage={narrationLanguage}
                  />
                </div>
                <div className="lg:col-span-5 rounded-2xl bg-slate-900 border border-slate-800 p-6 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <h3 className="text-base font-display font-bold text-white">
                      Chapter Audio &amp; Official Video Stream
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                      {chapterData.overview}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={handleListenChapter}
                      className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <Volume2 className="w-4 h-4" />
                      <span>{speechState === 'playing' ? 'Pause Chapter Audio' : 'Play Full Audio Primer'}</span>
                    </button>
                    {chapterData.videoPrimer?.officialPortalUrl && (
                      <a
                        href={chapterData.videoPrimer.officialPortalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs inline-flex items-center gap-1.5 whitespace-nowrap"
                      >
                        <span>Official Video Portal</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                    {chapterData.videoPrimer?.dikshaSearchUrl && (
                      <a
                        href={chapterData.videoPrimer.dikshaSearchUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-semibold text-xs inline-flex items-center gap-1.5 whitespace-nowrap"
                      >
                        <span>DIKSHA Video</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
                <h3 className="text-sm font-display font-bold text-white">Learning Objectives</h3>
                <ul className="space-y-2 text-xs text-slate-300">
                  {(chapterData.videoPrimer?.learningObjectives || []).map((obj, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{obj}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
                <h3 className="text-sm font-display font-bold text-white">Lesson Timeline</h3>
                <ul className="space-y-2 text-xs font-mono text-slate-300 tabular-nums">
                  {(chapterData.videoPrimer?.lessonOutline || []).map((step, i) => (
                    <li key={i} className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                      {step}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          {/* SECTION 2: SMART CHAPTER EXPLANATION (4 SEPARATE CONCEPT CARDS, NOT NESTED) */}
          <section
            id="student-sec-explanation"
            className="scroll-mt-32 w-full px-4 sm:px-8 lg:px-12 py-8 sm:py-10 border-b border-slate-800 space-y-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs font-semibold text-amber-400 flex items-center gap-1.5">
                  <Lightbulb className="w-3.5 h-3.5" />
                  <span>SECTION 2 · Smart Chapter Explanation</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-display font-bold text-white mt-0.5 tabular-nums">
                  {chapterData.smartExplanation.blocks.length} Standalone Concept Cards
                </h2>
              </div>
              <span className="text-xs text-slate-400">
                Each concept card includes Pro-Tip, Common Pitfall &amp; Real-Life Analogy
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {chapterData.smartExplanation.blocks.map((block, idx) => (
                <article
                  key={idx}
                  className="bg-slate-900 rounded-2xl p-6 border border-slate-800 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <h3 className="text-lg font-display font-bold text-amber-300 flex items-center gap-3">
                      <span className="w-7 h-7 rounded-lg bg-amber-500/15 border border-amber-400/30 text-amber-300 flex items-center justify-center text-xs font-mono tabular-nums shrink-0">
                        {idx + 1}
                      </span>
                      <span>{block.title}</span>
                    </h3>
                    <p className="text-sm text-slate-200 leading-relaxed">{block.content}</p>
                  </div>

                  <div className="grid grid-cols-1 gap-3 text-xs pt-2">
                    {block.proTip && (
                      <div className="p-3.5 rounded-xl bg-emerald-950/35 border border-emerald-500/25 text-emerald-100 space-y-1">
                        <strong className="text-emerald-400 block font-bold">💡 Pro-Tip</strong>
                        <p className="leading-relaxed">{block.proTip}</p>
                      </div>
                    )}
                    {block.commonPitfall && (
                      <div className="p-3.5 rounded-xl bg-rose-950/35 border border-rose-500/25 text-rose-100 space-y-1">
                        <strong className="text-rose-400 block font-bold">⚠️ Common Pitfall</strong>
                        <p className="leading-relaxed">{block.commonPitfall}</p>
                      </div>
                    )}
                    {block.realLifeAnalogy && (
                      <div className="p-3.5 rounded-xl bg-sky-950/35 border border-sky-500/25 text-sky-100 space-y-1">
                        <strong className="text-sky-400 block font-bold">🌍 Real-Life Analogy</strong>
                        <p className="leading-relaxed">{block.realLifeAnalogy}</p>
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* SECTION 3: REVISION NOTES & FORMULA CHEAT-SHEET (FULL-WIDTH RESPONSIVE TABLE & MIND MAP) */}
          <section
            id="student-sec-revision"
            className="scroll-mt-32 w-full px-4 sm:px-8 lg:px-12 py-8 sm:py-10 border-b border-slate-800 space-y-6"
          >
            <div>
              <div className="text-xs font-semibold text-amber-400 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5" />
                <span>SECTION 3 · Revision Notes &amp; Formula Cheat-Sheet</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-display font-bold text-white mt-0.5">
                Summary Points, Interactive Mind Map &amp; Full-Width Formula Table
              </h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800 space-y-4">
                <h3 className="text-base font-display font-bold text-white">
                  Bulleted Summary Points
                </h3>
                <ul className="space-y-3 text-xs sm:text-sm text-slate-300">
                  {chapterData.revisionNotes.summaryPoints.map((pt, i) => (
                    <li key={i} className="flex items-start gap-2.5 leading-relaxed">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-display font-bold text-white flex items-center gap-2">
                    <Network className="w-4 h-4 text-amber-400" />
                    <span>Interactive Concept Mind Map</span>
                  </h3>
                  <span className="text-xs text-slate-400">Tap any branch</span>
                </div>
                <div className="p-3 rounded-xl bg-slate-950 border border-amber-500/30 text-center text-xs font-bold text-amber-300">
                  {chapterData.chapterTitle}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {chapterData.revisionNotes.mindMapNodes.map((node) => {
                    const isSelected = selectedMindMapId === node.id;
                    return (
                      <button
                        key={node.id}
                        type="button"
                        onClick={() => setSelectedMindMapId(node.id)}
                        className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-amber-500 text-slate-950 border-amber-400 font-bold'
                            : 'bg-slate-950 text-slate-200 border-slate-800 hover:border-slate-600'
                        }`}
                      >
                        <span
                          className={`block text-[11px] ${
                            isSelected ? 'text-slate-800' : 'text-slate-400'
                          }`}
                        >
                          {node.category}
                        </span>
                        <span className="text-xs font-semibold block mt-0.5">{node.label}</span>
                      </button>
                    );
                  })}
                </div>
                {(() => {
                  const activeNode = chapterData.revisionNotes.mindMapNodes.find(
                    (n) => n.id === selectedMindMapId
                  );
                  if (!activeNode) return null;
                  return (
                    <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-1 text-xs">
                      <div className="font-bold text-amber-300">{activeNode.label}</div>
                      <p className="text-slate-300 leading-relaxed">{activeNode.detail}</p>
                    </div>
                  );
                })()}
              </div>
            </div>

            {chapterData.revisionNotes.formulas.length > 0 && (
              <div className="w-full overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-slate-800 bg-slate-950/60 text-slate-300 font-semibold">
                      <th className="py-3.5 px-5">Concept / Name</th>
                      <th className="py-3.5 px-5 font-mono">Formula / Rule</th>
                      <th className="py-3.5 px-5">Meaning &amp; Application</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {chapterData.revisionNotes.formulas.map((form, i) => (
                      <tr key={i} className="hover:bg-slate-800/40">
                        <td className="py-3.5 px-5 font-semibold text-amber-300">{form.name}</td>
                        <td className="py-3.5 px-5 font-mono text-emerald-300 tabular-nums">
                          {form.formula}
                        </td>
                        <td className="py-3.5 px-5 text-slate-300">{form.description}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* SECTION 4: COMPLETE TEXTBOOK EXERCISE SOLUTIONS (INDIVIDUAL COLLAPSIBLE ACCORDION ROWS) */}
          <section
            id="student-sec-solutions"
            className="scroll-mt-32 w-full px-4 sm:px-8 lg:px-12 py-8 sm:py-10 border-b border-slate-800 space-y-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs font-semibold text-amber-400 flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5" />
                  <span>SECTION 4 · Complete Textbook Exercise Solutions</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-display font-bold text-white mt-0.5 tabular-nums">
                  {chapterData.textbookSolutions.length} Individual Collapsible Solutions
                </h2>
              </div>
              {chapterData.textbookSolutions.length > 0 && (
                <button
                  type="button"
                  onClick={() => setExpandAllSolutions((prev) => !prev)}
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-semibold cursor-pointer whitespace-nowrap"
                >
                  {expandAllSolutions ? 'Collapse All' : 'Expand All Solutions'}
                </button>
              )}
            </div>

            <div className="w-full space-y-3">
              {chapterData.textbookSolutions.map((sol, idx) => (
                <details
                  key={idx}
                  open={expandAllSolutions || idx === 0}
                  className="w-full bg-slate-900 rounded-2xl p-5 sm:p-6 border border-slate-800 group"
                >
                  <summary className="font-display font-bold text-sm sm:text-base text-white flex items-center justify-between gap-4 cursor-pointer list-none">
                    <div className="space-y-1">
                      {(sol.qNo || sol.typeLabel || sol.marks) && (
                        <div className="text-xs font-normal text-slate-400 tabular-nums">
                          {[sol.qNo, sol.typeLabel, sol.marks ? `${sol.marks} Marks` : null]
                            .filter(Boolean)
                            .join(' · ')}
                        </div>
                      )}
                      <div>{sol.question}</div>
                    </div>
                    <ChevronDown className="w-5 h-5 text-amber-400 transition-transform group-open:rotate-180 shrink-0" />
                  </summary>
                  <div className="mt-4 pt-4 border-t border-slate-800 text-xs sm:text-sm text-slate-300 leading-relaxed space-y-2">
                    {sol.conceptUsed && (
                      <div className="text-xs text-sky-300">
                        <strong>Concept:</strong> {sol.conceptUsed}
                      </div>
                    )}
                    {sol.formulaExplained && (
                      <div className="text-xs font-mono text-emerald-300">
                        <strong>Rule / Formula:</strong> {sol.formulaExplained}
                      </div>
                    )}
                    <div className="whitespace-pre-line">{sol.solution}</div>
                  </div>
                </details>
              ))}
            </div>
          </section>

          {/* SECTION 5: PRACTICE WORKSHEETS & MODEL PAPER (PRINTABLE A4 SHEET CONTAINER) */}
          <section
            id="student-sec-worksheets"
            className="scroll-mt-32 w-full px-4 sm:px-8 lg:px-12 py-8 sm:py-10 border-b border-slate-800 space-y-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="text-xs font-semibold text-amber-400 flex items-center gap-1.5">
                  <Award className="w-3.5 h-3.5" />
                  <span>SECTION 5 · Practice Worksheets &amp; Model Paper</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-display font-bold text-white mt-0.5">
                  Printable A4 Study Sheet &amp; 20-Mark Model Test
                </h2>
              </div>

              <button
                type="button"
                onClick={handlePrintChapterStudySheet}
                className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <Printer className="w-4 h-4" />
                <span>Print / Download A4 Study Sheet</span>
              </button>
            </div>

            {/* Printable A4 Sheet Preview Container */}
            <div className="w-full rounded-2xl bg-white text-slate-900 border border-slate-300 p-6 sm:p-10 space-y-8">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-slate-900 pb-4">
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    MyStudyZone · Printable A4 Practice Sheet &amp; Model Test
                  </div>
                  <h3 className="text-lg sm:text-xl font-display font-bold text-slate-950 mt-0.5">
                    {chapterData.board} Board · {chapterData.classLevel} · {chapterData.subject} — Ch {chapterData.chapterNumber}: {chapterData.chapterTitle}
                  </h3>
                </div>
                <div className="text-right text-xs font-mono tabular-nums text-slate-700">
                  <div>Format: A4 Portrait</div>
                  <div>Unit Test: {chapterData.worksheetsAndModelPaper.totalMarks} Marks</div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Part A: Interactive Practice Worksheet */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2 border-b border-slate-200 pb-2">
                    <h4 className="text-sm font-display font-bold text-slate-900">
                      {chapterData.worksheetsAndModelPaper.worksheetTitle}
                    </h4>
                    <button
                      type="button"
                      onClick={() => setWorksheetChecked((prev) => !prev)}
                      className="px-3 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                    >
                      {worksheetChecked ? 'Hide Keys' : 'Check Answers'}
                    </button>
                  </div>

                  <div className="space-y-4">
                    {chapterData.worksheetsAndModelPaper.questions.map((wq, i) => {
                      const chosen = worksheetAnswers[i];
                      return (
                        <div
                          key={i}
                          className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5 text-xs"
                        >
                          <div className="font-bold text-slate-900">
                            Q{i + 1}: {wq.q}
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {wq.options.map((opt, oIdx) => {
                              const isSelected = chosen === oIdx;
                              const isRight = oIdx === wq.answer;
                              let cls = 'bg-white border-slate-300 text-slate-800 hover:border-slate-500';
                              if (worksheetChecked) {
                                if (isRight) {
                                  cls = 'bg-emerald-50 border-emerald-600 text-emerald-950 font-bold';
                                } else if (isSelected && !isRight) {
                                  cls = 'bg-rose-50 border-rose-500 text-rose-900';
                                }
                              } else if (isSelected) {
                                cls = 'bg-amber-400 border-amber-500 text-slate-950 font-bold';
                              }
                              return (
                                <button
                                  key={oIdx}
                                  type="button"
                                  onClick={() =>
                                    setWorksheetAnswers((prev) => ({ ...prev, [i]: oIdx }))
                                  }
                                  className={`p-2.5 rounded-lg border text-left transition-colors cursor-pointer ${cls}`}
                                >
                                  {String.fromCharCode(65 + oIdx)}. {opt}
                                </button>
                              );
                            })}
                          </div>
                          {worksheetChecked && (
                            <div className="text-xs text-emerald-800 pt-1">
                              <strong>Solution Key:</strong> {wq.explanation}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Part B: 20-Mark Unit Test with Toggleable Solution Keys */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2 border-b border-slate-200 pb-2">
                    <h4 className="text-sm font-display font-bold text-slate-900">
                      {chapterData.worksheetsAndModelPaper.modelTestTitle}
                    </h4>
                    <span className="text-xs font-bold text-slate-700 tabular-nums">
                      {chapterData.worksheetsAndModelPaper.totalMarks} Marks Total
                    </span>
                  </div>

                  <div className="space-y-3.5">
                    {chapterData.worksheetsAndModelPaper.testQuestions.map((tq, i) => {
                      const isRevealed = Boolean(revealedUnitTestKeys[i]);
                      return (
                        <div
                          key={i}
                          className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs"
                        >
                          <div className="flex items-center justify-between gap-2 text-slate-600 font-semibold tabular-nums">
                            <span>{tq.qNo || `Q${i + 1}`}</span>
                            <span>{tq.marks} Marks</span>
                          </div>
                          <div className="font-bold text-slate-900">{tq.question}</div>
                          <button
                            type="button"
                            onClick={() =>
                              setRevealedUnitTestKeys((prev) => ({ ...prev, [i]: !prev[i] }))
                            }
                            className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-slate-900 font-semibold cursor-pointer"
                          >
                            {isRevealed ? 'Hide Solution Key' : 'View Solution Key'}
                          </button>
                          {isRevealed && (
                            <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-300 text-emerald-950 leading-relaxed whitespace-pre-line">
                              {tq.modelAnswer}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* SECTION 6: INTERACTIVE MCQ QUIZ (DEDICATED QUIZ MODULE WITH SCORE BADGE) */}
          <section
            id="student-sec-quiz"
            className="scroll-mt-32 w-full px-4 sm:px-8 lg:px-12 py-8 sm:py-10 border-b border-slate-800 space-y-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs font-semibold text-amber-400 flex items-center gap-1.5">
                  <HelpCircle className="w-3.5 h-3.5" />
                  <span>SECTION 6 · Interactive MCQ Quiz</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-display font-bold text-white mt-0.5 tabular-nums">
                  {chapterData.quiz.questions.length}-Question Instant Assessment
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="px-4 py-2 rounded-xl bg-emerald-500/15 border border-emerald-400/40 text-xs font-bold text-emerald-300 tabular-nums">
                  Score Badge: {liveQuizScore.correct} / {liveQuizScore.total} ({liveQuizScore.pct}%) · {liveQuizScore.answered} Answered
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setQuizAnswers({});
                    setQuizSubmitted(false);
                  }}
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-white font-semibold text-xs flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
                <button
                  type="button"
                  onClick={() => setQuizSubmitted(true)}
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs cursor-pointer whitespace-nowrap"
                >
                  Reveal All Explanations
                </button>
              </div>
            </div>

            <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-5">
              {chapterData.quiz.questions.map((qq, qIdx) => {
                const selected = quizAnswers[qIdx];
                const hasPicked = typeof selected === 'number';
                const isCorrect = selected === qq.answer;
                return (
                  <div
                    key={qIdx}
                    className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3"
                  >
                    <div className="font-semibold text-sm text-white">
                      Q{qIdx + 1}: {qq.q}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {qq.options.map((opt, oIdx) => {
                        const isChosen = selected === oIdx;
                        const isAnswer = oIdx === qq.answer;
                        let cls =
                          'bg-slate-950 text-slate-200 border-slate-800 hover:border-slate-600';
                        if (hasPicked || quizSubmitted) {
                          if (isAnswer) {
                            cls = 'bg-emerald-950/60 text-emerald-200 border-emerald-500/50';
                          } else if (isChosen && !isAnswer) {
                            cls = 'bg-rose-950/60 text-rose-200 border-rose-500/50';
                          }
                        }
                        return (
                          <button
                            key={oIdx}
                            type="button"
                            onClick={() => setQuizAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))}
                            className={`p-3 rounded-xl border text-left text-xs font-semibold transition-colors cursor-pointer ${cls}`}
                          >
                            {String.fromCharCode(65 + oIdx)}. {opt}
                          </button>
                        );
                      })}
                    </div>
                    {(hasPicked || quizSubmitted) && (
                      <div
                        className={`p-3 rounded-xl text-xs font-medium ${
                          isCorrect
                            ? 'bg-emerald-950/50 text-emerald-200 border border-emerald-500/30'
                            : 'bg-rose-950/50 text-rose-200 border border-rose-500/30'
                        }`}
                      >
                        <strong>{isCorrect ? 'Correct: ' : 'Incorrect: '}</strong>
                        {qq.explanation}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* SECTION 7: EDUCATIONAL CONCEPT GAMES (STANDALONE INTERACTIVE MATCHING GRID) */}
          <section
            id="student-sec-games"
            className="scroll-mt-32 w-full px-4 sm:px-8 lg:px-12 py-8 sm:py-10 border-b border-slate-800 space-y-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs font-semibold text-amber-400 flex items-center gap-1.5">
                  <Gamepad2 className="w-3.5 h-3.5" />
                  <span>SECTION 7 · Educational Concept Games</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-display font-bold text-white mt-0.5 tabular-nums">
                  Match Concept Pairs ({Object.keys(matchedPairs).length} / {chapterData.game.pairs.length} Matched)
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  setMatchedPairs({});
                  setSelectedTerm(null);
                  setGameMistakeMsg(null);
                  setGameShuffleNonce((n) => n + 1);
                }}
                className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Shuffle &amp; Play Again</span>
              </button>
            </div>

            {gameMistakeMsg && (
              <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-500/30 text-xs text-rose-200 text-center">
                {gameMistakeMsg}
              </div>
            )}

            <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2.5">
                <div className="font-semibold text-xs text-amber-300">
                  1. Select a Concept Term
                </div>
                {chapterData.game.pairs.map((p, i) => {
                  const isMatched = Object.keys(matchedPairs).includes(p.term);
                  const isSelected = selectedTerm === p.term;
                  return (
                    <button
                      key={i}
                      type="button"
                      disabled={isMatched}
                      onClick={() => {
                        setSelectedTerm(p.term);
                        setGameMistakeMsg(null);
                      }}
                      className={`w-full p-4 rounded-xl border text-left text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                        isMatched
                          ? 'bg-emerald-950/35 border-emerald-500/30 text-emerald-300 opacity-60 line-through'
                          : isSelected
                          ? 'bg-amber-500 text-slate-950 border-amber-400'
                          : 'bg-slate-900 text-slate-200 border-slate-800 hover:border-slate-600'
                      }`}
                    >
                      {p.term}
                    </button>
                  );
                })}
              </div>

              <div className="space-y-2.5">
                <div className="font-semibold text-xs text-emerald-300">
                  2. Click Matching Definition / Rule
                </div>
                {shuffledMatches.map((matchText, i) => {
                  const isMatched = Object.values(matchedPairs).includes(matchText);
                  return (
                    <button
                      key={i}
                      type="button"
                      disabled={isMatched || !selectedTerm}
                      onClick={() => {
                        if (!selectedTerm) return;
                        const targetPair = chapterData.game.pairs.find(
                          (tp) => tp.term === selectedTerm
                        );
                        if (targetPair && targetPair.match === matchText) {
                          setMatchedPairs((prev) => ({ ...prev, [selectedTerm]: matchText }));
                          setGameMistakeMsg(null);
                        } else {
                          setGameMistakeMsg(
                            `Not a match for "${selectedTerm}". Try another definition.`
                          );
                        }
                        setSelectedTerm(null);
                      }}
                      className={`w-full p-4 rounded-xl border text-left text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                        isMatched
                          ? 'bg-emerald-950/35 border-emerald-500/30 text-emerald-300 opacity-60 line-through'
                          : selectedTerm
                          ? 'bg-slate-900 text-slate-100 border-slate-700 hover:border-amber-400'
                          : 'bg-slate-900/60 text-slate-400 border-slate-800'
                      }`}
                    >
                      {matchText}
                    </button>
                  );
                })}
              </div>
            </div>

            {chapterData.game.pairs.length > 0 &&
              Object.keys(matchedPairs).length === chapterData.game.pairs.length && (
                <div className="p-4 rounded-xl bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 font-bold text-sm text-center">
                  All {chapterData.game.pairs.length} concept pairs matched cleanly!
                </div>
              )}
          </section>

          {/* SECTION 8: SNAPSOLVE INTEGRATION (DEDICATED BOTTOM / FLOATING DOUBT ASSISTANT) */}
          <section
            id="student-sec-snapsolve"
            className="scroll-mt-32 w-full px-4 sm:px-8 lg:px-12 py-8 sm:py-12 pb-24 space-y-5"
          >
            <div>
              <div className="text-xs font-semibold text-amber-400 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>SECTION 8 · SnapSolve Instant Doubt Assistant</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-display font-bold text-white mt-0.5">
                Ask Any Question from {chapterData.chapterTitle}
              </h2>
            </div>

            <div className="w-full space-y-4">
              <textarea
                rows={3}
                value={snapQuery}
                onChange={(e) => setSnapQuery(e.target.value)}
                placeholder={`Type any textbook doubt or concept question from ${chapterData.chapterTitle}...`}
                className="w-full p-4 rounded-2xl bg-slate-900 border border-slate-800 text-white text-sm focus:outline-none focus:border-amber-400"
              />
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setSnapAnswer(searchChapterForDoubt(snapQuery, false))}
                  className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-2 cursor-pointer whitespace-nowrap"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Solve Chapter Doubt</span>
                </button>
                {onOpenFullSnapSolve && (
                  <button
                    type="button"
                    onClick={onOpenFullSnapSolve}
                    className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-100 font-semibold text-xs cursor-pointer whitespace-nowrap"
                  >
                    Open Camera / PDF SnapSolve
                  </button>
                )}
              </div>
              {snapAnswer && (
                <div className="p-5 rounded-2xl bg-slate-900 border border-amber-500/30 text-slate-200 space-y-2 text-xs sm:text-sm leading-relaxed whitespace-pre-line">
                  <strong className="text-amber-400 flex items-center gap-1.5 font-bold">
                    <Sparkles className="w-4 h-4" />
                    <span>SnapSolve Step-by-Step Guidance</span>
                  </strong>
                  <div>{snapAnswer}</div>
                </div>
              )}
            </div>
          </section>

          {/* FLOATING QUICK-OPEN SNAPSOLVE DOUBT ASSISTANT */}
          <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3">
            {floatingSnapOpen && (
              <div className="w-[min(92vw,380px)] rounded-2xl bg-slate-900 border border-amber-500/40 shadow-2xl p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>SnapSolve Doubt Assistant</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setFloatingSnapOpen(false)}
                    className="p-1 rounded-lg text-slate-400 hover:text-white cursor-pointer"
                    aria-label="Close doubt assistant"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <textarea
                  rows={2}
                  value={snapQuery}
                  onChange={(e) => setSnapQuery(e.target.value)}
                  placeholder={`Ask about ${chapterData.chapterTitle}...`}
                  className="w-full p-3 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-amber-400"
                />
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSnapAnswer(searchChapterForDoubt(snapQuery, false))}
                    className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs cursor-pointer whitespace-nowrap"
                  >
                    Solve Now
                  </button>
                  {onOpenFullSnapSolve && (
                    <button
                      type="button"
                      onClick={onOpenFullSnapSolve}
                      className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 font-semibold text-xs cursor-pointer whitespace-nowrap"
                    >
                      Camera / PDF
                    </button>
                  )}
                </div>
                {snapAnswer && (
                  <div className="max-h-44 overflow-y-auto p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 whitespace-pre-line">
                    {snapAnswer}
                  </div>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={() => setFloatingSnapOpen((prev) => !prev)}
              className="px-4 py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-xl flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <Sparkles className="w-4 h-4" />
              <span>{floatingSnapOpen ? 'Hide SnapSolve' : 'Ask SnapSolve'}</span>
            </button>
          </div>
        </>
      ) : (
        /* ===================================================================
           PART B: TEACHER PORTAL — 8 INDEPENDENT FULL-WIDTH STANDALONE SECTIONS
           DIRECTLY ON MAIN PAGE BACKGROUND (ZERO OUTER CONTAINER CARD)
           =================================================================== */
        <>
          {/* TEACHER SECTION 1: LESSON PLAN & CURRICULUM GOALS */}
          <section
            id="teacher-sec-lesson-plan"
            className="scroll-mt-32 w-full px-4 sm:px-8 lg:px-12 py-8 sm:py-10 border-b border-slate-800 space-y-6"
          >
            <div>
              <div className="text-xs font-semibold text-emerald-400 flex items-center gap-1.5">
                <ClipboardList className="w-3.5 h-3.5" />
                <span>SECTION 1 · Lesson Plan &amp; Curriculum Goals</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-display font-bold text-white mt-0.5 text-balance">
                Daily &amp; Weekly Teaching Plan ({chapterData.teacher.lessonPlan.totalPeriods} Periods)
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 mt-1">
                {chapterData.teacher.lessonPlan.weeklyOverview}
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
                <h3 className="text-sm font-display font-bold text-emerald-300">
                  Specific Learning Outcomes (SLOs)
                </h3>
                <ul className="space-y-2 text-xs text-slate-300 leading-relaxed">
                  {chapterData.teacher.lessonPlan.slos.map((slo, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{slo}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
                <h3 className="text-sm font-display font-bold text-amber-300">
                  Pedagogical Approaches
                </h3>
                <ul className="space-y-2 text-xs text-slate-300 leading-relaxed list-disc pl-4">
                  {chapterData.teacher.lessonPlan.pedagogicalApproaches.map((ped, i) => (
                    <li key={i}>{ped}</li>
                  ))}
                </ul>
              </div>

              <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
                <h3 className="text-sm font-display font-bold text-sky-300">
                  Required Teaching-Learning Materials (TLMs)
                </h3>
                <ul className="space-y-2 text-xs text-slate-300 leading-relaxed list-disc pl-4">
                  {chapterData.teacher.lessonPlan.tlms.map((tlm, i) => (
                    <li key={i}>{tlm}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="w-full overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-800 bg-slate-950/60 text-slate-300 font-semibold">
                    <th className="py-3.5 px-5">Period / Day</th>
                    <th className="py-3.5 px-5">Focus Topic</th>
                    <th className="py-3.5 px-5">Teacher Action</th>
                    <th className="py-3.5 px-5">Student Activity</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {chapterData.teacher.lessonPlan.dailySchedule.map((row, i) => (
                    <tr key={i} className="hover:bg-slate-800/40">
                      <td className="py-3.5 px-5 font-semibold text-emerald-300 whitespace-nowrap tabular-nums">
                        {row.periodLabel} · {row.duration}
                      </td>
                      <td className="py-3.5 px-5 font-semibold text-white">{row.focusTopic}</td>
                      <td className="py-3.5 px-5 text-slate-300">{row.teacherAction}</td>
                      <td className="py-3.5 px-5 text-slate-300">{row.studentActivity}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* TEACHER SECTION 2: CLASSROOM TEACHING FLOW & BLACKBOARD LAYOUT */}
          <section
            id="teacher-sec-teaching-flow"
            className="scroll-mt-32 w-full px-4 sm:px-8 lg:px-12 py-8 sm:py-10 border-b border-slate-800 space-y-6"
          >
            <div>
              <div className="text-xs font-semibold text-emerald-400 flex items-center gap-1.5">
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>SECTION 2 · Classroom Teaching Flow &amp; Blackboard Layout</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-display font-bold text-white mt-0.5">
                35-Minute Lecture Sequence, Board Summary &amp; Misconceptions
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {chapterData.teacher.classroomFlow.lectureSequence.map((seq, i) => (
                <div
                  key={i}
                  className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-2 text-xs"
                >
                  <div className="text-emerald-400 font-mono tabular-nums">{seq.minutes}</div>
                  <div className="font-bold text-white text-sm">{seq.phase}</div>
                  <p className="text-slate-300 leading-relaxed">{seq.activity}</p>
                </div>
              ))}
            </div>

            <div className="w-full rounded-2xl bg-emerald-950/35 border-2 border-emerald-700/50 p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between gap-2 text-xs text-emerald-300 font-semibold">
                <span>Blackboard / Whiteboard Summary Layout</span>
                <span>Ch {chapterData.chapterNumber} · {chapterData.chapterTitle}</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div className="p-4 rounded-xl bg-slate-950/80 border border-emerald-700/40 space-y-2">
                  <div className="font-bold text-amber-300">
                    {chapterData.teacher.classroomFlow.blackboardLayout.leftColumnTitle}
                  </div>
                  <ul className="space-y-1.5 text-slate-200 list-disc pl-4">
                    {chapterData.teacher.classroomFlow.blackboardLayout.leftItems.map((it, i) => (
                      <li key={i}>{it}</li>
                    ))}
                  </ul>
                </div>
                <div className="p-4 rounded-xl bg-slate-950/80 border border-emerald-700/40 space-y-2">
                  <div className="font-bold text-emerald-300">
                    {chapterData.teacher.classroomFlow.blackboardLayout.centerColumnTitle}
                  </div>
                  <ul className="space-y-2 text-slate-200">
                    {chapterData.teacher.classroomFlow.blackboardLayout.centerItems.map((it, i) => (
                      <li key={i} className="leading-relaxed">
                        {it}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="p-4 rounded-xl bg-slate-950/80 border border-emerald-700/40 space-y-2">
                  <div className="font-bold text-sky-300">
                    {chapterData.teacher.classroomFlow.blackboardLayout.rightColumnTitle}
                  </div>
                  <ul className="space-y-1.5 text-slate-200 list-disc pl-4">
                    {chapterData.teacher.classroomFlow.blackboardLayout.rightItems.map((it, i) => (
                      <li key={i}>{it}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
                <h3 className="text-sm font-display font-bold text-white">
                  Discussion-Starter Prompts
                </h3>
                <ul className="space-y-2.5 text-xs text-slate-300">
                  {chapterData.teacher.classroomFlow.discussionPrompts.map((p, i) => (
                    <li key={i} className="p-3 rounded-lg bg-slate-950 border border-slate-800">
                      {i + 1}. {p}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
                <h3 className="text-sm font-display font-bold text-rose-300">
                  Common Student Misconceptions to Address
                </h3>
                <div className="space-y-2.5 text-xs">
                  {chapterData.teacher.classroomFlow.misconceptions.map((m, i) => (
                    <div key={i} className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-1">
                      <div className="text-rose-300 font-semibold">Misconception: {m.misconception}</div>
                      <div className="text-emerald-300">Correction: {m.correctionStrategy}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* TEACHER SECTION 3: PRINTABLE DIFFERENTIATED WORKSHEETS */}
          <section
            id="teacher-sec-differentiated-worksheets"
            className="scroll-mt-32 w-full px-4 sm:px-8 lg:px-12 py-8 sm:py-10 border-b border-slate-800 space-y-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="text-xs font-semibold text-emerald-400 flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5" />
                  <span>SECTION 3 · Printable Differentiated Worksheets</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-display font-bold text-white mt-0.5">
                  Tiered Classroom Practice (Foundation/Remedial &amp; Advanced)
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-1 p-1 bg-slate-900 border border-slate-800 rounded-xl text-xs">
                  {(['both', 'foundation', 'advanced'] as const).map((tier) => (
                    <button
                      key={tier}
                      type="button"
                      onClick={() => setTeacherWorksheetTier(tier)}
                      className={`px-3 py-1.5 rounded-lg font-semibold capitalize cursor-pointer whitespace-nowrap ${
                        teacherWorksheetTier === tier
                          ? 'bg-emerald-500 text-slate-950'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      {tier === 'both' ? 'All Tiers' : tier}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setShowTeacherWorksheetKeys((prev) => !prev)}
                  className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-amber-300 text-xs font-semibold cursor-pointer whitespace-nowrap"
                >
                  {showTeacherWorksheetKeys ? 'Hide Teacher Keys' : 'Show Teacher Keys'}
                </button>

                <button
                  type="button"
                  onClick={() =>
                    printTeacherWorksheetA4({
                      board: chapterData.board,
                      classLevel: chapterData.classLevel,
                      subject: chapterData.subject,
                      chapterNumber: chapterData.chapterNumber,
                      chapterTitle: chapterData.chapterTitle,
                      foundationTasks: chapterData.teacher.differentiatedWorksheets.foundationTasks,
                      advancedTasks: chapterData.teacher.differentiatedWorksheets.advancedTasks,
                      includeAnswerKey: showTeacherWorksheetKeys,
                    })
                  }
                  className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Printer className="w-4 h-4" />
                  <span>Print A4 Worksheet</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {(teacherWorksheetTier === 'both' || teacherWorksheetTier === 'foundation') && (
                <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
                  <h3 className="text-sm font-display font-bold text-sky-300">
                    {chapterData.teacher.differentiatedWorksheets.foundationTitle}
                  </h3>
                  <div className="space-y-3 text-xs">
                    {chapterData.teacher.differentiatedWorksheets.foundationTasks.map((t, i) => (
                      <div key={i} className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-1.5">
                        <div className="font-semibold text-white">
                          {t.qNo}. {t.prompt}
                        </div>
                        <div className="text-slate-400">Scaffold Hint: {t.hint}</div>
                        {showTeacherWorksheetKeys && (
                          <div className="text-emerald-300 pt-1">Key: {t.answer}</div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {(teacherWorksheetTier === 'both' || teacherWorksheetTier === 'advanced') && (
                <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
                  <h3 className="text-sm font-display font-bold text-amber-300">
                    {chapterData.teacher.differentiatedWorksheets.advancedTitle}
                  </h3>
                  <div className="space-y-3 text-xs">
                    {chapterData.teacher.differentiatedWorksheets.advancedTasks.map((t, i) => (
                      <div key={i} className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-1.5">
                        <div className="font-semibold text-white">
                          {t.qNo}. {t.prompt}
                        </div>
                        <div className="text-slate-400">Extension Cue: {t.hint}</div>
                        {showTeacherWorksheetKeys && (
                          <div className="text-emerald-300 pt-1">Key: {t.answer}</div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* TEACHER SECTION 4: CURATED VIDEO & MULTIMEDIA TEACHING AIDS */}
          <section
            id="teacher-sec-multimedia-aids"
            className="scroll-mt-32 w-full px-4 sm:px-8 lg:px-12 py-8 sm:py-10 border-b border-slate-800 space-y-6"
          >
            <div>
              <div className="text-xs font-semibold text-emerald-400 flex items-center gap-1.5">
                <Presentation className="w-3.5 h-3.5" />
                <span>SECTION 4 · Curated Video &amp; Multimedia Teaching Aids</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-display font-bold text-white mt-0.5">
                Smartboard Projection Video &amp; Interactive Visual Lab
              </h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
              <div className="space-y-4">
                {chapterData.videoPrimer?.embedUrl ? (
                  <div className="aspect-video w-full rounded-2xl overflow-hidden bg-black border border-slate-800">
                    <iframe
                      src={chapterData.videoPrimer.embedUrl}
                      title={chapterData.videoPrimer.title}
                      className="w-full h-full border-0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                ) : (
                  <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
                    <div className="text-base font-bold text-white">
                      {chapterData.videoPrimer?.title || chapterData.chapterTitle}
                    </div>
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                      Project the official curriculum video portal on your classroom smartboard or narrate directly with the interactive diagram beside this panel.
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {chapterData.videoPrimer?.officialPortalUrl && (
                        <a
                          href={chapterData.videoPrimer.officialPortalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs inline-flex items-center gap-1.5"
                        >
                          <span>Open Official Smartboard Portal</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                      {chapterData.videoPrimer?.dikshaSearchUrl && (
                        <a
                          href={chapterData.videoPrimer.dikshaSearchUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-semibold text-xs inline-flex items-center gap-1.5"
                        >
                          <span>DIKSHA Teaching Aids</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                )}

                <ul className="space-y-1.5 text-xs text-slate-300 list-disc pl-4">
                  {chapterData.teacher.multimediaAids.smartboardNotes.map((n, i) => (
                    <li key={i}>{n}</li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl overflow-hidden bg-white text-slate-900 border border-slate-800">
                <SubjectVisualDiagramCard
                  subject={chapterData.subject}
                  chapterTitle={chapterData.chapterTitle}
                  classLevel={chapterData.classLevel}
                  chapterLabels={chapterData.teacher.multimediaAids.visualGuides[0]?.labels}
                  visualTitle={chapterData.teacher.multimediaAids.visualGuides[0]?.title}
                  visualDescription={chapterData.teacher.multimediaAids.visualGuides[0]?.description}
                  narrationLanguage={narrationLanguage}
                />
              </div>
            </div>
          </section>

          {/* TEACHER SECTION 5: EXAM PAPER GENERATOR & 25-MARK TEST BLUEPRINT */}
          <section
            id="teacher-sec-exam-blueprint"
            className="scroll-mt-32 w-full px-4 sm:px-8 lg:px-12 py-8 sm:py-10 border-b border-slate-800 space-y-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="text-xs font-semibold text-emerald-400 flex items-center gap-1.5">
                  <Target className="w-3.5 h-3.5" />
                  <span>SECTION 5 · Exam Paper Generator &amp; Test Blueprint</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-display font-bold text-white mt-0.5 tabular-nums">
                  {chapterData.teacher.examBlueprint25.totalMarks}-Mark Chapter Test Blueprint ({chapterData.teacher.examBlueprint25.durationMinutes} Mins)
                </h2>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() =>
                    printExamPaperA4({
                      paper: chapterData.teacher.examBlueprint25.printableExamPaper,
                      includeSolutions: false,
                    })
                  }
                  className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Printer className="w-4 h-4" />
                  <span>Print 25M Question Paper</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    printExamPaperA4({
                      paper: chapterData.teacher.examBlueprint25.printableExamPaper,
                      includeSolutions: true,
                    })
                  }
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-100 font-semibold text-xs flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Printer className="w-4 h-4" />
                  <span>Print Paper + Marking Key</span>
                </button>
              </div>
            </div>

            <div className="w-full overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-800 bg-slate-950/60 text-slate-300 font-semibold">
                    <th className="py-3.5 px-5">Learning Objective</th>
                    <th className="py-3.5 px-5">Question Format</th>
                    <th className="py-3.5 px-5 tabular-nums">Questions</th>
                    <th className="py-3.5 px-5 tabular-nums">Marks</th>
                    <th className="py-3.5 px-5 tabular-nums">Weightage</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {chapterData.teacher.examBlueprint25.blueprintRows.map((row, i) => (
                    <tr key={i} className="hover:bg-slate-800/40">
                      <td className="py-3.5 px-5 font-semibold text-emerald-300">{row.objective}</td>
                      <td className="py-3.5 px-5 text-slate-300">{row.questionTypes}</td>
                      <td className="py-3.5 px-5 font-mono tabular-nums text-white">{row.questionCount}</td>
                      <td className="py-3.5 px-5 font-mono tabular-nums text-amber-300">{row.marks}</td>
                      <td className="py-3.5 px-5 font-mono tabular-nums text-slate-300">{row.percentage}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
              {chapterData.teacher.examBlueprint25.questions.map((bq, i) => (
                <div key={i} className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-slate-400 tabular-nums">
                    <span className="font-semibold text-emerald-300">
                      {bq.qNo} · {bq.objective}
                    </span>
                    <span className="font-mono text-amber-300">{bq.marks}M</span>
                  </div>
                  <div className="text-slate-200 font-medium">{bq.question}</div>
                </div>
              ))}
            </div>
          </section>

          {/* TEACHER SECTION 6: MASTER SOLUTION KEY & EVALUATION RUBRIC */}
          <section
            id="teacher-sec-solution-key"
            className="scroll-mt-32 w-full px-4 sm:px-8 lg:px-12 py-8 sm:py-10 border-b border-slate-800 space-y-6"
          >
            <div>
              <div className="text-xs font-semibold text-emerald-400 flex items-center gap-1.5">
                <FileCheck2 className="w-3.5 h-3.5" />
                <span>SECTION 6 · Master Solution Key &amp; Evaluation Rubric</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-display font-bold text-white mt-0.5">
                Model Answer Keys, Step Marking Schemes &amp; Grading Rubric
              </h2>
            </div>

            <div className="w-full space-y-3">
              {chapterData.teacher.examBlueprint25.questions.map((bq, i) => (
                <details
                  key={i}
                  open={i < 2}
                  className="w-full bg-slate-900 rounded-2xl p-5 border border-slate-800 group text-xs sm:text-sm"
                >
                  <summary className="font-semibold text-white flex items-center justify-between gap-4 cursor-pointer list-none">
                    <span>
                      {bq.qNo} ({bq.marks}M): {bq.question}
                    </span>
                    <ChevronDown className="w-4 h-4 text-emerald-400 transition-transform group-open:rotate-180 shrink-0" />
                  </summary>
                  <div className="mt-3 pt-3 border-t border-slate-800 space-y-1.5 text-slate-300 text-xs">
                    <div>
                      <strong className="text-emerald-300">Model Answer:</strong> {bq.modelAnswer}
                    </div>
                    <div>
                      <strong className="text-amber-300">Marking Scheme:</strong> {bq.markingScheme}
                    </div>
                  </div>
                </details>
              ))}
            </div>

            <div className="w-full overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-800 bg-slate-950/60 text-slate-300 font-semibold">
                    <th className="py-3.5 px-5">Criterion</th>
                    <th className="py-3.5 px-5 text-emerald-300">Exemplary (Full Marks)</th>
                    <th className="py-3.5 px-5 text-sky-300">Proficient</th>
                    <th className="py-3.5 px-5 text-amber-300">Developing (Needs Support)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {chapterData.teacher.masterKeyAndRubric.rubricCriteria.map((rc, i) => (
                    <tr key={i} className="hover:bg-slate-800/40">
                      <td className="py-3.5 px-5 font-semibold text-white">{rc.criterion}</td>
                      <td className="py-3.5 px-5 text-slate-300">{rc.exemplary}</td>
                      <td className="py-3.5 px-5 text-slate-300">{rc.proficient}</td>
                      <td className="py-3.5 px-5 text-slate-300">{rc.developing}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* TEACHER SECTION 7: DIAGNOSTIC CLASSROOM QUIZ & EXIT TICKETS */}
          <section
            id="teacher-sec-diagnostic-quiz"
            className="scroll-mt-32 w-full px-4 sm:px-8 lg:px-12 py-8 sm:py-10 border-b border-slate-800 space-y-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs font-semibold text-emerald-400 flex items-center gap-1.5">
                  <HelpCircle className="w-3.5 h-3.5" />
                  <span>SECTION 7 · Diagnostic Classroom Quiz &amp; Exit Tickets</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-display font-bold text-white mt-0.5">
                  5-Minute Formative Check &amp; Reflective Exit Prompts
                </h2>
              </div>

              <div className="px-4 py-2 rounded-xl bg-emerald-500/15 border border-emerald-400/40 text-xs font-bold text-emerald-300 tabular-nums">
                Class Check: {liveDiagScore.correct} / {liveDiagScore.total}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-display font-bold text-white">
                    Rapid 5-Question Diagnostic MCQs
                  </h3>
                  <button
                    type="button"
                    onClick={() => setDiagRevealed((prev) => !prev)}
                    className="text-xs font-semibold text-amber-300 hover:text-amber-200 cursor-pointer"
                  >
                    {diagRevealed ? 'Hide Answers' : 'Reveal Key'}
                  </button>
                </div>
                {chapterData.teacher.diagnosticAndExitTickets.rapidMcqs.map((dq, qIdx) => {
                  const picked = diagAnswers[qIdx];
                  return (
                    <div key={qIdx} className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2 text-xs">
                      <div className="font-semibold text-white">
                        D{qIdx + 1}: {dq.q}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                        {dq.options.map((opt, oIdx) => {
                          const isPicked = picked === oIdx;
                          const isRight = oIdx === dq.answer;
                          let cls = 'bg-slate-950 border-slate-800 text-slate-300';
                          if (diagRevealed || typeof picked === 'number') {
                            if (isRight) cls = 'bg-emerald-950/60 border-emerald-500/50 text-emerald-200 font-bold';
                            else if (isPicked && !isRight) cls = 'bg-rose-950/60 border-rose-500/50 text-rose-200';
                          }
                          return (
                            <button
                              key={oIdx}
                              type="button"
                              onClick={() => setDiagAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))}
                              className={`p-2.5 rounded-lg border text-left cursor-pointer ${cls}`}
                            >
                              {String.fromCharCode(65 + oIdx)}. {opt}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="space-y-3">
                <h3 className="text-sm font-display font-bold text-white">
                  Reflective Exit-Ticket Questions (Last 2 Minutes)
                </h3>
                <div className="space-y-3 text-xs">
                  {chapterData.teacher.diagnosticAndExitTickets.exitTickets.map((et, i) => (
                    <div key={i} className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-1.5">
                      <div className="font-bold text-amber-300">Exit Ticket {i + 1}</div>
                      <div className="text-white font-medium">{et.prompt}</div>
                      <div className="text-emerald-300">Expected Insight: {et.expectedInsight}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* TEACHER SECTION 8: REMEDIAL SUPPORT & DOUBT RESOLUTION */}
          <section
            id="teacher-sec-remedial-support"
            className="scroll-mt-32 w-full px-4 sm:px-8 lg:px-12 py-8 sm:py-12 pb-24 space-y-6"
          >
            <div>
              <div className="text-xs font-semibold text-emerald-400 flex items-center gap-1.5">
                <LifeBuoy className="w-3.5 h-3.5" />
                <span>SECTION 8 · Remedial Support &amp; Doubt Resolution</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-display font-bold text-white mt-0.5">
                Targeted Remediation Strategies &amp; Instant Classroom Doubt Guidance
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              {chapterData.teacher.remedialSupport.strategies.map((st, i) => (
                <div key={i} className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
                  <div className="font-bold text-rose-300">Gap: {st.targetGap}</div>
                  <div className="text-slate-200 leading-relaxed">
                    <strong>Intervention:</strong> {st.intervention}
                  </div>
                  <div className="text-emerald-300 leading-relaxed">
                    <strong>Quick Check:</strong> {st.quickPractice}
                  </div>
                </div>
              ))}
            </div>

            <div className="w-full space-y-3">
              <h3 className="text-sm font-display font-bold text-white">
                Instant Teacher Doubt Guidance for {chapterData.chapterTitle}
              </h3>
              <textarea
                rows={2}
                value={teacherDoubtQuery}
                onChange={(e) => setTeacherDoubtQuery(e.target.value)}
                placeholder="Enter a student question raised in class to fetch aligned explanation & misconception cue..."
                className="w-full p-4 rounded-2xl bg-slate-900 border border-slate-800 text-white text-xs sm:text-sm focus:outline-none focus:border-emerald-400"
              />
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setTeacherDoubtAnswer(searchChapterForDoubt(teacherDoubtQuery, true))}
                  className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Get Classroom Doubt Guidance</span>
                </button>
                {onOpenFullSnapSolve && (
                  <button
                    type="button"
                    onClick={onOpenFullSnapSolve}
                    className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-100 font-semibold text-xs cursor-pointer whitespace-nowrap"
                  >
                    Open Camera / PDF SnapSolve
                  </button>
                )}
              </div>
              {teacherDoubtAnswer && (
                <div className="p-5 rounded-2xl bg-slate-900 border border-emerald-500/30 text-xs sm:text-sm text-slate-200 leading-relaxed whitespace-pre-line">
                  {teacherDoubtAnswer}
                </div>
              )}
            </div>
          </section>
        </>
      )}
    </div>
  );
};
