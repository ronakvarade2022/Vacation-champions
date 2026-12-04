import React, { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Calendar,
  CheckCircle2,
  Download,
  Eraser,
  FileText,
  Gamepad2,
  Grid,
  Megaphone,
  PenTool,
  Plus,
  Printer,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { ClassLevel, EducationBoard, SubjectName } from '../../types';
import { getEffectiveSyllabusForConsumer } from '../../services/centralSyllabusService';
import { StudyLibrarySpecialHubs } from '../StudyLibrarySpecialHubs';

interface TeacherTeachingStudioPanelProps {
  teacherId: string;
  teacherName: string;
  board: EducationBoard;
  classLevel: ClassLevel;
  division: string;
  availableSubjects: SubjectName[];
  onNavigateTab: (
    tab: string,
    subjectParam?: SubjectName,
    levelParam?: any,
    subSectionParam?: string
  ) => void;
}

interface TimetableSlot {
  id: string;
  period: string;
  time: string;
  className: string;
  subject: string;
  topic: string;
}

interface DiaryEntry {
  id: string;
  date: string;
  classLabel: string;
  subject: string;
  notes: string;
  followUp: string;
}

interface ClassAnnouncement {
  id: string;
  board: EducationBoard;
  classLevel: ClassLevel;
  division: string;
  title: string;
  message: string;
  createdAt: string;
}

type BoardTheme = 'green' | 'slate' | 'white';

export const TeacherTeachingStudioPanel: React.FC<TeacherTeachingStudioPanelProps> = ({
  teacherId,
  teacherName,
  board,
  classLevel,
  division,
  availableSubjects,
  onNavigateTab,
}) => {
  const [activeSubject, setActiveSubject] = useState<SubjectName>(
    availableSubjects[0] || 'Mathematics'
  );
  const [teacherResourceHubMode, setTeacherResourceHubMode] = useState<
    'none' | 'math_hub' | 'science_diagrams' | 'english_grammar'
  >('none');
  const [teacherMedium, setTeacherMedium] = useState<'English' | 'Marathi' | 'Hindi'>('English');

  useEffect(() => {
    if (!availableSubjects.includes(activeSubject) && availableSubjects.length > 0) {
      setActiveSubject(availableSubjects[0]);
    }
  }, [availableSubjects, activeSubject]);

  const verifiedChapters = React.useMemo(() => {
    const resolved = getEffectiveSyllabusForConsumer({
      board,
      classLevel,
      subject: activeSubject,
      useVerifiedPipelineOverride: true,
    });
    if (resolved.mode === 'central_verified') {
      return resolved.structuredChapters.map((c) => c.chapterTitle);
    }
    return [];
  }, [board, classLevel, activeSubject]);

  // 1. Interactive Digital Blackboard Canvas
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);
  const [boardTheme, setBoardTheme] = useState<BoardTheme>('green');
  const [penColor, setPenColor] = useState<string>('#ffffff');
  const [strokeWidth, setStrokeWidth] = useState<number>(3);
  const [isEraser, setIsEraser] = useState<boolean>(false);
  const [showGridOverlay, setShowGridOverlay] = useState<boolean>(false);

  const getThemeBg = (theme: BoardTheme) =>
    theme === 'green' ? '#123828' : theme === 'slate' ? '#0f172a' : '#ffffff';

  const initOrClearCanvas = (theme: BoardTheme) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = getThemeBg(theme);
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  };

  useEffect(() => {
    initOrClearCanvas(boardTheme);
    if (boardTheme === 'white' && penColor === '#ffffff') {
      setPenColor('#0f172a');
    } else if (boardTheme !== 'white' && penColor === '#0f172a') {
      setPenColor('#ffffff');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [boardTheme]);

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    isDrawingRef.current = true;
    lastPointRef.current = getCanvasPoint(e);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || !lastPointRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const pt = getCanvasPoint(e);
    ctx.beginPath();
    ctx.moveTo(lastPointRef.current.x, lastPointRef.current.y);
    ctx.lineTo(pt.x, pt.y);
    ctx.strokeStyle = isEraser ? getThemeBg(boardTheme) : penColor;
    ctx.lineWidth = isEraser ? strokeWidth * 4 : strokeWidth;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
    lastPointRef.current = pt;
  };

  const handlePointerUp = () => {
    isDrawingRef.current = false;
    lastPointRef.current = null;
  };

  const handleDownloadBoardPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `blackboard_${classLevel.replace(/\s+/g, '_')}_${activeSubject.replace(/\s+/g, '_')}.png`;
    a.click();
  };

  // 2. Today's Editable Timetable
  const timetableKey = `msz_teacher_timetable_v1_${teacherId}`;
  const [timetable, setTimetable] = useState<TimetableSlot[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const raw = localStorage.getItem(timetableKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // fallback
    }
    return [
      { id: 'p1', period: 'Period 1', time: '08:30 – 09:10', className: `${classLevel} (${division})`, subject: availableSubjects[0] || 'Mathematics', topic: verifiedChapters[0] || 'Core Concept Warm-Up' },
      { id: 'p2', period: 'Period 2', time: '09:15 – 09:55', className: `${classLevel} (${division})`, subject: availableSubjects[1] || 'English', topic: 'Reading & Grammar Drill' },
      { id: 'p3', period: 'Period 3', time: '10:15 – 10:55', className: `${classLevel} (${division})`, subject: availableSubjects[2] || 'Science', topic: 'Diagram & Observation Check' },
    ];
  });

  const [newPeriod, setNewPeriod] = useState('');
  const [newTime, setNewTime] = useState('');
  const [newTopic, setNewTopic] = useState('');

  const persistTimetable = (next: TimetableSlot[]) => {
    setTimetable(next);
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(timetableKey, JSON.stringify(next));
      } catch {
        // Ignore
      }
    }
  };

  // 3. Teacher Diary
  const diaryKey = `msz_teacher_diary_v1_${teacherId}`;
  const [diaryEntries, setDiaryEntries] = useState<DiaryEntry[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const raw = localStorage.getItem(diaryKey);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [diaryDate, setDiaryDate] = useState(new Date().toISOString().slice(0, 10));
  const [diaryNotes, setDiaryNotes] = useState('');
  const [diaryFollowUp, setDiaryFollowUp] = useState('');

  const handleSaveDiary = (e: React.FormEvent) => {
    e.preventDefault();
    if (!diaryNotes.trim()) return;
    const next: DiaryEntry[] = [
      {
        id: `diary_${Date.now().toString(36)}`,
        date: diaryDate,
        classLabel: `${board} · ${classLevel} (${division})`,
        subject: activeSubject,
        notes: diaryNotes.trim(),
        followUp: diaryFollowUp.trim(),
      },
      ...diaryEntries,
    ];
    setDiaryEntries(next);
    setDiaryNotes('');
    setDiaryFollowUp('');
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(diaryKey, JSON.stringify(next));
      } catch {
        // Ignore
      }
    }
  };

  // 4. Class Announcements
  const annKey = 'msz_teacher_class_announcements_v1';
  const [announcements, setAnnouncements] = useState<ClassAnnouncement[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const raw = localStorage.getItem(annKey);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [annTitle, setAnnTitle] = useState('');
  const [annMessage, setAnnMessage] = useState('');

  const handlePostAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!annTitle.trim() || !annMessage.trim()) return;
    const next: ClassAnnouncement[] = [
      {
        id: `ann_${Date.now().toString(36)}`,
        board,
        classLevel,
        division,
        title: annTitle.trim(),
        message: annMessage.trim(),
        createdAt: new Date().toLocaleDateString('en-IN'),
      },
      ...announcements,
    ];
    setAnnouncements(next);
    setAnnTitle('');
    setAnnMessage('');
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(annKey, JSON.stringify(next));
      } catch {
        // Ignore
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Assigned Class & Subject Quick Switcher + Resource Launchers */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-teal-100 text-teal-900 border border-teal-200">
              Daily Teaching Studio
            </span>
            <h2 className="text-lg sm:text-xl font-black text-slate-900 mt-1">
              {board} · {classLevel} ({division}) — {teacherName}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                onNavigateTab('study-materials', activeSubject, undefined, 'master_chapter_teacher')
              }
              className="px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Master Teaching View (8-in-1)</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('subject-improvement', activeSubject)}
              className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Subject Improvement</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('study-materials', activeSubject)}
              className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-black inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Notes &amp; Slides</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('educational-games', activeSubject)}
              className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Gamepad2 className="w-3.5 h-3.5" />
              <span>Class Games</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('printable-centre', activeSubject)}
              className="px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>A4 Printables</span>
            </button>
          </div>
        </div>

        {/* Assigned Subjects Selector */}
        <div className="space-y-2">
          <div className="text-xs font-black text-slate-700">Assigned Subjects for {classLevel}:</div>
          <div className="flex flex-wrap gap-2">
            {availableSubjects.map((subj) => (
              <button
                key={subj}
                type="button"
                onClick={() => setActiveSubject(subj)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-black border cursor-pointer transition-colors ${
                  activeSubject === subj
                    ? 'bg-[#0f2447] text-white border-slate-900'
                    : 'bg-slate-50 hover:bg-slate-100 text-slate-800 border-slate-200'
                }`}
              >
                {subj}
              </button>
            ))}
          </div>
          {verifiedChapters.length === 0 ? (
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs font-bold text-amber-950">
              [PENDING VERIFICATION] — Verified chapter list for {board} · {classLevel} · {activeSubject} is awaiting syllabus approval. Blackboard, Timetable, Diary &amp; Announcements remain fully active.
            </div>
          ) : (
            <div className="text-xs text-slate-600 font-semibold">
              Verified Syllabus Ready ({verifiedChapters.length} chapters):{' '}
              <span className="text-slate-900 font-bold">{verifiedChapters.slice(0, 3).join(' · ')}</span>
              {verifiedChapters.length > 3 ? ` +${verifiedChapters.length - 3} more` : ''}
            </div>
          )}
        </div>

        {/* Teacher Class-Wise Teaching Materials & Practical Lab Bar */}
        <div className="pt-3 border-t border-slate-100 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-xs font-black text-slate-800">
                Class-Wise Teaching Materials &amp; Practical Lab ({board} · {classLevel}):
              </span>
              <p className="text-[11px] text-slate-500 font-medium">
                Access shared student lessons with Teacher Classroom Tips, Lab Supervision Notes &amp; Medium Narration.
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-bold text-slate-500">Medium:</span>
              {(['English', 'Marathi', 'Hindi'] as const).map((med) => (
                <button
                  key={med}
                  type="button"
                  onClick={() => setTeacherMedium(med)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-black border cursor-pointer ${
                    teacherMedium === med
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {med}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() =>
                setTeacherResourceHubMode((prev) => (prev === 'math_hub' ? 'none' : 'math_hub'))
              }
              className={`px-3 py-1.5 rounded-xl text-xs font-black border cursor-pointer ${
                teacherResourceHubMode === 'math_hub'
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-indigo-50 text-indigo-950 border-indigo-200 hover:bg-indigo-100'
              }`}
            >
              Math Library (Tables 1–200, Roots 1–100 &amp; Formulas)
            </button>
            <button
              type="button"
              onClick={() =>
                setTeacherResourceHubMode((prev) =>
                  prev === 'science_diagrams' ? 'none' : 'science_diagrams'
                )
              }
              className={`px-3 py-1.5 rounded-xl text-xs font-black border cursor-pointer ${
                teacherResourceHubMode === 'science_diagrams'
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-emerald-50 text-emerald-950 border-emerald-200 hover:bg-emerald-100'
              }`}
            >
              Science &amp; EVS + Practical Lab (Classes 8–10)
            </button>
            <button
              type="button"
              onClick={() =>
                setTeacherResourceHubMode((prev) =>
                  prev === 'english_grammar' ? 'none' : 'english_grammar'
                )
              }
              className={`px-3 py-1.5 rounded-xl text-xs font-black border cursor-pointer ${
                teacherResourceHubMode === 'english_grammar'
                  ? 'bg-purple-600 text-white border-purple-600'
                  : 'bg-purple-50 text-purple-950 border-purple-200 hover:bg-purple-100'
              }`}
            >
              Grammar Series &amp; Hindi/Marathi Poetry Hub
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('grammar-centre')}
              className="px-3 py-1.5 rounded-xl text-xs font-black bg-slate-100 hover:bg-slate-200 text-slate-900 border border-slate-300 cursor-pointer"
            >
              Full Grammar Centre (17 Topics)
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('essay-writing-centre')}
              className="px-3 py-1.5 rounded-xl text-xs font-black bg-slate-100 hover:bg-slate-200 text-slate-900 border border-slate-300 cursor-pointer"
            >
              Essay &amp; Writing Series (14 Formats)
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('math-formula-library')}
              className="px-3 py-1.5 rounded-xl text-xs font-black bg-slate-100 hover:bg-slate-200 text-slate-900 border border-slate-300 cursor-pointer"
            >
              Full Math Library View
            </button>
          </div>

          {teacherResourceHubMode !== 'none' && (
            <div className="pt-2">
              <StudyLibrarySpecialHubs
                mode={teacherResourceHubMode}
                selectedBoard={board}
                selectedClass={classLevel}
                selectedMedium={teacherMedium}
                isTeacherMode={true}
                onNavigateTab={(tab) => onNavigateTab(tab)}
              />
            </div>
          )}
        </div>
      </div>

      {/* Interactive Digital Blackboard Canvas */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
              <PenTool className="w-5 h-5 text-emerald-700" />
              <span>Interactive Digital Blackboard &amp; Whiteboard</span>
            </h3>
            <p className="text-xs text-slate-500 font-medium">
              Draw live diagrams, math derivations, or key spellings in class with stylus, mouse, or touch.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(['green', 'slate', 'white'] as BoardTheme[]).map((theme) => (
              <button
                key={theme}
                type="button"
                onClick={() => setBoardTheme(theme)}
                className={`px-2.5 py-1.5 rounded-xl text-[11px] font-black border cursor-pointer ${
                  boardTheme === theme
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-slate-100 text-slate-800 border-slate-200'
                }`}
              >
                {theme === 'green' ? 'Green Chalkboard' : theme === 'slate' ? 'Dark Slate' : 'Whiteboard'}
              </button>
            ))}

            <button
              type="button"
              onClick={() => setShowGridOverlay((prev) => !prev)}
              className={`px-2.5 py-1.5 rounded-xl text-[11px] font-black border inline-flex items-center gap-1 cursor-pointer ${
                showGridOverlay
                  ? 'bg-sky-100 text-sky-900 border-sky-300'
                  : 'bg-slate-100 text-slate-800 border-slate-200'
              }`}
            >
              <Grid className="w-3.5 h-3.5" />
              <span>Grid</span>
            </button>

            <button
              type="button"
              onClick={() => initOrClearCanvas(boardTheme)}
              className="px-2.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-200 text-[11px] font-black inline-flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Clear</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadBoardPng}
              className="px-3 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-[11px] font-black inline-flex items-center gap-1 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Save PNG</span>
            </button>
          </div>
        </div>

        {/* Pen & Eraser Toolbar */}
        <div className="flex flex-wrap items-center gap-3 bg-slate-50 px-3.5 py-2.5 rounded-2xl border border-slate-200">
          <span className="text-[11px] font-black text-slate-700">Chalk / Marker:</span>
          {[
            { color: '#ffffff', label: 'White' },
            { color: '#fde047', label: 'Yellow' },
            { color: '#38bdf8', label: 'Sky' },
            { color: '#4ade80', label: 'Green' },
            { color: '#fb7185', label: 'Coral' },
            { color: '#0f172a', label: 'Black' },
          ].map((c) => (
            <button
              key={c.color}
              type="button"
              aria-label={c.label}
              onClick={() => {
                setIsEraser(false);
                setPenColor(c.color);
              }}
              className={`w-6 h-6 rounded-full border-2 cursor-pointer transition-transform ${
                !isEraser && penColor === c.color ? 'scale-115 border-amber-500 ring-2 ring-amber-300' : 'border-slate-300'
              }`}
              style={{ backgroundColor: c.color }}
            />
          ))}

          <div className="h-4 w-px bg-slate-300 mx-1" />

          {[2, 4, 8].map((sz) => (
            <button
              key={sz}
              type="button"
              onClick={() => {
                setIsEraser(false);
                setStrokeWidth(sz);
              }}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-black border cursor-pointer ${
                !isEraser && strokeWidth === sz
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-700 border-slate-200'
              }`}
            >
              {sz === 2 ? 'Fine' : sz === 4 ? 'Medium' : 'Bold'}
            </button>
          ))}

          <button
            type="button"
            onClick={() => setIsEraser((prev) => !prev)}
            className={`px-3 py-1 rounded-lg text-[11px] font-black border inline-flex items-center gap-1 cursor-pointer ${
              isEraser
                ? 'bg-amber-400 text-slate-950 border-amber-500'
                : 'bg-white text-slate-700 border-slate-200'
            }`}
          >
            <Eraser className="w-3.5 h-3.5" />
            <span>Eraser</span>
          </button>
        </div>

        <div className="relative rounded-2xl overflow-hidden border-4 border-amber-800/80 shadow-inner">
          {showGridOverlay && (
            <div
              className="pointer-events-none absolute inset-0 opacity-20"
              style={{
                backgroundImage:
                  'linear-gradient(to right, #94a3b8 1px, transparent 1px), linear-gradient(to bottom, #94a3b8 1px, transparent 1px)',
                backgroundSize: '32px 32px',
              }}
            />
          )}
          <canvas
            ref={canvasRef}
            width={1100}
            height={420}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="w-full h-72 sm:h-96 touch-none cursor-crosshair block"
          />
        </div>
      </div>

      {/* Row: Timetable + Teacher Diary + Class Announcements */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Today's Timetable */}
        <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-xs space-y-3">
          <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
            <Calendar className="w-4 h-4 text-sky-700" />
            <span>Today&apos;s Teaching Timetable</span>
          </h3>

          <div className="space-y-2 max-h-64 overflow-y-auto">
            {timetable.map((slot) => (
              <div
                key={slot.id}
                className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs flex items-start justify-between gap-2"
              >
                <div>
                  <div className="font-black text-slate-900">
                    {slot.period} · {slot.time}
                  </div>
                  <div className="text-[11px] font-bold text-teal-800">
                    {slot.className} — {slot.subject}
                  </div>
                  <div className="text-[11px] text-slate-600">{slot.topic}</div>
                </div>
                <button
                  type="button"
                  onClick={() => persistTimetable(timetable.filter((t) => t.id !== slot.id))}
                  className="text-slate-400 hover:text-rose-600 cursor-pointer p-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-100 text-xs">
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={newPeriod}
                onChange={(e) => setNewPeriod(e.target.value)}
                placeholder="Period 4"
                className="px-2.5 py-1.5 rounded-lg border border-slate-200 font-semibold"
              />
              <input
                type="text"
                value={newTime}
                onChange={(e) => setNewTime(e.target.value)}
                placeholder="11:10 – 11:50"
                className="px-2.5 py-1.5 rounded-lg border border-slate-200 font-semibold"
              />
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={newTopic}
                onChange={(e) => setNewTopic(e.target.value)}
                placeholder="Lesson / Chapter topic..."
                className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-200 font-semibold"
              />
              <button
                type="button"
                onClick={() => {
                  if (!newPeriod.trim() || !newTopic.trim()) return;
                  persistTimetable([
                    ...timetable,
                    {
                      id: `slot_${Date.now().toString(36)}`,
                      period: newPeriod.trim(),
                      time: newTime.trim() || 'Scheduled',
                      className: `${classLevel} (${division})`,
                      subject: activeSubject,
                      topic: newTopic.trim(),
                    },
                  ]);
                  setNewPeriod('');
                  setNewTime('');
                  setNewTopic('');
                }}
                className="px-3 py-1.5 rounded-lg bg-slate-900 text-white font-black inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
            </div>
          </div>
        </div>

        {/* Teacher Diary */}
        <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-xs space-y-3">
          <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
            <FileText className="w-4 h-4 text-amber-600" />
            <span>Teacher Daily Diary</span>
          </h3>

          <form onSubmit={handleSaveDiary} className="space-y-2 text-xs">
            <input
              type="date"
              value={diaryDate}
              onChange={(e) => setDiaryDate(e.target.value)}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 font-bold"
            />
            <textarea
              rows={2}
              value={diaryNotes}
              onChange={(e) => setDiaryNotes(e.target.value)}
              placeholder={`Today's ${activeSubject} teaching summary & class response...`}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 font-medium"
            />
            <input
              type="text"
              value={diaryFollowUp}
              onChange={(e) => setDiaryFollowUp(e.target.value)}
              placeholder="Next period follow-up (optional)"
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 font-medium"
            />
            <button
              type="submit"
              className="w-full py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black cursor-pointer inline-flex items-center justify-center gap-1.5"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Save Diary Log</span>
            </button>
          </form>

          <div className="space-y-2 max-h-44 overflow-y-auto pt-1">
            {diaryEntries.length === 0 ? (
              <p className="text-[11px] text-slate-400">No diary entries recorded yet.</p>
            ) : (
              diaryEntries.slice(0, 6).map((d) => (
                <div key={d.id} className="p-2.5 rounded-xl bg-amber-50/70 border border-amber-200 text-xs">
                  <div className="font-black text-slate-900">
                    {d.date} · {d.subject}
                  </div>
                  <p className="text-[11px] text-slate-700 mt-0.5">{d.notes}</p>
                  {d.followUp && (
                    <p className="text-[10px] font-bold text-amber-900 mt-0.5">Next: {d.followUp}</p>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Class Announcements */}
        <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-xs space-y-3">
          <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
            <Megaphone className="w-4 h-4 text-rose-600" />
            <span>Class Announcements ({classLevel})</span>
          </h3>

          <form onSubmit={handlePostAnnouncement} className="space-y-2 text-xs">
            <input
              type="text"
              value={annTitle}
              onChange={(e) => setAnnTitle(e.target.value)}
              placeholder="Announcement title (e.g. Friday Science Activity)"
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 font-bold"
            />
            <textarea
              rows={2}
              value={annMessage}
              onChange={(e) => setAnnMessage(e.target.value)}
              placeholder="Details for students & parents..."
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 font-medium"
            />
            <button
              type="submit"
              className="w-full py-2 rounded-xl bg-[#0f2447] hover:bg-slate-800 text-white font-black cursor-pointer"
            >
              Publish Class Notice
            </button>
          </form>

          <div className="space-y-2 max-h-44 overflow-y-auto pt-1">
            {announcements.length === 0 ? (
              <p className="text-[11px] text-slate-400">No class notices published yet.</p>
            ) : (
              announcements.slice(0, 6).map((a) => (
                <div key={a.id} className="p-2.5 rounded-xl bg-sky-50 border border-sky-200 text-xs flex items-start justify-between gap-2">
                  <div>
                    <div className="font-black text-slate-900">{a.title}</div>
                    <p className="text-[11px] text-slate-700 mt-0.5">{a.message}</p>
                    <div className="text-[10px] text-slate-500 mt-0.5">
                      {a.board} · {a.classLevel} ({a.division}) · {a.createdAt}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const next = announcements.filter((x) => x.id !== a.id);
                      setAnnouncements(next);
                      if (typeof window !== 'undefined') {
                        try {
                          localStorage.setItem(annKey, JSON.stringify(next));
                        } catch {
                          // Ignore
                        }
                      }
                    }}
                    className="text-slate-400 hover:text-rose-600 cursor-pointer p-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
