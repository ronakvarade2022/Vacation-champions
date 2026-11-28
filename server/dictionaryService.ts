import {
  serverGetDoc,
  serverSetDoc,
} from '../firebase/admin.ts';

export interface ServerCustomDictionaryWord {
  id: string;
  english: string;
  pronunciation: string;
  partOfSpeech: string;
  classGroup: string;
  category: string;
  englishMeaning: string;
  marathiWord: string;
  marathiMeaning: string;
  hindiWord: string;
  hindiMeaning: string;
  simpleMeaning?: {
    english: string;
    marathi: string;
    hindi: string;
  };
  detailedMeaning?: {
    english: string;
    marathi: string;
    hindi: string;
  };
  synonyms: {
    english: string[];
    marathi: string[];
    hindi: string[];
  };
  antonyms: {
    english: string[];
    marathi: string[];
    hindi: string[];
  };
  examples: {
    english: string;
    marathi: string;
    hindi: string;
  };
  wordForms?: {
    baseForm: string;
    derivedForms: string[];
    marathiForms: string[];
    hindiForms: string[];
  };
  letter: string;
  createdAt: string;
  sourceAttribution: string;
}

export interface ServerDictionaryModerationMeta {
  verified: boolean;
  approved: boolean;
  updatedAt: string;
  note?: string;
}

export interface ServerCustomThoughtEntry {
  id: string;
  number: number;
  category:
    | 'Motivational'
    | 'Educational'
    | 'Inspirational'
    | 'Moral'
    | 'Personality Development';
  english: string;
  marathi: string;
  hindi: string;
  author?: string;
  isVerifiedPersonalityQuote: boolean;
  tags: string[];
  pinnedDate?: string; // Optional YYYY-MM-DD date override for Thought of the Day
  updatedAt: string;
}

const DICTIONARY_COLLECTION = 'msz_dictionary_catalog';
const DICTIONARY_INDEX_DOC = 'custom_verified_entries_v1';
const DICTIONARY_META_DOC = 'moderation_and_categories_v1';

const THOUGHTS_COLLECTION = 'msz_daily_thoughts_catalog';
const THOUGHTS_INDEX_DOC = 'custom_thoughts_v1';

const VALID_THOUGHT_CATEGORIES = new Set([
  'Motivational',
  'Educational',
  'Inspirational',
  'Moral',
  'Personality Development',
]);

// In-memory cache synchronized with Firestore
const serverCustomWordsMap = new Map<string, ServerCustomDictionaryWord>();
let serverModerationMap: Record<string, ServerDictionaryModerationMeta> = {};
let serverDeletedWordKeys: string[] = [];
let serverCustomCategories: string[] = [];
let initialDictSyncAttempted = false;

const serverCustomThoughtsMap = new Map<string, ServerCustomThoughtEntry>();
let serverDeletedThoughtIds: string[] = [];
let initialThoughtsSyncAttempted = false;

async function ensureServerDictionaryLoaded(forceRefresh = false): Promise<void> {
  if (initialDictSyncAttempted && !forceRefresh) return;
  initialDictSyncAttempted = true;
  try {
    const [entriesDoc, metaDoc] = await Promise.all([
      serverGetDoc(DICTIONARY_COLLECTION, DICTIONARY_INDEX_DOC),
      serverGetDoc(DICTIONARY_COLLECTION, DICTIONARY_META_DOC),
    ]);
    if (entriesDoc && Array.isArray(entriesDoc.entries)) {
      serverCustomWordsMap.clear();
      for (const item of entriesDoc.entries as ServerCustomDictionaryWord[]) {
        if (item && item.english) {
          serverCustomWordsMap.set(item.english.toLowerCase(), item);
        }
      }
    }
    if (metaDoc) {
      if (metaDoc.moderationMap && typeof metaDoc.moderationMap === 'object') {
        serverModerationMap = { ...(metaDoc.moderationMap as Record<string, ServerDictionaryModerationMeta>) };
      }
      if (Array.isArray(metaDoc.deletedWordKeys)) {
        serverDeletedWordKeys = Array.from(
          new Set(metaDoc.deletedWordKeys.map((k) => String(k).trim().toLowerCase()).filter(Boolean))
        );
      }
      if (Array.isArray(metaDoc.customCategories)) {
        serverCustomCategories = Array.from(
          new Set(metaDoc.customCategories.map((c) => String(c).trim()).filter(Boolean))
        );
      }
    }
  } catch {
    // Graceful fallback if catalog docs have not been created yet
  }
}

