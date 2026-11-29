import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Database,
  Filter,
  Grid,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  Sparkles,
  Trash2,
  XCircle,
} from 'lucide-react';
import type { ClassLevel, EducationBoard, InstructionMedium, SubjectName } from '../../types';
import type {
  ActivityDifficulty,
  ActivityDomainGroup,
  ActivityVerificationStatus,
  DailyActivityItem,
  DailyActivityType,
  InteractivePayload,
} from '../../types/dailyActivity';
import { ALL_10_CLASSES, getSubjectsForClass } from '../../data/classCurriculumConfig';
import { isActivityApplicableForStudent } from '../../data/dailyActivityBank';
import {
  deleteMasterActivityItemFromFirestore,
  loadMasterActivityBank,
  saveMasterActivityItemToFirestore,
} from '../../services/dailyActivityFirestoreService';
import { expandMasterActivityBank } from '../../services/dailyActivityExpansionService';
import {
  computeActivitySignatureHash,
  findDuplicateActivity,
  scanBankDuplicates,
  validateActivityItem,
} from '../../utils/dailyActivityEngine';

interface AdminDailyActivityManagerProps {
  selectedBoard?: 'all' | EducationBoard;
  selectedClass?: 'all' | ClassLevel;
}

const BOARDS: EducationBoard[] = ['Maharashtra', 'CBSE', 'ICSE'];
const MEDIUMS: InstructionMedium[] = ['English', 'Marathi', 'Hindi', 'Semi-English'];
const DIFFICULTIES: ActivityDifficulty[] = ['Easy', 'Medium', 'Challenging'];

const CREATABLE_ACTIVITY_TYPES: { value: DailyActivityType; label: string }[] = [
  { value: 'math_calc', label: 'Math Interactive Calculation' },
  { value: 'missing_number', label: 'Missing Number' },
  { value: 'number_sort', label: 'Number Ordering (Sort Tiles)' },
  { value: 'word_builder', label: 'Word Builder / Spelling' },
  { value: 'sentence_arrange', label: 'Sentence Arrangement' },
  { value: 'grammar_apply', label: 'Grammar Interactive Selection' },
  { value: 'odd_one_out', label: 'Odd One Out' },
];

const ALL_ACTIVITY_TYPES: DailyActivityType[] = [
  'math_calc',
  'missing_number',
  'number_sort',
  'tables_sprint',
  'fraction_builder',
  'geometry_builder',
  'word_builder',
  'missing_letters',
  'jumble_word',
  'sentence_arrange',
  'grammar_apply',
  'synonym_antonym',
  'picture_vocab',
  'diagram_label',
  'classify_buckets',
  'science_sim',
  'map_identify',
  'timeline_order',
  'pattern_visual',
  'odd_one_out',
  'memory_pairs',
  'money_shop',
  'clock_calendar',
];

function inferDomainForSubject(subject: SubjectName, activityType: DailyActivityType): ActivityDomainGroup {
  if (
    subject.startsWith('Mathematics') ||
    ['math_calc', 'missing_number', 'number_sort', 'tables_sprint', 'fraction_builder', 'geometry_builder'].includes(activityType)
  ) {
    return 'Mathematics';
  }
  if (
    ['English', 'Vocabulary and Grammar', 'Hindi', 'Marathi', 'Sanskrit'].includes(subject) ||
    ['word_builder', 'missing_letters', 'jumble_word', 'sentence_arrange', 'grammar_apply', 'synonym_antonym', 'picture_vocab'].includes(activityType)
  ) {
    return 'Languages';
  }
  if (
    ['Science', 'Physics', 'Chemistry', 'Biology', 'Environmental Studies', 'General Science Activities'].includes(subject) ||
    ['diagram_label', 'science_sim'].includes(activityType)
  ) {
    return 'Science';
  }
  if (
    ['History', 'History & Civics', 'Geography', 'Political Science', 'Social Studies', 'Social Science', 'Economics'].includes(subject) ||
    ['map_identify', 'timeline_order'].includes(activityType)
  ) {
    return 'Social Science';
  }
  if (['money_shop', 'clock_calendar'].includes(activityType)) {
    return 'Everyday Practical Skills';
  }
  return 'Logical Reasoning';
}

