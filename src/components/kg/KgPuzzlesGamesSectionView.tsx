import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  RotateCcw,
  Sparkles,
  Trophy,
  Volume2,
  XCircle,
} from 'lucide-react';
import type { KgClassLevel } from '../../types';
import type { KgPictureAsset } from '../../data/kg/kgPictureLibrary';
import type { KgLanguageCode } from '../../data/kg/kgPhase3RhymesAndStoriesData';
import {
  KG_PUZZLE_TYPE_META,
  type KgPuzzleActivityItem,
  type KgPuzzleActivityType,
  type KgPuzzleDifficulty,
} from '../../data/kg/kgPhase4PuzzlesData';
import { getMergedKgPuzzleActivities } from '../../services/kgCmsFirestoreService';
import { kgAudioService } from '../../services/kgAudioService';
import {
  recordKgPuzzleCompleted,
  type KgPhase1ProgressState,
} from '../../services/kgProgressService';
import { KgPictureAssetView } from './KgPictureAssetView';

export interface KgPuzzlesGamesSectionViewProps {
  kgClass: KgClassLevel;
  classDisplayName: string;
  pictureLibrary: KgPictureAsset[];
  progress: KgPhase1ProgressState;
  isAdminPreview?: boolean;
  cmsRevision: number;
  onProgressChange: (next: KgPhase1ProgressState) => void;
}

function deterministicShuffle<T>(arr: T[], seedStr: string): T[] {
  const out = [...arr];
  let seed = 0;
  for (let i = 0; i < seedStr.length; i++) {
    seed = (seed * 31 + seedStr.charCodeAt(i)) >>> 0;
  }
  for (let i = out.length - 1; i > 0; i--) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const j = seed % (i + 1);
    const tmp = out[i];
    out[i] = out[j];
    out[j] = tmp;
  }
  return out;
}

