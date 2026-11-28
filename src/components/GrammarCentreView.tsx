import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Languages,
  Printer,
  RotateCcw,
} from 'lucide-react';
import {
  GRAMMAR_LANGUAGES,
  GRAMMAR_TOPICS,
  type GrammarLanguageId,
  type GrammarTopicId,
} from '../data/grammarCentreData';
import { UniversalPrintPreviewModal } from './productivity/UniversalPrintPreviewModal';
import type { UniversalPdfDocument } from '../utils/universalPdfPrintEngine';

export interface GrammarCentreViewProps {
  initialLanguage?: GrammarLanguageId;
  onBack: () => void;
}

export const GrammarCentreView: React.FC<GrammarCentreViewProps> = ({
  initialLanguage = 'english',
  onBack,
}) => {
  const [language, setLanguage] = useState<GrammarLanguageId>(initialLanguage);
  const [selectedTopicId, setSelectedTopicId] = useState<GrammarTopicId>('parts_of_speech');
  const [selectedOptions, setSelectedOptions] = useState<Record<string, number>>({});
  const [printDoc, setPrintDoc] = useState<UniversalPdfDocument | null>(null);

  const activeTopic = useMemo(
    () => GRAMMAR_TOPICS.find((t) => t.id === selectedTopicId) || GRAMMAR_TOPICS[0],
    [selectedTopicId]
  );

  const activeContent = activeTopic.content[language];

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
      title: `${langMeta?.label || 'Grammar'} — ${activeContent.topicHeading}`,
      subtitle: `${activeTopic.title} (${activeTopic.marathiTitle} · ${activeTopic.hindiTitle})`,
      filename: `grammar_${language}_${activeTopic.id}`,
      sections: [
        {
          heading: 'Topic Overview',
          body: activeContent.summary,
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
            Academic Learning Centre · 13 Complete Topics · English · मराठी व्याकरण · हिन्दी व्याकरण
          </p>
          <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight">
            Multilingual Grammar Learning Centre
          </h1>
          <p className="text-sm text-slate-300 max-w-3xl">
            Study Parts of Speech, Tenses, Articles, Prepositions, Conjunctions, Subject–Verb Agreement, Voice, Direct/Indirect Speech, Sentence Formation, Punctuation, Vocabulary, Synonyms &amp; Antonyms, and Homophones across all three languages.
          </p>
        </div>

        {/* Language Switcher */}
        <div className="flex flex-wrap gap-2">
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

      {/* Main Grid: 13 Topics Sidebar + Lesson & Exercises Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Topic Index */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-4 space-y-2">
          <div className="flex items-center justify-between px-1 pb-2 border-b border-slate-100">
            <h2 className="text-sm font-bold text-slate-900">13 Grammar Topics</h2>
            <span className="text-[11px] font-semibold text-slate-500">
              {GRAMMAR_LANGUAGES.find((l) => l.id === language)?.nativeLabel}
            </span>
          </div>

          <div className="space-y-1.5 max-h-[640px] overflow-y-auto pr-1">
            {GRAMMAR_TOPICS.map((topic) => {
              const isSelected = topic.id === activeTopic.id;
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
                  className={`w-full text-left p-3 rounded-xl border transition-colors cursor-pointer space-y-0.5 ${
                    isSelected
                      ? 'bg-indigo-600 border-indigo-600 text-white'
                      : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs font-bold">
                    <span>
                      {topic.order}. {topic.title}
                    </span>
                    {solvedCount === topicEx.length && (
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    )}
                  </div>
                  <div
                    className={`text-[11px] ${
                      isSelected ? 'text-indigo-100' : 'text-slate-500'
                    }`}
                  >
                    {subtitle}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Topic Detail & Interactive Drills */}
        <div className="lg:col-span-8 space-y-5">
          {/* Concept Rules Card */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
            <div className="border-b border-slate-100 pb-4 space-y-1">
              <div className="text-xs font-semibold text-indigo-700">
                Topic {activeTopic.order} of 13 · {activeTopic.title}
              </div>
              <h2 className="text-xl sm:text-2xl font-display font-bold text-slate-900">
                {activeContent.topicHeading}
              </h2>
              <p className="text-sm text-slate-600">{activeContent.summary}</p>
            </div>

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
