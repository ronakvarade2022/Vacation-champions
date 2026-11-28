import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Award,
  CheckCircle2,
  Gamepad2,
  RotateCcw,
  Sparkles,
  Timer,
} from 'lucide-react';
import type { ClassLevel, EducationBoard, SubjectName } from '../types';
import { ALL_10_CLASSES_META, getSubjectsForClass, getSubjectMeta } from '../data/classCurriculumConfig';
import { BOARD_META_LIST } from '../data/boards/boardMeta';
import { getEffectiveSyllabusForConsumer } from '../services/centralSyllabusService';
import { getStudyMaterialForChapter } from '../data/notes/studyMaterialsData';
import { resolveSubjectImprovementDomain } from '../services/subjectImprovementService';

interface EducationalGamesCentreViewProps {
  initialBoard?: EducationBoard;
  initialClass?: ClassLevel;
  initialSubject?: SubjectName;
  onBackHome: () => void;
}

type GameModeId =
  | 'matching_pairs'
  | 'word_scramble'
  | 'picture_identify'
  | 'math_puzzle'
  | 'science_sort'
  | 'memory_match'
  | 'fill_blanks'
  | 'timed_blitz';

const GAME_CATALOG: Array<{ id: GameModeId; label: string; desc: string }> = [
  { id: 'matching_pairs', label: 'Concept Matching', desc: 'Match chapter terms with verified definitions' },
  { id: 'word_scramble', label: 'Word & Spelling Game', desc: 'Unscramble key vocabulary from this chapter' },
  { id: 'picture_identify', label: 'Visual Identification', desc: 'Identify SVG scientific & geometry models' },
  { id: 'math_puzzle', label: 'Number & Logic Puzzle', desc: 'Solve fast arithmetic & pattern sequences' },
  { id: 'science_sort', label: 'Concept Sort Lab', desc: 'Classify items cleanly by core property' },
  { id: 'memory_match', label: 'Memory Card Match', desc: 'Flip & pair related chapter concepts' },
  { id: 'fill_blanks', label: 'Fill in the Blanks', desc: 'Complete key rules and textbook statements' },
  { id: 'timed_blitz', label: '30s Chapter Blitz', desc: 'Rapid-fire chapter recall against the clock' },
];

const VISUAL_ID_BANK = [
  { id: 'v1', shape: 'triangle', clue: '3-sided polygon with interior angle sum 180°', options: ['Triangle', 'Hexagon', 'Cylinder'], correct: 0 },
  { id: 'v2', shape: 'circuit', clue: 'Complete conducting loop with battery, wire and glowing load', options: ['Water Cycle', 'Closed Electric Circuit', 'Magnetic Compass'], correct: 1 },
  { id: 'v3', shape: 'leaf', clue: 'Primary plant organ carrying chlorophyll and stomata for photosynthesis', options: ['Root Cap', 'Green Leaf', 'Xylem Bark'], correct: 1 },
];

const SCIENCE_SORT_ITEMS = [
  { item: 'Sunlight Energy', bucket: 'Natural Resource' },
  { item: 'Xylem Vessel', bucket: 'Plant Transport' },
  { item: 'Copper Wire', bucket: 'Conductor' },
  { item: 'Condensation', bucket: 'Water Cycle' },
];