async function persistEntriesDoc(adminUid?: string): Promise<void> {
  const allCustom = Array.from(serverCustomWordsMap.values()).slice(-1500);
  await serverSetDoc(DICTIONARY_COLLECTION, DICTIONARY_INDEX_DOC, {
    id: DICTIONARY_INDEX_DOC,
    entries: allCustom,
    updatedByUid: adminUid || 'system',
    updatedAt: new Date().toISOString(),
  });
}

async function persistMetaDoc(adminUid?: string): Promise<void> {
  await serverSetDoc(DICTIONARY_COLLECTION, DICTIONARY_META_DOC, {
    id: DICTIONARY_META_DOC,
    moderationMap: serverModerationMap,
    deletedWordKeys: serverDeletedWordKeys.slice(-1500),
    customCategories: serverCustomCategories.slice(0, 100),
    updatedByUid: adminUid || 'system',
    updatedAt: new Date().toISOString(),
  });
}

export async function getServerDictionarySnapshot(isAdminViewer = false): Promise<{
  entries: ServerCustomDictionaryWord[];
  moderationMap: Record<string, ServerDictionaryModerationMeta>;
  deletedWordKeys: string[];
  customCategories: string[];
}> {
  await ensureServerDictionaryLoaded(true);
  const deletedSet = new Set(serverDeletedWordKeys.map((k) => k.toLowerCase()));
  const allEntries = Array.from(serverCustomWordsMap.values())
    .filter((entry) => {
      const key = entry.english.toLowerCase();
      if (deletedSet.has(key)) return false;
      if (!isAdminViewer) {
        const meta = serverModerationMap[key];
        if (meta && (!meta.verified || !meta.approved)) return false;
      }
      return true;
    })
    .sort((a, b) => a.english.localeCompare(b.english));

  return {
    entries: allEntries,
    moderationMap: isAdminViewer ? { ...serverModerationMap } : { ...serverModerationMap },
    deletedWordKeys: [...serverDeletedWordKeys],
    customCategories: [...serverCustomCategories],
  };
}

export async function getServerCustomDictionaryEntries(): Promise<ServerCustomDictionaryWord[]> {
  const snap = await getServerDictionarySnapshot(false);
  return snap.entries;
}

