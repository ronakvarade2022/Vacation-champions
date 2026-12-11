import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  GraduationCap,
  Layers,
  Languages,
  Printer,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import {
  GRAMMAR_LANGUAGES,
  GRAMMAR_TOPIC_CLASS_METADATA,
  GRAMMAR_TOPICS,
  parseClassNumberFromLabel,
  type GrammarDifficultyLevel,
  type GrammarLanguageId,
  type GrammarTopicId,
} from '../data/grammarCentreData';
import { UniversalPrintPreviewModal } from './productivity/UniversalPrintPreviewModal';
import type { UniversalPdfDocument } from '../utils/universalPdfPrintEngine';
import { LessonAudioNarratorBar } from './LessonAudioNarratorBar';

export interface GrammarCentreViewProps {
  initialLanguage?: GrammarLanguageId;
  initialBoard?: 'Maharashtra' | 'CBSE' | 'ICSE';
  initialClass?: string;
  initialMedium?: string;
  isTeacherMode?: boolean;
  onBack: () => void;
}

const BOARD_OPTIONS: ('Maharashtra' | 'CBSE' | 'ICSE')[] = ['Maharashtra', 'CBSE', 'ICSE'];
const CLASS_OPTIONS = Array.from({ length: 10 }, (_, idx) => `Class ${idx + 1}`);

