import {
  ComprehensiveDictionaryEntry,
  getComprehensiveTrilingualLexicon,
  upgradeToComprehensiveEntry,
} from '../data/comprehensiveTrilingualLexicon';
import {
  TrilingualWordEntry,
  loadTrilingualDictionaryEntries,
  saveCustomDictionaryEntry,
} from '../data/trilingualDictionaryData';
import { auth } from './firebase';

const RECENT_WORDS_STORAGE_KEY = 'msz_trilingual_dict_recent_v2';
const FAVOURITE_WORDS_STORAGE_KEY = 'msz_trilingual_dict_favourites_v2';
const CUSTOM_COMPREHENSIVE_STORAGE_KEY = 'msz_trilingual_dict_custom_comprehensive_v2';
const ADMIN_MODERATION_STORAGE_KEY = 'msz_trilingual_dict_admin_moderation_v1';
const CUSTOM_CATEGORIES_STORAGE_KEY = 'msz_trilingual_dict_custom_categories_v1';
const DELETED_WORDS_STORAGE_KEY = 'msz_trilingual_dict_deleted_words_v1';

export interface AdminDictionaryModerationMeta {
  verified: boolean;
  approved: boolean;
  updatedAt: string;
  note?: string;
}

export function loadDeletedDictionaryWordKeys(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(DELETED_WORDS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.map((k) => String(k).trim().toLowerCase()).filter(Boolean)
      : [];
  } catch {
    return [];
  }
}

function saveDeletedDictionaryWordKeys(keys: string[]): void {
  if (typeof window === 'undefined') return;
  try {
    const unique = Array.from(new Set(keys.map((k) => k.trim().toLowerCase()).filter(Boolean)));
    localStorage.setItem(DELETED_WORDS_STORAGE_KEY, JSON.stringify(unique));
  } catch {
    // Ignore
  }
}

export function loadAdminDictionaryModerationMap(): Record<string, AdminDictionaryModerationMeta> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(ADMIN_MODERATION_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function saveModerationMapCache(next: Record<string, AdminDictionaryModerationMeta>): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(ADMIN_MODERATION_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore
  }
}

export function loadCustomDictionaryCategories(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(CUSTOM_CATEGORIES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function saveCustomCategoriesCache(categories: string[]): string[] {
  const unique = Array.from(new Set(categories.map((c) => c.trim()).filter(Boolean)));
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(CUSTOM_CATEGORIES_STORAGE_KEY, JSON.stringify(unique));
    } catch {
      // Ignore
    }
  }
  return unique;
}

function mergeWithLexicon(
  remoteCustomEntries: ComprehensiveDictionaryEntry[],
  deletedKeys: string[],
  moderationMap: Record<string, AdminDictionaryModerationMeta>,
  includeUnapproved: boolean
): ComprehensiveDictionaryEntry[] {
  const baseLexicon = getComprehensiveTrilingualLexicon();
  const map = new Map<string, ComprehensiveDictionaryEntry>();

  for (const entry of baseLexicon) {
    map.set(entry.english.toLowerCase(), entry);
  }

  const legacyAll = loadTrilingualDictionaryEntries();
  for (const item of legacyAll) {
    if (!map.has(item.english.toLowerCase())) {
      map.set(item.english.toLowerCase(), upgradeToComprehensiveEntry(item));
    }
  }

  for (const custom of remoteCustomEntries) {
    if (custom && custom.english) {
      map.set(custom.english.toLowerCase(), custom);
    }
  }

  const deletedSet = new Set(deletedKeys.map((k) => k.trim().toLowerCase()));
  return Array.from(map.values())
    .filter((entry) => {
      const key = entry.english.toLowerCase();
      if (deletedSet.has(key)) return false;
      if (!includeUnapproved) {
        const mod = moderationMap[key];
        if (mod && (!mod.verified || !mod.approved)) return false;
      }
      return true;
    })
    .sort((a, b) => a.english.localeCompare(b.english));
}

/**
 * Loads the cached Trilingual Dictionary (defaults to approved/verified non-deleted words for learners).
 */
export function loadLocalComprehensiveDictionary(options?: {
  includeUnapproved?: boolean;
}): ComprehensiveDictionaryEntry[] {
  const includeUnapproved = Boolean(options?.includeUnapproved);
  let cachedCustom: ComprehensiveDictionaryEntry[] = [];
  if (typeof window !== 'undefined') {
    try {
      const raw = localStorage.getItem(CUSTOM_COMPREHENSIVE_STORAGE_KEY);
      if (raw) {
        const list = JSON.parse(raw) as ComprehensiveDictionaryEntry[];
        if (Array.isArray(list)) cachedCustom = list;
      }
    } catch {
      // Ignore parse errors
    }
  }
  return mergeWithLexicon(
    cachedCustom,
    loadDeletedDictionaryWordKeys(),
    loadAdminDictionaryModerationMap(),
    includeUnapproved
  );
}