export async function addServerCustomDictionaryEntry(
  raw: Record<string, unknown>,
  adminUid?: string
): Promise<{
  statusCode: number;
  payload: {
    success: boolean;
    entry?: ServerCustomDictionaryWord;
    totalCustomEntries?: number;
    message: string;
  };
}> {
  await ensureServerDictionaryLoaded();

  const english = String(raw.english || '').trim();
  const marathiWord = String(raw.marathiWord || '').trim();
  const hindiWord = String(raw.hindiWord || '').trim();
  const englishMeaning = String(raw.englishMeaning || '').trim();
  const marathiMeaning = String(raw.marathiMeaning || marathiWord).trim();
  const hindiMeaning = String(raw.hindiMeaning || hindiWord).trim();

  if (
    !english ||
    !marathiWord ||
    !hindiWord ||
    !englishMeaning ||
    !marathiMeaning ||
    !hindiMeaning
  ) {
    return {
      statusCode: 400,
      payload: {
        success: false,
        message:
          'English word, Marathi word, Hindi word, and meanings in all 3 languages are required.',
      },
    };
  }

  const formattedEnglish = english.charAt(0).toUpperCase() + english.slice(1);
  const key = formattedEnglish.toLowerCase();
  const id =
    String(raw.id || '').trim() ||
    `dict_admin_${Date.now()}_${key.replace(/[^a-z0-9]/g, '-')}`;

  const rawSynonyms = (raw.synonyms || {}) as Record<string, unknown>;
  const rawAntonyms = (raw.antonyms || {}) as Record<string, unknown>;
  const rawExamples = (raw.examples || {}) as Record<string, unknown>;
  const rawSimple = (raw.simpleMeaning || {}) as Record<string, unknown>;
  const rawDetailed = (raw.detailedMeaning || {}) as Record<string, unknown>;

  const entry: ServerCustomDictionaryWord = {
    id,
    english: formattedEnglish,
    pronunciation: String(raw.pronunciation || key).trim(),
    partOfSpeech: String(raw.partOfSpeech || 'Noun').trim(),
    classGroup: String(raw.classGroup || 'Classes 4–6').trim(),
    category: String(raw.category || 'Academic & School').trim(),
    englishMeaning,
    marathiWord,
    marathiMeaning,
    hindiWord,
    hindiMeaning,
    simpleMeaning: {
      english: String(rawSimple.english || englishMeaning).trim(),
      marathi: String(rawSimple.marathi || marathiMeaning).trim(),
      hindi: String(rawSimple.hindi || hindiMeaning).trim(),
    },
    detailedMeaning: {
      english: String(rawDetailed.english || englishMeaning).trim(),
      marathi: String(rawDetailed.marathi || marathiMeaning).trim(),
      hindi: String(rawDetailed.hindi || hindiMeaning).trim(),
    },
    synonyms: {
      english: Array.isArray(rawSynonyms.english)
        ? rawSynonyms.english.map((s) => String(s).trim()).filter(Boolean)
        : [],
      marathi: Array.isArray(rawSynonyms.marathi)
        ? rawSynonyms.marathi.map((s) => String(s).trim()).filter(Boolean)
        : [],
      hindi: Array.isArray(rawSynonyms.hindi)
        ? rawSynonyms.hindi.map((s) => String(s).trim()).filter(Boolean)
        : [],
    },
    antonyms: {
      english: Array.isArray(rawAntonyms.english)
        ? rawAntonyms.english.map((s) => String(s).trim()).filter(Boolean)
        : [],
      marathi: Array.isArray(rawAntonyms.marathi)
        ? rawAntonyms.marathi.map((s) => String(s).trim()).filter(Boolean)
        : [],
      hindi: Array.isArray(rawAntonyms.hindi)
        ? rawAntonyms.hindi.map((s) => String(s).trim()).filter(Boolean)
        : [],
    },
    examples: {
      english:
        String(rawExamples.english || '').trim() ||
        `We studied the word "${formattedEnglish}" in our lesson today.`,
      marathi:
        String(rawExamples.marathi || '').trim() ||
        `आम्ही आज पाठात "${marathiWord}" हा शब्द शिकलो.`,
      hindi:
        String(rawExamples.hindi || '').trim() ||
        `हमने आज पाठ में "${hindiWord}" शब्द का अध्ययन किया।`,
    },
    letter: formattedEnglish.charAt(0).toUpperCase(),
    createdAt: new Date().toISOString(),
    sourceAttribution:
      '100% Original MyStudyZone Trilingual Educational Lexicon (Admin Verified)',
  };

  const prevEntry = serverCustomWordsMap.get(key);
  const prevDeleted = [...serverDeletedWordKeys];
  const prevMod = { ...serverModerationMap };

  serverCustomWordsMap.set(key, entry);
  serverDeletedWordKeys = serverDeletedWordKeys.filter((k) => k !== key);
  serverModerationMap[key] = {
    verified: true,
    approved: true,
    updatedAt: new Date().toISOString(),
  };

  try {
    await Promise.all([persistEntriesDoc(adminUid), persistMetaDoc(adminUid)]);
  } catch (err: any) {
    // Rollback in-memory state if Firestore persistence fails
    if (prevEntry) serverCustomWordsMap.set(key, prevEntry);
    else serverCustomWordsMap.delete(key);
    serverDeletedWordKeys = prevDeleted;
    serverModerationMap = prevMod;
    return {
      statusCode: 500,
      payload: {
        success: false,
        message: err?.message || 'Failed to persist dictionary entry to Firestore.',
      },
    };
  }

  return {
    statusCode: 200,
    payload: {
      success: true,
      entry,
      totalCustomEntries: serverCustomWordsMap.size,
      message: `Original entry "${formattedEnglish}" persisted to Firestore Dictionary.`,
    },
  };
}