export const KgPuzzlesGamesSectionView: React.FC<KgPuzzlesGamesSectionViewProps> = ({
  kgClass,
  classDisplayName,
  pictureLibrary,
  progress,
  isAdminPreview = false,
  cmsRevision,
  onProgressChange,
}) => {
  const [activeLang, setActiveLang] = useState<KgLanguageCode>('en-IN');
  const [difficultyFilter, setDifficultyFilter] = useState<KgPuzzleDifficulty | 'all'>('all');
  const [typeFilter, setTypeFilter] = useState<KgPuzzleActivityType | 'all'>('all');
  const [selectedPuzzleId, setSelectedPuzzleId] = useState<string>('');
  const [runNonce, setRunNonce] = useState<number>(0);

  const pictureMap = useMemo(() => {
    const map = new Map<string, KgPictureAsset>();
    pictureLibrary.forEach((p) => map.set(p.id, p));
    return map;
  }, [pictureLibrary]);

  const allPuzzles = useMemo(() => {
    void cmsRevision;
    return getMergedKgPuzzleActivities(kgClass, { includeUnpublished: false });
  }, [kgClass, cmsRevision]);

  const filteredPuzzles = useMemo(() => {
    return allPuzzles.filter((p) => {
      if (difficultyFilter !== 'all' && p.difficulty !== difficultyFilter) return false;
      if (typeFilter !== 'all' && p.puzzleType !== typeFilter) return false;
      return true;
    });
  }, [allPuzzles, difficultyFilter, typeFilter]);

  const activePuzzle = useMemo(() => {
    if (filteredPuzzles.length === 0) return null;
    return filteredPuzzles.find((p) => p.id === selectedPuzzleId) || filteredPuzzles[0];
  }, [filteredPuzzles, selectedPuzzleId]);

  useEffect(() => {
    if (filteredPuzzles.length > 0 && !filteredPuzzles.some((p) => p.id === selectedPuzzleId)) {
      setSelectedPuzzleId(filteredPuzzles[0].id);
    }
  }, [filteredPuzzles, selectedPuzzleId]);

  // Shared Feedback State
  const [solved, setSolved] = useState<boolean>(false);
  const [feedbackBanner, setFeedbackBanner] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);

  // 1. Option-based quiz state (odd_one_out, complete_picture, pattern_complete, logical_thinking)
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);

  // 2. Pair Matching state (picture_match, shape_match, animal_object_match)
  const [selectedLeftPairId, setSelectedLeftPairId] = useState<string | null>(null);
  const [matchedPairIds, setMatchedPairIds] = useState<string[]>([]);
  const [pairMistakes, setPairMistakes] = useState<number>(0);

  // 3. Jigsaw Grid state
  const [jigsawTiles, setJigsawTiles] = useState<number[]>([]);
  const [selectedTileIdx, setSelectedTileIdx] = useState<number | null>(null);
  const [jigsawSwaps, setJigsawSwaps] = useState<number>(0);

  // 4. Memory Card Flip state
  const [memoryDeck, setMemoryDeck] = useState<
    Array<{ uid: string; pairId: string; label: string; pictureId: string }>
  >([]);
  const [flippedIndices, setFlippedIndices] = useState<number[]>([]);
  const [matchedMemoryIds, setMatchedMemoryIds] = useState<string[]>([]);
  const [memoryMoves, setMemoryMoves] = useState<number>(0);

  // 5. Picture Sequence Ordering state
  const [shuffledSteps, setShuffledSteps] = useState<NonNullable<KgPuzzleActivityItem['sequenceSteps']>>([]);
  const [selectedSequenceIds, setSelectedSequenceIds] = useState<string[]>([]);

  const markPuzzleSolved = useCallback(
    (puzzle: KgPuzzleActivityItem, score: number, total: number) => {
      setSolved(true);
      kgAudioService.playSuccessChime();
      const next = recordKgPuzzleCompleted(progress, puzzle.id, score, total, isAdminPreview);
      onProgressChange(next);
    },
    [progress, isAdminPreview, onProgressChange]
  );

  // Initialize state whenever activePuzzle or runNonce changes
  useEffect(() => {
    setSolved(false);
    setFeedbackBanner(null);
    setSelectedOptionId(null);
    setSelectedLeftPairId(null);
    setMatchedPairIds([]);
    setPairMistakes(0);
    setSelectedTileIdx(null);
    setJigsawSwaps(0);
    setFlippedIndices([]);
    setMatchedMemoryIds([]);
    setMemoryMoves(0);
    setSelectedSequenceIds([]);

    if (!activePuzzle) return;

    if (activePuzzle.puzzleType === 'jigsaw') {
      const n = activePuzzle.jigsawGridSize === 3 ? 9 : 4;
      const ordered = Array.from({ length: n }, (_, i) => i);
      let scrambled = deterministicShuffle(ordered, `${activePuzzle.id}-${runNonce + 1}`);
      if (scrambled.every((v, idx) => v === idx)) {
        // Ensure puzzle starts scrambled
        scrambled = [...scrambled.slice(1), scrambled[0]];
      }
      setJigsawTiles(scrambled);
    }

    if (activePuzzle.puzzleType === 'memory_cards' && activePuzzle.memoryPictureIds) {
      const doubled = activePuzzle.memoryPictureIds.flatMap((m) => [
        { uid: `${m.id}-a`, pairId: m.id, label: m.label, pictureId: m.pictureId },
        { uid: `${m.id}-b`, pairId: m.id, label: m.label, pictureId: m.pictureId },
      ]);
      setMemoryDeck(deterministicShuffle(doubled, `${activePuzzle.id}-${runNonce + 1}`));
    }

    if (activePuzzle.puzzleType === 'picture_sequence' && activePuzzle.sequenceSteps) {
      let scrambled = deterministicShuffle(
        activePuzzle.sequenceSteps,
        `${activePuzzle.id}-${runNonce + 2}`
      );
      if (scrambled.every((s, idx) => s.order === idx + 1) && scrambled.length > 1) {
        scrambled = [scrambled[scrambled.length - 1], ...scrambled.slice(0, -1)];
      }
      setShuffledSteps(scrambled);
    }
  }, [activePuzzle, runNonce]);

  const handleRestartPuzzle = () => {
    setRunNonce((n) => n + 1);
  };

  // Speak instruction cleanly in chosen language
  const handleSpeakInstruction = () => {
    if (!activePuzzle) return;
    const text =
      activeLang === 'hi-IN'
        ? activePuzzle.instructionHi
        : activeLang === 'mr-IN'
          ? activePuzzle.instructionMr
          : activePuzzle.instruction;
    void kgAudioService.playPronunciation(text, { lang: activeLang });
  };

  // Option-based answer check
  const handleSelectOption = (optId: string, isCorrect: boolean) => {
    if (!activePuzzle || solved) return;
    setSelectedOptionId(optId);
    if (isCorrect) {
      setFeedbackBanner({ ok: true, text: 'Awesome! That is the exact right answer!' });
      markPuzzleSolved(activePuzzle, 1, 1);
    } else {
      kgAudioService.playCardFlipSound();
      setFeedbackBanner({ ok: false, text: 'Nice try! Look closely and pick another card!' });
    }
  };

  // Pair matching logic
  const shuffledRightPairs = useMemo(() => {
    if (!activePuzzle?.pairs) return [];
    return deterministicShuffle(activePuzzle.pairs, `${activePuzzle.id}-right-${runNonce}`);
  }, [activePuzzle, runNonce]);

  const handleSelectRightPair = (rightId: string) => {
    if (!activePuzzle?.pairs || !selectedLeftPairId || solved) return;
    if (matchedPairIds.includes(rightId)) return;

    if (selectedLeftPairId === rightId) {
      kgAudioService.playCardFlipSound();
      const nextMatched = [...matchedPairIds, rightId];
      setMatchedPairIds(nextMatched);
      setSelectedLeftPairId(null);
      setFeedbackBanner({ ok: true, text: 'Great match! Keep going!' });

      if (nextMatched.length === activePuzzle.pairs.length) {
        const total = activePuzzle.pairs.length;
        const score = Math.max(1, total - Math.min(pairMistakes, total - 1));
        setFeedbackBanner({ ok: true, text: 'All pairs matched perfectly!' });
        markPuzzleSolved(activePuzzle, score, total);
      }
    } else {
      kgAudioService.playCardFlipSound();
      setPairMistakes((m) => m + 1);
      setSelectedLeftPairId(null);
      setFeedbackBanner({ ok: false, text: 'Oops! Try matching a different pair!' });
    }
  };

  // Jigsaw tile swap handler
  const handleTapJigsawTile = (idx: number) => {
    if (!activePuzzle || solved) return;
    if (selectedTileIdx === null) {
      setSelectedTileIdx(idx);
      kgAudioService.playCardFlipSound();
      return;
    }
    if (selectedTileIdx === idx) {
      setSelectedTileIdx(null);
      return;
    }

    const nextTiles = [...jigsawTiles];
    const tmp = nextTiles[selectedTileIdx];
    nextTiles[selectedTileIdx] = nextTiles[idx];
    nextTiles[idx] = tmp;
    setJigsawTiles(nextTiles);
    setSelectedTileIdx(null);
    const nextSwaps = jigsawSwaps + 1;
    setJigsawSwaps(nextSwaps);

    if (nextTiles.every((val, pos) => val === pos)) {
      setFeedbackBanner({
        ok: true,
        text: `Amazing! Jigsaw solved in ${nextSwaps} swaps!`,
      });
      markPuzzleSolved(activePuzzle, 1, 1);
    }
  };

  // Memory card flip handler
  const handleFlipMemoryCard = (idx: number) => {
    if (!activePuzzle || solved) return;
    const card = memoryDeck[idx];
    if (!card) return;
    if (matchedMemoryIds.includes(card.pairId) || flippedIndices.includes(idx)) return;
    if (flippedIndices.length >= 2) return;

    kgAudioService.playCardFlipSound();
    const nextFlipped = [...flippedIndices, idx];
    setFlippedIndices(nextFlipped);

    if (nextFlipped.length === 2) {
      setMemoryMoves((m) => m + 1);
      const first = memoryDeck[nextFlipped[0]];
      const second = memoryDeck[nextFlipped[1]];
      if (first.pairId === second.pairId) {
        const nextMatched = [...matchedMemoryIds, first.pairId];
        setMatchedMemoryIds(nextMatched);
        setFlippedIndices([]);
        setFeedbackBanner({ ok: true, text: `Matched ${first.label}!` });
        if (
          activePuzzle.memoryPictureIds &&
          nextMatched.length === activePuzzle.memoryPictureIds.length
        ) {
          setFeedbackBanner({
            ok: true,
            text: `Memory Champion! Found all pairs in ${memoryMoves + 1} moves!`,
          });
          markPuzzleSolved(
            activePuzzle,
            activePuzzle.memoryPictureIds.length,
            activePuzzle.memoryPictureIds.length
          );
        }
      } else {
        setFeedbackBanner({ ok: false, text: 'Not a match — remember where those cards are!' });
        setTimeout(() => {
          setFlippedIndices([]);
        }, 700);
      }
    }
  };

  // Picture Sequence Ordering handler
  const handleTapSequenceStep = (step: NonNullable<KgPuzzleActivityItem['sequenceSteps']>[number]) => {
    if (!activePuzzle?.sequenceSteps || solved) return;
    if (selectedSequenceIds.includes(step.id)) return;
    const expectedOrder = selectedSequenceIds.length + 1;

    if (step.order === expectedOrder) {
      kgAudioService.playCardFlipSound();
      const nextSelected = [...selectedSequenceIds, step.id];
      setSelectedSequenceIds(nextSelected);
      setFeedbackBanner({ ok: true, text: `Step ${expectedOrder} placed correctly!` });

      if (nextSelected.length === activePuzzle.sequenceSteps.length) {
        setFeedbackBanner({ ok: true, text: 'Perfect sequence from start to finish!' });
        markPuzzleSolved(
          activePuzzle,
          activePuzzle.sequenceSteps.length,
          activePuzzle.sequenceSteps.length
        );
      }
    } else {
      kgAudioService.playCardFlipSound();
      setFeedbackBanner({
        ok: false,
        text: `Look for Step #${expectedOrder} next!`,
      });
    }
  };

  const titleText = activePuzzle
    ? activeLang === 'hi-IN'
      ? activePuzzle.titleHi
      : activeLang === 'mr-IN'
        ? activePuzzle.titleMr
        : activePuzzle.title
    : '';

  const instructionText = activePuzzle
    ? activeLang === 'hi-IN'
      ? activePuzzle.instructionHi
      : activeLang === 'mr-IN'
        ? activePuzzle.instructionMr
        : activePuzzle.instruction
    : '';

  return (
    <div className="space-y-5">
      {/* Header & Filters */}
      <div className="bg-white rounded-[2rem] p-5 sm:p-6 border-4 border-indigo-200 shadow-md space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-indigo-100 text-indigo-900 border border-indigo-300 text-xs font-black uppercase">
                🧩 Puzzles &amp; Brain Games • {classDisplayName}
              </span>
              <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300 text-xs font-black">
                {progress.completedPuzzleIds.length} / {allPuzzles.length} Solved
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-display font-black text-slate-900 mt-1">
              10 Visual Brain Games &amp; Logic Puzzles
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Language Switcher */}
            <div className="flex items-center bg-slate-100 p-1 rounded-2xl border border-slate-200">
              {(
                [
                  { code: 'en-IN', label: 'EN' },
                  { code: 'hi-IN', label: 'हिंदी' },
                  { code: 'mr-IN', label: 'मराठी' },
                ] as const
              ).map((l) => (
                <button
                  key={l.code}
                  type="button"
                  onClick={() => setActiveLang(l.code)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-black cursor-pointer transition-all ${
                    activeLang === l.code
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'text-slate-700 hover:bg-white'
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </div>

            {/* Difficulty Filter */}
            {(['all', 'easy', 'medium', 'challenging'] as const).map((diff) => (
              <button
                key={diff}
                type="button"
                onClick={() => setDifficultyFilter(diff)}
                className={`px-3 py-1.5 rounded-xl text-xs font-black border cursor-pointer capitalize ${
                  difficultyFilter === diff
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {diff === 'all' ? 'All Levels' : diff}
              </button>
            ))}
          </div>
        </div>

        {/* Type Filter + Puzzle Selector Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setTypeFilter('all')}
            className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-black border cursor-pointer ${
              typeFilter === 'all'
                ? 'bg-indigo-600 text-white border-indigo-700'
                : 'bg-slate-50 text-slate-700 border-slate-200'
            }`}
          >
            ✨ All 10 Types ({allPuzzles.length})
          </button>
          {(Object.keys(KG_PUZZLE_TYPE_META) as KgPuzzleActivityType[]).map((ptype) => {
            const meta = KG_PUZZLE_TYPE_META[ptype];
            return (
              <button
                key={ptype}
                type="button"
                onClick={() => setTypeFilter(ptype)}
                className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-black border flex items-center gap-1.5 cursor-pointer ${
                  typeFilter === ptype
                    ? 'bg-indigo-600 text-white border-indigo-700'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-indigo-50'
                }`}
              >
                <span>{meta.emoji}</span>
                <span>{meta.label}</span>
              </button>
            );
          })}
        </div>

        {/* Individual Puzzle Selector Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-5 gap-2.5">
          {filteredPuzzles.map((puz, idx) => {
            const isSelected = activePuzzle?.id === puz.id;
            const isSolved = progress.completedPuzzleIds.includes(puz.id);
            const meta = KG_PUZZLE_TYPE_META[puz.puzzleType];
            return (
              <button
                key={puz.id}
                type="button"
                onClick={() => setSelectedPuzzleId(puz.id)}
                className={`p-3 rounded-2xl border-2 text-left transition-all cursor-pointer flex flex-col justify-between gap-1.5 ${
                  isSelected
                    ? 'bg-indigo-600 text-white border-indigo-700 shadow-md scale-[1.02]'
                    : 'bg-slate-50 hover:bg-indigo-50 text-slate-900 border-slate-200'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xl">{puz.emoji}</span>
                  {isSolved ? (
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500 text-white text-[10px] font-black">
                      ★ Solved
                    </span>
                  ) : (
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-black capitalize ${
                        isSelected ? 'bg-white/20 text-white' : 'bg-white text-slate-600 border border-slate-200'
                      }`}
                    >
                      {puz.difficulty}
                    </span>
                  )}
                </div>
                <p className="text-xs font-black leading-tight line-clamp-2">
                  {idx + 1}. {activeLang === 'hi-IN' ? puz.titleHi : activeLang === 'mr-IN' ? puz.titleMr : puz.title}
                </p>
                <span
                  className={`text-[10px] font-bold ${
                    isSelected ? 'text-indigo-100' : 'text-slate-500'
                  }`}
                >
                  {meta.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ==================================================================== */}
      {/* ACTIVE PUZZLE PLAYGROUND */}
      {/* ==================================================================== */}
      {activePuzzle ? (
        <div className="bg-white rounded-[2rem] p-5 sm:p-8 border-4 border-sky-200 shadow-xl space-y-6">
          {/* Puzzle Title & Audio Instructions */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b-2 border-slate-100 pb-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`px-3 py-1 rounded-full text-xs font-black border ${
                    KG_PUZZLE_TYPE_META[activePuzzle.puzzleType].badgeCls
                  }`}
                >
                  {KG_PUZZLE_TYPE_META[activePuzzle.puzzleType].emoji}{' '}
                  {KG_PUZZLE_TYPE_META[activePuzzle.puzzleType].label}
                </span>
                <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-800 text-xs font-black capitalize">
                  Difficulty: {activePuzzle.difficulty}
                </span>
              </div>
              <h3 className="text-xl sm:text-2xl font-display font-black text-slate-900">
                {activePuzzle.emoji} {titleText}
              </h3>
              <p className="text-xs sm:text-sm font-bold text-slate-700">{instructionText}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleSpeakInstruction}
                className="px-4 py-2.5 rounded-2xl bg-yellow-300 hover:bg-yellow-200 text-slate-950 font-black text-xs flex items-center gap-1.5 border-2 border-yellow-500 cursor-pointer"
              >
                <Volume2 className="w-4 h-4" />
                <span>Hear Instruction</span>
              </button>
              <button
                type="button"
                onClick={handleRestartPuzzle}
                className="px-4 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-900 font-black text-xs flex items-center gap-1.5 border border-slate-300 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Restart</span>
              </button>
            </div>
          </div>

          {/* Visual Feedback Banner */}
          {feedbackBanner && (
            <div
              className={`p-3.5 rounded-2xl border-2 font-black text-xs sm:text-sm flex items-center gap-2.5 ${
                feedbackBanner.ok
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                  : 'bg-rose-50 border-rose-300 text-rose-950'
              }`}
            >
              {feedbackBanner.ok ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              ) : (
                <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
              )}
              <span>{feedbackBanner.text}</span>
            </div>
          )}

          {/* ENGINE A: JIGSAW PUZZLE (2×2 Nursery/LKG or 3×3 UKG) */}
          {activePuzzle.puzzleType === 'jigsaw' && activePuzzle.jigsawPictureId && (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-7 flex flex-col items-center gap-3">
                <p className="text-xs font-black uppercase text-slate-500">
                  Tap 2 tiles to swap • Swaps: {jigsawSwaps}
                </p>
                {(() => {
                  const gridN = activePuzzle.jigsawGridSize === 3 ? 3 : 2;
                  const targetAsset = pictureMap.get(activePuzzle.jigsawPictureId!);
                  return (
                    <div
                      className={`grid ${
                        gridN === 3 ? 'grid-cols-3' : 'grid-cols-2'
                      } gap-1.5 bg-slate-200 p-2.5 rounded-3xl border-4 border-amber-300 shadow-lg w-full max-w-[360px] aspect-square`}
                    >
                      {jigsawTiles.map((pieceId, slotIdx) => {
                        const row = Math.floor(pieceId / gridN);
                        const col = pieceId % gridN;
                        const isPicked = selectedTileIdx === slotIdx;
                        const isCorrectSpot = pieceId === slotIdx;
                        return (
                          <button
                            key={slotIdx}
                            type="button"
                            onClick={() => handleTapJigsawTile(slotIdx)}
                            className={`relative overflow-hidden rounded-2xl border-4 transition-all cursor-pointer bg-white ${
                              isPicked
                                ? 'border-amber-500 scale-95 ring-4 ring-amber-300 z-10'
                                : isCorrectSpot && solved
                                  ? 'border-emerald-500'
                                  : 'border-white hover:border-sky-400'
                            }`}
                          >
                            {/* Scaled crop of target picture for this jigsaw piece */}
                            <div
                              style={{
                                width: `${gridN * 100}%`,
                                height: `${gridN * 100}%`,
                                transform: `translate(-${(col * 100) / gridN}%, -${
                                  (row * 100) / gridN
                                }%)`,
                              }}
                              className="pointer-events-none"
                            >
                              <KgPictureAssetView
                                asset={targetAsset}
                                size="xl"
                                className="w-full h-full [&>div]:w-full [&>div]:h-full [&>div]:rounded-none"
                              />
                            </div>
                            <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded-md bg-black/55 text-white text-[10px] font-black">
                              {pieceId + 1}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  );
                })()}
              </div>

              {/* Miniature Target Reference Card */}
              <div className="md:col-span-5 bg-amber-50 rounded-3xl p-5 border-2 border-amber-200 text-center space-y-3">
                <p className="text-xs font-black uppercase text-amber-900">
                  Target Picture Guide
                </p>
                <KgPictureAssetView
                  asset={pictureMap.get(activePuzzle.jigsawPictureId)}
                  size="lg"
                  showCaption
                />
                <p className="text-xs font-bold text-slate-600">
                  Arrange pieces 1 to {activePuzzle.jigsawGridSize === 3 ? 9 : 4} so the picture matches this guide!
                </p>
              </div>
            </div>
          )}

          {/* ENGINE B: MEMORY CARD FLIP GAME */}
          {activePuzzle.puzzleType === 'memory_cards' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs font-black text-slate-600 bg-slate-50 px-4 py-2.5 rounded-2xl border border-slate-200">
                <span>
                  Pairs Found: {matchedMemoryIds.length} /{' '}
                  {activePuzzle.memoryPictureIds?.length || 0}
                </span>
                <span>Moves: {memoryMoves}</span>
              </div>

              <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 max-w-2xl mx-auto">
                {memoryDeck.map((card, idx) => {
                  const isFaceUp =
                    flippedIndices.includes(idx) || matchedMemoryIds.includes(card.pairId);
                  const isMatched = matchedMemoryIds.includes(card.pairId);
                  const asset = pictureMap.get(card.pictureId);
                  return (
                    <button
                      key={card.uid}
                      type="button"
                      onClick={() => handleFlipMemoryCard(idx)}
                      className={`aspect-square rounded-3xl border-4 p-2 flex flex-col items-center justify-center transition-all cursor-pointer ${
                        isMatched
                          ? 'bg-emerald-50 border-emerald-400 shadow-sm'
                          : isFaceUp
                            ? 'bg-white border-sky-400 shadow-md'
                            : 'bg-gradient-to-br from-indigo-500 to-purple-600 border-white text-white shadow-[0_5px_0_#4338ca] hover:scale-[1.03]'
                      }`}
                    >
                      {isFaceUp ? (
                        <>
                          <KgPictureAssetView asset={asset} size="sm" />
                          <span className="text-[11px] font-black text-slate-900 mt-1 truncate max-w-full">
                            {card.label}
                          </span>
                        </>
                      ) : (
                        <span className="text-3xl font-black">?</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* ENGINE C: PAIR MATCHING (picture_match, shape_match, animal_object_match) */}
          {(activePuzzle.puzzleType === 'picture_match' ||
            activePuzzle.puzzleType === 'shape_match' ||
            activePuzzle.puzzleType === 'animal_object_match') &&
            activePuzzle.pairs && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2.5">
                  <p className="text-xs font-black uppercase text-slate-500">
                    1. Pick Left Item
                  </p>
                  {activePuzzle.pairs.map((pair) => {
                    const isDone = matchedPairIds.includes(pair.id);
                    const isSelected = selectedLeftPairId === pair.id;
                    return (
                      <button
                        key={pair.id}
                        type="button"
                        disabled={isDone || solved}
                        onClick={() => setSelectedLeftPairId(pair.id)}
                        className={`w-full p-3.5 rounded-2xl border-3 flex items-center gap-3 text-left transition-all cursor-pointer ${
                          isDone
                            ? 'bg-emerald-50 border-emerald-400 text-emerald-950 opacity-75'
                            : isSelected
                              ? 'bg-indigo-600 border-indigo-700 text-white shadow-md scale-[1.01]'
                              : 'bg-slate-50 hover:bg-indigo-50 border-slate-200 text-slate-900'
                        }`}
                      >
                        {pair.leftPictureId && (
                          <KgPictureAssetView
                            asset={pictureMap.get(pair.leftPictureId)}
                            size="sm"
                          />
                        )}
                        <span className="text-sm font-black flex-1">{pair.leftLabel}</span>
                        {isDone && <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />}
                      </button>
                    );
                  })}
                </div>

                <div className="space-y-2.5">
                  <p className="text-xs font-black uppercase text-slate-500">
                    2. Tap Matching Picture
                  </p>
                  {shuffledRightPairs.map((pair) => {
                    const isDone = matchedPairIds.includes(pair.id);
                    return (
                      <button
                        key={pair.id}
                        type="button"
                        disabled={isDone || solved}
                        onClick={() => handleSelectRightPair(pair.id)}
                        className={`w-full p-3.5 rounded-2xl border-3 flex items-center gap-3 text-left transition-all cursor-pointer ${
                          isDone
                            ? 'bg-emerald-50 border-emerald-400 text-emerald-950 opacity-75'
                            : selectedLeftPairId
                              ? 'bg-amber-50 hover:bg-amber-100 border-amber-300 text-slate-900'
                              : 'bg-slate-50 border-slate-200 text-slate-700'
                        }`}
                      >
                        <KgPictureAssetView
                          asset={pictureMap.get(pair.rightPictureId)}
                          size="sm"
                        />
                        <span className="text-sm font-black flex-1">{pair.rightLabel}</span>
                        {isDone && <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

          {/* ENGINE D: PICTURE SEQUENCING */}
          {activePuzzle.puzzleType === 'picture_sequence' && activePuzzle.sequenceSteps && (
            <div className="space-y-5">
              {/* Ordered Timeline Slots */}
              <div className="p-4 rounded-3xl bg-indigo-50 border-2 border-indigo-200 space-y-2">
                <p className="text-xs font-black uppercase text-indigo-900">
                  Your Ordered Sequence ({selectedSequenceIds.length} /{' '}
                  {activePuzzle.sequenceSteps.length})
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {activePuzzle.sequenceSteps.map((slot, idx) => {
                    const placedId = selectedSequenceIds[idx];
                    const placedStep = placedId
                      ? activePuzzle.sequenceSteps!.find((s) => s.id === placedId)
                      : null;
                    return (
                      <div
                        key={slot.id}
                        className={`p-3 rounded-2xl border-2 text-center min-h-[120px] flex flex-col items-center justify-center gap-1.5 ${
                          placedStep
                            ? 'bg-white border-emerald-400 shadow-xs'
                            : 'bg-white/60 border-dashed border-indigo-300'
                        }`}
                      >
                        <span className="px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-900 text-[10px] font-black">
                          Step {idx + 1}
                        </span>
                        {placedStep ? (
                          <>
                            <KgPictureAssetView
                              asset={pictureMap.get(placedStep.pictureId)}
                              size="sm"
                            />
                            <span className="text-xs font-black text-slate-900">
                              {placedStep.label}
                            </span>
                          </>
                        ) : (
                          <span className="text-xs font-bold text-slate-400">Waiting...</span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Shuffled Step Choices */}
              <div className="space-y-2">
                <p className="text-xs font-black uppercase text-slate-500">
                  Tap Cards Below in Order (1 → {activePuzzle.sequenceSteps.length}):
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {shuffledSteps.map((step) => {
                    const isUsed = selectedSequenceIds.includes(step.id);
                    return (
                      <button
                        key={step.id}
                        type="button"
                        disabled={isUsed || solved}
                        onClick={() => handleTapSequenceStep(step)}
                        className={`p-4 rounded-3xl border-3 flex flex-col items-center gap-2 transition-all cursor-pointer ${
                          isUsed
                            ? 'bg-emerald-50 border-emerald-300 opacity-45'
                            : 'bg-white hover:bg-amber-50 border-slate-200 hover:border-amber-400 shadow-xs'
                        }`}
                      >
                        <KgPictureAssetView asset={pictureMap.get(step.pictureId)} size="md" />
                        <span className="text-xs font-black text-slate-900 text-center">
                          {step.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ENGINE E: OPTION-BASED VISUAL PUZZLES (odd_one_out, complete_picture, pattern_complete, logical_thinking) */}
          {(activePuzzle.puzzleType === 'odd_one_out' ||
            activePuzzle.puzzleType === 'complete_picture' ||
            activePuzzle.puzzleType === 'pattern_complete' ||
            activePuzzle.puzzleType === 'logical_thinking') && (
            <div className="space-y-5">
              {/* Optional Visual Prompt or Pattern Strip */}
              {(activePuzzle.promptPictureId || activePuzzle.promptText) && (
                <div className="p-5 rounded-3xl bg-sky-50 border-2 border-sky-200 flex flex-col sm:flex-row items-center justify-center gap-4 text-center sm:text-left">
                  {activePuzzle.promptPictureId && (
                    <KgPictureAssetView
                      asset={pictureMap.get(activePuzzle.promptPictureId)}
                      size="md"
                    />
                  )}
                  {activePuzzle.promptText && (
                    <p className="text-lg sm:text-xl font-display font-black text-slate-900">
                      {activePuzzle.promptText}
                    </p>
                  )}
                </div>
              )}

              {activePuzzle.patternTokens && (
                <div className="p-4 rounded-3xl bg-amber-50 border-2 border-amber-200 flex flex-wrap items-center justify-center gap-3">
                  {activePuzzle.patternTokens.map((tok, i) => (
                    <div
                      key={i}
                      className={`p-3 rounded-2xl border-2 flex flex-col items-center gap-1 min-w-[76px] ${
                        tok.isMissing
                          ? 'bg-yellow-200 border-amber-500 animate-pulse'
                          : 'bg-white border-amber-200'
                      }`}
                    >
                      {tok.pictureId ? (
                        <KgPictureAssetView asset={pictureMap.get(tok.pictureId)} size="sm" />
                      ) : (
                        <span className="w-12 h-12 flex items-center justify-center text-2xl font-black text-amber-900">
                          ?
                        </span>
                      )}
                      <span className="text-[11px] font-black text-slate-900">{tok.label}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Option Cards */}
              {activePuzzle.options && (
                <div className="grid grid-cols-1 sm:grid-cols-3 md:grid-cols-4 gap-4">
                  {activePuzzle.options.map((opt) => {
                    const isPicked = selectedOptionId === opt.id;
                    const showGood = isPicked && opt.isCorrect;
                    const showBad = isPicked && !opt.isCorrect;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={solved}
                        onClick={() => handleSelectOption(opt.id, opt.isCorrect)}
                        className={`p-5 rounded-3xl border-4 flex flex-col items-center gap-3 transition-all cursor-pointer ${
                          showGood
                            ? 'bg-emerald-50 border-emerald-500 shadow-lg scale-[1.02]'
                            : showBad
                              ? 'bg-rose-50 border-rose-400'
                              : 'bg-white hover:bg-indigo-50 border-slate-200 hover:border-indigo-400 shadow-sm'
                        }`}
                      >
                        {opt.pictureId && (
                          <KgPictureAssetView asset={pictureMap.get(opt.pictureId)} size="md" />
                        )}
                        <span className="text-sm font-black text-slate-900 text-center">
                          {opt.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Completion Celebration Strip */}
          {solved && (
            <div className="p-5 rounded-3xl bg-gradient-to-r from-emerald-500 via-teal-500 to-sky-500 text-white flex flex-col sm:flex-row items-center justify-between gap-4 shadow-md">
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 rounded-2xl bg-white/25 flex items-center justify-center text-3xl shrink-0">
                  🏆
                </div>
                <div>
                  <p className="text-lg font-display font-black flex items-center gap-1.5">
                    <Trophy className="w-5 h-5 text-yellow-300" />
                    <span>Puzzle Completed!</span>
                  </p>
                  <p className="text-xs font-extrabold text-white/95">
                    {isAdminPreview
                      ? 'Preview Mode: Progress is not saved in Read-Only Preview.'
                      : 'Star badge recorded in your progress report!'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleRestartPuzzle}
                  className="px-4 py-2.5 rounded-2xl bg-white/20 hover:bg-white/30 text-white font-black text-xs cursor-pointer"
                >
                  Replay
                </button>
                {filteredPuzzles.length > 1 && (
                  <button
                    type="button"
                    onClick={() => {
                      const curIdx = filteredPuzzles.findIndex((p) => p.id === activePuzzle.id);
                      const nextIdx = (curIdx + 1) % filteredPuzzles.length;
                      setSelectedPuzzleId(filteredPuzzles[nextIdx].id);
                    }}
                    className="px-4 py-2.5 rounded-2xl bg-yellow-300 hover:bg-yellow-200 text-slate-950 font-black text-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>Next Puzzle →</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-white rounded-3xl p-10 border-2 border-slate-200 text-center space-y-2">
          <Award className="w-10 h-10 text-indigo-500 mx-auto" />
          <p className="text-base font-display font-black text-slate-900">
            No puzzles match that filter
          </p>
          <button
            type="button"
            onClick={() => {
              setDifficultyFilter('all');
              setTypeFilter('all');
            }}
            className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-black cursor-pointer"
          >
            Show All {classDisplayName} Puzzles
          </button>
        </div>
      )}
    </div>
  );
};
