import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  FileText,
  Languages,
  ListChecks,
  Printer,
  Sparkles,
} from 'lucide-react';
import {
  WRITING_CLASS_TIERS,
  WRITING_FORMATS,
  WRITING_GUIDE_ENTRIES,
  type WritingClassTier,
  type WritingFormatId,
  type WritingLanguageId,
} from '../data/essayWritingData';
import { UniversalPrintPreviewModal } from './productivity/UniversalPrintPreviewModal';
import type { UniversalPdfDocument } from '../utils/universalPdfPrintEngine';

export interface EssayWritingCentreViewProps {
  initialLanguage?: WritingLanguageId;
  onBack: () => void;
}

export const EssayWritingCentreView: React.FC<EssayWritingCentreViewProps> = ({
  initialLanguage = 'english',
  onBack,
}) => {
  const [languageFilter, setLanguageFilter] = useState<'all' | WritingLanguageId>(initialLanguage);
  const [formatFilter, setFormatFilter] = useState<'all' | WritingFormatId>('all');
  const [tierFilter, setTierFilter] = useState<'all' | WritingClassTier>('all');
  const [selectedId, setSelectedId] = useState<string>(WRITING_GUIDE_ENTRIES[0].id);
  const [copiedId, setCopiedId] = useState<string>('');
  const [printDoc, setPrintDoc] = useState<UniversalPdfDocument | null>(null);

  const filteredEntries = useMemo(() => {
    return WRITING_GUIDE_ENTRIES.filter((entry) => {
      if (languageFilter !== 'all' && entry.language !== languageFilter) return false;
      if (formatFilter !== 'all' && entry.format !== formatFilter) return false;
      if (tierFilter !== 'all' && entry.classTier !== tierFilter) return false;
      return true;
    });
  }, [languageFilter, formatFilter, tierFilter]);

  const activeEntry =
    filteredEntries.find((e) => e.id === selectedId) ||
    filteredEntries[0] ||
    WRITING_GUIDE_ENTRIES[0];

  const handleCopyModel = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(''), 2000);
    } catch {
      // Clipboard blocked in non-HTTPS contexts; ignore silently
    }
  };

  const handlePrintGuide = () => {
    const formatMeta = WRITING_FORMATS.find((f) => f.id === activeEntry.format);
    setPrintDoc({
      title: `${formatMeta?.label || 'Writing Guide'} — ${activeEntry.title}`,
      subtitle: `${activeEntry.classTier} · ${activeEntry.language.toUpperCase()} Model Composition & Format Rules`,
      filename: `writing_${activeEntry.format}_${activeEntry.language}`,
      sections: [
        {
          heading: 'Outline Structure',
          bullets: activeEntry.outlineStructure,
        },
        {
          heading: 'Format & Presentation Tips',
          bullets: activeEntry.formatTips,
        },
        {
          heading: 'Key Vocabulary Support',
          body: activeEntry.vocabularySupport.join('  ·  '),
        },
        {
          heading: 'Model Composition',
          body: activeEntry.modelComposition,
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

          <button
            type="button"
            onClick={handlePrintGuide}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white text-slate-950 hover:bg-slate-100 text-xs font-bold cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print A4 Writing Guide</span>
          </button>
        </div>

        <div className="space-y-1.5">
          <p className="text-xs font-medium text-amber-300">
            Academic Learning Centre · All 8 Formats · Classes 1–10 · English, मराठी &amp; हिन्दी
          </p>
          <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight">
            Essay, Letter &amp; Creative Writing Centre
          </h1>
          <p className="text-sm text-slate-300 max-w-3xl">
            Original model compositions, structured outlines, board-exam format tips, and vocabulary support for Essay, Paragraph, Letter (Formal &amp; Informal), Story, Notice, Speech, Application, and Creative Writing.
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Language</label>
            <select
              value={languageFilter}
              onChange={(e) => setLanguageFilter(e.target.value as 'all' | WritingLanguageId)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-900"
            >
              <option value="all">All 3 Languages (English / मराठी / हिन्दी)</option>
              <option value="english">English</option>
              <option value="marathi">Marathi (मराठी)</option>
              <option value="hindi">Hindi (हिन्दी)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Writing Format (8 Types)</label>
            <select
              value={formatFilter}
              onChange={(e) => setFormatFilter(e.target.value as 'all' | WritingFormatId)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-900"
            >
              <option value="all">All 8 Formats</option>
              {WRITING_FORMATS.map((fmt) => (
                <option key={fmt.id} value={fmt.id}>
                  {fmt.label} ({fmt.marathi} / {fmt.hindi})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Class Level</label>
            <select
              value={tierFilter}
              onChange={(e) => setTierFilter(e.target.value as 'all' | WritingClassTier)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-900"
            >
              <option value="all">All Classes (Classes 1–10)</option>
              {WRITING_CLASS_TIERS.map((tier) => (
                <option key={tier} value={tier}>
                  {tier}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Main Layout */}
      {filteredEntries.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-2">
          <Sparkles className="w-6 h-6 text-slate-400 mx-auto" />
          <p className="text-sm font-bold text-slate-800">
            No writing samples match this exact combination yet
          </p>
          <p className="text-xs text-slate-500">
            Switch Class Level to "All Classes" to view all available samples for this format and language.
          </p>
          <button
            type="button"
            onClick={() => {
              setTierFilter('all');
              setFormatFilter('all');
            }}
            className="mt-2 px-4 py-2 rounded-lg bg-indigo-600 text-white text-xs font-bold cursor-pointer"
          >
            Show All Samples
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Topics List */}
          <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-4 space-y-2 max-h-[680px] overflow-y-auto">
            <div className="text-sm font-bold text-slate-900 px-1 pb-2 border-b border-slate-100">
              Model Writing Bank ({filteredEntries.length})
            </div>

            {filteredEntries.map((entry) => {
              const fmtMeta = WRITING_FORMATS.find((f) => f.id === entry.format);
              const isSelected = entry.id === activeEntry.id;
              return (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => setSelectedId(entry.id)}
                  className={`w-full text-left p-3.5 rounded-xl border transition-colors cursor-pointer space-y-1 ${
                    isSelected
                      ? 'bg-indigo-600 border-indigo-600 text-white'
                      : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-800'
                  }`}
                >
                  <div
                    className={`text-[11px] font-semibold ${
                      isSelected ? 'text-indigo-100' : 'text-indigo-700'
                    }`}
                  >
                    {fmtMeta?.label} · {entry.classTier} · {entry.language.toUpperCase()}
                  </div>
                  <div className="text-xs font-bold leading-snug">{entry.title}</div>
                </button>
              );
            })}
          </div>

          {/* Active Model Composition + Structure */}
          <div className="lg:col-span-8 space-y-5">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                <div className="space-y-1">
                  <div className="text-xs font-semibold text-indigo-700 flex items-center gap-1.5">
                    <Languages className="w-3.5 h-3.5" />
                    <span>
                      {WRITING_FORMATS.find((f) => f.id === activeEntry.format)?.label} ·{' '}
                      {activeEntry.classTier} · {activeEntry.language.toUpperCase()}
                    </span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-display font-bold text-slate-900">
                    {activeEntry.title}
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => handleCopyModel(activeEntry.modelComposition, activeEntry.id)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-800 cursor-pointer"
                >
                  {copiedId === activeEntry.id ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy Model Text</span>
                    </>
                  )}
                </button>
              </div>

              {/* Outline & Format Tips */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                    <ListChecks className="w-4 h-4 text-indigo-600" />
                    <span>Recommended Outline Structure</span>
                  </div>
                  <ol className="list-decimal pl-4 space-y-1 text-xs text-slate-700">
                    {activeEntry.outlineStructure.map((step, idx) => (
                      <li key={idx}>{step}</li>
                    ))}
                  </ol>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                    <FileText className="w-4 h-4 text-amber-600" />
                    <span>Format &amp; Exam Presentation Tips</span>
                  </div>
                  <ul className="list-disc pl-4 space-y-1 text-xs text-slate-700">
                    {activeEntry.formatTips.map((tip, idx) => (
                      <li key={idx}>{tip}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Vocabulary Bank */}
              <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200 text-xs text-amber-950">
                <span className="font-bold">Key Vocabulary Support: </span>
                <span>{activeEntry.vocabularySupport.join(' · ')}</span>
              </div>

              {/* Original Model Composition */}
              <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="text-xs font-bold text-indigo-900">
                  Original Model Composition (Study &amp; Write in Your Own Words)
                </div>
                <div className="text-sm text-slate-800 leading-relaxed whitespace-pre-line font-medium">
                  {activeEntry.modelComposition}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {printDoc && (
        <UniversalPrintPreviewModal document={printDoc} onClose={() => setPrintDoc(null)} />
      )}
    </div>
  );
};
