import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  History,
  Sparkles,
  Trophy,
} from 'lucide-react';
import type { ClassLevel, EducationBoard, InstructionMedium } from '../../types';
import type {
  ActivityEvaluationResult,
  DailyActivityAttemptRecord,
  DailyActivityItem,
  StudentDailyActivitySet,
} from '../../types/dailyActivity';
import {
  loadMasterActivityBank,
  loadStudentDailyActivityHistory,
  loadStudentDailyActivitySet,
  saveStudentDailyActivityAttempt,
  saveStudentDailyActivitySet,
} from '../../services/dailyActivityFirestoreService';
import {
  evaluateActivityAnswer,
  generateDaily20Set,
  getLocalDateKey,
} from '../../utils/dailyActivityEngine';
import { InteractiveActivityRenderer } from './InteractiveActivityRenderer';

interface DailyActivityZoneStudentViewProps {
  studentId: string;
  studentName: string;
  board: EducationBoard;
  classLevel: ClassLevel;
  medium: InstructionMedium;
  streakDays: number;
  totalPoints: number;
  onAwardCompletion: (starsEarned: number, isCorrect: boolean, activityTitle: string) => void;
  onBack: () => void;
}

export const DailyActivityZoneStudentView: React.FC<DailyActivityZoneStudentViewProps> = ({
  studentId,
  studentName,
  board,
  classLevel,
  medium,
  streakDays,
  totalPoints,
  onAwardCompletion,
  onBack,
}) => {
  const [activeSubView, setActiveSubView] = useState<'today' | 'history'>('today');
  const [loading, setLoading] = useState(true);
  const [bank, setBank] = useState<DailyActivityItem[]>([]);
  const [dailySet, setDailySet] = useState<StudentDailyActivitySet | null>(null);
  const [history, setHistory] = useState<DailyActivityAttemptRecord[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [lastEvalMap, setLastEvalMap] = useState<Record<string, ActivityEvaluationResult>>({});

  const dateKey = getLocalDateKey();

  useEffect(() => {
    let cancelled = false;
    async function initDailyZone() {
      setLoading(true);
      try {
        const [loadedBank, loadedHistory, existingSet] = await Promise.all([
          loadMasterActivityBank(false),
          loadStudentDailyActivityHistory(studentId),
          loadStudentDailyActivitySet(studentId, dateKey),
        ]);
        if (cancelled) return;

        setBank(loadedBank);
        setHistory(loadedHistory);

        const bankMap = new Map(loadedBank.map((i) => [i.id, i]));
        const needsRegen =
          !existingSet ||
          existingSet.board !== board ||
          existingSet.classLevel !== classLevel ||
          existingSet.activityIds.length === 0 ||
          existingSet.activityIds.some((id) => !bankMap.has(id));

        if (!needsRegen && existingSet) {
          setDailySet(existingSet);
          // Focus on first uncompleted activity
          const firstOpen = existingSet.activityIds.findIndex(
            (id) => !existingSet.completedIds.includes(id)
          );
          setActiveIndex(firstOpen >= 0 ? firstOpen : 0);
        } else {
          // Exclude recently completed IDs from history (last 7 days / 60 entries)
          const recentIds = loadedHistory.slice(0, 60).map((h) => h.activityId);
          const generated = generateDaily20Set({
            studentId,
            dateKey,
            board,
            classLevel,
            medium,
            bank: loadedBank,
            recentlyCompletedIds: recentIds,
            targetCount: 20,
          });
          setDailySet(generated);
          setActiveIndex(0);
          await saveStudentDailyActivitySet(generated);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    initDailyZone();
    return () => {
      cancelled = true;
    };
  }, [studentId, dateKey, board, classLevel, medium]);

  const activitiesForToday = useMemo(() => {
    if (!dailySet) return [];
    const byId = new Map(bank.map((i) => [i.id, i]));
    return dailySet.activityIds
      .map((id) => byId.get(id))
      .filter((x): x is DailyActivityItem => Boolean(x));
  }, [dailySet, bank]);

  const currentActivity = activitiesForToday[activeIndex] || null;

  const existingSubmittedForCurrent: ActivityEvaluationResult | null = useMemo(() => {
    if (!currentActivity || !dailySet) return null;
    if (lastEvalMap[currentActivity.id]) return lastEvalMap[currentActivity.id];
    const stored = dailySet.resultsMap?.[currentActivity.id];
    if (!stored) return null;
    return {
      isCorrect: stored.isCorrect,
      earnedStars: stored.starsEarned,
      feedback: stored.isCorrect
        ? `Completed! +${stored.starsEarned} Stars earned.`
        : 'Attempt recorded — review the solution below.',
      normalizedUserSummary: stored.userAnswerSummary,
    };
  }, [currentActivity, dailySet, lastEvalMap]);

  const handleSubmitResponse = async (userResponse: unknown) => {
    if (!currentActivity || !dailySet) return;
    if (dailySet.completedIds.includes(currentActivity.id)) return;

    const evalRes = evaluateActivityAnswer(currentActivity, userResponse);
    setLastEvalMap((prev) => ({ ...prev, [currentActivity.id]: evalRes }));

    const nowIso = new Date().toISOString();
    const updatedSet: StudentDailyActivitySet = {
      ...dailySet,
      completedIds: [...dailySet.completedIds, currentActivity.id],
      resultsMap: {
        ...(dailySet.resultsMap || {}),
        [currentActivity.id]: {
          activityId: currentActivity.id,
          isCorrect: evalRes.isCorrect,
          starsEarned: evalRes.earnedStars,
          completedAt: nowIso,
          userAnswerSummary: evalRes.normalizedUserSummary,
        },
      },
      starsEarned: dailySet.starsEarned + evalRes.earnedStars,
      updatedAt: nowIso,
    };

    const attemptRecord: DailyActivityAttemptRecord = {
      id: `daz_att_${studentId}_${dateKey}_${currentActivity.id}`,
      activityId: currentActivity.id,
      studentId,
      dateKey,
      subject: currentActivity.subject,
      difficulty: currentActivity.difficulty,
      activityType: currentActivity.activityType,
      isCorrect: evalRes.isCorrect,
      starsEarned: evalRes.earnedStars,
      attemptsTaken: 1,
      completedAt: nowIso,
    };

    setDailySet(updatedSet);
    setHistory((prev) => [attemptRecord, ...prev]);

    onAwardCompletion(evalRes.earnedStars, evalRes.isCorrect, currentActivity.title);

    await Promise.all([
      saveStudentDailyActivitySet(updatedSet),
      saveStudentDailyActivityAttempt(attemptRecord),
    ]);
  };

  const completedCount = dailySet?.completedIds.length || 0;
  const totalCount = activitiesForToday.length || 20;
  const progressPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <div className="max-w-6xl mx-auto px-3 sm:px-6 py-5 space-y-5">
      {/* Top Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white rounded-2xl p-3.5 sm:px-5 border border-slate-200 shadow-2xs">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-xs sm:text-sm cursor-pointer whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Student Dashboard</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveSubView('today')}
            className={`min-h-[40px] px-4 py-2 rounded-xl text-xs font-black cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
              activeSubView === 'today'
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            Today&apos;s 20 Activities
          </button>
          <button
            type="button"
            onClick={() => setActiveSubView('history')}
            className={`min-h-[40px] px-4 py-2 rounded-xl text-xs font-black inline-flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
              activeSubView === 'history'
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <History className="w-3.5 h-3.5" />
            <span>History ({history.length})</span>
          </button>
        </div>
      </div>

      {/* Hero Header Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-[#0f296b] via-[#1d4ed8] to-[#0284c7] text-white p-5 sm:p-6 shadow-md space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-extrabold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4" />
              <span>DAILY ACTIVITY ZONE &middot; {dateKey}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-display font-black tracking-tight">
              DAILY ACTIVITY ZONE
            </h1>
            <p className="text-xs sm:text-sm text-sky-100 font-medium">
              {studentName} &middot; {board} Board &middot; {classLevel} &middot; {medium} Medium &middot; 20 Mixed Interactive Tasks
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2.5 shrink-0">
            <div className="rounded-2xl bg-white/15 border border-white/20 px-3.5 py-2.5 text-center">
              <div className="text-[11px] font-bold text-sky-100">Completed</div>
              <div className="text-lg sm:text-xl font-black tabular-nums">
                {completedCount}/{totalCount}
              </div>
            </div>
            <div className="rounded-2xl bg-white/15 border border-white/20 px-3.5 py-2.5 text-center">
              <div className="text-[11px] font-bold text-sky-100">Today Stars</div>
              <div className="text-lg sm:text-xl font-black text-amber-300 tabular-nums">
                +{dailySet?.starsEarned || 0}
              </div>
            </div>
            <div className="rounded-2xl bg-white/15 border border-white/20 px-3.5 py-2.5 text-center">
              <div className="text-[11px] font-bold text-sky-100">Streak / XP</div>
              <div className="text-lg sm:text-xl font-black tabular-nums">
                {streakDays}d &middot; {totalPoints}
              </div>
            </div>
          </div>
        </div>

        {/* Daily Progress Bar */}
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center justify-between text-xs font-bold text-sky-100">
            <span>Daily Challenge Progress ({progressPct}%)</span>
            {dailySet?.difficultySummary && (
              <span className="tabular-nums">
                Mix: {dailySet.difficultySummary.Easy} Easy &middot; {dailySet.difficultySummary.Medium} Medium &middot;{' '}
                {dailySet.difficultySummary.Challenging} Challenging
              </span>
            )}
          </div>
          <div className="h-2.5 rounded-full bg-white/20 overflow-hidden">
            <div
              className="h-full rounded-full bg-amber-300 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>

      {loading ? (
        <div className="rounded-3xl bg-white border border-slate-200 p-10 text-center text-sm font-bold text-slate-600">
          Preparing your 20 personalized interactive activities for {dateKey}...
        </div>
      ) : activeSubView === 'history' ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-black text-slate-900">Completed Activity History</h2>
            <span className="text-xs font-bold text-slate-500 tabular-nums">
              {history.length} Recorded Attempt{history.length === 1 ? '' : 's'}
            </span>
          </div>
          {history.length === 0 ? (
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-8 text-center text-sm text-slate-600 font-medium">
              Complete your first interactive activity in Today&apos;s 20 Activities to build your record!
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {history.map((att) => (
                <div
                  key={att.id}
                  className="py-3 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm"
                >
                  <div>
                    <div className="font-black text-slate-900">
                      {att.subject} &middot; {att.activityType.replace(/_/g, ' ')}
                    </div>
                    <div className="text-xs text-slate-500 font-medium">
                      {att.dateKey} &middot; {att.difficulty}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className={`font-black ${
                        att.isCorrect ? 'text-emerald-700' : 'text-amber-700'
                      }`}
                    >
                      {att.isCorrect ? 'Solved' : 'Practiced'}
                    </span>
                    <span className="font-black text-indigo-700 tabular-nums">
                      +{att.starsEarned} ★
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : !currentActivity ? (
        <div className="rounded-3xl bg-white border border-slate-200 p-8 text-center text-sm font-bold text-slate-600">
          No activities matched this board and class filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left: Activity Navigator Strip (1..20) */}
          <div className="lg:col-span-4 bg-white rounded-3xl border border-slate-200 p-4 space-y-4 h-fit">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-black text-slate-900 flex items-center gap-1.5">
                <CalendarDays className="w-4 h-4 text-indigo-600" />
                <span>Today&apos;s 20 Mixed Tasks</span>
              </h2>
              <span className="text-xs font-extrabold text-indigo-700 tabular-nums">
                #{activeIndex + 1} of {totalCount}
              </span>
            </div>

            <div className="grid grid-cols-5 gap-2">
              {activitiesForToday.map((item, idx) => {
                const done = dailySet?.completedIds.includes(item.id);
                const result = dailySet?.resultsMap?.[item.id];
                const isCur = idx === activeIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    title={`${item.subject}: ${item.title}`}
                    className={`min-h-[42px] rounded-xl font-black text-xs border-2 transition-all cursor-pointer tabular-nums flex flex-col items-center justify-center ${
                      isCur
                        ? 'bg-indigo-600 text-white border-indigo-800 shadow-xs'
                        : done
                          ? result?.isCorrect
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-400'
                            : 'bg-amber-50 text-amber-800 border-amber-400'
                          : 'bg-slate-50 hover:bg-indigo-50 text-slate-800 border-slate-200'
                    }`}
                  >
                    <span>{idx + 1}</span>
                    {done && <CheckCircle2 className="w-3 h-3 mt-0.5" />}
                  </button>
                );
              })}
            </div>

            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3 text-xs space-y-1">
              <div className="font-black text-slate-800">Active Activity Slot #{activeIndex + 1}</div>
              <div className="text-slate-600 font-medium">
                {currentActivity.subject} &middot; {currentActivity.domainGroup}
              </div>
              <div className="text-slate-500">
                Auto-refreshes daily at midnight for your active class.
              </div>
            </div>

            {completedCount === totalCount && totalCount > 0 && (
              <div className="rounded-2xl bg-emerald-50 border border-emerald-300 p-3.5 text-emerald-950 space-y-1">
                <div className="font-black text-xs flex items-center gap-1.5">
                  <Trophy className="w-4 h-4 text-emerald-600" />
                  <span>All 20 Daily Activities Completed!</span>
                </div>
                <p className="text-xs font-medium">
                  Amazing consistency! Come back tomorrow for 20 fresh mixed activities.
                </p>
              </div>
            )}
          </div>

          {/* Right: Interactive Activity Stage */}
          <div className="lg:col-span-8 bg-slate-50 rounded-3xl border border-slate-200 p-4 sm:p-6 space-y-5">
            <InteractiveActivityRenderer
              activity={currentActivity}
              submittedResult={existingSubmittedForCurrent}
              onSubmitAnswer={handleSubmitResponse}
            />

            {/* Previous / Next Navigation */}
            <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-200">
              <button
                type="button"
                disabled={activeIndex === 0}
                onClick={() => setActiveIndex((i) => Math.max(0, i - 1))}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-white border border-slate-300 text-slate-800 font-black text-xs inline-flex items-center gap-1.5 disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Previous</span>
              </button>

              <button
                type="button"
                disabled={activeIndex >= activitiesForToday.length - 1}
                onClick={() =>
                  setActiveIndex((i) => Math.min(activitiesForToday.length - 1, i + 1))
                }
                className="min-h-[42px] px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-black text-xs inline-flex items-center gap-1.5 disabled:opacity-40 cursor-pointer"
              >
                <span>Next Activity</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