async function getAuthHeaders(withJson = false): Promise<Record<string, string>> {
  const headers: Record<string, string> = {};
  if (withJson) {
    headers['Content-Type'] = 'application/json';
  }
  if (auth.currentUser) {
    const token = await auth.currentUser.getIdToken();
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

/**
 * Fetches Firebase/Firestore-backed dictionary entries, moderation map, deleted keys, and custom categories.
 */
export async function syncFirebaseDictionaryEntries(options?: {
  includeUnapproved?: boolean;
}): Promise<ComprehensiveDictionaryEntry[]> {
  const includeUnapproved = Boolean(options?.includeUnapproved);
  try {
    const headers = await getAuthHeaders(false);
    const res = await fetch('/api/dictionary/entries', { headers });
    if (res.ok) {
      const data = await res.json();
      const remoteEntriesRaw = Array.isArray(data?.entries)
        ? (data.entries as TrilingualWordEntry[])
        : [];
      const upgradedRemote: ComprehensiveDictionaryEntry[] = remoteEntriesRaw
        .filter((remote) => Boolean(remote && remote.english))
        .map((remote) =>
          upgradeToComprehensiveEntry(
            remote,
            (remote as any).simpleMeaning,
            (remote as any).detailedMeaning,
            (remote as any).wordForms?.derivedForms,
            '100% Original MyStudyZone Firebase Dictionary'
          )
        );

      if (typeof window !== 'undefined') {
        try {
          localStorage.setItem(CUSTOM_COMPREHENSIVE_STORAGE_KEY, JSON.stringify(upgradedRemote));
        } catch {
          // Ignore quota errors
        }
      }

      const deletedKeys = Array.isArray(data?.deletedWordKeys)
        ? (data.deletedWordKeys as string[])
        : loadDeletedDictionaryWordKeys();
      saveDeletedDictionaryWordKeys(deletedKeys);

      const moderationMap =
        data?.moderationMap && typeof data.moderationMap === 'object'
          ? (data.moderationMap as Record<string, AdminDictionaryModerationMeta>)
          : loadAdminDictionaryModerationMap();
      saveModerationMapCache(moderationMap);

      if (Array.isArray(data?.customCategories)) {
        saveCustomCategoriesCache(data.customCategories as string[]);
      }

      return mergeWithLexicon(upgradedRemote, deletedKeys, moderationMap, includeUnapproved);
    }
  } catch {
    // Offline fallback uses local cache
  }

  return loadLocalComprehensiveDictionary({ includeUnapproved });
}

/**
 * Admin-verified server & Firestore creation of a dictionary word.
 * Fails cleanly if unauthenticated or unauthorized.
 */
export async function saveNewOriginalDictionaryEntry(
  newBaseEntry: TrilingualWordEntry,
  simpleMeaning: { english: string; marathi: string; hindi: string },
  detailedMeaning: { english: string; marathi: string; hindi: string },
  derivedForms: string[]
): Promise<ComprehensiveDictionaryEntry[]> {
  const comprehensive = upgradeToComprehensiveEntry(
    newBaseEntry,
    simpleMeaning,
    detailedMeaning,
    derivedForms,
    '100% Original MyStudyZone Firebase Dictionary'
  );

  const headers = await getAuthHeaders(true);
  const res = await fetch('/api/dictionary/entries', {
    method: 'POST',
    headers,
    body: JSON.stringify(comprehensive),
  });

  const payload = await res.json().catch(() => ({}));
  if (!res.ok || !payload?.success) {
    throw new Error(
      payload?.message ||
        `Server rejected dictionary save (HTTP ${res.status}). Verified Admin login required.`
    );
  }

  saveCustomDictionaryEntry(newBaseEntry);
  return syncFirebaseDictionaryEntries({ includeUnapproved: true });
}

export async function saveAdminEditedDictionaryEntry(
  entry: ComprehensiveDictionaryEntry
): Promise<ComprehensiveDictionaryEntry[]> {
  const headers = await getAuthHeaders(true);
  const res = await fetch('/api/dictionary/entries', {
    method: 'POST',
    headers,
    body: JSON.stringify({
      ...entry,
      english: entry.english.trim(),
    }),
  });

  const payload = await res.json().catch(() => ({}));
  if (!res.ok || !payload?.success) {
    throw new Error(
      payload?.message ||
        `Server rejected dictionary update (HTTP ${res.status}). Verified Admin login required.`
    );
  }

  return syncFirebaseDictionaryEntries({ includeUnapproved: true });
}

export async function setAdminDictionaryModeration(
  englishWord: string,
  patch: Partial<AdminDictionaryModerationMeta>
): Promise<Record<string, AdminDictionaryModerationMeta>> {
  const key = englishWord.trim().toLowerCase();
  const headers = await getAuthHeaders(true);
  const res = await fetch(`/api/dictionary/entries/${encodeURIComponent(key)}/moderation`, {
    method: 'PATCH',
    headers,
    body: JSON.stringify(patch),
  });

  const payload = await res.json().catch(() => ({}));
  if (!res.ok || !payload?.success) {
    throw new Error(
      payload?.message ||
        `Server rejected moderation update (HTTP ${res.status}). Verified Admin login required.`
    );
  }

  const nextMap = (payload.moderationMap || {}) as Record<string, AdminDictionaryModerationMeta>;
  saveModerationMapCache(nextMap);
  return nextMap;
}

export async function deleteCustomAdminDictionaryEntry(
  englishWord: string
): Promise<ComprehensiveDictionaryEntry[]> {
  const key = englishWord.trim().toLowerCase();
  const headers = await getAuthHeaders(false);
  const res = await fetch(`/api/dictionary/entries/${encodeURIComponent(key)}`, {
    method: 'DELETE',
    headers,
  });

  const payload = await res.json().catch(() => ({}));
  if (!res.ok || !payload?.success) {
    throw new Error(
      payload?.message ||
        `Server rejected dictionary deletion (HTTP ${res.status}). Verified Admin login required.`
    );
  }

  return syncFirebaseDictionaryEntries({ includeUnapproved: true });
}

export async function saveCustomDictionaryCategories(categories: string[]): Promise<string[]> {
  const unique = Array.from(new Set(categories.map((c) => c.trim()).filter(Boolean)));
  const headers = await getAuthHeaders(true);
  const res = await fetch('/api/dictionary/categories', {
    method: 'PUT',
    headers,
    body: JSON.stringify({ categories: unique }),
  });

  const payload = await res.json().catch(() => ({}));
  if (!res.ok || !payload?.success) {
    throw new Error(
      payload?.message ||
        `Server rejected categories save (HTTP ${res.status}). Verified Admin login required.`
    );
  }

  const saved = Array.isArray(payload.customCategories)
    ? (payload.customCategories as string[])
    : unique;
  return saveCustomCategoriesCache(saved);
}

export function loadRecentSearchedWords(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(RECENT_WORDS_STORAGE_KEY);
    if (!raw) return [];
    const list = JSON.parse(raw);
    return Array.isArray(list) ? list.filter((w) => typeof w === 'string') : [];
  } catch {
    return [];
  }
}

export function recordRecentSearchedWord(englishWord: string): string[] {
  if (typeof window === 'undefined' || !englishWord.trim()) return [];
  const clean = englishWord.trim();
  const existing = loadRecentSearchedWords().filter(
    (w) => w.toLowerCase() !== clean.toLowerCase()
  );
  const updated = [clean, ...existing].slice(0, 15);
  try {
    localStorage.setItem(RECENT_WORDS_STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore
  }
  return updated;
}

export function clearRecentSearchedWords(): string[] {
  if (typeof window !== 'undefined') {
    try {
      localStorage.removeItem(RECENT_WORDS_STORAGE_KEY);
    } catch {
      // Ignore
    }
  }
  return [];
}

export function loadFavouriteWords(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(FAVOURITE_WORDS_STORAGE_KEY);
    if (!raw) return [];
    const list = JSON.parse(raw);
    return Array.isArray(list) ? list.filter((w) => typeof w === 'string') : [];
  } catch {
    return [];
  }
}

export function toggleFavouriteWord(englishWord: string): string[] {
  if (typeof window === 'undefined' || !englishWord.trim()) return [];
  const clean = englishWord.trim();
  const existing = loadFavouriteWords();
  const exists = existing.some((w) => w.toLowerCase() === clean.toLowerCase());
  const updated = exists
    ? existing.filter((w) => w.toLowerCase() !== clean.toLowerCase())
    : [clean, ...existing];
  try {
    localStorage.setItem(FAVOURITE_WORDS_STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore
  }
  return updated;
}

export interface DictionaryQualityIssue {
  english: string;
  issueType: 'duplicate' | 'missing_script' | 'spelling_format';
  detail: string;
}

export function runDictionaryQualityAudit(
  entries: ComprehensiveDictionaryEntry[]
): DictionaryQualityIssue[] {
  const issues: DictionaryQualityIssue[] = [];
  const seenEnglish = new Map<string, number>();
  const devanagariRegex = /[\u0900-\u097F]/;

  for (const item of entries) {
    const key = item.english.trim().toLowerCase();
    seenEnglish.set(key, (seenEnglish.get(key) || 0) + 1);
    if ((seenEnglish.get(key) || 0) > 1) {
      issues.push({
        english: item.english,
        issueType: 'duplicate',
        detail: 'Duplicate English headword detected.',
      });
    }
    if (!item.marathiWord.trim() || !devanagariRegex.test(item.marathiWord)) {
      issues.push({
        english: item.english,
        issueType: 'missing_script',
        detail: 'Marathi word missing Devanagari script.',
      });
    }
    if (!item.hindiWord.trim() || !devanagariRegex.test(item.hindiWord)) {
      issues.push({
        english: item.english,
        issueType: 'missing_script',
        detail: 'Hindi word missing Devanagari script.',
      });
    }
    if (/\s{2,}/.test(item.english) || /[^a-zA-Z\s\-']/.test(item.english)) {
      issues.push({
        english: item.english,
        issueType: 'spelling_format',
        detail: 'English headword has unusual spacing or non-alphabetic characters.',
      });
    }
  }

  return issues;
}
