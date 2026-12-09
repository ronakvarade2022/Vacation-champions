import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Trophy,
  Volume2,
  XCircle,
} from 'lucide-react';
import type { KgClassLevel } from '../../types';
import type { KgSubjectId } from '../../data/kg/kgFlashcardsData';
import {
  getPictureAssetById,
  type KgPictureAsset,
} from '../../data/kg/kgPictureLibrary';
import {
  KG_13_CURRICULUM_SUBJECTS,
  buildFinalAssessmentPaper,
  type KgUnifiedChallengeItem,
} from '../../data/kg/kgPhase5RevisionAndAssessmentData';
import {
  getMergedKgFinalAssessmentItems,
  getMergedKgQuestions,
} from '../../services/kgCmsFirestoreService';
import { kgAudioService } from '../../services/kgAudioService';
import {
  recordKgFinalAssessmentCompleted,
  type KgPhase1ProgressState,
} from '../../services/kgProgressService';
import { KgPictureAssetView } from './KgPictureAssetView';

export interface KgFinalAssessmentSectionViewProps {
  kgClass: KgClassLevel;
  classDisplayName: string;
  studentName: string;
  pictureLibrary: KgPictureAsset[];
  progress: KgPhase1ProgressState;
  isAdminPreview?: boolean;
  cmsRevision: number;
  onProgressChange: (next: KgPhase1ProgressState) => void;
}

type AssessmentStage = 'overview' | 'running' | 'review';

