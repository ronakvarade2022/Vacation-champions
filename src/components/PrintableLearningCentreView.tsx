import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  FileText,
  Printer,
  Sparkles,
} from 'lucide-react';
import type { ClassLevel, EducationBoard, SubjectName } from '../types';
import type { InstructionMedium } from '../types/lessonPlanner';
import { ALL_10_CLASSES_META, getSubjectsForClass } from '../data/classCurriculumConfig';
import { BOARD_META_LIST } from '../data/boards/boardMeta';
import { getEffectiveSyllabusForConsumer } from '../services/centralSyllabusService';
import { getStudyMaterialForChapter } from '../data/notes/studyMaterialsData';
import { UniversalPrintPreviewModal } from './productivity/UniversalPrintPreviewModal';
import type { UniversalPdfDocument } from '../utils/universalPdfPrintEngine';
import { SubjectVisualDiagramCard } from './ChapterPresentationAndVisuals';
import {
  ABACUS_CURRICULUM_LESSONS,
  PHONICS_LEVEL_MODULES,
  VEDIC_CHAPTER_PRACTICE,
} from '../data/skillPrograms/coreSkillLabData';

interface PrintableLearningCentreViewProps {
  initialBoard?: EducationBoard;
  initialClass?: ClassLevel;
  initialSubject?: SubjectName;
  onBackHome: () => void;
}

type PrintableCategoryId =
  | 'formula_sheets'
  | 'science_diagrams'
  | 'maps_timelines'
  | 'grammar_vocab_charts'
  | 'definitions_revision'
  | 'chapter_summaries'
  | 'skill_sheets'
  | 'worksheets';

const PRINTABLE_CATEGORIES: Array<{ id: PrintableCategoryId; title: string; desc: string }> = [
  { id: 'formula_sheets', title: 'Formula & Rule Sheets', desc: 'Crisp A4 Maths formulas, scientific laws & grammar rules' },
  { id: 'science_diagrams', title: 'Science Diagrams (Vector SVG)', desc: 'Clean printable labelled science diagrams & drawing tips' },
  { id: 'maps_timelines', title: 'Geography Maps & Timelines', desc: 'India & Maharashtra regional landmarks and chronology' },
  { id: 'grammar_vocab_charts', title: 'Grammar & Vocabulary Charts', desc: 'Difficult words, meanings, usage & sentence rules' },
  { id: 'definitions_revision', title: 'Key Definitions & Short Notes', desc: 'High-yield exam definitions and quick revision bullets' },
  { id: 'chapter_summaries', title: 'Chapter Summaries & Q&A', desc: 'Full chapter overview + important textbook Q&A sheet' },
  { id: 'skill_sheets', title: 'Phonics, Abacus & Vedic Sheets', desc: 'Ready-to-print A4 practice sheets for core skills' },
  { id: 'worksheets', title: 'Solved & Unsolved Practice Sheets', desc: 'Classroom-ready blank + answer-key practice sheets' },
];

