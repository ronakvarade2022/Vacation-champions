import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookmarkCheck,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Maximize2,
  Minimize2,
  Presentation,
  Sparkles,
  Trophy,
} from 'lucide-react';
import type { ClassLevel, EducationBoard, InstructionMedium } from '../../types';
import type {
  ActivityDifficulty,
  ActivityEvaluationResult,
  DailyActivityItem,
  DailyActivityType,
  TeacherDailyActivitySession,
} from '../../types/dailyActivity';
import {
  loadMasterActivityBank,
  loadTeacherDailyActivitySessions,
  saveTeacherDailyActivitySession,
} from '../../services/dailyActivityFirestoreService';
import { ALL_10_CLASSES, getSubjectsForClass } from '../../data/classCurriculumConfig';
import { evaluateActivityAnswer } from '../../utils/dailyActivityEngine';
import { InteractiveActivityRenderer } from './InteractiveActivityRenderer';

interface DailyActivityZoneTeacherViewProps {
  teacherId: string;
  teacherName: string;
  initialBoard: EducationBoard;
  initialClass: ClassLevel;
  initialMedium: InstructionMedium;
  onBack: () => void;
}

export const DailyActivityZoneTeacherView: React.FC<DailyActivityZoneTeacherViewProps> = ({
  teacherId,
  teacherName,
  initialBoard,
  initialClass,
  initialMedium,
  onBack,
}) => {
  const [bank, setBank] = useState<DailyActivityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [savedSessions, setSavedSessions] = useState<TeacherDailyActivitySession[]>([]);

  // Teacher Filters (Central Master Bank)
  const [boardFilter, setBoardFilter] = useState<EducationBoard>(initialBoard);
  const [classFilter, setClassFilter] = useState<ClassLevel>(initialClass);
  const [mediumFilter, setMediumFilter] = useState<InstructionMedium>(initialMedium);
  const [subjectFilter, setSubjectFilter] = useState<string>('ALL');
  const [difficultyFilter, setDifficultyFilter] = useState<'ALL' | ActivityDifficulty>('ALL');
  const [typeFilter, setTypeFilter] = useState<'ALL' | DailyActivityType>('ALL');

  // Interactive Presentation & Group Challenge Mode
  const [mode, setMode] = useState<'demonstration' | 'group_challenge'>('demonstration');
  const [projectorFullscreen, setProjectorFullscreen] = useState(false);
  const [revealAnswer, setRevealAnswer] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const [classroomEval, setClassroomEval] = useState<ActivityEvaluationResult | null>(null);

  // Group Challenge Scoreboard (strictly teacher session state — never affects students)
  const [teamAScore, setTeamAScore] = useState(0);
  const [teamBScore, setTeamBScore] = useState(0);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const [masterBank, sessions] = await Promise.all([
          loadMasterActivityBank(false),
          loadTeacherDailyActivitySessions(teacherId),
        ]);
        if (!cancelled) {
          setBank(masterBank);
          setSavedSessions(sessions);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [teacherId]);

  const availableSubjects = useMemo(
    () => getSubjectsForClass(classFilter, boardFilter),
    [classFilter, boardFilter]
  );

  const filteredActivities = useMemo(() => {
    return bank.filter((item) => {
      if (item.classLevel !== classFilter) return false;
      const boards = item.applicableBoards?.length ? item.applicableBoards : [item.board];
      if (!boards.includes(boardFilter)) return false;
      const meds = item.applicableMediums?.length ? item.applicableMediums : [item.medium];
      if (!meds.includes(mediumFilter)) return false;
      if (subjectFilter !== 'ALL' && item.subject !== subjectFilter) return false;
      if (difficultyFilter !== 'ALL' && item.difficulty !== difficultyFilter) return false;
      if (typeFilter !== 'ALL' && item.activityType !== typeFilter) return false;
      return true;
    });
  }, [bank, boardFilter, classFilter, mediumFilter, subjectFilter, difficultyFilter, typeFilter]);

  useEffect(() => {
    setActiveIdx(0);
    setRevealAnswer(false);
    setClassroomEval(null);
  }, [boardFilter, classFilter, mediumFilter, subjectFilter, difficultyFilter, typeFilter]);

  const currentActivity = filteredActivities[activeIdx] || null;

  const uniqueActivityTypes = useMemo(
    () => Array.from(new Set(bank.map((b) => b.activityType))).sort(),
    [bank]
  );

  const handleSaveSessionPlaylist = async () => {
    const nowIso = new Date().toISOString();
    const session: TeacherDailyActivitySession = {
      id: `tdaz_${Date.now()}`,
      teacherId,
      title: `${boardFilter} ${classFilter} (${subjectFilter === 'ALL' ? 'Mixed Subjects' : subjectFilter}) — ${mode === 'group_challenge' ? 'Group Challenge' : 'Classroom Demo'}`,
      board: boardFilter,
      classLevel: classFilter,
      medium: mediumFilter,
      subjectFilter,
      activityIds: filteredActivities.slice(0, 20).map((a) => a.id),
      mode,
      teamAScore,
      teamBScore,
      createdAt: nowIso,
      updatedAt: nowIso,
    };
    await saveTeacherDailyActivitySession(session);
    setSavedSessions((prev) => [session, ...prev]);
    setSaveNotice('Classroom session saved to your isolated Teacher Workspace.');
    setTimeout(() => setSaveNotice(null), 3500);
  };

  return (
    <div
      className={`${
        projectorFullscreen
          ? 'fixed inset-0 z-50 bg-slate-950 overflow-y-auto p-4 sm:p-8'
          : 'max-w-7xl mx-auto px-3 sm:px-6 py-5'
      } space-y-5`}
    >
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white rounded-2xl p-3.5 sm:px-5 border border-slate-200 shadow-2xs">
        <button
          type="button"
          onClick={() => {
            if (projectorFullscreen) setProjectorFullscreen(false);
            else onBack();
          }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-xs sm:text-sm cursor-pointer whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{projectorFullscreen ? 'Exit Smartboard Fullscreen' : 'Back to Teacher Dashboard'}</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setMode('demonstration')}
            className={`min-h-[40px] px-4 py-2 rounded-xl text-xs font-black inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ${
              mode === 'demonstration'
                ? 'bg-teal-700 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Presentation className="w-4 h-4" />
            <span>Classroom Demo Mode</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('group_challenge')}
            className={`min-h-[40px] px-4 py-2 rounded-xl text-xs font-black inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ${
              mode === 'group_challenge'
                ? 'bg-amber-500 text-slate-950'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Trophy className="w-4 h-4" />
            <span>Group Challenge Mode</span>
          </button>
          <button
            type="button"
            onClick={() => setProjectorFullscreen((v) => !v)}
            className="min-h-[40px] px-3.5 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200 text-xs font-black inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            {projectorFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            <span>{projectorFullscreen ? 'Standard View' : 'Projector Mode'}</span>
          </button>
        </div>
      </div>

      {/* Header Banner */}
      {!projectorFullscreen && (
        <div className="rounded-3xl bg-gradient-to-r from-[#0b1930] via-[#0f2447] to-slate-900 text-white p-5 sm:p-6 shadow-md border border-slate-700 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-extrabold uppercase tracking-wider text-teal-300 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4" />
              <span>DAILY ACTIVITY ZONE &middot; CENTRAL MASTER BANK</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-display font-black tracking-tight">
              DAILY ACTIVITY ZONE
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 font-medium">
              Educator: {teacherName} &middot; Shared Verified Master Bank ({bank.length} Activities) &middot; Isolated Teacher Classroom Sessions
            </p>
          </div>

          <button
            type="button"
            onClick={handleSaveSessionPlaylist}
            className="min-h-[44px] px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            <BookmarkCheck className="w-4 h-4" />
            <span>Save Classroom Session ({savedSessions.length})</span>
          </button>
        </div>
      )}

      {saveNotice && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-300 px-4 py-2.5 text-xs font-black text-emerald-900">
          {saveNotice}
        </div>
      )}

      {/* Multi-Criteria Filter Strip (Board, Class, Medium, Subject, Difficulty, Activity Type) */}
      {!projectorFullscreen && (
        <div className="bg-white rounded-3xl border border-slate-200 p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          <div>
            <label className="block text-[11px] font-black text-slate-600 mb-1">Board</label>
            <select
              value={boardFilter}
              onChange={(e) => setBoardFilter(e.target.value as EducationBoard)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold bg-white"
            >
              <option value="Maharashtra">Maharashtra</option>
              <option value="CBSE">CBSE</option>
              <option value="ICSE">ICSE</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-black text-slate-600 mb-1">Class</label>
            <select
              value={classFilter}
              onChange={(e) => setClassFilter(e.target.value as ClassLevel)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold bg-white"
            >
              {ALL_10_CLASSES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-black text-slate-600 mb-1">Medium</label>
            <select
              value={mediumFilter}
              onChange={(e) => setMediumFilter(e.target.value as InstructionMedium)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold bg-white"
            >
              <option value="English">English</option>
              <option value="Semi-English">Semi-English</option>
              <option value="Marathi">Marathi</option>
              <option value="Hindi">Hindi</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-black text-slate-600 mb-1">Subject</label>
            <select
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold bg-white"
            >
              <option value="ALL">All Subjects</option>
              {availableSubjects.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-black text-slate-600 mb-1">Difficulty</label>
            <select
              value={difficultyFilter}
              onChange={(e) => setDifficultyFilter(e.target.value as 'ALL' | ActivityDifficulty)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold bg-white"
            >
              <option value="ALL">All Difficulties</option>
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Challenging">Challenging</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-black text-slate-600 mb-1">Activity Type</label>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as 'ALL' | DailyActivityType)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold bg-white"
            >
              <option value="ALL">All Interactive Types</option>
              {uniqueActivityTypes.map((t) => (
                <option key={t} value={t}>
                  {t.replace(/_/g, ' ')}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* Group Challenge Live Classroom Scoreboard */}
      {mode === 'group_challenge' && (
        <div className="rounded-3xl bg-slate-900 text-white p-4 sm:p-5 border border-slate-700 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-2xl bg-sky-900/50 border border-sky-500/40 p-4 flex items-center justify-between gap-3">
            <div>
              <div className="text-xs font-black uppercase text-sky-300">Group / Team A</div>
              <div className="text-3xl font-black tabular-nums">{teamAScore} pts</div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setTeamAScore((s) => s + 10)}
                className="min-h-[42px] px-3.5 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-black text-xs cursor-pointer"
              >
                +10
              </button>
              <button
                type="button"
                onClick={() => setTeamAScore((s) => Math.max(0, s - 5))}
                className="min-h-[42px] px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs cursor-pointer"
              >
                -5
              </button>
            </div>
          </div>

          <div className="rounded-2xl bg-amber-900/40 border border-amber-500/40 p-4 flex items-center justify-between gap-3">
            <div>
              <div className="text-xs font-black uppercase text-amber-300">Group / Team B</div>
              <div className="text-3xl font-black tabular-nums">{teamBScore} pts</div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setTeamBScore((s) => s + 10)}
                className="min-h-[42px] px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs cursor-pointer"
              >
                +10
              </button>
              <button
                type="button"
                onClick={() => setTeamBScore((s) => Math.max(0, s - 5))}
                className="min-h-[42px] px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs cursor-pointer"
              >
                -5
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Classroom Interactive Stage */}
      {loading ? (
        <div className="rounded-3xl bg-white border border-slate-200 p-10 text-center text-sm font-bold text-slate-600">
          Loading Central Master Activity Bank...
        </div>
      ) : !currentActivity ? (
        <div className="rounded-3xl bg-white border border-slate-200 p-8 text-center text-sm font-bold text-slate-600">
          No verified activities match this exact filter combination. Try selecting &ldquo;All Subjects&rdquo; or &ldquo;All Interactive Types&rdquo;.
        </div>
      ) : (
        <div className="bg-slate-50 rounded-3xl border border-slate-200 p-5 sm:p-7 space-y-5">
          {/* Teacher Presenter Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
            <div className="text-xs sm:text-sm font-black text-slate-800 tabular-nums">
              Activity {activeIdx + 1} of {filteredActivities.length} &middot; {boardFilter} &middot; {classFilter}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setRevealAnswer((v) => !v)}
                className={`min-h-[42px] px-4 py-2 rounded-xl font-black text-xs inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ${
                  revealAnswer
                    ? 'bg-sky-700 text-white'
                    : 'bg-white border-2 border-sky-600 text-sky-800 hover:bg-sky-50'
                }`}
              >
                {revealAnswer ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                <span>{revealAnswer ? 'Hide Answer & Solution' : 'Reveal Answer & Solution'}</span>
              </button>
            </div>
          </div>

          <InteractiveActivityRenderer
            activity={currentActivity}
            submittedResult={classroomEval}
            isTeacherMode
            teacherRevealAnswer={revealAnswer}
            largeProjectorMode={projectorFullscreen}
            onSubmitAnswer={(resp) => {
              const res = evaluateActivityAnswer(currentActivity, resp);
              setClassroomEval(res);
            }}
          />

          <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-200">
            <button
              type="button"
              disabled={activeIdx === 0}
              onClick={() => {
                setActiveIdx((i) => Math.max(0, i - 1));
                setRevealAnswer(false);
                setClassroomEval(null);
              }}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-white border border-slate-300 text-slate-800 font-black text-xs inline-flex items-center gap-1.5 disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Previous Activity</span>
            </button>

            <button
              type="button"
              disabled={activeIdx >= filteredActivities.length - 1}
              onClick={() => {
                setActiveIdx((i) => Math.min(filteredActivities.length - 1, i + 1));
                setRevealAnswer(false);
                setClassroomEval(null);
              }}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-black text-xs inline-flex items-center gap-1.5 disabled:opacity-40 cursor-pointer"
            >
              <span>Next Activity</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