export const KgFinalAssessmentSectionView: React.FC<KgFinalAssessmentSectionViewProps> = ({
  kgClass,
  classDisplayName,
  studentName,
  pictureLibrary,
  progress,
  isAdminPreview = false,
  cmsRevision,
  onProgressChange,
}) => {
  const [scope, setScope] = useState<KgSubjectId | 'all-13-subjects'>('all-13-subjects');
  const [stage, setStage] = useState<AssessmentStage>('overview');
  const [currentIndex, setCurrentIndex] = useState(0);
  // Store answer selections cleanly across Prev/Next navigation
  const [selectedOptionsById, setSelectedOptionsById] = useState<Record<string, string>>({});
  const [matchedPairsById, setMatchedPairsById] = useState<Record<string, string[]>>({});
  const [selectedLeftMatchId, setSelectedLeftMatchId] = useState<string | null>(null);
  const [matchErrorId, setMatchErrorId] = useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [audioNotice, setAudioNotice] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      kgAudioService.stopAll();
    };
  }, []);

  const paper = useMemo(() => {
    void cmsRevision;
    const allQuestions = KG_13_CURRICULUM_SUBJECTS.flatMap((s) =>
      getMergedKgQuestions(kgClass, s.subjectId, undefined, { includeUnpublished: false })
    );
    const customFinalItems = getMergedKgFinalAssessmentItems(kgClass, undefined, {
      includeUnpublished: false,
    });
    return buildFinalAssessmentPaper(kgClass, scope, allQuestions, customFinalItems);
  }, [kgClass, scope, cmsRevision]);

  const currentItem: KgUnifiedChallengeItem | undefined = paper[currentIndex];

  useEffect(() => {
    setSelectedLeftMatchId(null);
    setMatchErrorId(null);
    setAudioNotice(null);
  }, [currentIndex, stage, scope]);

  const startAssessment = (targetScope: KgSubjectId | 'all-13-subjects') => {
    kgAudioService.stopAll();
    setIsSpeaking(false);
    setScope(targetScope);
    setCurrentIndex(0);
    setSelectedOptionsById({});
    setMatchedPairsById({});
    setStage('running');
  };

  const handlePlayQuestionAudio = async (item: KgUnifiedChallengeItem) => {
    setAudioNotice(null);
    const res = await kgAudioService.playPronunciation(item.audioText || item.prompt, {
      lang: item.audioLang,
      customAudioUrl: item.customAudioUrl,
      callbacks: {
        onStart: () => setIsSpeaking(true),
        onComplete: () => setIsSpeaking(false),
        onError: (msg) => {
          setIsSpeaking(false);
          setAudioNotice(msg);
        },
      },
    });
    if (!res.started && res.notice) {
      setAudioNotice(res.notice);
    }
  };

  const handleStopAudio = () => {
    kgAudioService.stopAll();
    setIsSpeaking(false);
  };

  const isItemCorrect = (item: KgUnifiedChallengeItem): boolean => {
    if (item.format === 'matching' && item.matchingPairs) {
      const matched = matchedPairsById[item.id] || [];
      return matched.length >= item.matchingPairs.length;
    }
    const chosenId = selectedOptionsById[item.id];
    const chosen = item.options.find((o) => o.id === chosenId);
    return Boolean(chosen?.isCorrect);
  };

  const isItemAnswered = (item: KgUnifiedChallengeItem): boolean => {
    if (item.format === 'matching' && item.matchingPairs) {
      const matched = matchedPairsById[item.id] || [];
      return matched.length >= item.matchingPairs.length;
    }
    return Boolean(selectedOptionsById[item.id]);
  };

  const handleMatchRightClick = (rightPairId: string) => {
    if (!currentItem || !selectedLeftMatchId || !currentItem.matchingPairs) return;
    if (selectedLeftMatchId === rightPairId) {
      const existing = matchedPairsById[currentItem.id] || [];
      const next = Array.from(new Set([...existing, rightPairId]));
      setMatchedPairsById((prev) => ({ ...prev, [currentItem.id]: next }));
      setSelectedLeftMatchId(null);
      setMatchErrorId(null);
      kgAudioService.playSuccessChime();
    } else {
      setMatchErrorId(rightPairId);
      kgAudioService.playTryAgainTone();
    }
  };

  const handleSubmitAssessment = () => {
    kgAudioService.stopAll();
    setIsSpeaking(false);
    if (paper.length === 0) return;

    let totalCorrect = 0;
    const breakdown: Record<string, { correct: number; total: number }> = {};

    for (const item of paper) {
      const ok = isItemCorrect(item);
      if (ok) totalCorrect += 1;
      const cur = breakdown[item.subject] || { correct: 0, total: 0 };
      breakdown[item.subject] = {
        correct: cur.correct + (ok ? 1 : 0),
        total: cur.total + 1,
      };
    }

    setStage('review');
    kgAudioService.playCelebrationFanfare();

    // Never marks complete before finishing; read-only in Admin Preview
    if (!isAdminPreview) {
      const next = recordKgFinalAssessmentCompleted(
        progress,
        scope,
        totalCorrect,
        paper.length,
        breakdown,
        false
      );
      onProgressChange(next);
    }
  };

  const rightShuffledPairs = useMemo(() => {
    if (!currentItem?.matchingPairs) return [];
    const copy = [...currentItem.matchingPairs];
    return copy.length > 1 ? [...copy.slice(1), copy[0]] : copy;
  }, [currentItem]);

  const attemptKey = `${kgClass}_${scope}`;
  const savedAttempt = progress.finalAssessmentAttemptsByKey[attemptKey];
  const fullAttempt = progress.finalAssessmentAttemptsByKey[`${kgClass}_all-13-subjects`];

  const answeredCount = paper.filter((item) => isItemAnswered(item)).length;
  const totalScore = paper.filter((item) => isItemCorrect(item)).length;
  const scorePercent = paper.length > 0 ? Math.round((totalScore / paper.length) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 p-6 text-white shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-widest text-yellow-100">
              {classDisplayName} · Calm Final Assessment (No Timer)
            </p>
            <h2 className="mt-1 text-2xl font-black tracking-tight sm:text-3xl">
              🏆 Kindergarten Final Assessments
            </h2>
            <p className="mt-1 text-sm text-white/95">
              Gentle, picture-based final check across all 13 KG subjects — take your time and shine!
            </p>
          </div>
          {fullAttempt && (
            <div className="rounded-2xl bg-white/20 px-4 py-2.5 text-right backdrop-blur">
              <p className="text-[11px] font-bold uppercase text-yellow-100">Best All-Subject Score</p>
              <p className="text-xl font-black">
                {fullAttempt.score} / {fullAttempt.total} ({fullAttempt.percent}%)
              </p>
            </div>
          )}
        </div>
      </div>

      {/* OVERVIEW STAGE */}
      {stage === 'overview' && (
        <div className="space-y-6">
          <div className="rounded-3xl border-2 border-amber-200 bg-gradient-to-br from-amber-50 via-white to-orange-50 p-6 shadow-sm">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-xl bg-amber-100 px-3 py-1 text-xs font-extrabold text-amber-800">
                  <ShieldCheck className="h-4 w-4" />
                  Child-Friendly Assessment · No Stressful Timer
                </span>
                <h3 className="mt-2 text-xl font-black text-slate-900">
                  Complete {classDisplayName} Final Assessment (All 13 Subjects)
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  Includes Picture Identification, Matching, Listening &amp; Identifying, Counting/Letters, Sequencing, and Simple Reasoning.
                </p>
              </div>
              <button
                type="button"
                onClick={() => startAssessment('all-13-subjects')}
                className="inline-flex min-h-[52px] shrink-0 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-600 px-6 py-3 text-base font-extrabold text-white shadow-md transition hover:brightness-105"
              >
                <Play className="h-5 w-5 fill-current" />
                Start Complete Final Assessment
              </button>
            </div>
          </div>

          {/* Individual Subject Checks */}
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <h4 className="text-sm font-extrabold uppercase tracking-wider text-slate-500">
              Or Take a Subject-Wise Final Check (All 13 Subjects)
            </h4>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {KG_13_CURRICULUM_SUBJECTS.map((sub) => {
                const subAttempt = progress.finalAssessmentAttemptsByKey[`${kgClass}_${sub.subjectId}`];
                return (
                  <div
                    key={sub.subjectId}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5"
                  >
                    <div className="min-w-0">
                      <p className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
                        <span className="text-lg">{sub.emoji}</span>
                        <span className="truncate">{sub.label}</span>
                      </p>
                      <p className="mt-0.5 truncate text-xs text-slate-500">{sub.shortDesc}</p>
                      {subAttempt && (
                        <p className="mt-1 text-xs font-extrabold text-emerald-700">
                          Best: {subAttempt.score}/{subAttempt.total} ({subAttempt.percent}%)
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => startAssessment(sub.subjectId)}
                      className="min-h-[42px] shrink-0 rounded-xl bg-white px-3.5 py-2 text-xs font-extrabold text-indigo-700 shadow-sm ring-1 ring-slate-200 hover:bg-indigo-50"
                    >
                      {subAttempt ? 'Retake' : 'Start'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* RUNNING STAGE */}
      {stage === 'running' && currentItem && (
        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          {/* Calm top bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-amber-700">
                Question {currentIndex + 1} of {paper.length} ·{' '}
                {KG_13_CURRICULUM_SUBJECTS.find((s) => s.subjectId === currentItem.subject)?.label || currentItem.subject}
              </p>
              <h3 className="mt-0.5 text-lg font-black text-slate-900">{currentItem.title}</h3>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {!isSpeaking ? (
                <button
                  type="button"
                  onClick={() => void handlePlayQuestionAudio(currentItem)}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-2xl bg-sky-600 px-3.5 py-2 text-xs font-extrabold text-white shadow-sm hover:bg-sky-700"
                >
                  <Volume2 className="h-4 w-4" />
                  Play Audio
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleStopAudio}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-2xl bg-amber-600 px-3.5 py-2 text-xs font-extrabold text-white shadow-sm hover:bg-amber-700"
                >
                  <Pause className="h-4 w-4" />
                  Pause
                </button>
              )}
              <button
                type="button"
                onClick={() => void handlePlayQuestionAudio(currentItem)}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-extrabold text-slate-700 hover:bg-slate-100"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Replay
              </button>
              <button
                type="button"
                onClick={() => {
                  kgAudioService.stopAll();
                  setStage('overview');
                }}
                className="min-h-[42px] rounded-2xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
              >
                Exit
              </button>
            </div>
          </div>

          {/* Step progress dots */}
          <div className="mt-4 flex flex-wrap gap-1.5">
            {paper.map((q, idx) => {
              const answered = isItemAnswered(q);
              const active = idx === currentIndex;
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setCurrentIndex(idx)}
                  aria-label={`Go to question ${idx + 1}`}
                  className={`h-3 rounded-full transition-all ${
                    active
                      ? 'w-8 bg-amber-500'
                      : answered
                      ? 'w-3 bg-emerald-500'
                      : 'w-3 bg-slate-200'
                  }`}
                />
              );
            })}
          </div>

          {audioNotice && (
            <div className="mt-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-2 text-xs font-semibold text-amber-800">
              {audioNotice}
            </div>
          )}

          {/* Question Visual & Prompt */}
          <div className="mt-5 grid gap-5 md:grid-cols-[auto_1fr] md:items-center">
            {currentItem.promptPictureId && (
              <div className="mx-auto w-36 rounded-2xl border border-slate-100 bg-slate-50 p-3 sm:w-44">
                <KgPictureAssetView
                  asset={getPictureAssetById(currentItem.promptPictureId, pictureLibrary)}
                  count={currentItem.promptCount}
                  size="lg"
                />
              </div>
            )}
            <div className="space-y-3">
              <p className="text-lg font-extrabold leading-snug text-slate-900 sm:text-xl">
                {currentItem.prompt}
              </p>
              {currentItem.sequenceSteps && currentItem.sequenceSteps.length > 0 && (
                <div className="flex flex-wrap gap-2 rounded-2xl bg-amber-50 p-3">
                  {currentItem.sequenceSteps.map((step, i) => (
                    <span
                      key={i}
                      className="rounded-xl border border-amber-200 bg-white px-3 py-1.5 text-sm font-extrabold text-amber-900"
                    >
                      {step}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Format Renderer: Matching vs Option Selection */}
          {currentItem.format === 'matching' && currentItem.matchingPairs ? (
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="space-y-2.5">
                <p className="text-xs font-extrabold uppercase text-slate-500">1. Tap Clue</p>
                {currentItem.matchingPairs.map((pair) => {
                  const matched = (matchedPairsById[currentItem.id] || []).includes(pair.id);
                  const selected = selectedLeftMatchId === pair.id;
                  return (
                    <button
                      key={pair.id}
                      type="button"
                      disabled={matched}
                      onClick={() => {
                        setSelectedLeftMatchId(pair.id);
                        setMatchErrorId(null);
                      }}
                      className={`flex min-h-[54px] w-full items-center justify-between rounded-2xl border-2 px-4 py-3 text-left text-sm font-extrabold transition ${
                        matched
                          ? 'border-emerald-400 bg-emerald-50 text-emerald-800'
                          : selected
                          ? 'border-amber-500 bg-amber-50 text-amber-900'
                          : 'border-slate-200 bg-white text-slate-800 hover:border-amber-300'
                      }`}
                    >
                      <span>{pair.leftLabel}</span>
                      {matched && <CheckCircle2 className="h-5 w-5 text-emerald-600" />}
                    </button>
                  );
                })}
              </div>

              <div className="space-y-2.5">
                <p className="text-xs font-extrabold uppercase text-slate-500">2. Tap Matching Picture</p>
                {rightShuffledPairs.map((pair) => {
                  const matched = (matchedPairsById[currentItem.id] || []).includes(pair.id);
                  const isErr = matchErrorId === pair.id;
                  const asset = pair.pictureId ? getPictureAssetById(pair.pictureId, pictureLibrary) : undefined;
                  return (
                    <button
                      key={pair.id}
                      type="button"
                      disabled={matched}
                      onClick={() => handleMatchRightClick(pair.id)}
                      className={`flex min-h-[54px] w-full items-center gap-3 rounded-2xl border-2 px-4 py-2 text-left text-sm font-extrabold transition ${
                        matched
                          ? 'border-emerald-400 bg-emerald-50 text-emerald-800'
                          : isErr
                          ? 'border-rose-400 bg-rose-50 text-rose-800'
                          : 'border-slate-200 bg-white text-slate-800 hover:border-amber-300'
                      }`}
                    >
                      {asset && (
                        <div className="h-10 w-10 shrink-0">
                          <KgPictureAssetView asset={asset} size="sm" />
                        </div>
                      )}
                      <span className="flex-1">{pair.rightLabel}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {currentItem.options.map((opt) => {
                const chosen = selectedOptionsById[currentItem.id] === opt.id;
                const asset = opt.pictureId ? getPictureAssetById(opt.pictureId, pictureLibrary) : undefined;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() =>
                      setSelectedOptionsById((prev) => ({ ...prev, [currentItem.id]: opt.id }))
                    }
                    className={`flex min-h-[68px] items-center gap-3 rounded-2xl border-2 p-3 text-left transition ${
                      chosen
                        ? 'border-amber-500 bg-amber-50 text-amber-950 shadow-sm'
                        : 'border-slate-200 bg-white text-slate-900 hover:border-amber-300'
                    }`}
                  >
                    {asset && (
                      <div className="h-14 w-14 shrink-0 rounded-xl bg-white p-1 shadow-sm">
                        <KgPictureAssetView
                          asset={asset}
                          count={opt.countingQuantity}
                          size="sm"
                        />
                      </div>
                    )}
                    <span className="flex-1 text-base font-extrabold">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Clear Navigation */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
              className="inline-flex min-h-[46px] items-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </button>

            <span className="text-xs font-bold text-slate-500">
              Answered {answeredCount} of {paper.length}
            </span>

            {currentIndex + 1 < paper.length ? (
              <button
                type="button"
                onClick={() => setCurrentIndex((prev) => prev + 1)}
                className="inline-flex min-h-[46px] items-center gap-1.5 rounded-2xl bg-indigo-600 px-6 py-2.5 text-sm font-extrabold text-white shadow hover:bg-indigo-700"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                disabled={answeredCount < paper.length}
                onClick={handleSubmitAssessment}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-2xl bg-emerald-600 px-6 py-2.5 text-sm font-extrabold text-white shadow hover:bg-emerald-700 disabled:opacity-40"
              >
                <Award className="h-4 w-4" />
                Finish Assessment
              </button>
            )}
          </div>
        </div>
      )}

      {/* REVIEW & RESULTS STAGE */}
      {stage === 'review' && (
        <div className="space-y-6">
          <div className="rounded-3xl border-2 border-emerald-200 bg-gradient-to-br from-emerald-50 via-white to-amber-50 p-6 text-center shadow-md sm:p-8">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-500 text-white shadow">
              <Trophy className="h-9 w-9" />
            </div>
            <h3 className="mt-4 text-2xl font-black text-slate-900">
              {scorePercent >= 80
                ? `Superstar Effort, ${studentName}! 🌟`
                : scorePercent >= 50
                ? `Well Done, ${studentName}! Keep Shining! 🌈`
                : `Great Try, ${studentName}! Practise & Grow Stronger! 💛`}
            </h3>
            <p className="mt-1 text-sm font-semibold text-slate-600">
              {classDisplayName} ·{' '}
              {scope === 'all-13-subjects'
                ? 'Complete Final Assessment (All 13 Subjects)'
                : KG_13_CURRICULUM_SUBJECTS.find((s) => s.subjectId === scope)?.label}
            </p>
            <div className="mt-4 inline-flex items-baseline gap-2 rounded-2xl bg-white px-6 py-3 shadow-sm ring-1 ring-emerald-200">
              <span className="text-4xl font-black text-emerald-700">
                {totalScore} / {paper.length}
              </span>
              <span className="text-lg font-extrabold text-slate-600">({scorePercent}%)</span>
            </div>
            <p className="mt-3 text-xs font-semibold text-slate-500">
              {isAdminPreview
                ? 'Admin Preview Mode: Read-only inspection (no account scores saved).'
                : savedAttempt
                ? `Saved Best Score: ${savedAttempt.score}/${savedAttempt.total} (${savedAttempt.percent}%)`
                : 'Assessment result recorded!'}
            </p>

            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => startAssessment(scope)}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-2xl bg-amber-500 px-5 py-2.5 text-sm font-extrabold text-white shadow hover:bg-amber-600"
              >
                <RotateCcw className="h-4 w-4" />
                Retry Assessment
              </button>
              <button
                type="button"
                onClick={() => setStage('overview')}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-extrabold text-slate-700 hover:bg-slate-50"
              >
                All Assessments
              </button>
            </div>
          </div>

          {/* Subject Breakdown */}
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <h4 className="mb-3 flex items-center gap-2 text-sm font-extrabold uppercase tracking-wider text-slate-600">
              <Sparkles className="h-4 w-4 text-amber-500" />
              Answer Review (Correct &amp; Areas to Practise)
            </h4>
            <div className="space-y-3">
              {paper.map((item, idx) => {
                const ok = isItemCorrect(item);
                const chosenOpt = item.options.find((o) => o.id === selectedOptionsById[item.id]);
                const correctOpt = item.options.find((o) => o.isCorrect);
                const subMeta = KG_13_CURRICULUM_SUBJECTS.find((s) => s.subjectId === item.subject);
                return (
                  <div
                    key={item.id}
                    className={`rounded-2xl border p-4 ${
                      ok ? 'border-emerald-200 bg-emerald-50/60' : 'border-rose-200 bg-rose-50/60'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs font-extrabold uppercase text-slate-500">
                          Q{idx + 1} · {subMeta?.emoji} {subMeta?.label}
                        </p>
                        <p className="mt-0.5 text-sm font-extrabold text-slate-900">{item.prompt}</p>
                        {item.format === 'matching' ? (
                          <p className="mt-1 text-xs font-bold text-emerald-700">
                            Matching Task: {ok ? 'All pairs matched accurately' : 'Incomplete match'}
                          </p>
                        ) : (
                          <div className="mt-1.5 space-y-0.5 text-xs">
                            <p className="font-semibold text-slate-700">
                              Your answer:{' '}
                              <span className={ok ? 'font-extrabold text-emerald-700' : 'font-extrabold text-rose-700'}>
                                {chosenOpt?.label || 'Not answered'}
                              </span>
                            </p>
                            {!ok && correctOpt && (
                              <p className="font-extrabold text-emerald-800">
                                Correct answer: {correctOpt.label}
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                      {ok ? (
                        <CheckCircle2 className="h-6 w-6 shrink-0 text-emerald-600" />
                      ) : (
                        <XCircle className="h-6 w-6 shrink-0 text-rose-500" />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
