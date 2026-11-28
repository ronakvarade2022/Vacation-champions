import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Calendar,
  CheckCircle2,
  Edit3,
  Languages,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import {
  type ComprehensiveDictionaryEntry,
  upgradeToComprehensiveEntry,
} from '../../data/comprehensiveTrilingualLexicon';
import type {
  DictionaryClassGroup,
  DictionaryPartOfSpeech,
  DictionaryTopicCategory,
  TrilingualWordEntry,
} from '../../data/trilingualDictionaryData';
import {
  THOUGHT_CATEGORIES,
  type ThoughtCategory,
} from '../../data/thoughtsOfTheDayData';
import {
  deleteCustomAdminDictionaryEntry,
  loadAdminDictionaryModerationMap,
  loadCustomDictionaryCategories,
  loadLocalComprehensiveDictionary,
  runDictionaryQualityAudit,
  saveAdminEditedDictionaryEntry,
  saveCustomDictionaryCategories,
  saveNewOriginalDictionaryEntry,
  setAdminDictionaryModeration,
  syncFirebaseDictionaryEntries,
  type AdminDictionaryModerationMeta,
  type DictionaryQualityIssue,
} from '../../services/dictionaryFirestoreService';
import {
  deleteAdminDailyThought,
  getMergedDailyThoughts,
  syncFirebaseDailyThoughts,
  upsertAdminDailyThought,
  type CustomDailyThoughtEntry,
} from '../../services/thoughtsFirestoreService';

const BUILTIN_CATEGORIES: DictionaryTopicCategory[] = [
  'Academic & School',
  'Science & Nature',
  'Mathematics & Logic',
  'History, Civics & Geography',
  'Values, Character & Emotions',
  'Daily Life & Communication',
  'Action Verbs & Grammar',
];

const CLASS_GROUPS: DictionaryClassGroup[] = ['Classes 1–3', 'Classes 4–6', 'Classes 7–10'];
const PARTS_OF_SPEECH: DictionaryPartOfSpeech[] = [
  'Noun',
  'Verb',
  'Adjective',
  'Adverb',
  'Preposition',
  'Conjunction',
];

