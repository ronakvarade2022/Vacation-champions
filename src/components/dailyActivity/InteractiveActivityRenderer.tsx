import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, HelpCircle, RotateCcw, Sparkles, XCircle } from 'lucide-react';
import type { ActivityEvaluationResult, DailyActivityItem } from '../../types/dailyActivity';
import {
  ActivityDiagramSvgScene,
  AnalogClockSvg,
  GeometrySvgVisual,
} from './ActivitySvgScenes';

interface InteractiveActivityRendererProps {
  activity: DailyActivityItem;
  submittedResult?: ActivityEvaluationResult | null;
  onSubmitAnswer: (userResponse: unknown) => void;
  /** Teacher Classroom Demo Mode can reveal answer on demand */
  teacherRevealAnswer?: boolean;
  isTeacherMode?: boolean;
  largeProjectorMode?: boolean;
}

export const InteractiveActivityRenderer: React.FC<InteractiveActivityRendererProps> = ({
  activity,
  submittedResult = null,
  onSubmitAnswer,
  teacherRevealAnswer = false,
  isTeacherMode = false,
  largeProjectorMode = false,
}) => {
  const payload = activity.interactivePayload;
  const kind = activity.activityType;
  const isLocked = Boolean(submittedResult);
  const showExplanation = isLocked || teacherRevealAnswer;

  // Interactive local states per activity type
  const [textInput, setTextInput] = useState('');
  const [selectedChoice, setSelectedChoice] = useState<string>('');
  const [orderedIndices, setOrderedIndices] = useState<number[]>([]);
  const [shadedCount, setShadedCount] = useState<number>(0);

  // Pair matching (tables_sprint, synonym_antonym)
  const [activeLeftPairId, setActiveLeftPairId] = useState<string | null>(null);
  const [pairMatches, setPairMatches] = useState<Record<string, string>>({});

  // Diagram / Map hotspots
  const [selectedLabelChip, setSelectedLabelChip] = useState<string | null>(null);
  const [activeHotspotId, setActiveHotspotId] = useState<string | null>(null);
  const [hotspotAssignments, setHotspotAssignments] = useState<Record<string, string>>({});

  // Bucket Classifier
  const [selectedBucketItemId, setSelectedBucketItemId] = useState<string | null>(null);
  const [bucketAssignments, setBucketAssignments] = useState<Record<string, string>>({});

  // Science Simulations
  const [simValue, setSimValue] = useState<number>(payload.simConfig?.initialVal ?? 25);
  const [circuitSwitchClosed, setCircuitSwitchClosed] = useState<boolean>(false);
  const [circuitBridgeMaterial, setCircuitBridgeMaterial] = useState<'copper' | 'plastic'>('plastic');

  // Memory Flip Pairs
  const [flippedCardIndices, setFlippedCardIndices] = useState<number[]>([]);
  const [matchedPairIds, setMatchedPairIds] = useState<string[]>([]);

  // Money Rupee Cash Tray
  const [addedCoins, setAddedCoins] = useState<number[]>([]);

  // Analog Clock Setter
  const [clockHour, setClockHour] = useState<number>(12);
  const [clockMinute, setClockMinute] = useState<number>(0);

  // Reset internal control state whenever activity.id changes
  useEffect(() => {
    setTextInput('');
    setSelectedChoice('');
    setOrderedIndices([]);
    setShadedCount(0);
    setActiveLeftPairId(null);
    setPairMatches({});
    setSelectedLabelChip(null);
    setActiveHotspotId(payload.hotspots?.[0]?.id ?? null);
    setHotspotAssignments({});
    setSelectedBucketItemId(payload.bucketItems?.[0]?.id ?? null);
    setBucketAssignments({});
    setSimValue(payload.simConfig?.initialVal ?? 25);
    setCircuitSwitchClosed(false);
    setCircuitBridgeMaterial('plastic');
    setFlippedCardIndices([]);
    setMatchedPairIds([]);
    setAddedCoins([]);
    setClockHour(12);
    setClockMinute(0);
  }, [activity.id]);

  // Shuffled right-side values for pair matching
  const rightOptionsShuffled = useMemo(() => {
    const pairs = payload.pairs || [];
    const rights = pairs.map((p) => p.right);
    return [...rights].sort((a, b) => a.localeCompare(b));
  }, [activity.id, payload.pairs]);

  // Memory board cards
  const memoryCards = useMemo(() => {
    const pairs = payload.pairs || [];
    const deck: Array<{ id: string; pairId: string; text: string }> = [];
    pairs.forEach((p, idx) => {
      deck.push({ id: `${p.pairId}_L_${idx}`, pairId: p.pairId, text: p.left });
      deck.push({ id: `${p.pairId}_R_${idx}`, pairId: p.pairId, text: p.right });
    });
    // Deterministic interleave shuffle based on activity.id
    return deck.sort((a, b) => {
      const ha = a.id.charCodeAt(0) + a.text.length;
      const hb = b.id.charCodeAt(0) + b.text.length;
      return ha - hb;
    });
  }, [activity.id, payload.pairs]);

  const rupeeTotal = addedCoins.reduce((acc, v) => acc + v, 0);

  const canSubmit = (): boolean => {
    if (isLocked) return false;
    if (
      kind === 'math_calc' ||
      kind === 'missing_number' ||
      kind === 'geometry_builder' ||
      kind === 'missing_letters'
    ) {
      return textInput.trim().length > 0;
    }
    if (
      kind === 'word_builder' ||
      kind === 'jumble_word' ||
      kind === 'number_sort' ||
      kind === 'sentence_arrange' ||
      kind === 'timeline_order'
    ) {
      if (kind === 'word_builder') return orderedIndices.length >= 2;
      return orderedIndices.length === (payload.tiles?.length || 0) && orderedIndices.length > 0;
    }
    if (kind === 'fraction_builder') return shadedCount > 0;
    if (kind === 'grammar_apply' || kind === 'picture_vocab' || kind === 'pattern_visual' || kind === 'odd_one_out') {
      return selectedChoice.length > 0;
    }
    if (kind === 'synonym_antonym' || kind === 'tables_sprint') {
      return Object.keys(pairMatches).length === (payload.pairs?.length || 0);
    }
    if (kind === 'diagram_label' || kind === 'map_identify') {
      return Object.keys(hotspotAssignments).length === (payload.hotspots?.length || 0);
    }
    if (kind === 'classify_buckets') {
      return Object.keys(bucketAssignments).length === (payload.bucketItems?.length || 0);
    }
    if (kind === 'science_sim') return true;
    if (kind === 'memory_pairs') {
      return matchedPairIds.length === (payload.pairs?.length || 0);
    }
    if (kind === 'money_shop') return rupeeTotal > 0;
    if (kind === 'clock_calendar') return true;
    return false;
  };

  const handleSubmit = () => {
    if (!canSubmit()) return;
    if (kind === 'math_calc' || kind === 'missing_number' || kind === 'geometry_builder') {
      onSubmitAnswer(textInput.trim());
    } else if (kind === 'missing_letters') {
      // Reconstruct completed word if user typed full word OR clicked letter chips
      onSubmitAnswer(textInput.trim());
    } else if (kind === 'word_builder' || kind === 'jumble_word') {
      const tiles = payload.tiles || [];
      onSubmitAnswer(orderedIndices.map((idx) => tiles[idx]).join(''));
    } else if (kind === 'number_sort' || kind === 'sentence_arrange' || kind === 'timeline_order') {
      const tiles = payload.tiles || [];
      onSubmitAnswer(orderedIndices.map((idx) => tiles[idx]));
    } else if (kind === 'fraction_builder') {
      onSubmitAnswer(shadedCount);
    } else if (kind === 'grammar_apply' || kind === 'picture_vocab' || kind === 'pattern_visual' || kind === 'odd_one_out') {
      onSubmitAnswer(selectedChoice);
    } else if (kind === 'synonym_antonym' || kind === 'tables_sprint') {
      onSubmitAnswer(pairMatches);
    } else if (kind === 'diagram_label' || kind === 'map_identify') {
      onSubmitAnswer(hotspotAssignments);
    } else if (kind === 'classify_buckets') {
      onSubmitAnswer(bucketAssignments);
    } else if (kind === 'science_sim') {
      if (payload.simType === 'circuit_switch') {
        onSubmitAnswer(
          circuitSwitchClosed && circuitBridgeMaterial === 'copper'
            ? 'CLOSED_COPPER'
            : 'OPEN_OR_INSULATED'
        );
      } else {
        onSubmitAnswer(simValue);
      }
    } else if (kind === 'memory_pairs') {
      onSubmitAnswer(matchedPairIds.length === (payload.pairs?.length || 0) ? 'ALL_MATCHED' : 'INCOMPLETE');
    } else if (kind === 'money_shop') {
      onSubmitAnswer(rupeeTotal);
    } else if (kind === 'clock_calendar') {
      onSubmitAnswer(`${clockHour}:${String(clockMinute).padStart(2, '0')}`);
    }
  };

  const handleMemoryCardTap = (cardIndex: number) => {
    if (isLocked) return;
    const card = memoryCards[cardIndex];
    if (!card || matchedPairIds.includes(card.pairId)) return;
    if (flippedCardIndices.includes(cardIndex)) return;

    if (flippedCardIndices.length === 0) {
      setFlippedCardIndices([cardIndex]);
    } else if (flippedCardIndices.length === 1) {
      const firstIdx = flippedCardIndices[0];
      const firstCard = memoryCards[firstIdx];
      const nextFlipped = [firstIdx, cardIndex];
      setFlippedCardIndices(nextFlipped);

      if (firstCard && firstCard.pairId === card.pairId) {
        setTimeout(() => {
          setMatchedPairIds((prev) =>
            prev.includes(card.pairId) ? prev : [...prev, card.pairId]
          );
          setFlippedCardIndices([]);
        }, 350);
      } else {
        setTimeout(() => {
          setFlippedCardIndices([]);
        }, 750);
      }
    }
  };

  const formatCorrectAnswerDisplay = (): string => {
    const ans = activity.correctAnswer;
    if (Array.isArray(ans)) return ans.join(' → ');
    if (ans && typeof ans === 'object') {
      if (payload.hotspots) {
        return payload.hotspots
          .map((hp, i) => `${i + 1}. ${(ans as Record<string, string>)[hp.id] || hp.correctLabel}`)
          .join(' • ');
      }
      if (payload.bucketItems) {
        return payload.bucketItems
          .map((bi) => `${bi.label} → ${payload.buckets?.find((b) => b.id === (ans as Record<string, string>)[bi.id])?.label || ''}`)
          .join(' • ');
      }
      return Object.entries(ans as Record<string, string>)
        .map(([k, v]) => `${k}: ${v}`)
        .join(' • ');
    }
    if (kind === 'grammar_apply' || kind === 'picture_vocab' || kind === 'pattern_visual' || kind === 'odd_one_out') {
      const matchChoice = payload.choices?.find(
        (c) => c.id === String(ans) || c.label === String(ans)
      );
      return matchChoice ? matchChoice.label : String(ans);
    }
    return String(ans);
  };

  return (
    <div className={`space-y-5 ${largeProjectorMode ? 'text-base sm:text-lg' : ''}`}>
      {/* Activity Header & Metadata (clean separator typography, zero pill clutter) */}
      <div className="space-y-2 border-b border-slate-200 pb-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-extrabold text-indigo-700 tracking-wide">
            {activity.subject} &middot; {activity.chapterOrTopic} &middot;{' '}
            <span
              className={
                activity.difficulty === 'Easy'
                  ? 'text-emerald-700'
                  : activity.difficulty === 'Medium'
                    ? 'text-amber-700'
                    : 'text-rose-700'
              }
            >
              {activity.difficulty}
            </span>
          </div>
          <div className="text-xs font-bold text-slate-600 tabular-nums">
            Reward: +{activity.starsReward} Stars
          </div>
        </div>
        <h3
          className={`font-display font-black text-slate-900 ${
            largeProjectorMode ? 'text-2xl sm:text-3xl' : 'text-lg sm:text-xl'
          }`}
        >
          {activity.title}
        </h3>
        <p
          className={`text-slate-700 font-medium leading-relaxed ${
            largeProjectorMode ? 'text-lg sm:text-xl' : 'text-sm sm:text-base'
          }`}
        >
          {activity.prompt}
        </p>
      </div>

      {/* ==================== INTERACTIVE SANDBOX AREA ==================== */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4 shadow-2xs">
        {/* 1. Numeric Keypad Activities: math_calc, missing_number, geometry_builder */}
        {(kind === 'math_calc' || kind === 'missing_number' || kind === 'geometry_builder') && (
          <div className="space-y-4">
            {kind === 'geometry_builder' && (
              <GeometrySvgVisual svgKey={payload.geometrySvgKey} />
            )}
            {payload.expression && (
              <div className="rounded-xl bg-slate-900 text-amber-300 px-4 py-3 text-center font-mono text-lg sm:text-2xl font-black tracking-wide tabular-nums">
                {payload.expression}
              </div>
            )}
            <div className="max-w-xs mx-auto space-y-3">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  inputMode="decimal"
                  disabled={isLocked}
                  value={textInput}
                  onChange={(e) => setTextInput(e.target.value)}
                  placeholder={payload.numericPlaceholder || 'Type answer'}
                  className="w-full px-4 py-3 rounded-xl border-2 border-slate-300 focus:border-indigo-600 focus:outline-hidden text-center text-xl font-black text-slate-900 tabular-nums bg-slate-50"
                />
                {payload.unitLabel && (
                  <span className="text-sm font-black text-slate-600 shrink-0">
                    {payload.unitLabel}
                  </span>
                )}
              </div>
              {!isLocked && (
                <div className="grid grid-cols-4 gap-2">
                  {['1', '2', '3', '-', '4', '5', '6', '.', '7', '8', '9', '0'].map((key) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setTextInput((prev) => prev + key)}
                      className="min-h-[44px] rounded-xl bg-slate-100 hover:bg-indigo-100 text-slate-900 font-black text-base cursor-pointer border border-slate-200 transition-colors"
                    >
                      {key}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setTextInput((prev) => prev.slice(0, -1))}
                    className="col-span-2 min-h-[44px] rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 font-bold text-xs cursor-pointer border border-amber-200"
                  >
                    Backspace
                  </button>
                  <button
                    type="button"
                    onClick={() => setTextInput('')}
                    className="col-span-2 min-h-[44px] rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-800 font-bold text-xs cursor-pointer border border-rose-200"
                  >
                    Clear
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* 2. Missing Letters Slot Input */}
        {kind === 'missing_letters' && (
          <div className="space-y-4 text-center">
            <div className="rounded-xl bg-indigo-50 border border-indigo-200 px-4 py-3 text-xl sm:text-2xl font-mono font-black tracking-[0.25em] text-indigo-950">
              {payload.maskedWord}
            </div>
            {payload.tiles && payload.tiles.length > 0 && (
              <div className="text-xs text-slate-600 font-semibold">
                Hint Vowel/Letter Bank: {payload.tiles.join(' · ')}
              </div>
            )}
            <input
              type="text"
              disabled={isLocked}
              value={textInput}
              onChange={(e) => setTextInput(e.target.value.toUpperCase())}
              placeholder="Type the complete word..."
              className="w-full max-w-sm mx-auto block px-4 py-3 rounded-xl border-2 border-slate-300 focus:border-indigo-600 focus:outline-hidden text-center text-lg font-black uppercase tracking-widest text-slate-900"
            />
          </div>
        )}

        {/* 3. Tile Tap Order Builders: word_builder, jumble_word, number_sort, sentence_arrange, timeline_order */}
        {(kind === 'word_builder' ||
          kind === 'jumble_word' ||
          kind === 'number_sort' ||
          kind === 'sentence_arrange' ||
          kind === 'timeline_order') && (
          <div className="space-y-4">
            <div className="min-h-[60px] rounded-2xl border-2 border-dashed border-indigo-300 bg-indigo-50/60 p-3 flex flex-wrap items-center gap-2">
              {orderedIndices.length === 0 ? (
                <span className="text-xs font-semibold text-slate-500">
                  Tap tiles below in the right order to place them here...
                </span>
              ) : (
                orderedIndices.map((tileIdx, pos) => (
                  <button
                    key={`${tileIdx}-${pos}`}
                    type="button"
                    disabled={isLocked}
                    onClick={() =>
                      setOrderedIndices((prev) => prev.filter((_, i) => i !== pos))
                    }
                    className="min-h-[42px] px-3.5 py-2 rounded-xl bg-indigo-600 text-white font-black text-sm shadow-2xs cursor-pointer hover:bg-rose-600 transition-colors"
                  >
                    {kind === 'timeline_order' ? `${pos + 1}. ` : ''}
                    {payload.tiles?.[tileIdx]}
                  </button>
                ))
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              {(payload.tiles || []).map((tile, idx) => {
                const used = orderedIndices.includes(idx);
                return (
                  <button
                    key={`${tile}-${idx}`}
                    type="button"
                    disabled={isLocked || used}
                    onClick={() => setOrderedIndices((prev) => [...prev, idx])}
                    className={`min-h-[44px] px-4 py-2 rounded-xl border-2 font-black text-sm transition-all cursor-pointer ${
                      used
                        ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-default opacity-50'
                        : 'bg-white hover:bg-sky-50 text-slate-900 border-slate-300 hover:border-indigo-500 shadow-2xs'
                    }`}
                  >
                    {tile}
                  </button>
                );
              })}
              {!isLocked && orderedIndices.length > 0 && (
                <button
                  type="button"
                  onClick={() => setOrderedIndices([])}
                  className="min-h-[44px] px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs inline-flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* 4. Visual Fraction Builder (Clickable SVG Bar or Pie Segments) */}
        {kind === 'fraction_builder' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs font-extrabold text-slate-700">
              <span>Tap segments to shade fraction:</span>
              <span className="text-base text-indigo-700 tabular-nums">
                Selected: {shadedCount} / {payload.totalParts || 4}
              </span>
            </div>

            {payload.shapeMode === 'circle' ? (
              <svg viewBox="0 0 180 180" className="w-44 h-44 mx-auto">
                {Array.from({ length: payload.totalParts || 4 }).map((_, i) => {
                  const total = payload.totalParts || 4;
                  const a0 = (i * 2 * Math.PI) / total - Math.PI / 2;
                  const a1 = ((i + 1) * 2 * Math.PI) / total - Math.PI / 2;
                  const r = 74;
                  const x0 = 90 + r * Math.cos(a0);
                  const y0 = 90 + r * Math.sin(a0);
                  const x1 = 90 + r * Math.cos(a1);
                  const y1 = 90 + r * Math.sin(a1);
                  const largeArc = (a1 - a0) > Math.PI ? 1 : 0;
                  const d = `M 90 90 L ${x0} ${y0} A ${r} ${r} 0 ${largeArc} 1 ${x1} ${y1} Z`;
                  const isFilled = i < shadedCount;
                  return (
                    <path
                      key={i}
                      d={d}
                      fill={isFilled ? '#4f46e5' : '#f1f5f9'}
                      stroke="#1e293b"
                      strokeWidth="2"
                      className={isLocked ? '' : 'cursor-pointer hover:opacity-90'}
                      onClick={() => {
                        if (isLocked) return;
                        setShadedCount(isFilled && i === shadedCount - 1 ? i : i + 1);
                      }}
                    />
                  );
                })}
              </svg>
            ) : (
              <div
                className="grid gap-1.5 max-w-lg mx-auto"
                style={{
                  gridTemplateColumns: `repeat(${payload.totalParts || 4}, minmax(0, 1fr))`,
                }}
              >
                {Array.from({ length: payload.totalParts || 4 }).map((_, i) => {
                  const filled = i < shadedCount;
                  return (
                    <button
                      key={i}
                      type="button"
                      disabled={isLocked}
                      onClick={() => setShadedCount(filled && i === shadedCount - 1 ? i : i + 1)}
                      className={`h-16 rounded-xl border-2 font-black text-sm transition-all cursor-pointer ${
                        filled
                          ? 'bg-indigo-600 text-white border-indigo-700 shadow-xs'
                          : 'bg-slate-100 hover:bg-indigo-100 text-slate-600 border-slate-300'
                      }`}
                    >
                      1/{payload.totalParts}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* 5. Interactive Choice Cards: grammar_apply, picture_vocab, pattern_visual, odd_one_out */}
        {(kind === 'grammar_apply' ||
          kind === 'picture_vocab' ||
          kind === 'pattern_visual' ||
          kind === 'odd_one_out') && (
          <div className="space-y-4">
            {kind === 'picture_vocab' && payload.pictureSvgKey && (
              <ActivityDiagramSvgScene sceneKey={payload.pictureSvgKey} />
            )}
            {kind === 'grammar_apply' && payload.sentenceTemplate && (
              <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 text-base sm:text-lg font-bold text-slate-900">
                {payload.sentenceTemplate.replace(
                  '____',
                  selectedChoice ? `[ ${selectedChoice} ]` : '[ ____ ]'
                )}
              </div>
            )}
            {kind === 'pattern_visual' && payload.tiles && (
              <div className="flex flex-wrap items-center justify-center gap-2 py-2">
                {payload.tiles.map((t, idx) => (
                  <span
                    key={idx}
                    className="px-4 py-2.5 rounded-xl bg-slate-900 text-white font-black text-base tabular-nums"
                  >
                    {t}
                  </span>
                ))}
                <span className="px-4 py-2.5 rounded-xl bg-indigo-100 border-2 border-indigo-500 text-indigo-900 font-black text-base tabular-nums">
                  {selectedChoice
                    ? payload.choices?.find((c) => c.id === selectedChoice)?.label
                    : '?'}
                </span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {(payload.choices || []).map((ch) => {
                const matchVal = kind === 'grammar_apply' ? ch.label : ch.id;
                const isPicked = selectedChoice === matchVal;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    disabled={isLocked}
                    onClick={() => setSelectedChoice(matchVal)}
                    className={`min-h-[48px] p-3.5 rounded-xl border-2 text-left transition-all cursor-pointer flex items-center justify-between gap-2 ${
                      isPicked
                        ? 'bg-indigo-600 text-white border-indigo-700 shadow-xs'
                        : 'bg-slate-50 hover:bg-indigo-50 text-slate-900 border-slate-200 hover:border-indigo-400'
                    }`}
                  >
                    <div>
                      <div className="font-black text-sm">{ch.label}</div>
                      {ch.sublabel && (
                        <div className={`text-xs ${isPicked ? 'text-indigo-100' : 'text-slate-500'}`}>
                          {ch.sublabel}
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 6. Pair Match Connector: synonym_antonym, tables_sprint */}
        {(kind === 'synonym_antonym' || kind === 'tables_sprint') && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="text-xs font-black text-slate-600">1. Tap Left Item</div>
              {(payload.pairs || []).map((p) => {
                const matchedRight = pairMatches[p.pairId];
                const isActive = activeLeftPairId === p.pairId;
                return (
                  <button
                    key={p.pairId}
                    type="button"
                    disabled={isLocked}
                    onClick={() => setActiveLeftPairId(p.pairId)}
                    className={`w-full min-h-[46px] px-3.5 py-2.5 rounded-xl border-2 text-left text-xs sm:text-sm font-black flex items-center justify-between gap-2 cursor-pointer ${
                      isActive
                        ? 'bg-indigo-600 text-white border-indigo-700'
                        : matchedRight
                          ? 'bg-emerald-50 text-emerald-900 border-emerald-400'
                          : 'bg-slate-50 text-slate-900 border-slate-200 hover:border-indigo-400'
                    }`}
                  >
                    <span>{p.left}</span>
                    {matchedRight && (
                      <span className="text-xs font-bold opacity-90">&rarr; {matchedRight}</span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="space-y-2">
              <div className="text-xs font-black text-slate-600">2. Tap Matching Right Value</div>
              {rightOptionsShuffled.map((rightVal) => {
                const alreadyAssigned = Object.values(pairMatches).includes(rightVal);
                return (
                  <button
                    key={rightVal}
                    type="button"
                    disabled={isLocked || !activeLeftPairId}
                    onClick={() => {
                      if (!activeLeftPairId) return;
                      setPairMatches((prev) => ({
                        ...prev,
                        [activeLeftPairId]: rightVal,
                      }));
                      // Auto-advance to next unmatched left item
                      const nextUnmatched = (payload.pairs || []).find(
                        (p) => p.pairId !== activeLeftPairId && !pairMatches[p.pairId]
                      );
                      setActiveLeftPairId(nextUnmatched ? nextUnmatched.pairId : null);
                    }}
                    className={`w-full min-h-[46px] px-3.5 py-2.5 rounded-xl border-2 text-left text-xs sm:text-sm font-black cursor-pointer transition-all ${
                      alreadyAssigned
                        ? 'bg-sky-50 text-sky-900 border-sky-300'
                        : activeLeftPairId
                          ? 'bg-white text-slate-900 border-indigo-300 hover:bg-indigo-50'
                          : 'bg-slate-100 text-slate-500 border-slate-200 cursor-not-allowed'
                    }`}
                  >
                    {rightVal}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 7. Diagram Label & Geography Map Hotspots */}
        {(kind === 'diagram_label' || kind === 'map_identify') && (
          <div className="space-y-4">
            <ActivityDiagramSvgScene
              sceneKey={payload.svgSceneKey || 'plant_parts'}
              hotspots={payload.hotspots}
              assignments={hotspotAssignments}
              activeHotspotId={activeHotspotId}
              showAnswers={showExplanation}
              onSelectHotspot={(id) => {
                if (isLocked) return;
                if (selectedLabelChip) {
                  setHotspotAssignments((prev) => ({ ...prev, [id]: selectedLabelChip }));
                  setSelectedLabelChip(null);
                  const nextOpen = (payload.hotspots || []).find(
                    (h) => h.id !== id && !hotspotAssignments[h.id]
                  );
                  setActiveHotspotId(nextOpen ? nextOpen.id : null);
                } else {
                  setActiveHotspotId(id);
                }
              }}
            />

            <div className="space-y-2">
              <div className="text-xs font-extrabold text-slate-700">
                {activeHotspotId
                  ? `Assigning Pin #${(payload.hotspots || []).findIndex((h) => h.id === activeHotspotId) + 1} — tap a label below:`
                  : 'Tap a numbered pin on the diagram or tap a label chip:'}
              </div>
              <div className="flex flex-wrap gap-2">
                {(payload.labelBank || []).map((lbl) => {
                  const used = Object.values(hotspotAssignments).includes(lbl);
                  const pickedChip = selectedLabelChip === lbl;
                  return (
                    <button
                      key={lbl}
                      type="button"
                      disabled={isLocked}
                      onClick={() => {
                        if (activeHotspotId) {
                          setHotspotAssignments((prev) => ({ ...prev, [activeHotspotId]: lbl }));
                          const nextOpen = (payload.hotspots || []).find(
                            (h) => h.id !== activeHotspotId && !hotspotAssignments[h.id]
                          );
                          setActiveHotspotId(nextOpen ? nextOpen.id : null);
                        } else {
                          setSelectedLabelChip(pickedChip ? null : lbl);
                        }
                      }}
                      className={`min-h-[42px] px-3.5 py-2 rounded-xl border-2 text-xs sm:text-sm font-black cursor-pointer transition-all ${
                        pickedChip
                          ? 'bg-indigo-600 text-white border-indigo-700'
                          : used
                            ? 'bg-emerald-50 text-emerald-900 border-emerald-400'
                            : 'bg-white hover:bg-indigo-50 text-slate-900 border-slate-300'
                      }`}
                    >
                      {lbl}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* 8. Bucket Classification Sorter */}
        {kind === 'classify_buckets' && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {(payload.bucketItems || []).map((bi) => {
                const assignedBucket = bucketAssignments[bi.id];
                const isSel = selectedBucketItemId === bi.id;
                return (
                  <button
                    key={bi.id}
                    type="button"
                    disabled={isLocked}
                    onClick={() => setSelectedBucketItemId(bi.id)}
                    className={`min-h-[42px] px-3.5 py-2 rounded-xl border-2 text-xs sm:text-sm font-black cursor-pointer ${
                      isSel
                        ? 'bg-indigo-600 text-white border-indigo-700'
                        : assignedBucket
                          ? 'bg-slate-100 text-slate-600 border-slate-300'
                          : 'bg-white text-slate-900 border-slate-300 hover:border-indigo-500'
                    }`}
                  >
                    {bi.label}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {(payload.buckets || []).map((bucket) => {
                const itemsInBucket = (payload.bucketItems || []).filter(
                  (bi) => bucketAssignments[bi.id] === bucket.id
                );
                return (
                  <div
                    key={bucket.id}
                    onClick={() => {
                      if (isLocked || !selectedBucketItemId) return;
                      setBucketAssignments((prev) => ({
                        ...prev,
                        [selectedBucketItemId]: bucket.id,
                      }));
                      const nextUnassigned = (payload.bucketItems || []).find(
                        (bi) => bi.id !== selectedBucketItemId && !bucketAssignments[bi.id]
                      );
                      setSelectedBucketItemId(nextUnassigned ? nextUnassigned.id : null);
                    }}
                    className={`rounded-2xl border-2 p-3.5 min-h-[120px] space-y-2 transition-all ${
                      selectedBucketItemId && !isLocked
                        ? 'border-indigo-400 bg-indigo-50/50 cursor-pointer hover:bg-indigo-50'
                        : 'border-slate-200 bg-slate-50'
                    }`}
                  >
                    <div className="text-xs font-black uppercase tracking-wide text-slate-800">
                      {bucket.label}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {itemsInBucket.length === 0 ? (
                        <span className="text-xs text-slate-400 font-medium">
                          {selectedBucketItemId ? 'Tap here to place selected item' : 'Empty'}
                        </span>
                      ) : (
                        itemsInBucket.map((bi) => (
                          <span
                            key={bi.id}
                            className="px-2.5 py-1 rounded-lg bg-white border border-slate-300 text-xs font-bold text-slate-800"
                          >
                            {bi.label}
                          </span>
                        ))
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 9. Interactive Science Simulation Labs */}
        {kind === 'science_sim' && (
          <div className="space-y-4">
            {payload.simType === 'states_of_matter' && (
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-black text-slate-700">
                    {payload.simConfig?.substanceName || 'Water Sample'}
                  </span>
                  <span className="text-lg font-black text-indigo-700 tabular-nums">
                    {simValue}°C &middot;{' '}
                    {simValue <= 0 ? 'Solid (Ice)' : simValue >= 100 ? 'Gas (Steam)' : 'Liquid (Water)'}
                  </span>
                </div>
                <div className="h-14 rounded-xl border border-slate-300 bg-white flex items-center justify-center font-black text-sm text-slate-800">
                  {simValue <= 0
                    ? '❄️ Tightly Packed Ice Crystal Lattice'
                    : simValue >= 100
                      ? '💨 Rapidly Expanding Steam Vapour Molecules'
                      : '💧 Flowing Liquid Water Molecules'}
                </div>
                <input
                  type="range"
                  disabled={isLocked}
                  min={payload.simConfig?.minVal ?? -15}
                  max={payload.simConfig?.maxVal ?? 120}
                  step={payload.simConfig?.step ?? 5}
                  value={simValue}
                  onChange={(e) => setSimValue(Number(e.target.value))}
                  className="w-full accent-indigo-600 cursor-pointer"
                />
                <div className="flex justify-between text-[11px] font-bold text-slate-500 tabular-nums">
                  <span>-15°C (Freezing)</span>
                  <span>0°C (Melting Point)</span>
                  <span>100°C (Boiling Point)</span>
                </div>
              </div>
            )}

            {payload.simType === 'litmus_ph' && (
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-slate-700">pH Meter Reading</span>
                  <span className="text-lg font-black text-slate-900 tabular-nums">
                    pH {simValue} &middot;{' '}
                    {simValue < 7 ? 'Acidic' : simValue === 7 ? 'Neutral' : 'Basic / Alkaline'}
                  </span>
                </div>
                <div
                  className="h-12 rounded-xl border border-slate-300 flex items-center justify-center font-black text-sm text-white shadow-inner"
                  style={{
                    backgroundColor:
                      simValue <= 3
                        ? '#dc2626'
                        : simValue <= 6
                          ? '#f59e0b'
                          : simValue === 7
                            ? '#16a34a'
                            : simValue <= 10
                              ? '#0284c7'
                              : '#4f46e5',
                  }}
                >
                  Indicator Colour at pH {simValue}
                </div>
                <input
                  type="range"
                  disabled={isLocked}
                  min={0}
                  max={14}
                  step={1}
                  value={simValue}
                  onChange={(e) => setSimValue(Number(e.target.value))}
                  className="w-full accent-indigo-600 cursor-pointer"
                />
              </div>
            )}

            {payload.simType === 'circuit_switch' && (
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="text-sm font-black text-slate-900">
                    Bulb Status:{' '}
                    {circuitSwitchClosed && circuitBridgeMaterial === 'copper'
                      ? '💡 GLOWING BRIGHTLY'
                      : '⚫ OFF (Circuit Open / Non-Conductor)'}
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    disabled={isLocked}
                    onClick={() => setCircuitSwitchClosed((v) => !v)}
                    className={`min-h-[48px] px-4 py-2.5 rounded-xl border-2 font-black text-sm cursor-pointer ${
                      circuitSwitchClosed
                        ? 'bg-emerald-600 text-white border-emerald-700'
                        : 'bg-white text-slate-800 border-slate-300'
                    }`}
                  >
                    Switch: {circuitSwitchClosed ? 'CLOSED (ON)' : 'OPEN (OFF)'}
                  </button>
                  <button
                    type="button"
                    disabled={isLocked}
                    onClick={() =>
                      setCircuitBridgeMaterial((m) => (m === 'copper' ? 'plastic' : 'copper'))
                    }
                    className={`min-h-[48px] px-4 py-2.5 rounded-xl border-2 font-black text-sm cursor-pointer ${
                      circuitBridgeMaterial === 'copper'
                        ? 'bg-amber-600 text-white border-amber-700'
                        : 'bg-white text-slate-800 border-slate-300'
                    }`}
                  >
                    Test Bridge: {circuitBridgeMaterial === 'copper' ? 'Copper Wire' : 'Plastic Strip'}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* 10. Memory Flip-and-Match Pairs */}
        {kind === 'memory_pairs' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs font-black text-slate-700">
              <span>Match all {payload.pairs?.length || 4} pairs:</span>
              <span className="tabular-nums text-emerald-700">
                {matchedPairIds.length} / {payload.pairs?.length || 4} Pairs Matched
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {memoryCards.map((card, idx) => {
                const isMatched = matchedPairIds.includes(card.pairId);
                const isFaceUp = isMatched || flippedCardIndices.includes(idx) || isLocked;
                return (
                  <button
                    key={card.id}
                    type="button"
                    disabled={isLocked || isMatched}
                    onClick={() => handleMemoryCardTap(idx)}
                    className={`min-h-[68px] p-2.5 rounded-xl border-2 font-black text-xs sm:text-sm transition-all cursor-pointer flex items-center justify-center text-center ${
                      isMatched
                        ? 'bg-emerald-100 border-emerald-500 text-emerald-950'
                        : isFaceUp
                          ? 'bg-indigo-600 border-indigo-700 text-white'
                          : 'bg-slate-800 hover:bg-slate-700 border-slate-900 text-amber-300'
                    }`}
                  >
                    {isFaceUp ? card.text : '?'}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 11. Indian Rupee Money & Shopping Cashier Tray */}
        {kind === 'money_shop' && (
          <div className="space-y-4">
            <div className="rounded-xl bg-emerald-950 text-white p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs font-bold text-emerald-300">
                  {payload.itemPriceText || `Target Amount: ₹${payload.targetAmount}`}
                </div>
                <div className="text-2xl font-black tabular-nums mt-0.5">
                  Paid in Tray: ₹{rupeeTotal}
                </div>
              </div>
              {!isLocked && addedCoins.length > 0 && (
                <button
                  type="button"
                  onClick={() => setAddedCoins([])}
                  className="px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-black cursor-pointer"
                >
                  Clear Tray
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              {(payload.denominations || [1, 2, 5, 10, 20, 50, 100, 200, 500]).map((denom) => (
                <button
                  key={denom}
                  type="button"
                  disabled={isLocked}
                  onClick={() => setAddedCoins((prev) => [...prev, denom])}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 border-2 border-amber-300 text-amber-950 font-black text-sm tabular-nums cursor-pointer"
                >
                  + ₹{denom}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 12. Interactive Analog Clock Setter */}
        {kind === 'clock_calendar' && (
          <div className="space-y-4 text-center">
            <AnalogClockSvg hour={clockHour} minute={clockMinute} />
            <div className="text-xl font-black text-slate-900 tabular-nums">
              {clockHour}:{String(clockMinute).padStart(2, '0')}
            </div>
            {!isLocked && (
              <div className="flex flex-wrap items-center justify-center gap-3">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setClockHour((h) => (h === 1 ? 12 : h - 1))}
                    className="min-h-[42px] px-3 rounded-xl bg-slate-100 hover:bg-slate-200 font-black text-xs cursor-pointer"
                  >
                    -1 Hr
                  </button>
                  <button
                    type="button"
                    onClick={() => setClockHour((h) => (h === 12 ? 1 : h + 1))}
                    className="min-h-[42px] px-3 rounded-xl bg-indigo-100 hover:bg-indigo-200 text-indigo-900 font-black text-xs cursor-pointer"
                  >
                    +1 Hr
                  </button>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setClockMinute((m) => (m - 5 + 60) % 60)}
                    className="min-h-[42px] px-3 rounded-xl bg-slate-100 hover:bg-slate-200 font-black text-xs cursor-pointer"
                  >
                    -5 Min
                  </button>
                  <button
                    type="button"
                    onClick={() => setClockMinute((m) => (m + 5) % 60)}
                    className="min-h-[42px] px-3 rounded-xl bg-indigo-100 hover:bg-indigo-200 text-indigo-900 font-black text-xs cursor-pointer"
                  >
                    +5 Min
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Submit Action (hidden once completed or in teacher preview before checking) */}
      {!isLocked && !isTeacherMode && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs font-semibold text-slate-500">
            Answer and step-by-step explanation unlock after you submit.
          </span>
          <button
            type="button"
            disabled={!canSubmit()}
            onClick={handleSubmit}
            className={`min-h-[46px] px-6 py-2.5 rounded-xl font-black text-sm transition-all cursor-pointer whitespace-nowrap shrink-0 ${
              canSubmit()
                ? 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm'
                : 'bg-slate-200 text-slate-500 cursor-not-allowed'
            }`}
          >
            Check &amp; Submit Answer
          </button>
        </div>
      )}

      {/* Teacher Classroom Interactive Self-Check Button */}
      {!isLocked && isTeacherMode && !teacherRevealAnswer && (
        <div className="flex flex-wrap items-center justify-end gap-3">
          <button
            type="button"
            disabled={!canSubmit()}
            onClick={handleSubmit}
            className={`min-h-[44px] px-5 py-2 rounded-xl font-black text-sm transition-all cursor-pointer whitespace-nowrap shrink-0 ${
              canSubmit()
                ? 'bg-teal-700 hover:bg-teal-800 text-white'
                : 'bg-slate-200 text-slate-500 cursor-not-allowed'
            }`}
          >
            Verify Classroom Response
          </button>
        </div>
      )}

      {/* Post-Submission Feedback & Explanation (STRICTLY HIDDEN BEFORE ATTEMPT / REVEAL) */}
      {showExplanation && (
        <div
          className={`rounded-2xl border p-4 space-y-2 ${
            submittedResult
              ? submittedResult.isCorrect
                ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                : 'bg-rose-50 border-rose-300 text-rose-950'
              : 'bg-sky-50 border-sky-300 text-slate-900'
          }`}
        >
          {submittedResult ? (
            <div className="flex items-center gap-2 font-black text-sm">
              {submittedResult.isCorrect ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              ) : (
                <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
              )}
              <span>{submittedResult.feedback}</span>
            </div>
          ) : (
            <div className="flex items-center gap-2 font-black text-sm text-sky-900">
              <Sparkles className="w-4 h-4 text-sky-600 shrink-0" />
              <span>Teacher Answer Key &amp; Classroom Explanation</span>
            </div>
          )}

          <div className="text-xs sm:text-sm font-extrabold">
            Correct Answer: <span className="underline">{formatCorrectAnswerDisplay()}</span>
          </div>
          <div className="text-xs sm:text-sm font-medium leading-relaxed flex items-start gap-1.5">
            <HelpCircle className="w-4 h-4 mt-0.5 shrink-0 opacity-75" />
            <span>{activity.explanation}</span>
          </div>
        </div>
      )}
    </div>
  );
};