export const GrammarCentreView: React.FC<GrammarCentreViewProps> = ({
  initialLanguage,
  initialBoard = 'Maharashtra',
  initialClass = 'Class 8',
  initialMedium = 'English',
  isTeacherMode = false,
  onBack,
}) => {
  const defaultLang: GrammarLanguageId = useMemo(() => {
    if (initialLanguage) return initialLanguage;
    const med = (initialMedium || '').toLowerCase();
    if (med.includes('marathi')) return 'marathi';
    if (med.includes('hindi')) return 'hindi';
    return 'english';
  }, [initialLanguage, initialMedium]);

  const [language, setLanguage] = useState<GrammarLanguageId>(defaultLang);
  const [selectedBoard, setSelectedBoard] = useState<'Maharashtra' | 'CBSE' | 'ICSE'>(initialBoard);
  const [selectedClass, setSelectedClass] = useState<string>(initialClass || 'Class 8');
  const [difficultyFilter, setDifficultyFilter] = useState<'all' | GrammarDifficultyLevel>('all');
  const [showAdvancedHigherClass, setShowAdvancedHigherClass] = useState<boolean>(isTeacherMode);
  const [teacherPedagogyMode, setTeacherPedagogyMode] = useState<boolean>(isTeacherMode);
  const [selectedTopicId, setSelectedTopicId] = useState<GrammarTopicId>('parts_of_speech');
  const [selectedOptions, setSelectedOptions] = useState<Record<string, number>>({});
  const [printDoc, setPrintDoc] = useState<UniversalPdfDocument | null>(null);

  const classNum = useMemo(() => parseClassNumberFromLabel(selectedClass), [selectedClass]);

  const visibleTopics = useMemo(() => {
    return GRAMMAR_TOPICS.filter((topic) => {
      const meta = GRAMMAR_TOPIC_CLASS_METADATA[topic.id];
      if (!meta) return true;
      if (difficultyFilter !== 'all' && meta.difficulty !== difficultyFilter) {
        return false;
      }
      if (!showAdvancedHigherClass && classNum < meta.minClass) {
        return false;
      }
      return true;
    });
  }, [classNum, difficultyFilter, showAdvancedHigherClass]);

  const hiddenHigherClassCount = useMemo(() => {
    return GRAMMAR_TOPICS.filter((topic) => {
      const meta = GRAMMAR_TOPIC_CLASS_METADATA[topic.id];
      return meta && classNum < meta.minClass;
    }).length;
  }, [classNum]);

  const activeTopic = useMemo(
    () =>
      visibleTopics.find((t) => t.id === selectedTopicId) ||
      visibleTopics[0] ||
      GRAMMAR_TOPICS[0],
    [selectedTopicId, visibleTopics]
  );

  const activeMeta = GRAMMAR_TOPIC_CLASS_METADATA[activeTopic.id];
  const isAdvancedForSelectedClass = activeMeta && classNum < activeMeta.minClass;
  const activeContent = activeTopic.content[language];

  const narratorParagraphs = useMemo(() => {
    const ruleLines = activeContent.rules.map(
      (r, idx) => `${idx + 1}. ${r.label}: ${r.rule} Example: ${r.example}`
    );
    return [activeContent.topicHeading, activeContent.summary, ...ruleLines];
  }, [activeContent]);

  const narratorMedium =
    language === 'marathi' ? 'Marathi' : language === 'hindi' ? 'Hindi' : 'English';

  const stats = useMemo(() => {
    let answered = 0;
    let correct = 0;
    for (const topic of GRAMMAR_TOPICS) {
      for (const ex of topic.content[language].exercises) {
        if (selectedOptions[ex.id] !== undefined) {
          answered += 1;
          if (selectedOptions[ex.id] === ex.correctIndex) {
            correct += 1;
          }
        }
      }
    }
    return { answered, correct, total: GRAMMAR_TOPICS.length * 2 };
  }, [language, selectedOptions]);

  const handlePrintTopicSheet = () => {
    const langMeta = GRAMMAR_LANGUAGES.find((l) => l.id === language);
    setPrintDoc({
      title: `${langMeta?.label || 'Grammar'} (${selectedBoard} · ${selectedClass}) — ${activeContent.topicHeading}`,
      subtitle: `${activeTopic.title} (${activeTopic.marathiTitle} · ${activeTopic.hindiTitle})`,
      filename: `grammar_${language}_${selectedClass.replace(/\s+/g, '_')}_${activeTopic.id}`,
      sections: [
        {
          heading: 'Topic Overview & Class Alignment',
          body: `${activeContent.summary}\nBoard: ${selectedBoard} | Class Level: Classes ${activeMeta?.minClass ?? 1}–${activeMeta?.maxClass ?? 10} | Difficulty: ${activeMeta?.difficulty ?? 'Foundation'}`,
        },
        {
          heading: 'Core Rules & Examples',
          qaItems: activeContent.rules.map((r, idx) => ({
            numberLabel: `${idx + 1}`,
            question: `${r.label}: ${r.rule}`,
            answer: `Example: ${r.example}`,
          })),
        },
        {
          heading: 'Practice Exercise with Solutions',
          qaItems: activeContent.exercises.map((ex, idx) => ({
            numberLabel: `Q${idx + 1}`,
            question: `${ex.question} [Options: ${ex.options.join(' / ')}]`,
            answer: `${ex.options[ex.correctIndex]} — ${ex.explanation}`,
          })),
        },
      ],
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-6 space-y-6">
      {/* Header */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 border border-slate-800 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>

          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300 tabular-nums">
            <span>
              Drills Solved: {stats.answered} / {stats.total} · Accuracy:{' '}
              {stats.answered > 0 ? Math.round((stats.correct / stats.answered) * 100) : 0}%
            </span>
            <button
              type="button"
              onClick={() => setTeacherPedagogyMode((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold cursor-pointer border transition-colors ${
                teacherPedagogyMode
                  ? 'bg-emerald-400 text-slate-950 border-emerald-300'
                  : 'bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700'
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5" />
              <span>{teacherPedagogyMode ? 'Teacher Guidance: ON' : 'Teacher Classroom Notes'}</span>
            </button>
            <button
              type="button"
              onClick={handlePrintTopicSheet}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white text-slate-950 hover:bg-slate-100 text-xs font-bold cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print A4 Grammar Notes</span>
            </button>
          </div>
        </div>

        <div className="space-y-1.5">
          <p className="text-xs font-medium text-amber-300">
            Class-Wise Grammar Learning Series · {selectedBoard} Board · {selectedClass} · 17 Complete Topics · English · मराठी व्याकरण · हिन्दी व्याकरण
          </p>
          <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight">
            Multilingual Grammar Learning Centre (Classes 1–10)
          </h1>
          <p className="text-sm text-slate-300 max-w-3xl">
            Complete academic-year grammar curriculum covering Parts of Speech, Nouns/Pronouns/Verbs/Adjectives, Tenses, Articles, Prepositions, Conjunctions, Adverbs, Subject &amp; Predicate, Subject–Verb Agreement, Active &amp; Passive Voice, Direct &amp; Indirect Speech, Sentence Formation, Punctuation, Vocabulary, Synonyms &amp; Antonyms, Idioms &amp; Phrases, and Homophones.
          </p>
        </div>

        {/* Board, Class, Language & Difficulty Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
          <div>
            <label className="block text-[11px] font-bold text-slate-300 mb-1">Board</label>
            <select
              value={selectedBoard}
              onChange={(e) => setSelectedBoard(e.target.value as 'Maharashtra' | 'CBSE' | 'ICSE')}
              className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs font-semibold text-white"
            >
              {BOARD_OPTIONS.map((b) => (
                <option key={b} value={b}>
                  {b === 'Maharashtra' ? 'Maharashtra State Board' : `${b} Board`}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-300 mb-1">Student Class</label>
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs font-semibold text-white"
            >
              {CLASS_OPTIONS.map((cls) => (
                <option key={cls} value={cls}>
                  {cls}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-300 mb-1">Difficulty Level</label>
            <select
              value={difficultyFilter}
              onChange={(e) => setDifficultyFilter(e.target.value as 'all' | GrammarDifficultyLevel)}
              className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs font-semibold text-white"
            >
              <option value="all">All Class-Appropriate Levels</option>
              <option value="Foundation">Foundation (Primary &amp; Core)</option>
              <option value="Standard">Standard (Middle School)</option>
              <option value="Advanced">Advanced (High School &amp; Board)</option>
            </select>
          </div>

          <div className="flex flex-col justify-end">
            <button
              type="button"
              onClick={() => setShowAdvancedHigherClass((prev) => !prev)}
              className={`w-full px-3 py-2 rounded-xl border text-xs font-bold cursor-pointer transition-colors ${
                showAdvancedHigherClass
                  ? 'bg-amber-400/20 border-amber-400 text-amber-200'
                  : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {showAdvancedHigherClass
                ? 'Showing Advanced Higher-Class Topics'
                : `Unlock Advanced Topics (${hiddenHigherClassCount} Higher-Class)`}
            </button>
          </div>
        </div>

        {/* Language Switcher */}
        <div className="flex flex-wrap gap-2 pt-1">
          {GRAMMAR_LANGUAGES.map((lang) => (
            <button
              key={lang.id}
              type="button"
              onClick={() => setLanguage(lang.id)}
              className={`px-4 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center gap-2 cursor-pointer transition-colors ${
                language === lang.id
                  ? 'bg-amber-400 text-slate-950'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
              }`}
            >
              <Languages className="w-4 h-4" />
              <span>
                {lang.label} ({lang.nativeLabel})
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Main Grid: Topics Sidebar + Lesson & Exercises Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Topic Index */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-4 space-y-2">
          <div className="flex items-center justify-between px-1 pb-2 border-b border-slate-100">
            <h2 className="text-sm font-bold text-slate-900">
              {visibleTopics.length} Grammar Topics ({selectedClass})
            </h2>
            <span className="text-[11px] font-semibold text-slate-500">
              {GRAMMAR_LANGUAGES.find((l) => l.id === language)?.nativeLabel}
            </span>
          </div>

          <div className="space-y-1.5 lg:max-h-[680px] lg:overflow-y-auto lg:pr-1">
            {visibleTopics.map((topic, idx) => {
              const isSelected = topic.id === activeTopic.id;
              const topicMeta = GRAMMAR_TOPIC_CLASS_METADATA[topic.id];
              const isHigherTopic = topicMeta && classNum < topicMeta.minClass;
              const topicEx = topic.content[language].exercises;
              const solvedCount = topicEx.filter((ex) => selectedOptions[ex.id] !== undefined).length;
              const subtitle =
                language === 'marathi'
                  ? topic.marathiTitle
                  : language === 'hindi'
                  ? topic.hindiTitle
                  : `${topic.marathiTitle} · ${topic.hindiTitle}`;
              return (
                <button
                  key={topic.id}
                  type="button"
                  onClick={() => setSelectedTopicId(topic.id)}
                  className={`w-full text-left p-3 rounded-xl border transition-colors cursor-pointer space-y-1 ${
                    isSelected
                      ? 'bg-indigo-600 border-indigo-600 text-white'
                      : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs font-bold">
                    <span>
                      {idx + 1}. {topic.title}
                    </span>
                    <div className="flex items-center gap-1">
                      {isHigherTopic && (
                        <span
                          className={`px-1.5 py-0.5 rounded text-[9px] font-extrabold uppercase ${
                            isSelected
                              ? 'bg-amber-300 text-slate-950'
                              : 'bg-amber-100 text-amber-900'
                          }`}
                        >
                          Adv · Cl {topicMeta.minClass}+
                        </span>
                      )}
                      {solvedCount === topicEx.length && (
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      )}
                    </div>
                  </div>
                  <div
                    className={`text-[11px] ${
                      isSelected ? 'text-indigo-100' : 'text-slate-500'
                    }`}
                  >
                    {subtitle}
                  </div>
                  {topicMeta && (
                    <div
                      className={`text-[10px] font-semibold ${
                        isSelected ? 'text-indigo-200' : 'text-slate-400'
                      }`}
                    >
                      Classes {topicMeta.minClass}–{topicMeta.maxClass} · {topicMeta.difficulty}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Topic Detail & Interactive Drills */}
        <div className="lg:col-span-8 space-y-5">
          {/* Audio Narration & Written Transcript Bar */}
          <LessonAudioNarratorBar
            title={activeContent.topicHeading}
            medium={narratorMedium}
            paragraphs={narratorParagraphs}
            compact
          />

          {/* Concept Rules Card */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
            <div className="border-b border-slate-100 pb-4 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-indigo-700">
                  {activeTopic.title} · {selectedBoard} Board · {selectedClass}
                </span>
                {activeMeta && (
                  <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-bold">
                    Classes {activeMeta.minClass}–{activeMeta.maxClass} · {activeMeta.difficulty}
                  </span>
                )}
                {isAdvancedForSelectedClass && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-amber-100 border border-amber-300 text-amber-900 text-[11px] font-extrabold">
                    <Sparkles className="w-3 h-3" />
                    <span>ADVANCED LEARNING (Recommended from Class {activeMeta.minClass})</span>
                  </span>
                )}
              </div>
              <h2 className="text-xl sm:text-2xl font-display font-bold text-slate-900">
                {activeContent.topicHeading}
              </h2>
              <p className="text-sm text-slate-600">{activeContent.summary}</p>
            </div>

            {/* Visual Grammar Structure Diagram */}
            {activeMeta && activeMeta.diagramNodes.length > 0 && (
              <div className="p-4 rounded-xl bg-indigo-50/70 border border-indigo-200 space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-bold text-indigo-950">
                  <Layers className="w-4 h-4 text-indigo-600" />
                  <span>Visual Grammar Concept Map ({activeTopic.title})</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                  {activeMeta.diagramNodes.map((node, nIdx) => (
                    <div
                      key={nIdx}
                      className="p-2.5 rounded-xl bg-white border border-indigo-200 shadow-2xs flex items-center gap-2"
                    >
                      <span className="w-5 h-5 rounded-full bg-indigo-600 text-white text-[10px] font-extrabold flex items-center justify-center shrink-0">
                        {nIdx + 1}
                      </span>
                      <span className="text-xs font-bold text-slate-800 leading-snug">{node}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Teacher Classroom Pedagogy Card */}
            {teacherPedagogyMode && activeMeta && (
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-950">
                  <GraduationCap className="w-4 h-4 text-emerald-700" />
                  <span>
                    Teacher Classroom Guidance ({selectedBoard} · {selectedClass})
                  </span>
                </div>
                <p className="text-xs text-emerald-900 leading-relaxed font-medium">
                  {activeMeta.teacherClassroomTip}
                </p>
              </div>
            )}

            <div className="space-y-3">
              {activeContent.rules.map((r, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5"
                >
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                    <BookOpen className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                    <span>{r.label}</span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">{r.rule}</p>
                  <div className="p-2.5 rounded-lg bg-white border border-slate-200 text-xs text-indigo-950 font-medium">
                    Example: {r.example}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Interactive Exercises with Immediate Explanations */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Interactive Practice Exercises ({activeContent.exercises.length} Questions)
                </h3>
                <p className="text-xs text-slate-500">
                  Click an option to verify immediately with a detailed grammar explanation.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedOptions((prev) => {
                    const copy = { ...prev };
                    for (const ex of activeContent.exercises) {
                      delete copy[ex.id];
                    }
                    return copy;
                  });
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Topic Drill</span>
              </button>
            </div>

            <div className="space-y-4">
              {activeContent.exercises.map((ex, qIdx) => {
                const chosen = selectedOptions[ex.id];
                const isAnswered = chosen !== undefined;
                const isCorrect = chosen === ex.correctIndex;

                return (
                  <div
                    key={ex.id}
                    className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3"
                  >
                    <div className="text-sm font-bold text-slate-900">
                      Q{qIdx + 1}. {ex.question}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {ex.options.map((opt, oIdx) => {
                        let cls =
                          'bg-white border-slate-300 text-slate-800 hover:bg-indigo-50/50';
                        if (isAnswered) {
                          if (oIdx === ex.correctIndex) {
                            cls =
                              'bg-emerald-50 border-emerald-500 text-emerald-950 font-bold';
                          } else if (chosen === oIdx) {
                            cls = 'bg-rose-50 border-rose-500 text-rose-950 font-bold';
                          }
                        }

                        return (
                          <button
                            key={oIdx}
                            type="button"
                            onClick={() =>
                              setSelectedOptions((prev) => ({ ...prev, [ex.id]: oIdx }))
                            }
                            className={`p-3 rounded-xl border text-left text-xs font-semibold cursor-pointer transition-colors ${cls}`}
                          >
                            {String.fromCharCode(65 + oIdx)}. {opt}
                          </button>
                        );
                      })}
                    </div>

                    {isAnswered && (
                      <div
                        className={`p-3 rounded-xl border text-xs leading-relaxed ${
                          isCorrect
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                            : 'bg-amber-50 border-amber-200 text-amber-950'
                        }`}
                      >
                        <span className="font-bold">
                          {isCorrect ? 'Correct! ' : 'Explanation: '}
                        </span>
                        {ex.explanation}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {printDoc && (
        <UniversalPrintPreviewModal document={printDoc} onClose={() => setPrintDoc(null)} />
      )}
    </div>
  );
};
