import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Palette,
  Pause,
  RotateCcw,
  Shuffle,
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
  buildDeduplicatedRevisionSet,
  type KgUnifiedChallengeItem,
} from '../../data/kg/kgPhase5RevisionAndAssessmentData';
import {
  getMergedKgQuestions,
  getMergedKgRevisionActivities,
} from '../../services/kgCmsFirestoreService';
import { kgAudioService } from '../../services/kgAudioService';
import {
  recordKgRevisionCompleted,
  type KgPhase1ProgressState,
} from '../../services/kgProgressService';
import { KgPictureAssetView } from './KgPictureAssetView';

export interface KgRevisionSectionViewProps {
  kgClass: KgClassLevel;
  classDisplayName: string;
  pictureLibrary: KgPictureAsset[];
  progress: KgPhase1ProgressState;
  isAdminPreview?: boolean;
  cmsRevision: number;
  onProgressChange: (next: KgPhase1ProgressState) => void;
  onOpenDrawingStudio?: () => void;
}

export const KgRevisionSectionView: React.FC<KgRevisionSectionViewProps> = ({
  kgClass,
  classDisplayName,
  pictureLibrary,
  progress,
  isAdminPreview = false,
  cmsRevision,
  onProgressChange,
  onOpenDrawingStudio,
}) => {
  const [selectedMode, setSelectedMode] = useState<KgSubjectId | 'mixed-challenge'>('mixed-challenge');
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [matchedPairIds, setMatchedPairIds] = useState<string[]>([]);
  const [selectedLeftPairId, setSelectedLeftPairId] = useState<string | null>(null);
  const [matchErrorPair, setMatchErrorPair] = useState<string | null>(null);
  const [resultsByItemId, setResultsByItemId] = useState<Record<string, boolean>>({});
  const [sessionCompleted, setSessionCompleted] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [audioNotice, setAudioNotice] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      kgAudioService.stopAll();
    };
  }, []);

  const revisionItems = useMemo(() => {
    void cmsRevision;
    const allClassQuestions = KG_13_CURRICULUM_SUBJECTS.flatMap((sub) =>
      getMergedKgQuestions(kgClass, sub.subjectId, undefined, { includeUnpublished: false })
    );
    const revActivities = getMergedKgRevisionActivities(kgClass, undefined, {
      includeUnpublished: false,
    });
    return buildDeduplicatedRevisionSet(
      kgClass,
      selectedMode,
      allClassQuestions,
      revActivities
    );
  }, [kgClass, selectedMode, cmsRevision]);

  const currentItem: KgUnifiedChallengeItem | undefined = revisionItems[activeIndex];

  // Reset per-question interactive state cleanly when switching mode or index
  useEffect(() => {
    setSelectedOptionId(null);
    setMatchedPairIds([]);
    setSelectedLeftPairId(null);
    setMatchErrorPair(null);
    setAudioNotice(null);
  }, [selectedMode, activeIndex]);

  const handleSelectMode = (mode: KgSubjectId | 'mixed-challenge') => {
    kgAudioService.stopAll();
    setIsSpeaking(false);
    setSelectedMode(mode);
    setActiveIndex(0);
    setResultsByItemId({});
    setSessionCompleted(false);
  };

  const handlePlayAudio = async (item: KgUnifiedChallengeItem) => {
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

  const finalizeItemAttempt = (item: KgUnifiedChallengeItem, isCorrect: boolean) => {
    const nextResults = { ...resultsByItemId, [item.id]: isCorrect };
    setResultsByItemId(nextResults);
    if (isCorrect) {
      kgAudioService.playSuccessChime();
    } else {
      kgAudioService.playTryAgainTone();
    }
  };

  const handleOptionSelect = (optionId: string, isCorrect: boolean) => {
    if (!currentItem || selectedOptionId !== null) return;
    setSelectedOptionId(optionId);
    finalizeItemAttempt(currentItem, isCorrect);
  };

  const handleMatchRightClick = (rightPairId: string) => {
    if (!currentItem || !selectedLeftPairId || !currentItem.matchingPairs) return;
    if (selectedLeftPairId === rightPairId) {
      const nextMatched = Array.from(new Set([...matchedPairIds, rightPairId]));
      setMatchedPairIds(nextMatched);
      setSelectedLeftPairId(null);
      setMatchErrorPair(null);
      kgAudioService.playSuccessChime();
      if (nextMatched.length >= currentItem.matchingPairs.length) {
        finalizeItemAttempt(currentItem, true);
      }
    } else {
      setMatchErrorPair(rightPairId);
      kgAudioService.playTryAgainTone();
    }
  };

  const handleNextOrFinish = () => {
    kgAudioService.stopAll();
    setIsSpeaking(false);
    if (activeIndex + 1 < revisionItems.length) {
      setActiveIndex((prev) => prev + 1);
      return;
    }

    const total = revisionItems.length;
    const correct = revisionItems.filter((item) => resultsByItemId[item.id] === true).length;
    setSessionCompleted(true);
    kgAudioService.playCelebrationFanfare();

    if (!isAdminPreview && total > 0) {
      const revId = `rev_${kgClass}_${selectedMode}`;
      const nextProgress = recordKgRevisionCompleted(
        progress,
        selectedMode,
        revId,
        correct,
        total,
        false
      );
      onProgressChange(nextProgress);
    }
  };

  const handleRetrySet = () => {
    setActiveIndex(0);
    setSelectedOptionId(null);
    setMatchedPairIds([]);
    setSelectedLeftPairId(null);
    setResultsByItemId({});
    setSessionCompleted(false);
  };

  const currentBest = progress.revisionBestScoresBySubject[selectedMode];
  const currentTitle =
    selectedMode === 'mixed-challenge'
      ? 'Mixed-Subject Revision Challenge'
      : KG_13_CURRICULUM_SUBJECTS.find((s) => s.subjectId === selectedMode)?.label || 'Subject Revision';

  const isCurrentItemAnswered = Boolean(
    currentItem &&
      (currentItem.format === 'matching'
        ? matchedPairIds.length >= (currentItem.matchingPairs?.length || 0)
        : selectedOptionId !== null)
  );

  const rightShuffledPairs = useMemo(() => {
    if (!currentItem?.matchingPairs) return [];
    const copy = [...currentItem.matchingPairs];
    return copy.length > 1 ? [...copy.slice(1), copy[0]] : copy;
  }, [currentItem]);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 p-6 text-white shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-widest text-amber-200">
              {classDisplayName} · Revision Studio (All 13 Subjects)
            </p>
            <h2 className="mt-1 text-2xl font-black tracking-tight sm:text-3xl">
              🔁 Revision Activities &amp; Practice Recall
            </h2>
            <p className="mt-1 text-sm text-white/90">
              Pick a Mixed Challenge or revise any of your 13 KG subjects with pictures, listening &amp; matching!
            </p>
          </div>
          {onOpenDrawingStudio && (
            <button
              type="button"
              onClick={onOpenDrawingStudio}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl bg-white/20 px-4 py-2.5 text-sm font-bold text-white backdrop-blur transition hover:bg-white/30"
            >
              <Palette className="h-4 w-4" />
              Open Drawing Revision Canvas
            </button>
          )}
        </div>
      </div>

      {/* Subject & Mixed Challenge Selector Strip */}
      <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
        <p className="mb-3 text-xs font-extrabold uppercase tracking-wider text-slate-500">
          Choose Subject or Mixed Revision Set
        </p>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-7">
          <button
            type="button"
            onClick={() => handleSelectMode('mixed-challenge')}
            className={`flex min-h-[56px] flex-col items-start justify-center rounded-2xl border px-3 py-2 text-left transition ${
              selectedMode === 'mixed-challenge'
                ? 'border-indigo-500 bg-indigo-50 text-indigo-900 shadow-sm'
                : 'border-slate-200 bg-slate-50/70 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <span className="flex items-center gap-1.5 text-xs font-extrabold">
              <Shuffle className="h-3.5 w-3.5 text-indigo-600" />
              Mixed Challenge
            </span>
            {progress.revisionBestScoresBySubject['mixed-challenge'] && (
              <span className="mt-0.5 text-[11px] font-bold text-emerald-700">
                Best {progress.revisionBestScoresBySubject['mixed-challenge'].percent}%
              </span>
            )}
          </button>

          {KG_13_CURRICULUM_SUBJECTS.map((sub) => {
            const best = progress.revisionBestScoresBySubject[sub.subjectId];
            const active = selectedMode === sub.subjectId;
            return (
              <button
                key={sub.subjectId}
                type="button"
                onClick={() => handleSelectMode(sub.subjectId)}
                className={`flex min-h-[56px] flex-col items-start justify-center rounded-2xl border px-3 py-2 text-left transition ${
                  active
                    ? 'border-indigo-500 bg-indigo-50 text-indigo-900 shadow-sm'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <span className="flex items-center gap-1.5 text-xs font-extrabold">
                  <span>{sub.emoji}</span>
                  <span className="line-clamp-1">{sub.label}</span>
                </span>
                {best && (
                  <span className="mt-0.5 text-[11px] font-bold text-emerald-700">
                    Best {best.percent}%
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Revision Stage */}
      {revisionItems.length === 0 ? (
        <div className="rounded-3xl border border-amber-200 bg-amber-50 p-8 text-center">
          <p className="text-lg font-bold text-amber-900">
            No revision cards found for {currentTitle} yet.
          </p>
        </div>
      ) : sessionCompleted ? (
        <div className="rounded-3xl border-2 border-emerald-200 bg-gradient-to-br from-emerald-50 via-white to-sky-50 p-8 text-center shadow-md">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500 text-white shadow">
            <Trophy className="h-9 w-9" />
          </div>
          <h3 className="mt-4 text-2xl font-black text-slate-900">
            Awesome Revision Complete! 🎉
          </h3>
          <p className="mt-1 text-sm font-semibold text-slate-600">
            {currentTitle} · {classDisplayName}
          </p>
          <p className="mt-4 text-4xl font-black text-emerald-700">
            {revisionItems.filter((i) => resultsByItemId[i.id] === true).length} / {revisionItems.length}
          </p>
          <p className="mt-2 text-sm text-slate-600">
            {isAdminPreview
              ? 'Preview Mode: Results shown for inspection only (read-only).'
              : 'Your revision star progress has been saved!'}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={handleRetrySet}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl bg-indigo-600 px-6 py-3 text-sm font-extrabold text-white shadow hover:bg-indigo-700"
            >
              <RotateCcw className="h-4 w-4" />
              Practise Again
            </button>
            {selectedMode === 'drawing-colouring' && onOpenDrawingStudio && (
              <button
                type="button"
                onClick={onOpenDrawingStudio}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl bg-pink-600 px-6 py-3 text-sm font-extrabold text-white shadow hover:bg-pink-700"
              >
                <Palette className="h-4 w-4" />
                Paint in Drawing Studio
              </button>
            )}
          </div>
        </div>
      ) : currentItem ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          {/* Progress header & Audio controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-indigo-600">
                {currentTitle} · Card {activeIndex + 1} of {revisionItems.length}
              </p>
              <h3 className="mt-0.5 text-lg font-black text-slate-900 sm:text-xl">
                {currentItem.title}
              </h3>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {!isSpeaking ? (
                <button
                  type="button"
                  onClick={() => void handlePlayAudio(currentItem)}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl bg-sky-600 px-4 py-2 text-xs font-extrabold text-white shadow-sm hover:bg-sky-700"
                >
                  <Volume2 className="h-4 w-4" />
                  Play Audio
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleStopAudio}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl bg-amber-600 px-4 py-2 text-xs font-extrabold text-white shadow-sm hover:bg-amber-700"
                >
                  <Pause className="h-4 w-4" />
                  Pause / Stop
                </button>
              )}
              <button
                type="button"
                onClick={() => void handlePlayAudio(currentItem)}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-extrabold text-slate-700 hover:bg-slate-100"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Replay
              </button>
              {currentBest && (
                <span className="rounded-xl bg-emerald-50 px-3 py-1.5 text-xs font-extrabold text-emerald-700">
                  Best: {currentBest.percent}%
                </span>
              )}
            </div>
          </div>

          {audioNotice && (
            <div className="mt-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-2 text-xs font-semibold text-amber-800">
              {audioNotice}
            </div>
          )}

          {/* Prompt + Visual Anchor */}
          <div className="mt-5 grid gap-5 md:grid-cols-[auto_1fr] md:items-center">
            {currentItem.promptPictureId && (
              <div className="mx-auto w-36 rounded-2xl border border-slate-100 bg-slate-50 p-3 shadow-inner sm:w-44">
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
                <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-indigo-50 p-3">
                  {currentItem.sequenceSteps.map((step, idx) => (
                    <span
                      key={idx}
                      className="rounded-xl border border-indigo-200 bg-white px-3 py-1.5 text-sm font-extrabold text-indigo-900 shadow-sm"
                    >
                      {step}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Interactive Body: Matching OR Option Selection */}
          {currentItem.format === 'matching' && currentItem.matchingPairs ? (
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="space-y-2.5">
                <p className="text-xs font-extrabold uppercase text-slate-500">1. Tap Clue</p>
                {currentItem.matchingPairs.map((pair) => {
                  const matched = matchedPairIds.includes(pair.id);
                  const selected = selectedLeftPairId === pair.id;
                  return (
                    <button
                      key={pair.id}
                      type="button"
                      disabled={matched}
                      onClick={() => {
                        setSelectedLeftPairId(pair.id);
                        setMatchErrorPair(null);
                      }}
                      className={`flex min-h-[54px] w-full items-center justify-between rounded-2xl border-2 px-4 py-3 text-left text-sm font-extrabold transition ${
                        matched
                          ? 'border-emerald-400 bg-emerald-50 text-emerald-800'
                          : selected
                          ? 'border-indigo-600 bg-indigo-50 text-indigo-900'
                          : 'border-slate-200 bg-white text-slate-800 hover:border-indigo-300'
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
                  const matched = matchedPairIds.includes(pair.id);
                  const isErr = matchErrorPair === pair.id;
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
                          : 'border-slate-200 bg-white text-slate-800 hover:border-indigo-300'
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
                const chosen = selectedOptionId === opt.id;
                const answered = selectedOptionId !== null;
                const asset = opt.pictureId ? getPictureAssetById(opt.pictureId, pictureLibrary) : undefined;
                let cls = 'border-slate-200 bg-white text-slate-900 hover:border-indigo-400 hover:bg-indigo-50/40';
                if (answered) {
                  if (opt.isCorrect) {
                    cls = 'border-emerald-500 bg-emerald-50 text-emerald-900';
                  } else if (chosen) {
                    cls = 'border-rose-400 bg-rose-50 text-rose-900';
                  } else {
                    cls = 'border-slate-200 bg-slate-50 text-slate-400';
                  }
                }
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={answered}
                    onClick={() => handleOptionSelect(opt.id, opt.isCorrect)}
                    className={`flex min-h-[68px] items-center gap-3 rounded-2xl border-2 p-3 text-left transition ${cls}`}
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
                    {answered && opt.isCorrect && (
                      <CheckCircle2 className="h-6 w-6 shrink-0 text-emerald-600" />
                    )}
                    {answered && chosen && !opt.isCorrect && (
                      <XCircle className="h-6 w-6 shrink-0 text-rose-500" />
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {/* Encouragement & Navigation */}
          {isCurrentItemAnswered && (
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-indigo-100 bg-indigo-50/80 px-4 py-3">
              <div className="flex items-center gap-2 text-sm font-extrabold text-indigo-900">
                <Sparkles className="h-5 w-5 text-amber-500" />
                <span>{currentItem.encouragement}</span>
              </div>
              {currentItem.drawingTemplateHintId && onOpenDrawingStudio && (
                <button
                  type="button"
                  onClick={onOpenDrawingStudio}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-pink-600 px-3 py-1.5 text-xs font-extrabold text-white shadow-sm hover:bg-pink-700"
                >
                  <Palette className="h-4 w-4" />
                  Try in Drawing Studio
                </button>
              )}
            </div>
          )}

          <div className="mt-6 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              disabled={activeIndex === 0}
              onClick={() => setActiveIndex((prev) => Math.max(0, prev - 1))}
              className="inline-flex min-h-[46px] items-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </button>

            <button
              type="button"
              disabled={!isCurrentItemAnswered}
              onClick={handleNextOrFinish}
              className="inline-flex min-h-[46px] items-center gap-1.5 rounded-2xl bg-indigo-600 px-6 py-2.5 text-sm font-extrabold text-white shadow hover:bg-indigo-700 disabled:opacity-40"
            >
              {activeIndex + 1 >= revisionItems.length ? 'Finish Revision' : 'Next Card'}
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
};