export async function setServerDictionaryModeration(
  wordKeyRaw: string,
  patch: Partial<ServerDictionaryModerationMeta>,
  adminUid?: string
): Promise<{
  statusCode: number;
  payload: {
    success: boolean;
    moderationMap?: Record<string, ServerDictionaryModerationMeta>;
    message: string;
  };
}> {
  await ensureServerDictionaryLoaded();
  const key = decodeURIComponent(String(wordKeyRaw || '')).trim().toLowerCase();
  if (!key) {
    return {
      statusCode: 400,
      payload: { success: false, message: 'Dictionary word key is required.' },
    };
  }

  const prevMod = { ...serverModerationMap };
  const existingMeta = serverModerationMap[key] || {
    verified: true,
    approved: true,
    updatedAt: new Date().toISOString(),
  };
  serverModerationMap[key] = {
    verified: patch.verified !== undefined ? Boolean(patch.verified) : existingMeta.verified,
    approved: patch.approved !== undefined ? Boolean(patch.approved) : existingMeta.approved,
    updatedAt: new Date().toISOString(),
    ...(patch.note ? { note: String(patch.note).slice(0, 200) } : {}),
  };

  try {
    await persistMetaDoc(adminUid);
  } catch (err: any) {
    serverModerationMap = prevMod;
    return {
      statusCode: 500,
      payload: {
        success: false,
        message: err?.message || 'Failed to persist moderation update to Firestore.',
      },
    };
  }

  return {
    statusCode: 200,
    payload: {
      success: true,
      moderationMap: { ...serverModerationMap },
      message: `Updated moderation status for "${key}".`,
    },
  };
}

export async function deleteServerDictionaryEntry(
  wordKeyRaw: string,
  adminUid?: string
): Promise<{
  statusCode: number;
  payload: {
    success: boolean;
    deletedWordKeys?: string[];
    message: string;
  };
}> {
  await ensureServerDictionaryLoaded();
  const key = decodeURIComponent(String(wordKeyRaw || '')).trim().toLowerCase();
  if (!key) {
    return {
      statusCode: 400,
      payload: { success: false, message: 'Word key is required for deletion.' },
    };
  }

  const prevEntry = serverCustomWordsMap.get(key);
  const prevDeleted = [...serverDeletedWordKeys];
  const prevMod = { ...serverModerationMap };

  serverCustomWordsMap.delete(key);
  delete serverModerationMap[key];
  if (!serverDeletedWordKeys.includes(key)) {
    serverDeletedWordKeys.push(key);
  }

  try {
    await Promise.all([persistEntriesDoc(adminUid), persistMetaDoc(adminUid)]);
  } catch (err: any) {
    if (prevEntry) serverCustomWordsMap.set(key, prevEntry);
    serverDeletedWordKeys = prevDeleted;
    serverModerationMap = prevMod;
    return {
      statusCode: 500,
      payload: {
        success: false,
        message: err?.message || 'Failed to delete dictionary entry from Firestore.',
      },
    };
  }

  return {
    statusCode: 200,
    payload: {
      success: true,
      deletedWordKeys: [...serverDeletedWordKeys],
      message: `Removed "${key}" from MyStudyZone Firestore Dictionary.`,
    },
  };
}

export async function saveServerDictionaryCategories(
  categories: unknown[],
  adminUid?: string
): Promise<{
  statusCode: number;
  payload: {
    success: boolean;
    customCategories?: string[];
    message: string;
  };
}> {
  await ensureServerDictionaryLoaded();
  const cleaned = Array.from(
    new Set(
      (Array.isArray(categories) ? categories : [])
        .map((c) => String(c || '').trim())
        .filter((c) => c.length > 0 && c.length <= 80)
    )
  ).slice(0, 100);

  const prevCategories = [...serverCustomCategories];
  serverCustomCategories = cleaned;

  try {
    await persistMetaDoc(adminUid);
  } catch (err: any) {
    serverCustomCategories = prevCategories;
    return {
      statusCode: 500,
      payload: {
        success: false,
        message: err?.message || 'Failed to save dictionary categories to Firestore.',
      },
    };
  }

  return {
    statusCode: 200,
    payload: {
      success: true,
      customCategories: [...serverCustomCategories],
      message: `Saved ${serverCustomCategories.length} custom dictionary category(ies) to Firestore.`,
    },
  };
}