export const AdminDictionaryManagerSection: React.FC = () => {
  const [cmsTab, setCmsTab] = useState<'dictionary' | 'thoughts'>('dictionary');

  const [entries, setEntries] = useState<ComprehensiveDictionaryEntry[]>(() =>
    loadLocalComprehensiveDictionary({ includeUnapproved: true })
  );
  const [moderationMap, setModerationMap] = useState<Record<string, AdminDictionaryModerationMeta>>(
    () => loadAdminDictionaryModerationMap()
  );
  const [customCategories, setCustomCategories] = useState<string[]>(() =>
    loadCustomDictionaryCategories()
  );

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [classGroupFilter, setClassGroupFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<'all' | 'verified' | 'pending'>('all');
  const [notice, setNotice] = useState<string | null>(null);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);

  // Quality audit state
  const [auditIssues, setAuditIssues] = useState<DictionaryQualityIssue[] | null>(null);

  // Category manager state
  const [newCategoryName, setNewCategoryName] = useState('');
  const [showCategoryPanel, setShowCategoryPanel] = useState(false);

  // Add / Edit dictionary word modal state
  const [editingEntry, setEditingEntry] = useState<ComprehensiveDictionaryEntry | null>(null);
  const [isAddMode, setIsAddMode] = useState(false);

  const [formEnglish, setFormEnglish] = useState('');
  const [formPronunciation, setFormPronunciation] = useState('');
  const [formPos, setFormPos] = useState<DictionaryPartOfSpeech>('Noun');
  const [formClassGroup, setFormClassGroup] = useState<DictionaryClassGroup>('Classes 4–6');
  const [formCategory, setFormCategory] = useState<string>('Academic & School');
  const [formEnMeaning, setFormEnMeaning] = useState('');
  const [formMrWord, setFormMrWord] = useState('');
  const [formMrMeaning, setFormMrMeaning] = useState('');
  const [formHiWord, setFormHiWord] = useState('');
  const [formHiMeaning, setFormHiMeaning] = useState('');
  const [formEnExample, setFormEnExample] = useState('');
  const [formMrExample, setFormMrExample] = useState('');
  const [formHiExample, setFormHiExample] = useState('');
  const [formSynonymsEn, setFormSynonymsEn] = useState('');
  const [formAntonymsEn, setFormAntonymsEn] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  // Daily Thoughts CMS State
  const [customThoughtsCatalog, setCustomThoughtsCatalog] = useState<{
    thoughts: CustomDailyThoughtEntry[];
    deletedThoughtIds: string[];
  }>({ thoughts: [], deletedThoughtIds: [] });
  const [thoughtSearch, setThoughtSearch] = useState('');
  const [thoughtCatFilter, setThoughtCatFilter] = useState<'All' | ThoughtCategory>('All');
  const [showThoughtModal, setShowThoughtModal] = useState(false);
  const [editingThoughtId, setEditingThoughtId] = useState<string | undefined>(undefined);
  const [thoughtCategory, setThoughtCategory] = useState<ThoughtCategory>('Inspirational');
  const [thoughtEnglish, setThoughtEnglish] = useState('');
  const [thoughtMarathi, setThoughtMarathi] = useState('');
  const [thoughtHindi, setThoughtHindi] = useState('');
  const [thoughtAuthor, setThoughtAuthor] = useState('');
  const [thoughtPinnedDate, setThoughtPinnedDate] = useState('');
  const [thoughtTagsText, setThoughtTagsText] = useState('Wisdom, Discipline');
  const [isSavingThought, setIsSavingThought] = useState(false);

  const refreshDictionaryFromServer = async () => {
    const synced = await syncFirebaseDictionaryEntries({ includeUnapproved: true });
    setEntries(synced);
    setModerationMap(loadAdminDictionaryModerationMap());
    setCustomCategories(loadCustomDictionaryCategories());
  };

  const refreshThoughtsFromServer = async () => {
    const cat = await syncFirebaseDailyThoughts();
    setCustomThoughtsCatalog(cat);
  };

  useEffect(() => {
    void refreshDictionaryFromServer();
    void refreshThoughtsFromServer();
  }, []);

  const allCategories = useMemo(
    () => [...BUILTIN_CATEGORIES, ...customCategories],
    [customCategories]
  );

  const duplicateWarning = useMemo(() => {
    const clean = formEnglish.trim().toLowerCase();
    if (!clean || !isAddMode) return null;
    const match = entries.find((e) => e.english.toLowerCase() === clean);
    return match
      ? `Word "${match.english}" already exists (${match.marathiWord} / ${match.hindiWord}). Saving will update it.`
      : null;
  }, [entries, formEnglish, isAddMode]);

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return entries.filter((entry) => {
      if (categoryFilter !== 'ALL' && entry.category !== categoryFilter) return false;
      if (classGroupFilter !== 'ALL' && entry.classGroup !== classGroupFilter) return false;
      const meta = moderationMap[entry.english.toLowerCase()];
      const isVerified = meta ? meta.verified && meta.approved : true;
      if (statusFilter === 'verified' && !isVerified) return false;
      if (statusFilter === 'pending' && isVerified) return false;
      if (q) {
        const hay = `${entry.english} ${entry.marathiWord} ${entry.hindiWord} ${entry.englishMeaning}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [entries, searchQuery, categoryFilter, classGroupFilter, statusFilter, moderationMap]);

  const mergedThoughts = useMemo(
    () => getMergedDailyThoughts(customThoughtsCatalog),
    [customThoughtsCatalog]
  );

  const filteredThoughts = useMemo(() => {
    const q = thoughtSearch.trim().toLowerCase();
    return mergedThoughts.filter((t) => {
      if (thoughtCatFilter !== 'All' && t.category !== thoughtCatFilter) return false;
      if (!q) return true;
      return (
        t.english.toLowerCase().includes(q) ||
        t.marathi.toLowerCase().includes(q) ||
        t.hindi.toLowerCase().includes(q) ||
        (t.author && t.author.toLowerCase().includes(q)) ||
        (t.pinnedDate && t.pinnedDate.includes(q))
      );
    });
  }, [mergedThoughts, thoughtSearch, thoughtCatFilter]);

  const openAddModal = () => {
    setIsAddMode(true);
    setEditingEntry(null);
    setFormEnglish('');
    setFormPronunciation('');
    setFormPos('Noun');
    setFormClassGroup('Classes 4–6');
    setFormCategory('Academic & School');
    setFormEnMeaning('');
    setFormMrWord('');
    setFormMrMeaning('');
    setFormHiWord('');
    setFormHiMeaning('');
    setFormEnExample('');
    setFormMrExample('');
    setFormHiExample('');
    setFormSynonymsEn('');
    setFormAntonymsEn('');
    setErrorNotice(null);
  };

  const openEditModal = (entry: ComprehensiveDictionaryEntry) => {
    setIsAddMode(false);
    setEditingEntry(entry);
    setFormEnglish(entry.english);
    setFormPronunciation(entry.pronunciation || '');
    setFormPos(entry.partOfSpeech);
    setFormClassGroup(entry.classGroup);
    setFormCategory(entry.category);
    setFormEnMeaning(entry.englishMeaning);
    setFormMrWord(entry.marathiWord);
    setFormMrMeaning(entry.marathiMeaning);
    setFormHiWord(entry.hindiWord);
    setFormHiMeaning(entry.hindiMeaning);
    setFormEnExample(entry.examples?.english || '');
    setFormMrExample(entry.examples?.marathi || '');
    setFormHiExample(entry.examples?.hindi || '');
    setFormSynonymsEn((entry.synonyms?.english || []).join(', '));
    setFormAntonymsEn((entry.antonyms?.english || []).join(', '));
    setErrorNotice(null);
  };

  const closeModal = () => {
    setIsAddMode(false);
    setEditingEntry(null);
  };

  const handleSaveWord = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorNotice(null);
    const cleanEn = formEnglish.trim();
    if (!cleanEn || !formEnMeaning.trim() || !formMrWord.trim() || !formHiWord.trim()) {
      setErrorNotice('Please fill English word, English meaning, Marathi word, and Hindi word.');
      return;
    }

    setIsSaving(true);
    try {
      const base: TrilingualWordEntry = {
        id: editingEntry?.id || `dict_admin_${cleanEn.toLowerCase().replace(/\s+/g, '_')}`,
        english: cleanEn,
        pronunciation: formPronunciation.trim() || cleanEn.toLowerCase(),
        partOfSpeech: formPos,
        classGroup: formClassGroup,
        category: formCategory as DictionaryTopicCategory,
        englishMeaning: formEnMeaning.trim(),
        marathiWord: formMrWord.trim(),
        marathiMeaning: formMrMeaning.trim() || formMrWord.trim(),
        hindiWord: formHiWord.trim(),
        hindiMeaning: formHiMeaning.trim() || formHiWord.trim(),
        synonyms: {
          english: formSynonymsEn.split(',').map((s) => s.trim()).filter(Boolean),
          marathi: editingEntry?.synonyms?.marathi || [],
          hindi: editingEntry?.synonyms?.hindi || [],
        },
        antonyms: {
          english: formAntonymsEn.split(',').map((s) => s.trim()).filter(Boolean),
          marathi: editingEntry?.antonyms?.marathi || [],
          hindi: editingEntry?.antonyms?.hindi || [],
        },
        examples: {
          english: formEnExample.trim() || `Students practice the word "${cleanEn}" in class.`,
          marathi:
            formMrExample.trim() || `"${formMrWord.trim()}" हा शब्द वर्गात सरावासाठी उपयुक्त आहे.`,
          hindi:
            formHiExample.trim() || `"${formHiWord.trim()}" शब्द कक्षा में अभ्यास के लिए उपयोगी है।`,
        },
        letter: cleanEn[0].toUpperCase(),
      };

      let updated: ComprehensiveDictionaryEntry[];
      if (isAddMode) {
        updated = await saveNewOriginalDictionaryEntry(
          base,
          {
            english: formEnMeaning.trim(),
            marathi: formMrMeaning.trim() || formMrWord.trim(),
            hindi: formHiMeaning.trim() || formHiWord.trim(),
          },
          {
            english: formEnMeaning.trim(),
            marathi: formMrMeaning.trim() || formMrWord.trim(),
            hindi: formHiMeaning.trim() || formHiWord.trim(),
          },
          []
        );
      } else {
        const upgraded = upgradeToComprehensiveEntry(
          base,
          {
            english: formEnMeaning.trim(),
            marathi: formMrMeaning.trim() || formMrWord.trim(),
            hindi: formHiMeaning.trim() || formHiWord.trim(),
          },
          {
            english: formEnMeaning.trim(),
            marathi: formMrMeaning.trim() || formMrWord.trim(),
            hindi: formHiMeaning.trim() || formHiWord.trim(),
          },
          editingEntry?.wordForms?.derivedForms || [],
          'Verified MyStudyZone Admin Dictionary'
        );
        updated = await saveAdminEditedDictionaryEntry(upgraded);
      }

      setEntries(updated);
      setModerationMap(loadAdminDictionaryModerationMap());
      setNotice(
        `Saved "${cleanEn}" (${formMrWord.trim()} · ${formHiWord.trim()}) to Firestore Dictionary and marked Verified.`
      );
      closeModal();
    } catch (err: any) {
      setErrorNotice(err?.message || 'Failed to save dictionary entry to Firestore.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleVerify = async (word: string) => {
    setErrorNotice(null);
    const cur = moderationMap[word.toLowerCase()];
    const currentlyVerified = cur ? cur.verified && cur.approved : true;
    try {
      const next = await setAdminDictionaryModeration(word, {
        verified: !currentlyVerified,
        approved: !currentlyVerified,
      });
      setModerationMap(next);
      setNotice(
        !currentlyVerified
          ? `"${word}" verified & approved in Firestore for students.`
          : `"${word}" flagged for moderation review (hidden from public learners).`
      );
    } catch (err: any) {
      setErrorNotice(err?.message || 'Failed to update moderation status in Firestore.');
    }
  };

  const handleDeleteEntry = async (word: string) => {
    setErrorNotice(null);
    try {
      const next = await deleteCustomAdminDictionaryEntry(word);
      setEntries(next);
      setNotice(`Removed "${word}" from Firestore Dictionary catalog.`);
    } catch (err: any) {
      setErrorNotice(err?.message || 'Failed to delete dictionary entry from Firestore.');
    }
  };

  const handleRunQualityAudit = () => {
    const issues = runDictionaryQualityAudit(entries);
    setAuditIssues(issues);
    setNotice(
      issues.length === 0
        ? `Spell, Script & Duplicate Check passed cleanly across all ${entries.length} words!`
        : `Quality audit detected ${issues.length} item(s) to inspect below.`
    );
  };

  const handleAddCategory = async () => {
    setErrorNotice(null);
    const clean = newCategoryName.trim();
    if (!clean) return;
    if (allCategories.some((c) => c.toLowerCase() === clean.toLowerCase())) {
      setNotice(`Category "${clean}" already exists.`);
      return;
    }
    try {
      const next = await saveCustomDictionaryCategories([...customCategories, clean]);
      setCustomCategories(next);
      setNewCategoryName('');
      setNotice(`Saved custom dictionary category "${clean}" to Firestore.`);
    } catch (err: any) {
      setErrorNotice(err?.message || 'Failed to save category to Firestore.');
    }
  };

  const handleRemoveCategory = async (cat: string) => {
    setErrorNotice(null);
    try {
      const next = await saveCustomDictionaryCategories(
        customCategories.filter((c) => c !== cat)
      );
      setCustomCategories(next);
      setNotice(`Removed custom category "${cat}" from Firestore.`);
    } catch (err: any) {
      setErrorNotice(err?.message || 'Failed to update categories in Firestore.');
    }
  };

  const openThoughtModal = (existing?: CustomDailyThoughtEntry) => {
    setErrorNotice(null);
    if (existing) {
      setEditingThoughtId(existing.id);
      setThoughtCategory(existing.category);
      setThoughtEnglish(existing.english);
      setThoughtMarathi(existing.marathi);
      setThoughtHindi(existing.hindi);
      setThoughtAuthor(existing.author || '');
      setThoughtPinnedDate(existing.pinnedDate || '');
      setThoughtTagsText((existing.tags || []).join(', '));
    } else {
      setEditingThoughtId(undefined);
      setThoughtCategory('Inspirational');
      setThoughtEnglish('');
      setThoughtMarathi('');
      setThoughtHindi('');
      setThoughtAuthor('');
      setThoughtPinnedDate(new Date().toISOString().slice(0, 10));
      setThoughtTagsText('Wisdom, Learning, Discipline');
    }
    setShowThoughtModal(true);
  };

  const handleSaveThought = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorNotice(null);
    if (!thoughtEnglish.trim() || !thoughtMarathi.trim() || !thoughtHindi.trim()) {
      setErrorNotice('Please enter the Thought of the Day in English, Marathi, and Hindi.');
      return;
    }

    setIsSavingThought(true);
    try {
      const res = await upsertAdminDailyThought({
        id: editingThoughtId,
        category: thoughtCategory,
        english: thoughtEnglish.trim(),
        marathi: thoughtMarathi.trim(),
        hindi: thoughtHindi.trim(),
        author: thoughtAuthor.trim() || undefined,
        isVerifiedPersonalityQuote: Boolean(thoughtAuthor.trim()),
        tags: thoughtTagsText.split(',').map((t) => t.trim()).filter(Boolean),
        pinnedDate: thoughtPinnedDate.trim() || undefined,
      });
      setCustomThoughtsCatalog({
        thoughts: res.thoughts,
        deletedThoughtIds: res.deletedThoughtIds,
      });
      setNotice(
        thoughtPinnedDate.trim()
          ? `Saved Trilingual Thought and scheduled for ${thoughtPinnedDate.trim()} in Firestore!`
          : 'Saved Trilingual Thought of the Day to Firestore!'
      );
      setShowThoughtModal(false);
    } catch (err: any) {
      setErrorNotice(err?.message || 'Failed to save Thought of the Day to Firestore.');
    } finally {
      setIsSavingThought(false);
    }
  };

  const handleDeleteThought = async (thoughtId: string) => {
    setErrorNotice(null);
    try {
      const next = await deleteAdminDailyThought(thoughtId);
      setCustomThoughtsCatalog(next);
      setNotice(`Removed Thought "${thoughtId}" from Firestore catalog.`);
    } catch (err: any) {
      setErrorNotice(err?.message || 'Failed to delete Thought from Firestore.');
    }
  };

  const verifiedCount = useMemo(() => {
    return entries.filter((e) => {
      const m = moderationMap[e.english.toLowerCase()];
      return m ? m.verified && m.approved : true;
    }).length;
  }, [entries, moderationMap]);

  return (
    <div className="space-y-5">
      {/* Header & CMS Mode Switcher */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-cyan-100 text-cyan-900 border border-cyan-200 text-[10px] font-black uppercase tracking-wider">
                Admin Firestore CMS
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-200 text-[10px] font-black tabular-nums">
                {verifiedCount} / {entries.length} Words Verified
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-200 text-[10px] font-black tabular-nums">
                {mergedThoughts.length.toLocaleString()} Daily Thoughts
              </span>
            </div>
            <h2 className="text-lg sm:text-xl font-black text-slate-900 flex items-center gap-2">
              <Languages className="w-5 h-5 text-cyan-700" />
              <span>Trilingual Dictionary &amp; Thought of the Day CMS</span>
            </h2>
            <p className="text-xs text-slate-600 font-medium">
              All additions, edits, moderation approvals, deletions, categories &amp; scheduled daily thoughts persist directly in Firestore.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setCmsTab('dictionary')}
              className={`px-4 py-2 rounded-xl text-xs font-black cursor-pointer transition-colors ${
                cmsTab === 'dictionary'
                  ? 'bg-[#0f2952] text-amber-300'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Dictionary Words CMS
            </button>
            <button
              type="button"
              onClick={() => setCmsTab('thoughts')}
              className={`px-4 py-2 rounded-xl text-xs font-black cursor-pointer transition-colors ${
                cmsTab === 'thoughts'
                  ? 'bg-[#0f2952] text-amber-300'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Thought of the Day CMS
            </button>
          </div>
        </div>
      </div>

      {errorNotice && (
        <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-300 text-rose-950 text-xs font-bold flex items-center justify-between gap-2">
          <span className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-700 shrink-0" />
            <span>{errorNotice}</span>
          </span>
          <button type="button" onClick={() => setErrorNotice(null)} className="cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {notice && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-950 text-xs font-bold flex items-center justify-between gap-2">
          <span className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>{notice}</span>
          </span>
          <button type="button" onClick={() => setNotice(null)} className="cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {cmsTab === 'dictionary' && (
        <>
          <div className="flex flex-wrap items-center justify-end gap-2">
            <button
              type="button"
              onClick={handleRunQualityAudit}
              className="px-3.5 py-2 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-950 border border-amber-300 font-black text-xs flex items-center gap-1.5 cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Duplicate &amp; Spell Check</span>
            </button>
            <button
              type="button"
              onClick={() => setShowCategoryPanel((prev) => !prev)}
              className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 font-black text-xs flex items-center gap-1.5 cursor-pointer"
            >
              <Tag className="w-4 h-4" />
              <span>Categories ({allCategories.length})</span>
            </button>
            <button
              type="button"
              onClick={openAddModal}
              className="px-4 py-2 rounded-xl bg-cyan-700 hover:bg-cyan-800 text-white font-black text-xs flex items-center gap-1.5 shadow-sm cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Word</span>
            </button>
          </div>

          {showCategoryPanel && (
            <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-black text-slate-900">Manage Dictionary Categories</h3>
                <button
                  type="button"
                  onClick={() => setShowCategoryPanel(false)}
                  className="text-xs font-bold text-slate-500 hover:text-slate-800 cursor-pointer"
                >
                  Close
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {BUILTIN_CATEGORIES.map((cat) => (
                  <span
                    key={cat}
                    className="px-3 py-1 rounded-xl bg-slate-100 border border-slate-200 text-xs font-bold text-slate-800"
                  >
                    {cat} (Core)
                  </span>
                ))}
                {customCategories.map((cat) => (
                  <span
                    key={cat}
                    className="px-3 py-1 rounded-xl bg-cyan-50 border border-cyan-200 text-xs font-bold text-cyan-900 inline-flex items-center gap-1.5"
                  >
                    <span>{cat}</span>
                    <button
                      type="button"
                      onClick={() => void handleRemoveCategory(cat)}
                      className="text-rose-600 hover:text-rose-800 cursor-pointer"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex flex-col sm:flex-row gap-2 pt-1">
                <input
                  type="text"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  placeholder="New topic category name..."
                  className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
                />
                <button
                  type="button"
                  onClick={() => void handleAddCategory()}
                  className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-black cursor-pointer"
                >
                  Add Category
                </button>
              </div>
            </div>
          )}

          {auditIssues && (
            <div className="bg-white rounded-3xl p-5 border border-amber-200 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                  <span>Dictionary Quality &amp; Script Check ({auditIssues.length} flagged)</span>
                </h3>
                <button
                  type="button"
                  onClick={() => setAuditIssues(null)}
                  className="text-xs font-bold text-slate-500 cursor-pointer"
                >
                  Dismiss
                </button>
              </div>
              {auditIssues.length === 0 ? (
                <p className="text-xs text-emerald-800 font-bold">
                  All {entries.length} dictionary entries passed duplicate, spelling format, and Marathi/Hindi Devanagari script checks.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-60 overflow-y-auto">
                  {auditIssues.slice(0, 40).map((issue, idx) => (
                    <div
                      key={`${issue.english}_${idx}`}
                      className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-xs flex items-center justify-between gap-2"
                    >
                      <div>
                        <div className="font-black text-slate-900">{issue.english}</div>
                        <div className="text-[11px] text-amber-900">{issue.detail}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const found = entries.find((e) => e.english === issue.english);
                          if (found) openEditModal(found);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-white border border-amber-300 text-amber-950 font-black text-[11px] cursor-pointer shrink-0"
                      >
                        Fix
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Search & Filter Toolbar */}
          <div className="bg-white rounded-3xl p-4 border border-slate-200 shadow-xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search English, मराठी, हिन्दी..."
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold"
              />
            </div>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold cursor-pointer"
            >
              <option value="ALL">All Categories</option>
              {allCategories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <select
              value={classGroupFilter}
              onChange={(e) => setClassGroupFilter(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold cursor-pointer"
            >
              <option value="ALL">All Class Groups</option>
              {CLASS_GROUPS.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | 'verified' | 'pending')}
              className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold cursor-pointer"
            >
              <option value="all">All Statuses ({entries.length})</option>
              <option value="verified">Verified &amp; Approved</option>
              <option value="pending">Needs Review</option>
            </select>
          </div>

          {/* Dictionary Entries Table */}
          <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-xs font-black text-slate-700">
              <span>
                Showing {Math.min(80, filteredEntries.length)} of {filteredEntries.length} matching word(s)
              </span>
              <span className="text-[11px] font-bold text-slate-500">
                Changes save to Firestore &amp; sync live for all students
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase text-[10px] font-black tracking-wider">
                  <tr>
                    <th className="py-3 px-4">English Word</th>
                    <th className="py-3 px-4">Marathi (मराठी)</th>
                    <th className="py-3 px-4">Hindi (हिन्दी)</th>
                    <th className="py-3 px-4">Category &amp; Class</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredEntries.slice(0, 80).map((entry) => {
                    const meta = moderationMap[entry.english.toLowerCase()];
                    const isVerified = meta ? meta.verified && meta.approved : true;

                    return (
                      <tr key={entry.id} className="hover:bg-slate-50/70">
                        <td className="py-3 px-4">
                          <div className="font-black text-slate-900">{entry.english}</div>
                          <div className="text-[11px] text-slate-500">
                            {entry.partOfSpeech} · /{entry.pronunciation}/
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-bold text-slate-800">{entry.marathiWord}</div>
                          <div className="text-[11px] text-slate-500 truncate max-w-[180px]">
                            {entry.marathiMeaning}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-bold text-slate-800">{entry.hindiWord}</div>
                          <div className="text-[11px] text-slate-500 truncate max-w-[180px]">
                            {entry.hindiMeaning}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-bold text-slate-700">{entry.category}</div>
                          <div className="text-[11px] text-slate-500">{entry.classGroup}</div>
                        </td>
                        <td className="py-3 px-4">
                          <button
                            type="button"
                            onClick={() => void handleToggleVerify(entry.english)}
                            className={`px-2.5 py-1 rounded-full text-[10px] font-black border cursor-pointer ${
                              isVerified
                                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                : 'bg-amber-50 text-amber-900 border-amber-300'
                            }`}
                          >
                            {isVerified ? '✓ Verified' : 'Needs Review'}
                          </button>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEditModal(entry)}
                              className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-[11px] inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => void handleDeleteEntry(entry.english)}
                              className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 cursor-pointer"
                              title="Remove entry from dictionary"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* ================= TAB 2: THOUGHT OF THE DAY CMS ================= */}
      {cmsTab === 'thoughts' && (
        <div className="space-y-4">
          <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[240px]">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={thoughtSearch}
                  onChange={(e) => setThoughtSearch(e.target.value)}
                  placeholder="Search thoughts, authors, or YYYY-MM-DD pinned date..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold"
                />
              </div>
              <select
                value={thoughtCatFilter}
                onChange={(e) => setThoughtCatFilter(e.target.value as 'All' | ThoughtCategory)}
                className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold cursor-pointer"
              >
                <option value="All">All Categories</option>
                {THOUGHT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => openThoughtModal()}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>Add / Schedule Daily Thought</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {filteredThoughts.slice(0, 60).map((t) => (
              <div
                key={t.id}
                className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2.5 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <span className="px-2 py-0.5 rounded-md bg-slate-900 text-amber-300 text-[10px] font-black">
                        #{t.number}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-800 text-[10px] font-bold">
                        {t.category}
                      </span>
                      {t.pinnedDate && (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900 text-[10px] font-black inline-flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          Pinned: {t.pinnedDate}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openThoughtModal(t)}
                        className="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-[11px] cursor-pointer"
                      >
                        Edit / Schedule
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDeleteThought(t.id)}
                        className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 cursor-pointer"
                        title="Hide / Delete Thought"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <p className="text-xs font-bold text-slate-900">EN: &ldquo;{t.english}&rdquo;</p>
                  <p className="text-xs text-slate-700">मराठी: &ldquo;{t.marathi}&rdquo;</p>
                  <p className="text-xs text-slate-700">हिन्दी: &ldquo;{t.hindi}&rdquo;</p>
                  {t.author && (
                    <div className="text-[11px] font-bold text-indigo-800">— {t.author}</div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Add / Edit Word Modal */}
      {(isAddMode || editingEntry) && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-3xl p-6 max-w-2xl w-full shadow-2xl border border-slate-200 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-cyan-700" />
                <span>
                  {isAddMode ? 'Add New Trilingual Word' : `Edit Word: ${editingEntry?.english}`}
                </span>
              </h3>
              <button
                type="button"
                onClick={closeModal}
                className="p-1 rounded-xl text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {duplicateWarning && (
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-300 text-amber-950 text-xs font-bold">
                {duplicateWarning}
              </div>
            )}

            <form onSubmit={handleSaveWord} className="space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">English Word *</label>
                  <input
                    type="text"
                    required
                    disabled={!isAddMode}
                    value={formEnglish}
                    onChange={(e) => setFormEnglish(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-bold disabled:bg-slate-100"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Pronunciation</label>
                  <input
                    type="text"
                    value={formPronunciation}
                    onChange={(e) => setFormPronunciation(e.target.value)}
                    placeholder="e.g. ak-a-dem-ik"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-medium"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Part of Speech</label>
                  <select
                    value={formPos}
                    onChange={(e) => setFormPos(e.target.value as DictionaryPartOfSpeech)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-bold"
                  >
                    {PARTS_OF_SPEECH.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Class Group</label>
                  <select
                    value={formClassGroup}
                    onChange={(e) => setFormClassGroup(e.target.value as DictionaryClassGroup)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-bold"
                  >
                    {CLASS_GROUPS.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Topic Category</label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-bold"
                  >
                    {allCategories.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">English Meaning *</label>
                <input
                  type="text"
                  required
                  value={formEnMeaning}
                  onChange={(e) => setFormEnMeaning(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 font-medium"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Marathi Word (मराठी) *
                  </label>
                  <input
                    type="text"
                    required
                    value={formMrWord}
                    onChange={(e) => setFormMrWord(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Hindi Word (हिन्दी) *
                  </label>
                  <input
                    type="text"
                    required
                    value={formHiWord}
                    onChange={(e) => setFormHiWord(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Marathi Meaning</label>
                  <input
                    type="text"
                    value={formMrMeaning}
                    onChange={(e) => setFormMrMeaning(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-medium"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Hindi Meaning</label>
                  <input
                    type="text"
                    value={formHiMeaning}
                    onChange={(e) => setFormHiMeaning(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-medium"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Synonyms (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={formSynonymsEn}
                    onChange={(e) => setFormSynonymsEn(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-medium"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Antonyms (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={formAntonymsEn}
                    onChange={(e) => setFormAntonymsEn(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  English Example Sentence
                </label>
                <input
                  type="text"
                  value={formEnExample}
                  onChange={(e) => setFormEnExample(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 font-medium"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-5 py-2 rounded-xl bg-cyan-700 hover:bg-cyan-800 disabled:opacity-60 text-white font-black flex items-center gap-1.5 cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{isSaving ? 'Saving...' : 'Save & Approve Word'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add / Edit Thought of the Day Modal */}
      {showThoughtModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-3xl p-6 max-w-2xl w-full shadow-2xl border border-slate-200 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-indigo-600" />
                <span>
                  {editingThoughtId
                    ? 'Edit / Schedule Daily Thought'
                    : 'Create New Trilingual Thought'}
                </span>
              </h3>
              <button
                type="button"
                onClick={() => setShowThoughtModal(false)}
                className="p-1 rounded-xl text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveThought} className="space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Category</label>
                  <select
                    value={thoughtCategory}
                    onChange={(e) => setThoughtCategory(e.target.value as ThoughtCategory)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-bold"
                  >
                    {THOUGHT_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Pin to Calendar Date (Optional)
                  </label>
                  <input
                    type="date"
                    value={thoughtPinnedDate}
                    onChange={(e) => setThoughtPinnedDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Author (Optional)</label>
                  <input
                    type="text"
                    value={thoughtAuthor}
                    onChange={(e) => setThoughtAuthor(e.target.value)}
                    placeholder="e.g. Dr. A. P. J. Abdul Kalam"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">English Thought *</label>
                <textarea
                  rows={2}
                  required
                  value={thoughtEnglish}
                  onChange={(e) => setThoughtEnglish(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Marathi Suvichar (मराठी) *
                </label>
                <textarea
                  rows={2}
                  required
                  value={thoughtMarathi}
                  onChange={(e) => setThoughtMarathi(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Hindi Suvichar (हिन्दी) *
                </label>
                <textarea
                  rows={2}
                  required
                  value={thoughtHindi}
                  onChange={(e) => setThoughtHindi(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Tags (comma-separated)
                </label>
                <input
                  type="text"
                  value={thoughtTagsText}
                  onChange={(e) => setThoughtTagsText(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 font-medium"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowThoughtModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingThought}
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-black flex items-center gap-1.5 cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{isSavingThought ? 'Saving...' : 'Save Daily Thought'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
