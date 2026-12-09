import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, RotateCcw, Sparkles, Trophy, Volume2 } from 'lucide-react';
import type { KgPictureAsset } from '../../data/kg/kgPictureLibrary';
import { getPictureAssetById } from '../../data/kg/kgPictureLibrary';
import type { KgGameActivity, KgMatchPair } from '../../data/kg/kgLessonsAndGamesData';
import { KgPictureAssetView } from './KgPictureAssetView';
import { kgAudioService } from '../../services/kgAudioService';

export interface KgInteractiveGameRunnerProps {
  game: KgGameActivity;
  pictureLibrary: KgPictureAsset[];
  isAlreadyCompleted?: boolean;
  onGameCompleted: (gameId: string) => void;
}

const GAME_TYPE_BADGE_MAP: Record<KgGameActivity['gameType'], string> = {
  match_letter_picture: 'Match Letter & Picture',
  match_word_picture: 'Match Word & Picture',
  identify_image: 'Identify the Picture',
  drag_drop_match: 'Drag & Drop Matching',
  find_missing_letter: 'Find Missing Letter',
  count_objects_select_number: 'Count Objects & Pick Number',
  match_number_quantity: 'Match Number & Quantity',
  identify_shapes_colours: 'Shapes & Colours',
  find_odd_picture: 'Find Odd Picture Out',
  complete_pattern: 'Complete the Pattern',
  match_marathi_letter_picture: 'Match Marathi Letter & Picture',
  match_hindi_letter_picture: 'Match Hindi Letter & Picture',
  match_picture_name: 'Match Picture & Name',
  match_animal_home: 'Match Animal & Home',
  match_helper_tool: 'Community Helpers Match',
  sort_pictures: 'Picture Bucket Sorting',
  good_vs_bad_habit: 'Good vs. Bad Habit Sorting',
  what_should_i_do: 'What Should I Do? Scenario',
};

function deterministicShufflePairs(pairs: KgMatchPair[]): KgMatchPair[] {
  if (pairs.length <= 1) return pairs;
  const copy = [...pairs];
  // Rotate & swap deterministically so target column order differs cleanly from prompt column
  const first = copy.shift();
  if (first) copy.push(first);
  if (copy.length >= 3) {
    const tmp = copy[0];
    copy[0] = copy[1];
    copy[1] = tmp;
  }
  return copy;
}