export const EducationalGamesCentreView: React.FC<EducationalGamesCentreViewProps> = ({
  initialBoard = 'Maharashtra',
  initialClass = 'Class 5',
  initialSubject,
  onBackHome,
}) => {
  const [board, setBoard] = useState<EducationBoard>(initialBoard);
  const [classLevel, setClassLevel] = useState<ClassLevel>(initialClass);
  const availableSubjects = useMemo(() => getSubjectsForClass(classLevel, board), [classLevel, board]);
  const [subject, setSubject] = useState<SubjectName>(() =>
    initialSubject && availableSubjects.includes(initialSubject)
      ? initialSubject
      : availableSubjects[0] || 'Mathematics'
  );

  useEffect(() => {
    if (!availableSubjects.includes(subject)) {
      setSubject(availableSubjects[0] || 'Mathematics');
    }
  }, [availableSubjects, subject]);

  const syllabus = useMemo(
    () =>
      getEffectiveSyllabusForConsumer({
        board,
        classLevel,
        subject,
        useVerifiedPipelineOverride: true,
      }),
    [board, classLevel, subject]
  );

  const isVerified = syllabus.mode === 'central_verified' && syllabus.structuredChapters.length > 0;
  const [chapterNumber, setChapterNumber] = useState<number>(1);
  useEffect(() => {
    if (syllabus.structuredChapters.length > 0) {
      setChapterNumber(syllabus.structuredChapters[0].chapterNumber);
    }
  }, [syllabus.entryId, syllabus.structuredChapters]);

  const chapterMaterial = useMemo(() => {
    if (!isVerified) return null;
    return getStudyMaterialForChapter(board, classLevel, subject, chapterNumber, 'English', true);
  }, [isVerified, board, classLevel, subject, chapterNumber]);

  const [activeGame, setActiveGame] = useState<GameModeId>('matching_pairs');
  const [totalScore, setTotalScore] = useState<number>(0);
  const [feedback, setFeedback] = useState<string>('');

  // Matching pairs state
  const matchingPairs = useMemo(() => {
    const defs = chapterMaterial?.keyDefinitions?.slice(0, 4) || [];
    if (defs.length >= 2) {
      return defs.map((d, i) => ({ id: `m-${i}`, term: d.term, meaning: d.meaning }));
    }
    return [
      { id: 'm-1', term: subject, meaning: `Core curriculum learning for ${classLevel}` },
      { id: 'm-2', term: chapterMaterial?.chapterTitle || 'Chapter Concept', meaning: 'Verified textbook learning unit' },
    ];
  }, [chapterMaterial, subject, classLevel]);
  const [selectedTermId, setSelectedTermId] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);

  // Word scramble state
  const scrambleTarget = useMemo(() => {
    const raw =
      chapterMaterial?.difficultWordsAndMeanings?.[0]?.word ||
      chapterMaterial?.keyDefinitions?.[0]?.term ||
      subject;
    const cleanWord = raw.replace(/[^a-zA-Z]/g, '').toUpperCase();
    return cleanWord.length >= 4 ? cleanWord.slice(0, 10) : 'LEARNING';
  }, [chapterMaterial, subject]);
  const scrambledWord = useMemo(
    () => scrambleTarget.split('').reverse().join(''),
    [scrambleTarget]
  );
  const [scrambleInput, setScrambleInput] = useState('');

  // Memory cards state
  const memoryCards = useMemo(() => {
    const base = matchingPairs.slice(0, 3).flatMap((p) => [
      { key: `${p.id}-a`, pairId: p.id, text: p.term },
      { key: `${p.id}-b`, pairId: p.id, text: p.meaning.slice(0, 42) },
    ]);
    return base.sort((a, b) => a.text.localeCompare(b.text));
  }, [matchingPairs]);
  const [flippedKeys, setFlippedKeys] = useState<string[]>([]);
  const [solvedPairIds, setSolvedPairIds] = useState<string[]>([]);

  // Number puzzle state
  const classNum = parseInt(String(classLevel).replace('Class ', ''), 10) || 5;
  const puzzleSeq = useMemo(() => {
    const step = classNum + 3;
    const start = classNum * 2;
    return {
      shown: [start, start + step, start + step * 2, start + step * 3],
      answer: start + step * 4,
    };
  }, [classNum]);
  const [puzzleGuess, setPuzzleGuess] = useState('');

  // Fill in the blank & Blitz state
  const [blankGuess, setBlankGuess] = useState('');
  const [blitzRunning, setBlitzRunning] = useState(false);
  const [blitzSeconds, setBlitzSeconds] = useState(30);
  const [blitzScore, setBlitzScore] = useState(0);
  const [blitzIdx, setBlitzIdx] = useState(0);

  useEffect(() => {
    setMatchedIds([]);
    setSelectedTermId(null);
    setFlippedKeys([]);
    setSolvedPairIds([]);
    setScrambleInput('');
    setPuzzleGuess('');
    setBlankGuess('');
    setFeedback('');
  }, [board, classLevel, subject, chapterNumber, activeGame]);

  useEffect(() => {
    if (!blitzRunning) return;
    if (blitzSeconds <= 0) {
      setBlitzRunning(false);
      return;
    }
    const t = setTimeout(() => setBlitzSeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [blitzRunning, blitzSeconds]);

  const blitzQuestions = useMemo<Array<{ prompt: string; options: string[]; answerText: string }>>(() => {
    const defs = (chapterMaterial?.keyDefinitions || []).filter(
      (d) => d.term.trim() && d.meaning.trim()
    );
    if (defs.length >= 2) {
      return defs.slice(0, 6).map((d, idx) => {
        const distractors = defs
          .filter((_, j) => j !== idx)
          .slice(0, 3)
          .map((other) => other.term);
        const options = [d.term, ...distractors];
        while (options.length < 4) {
          options.push(`Concept ${options.length + 1}`);
        }
        return {
          prompt: `Which term matches: "${d.meaning.slice(0, 120)}${d.meaning.length > 120 ? '...' : ''}"?`,
          options: options.slice(0, 4),
          answerText: d.term,
        };
      });
    }
    const qa = (chapterMaterial?.qaBank || []).filter(
      (q) => q.question.trim() && q.answer.trim()
    );
    if (qa.length >= 2) {
      return qa.slice(0, 6).map((q, idx) => {
        const distractors = qa
          .filter((_, j) => j !== idx)
          .slice(0, 3)
          .map((other) => other.answer.slice(0, 72));
        const correctShort = q.answer.slice(0, 72);
        const options = [correctShort, ...distractors];
        return {
          prompt: q.question,
          options,
          answerText: correctShort,
        };
      });
    }
    return [
      {
        prompt: `Which board curriculum is selected right now?`,
        options: [board, 'CBSE', 'ICSE', 'SSC'],
        answerText: board,
      },
      {
        prompt: `Which class is active for this chapter game?`,
        options: [classLevel, 'Class 12', 'Class 11', 'Pre-KG'],
        answerText: classLevel,
      },
    ];
  }, [chapterMaterial, board, classLevel]);

  const domain = resolveSubjectImprovementDomain(subject);
  const subjMeta = getSubjectMeta(subject, board);

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-5 space-y-6 pb-16">
      {/* Header */}
      <div className="bg-gradient-to-r from-[#0f2952] via-indigo-950 to-slate-900 rounded-3xl p-5 sm:p-7 text-white shadow-lg space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-extrabold cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>

          <div className="inline-flex items-center gap-2 text-xs font-black text-amber-300 tabular-nums">
            <Award className="w-4 h-4" />
            <span>Session Points: {totalScore} XP</span>
          </div>
        </div>

        <div>
          <h1 className="text-2xl sm:text-3xl font-display font-black flex items-center gap-2">
            <Gamepad2 className="w-7 h-7 text-amber-300" />
            <span>Subjectwise Educational Games &amp; Activities Centre</span>
          </h1>
          <p className="text-xs sm:text-sm text-sky-100 mt-1">
            Interactive learning games strictly connected to your selected Board, Class, Subject, and Verified Chapter ({subjMeta.icon} {subject}).
          </p>
        </div>

        {/* Board -> Class -> Subject -> Chapter */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-white/15">
          <select
            value={board}
            onChange={(e) => setBoard(e.target.value as EducationBoard)}
            className="px-3 py-2.5 rounded-xl bg-slate-900 border border-white/20 text-xs font-bold text-white cursor-pointer"
          >
            {BOARD_META_LIST.map((b) => (
              <option key={b.id} value={b.id}>
                {b.shortLabel} ({b.id})
              </option>
            ))}
          </select>

          <select
            value={classLevel}
            onChange={(e) => setClassLevel(e.target.value as ClassLevel)}
            className="px-3 py-2.5 rounded-xl bg-slate-900 border border-white/20 text-xs font-bold text-white cursor-pointer"
          >
            {ALL_10_CLASSES_META.map((c) => (
              <option key={c.classLevel} value={c.classLevel}>
                {c.classLevel}
              </option>
            ))}
          </select>

          <select
            value={subject}
            onChange={(e) => setSubject(e.target.value as SubjectName)}
            className="px-3 py-2.5 rounded-xl bg-slate-900 border border-white/20 text-xs font-bold text-white cursor-pointer"
          >
            {availableSubjects.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <select
            value={chapterNumber}
            disabled={!isVerified}
            onChange={(e) => setChapterNumber(Number(e.target.value))}
            className="px-3 py-2.5 rounded-xl bg-slate-900 border border-white/20 text-xs font-bold text-white cursor-pointer disabled:opacity-50"
          >
            {isVerified ? (
              syllabus.structuredChapters.map((ch) => (
                <option key={ch.chapterNumber} value={ch.chapterNumber}>
                  Ch {ch.chapterNumber}: {ch.chapterTitle}
                </option>
              ))
            ) : (
              <option value={1}>[PENDING VERIFICATION]</option>
            )}
          </select>
        </div>
      </div>

      {!isVerified ? (
        <div className="p-6 rounded-3xl bg-amber-50 border-2 border-amber-300 flex items-start gap-3">
          <AlertTriangle className="w-6 h-6 text-amber-700 shrink-0" />
          <div className="space-y-1">
            <div className="text-xs font-black uppercase text-amber-900">[PENDING VERIFICATION]</div>
            <p className="text-sm font-bold text-amber-950">
              Chapter-connected games for {board} · {classLevel} · {subject} will activate once official chapters are verified. Switch to any verified subject above to play immediately.
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Game Picker */}
          <aside className="lg:col-span-4 bg-white rounded-3xl border border-slate-200 p-4 space-y-2">
            <h2 className="text-sm font-black text-slate-900 pb-2 border-b border-slate-100">
              Choose Learning Game ({domain})
            </h2>
            {GAME_CATALOG.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => setActiveGame(g.id)}
                className={`w-full text-left p-3 rounded-xl border transition cursor-pointer ${
                  activeGame === g.id
                    ? 'bg-[#0f2952] text-white border-[#0f2952]'
                    : 'bg-slate-50 hover:bg-sky-50 text-slate-800 border-slate-200'
                }`}
              >
                <div className="text-xs font-black">{g.label}</div>
                <div className={`text-[11px] mt-0.5 ${activeGame === g.id ? 'text-sky-200' : 'text-slate-500'}`}>
                  {g.desc}
                </div>
              </button>
            ))}
          </aside>

          {/* Active Game Arena */}
          <div className="lg:col-span-8 bg-white rounded-3xl border border-slate-200 p-6 space-y-5 shadow-xs">
            {feedback && (
              <div className="p-3 rounded-xl bg-indigo-50 border border-indigo-200 text-xs font-bold text-indigo-950 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-indigo-600 shrink-0" />
                <span>{feedback}</span>
              </div>
            )}

            {/* 1. CONCEPT MATCHING PAIRS */}
            {activeGame === 'matching_pairs' && (
              <div className="space-y-4">
                <h3 className="text-base font-black text-slate-900">
                  Match Terms to Definitions ({matchedIds.length} / {matchingPairs.length})
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <div className="text-xs font-bold text-slate-500 uppercase">1. Select Term</div>
                    {matchingPairs.map((pair) => {
                      const matched = matchedIds.includes(pair.id);
                      const sel = selectedTermId === pair.id;
                      return (
                        <button
                          key={pair.id}
                          type="button"
                          disabled={matched}
                          onClick={() => setSelectedTermId(pair.id)}
                          className={`w-full p-3 rounded-xl border text-left text-xs font-bold cursor-pointer ${
                            matched
                              ? 'bg-emerald-50 border-emerald-400 text-emerald-900'
                              : sel
                              ? 'bg-[#0f2952] border-[#0f2952] text-white'
                              : 'bg-slate-50 border-slate-200 text-slate-900'
                          }`}
                        >
                          {pair.term} {matched ? '✓' : ''}
                        </button>
                      );
                    })}
                  </div>
                  <div className="space-y-2">
                    <div className="text-xs font-bold text-slate-500 uppercase">2. Tap Matching Meaning</div>
                    {[...matchingPairs].reverse().map((pair) => {
                      const matched = matchedIds.includes(pair.id);
                      return (
                        <button
                          key={pair.id}
                          type="button"
                          disabled={matched}
                          onClick={() => {
                            if (!selectedTermId) {
                              setFeedback('Select a Term on the left first.');
                              return;
                            }
                            if (selectedTermId === pair.id) {
                              setMatchedIds((p) => [...p, pair.id]);
                              setSelectedTermId(null);
                              setTotalScore((s) => s + 10);
                              setFeedback(`Matched "${pair.term}" cleanly (+10 XP)!`);
                            } else {
                              setFeedback('Not a match — check the chapter definition and try again.');
                            }
                          }}
                          className={`w-full p-3 rounded-xl border text-left text-xs cursor-pointer ${
                            matched
                              ? 'bg-emerald-50 border-emerald-400 text-emerald-900 font-semibold'
                              : 'bg-white hover:bg-sky-50 border-slate-300 text-slate-700'
                          }`}
                        >
                          {pair.meaning}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* 2. WORD SCRAMBLE */}
            {activeGame === 'word_scramble' && (
              <div className="space-y-4">
                <h3 className="text-base font-black text-slate-900">Unscramble Key Chapter Word</h3>
                <div className="p-6 rounded-2xl bg-slate-900 text-white text-center space-y-2">
                  <div className="text-xs text-amber-300">Scrambled Letters ({scrambleTarget.length} letters)</div>
                  <div className="text-3xl font-mono font-black tracking-widest">{scrambledWord}</div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <input
                    type="text"
                    value={scrambleInput}
                    onChange={(e) => setScrambleInput(e.target.value.toUpperCase())}
                    placeholder="Type unscrambled word..."
                    className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 font-mono text-sm uppercase"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (scrambleInput.trim() === scrambleTarget) {
                        setTotalScore((s) => s + 15);
                        setFeedback(`Correct! "${scrambleTarget}" (+15 XP).`);
                      } else {
                        setFeedback(`Hint: Starts with "${scrambleTarget[0]}" and ends with "${scrambleTarget[scrambleTarget.length - 1]}".`);
                      }
                    }}
                    className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-black cursor-pointer"
                  >
                    Verify Spelling
                  </button>
                </div>
              </div>
            )}

            {/* 3. PICTURE & VISUAL IDENTIFICATION */}
            {activeGame === 'picture_identify' && (
              <div className="space-y-4">
                <h3 className="text-base font-black text-slate-900">Visual &amp; Diagram Identification</h3>
                <div className="grid grid-cols-1 gap-4">
                  {VISUAL_ID_BANK.map((v) => (
                    <div key={v.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
                      <div className="text-xs font-bold text-slate-800">Clue: {v.clue}</div>
                      <div className="flex flex-wrap gap-2">
                        {v.options.map((opt, oi) => (
                          <button
                            key={oi}
                            type="button"
                            onClick={() => {
                              if (oi === v.correct) {
                                setTotalScore((s) => s + 10);
                                setFeedback(`Correct identification: ${opt} (+10 XP)!`);
                              } else {
                                setFeedback(`Look carefully at the clue — "${opt}" is not correct.`);
                              }
                            }}
                            className="px-3.5 py-2 rounded-xl bg-white hover:bg-indigo-50 border border-slate-300 text-xs font-bold text-slate-800 cursor-pointer"
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 4. NUMBER & PATTERN PUZZLE */}
            {activeGame === 'math_puzzle' && (
              <div className="space-y-4">
                <h3 className="text-base font-black text-slate-900">Number Sequence &amp; Reasoning Puzzle</h3>
                <div className="p-6 rounded-2xl bg-indigo-950 text-white text-center space-y-2 tabular-nums">
                  <div className="text-xs text-amber-300">Find the next number in this pattern:</div>
                  <div className="text-2xl font-mono font-black">
                    {puzzleSeq.shown.join('  →  ')}  →  ?
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <input
                    type="number"
                    value={puzzleGuess}
                    onChange={(e) => setPuzzleGuess(e.target.value)}
                    placeholder="Enter next term..."
                    className="px-4 py-2.5 rounded-xl border border-slate-300 font-mono text-sm w-48"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (Number(puzzleGuess.trim()) === puzzleSeq.answer) {
                        setTotalScore((s) => s + 15);
                        setFeedback(`Spot on! Difference is +${classNum + 3}, so next term is ${puzzleSeq.answer} (+15 XP).`);
                      } else {
                        setFeedback(`Hint: Find the constant step added between each pair (${puzzleSeq.shown[1] - puzzleSeq.shown[0]}).`);
                      }
                    }}
                    className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-black cursor-pointer"
                  >
                    Check Pattern
                  </button>
                </div>
              </div>
            )}

            {/* 5. SCIENCE / CONCEPT SORT */}
            {activeGame === 'science_sort' && (
              <div className="space-y-4">
                <h3 className="text-base font-black text-slate-900">Concept Classification Challenge</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {SCIENCE_SORT_ITEMS.map((sItem, i) => (
                    <div key={i} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                      <div className="text-xs font-black text-slate-900">{sItem.item}</div>
                      <div className="flex flex-wrap gap-1.5">
                        {['Natural Resource', 'Plant Transport', 'Conductor', 'Water Cycle'].map((b) => (
                          <button
                            key={b}
                            type="button"
                            onClick={() => {
                              if (b === sItem.bucket) {
                                setTotalScore((s) => s + 10);
                                setFeedback(`${sItem.item} belongs to ${b} (+10 XP)!`);
                              } else {
                                setFeedback(`Try again — "${sItem.item}" does not classify under ${b}.`);
                              }
                            }}
                            className="px-2.5 py-1 rounded-lg bg-white hover:bg-emerald-50 border border-slate-300 text-[11px] font-bold cursor-pointer"
                          >
                            {b}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 6. MEMORY CARD MATCH */}
            {activeGame === 'memory_match' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-black text-slate-900">Memory Flip Match</h3>
                  <button
                    type="button"
                    onClick={() => {
                      setFlippedKeys([]);
                      setSolvedPairIds([]);
                    }}
                    className="text-xs font-bold text-indigo-700 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset Cards</span>
                  </button>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {memoryCards.map((card) => {
                    const isSolved = solvedPairIds.includes(card.pairId);
                    const isFlipped = isSolved || flippedKeys.includes(card.key);
                    return (
                      <button
                        key={card.key}
                        type="button"
                        disabled={isSolved}
                        onClick={() => {
                          if (flippedKeys.includes(card.key) || flippedKeys.length >= 2) return;
                          const next = [...flippedKeys, card.key];
                          setFlippedKeys(next);
                          if (next.length === 2) {
                            const first = memoryCards.find((c) => c.key === next[0]);
                            const second = memoryCards.find((c) => c.key === next[1]);
                            if (first && second && first.pairId === second.pairId) {
                              setSolvedPairIds((p) => [...p, first.pairId]);
                              setTotalScore((s) => s + 15);
                              setFeedback('Memory pair matched (+15 XP)!');
                              setFlippedKeys([]);
                            } else {
                              setTimeout(() => setFlippedKeys([]), 750);
                            }
                          }
                        }}
                        className={`min-h-[88px] p-3 rounded-xl border text-xs font-bold cursor-pointer transition ${
                          isSolved
                            ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
                            : isFlipped
                            ? 'bg-sky-50 border-sky-400 text-slate-900'
                            : 'bg-[#0f2952] border-[#0f2952] text-amber-300'
                        }`}
                      >
                        {isFlipped ? card.text : 'Tap to Flip'}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 7. FILL IN THE BLANKS */}
            {activeGame === 'fill_blanks' && (
              <div className="space-y-4">
                <h3 className="text-base font-black text-slate-900">Complete Key Chapter Statement</h3>
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-800 leading-relaxed">
                  In <strong>{subject}</strong> ({classLevel}), key definitions and core formulas from{' '}
                  <strong>{chapterMaterial?.chapterTitle}</strong> help us solve problems accurately. Type{' '}
                  <code className="font-mono font-bold text-indigo-700">{subject.split(' ')[0]}</code> to lock completion:
                </div>
                <div className="flex flex-wrap gap-2">
                  <input
                    type="text"
                    value={blankGuess}
                    onChange={(e) => setBlankGuess(e.target.value)}
                    placeholder="Type missing keyword..."
                    className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-bold"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (blankGuess.trim().toLowerCase() === subject.split(' ')[0].toLowerCase()) {
                        setTotalScore((s) => s + 10);
                        setFeedback('Fill-in-the-blank verified (+10 XP)!');
                      } else {
                        setFeedback(`Enter "${subject.split(' ')[0]}" cleanly.`);
                      }
                    }}
                    className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold cursor-pointer"
                  >
                    Verify Answer
                  </button>
                </div>
              </div>
            )}

            {/* 8. 30s CHAPTER BLITZ */}
            {activeGame === 'timed_blitz' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-black text-slate-900">30-Second Chapter Blitz</h3>
                  <div className="flex items-center gap-3 text-xs font-mono font-bold tabular-nums">
                    <span className="inline-flex items-center gap-1 text-indigo-700">
                      <Timer className="w-4 h-4" />
                      {blitzSeconds}s
                    </span>
                    <span className="text-emerald-700">Blitz Score: {blitzScore}</span>
                  </div>
                </div>

                {!blitzRunning ? (
                  <button
                    type="button"
                    onClick={() => {
                      setBlitzSeconds(30);
                      setBlitzScore(0);
                      setBlitzIdx(0);
                      setBlitzRunning(true);
                    }}
                    className="px-5 py-2.5 rounded-xl bg-[#0f2952] text-white text-xs font-black cursor-pointer"
                  >
                    Start 30s Blitz
                  </button>
                ) : (
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                    {(() => {
                      const q = blitzQuestions[blitzIdx % blitzQuestions.length];
                      return (
                        <>
                          <div className="text-sm font-bold text-slate-900">{q.prompt}</div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {q.options.map((opt, oi) => (
                              <button
                                key={oi}
                                type="button"
                                onClick={() => {
                                  const ok =
                                    opt.trim().toLowerCase() === String(q.answerText || '').trim().toLowerCase();
                                  if (ok) {
                                    setBlitzScore((s) => s + 1);
                                    setTotalScore((s) => s + 10);
                                    setFeedback('Blitz hit (+10 XP)!');
                                  } else {
                                    setFeedback(`Correct was: ${q.answerText}`);
                                  }
                                  setBlitzIdx((i) => i + 1);
                                }}
                                className="p-2.5 rounded-xl bg-white hover:bg-indigo-50 border border-slate-300 text-left text-xs font-bold cursor-pointer"
                              >
                                {opt}
                              </button>
                            ))}
                          </div>
                        </>
                      );
                    })()}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