export const PrintableLearningCentreView: React.FC<PrintableLearningCentreViewProps> = ({
  initialBoard = 'Maharashtra',
  initialClass = 'Class 5',
  initialSubject,
  onBackHome,
}) => {
  const [board, setBoard] = useState<EducationBoard>(initialBoard);
  const [classLevel, setClassLevel] = useState<ClassLevel>(initialClass);
  const [medium, setMedium] = useState<InstructionMedium>('English');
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
        medium,
        useVerifiedPipelineOverride: true,
      }),
    [board, classLevel, subject, medium]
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
    return getStudyMaterialForChapter(board, classLevel, subject, chapterNumber, medium, true);
  }, [isVerified, board, classLevel, subject, chapterNumber, medium]);

  const [activeCat, setActiveCat] = useState<PrintableCategoryId>('formula_sheets');
  const [printDoc, setPrintDoc] = useState<UniversalPdfDocument | null>(null);

  const buildPrintDocumentForCategory = (cat: PrintableCategoryId): UniversalPdfDocument => {
    const chLabel = chapterMaterial
      ? `Ch ${chapterMaterial.chapterNumber}: ${chapterMaterial.chapterTitle}`
      : `${board} · ${classLevel}`;

    if (cat === 'skill_sheets') {
      return {
        title: 'MyStudyZone Core Skill Printable Pack (Phonics, Abacus & Vedic Maths)',
        subtitle: `${board} · ${classLevel} · Practice Exercises + Answer Key`,
        filename: 'mystudyzone_skill_printable_pack',
        sections: [
          {
            heading: '1. Vedic Maths — Ekadhikena & Nikhilam Practice',
            qaItems: VEDIC_CHAPTER_PRACTICE[0].questions.map((q, idx) => ({
              numberLabel: `V${idx + 1}`,
              question: `${q.prompt} = ________`,
              answer: String(q.answer),
              steps: q.steps,
            })),
          },
          {
            heading: '2. Soroban Abacus Guided Targets',
            bullets: ABACUS_CURRICULUM_LESSONS.slice(0, 5).map(
              (l) => `Lesson ${l.lessonNo} (${l.title}): ${l.formulaRule} · Practice Target: ${l.practiceTarget}`
            ),
          },
          {
            heading: '3. English Phonics Sound & Fluency Sheet',
            bullets: PHONICS_LEVEL_MODULES[0].phonemes.map(
              (p) => `${p.grapheme} (${p.spokenCue}) → ${p.sampleWord} — "${p.sentence}"`
            ),
          },
        ],
      };
    }

    if (!chapterMaterial) {
      return {
        title: `${board} · ${classLevel} · ${subject} — Verification Pending`,
        subtitle: 'Official chapter verification required before printable generation',
        filename: 'pending_verification_notice',
        sections: [
          {
            heading: '[PENDING VERIFICATION]',
            body: 'No synthetic chapter printable is generated until official syllabus verification is completed.',
          },
        ],
      };
    }

    switch (cat) {
      case 'formula_sheets':
        return {
          title: `Formula & Key Rules Sheet — ${subject} (${classLevel})`,
          subtitle: `${board} · ${chLabel}`,
          filename: `formula_sheet_${subject.toLowerCase().replace(/\s+/g, '_')}_ch${chapterMaterial.chapterNumber}`,
          sections: [
            {
              heading: 'Formulas, Scientific Laws & Grammar Rules',
              bullets: chapterMaterial.formulasAndRules,
            },
            {
              heading: 'Solved Reference Walkthrough',
              qaItems: chapterMaterial.solvedExamples.slice(0, 4).map((ex, i) => ({
                numberLabel: `Ex ${i + 1}`,
                question: ex.prompt,
                answer: ex.solution,
              })),
            },
          ],
        };
      case 'science_diagrams':
      case 'maps_timelines':
        return {
          title: `${cat === 'science_diagrams' ? 'Diagrams & Visuals Guide' : 'Maps & Timeline Reference'} — ${chLabel}`,
          subtitle: `${board} · ${classLevel} · ${subject}`,
          filename: `visual_guide_ch${chapterMaterial.chapterNumber}`,
          sections: (chapterMaterial.diagramsAndVisuals || []).map((d) => ({
            heading: `${d.title} (${d.category})`,
            body: `${d.description}\nLabels: ${d.labels.join(', ')}\nNotebook Tip: ${d.drawingOrMapTip}`,
          })),
        };
      case 'grammar_vocab_charts':
        return {
          title: `Vocabulary & Grammar Reference Chart — ${chLabel}`,
          subtitle: `${board} · ${classLevel} · ${subject}`,
          filename: `vocab_chart_ch${chapterMaterial.chapterNumber}`,
          tables: [
            {
              caption: 'Important Words, Meanings & Sample Sentences',
              columns: ['Word / Term', 'Meaning', 'Usage Example'],
              rows: (chapterMaterial.difficultWordsAndMeanings || []).map((w) => [
                w.word,
                w.meaning,
                w.usageExample,
              ]),
            },
          ],
        };
      case 'definitions_revision':
        return {
          title: `Key Definitions & Quick Revision Sheet — ${chLabel}`,
          subtitle: `${board} · ${classLevel} · ${subject}`,
          filename: `revision_sheet_ch${chapterMaterial.chapterNumber}`,
          sections: [
            {
              heading: 'Key Definitions',
              bullets: (chapterMaterial.keyDefinitions || []).map((d) => `${d.term}: ${d.meaning}`),
            },
            {
              heading: 'Quick Revision Points',
              bullets: chapterMaterial.shortRevisionNotes?.quickRevisionPoints || chapterMaterial.keyPoints,
            },
          ],
        };
      case 'worksheets':
        return {
          title: `Printable Chapter Practice Worksheet — ${chLabel}`,
          subtitle: `${board} · ${classLevel} · ${subject} · Student Sheet & Answer Key`,
          filename: `worksheet_ch${chapterMaterial.chapterNumber}`,
          sections: [
            {
              heading: 'Practice Questions & Answers',
              qaItems: (chapterMaterial.qaBank || []).slice(0, 8).map((q, i) => ({
                numberLabel: `Q${i + 1}`,
                question: q.question,
                answer: q.answer,
                explanation: q.examTip,
              })),
            },
          ],
        };
      default:
        return {
          title: `Chapter Summary & Exam Notes — ${chLabel}`,
          subtitle: `${board} · ${classLevel} · ${subject}`,
          filename: `summary_ch${chapterMaterial.chapterNumber}`,
          sections: [
            { heading: 'Chapter Overview', body: chapterMaterial.overview },
            { heading: 'Key Learning Points', bullets: chapterMaterial.keyPoints },
            { heading: 'Summary', body: chapterMaterial.chapterSummary || chapterMaterial.overview },
          ],
        };
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-5 space-y-6 pb-16">
      <div className="bg-gradient-to-r from-slate-900 via-[#0f2952] to-slate-900 rounded-3xl p-5 sm:p-7 text-white shadow-lg space-y-4 no-print">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-extrabold cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Quick Browser A4 Print</span>
          </button>
        </div>

        <div>
          <h1 className="text-2xl sm:text-3xl font-display font-black">
            Printable A4 Learning Centre &amp; Revision Sheets
          </h1>
          <p className="text-xs sm:text-sm text-sky-100 mt-1">
            Preview, print on clean A4 pages, or export PDFs for Formula Sheets, Science Diagrams, Maps, Grammar Charts, Definitions, Notes, Phonics, Abacus, Vedic Maths, and Worksheets.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-white/15">
          <select
            value={board}
            onChange={(e) => setBoard(e.target.value as EducationBoard)}
            className="px-3 py-2.5 rounded-xl bg-slate-900 border border-white/20 text-xs font-bold text-white cursor-pointer"
          >
            {BOARD_META_LIST.map((b) => (
              <option key={b.id} value={b.id}>{b.shortLabel} ({b.id})</option>
            ))}
          </select>
          <select
            value={classLevel}
            onChange={(e) => setClassLevel(e.target.value as ClassLevel)}
            className="px-3 py-2.5 rounded-xl bg-slate-900 border border-white/20 text-xs font-bold text-white cursor-pointer"
          >
            {ALL_10_CLASSES_META.map((c) => (
              <option key={c.classLevel} value={c.classLevel}>{c.classLevel}</option>
            ))}
          </select>
          <select
            value={subject}
            onChange={(e) => setSubject(e.target.value as SubjectName)}
            className="px-3 py-2.5 rounded-xl bg-slate-900 border border-white/20 text-xs font-bold text-white cursor-pointer"
          >
            {availableSubjects.map((s) => (
              <option key={s} value={s}>{s}</option>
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

      {/* Category Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 no-print">
        {PRINTABLE_CATEGORIES.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setActiveCat(c.id)}
            className={`p-4 rounded-2xl border text-left transition cursor-pointer ${
              activeCat === c.id
                ? 'bg-[#0f2952] text-white border-[#0f2952]'
                : 'bg-white hover:bg-sky-50 text-slate-900 border-slate-200'
            }`}
          >
            <div className="text-xs font-black">{c.title}</div>
            <div className={`text-[11px] mt-1 ${activeCat === c.id ? 'text-sky-200' : 'text-slate-500'}`}>
              {c.desc}
            </div>
          </button>
        ))}
      </div>

      {/* Live A4 Sheet Preview Card */}
      {!isVerified && activeCat !== 'skill_sheets' ? (
        <div className="p-6 rounded-3xl bg-amber-50 border-2 border-amber-300 flex items-start gap-3">
          <AlertTriangle className="w-6 h-6 text-amber-700 shrink-0" />
          <p className="text-sm font-bold text-amber-950">
            [PENDING VERIFICATION] — Select a verified subject or open "Phonics, Abacus &amp; Vedic Sheets" to print immediately.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-5 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
            <div>
              <div className="text-xs font-bold text-indigo-700 uppercase">
                A4 Print Ready Sheet · {board} · {classLevel} · {subject}
              </div>
              <h2 className="text-lg sm:text-xl font-black text-slate-900 mt-0.5">
                {PRINTABLE_CATEGORIES.find((c) => c.id === activeCat)?.title}
              </h2>
            </div>

            <button
              type="button"
              onClick={() => setPrintDoc(buildPrintDocumentForCategory(activeCat))}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0f2952] hover:bg-[#1e3a8a] text-white text-xs font-black cursor-pointer no-print"
            >
              <Printer className="w-4 h-4" />
              <span>Open A4 Print / Download PDF</span>
            </button>
          </div>

          {(activeCat === 'science_diagrams' || activeCat === 'maps_timelines') && chapterMaterial && (
            <SubjectVisualDiagramCard
              subject={subject}
              chapterTitle={chapterMaterial.chapterTitle}
            />
          )}

          <div className="space-y-4">
            {buildPrintDocumentForCategory(activeCat).sections?.map((sec, idx) => (
              <div key={idx} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                {sec.heading && <h3 className="text-sm font-black text-slate-900">{sec.heading}</h3>}
                {sec.body && <p className="text-xs sm:text-sm text-slate-700 whitespace-pre-line">{sec.body}</p>}
                {sec.bullets && (
                  <ul className="space-y-1.5 text-xs sm:text-sm text-slate-800 list-disc pl-5">
                    {sec.bullets.map((b, bi) => (
                      <li key={bi}>{b}</li>
                    ))}
                  </ul>
                )}
                {sec.qaItems && (
                  <div className="space-y-2">
                    {sec.qaItems.map((qa, qi) => (
                      <div key={qi} className="p-3 rounded-xl bg-white border border-slate-200 text-xs space-y-1">
                        <div className="font-bold text-slate-900">
                          {qa.numberLabel}: {qa.question}
                        </div>
                        <div className="text-emerald-800 font-semibold">Answer: {qa.answer}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {buildPrintDocumentForCategory(activeCat).tables?.map((tbl, ti) => (
              <div key={ti} className="overflow-x-auto border border-slate-200 rounded-2xl">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-100 text-slate-900 font-black">
                    <tr>
                      {(tbl.columns || tbl.headers || []).map((col, ci) => (
                        <th key={ci} className="px-3 py-2.5">{col}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {tbl.rows.map((row, ri) => (
                      <tr key={ri}>
                        {row.map((cell, ci) => (
                          <td key={ci} className="px-3 py-2 text-slate-700">{cell}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}
          </div>
        </div>
      )}

      {printDoc && (
        <UniversalPrintPreviewModal
          document={printDoc}
          onClose={() => setPrintDoc(null)}
        />
      )}
    </div>
  );
};