export const KgInteractiveGameRunner: React.FC<KgInteractiveGameRunnerProps> = ({
  game,
  pictureLibrary,
  isAlreadyCompleted = false,
  onGameCompleted,
}) => {
  const isSortingGame =
    (game.gameType === 'sort_pictures' || game.gameType === 'good_vs_bad_habit') &&
    Boolean(game.sortingTask);
  const isPairGame = !isSortingGame && Array.isArray(game.pairs) && game.pairs.length > 0;
  const audioLang = game.audioLang || 'en-IN';

  // Option-based game state
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [optionFeedback, setOptionFeedback] = useState<{
    correct: boolean;
    message: string;
  } | null>(null);

  // Pair & Drag-Drop matching game state
  const [selectedPromptId, setSelectedPromptId] = useState<string | null>(null);
  const [draggedPromptId, setDraggedPromptId] = useState<string | null>(null);
  const [matchedPairIds, setMatchedPairIds] = useState<string[]>([]);
  const [pairFeedback, setPairFeedback] = useState<{
    type: 'success' | 'retry';
    message: string;
  } | null>(null);

  // Picture sorting game state
  const [selectedSortItemId, setSelectedSortItemId] = useState<string | null>(null);
  const [draggedSortItemId, setDraggedSortItemId] = useState<string | null>(null);
  const [sortedItemsMap, setSortedItemsMap] = useState<Record<string, 'A' | 'B'>>({});
  const [sortFeedback, setSortFeedback] = useState<{
    type: 'success' | 'retry';
    message: string;
  } | null>(null);

  const shuffledTargets = useMemo(
    () => (game.pairs ? deterministicShufflePairs(game.pairs) : []),
    [game.pairs]
  );

  // Reset local interaction state when switching games
  useEffect(() => {
    setSelectedOptionId(null);
    setOptionFeedback(null);
    setSelectedPromptId(null);
    setDraggedPromptId(null);
    setMatchedPairIds([]);
    setPairFeedback(null);
    setSelectedSortItemId(null);
    setDraggedSortItemId(null);
    setSortedItemsMap({});
    setSortFeedback(null);
  }, [game.id]);

  const handleResetGame = () => {
    setSelectedOptionId(null);
    setOptionFeedback(null);
    setSelectedPromptId(null);
    setDraggedPromptId(null);
    setMatchedPairIds([]);
    setPairFeedback(null);
    setSelectedSortItemId(null);
    setDraggedSortItemId(null);
    setSortedItemsMap({});
    setSortFeedback(null);
  };

  const handleOptionSelect = (optionId: string, isCorrect: boolean, label: string) => {
    setSelectedOptionId(optionId);
    if (isCorrect) {
      kgAudioService.playCelebrationFanfare();
      if (audioLang === 'en-IN') {
        void kgAudioService.playPronunciation(`Great job! ${label} is right!`, { lang: 'en-IN' });
      } else {
        void kgAudioService.playPronunciation(label, { lang: audioLang });
      }
      setOptionFeedback({
        correct: true,
        message: `Super Star! "${label}" is the correct answer!`,
      });
      onGameCompleted(game.id);
    } else {
      kgAudioService.playTryAgainTone();
      setOptionFeedback({
        correct: false,
        message: `Nice try! Look closely at the pictures and try another tile.`,
      });
    }
  };

  const attemptPairMatch = (promptId: string, targetPairId: string, targetCaption: string) => {
    if (matchedPairIds.includes(targetPairId)) return;

    if (promptId === targetPairId) {
      const nextMatched = [...matchedPairIds, targetPairId];
      setMatchedPairIds(nextMatched);
      setSelectedPromptId(null);
      setDraggedPromptId(null);

      const allDone = game.pairs ? nextMatched.length === game.pairs.length : false;
      if (allDone) {
        kgAudioService.playCelebrationFanfare();
        if (audioLang === 'en-IN') {
          void kgAudioService.playPronunciation(
            `Hurray! You matched every pair! ${targetCaption}!`,
            { lang: 'en-IN' }
          );
        } else {
          void kgAudioService.playPronunciation(targetCaption, { lang: audioLang });
        }
        setPairFeedback({
          type: 'success',
          message: 'Hurray! Every picture pair matched! You won a Gold Star!',
        });
        onGameCompleted(game.id);
      } else {
        kgAudioService.playSuccessChime();
        setPairFeedback({
          type: 'success',
          message: `Awesome match! ${targetCaption} matched! Keep going!`,
        });
      }
    } else {
      kgAudioService.playTryAgainTone();
      setPairFeedback({
        type: 'retry',
        message: `Almost! Try matching this card with a different picture.`,
      });
    }
  };

  const attemptSortToBucket = (itemId: string, bucket: 'A' | 'B') => {
    const task = game.sortingTask;
    if (!task) return;
    const item = task.items.find((it) => it.id === itemId);
    if (!item || sortedItemsMap[item.id]) return;

    if (item.correctBucket === bucket) {
      const nextMap = { ...sortedItemsMap, [item.id]: bucket };
      setSortedItemsMap(nextMap);
      setSelectedSortItemId(null);
      setDraggedSortItemId(null);

      const allSorted = task.items.every((it) => Boolean(nextMap[it.id]));
      const bucketLabel = bucket === 'A' ? task.bucketA.label : task.bucketB.label;
      if (allSorted) {
        kgAudioService.playCelebrationFanfare();
        void kgAudioService.playPronunciation(item.label, { lang: audioLang });
        setSortFeedback({
          type: 'success',
          message: 'Hurray! Every picture is sorted in the right basket! Gold Star earned!',
        });
        onGameCompleted(game.id);
      } else {
        kgAudioService.playSuccessChime();
        setSortFeedback({
          type: 'success',
          message: `Great! "${item.label}" belongs in ${bucketLabel}!`,
        });
      }
    } else {
      kgAudioService.playTryAgainTone();
      setSortFeedback({
        type: 'retry',
        message: `Oops! Think carefully where "${item.label}" belongs and try the other basket.`,
      });
    }
  };

  const promptAsset = getPictureAssetById(game.promptPictureId, pictureLibrary);
  const allPairsSolved = Boolean(game.pairs && matchedPairIds.length === game.pairs.length);
  const allSortingSolved = Boolean(
    game.sortingTask &&
      game.sortingTask.items.length > 0 &&
      game.sortingTask.items.every((it) => Boolean(sortedItemsMap[it.id]))
  );

  return (
    <div
      data-testid={`kg-game-runner-${game.id}`}
      className="bg-white rounded-[2rem] border-4 border-indigo-200 shadow-lg p-5 sm:p-7 space-y-5"
    >
      {/* Game Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b-2 border-slate-100 pb-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-indigo-100 text-indigo-950 text-xs font-black border border-indigo-200">
              {GAME_TYPE_BADGE_MAP[game.gameType]}
            </span>
            {(isAlreadyCompleted || optionFeedback?.correct || allPairsSolved || allSortingSolved) && (
              <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-950 text-xs font-black border border-emerald-300 inline-flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                <span>Star Earned</span>
              </span>
            )}
          </div>
          <h3 className="text-xl sm:text-2xl font-display font-black text-slate-900">
            {game.title}
          </h3>
          <p className="text-xs sm:text-sm font-bold text-slate-600">{game.instruction}</p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => void kgAudioService.playPronunciation(game.audioPrompt, { lang: audioLang })}
            className="min-h-[46px] px-4 py-2 rounded-2xl bg-yellow-300 hover:bg-yellow-200 text-slate-950 font-black text-xs sm:text-sm border-2 border-yellow-500 flex items-center gap-1.5 shadow-[0_3px_0_#ca8a04] active:translate-y-0.5 cursor-pointer"
          >
            <Volume2 className="w-4 h-4" />
            <span>Listen</span>
          </button>

          <button
            type="button"
            onClick={handleResetGame}
            className="min-h-[46px] px-3.5 py-2 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-black text-xs border border-slate-300 flex items-center gap-1.5 cursor-pointer"
            title="Play Again"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* PAIR MATCHING / DRAG & DROP INTERACTION */}
      {isPairGame && game.pairs && (
        <div className="space-y-4">
          <div className="px-4 py-2.5 rounded-2xl bg-sky-50 border border-sky-200 text-xs sm:text-sm font-extrabold text-sky-950 flex flex-wrap items-center justify-between gap-2">
            <span>
              Drag a card on the left onto its matching picture on the right — OR tap a left card, then tap its matching picture!
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-white border border-sky-300 text-xs font-black">
              {matchedPairIds.length} / {game.pairs.length} Matched
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
            {/* Left Column: Prompts (Draggable + Clickable) */}
            <div className="space-y-3">
              <div className="text-xs font-black uppercase tracking-wider text-slate-500 px-1">
                1. Pick or Drag a Card
              </div>
              {game.pairs.map((pair) => {
                const isMatched = matchedPairIds.includes(pair.id);
                const isSelected = selectedPromptId === pair.id;
                return (
                  <button
                    key={pair.id}
                    type="button"
                    draggable={!isMatched}
                    disabled={isMatched}
                    onDragStart={(e) => {
                      if (isMatched) return;
                      setDraggedPromptId(pair.id);
                      setSelectedPromptId(pair.id);
                      try {
                        e.dataTransfer.setData('text/plain', pair.id);
                      } catch {
                        // Ignore drag dataTransfer limitations
                      }
                    }}
                    onDragEnd={() => setDraggedPromptId(null)}
                    onClick={() => {
                      if (isMatched) return;
                      setSelectedPromptId((prev) => (prev === pair.id ? null : pair.id));
                      kgAudioService.playCardFlipSound();
                    }}
                    className={`w-full min-h-[82px] px-5 py-4 rounded-3xl border-4 text-left flex items-center justify-between gap-3 transition-all ${
                      isMatched
                        ? 'bg-emerald-50 border-emerald-400 text-emerald-950 opacity-85 cursor-default'
                        : isSelected || draggedPromptId === pair.id
                          ? 'bg-amber-100 border-amber-500 text-slate-950 scale-[1.02] shadow-md cursor-grab'
                          : 'bg-gradient-to-r from-indigo-50 to-sky-50 border-indigo-200 hover:border-indigo-400 text-slate-900 cursor-pointer'
                    }`}
                  >
                    <span className="text-xl sm:text-2xl font-display font-black">
                      {pair.promptLabel}
                    </span>
                    <span className="text-xs font-black px-3 py-1 rounded-full bg-white border border-slate-200 text-slate-700 shrink-0">
                      {isMatched ? 'Matched ✓' : isSelected ? 'Selected' : 'Tap / Drag'}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Right Column: Visual Targets (Dropzone + Clickable) */}
            <div className="space-y-3">
              <div className="text-xs font-black uppercase tracking-wider text-slate-500 px-1">
                2. Drop or Tap Matching Picture
              </div>
              {shuffledTargets.map((target) => {
                const isMatched = matchedPairIds.includes(target.id);
                const picAsset = getPictureAssetById(target.targetPictureId, pictureLibrary);
                return (
                  <button
                    key={target.id}
                    type="button"
                    disabled={isMatched}
                    onDragOver={(e) => {
                      if (!isMatched) e.preventDefault();
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      if (isMatched) return;
                      const droppedId =
                        draggedPromptId ||
                        selectedPromptId ||
                        (() => {
                          try {
                            return e.dataTransfer.getData('text/plain');
                          } catch {
                            return '';
                          }
                        })();
                      if (droppedId) {
                        attemptPairMatch(droppedId, target.id, target.targetCaption);
                      }
                    }}
                    onClick={() => {
                      if (isMatched) return;
                      if (!selectedPromptId) {
                        setPairFeedback({
                          type: 'retry',
                          message: 'First tap or drag a card on the left!',
                        });
                        return;
                      }
                      attemptPairMatch(selectedPromptId, target.id, target.targetCaption);
                    }}
                    className={`w-full min-h-[82px] px-4 py-3 rounded-3xl border-4 flex items-center justify-between gap-3 transition-all ${
                      isMatched
                        ? 'bg-emerald-50 border-emerald-400 text-emerald-950 cursor-default'
                        : selectedPromptId
                          ? 'bg-white border-dashed border-amber-400 hover:bg-amber-50/70 cursor-pointer'
                          : 'bg-white border-slate-200 hover:border-sky-300 cursor-pointer'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <KgPictureAssetView
                        asset={picAsset}
                        count={target.targetCount}
                        size="xs"
                      />
                      <span className="text-sm sm:text-base font-black text-slate-900 truncate">
                        {isMatched || game.gameType !== 'match_word_picture'
                          ? target.targetCaption
                          : 'Matching Picture'}
                      </span>
                    </div>
                    <span className="text-xs font-black px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 shrink-0">
                      {isMatched ? '✓' : 'Drop Here'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {pairFeedback && (
            <div
              className={`p-4 rounded-2xl border-2 font-black text-sm flex items-center gap-2.5 ${
                pairFeedback.type === 'success'
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                  : 'bg-amber-50 border-amber-300 text-amber-950'
              }`}
            >
              {allPairsSolved ? (
                <Trophy className="w-5 h-5 text-amber-600 shrink-0" />
              ) : (
                <Sparkles className="w-5 h-5 text-emerald-600 shrink-0" />
              )}
              <span>{pairFeedback.message}</span>
            </div>
          )}
        </div>
      )}

      {/* TWO-BUCKET PICTURE SORTING GAME */}
      {isSortingGame && game.sortingTask && (
        <div className="space-y-5">
          <div className="px-4 py-2.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs sm:text-sm font-extrabold text-emerald-950 flex flex-wrap items-center justify-between gap-2">
            <span>
              Drag a picture card into the right basket below — OR tap a picture card, then tap the matching basket!
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-white border border-emerald-300 text-xs font-black">
              {Object.keys(sortedItemsMap).length} / {game.sortingTask.items.length} Sorted
            </span>
          </div>

          {/* Unsorted Picture Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
            {game.sortingTask.items.map((item) => {
              const isSorted = Boolean(sortedItemsMap[item.id]);
              const isSelected = selectedSortItemId === item.id;
              const itemAsset = getPictureAssetById(item.pictureId, pictureLibrary);
              return (
                <button
                  key={item.id}
                  type="button"
                  draggable={!isSorted}
                  disabled={isSorted}
                  onDragStart={(e) => {
                    if (isSorted) return;
                    setDraggedSortItemId(item.id);
                    setSelectedSortItemId(item.id);
                    try {
                      e.dataTransfer.setData('text/plain', item.id);
                    } catch {
                      // Ignore drag limitation
                    }
                  }}
                  onDragEnd={() => setDraggedSortItemId(null)}
                  onClick={() => {
                    if (isSorted) return;
                    setSelectedSortItemId((prev) => (prev === item.id ? null : item.id));
                    kgAudioService.playCardFlipSound();
                  }}
                  className={`p-3.5 rounded-3xl border-4 flex flex-col items-center justify-center gap-2 transition-all ${
                    isSorted
                      ? 'bg-emerald-50 border-emerald-300 opacity-55 cursor-default'
                      : isSelected || draggedSortItemId === item.id
                        ? 'bg-amber-100 border-amber-500 scale-[1.03] shadow-md cursor-grab'
                        : 'bg-white border-indigo-200 hover:border-indigo-400 cursor-pointer'
                  }`}
                >
                  {itemAsset && <KgPictureAssetView asset={itemAsset} size="sm" />}
                  <span className="text-base sm:text-lg font-display font-black text-slate-900">
                    {item.label}
                  </span>
                  <span className="text-[11px] font-black px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700">
                    {isSorted ? 'Sorted ✓' : isSelected ? 'Now Pick Basket ↓' : 'Tap / Drag'}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Two Target Baskets */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(['A', 'B'] as const).map((bucketKey) => {
              const bucket = bucketKey === 'A' ? game.sortingTask!.bucketA : game.sortingTask!.bucketB;
              const itemsInBucket = game.sortingTask!.items.filter(
                (it) => sortedItemsMap[it.id] === bucketKey
              );
              const cardBorder =
                bucketKey === 'A'
                  ? 'border-sky-300 bg-gradient-to-b from-sky-50 to-indigo-50/60 hover:border-sky-500'
                  : 'border-rose-300 bg-gradient-to-b from-rose-50 to-amber-50/60 hover:border-rose-500';
              return (
                <button
                  key={bucket.id}
                  type="button"
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    const droppedId =
                      draggedSortItemId ||
                      selectedSortItemId ||
                      (() => {
                        try {
                          return e.dataTransfer.getData('text/plain');
                        } catch {
                          return '';
                        }
                      })();
                    if (droppedId) {
                      attemptSortToBucket(droppedId, bucketKey);
                    }
                  }}
                  onClick={() => {
                    if (!selectedSortItemId) {
                      setSortFeedback({
                        type: 'retry',
                        message: 'First tap or drag a picture card above!',
                      });
                      return;
                    }
                    attemptSortToBucket(selectedSortItemId, bucketKey);
                  }}
                  className={`min-h-[150px] p-5 rounded-[1.8rem] border-4 border-dashed text-left flex flex-col justify-between gap-3 transition-all cursor-pointer ${cardBorder} ${
                    selectedSortItemId ? 'ring-4 ring-amber-300/60' : ''
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="text-3xl">{bucket.emoji}</span>
                      <div>
                        <div className="text-lg sm:text-xl font-display font-black text-slate-900">
                          {bucket.label}
                        </div>
                        <div className="text-xs font-bold text-slate-600">
                          Drop or tap to sort here
                        </div>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-white text-xs font-black text-slate-800 border border-slate-200">
                      {itemsInBucket.length} items
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {itemsInBucket.map((placed) => (
                      <span
                        key={placed.id}
                        className="px-3 py-1 rounded-full bg-white border border-emerald-300 text-xs font-black text-emerald-950 shadow-xs"
                      >
                        ✓ {placed.label}
                      </span>
                    ))}
                  </div>
                </button>
              );
            })}
          </div>

          {sortFeedback && (
            <div
              className={`p-4 rounded-2xl border-2 font-black text-sm flex items-center gap-2.5 ${
                sortFeedback.type === 'success'
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                  : 'bg-amber-50 border-amber-300 text-amber-950'
              }`}
            >
              {allSortingSolved ? (
                <Trophy className="w-5 h-5 text-amber-600 shrink-0" />
              ) : (
                <Sparkles className="w-5 h-5 text-emerald-600 shrink-0" />
              )}
              <span>{sortFeedback.message}</span>
            </div>
          )}
        </div>
      )}

      {/* OPTION / PICTURE SELECTION GAMES (Including Pattern Completion) */}
      {!isPairGame && !isSortingGame && game.options && (
        <div className="space-y-5">
          {/* Prompt Stage */}
          <div className="bg-gradient-to-br from-amber-50 via-sky-50 to-pink-50 rounded-3xl p-5 sm:p-6 border-2 border-amber-200 flex flex-col items-center justify-center text-center gap-4">
            {game.promptText && (
              <p className="text-2xl sm:text-3xl font-display font-black text-slate-900">
                {game.promptText}
              </p>
            )}

            {promptAsset && (
              <KgPictureAssetView
                asset={promptAsset}
                count={game.promptCount}
                size={game.promptCount && game.promptCount > 1 ? 'xl' : 'lg'}
              />
            )}

            {/* Visual Pattern Strip for complete_pattern */}
            {game.patternSequence && game.patternSequence.length > 0 && (
              <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                {game.patternSequence.map((node, idx) => {
                  const nodeAsset = getPictureAssetById(node.pictureId, pictureLibrary);
                  return (
                    <div
                      key={`${node.label}-${idx}`}
                      className={`min-w-[76px] min-h-[76px] p-2.5 rounded-2xl border-2 flex flex-col items-center justify-center ${
                        node.isMissing
                          ? 'bg-amber-200/70 border-dashed border-amber-600 text-amber-950'
                          : 'bg-white border-sky-200 shadow-xs'
                      }`}
                    >
                      {node.isMissing ? (
                        <span className="text-3xl font-display font-black">?</span>
                      ) : nodeAsset ? (
                        <KgPictureAssetView asset={nodeAsset} size="xs" />
                      ) : (
                        <span className="text-base font-black">{node.label}</span>
                      )}
                      {!node.isMissing && (
                        <span className="text-[11px] font-black text-slate-700 mt-1">
                          {node.label}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Large Touch-Friendly Visual Option Tiles */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3.5">
            {game.options.map((opt) => {
              const optAsset = getPictureAssetById(opt.pictureId, pictureLibrary);
              const isSelected = selectedOptionId === opt.id;
              const isWinningTile = isSelected && opt.isCorrect;
              const isWrongTile = isSelected && !opt.isCorrect;

              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleOptionSelect(opt.id, opt.isCorrect, opt.label)}
                  className={`min-h-[110px] p-4 rounded-3xl border-4 flex flex-col items-center justify-center gap-2.5 text-center transition-all cursor-pointer ${
                    isWinningTile
                      ? 'bg-emerald-50 border-emerald-500 scale-[1.03] shadow-md'
                      : isWrongTile
                        ? 'bg-amber-50 border-amber-400'
                        : 'bg-white border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/40 active:scale-[0.98]'
                  }`}
                >
                  {optAsset && (
                    <KgPictureAssetView
                      asset={optAsset}
                      count={opt.countingQuantity}
                      size="sm"
                    />
                  )}
                  <span className="text-lg sm:text-xl font-display font-black text-slate-900">
                    {opt.label}
                  </span>
                </button>
              );
            })}
          </div>

          {optionFeedback && (
            <div
              className={`p-4 rounded-2xl border-2 font-black text-sm flex items-center gap-2.5 ${
                optionFeedback.correct
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                  : 'bg-amber-50 border-amber-300 text-amber-950'
              }`}
            >
              {optionFeedback.correct ? (
                <Trophy className="w-5 h-5 text-amber-600 shrink-0" />
              ) : (
                <Sparkles className="w-5 h-5 text-amber-600 shrink-0" />
              )}
              <span>{optionFeedback.message}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