// ============================================================================
// DAILY THOUGHT OF THE DAY (ADMIN FIRESTORE CMS)
// ============================================================================

async function ensureServerThoughtsLoaded(forceRefresh = false): Promise<void> {
  if (initialThoughtsSyncAttempted && !forceRefresh) return;
  initialThoughtsSyncAttempted = true;
  try {
    const docData = await serverGetDoc(THOUGHTS_COLLECTION, THOUGHTS_INDEX_DOC);
    if (docData) {
      if (Array.isArray(docData.thoughts)) {
        serverCustomThoughtsMap.clear();
        for (const t of docData.thoughts as ServerCustomThoughtEntry[]) {
          if (t && t.id && t.english) {
            serverCustomThoughtsMap.set(t.id, t);
          }
        }
      }
      if (Array.isArray(docData.deletedThoughtIds)) {
        serverDeletedThoughtIds = Array.from(
          new Set(docData.deletedThoughtIds.map((id) => String(id).trim()).filter(Boolean))
        );
      }
    }
  } catch {
    // Graceful fallback before initial thought write
  }
}

async function persistThoughtsDoc(adminUid?: string): Promise<void> {
  await serverSetDoc(THOUGHTS_COLLECTION, THOUGHTS_INDEX_DOC, {
    id: THOUGHTS_INDEX_DOC,
    thoughts: Array.from(serverCustomThoughtsMap.values()).slice(-1500),
    deletedThoughtIds: serverDeletedThoughtIds.slice(-1500),
    updatedByUid: adminUid || 'system',
    updatedAt: new Date().toISOString(),
  });
}

export async function getServerDailyThoughtsCatalog(): Promise<{
  thoughts: ServerCustomThoughtEntry[];
  deletedThoughtIds: string[];
}> {
  await ensureServerThoughtsLoaded(true);
  const deletedSet = new Set(serverDeletedThoughtIds);
  const thoughts = Array.from(serverCustomThoughtsMap.values())
    .filter((t) => !deletedSet.has(t.id))
    .sort((a, b) => a.number - b.number);
  return {
    thoughts,
    deletedThoughtIds: [...serverDeletedThoughtIds],
  };
}