export const AdminDailyActivityManager: React.FC<AdminDailyActivityManagerProps> = ({
  selectedBoard = 'all',
  selectedClass = 'all',
}) => {
  const [subTab, setSubTab] = useState<'browse' | 'create' | 'duplicates' | 'coverage'>('browse');
  const [bank, setBank] = useState<DailyActivityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);

  // Filters
  const [boardFilter, setBoardFilter] = useState<'ALL' | EducationBoard>(
    selectedBoard === 'all' ? 'ALL' : selectedBoard
  );
  const [classFilter, setClassFilter] = useState<'ALL' | ClassLevel>(
    selectedClass === 'all' ? 'ALL' : selectedClass
  );
  const [mediumFilter, setMediumFilter] = useState<'ALL' | InstructionMedium>('ALL');
  const [subjectFilter, setSubjectFilter] = useState<string>('ALL');
  const [difficultyFilter, setDifficultyFilter] = useState<'ALL' | ActivityDifficulty>('ALL');
  const [typeFilter, setTypeFilter] = useState<'ALL' | DailyActivityType>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | ActivityVerificationStatus>('ALL');
  const [searchText, setSearchText] = useState('');

  // Add New Activity Form state
  const [newBoard, setNewBoard] = useState<EducationBoard>(
    selectedBoard === 'all' ? 'Maharashtra' : selectedBoard
  );
  const [newClass, setNewClass] = useState<ClassLevel>(
    selectedClass === 'all' ? 'Class 4' : selectedClass
  );
  const [newMedium, setNewMedium] = useState<InstructionMedium>('English');
  const [newSubject, setNewSubject] = useState<SubjectName>('Mathematics');
  const [newChapter, setNewChapter] = useState('');
  const [newDifficulty, setNewDifficulty] = useState<ActivityDifficulty>('Medium');
  const [newType, setNewType] = useState<DailyActivityType>('math_calc');
  const [newTitle, setNewTitle] = useState('');
  const [newPrompt, setNewPrompt] = useState('');
  const [newExpression, setNewExpression] = useState('');
  const [newTilesRaw, setNewTilesRaw] = useState('');
  const [newChoicesRaw, setNewChoicesRaw] = useState('');
  const [newCorrectAnswer, setNewCorrectAnswer] = useState('');
  const [newExplanation, setNewExplanation] = useState('');
  const [newStatus, setNewStatus] = useState<ActivityVerificationStatus>('VERIFIED');

  // Expansion Form state
  const [expBoard, setExpBoard] = useState<EducationBoard>(
    selectedBoard === 'all' ? 'Maharashtra' : selectedBoard
  );
  const [expClass, setExpClass] = useState<ClassLevel>(
    selectedClass === 'all' ? 'Class 5' : selectedClass
  );
  const [expMedium, setExpMedium] = useState<InstructionMedium>('English');
  const [expSubject, setExpSubject] = useState<SubjectName>('Mathematics');
  const [expDifficulty, setExpDifficulty] = useState<ActivityDifficulty>('Medium');
  const [expCount, setExpCount] = useState<number>(5);
  const [expanding, setExpanding] = useState(false);

  const reloadBank = useCallback(async () => {
    setLoading(true);
    try {
      const items = await loadMasterActivityBank(true);
      setBank(items);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void reloadBank();
  }, [reloadBank]);

  useEffect(() => {
    if (selectedBoard !== 'all') setBoardFilter(selectedBoard);
  }, [selectedBoard]);

  useEffect(() => {
    if (selectedClass !== 'all') setClassFilter(selectedClass);
  }, [selectedClass]);

  const availableCreateSubjects = useMemo(
    () => getSubjectsForClass(newClass, newBoard),
    [newClass, newBoard]
  );

  useEffect(() => {
    if (availableCreateSubjects.length > 0 && !availableCreateSubjects.includes(newSubject)) {
      setNewSubject(availableCreateSubjects[0]);
    }
  }, [availableCreateSubjects, newSubject]);

  const availableExpSubjects = useMemo(
    () => getSubjectsForClass(expClass, expBoard),
    [expClass, expBoard]
  );

  useEffect(() => {
    if (availableExpSubjects.length > 0 && !availableExpSubjects.includes(expSubject)) {
      setExpSubject(availableExpSubjects[0]);
    }
  }, [availableExpSubjects, expSubject]);

  const statusCounts = useMemo(() => {
    let verified = 0;
    let pending = 0;
    let rejected = 0;
    for (const item of bank) {
      if (item.verificationStatus === 'VERIFIED') verified++;
      else if (item.verificationStatus === 'PENDING') pending++;
      else if (item.verificationStatus === 'REJECTED') rejected++;
    }
    return { total: bank.length, verified, pending, rejected };
  }, [bank]);

  const distinctSubjects = useMemo(() => {
    const s = new Set<string>();
    bank.forEach((b) => s.add(b.subject));
    return Array.from(s).sort();
  }, [bank]);

  const filteredItems = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return bank.filter((item) => {
      if (boardFilter !== 'ALL' && item.board !== boardFilter && !item.applicableBoards.includes(boardFilter)) {
        return false;
      }
      if (classFilter !== 'ALL' && item.classLevel !== classFilter) return false;
      if (mediumFilter !== 'ALL' && item.medium !== mediumFilter && !item.applicableMediums.includes(mediumFilter)) {
        return false;
      }
      if (subjectFilter !== 'ALL' && item.subject !== subjectFilter) return false;
      if (difficultyFilter !== 'ALL' && item.difficulty !== difficultyFilter) return false;
      if (typeFilter !== 'ALL' && item.activityType !== typeFilter) return false;
      if (statusFilter !== 'ALL' && item.verificationStatus !== statusFilter) return false;
      if (q) {
        const hay = `${item.title} ${item.prompt} ${item.subject} ${item.chapterOrTopic} ${item.id}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [
    bank,
    boardFilter,
    classFilter,
    mediumFilter,
    subjectFilter,
    difficultyFilter,
    typeFilter,
    statusFilter,
    searchText,
  ]);

  const duplicateGroups = useMemo(() => scanBankDuplicates(bank), [bank]);

  const handleUpdateStatus = async (item: DailyActivityItem, status: ActivityVerificationStatus) => {
    setBusyId(item.id);
    setNotice(null);
    try {
      const updated: DailyActivityItem = {
        ...item,
        verificationStatus: status,
        updatedAt: new Date().toISOString(),
      };
      await saveMasterActivityItemToFirestore(updated);
      setBank((prev) => prev.map((b) => (b.id === item.id ? updated : b)));
      setNotice({ kind: 'success', text: `"${item.title}" marked as ${status}.` });
    } catch (err) {
      setNotice({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Failed to update activity status.',
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteItem = async (item: DailyActivityItem) => {
    setBusyId(item.id);
    setNotice(null);
    try {
      await deleteMasterActivityItemFromFirestore(item.id);
      setBank((prev) => prev.filter((b) => b.id !== item.id));
      setNotice({ kind: 'success', text: `Deleted activity "${item.title}" (${item.id}).` });
    } catch (err) {
      setNotice({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Failed to delete activity.',
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleCreateActivity = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);

    const tiles = newTilesRaw
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    const choices = newChoicesRaw
      .split(',')
      .map((c, idx) => ({ id: `opt_${idx + 1}`, label: c.trim() }))
      .filter((c) => c.label.length > 0);

    let payload: InteractivePayload;
    let resolvedAnswer: DailyActivityItem['correctAnswer'] = newCorrectAnswer.trim();

    if (newType === 'math_calc' || newType === 'missing_number') {
      payload = {
        kind: newType,
        expression: newExpression.trim() || newPrompt.trim(),
        numericPlaceholder: 'Enter answer',
      };
      const num = Number(newCorrectAnswer.trim());
      resolvedAnswer = Number.isFinite(num) && newCorrectAnswer.trim() !== '' ? num : newCorrectAnswer.trim();
    } else if (newType === 'number_sort') {
      payload = {
        kind: 'number_sort',
        tiles,
        sortDirection: 'asc',
      };
      resolvedAnswer = newCorrectAnswer
        .split(',')
        .map((v) => v.trim())
        .filter(Boolean);
    } else if (newType === 'sentence_arrange') {
      payload = {
        kind: 'sentence_arrange',
        tiles: tiles.length > 0 ? tiles : newCorrectAnswer.trim().split(/\s+/),
      };
      resolvedAnswer = newCorrectAnswer.trim();
    } else if (newType === 'word_builder') {
      payload = {
        kind: 'word_builder',
        maskedWord: newExpression.trim() || undefined,
        tiles: tiles.length > 0 ? tiles : newCorrectAnswer.trim().split(''),
      };
      resolvedAnswer = newCorrectAnswer.trim();
    } else {
      // grammar_apply or odd_one_out
      payload = {
        kind: newType,
        sentenceTemplate: newType === 'grammar_apply' ? newExpression.trim() || undefined : undefined,
        choices,
      };
      resolvedAnswer = newCorrectAnswer.trim();
    }

    const nowIso = new Date().toISOString();
    const draft: DailyActivityItem = {
      id: `daz_admin_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      signatureHash: '',
      board: newBoard,
      applicableBoards: [newBoard],
      classLevel: newClass,
      medium: newMedium,
      applicableMediums: [newMedium],
      subject: newSubject,
      domainGroup: inferDomainForSubject(newSubject, newType),
      chapterOrTopic: newChapter.trim() || newSubject,
      difficulty: newDifficulty,
      activityType: newType,
      title: newTitle.trim(),
      prompt: newPrompt.trim(),
      interactivePayload: payload,
      correctAnswer: resolvedAnswer,
      explanation: newExplanation.trim(),
      starsReward: newDifficulty === 'Challenging' ? 15 : newDifficulty === 'Medium' ? 10 : 5,
      verificationStatus: newStatus,
      source: 'ADMIN',
      usageCount: 0,
      completionStats: { attempts: 0, correctCount: 0 },
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    draft.signatureHash = computeActivitySignatureHash(draft);

    const validation = validateActivityItem(draft);
    if (!validation.valid) {
      setNotice({ kind: 'error', text: validation.errors.join(' ') });
      return;
    }

    const dup = findDuplicateActivity(draft, bank);
    if (dup) {
      setNotice({
        kind: 'error',
        text: `Duplicate detected! Matches existing activity "${dup.title}" (${dup.id}).`,
      });
      return;
    }

    try {
      await saveMasterActivityItemToFirestore(draft);
      setBank((prev) => [draft, ...prev]);
      setNotice({
        kind: 'success',
        text: `Added "${draft.title}" (${draft.verificationStatus}) to the central Master Activity Bank.`,
      });
      setNewTitle('');
      setNewPrompt('');
      setNewExpression('');
      setNewTilesRaw('');
      setNewChoicesRaw('');
      setNewCorrectAnswer('');
      setNewExplanation('');
      setNewChapter('');
    } catch (err) {
      setNotice({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Failed to save new activity.',
      });
    }
  };

  const handleRunExpansion = async () => {
    setExpanding(true);
    setNotice(null);
    try {
      const result = await expandMasterActivityBank({
        board: expBoard,
        classLevel: expClass,
        medium: expMedium,
        subject: expSubject,
        difficulty: expDifficulty,
        existingBank: bank,
        count: expCount,
      });

      if (result.candidates.length === 0) {
        setNotice({
          kind: 'error',
          text: 'No unique candidates could be generated (duplicate signatures avoided). Try another difficulty or subject.',
        });
        return;
      }

      for (const candidate of result.candidates) {
        await saveMasterActivityItemToFirestore(candidate);
      }

      setBank((prev) => [...result.candidates, ...prev]);
      setStatusFilter('PENDING');
      setSubTab('browse');
      setNotice({
        kind: 'success',
        text: `${result.message} Switched to Browse (PENDING) for your approval.`,
      });
    } catch (err) {
      setNotice({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Expansion failed.',
      });
    } finally {
      setExpanding(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header Summary Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-5 sm:p-6 shadow-md border border-slate-700">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <span className="text-[11px] font-black uppercase tracking-wider text-amber-300">
              Central Master Activity Bank • Student + Teacher Single Source
            </span>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight mt-1">
              DAILY ACTIVITY ZONE — Master Bank &amp; Moderation
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-1">
              Verify candidate activities, enforce duplicate protection, inspect Board × Class coverage, and control free-tier expansion. Only <span className="font-bold text-emerald-300">VERIFIED</span> items ever reach students.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 shrink-0">
            <div className="rounded-2xl bg-white/10 border border-white/15 px-3.5 py-2 text-center">
              <div className="text-lg font-black tabular-nums">{statusCounts.total}</div>
              <div className="text-[10px] font-bold uppercase text-slate-300">Total Bank</div>
            </div>
            <div className="rounded-2xl bg-emerald-500/20 border border-emerald-400/30 px-3.5 py-2 text-center">
              <div className="text-lg font-black tabular-nums text-emerald-300">{statusCounts.verified}</div>
              <div className="text-[10px] font-bold uppercase text-emerald-200">Verified</div>
            </div>
            <div className="rounded-2xl bg-amber-500/20 border border-amber-400/30 px-3.5 py-2 text-center">
              <div className="text-lg font-black tabular-nums text-amber-300">{statusCounts.pending}</div>
              <div className="text-[10px] font-bold uppercase text-amber-200">Pending</div>
            </div>
            <div className="rounded-2xl bg-rose-500/20 border border-rose-400/30 px-3.5 py-2 text-center">
              <div className="text-lg font-black tabular-nums text-rose-300">{statusCounts.rejected}</div>
              <div className="text-[10px] font-bold uppercase text-rose-200">Rejected</div>
            </div>
          </div>
        </div>

        {/* Sub-navigation tabs */}
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSubTab('browse')}
            className={`px-3.5 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              subTab === 'browse'
                ? 'bg-white text-slate-900'
                : 'bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            <span>Browse &amp; Moderate ({statusCounts.total})</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab('create')}
            className={`px-3.5 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              subTab === 'create'
                ? 'bg-white text-slate-900'
                : 'bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Verified Activity</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab('duplicates')}
            className={`px-3.5 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              subTab === 'duplicates'
                ? 'bg-white text-slate-900'
                : 'bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>Duplicate Scanner ({duplicateGroups.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab('coverage')}
            className={`px-3.5 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              subTab === 'coverage'
                ? 'bg-white text-slate-900'
                : 'bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            <Grid className="w-3.5 h-3.5" />
            <span>Coverage Matrix &amp; Expansion</span>
          </button>
          <button
            type="button"
            onClick={() => void reloadBank()}
            className="ml-auto px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {notice && (
        <div
          className={`rounded-2xl px-4 py-3 border text-xs sm:text-sm font-bold flex items-center justify-between gap-3 ${
            notice.kind === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-rose-50 border-rose-200 text-rose-900'
          }`}
        >
          <span>{notice.text}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="text-xs font-black underline cursor-pointer shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* TAB 1: BROWSE & MODERATE */}
      {subTab === 'browse' && (
        <div className="bg-white rounded-3xl border border-slate-200 p-5 space-y-4 shadow-xs">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="Search title, prompt, chapter, or ID..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-500">
              <Filter className="w-3.5 h-3.5" />
              <span>Filters:</span>
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'ALL' | ActivityVerificationStatus)}
              className="px-2.5 py-2 rounded-xl border border-slate-300 text-xs font-bold bg-slate-50"
            >
              <option value="ALL">All Statuses</option>
              <option value="VERIFIED">VERIFIED</option>
              <option value="PENDING">PENDING</option>
              <option value="REJECTED">REJECTED</option>
            </select>

            <select
              value={boardFilter}
              onChange={(e) => setBoardFilter(e.target.value as 'ALL' | EducationBoard)}
              className="px-2.5 py-2 rounded-xl border border-slate-300 text-xs font-bold bg-slate-50"
            >
              <option value="ALL">All Boards</option>
              {BOARDS.map((b) => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>

            <select
              value={classFilter}
              onChange={(e) => setClassFilter(e.target.value as 'ALL' | ClassLevel)}
              className="px-2.5 py-2 rounded-xl border border-slate-300 text-xs font-bold bg-slate-50"
            >
              <option value="ALL">All Classes</option>
              {ALL_10_CLASSES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>

            <select
              value={mediumFilter}
              onChange={(e) => setMediumFilter(e.target.value as 'ALL' | InstructionMedium)}
              className="px-2.5 py-2 rounded-xl border border-slate-300 text-xs font-bold bg-slate-50"
            >
              <option value="ALL">All Mediums</option>
              {MEDIUMS.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>

            <select
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
              className="px-2.5 py-2 rounded-xl border border-slate-300 text-xs font-bold bg-slate-50"
            >
              <option value="ALL">All Subjects</option>
              {distinctSubjects.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>

            <select
              value={difficultyFilter}
              onChange={(e) => setDifficultyFilter(e.target.value as 'ALL' | ActivityDifficulty)}
              className="px-2.5 py-2 rounded-xl border border-slate-300 text-xs font-bold bg-slate-50"
            >
              <option value="ALL">All Difficulties</option>
              {DIFFICULTIES.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>

            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as 'ALL' | DailyActivityType)}
              className="px-2.5 py-2 rounded-xl border border-slate-300 text-xs font-bold bg-slate-50"
            >
              <option value="ALL">All Activity Types</option>
              {ALL_ACTIVITY_TYPES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>

          <div className="text-xs font-bold text-slate-600 tabular-nums">
            Showing {filteredItems.length} of {bank.length} activities
          </div>

          {loading ? (
            <div className="py-12 text-center text-sm font-bold text-slate-500">
              Loading Master Activity Bank...
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="py-12 text-center text-sm font-bold text-slate-500">
              No activities match the current filters.
            </div>
          ) : (
            <div className="space-y-3 max-h-[640px] overflow-y-auto pr-1">
              {filteredItems.slice(0, 120).map((item) => {
                const statusBadge =
                  item.verificationStatus === 'VERIFIED'
                    ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                    : item.verificationStatus === 'PENDING'
                    ? 'bg-amber-100 text-amber-800 border-amber-200'
                    : 'bg-rose-100 text-rose-800 border-rose-200';
                return (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-slate-200 p-4 hover:border-indigo-300 transition-colors bg-slate-50/60"
                  >
                    <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-3">
                      <div className="space-y-1.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-black">
                          <span className={`px-2 py-0.5 rounded-md border ${statusBadge}`}>
                            {item.verificationStatus}
                          </span>
                          <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-800 border border-indigo-200">
                            {item.board} · {item.classLevel} · {item.medium}
                          </span>
                          <span className="px-2 py-0.5 rounded-md bg-white text-slate-700 border border-slate-200">
                            {item.subject}
                          </span>
                          <span className="px-2 py-0.5 rounded-md bg-purple-50 text-purple-800 border border-purple-200">
                            {item.activityType} · {item.difficulty}
                          </span>
                          <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">
                            {item.source}
                          </span>
                        </div>
                        <h3 className="text-sm font-black text-slate-900">
                          {item.title} <span className="text-xs font-semibold text-slate-500">({item.chapterOrTopic})</span>
                        </h3>
                        <p className="text-xs text-slate-700 font-medium">{item.prompt}</p>
                        <div className="text-[11px] text-slate-500 font-semibold flex flex-wrap gap-3 tabular-nums">
                          <span>Answer: <strong className="text-slate-800">{typeof item.correctAnswer === 'string' ? item.correctAnswer : JSON.stringify(item.correctAnswer)}</strong></span>
                          <span>Usage: {item.usageCount}</span>
                          <span>Attempts: {item.completionStats.attempts} · Correct: {item.completionStats.correctCount}</span>
                          <span className="font-mono text-[10px]">{item.id}</span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {item.verificationStatus !== 'VERIFIED' && (
                          <button
                            type="button"
                            disabled={busyId === item.id}
                            onClick={() => void handleUpdateStatus(item, 'VERIFIED')}
                            className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Approve</span>
                          </button>
                        )}
                        {item.verificationStatus !== 'REJECTED' && (
                          <button
                            type="button"
                            disabled={busyId === item.id}
                            onClick={() => void handleUpdateStatus(item, 'REJECTED')}
                            className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-black flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Reject</span>
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={busyId === item.id}
                          onClick={() => void handleDeleteItem(item)}
                          className="px-3 py-1.5 rounded-xl bg-rose-100 hover:bg-rose-200 text-rose-800 text-xs font-black flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
              {filteredItems.length > 120 && (
                <div className="text-center text-xs font-bold text-slate-500 py-2">
                  Showing first 120 matching rows. Refine filters to inspect more items.
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: CREATE NEW VERIFIED ACTIVITY */}
      {subTab === 'create' && (
        <form onSubmit={handleCreateActivity} className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 space-y-4 shadow-xs">
          <div>
            <h3 className="text-base font-black text-slate-900">Add Activity to Master Bank</h3>
            <p className="text-xs text-slate-600">
              All entries run schema validation and duplicate signature verification before saving.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className="block text-[11px] font-black text-slate-700 mb-1">Board</label>
              <select
                value={newBoard}
                onChange={(e) => setNewBoard(e.target.value as EducationBoard)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
              >
                {BOARDS.map((b) => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-black text-slate-700 mb-1">Class</label>
              <select
                value={newClass}
                onChange={(e) => setNewClass(e.target.value as ClassLevel)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
              >
                {ALL_10_CLASSES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-black text-slate-700 mb-1">Medium</label>
              <select
                value={newMedium}
                onChange={(e) => setNewMedium(e.target.value as InstructionMedium)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
              >
                {MEDIUMS.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-black text-slate-700 mb-1">Subject</label>
              <select
                value={newSubject}
                onChange={(e) => setNewSubject(e.target.value as SubjectName)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
              >
                {availableCreateSubjects.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-black text-slate-700 mb-1">Activity Type</label>
              <select
                value={newType}
                onChange={(e) => setNewType(e.target.value as DailyActivityType)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
              >
                {CREATABLE_ACTIVITY_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-black text-slate-700 mb-1">Difficulty</label>
              <select
                value={newDifficulty}
                onChange={(e) => setNewDifficulty(e.target.value as ActivityDifficulty)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
              >
                {DIFFICULTIES.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-black text-slate-700 mb-1">Initial Verification Status</label>
              <select
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value as ActivityVerificationStatus)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
              >
                <option value="VERIFIED">VERIFIED (Live immediately)</option>
                <option value="PENDING">PENDING (Needs review)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-black text-slate-700 mb-1">Title</label>
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g., Perimeter Challenge"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold"
              />
            </div>
            <div>
              <label className="block text-[11px] font-black text-slate-700 mb-1">Chapter / Topic</label>
              <input
                type="text"
                value={newChapter}
                onChange={(e) => setNewChapter(e.target.value)}
                placeholder="e.g., Mensuration & Geometry"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-black text-slate-700 mb-1">Question / Task Prompt</label>
            <textarea
              required
              rows={2}
              value={newPrompt}
              onChange={(e) => setNewPrompt(e.target.value)}
              placeholder="Write clear task instructions for the student..."
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold"
            />
          </div>

          {(newType === 'math_calc' || newType === 'missing_number' || newType === 'word_builder' || newType === 'grammar_apply') && (
            <div>
              <label className="block text-[11px] font-black text-slate-700 mb-1">
                {newType === 'grammar_apply'
                  ? 'Sentence Template (use ___ for blank)'
                  : newType === 'word_builder'
                  ? 'Masked Word Hint (e.g., P _ O T _ S _ N T H _ S I S)'
                  : 'Display Expression (e.g., 24 × 6 = ?)'}
              </label>
              <input
                type="text"
                value={newExpression}
                onChange={(e) => setNewExpression(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold"
              />
            </div>
          )}

          {(newType === 'number_sort' || newType === 'sentence_arrange' || newType === 'word_builder') && (
            <div>
              <label className="block text-[11px] font-black text-slate-700 mb-1">
                Interactive Tiles (comma-separated, e.g., 42, 19, 85, 7)
              </label>
              <input
                type="text"
                value={newTilesRaw}
                onChange={(e) => setNewTilesRaw(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold"
              />
            </div>
          )}

          {(newType === 'grammar_apply' || newType === 'odd_one_out') && (
            <div>
              <label className="block text-[11px] font-black text-slate-700 mb-1">
                Interactive Options (comma-separated, min 3 items)
              </label>
              <input
                type="text"
                required
                value={newChoicesRaw}
                onChange={(e) => setNewChoicesRaw(e.target.value)}
                placeholder="e.g., Mango, Banana, Carrot, Apple"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold"
              />
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-black text-slate-700 mb-1">
                Exact Correct Answer {newType === 'number_sort' ? '(comma-separated ordered values)' : ''}
              </label>
              <input
                type="text"
                required
                value={newCorrectAnswer}
                onChange={(e) => setNewCorrectAnswer(e.target.value)}
                placeholder={newType === 'number_sort' ? '7, 19, 42, 85' : 'Exact answer value'}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold"
              />
            </div>
            <div>
              <label className="block text-[11px] font-black text-slate-700 mb-1">Explanation / Step-by-Step Solution</label>
              <input
                type="text"
                required
                value={newExplanation}
                onChange={(e) => setNewExplanation(e.target.value)}
                placeholder="Clear educational explanation revealed after submission..."
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Validate &amp; Save to Master Bank</span>
            </button>
          </div>
        </form>
      )}

      {/* TAB 3: DUPLICATE SCANNER */}
      {subTab === 'duplicates' && (
        <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 space-y-4 shadow-xs">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-black text-slate-900">Master Bank Duplicate Scanner</h3>
              <p className="text-xs text-slate-600">
                Inspects class + subject + normalized prompt signatures across all {bank.length} records.
              </p>
            </div>
            <span
              className={`px-3 py-1 rounded-full text-xs font-black border ${
                duplicateGroups.length === 0
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  : 'bg-amber-50 text-amber-800 border-amber-200'
              }`}
            >
              {duplicateGroups.length === 0 ? '0 Duplicates Found' : `${duplicateGroups.length} Group(s) Found`}
            </span>
          </div>

          {duplicateGroups.length === 0 ? (
            <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-6 text-center space-y-1">
              <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
              <div className="text-sm font-black text-emerald-950">Master Activity Bank is 100% Duplicate-Free</div>
              <p className="text-xs text-emerald-800">
                Every curated and stored activity has a unique class-subject-prompt signature.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {duplicateGroups.map((group, idx) => (
                <div key={idx} className="rounded-2xl border border-amber-300 bg-amber-50/70 p-4 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-black text-amber-900">
                    <AlertTriangle className="w-4 h-4 text-amber-600" />
                    <span>Duplicate Group #{idx + 1} ({group.length} matching records)</span>
                  </div>
                  <div className="space-y-2">
                    {group.map((entry, entryIdx) => (
                      <div
                        key={entry.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white border border-amber-200 px-3 py-2"
                      >
                        <div className="text-xs">
                          <span className="font-black text-slate-900">{entry.title}</span>
                          <span className="text-slate-500 ml-2">({entry.board} · {entry.classLevel} · {entry.source})</span>
                          <div className="text-[11px] text-slate-600 font-mono">{entry.id}</div>
                        </div>
                        {entryIdx === 0 ? (
                          <span className="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 text-[11px] font-black">
                            Keep Original
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => void handleDeleteItem(entry)}
                            className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-black cursor-pointer"
                          >
                            Remove Duplicate
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: COVERAGE MATRIX & CONTROLLED EXPANSION */}
      {subTab === 'coverage' && (
        <div className="space-y-5">
          {/* Controlled AI / Template Expansion Card */}
          <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 space-y-4 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-indigo-600" />
                  <span>Controlled Bank Expansion (PENDING Queue)</span>
                </h3>
                <p className="text-xs text-slate-600">
                  Generates unique candidate activities via free-tier Gemini / deterministic templates. Candidates enter strictly as PENDING until you approve them.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              <div>
                <label className="block text-[11px] font-black text-slate-700 mb-1">Board</label>
                <select
                  value={expBoard}
                  onChange={(e) => setExpBoard(e.target.value as EducationBoard)}
                  className="w-full px-2.5 py-2 rounded-xl border border-slate-300 text-xs font-bold"
                >
                  {BOARDS.map((b) => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-black text-slate-700 mb-1">Class</label>
                <select
                  value={expClass}
                  onChange={(e) => setExpClass(e.target.value as ClassLevel)}
                  className="w-full px-2.5 py-2 rounded-xl border border-slate-300 text-xs font-bold"
                >
                  {ALL_10_CLASSES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-black text-slate-700 mb-1">Medium</label>
                <select
                  value={expMedium}
                  onChange={(e) => setExpMedium(e.target.value as InstructionMedium)}
                  className="w-full px-2.5 py-2 rounded-xl border border-slate-300 text-xs font-bold"
                >
                  {MEDIUMS.map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-black text-slate-700 mb-1">Subject</label>
                <select
                  value={expSubject}
                  onChange={(e) => setExpSubject(e.target.value as SubjectName)}
                  className="w-full px-2.5 py-2 rounded-xl border border-slate-300 text-xs font-bold"
                >
                  {availableExpSubjects.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-black text-slate-700 mb-1">Difficulty</label>
                <select
                  value={expDifficulty}
                  onChange={(e) => setExpDifficulty(e.target.value as ActivityDifficulty)}
                  className="w-full px-2.5 py-2 rounded-xl border border-slate-300 text-xs font-bold"
                >
                  {DIFFICULTIES.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-black text-slate-700 mb-1">Count</label>
                <select
                  value={expCount}
                  onChange={(e) => setExpCount(Number(e.target.value))}
                  className="w-full px-2.5 py-2 rounded-xl border border-slate-300 text-xs font-bold"
                >
                  <option value={3}>3 Candidates</option>
                  <option value={5}>5 Candidates</option>
                  <option value={8}>8 Candidates</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                disabled={expanding}
                onClick={() => void handleRunExpansion()}
                className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
              >
                <Sparkles className="w-4 h-4" />
                <span>{expanding ? 'Generating Candidates...' : 'Expand Bank (Generate Candidate Activities)'}</span>
              </button>
            </div>
          </div>

          {/* 3 x 10 Board x Class Coverage Matrix */}
          <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 space-y-3 shadow-xs overflow-x-auto">
            <div>
              <h3 className="text-base font-black text-slate-900">Board × Class Verified Coverage Matrix</h3>
              <p className="text-xs text-slate-600">
                Every student receives 20 mixed verified activities per day; green cells indicate at least 20 verified applicable activities.
              </p>
            </div>

            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-600">
                  <th className="py-2 pr-3 font-black">Board</th>
                  {ALL_10_CLASSES.map((c) => (
                    <th key={c} className="py-2 px-2 text-center font-black whitespace-nowrap">
                      {c.replace('Class ', 'Std ')}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {BOARDS.map((b) => {
                  const defaultMed: InstructionMedium = 'English';
                  return (
                    <tr key={b} className="border-b border-slate-100 last:border-b-0">
                      <td className="py-2.5 pr-3 font-black text-slate-900 whitespace-nowrap">{b}</td>
                      {ALL_10_CLASSES.map((c) => {
                        const verifiedCount = bank.filter(
                          (item) =>
                            item.verificationStatus === 'VERIFIED' &&
                            isActivityApplicableForStudent(item, b, c, defaultMed)
                        ).length;
                        const ok = verifiedCount >= 20;
                        return (
                          <td key={c} className="py-2.5 px-2 text-center">
                            <span
                              className={`inline-block min-w-[34px] px-2 py-0.5 rounded-lg font-black tabular-nums border ${
                                ok
                                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                  : 'bg-amber-50 text-amber-800 border-amber-200'
                              }`}
                            >
                              {verifiedCount}
                            </span>
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