export async function upsertServerDailyThought(
  raw: Record<string, unknown>,
  adminUid?: string
): Promise<{
  statusCode: number;
  payload: {
    success: boolean;
    thought?: ServerCustomThoughtEntry;
    thoughts?: ServerCustomThoughtEntry[];
    message: string;
  };
}> {
  await ensureServerThoughtsLoaded();

  const english = String(raw.english || '').trim();
  const marathi = String(raw.marathi || '').trim();
  const hindi = String(raw.hindi || '').trim();
  const categoryRaw = String(raw.category || 'Inspirational').trim();
  const category = (VALID_THOUGHT_CATEGORIES.has(categoryRaw)
    ? categoryRaw
    : 'Inspirational') as ServerCustomThoughtEntry['category'];

  if (!english || !marathi || !hindi) {
    return {
      statusCode: 400,
      payload: {
        success: false,
        message: 'Thought text in English, Marathi, and Hindi is required.',
      },
    };
  }

  const rawId = String(raw.id || '').trim();
  const id = rawId || `thought_admin_${Date.now().toString(36)}`;
  const pinnedDateRaw = String(raw.pinnedDate || '').trim();
  const pinnedDate = /^\d{4}-\d{2}-\d{2}$/.test(pinnedDateRaw) ? pinnedDateRaw : undefined;
  const author = String(raw.author || '').trim() || undefined;
  const tags = Array.isArray(raw.tags)
    ? raw.tags.map((t) => String(t).trim()).filter(Boolean).slice(0, 8)
    : ['Daily Wisdom'];

  const nextNumber =
    typeof raw.number === 'number' && Number.isFinite(raw.number) && raw.number > 0
      ? Math.round(raw.number)
      : 2000 + serverCustomThoughtsMap.size + 1;

  const entry: ServerCustomThoughtEntry = {
    id,
    number: nextNumber,
    category,
    english,
    marathi,
    hindi,
    ...(author ? { author } : {}),
    isVerifiedPersonalityQuote: Boolean(author && raw.isVerifiedPersonalityQuote !== false),
    tags: tags.length > 0 ? tags : ['Daily Wisdom'],
    ...(pinnedDate ? { pinnedDate } : {}),
    updatedAt: new Date().toISOString(),
  };

  const prevThought = serverCustomThoughtsMap.get(id);
  const prevDeleted = [...serverDeletedThoughtIds];

  // If this thought is pinned to a specific date, unpin any older thought pinned to that same date
  const clearedPins: Array<{ id: string; pinnedDate?: string }> = [];
  if (pinnedDate) {
    for (const existing of serverCustomThoughtsMap.values()) {
      if (existing.id !== id && existing.pinnedDate === pinnedDate) {
        clearedPins.push({ id: existing.id, pinnedDate: existing.pinnedDate });
        existing.pinnedDate = undefined;
      }
    }
  }

  serverCustomThoughtsMap.set(id, entry);
  serverDeletedThoughtIds = serverDeletedThoughtIds.filter((x) => x !== id);

  try {
    await persistThoughtsDoc(adminUid);
  } catch (err: any) {
    if (prevThought) serverCustomThoughtsMap.set(id, prevThought);
    else serverCustomThoughtsMap.delete(id);
    for (const c of clearedPins) {
      const target = serverCustomThoughtsMap.get(c.id);
      if (target) target.pinnedDate = c.pinnedDate;
    }
    serverDeletedThoughtIds = prevDeleted;
    return {
      statusCode: 500,
      payload: {
        success: false,
        message: err?.message || 'Failed to persist Thought of the Day to Firestore.',
      },
    };
  }

  return {
    statusCode: 200,
    payload: {
      success: true,
      thought: entry,
      thoughts: Array.from(serverCustomThoughtsMap.values()).sort((a, b) => a.number - b.number),
      message: pinnedDate
        ? `Saved thought and scheduled for ${pinnedDate}.`
        : 'Saved trilingual Thought of the Day to Firestore.',
    },
  };
}

export async function deleteServerDailyThought(
  thoughtIdRaw: string,
  adminUid?: string
): Promise<{
  statusCode: number;
  payload: {
    success: boolean;
    thoughts?: ServerCustomThoughtEntry[];
    deletedThoughtIds?: string[];
    message: string;
  };
}> {
  await ensureServerThoughtsLoaded();
  const id = decodeURIComponent(String(thoughtIdRaw || '')).trim();
  if (!id) {
    return {
      statusCode: 400,
      payload: { success: false, message: 'Thought ID is required.' },
    };
  }

  const prevThought = serverCustomThoughtsMap.get(id);
  const prevDeleted = [...serverDeletedThoughtIds];

  serverCustomThoughtsMap.delete(id);
  if (!serverDeletedThoughtIds.includes(id)) {
    serverDeletedThoughtIds.push(id);
  }

  try {
    await persistThoughtsDoc(adminUid);
  } catch (err: any) {
    if (prevThought) serverCustomThoughtsMap.set(id, prevThought);
    serverDeletedThoughtIds = prevDeleted;
    return {
      statusCode: 500,
      payload: {
        success: false,
        message: err?.message || 'Failed to delete Thought of the Day from Firestore.',
      },
    };
  }

  return {
    statusCode: 200,
    payload: {
      success: true,
      thoughts: Array.from(serverCustomThoughtsMap.values()).sort((a, b) => a.number - b.number),
      deletedThoughtIds: [...serverDeletedThoughtIds],
      message: `Removed Thought "${id}" from Firestore catalog.`,
    },
  };
}
