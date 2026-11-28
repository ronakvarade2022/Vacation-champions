import {
  getAllTrilingualThoughts,
  getThoughtForDate,
  getPreviousDaysThoughts,
  type ThoughtCategory,
  type TrilingualThoughtEntry,
} from '../data/thoughtsOfTheDayData';
import { auth } from './firebase';

export interface CustomDailyThoughtEntry extends TrilingualThoughtEntry {
  pinnedDate?: string; // Optional YYYY-MM-DD override
  updatedAt?: string;
}

const CUSTOM_THOUGHTS_CACHE_KEY = 'msz_daily_thoughts_custom_v1';
const DELETED_THOUGHT_IDS_CACHE_KEY = 'msz_daily_thoughts_deleted_v1';

function readCachedThoughts(): {
  thoughts: CustomDailyThoughtEntry[];
  deletedThoughtIds: string[];
} {
  if (typeof window === 'undefined') return { thoughts: [], deletedThoughtIds: [] };
  try {
    const rawT = localStorage.getItem(CUSTOM_THOUGHTS_CACHE_KEY);
    const rawD = localStorage.getItem(DELETED_THOUGHT_IDS_CACHE_KEY);
    const thoughts = rawT ? JSON.parse(rawT) : [];
    const deletedThoughtIds = rawD ? JSON.parse(rawD) : [];
    return {
      thoughts: Array.isArray(thoughts) ? thoughts : [],
      deletedThoughtIds: Array.isArray(deletedThoughtIds) ? deletedThoughtIds : [],
    };
  } catch {
    return { thoughts: [], deletedThoughtIds: [] };
  }
}

function writeCachedThoughts(
  thoughts: CustomDailyThoughtEntry[],
  deletedThoughtIds: string[]
): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(CUSTOM_THOUGHTS_CACHE_KEY, JSON.stringify(thoughts));
    localStorage.setItem(DELETED_THOUGHT_IDS_CACHE_KEY, JSON.stringify(deletedThoughtIds));
  } catch {
    // Ignore storage quota errors
  }
}

export async function syncFirebaseDailyThoughts(): Promise<{
  thoughts: CustomDailyThoughtEntry[];
  deletedThoughtIds: string[];
}> {
  try {
    const res = await fetch('/api/thoughts/custom');
    if (res.ok) {
      const data = await res.json();
      const thoughts = Array.isArray(data?.thoughts)
        ? (data.thoughts as CustomDailyThoughtEntry[])
        : [];
      const deletedThoughtIds = Array.isArray(data?.deletedThoughtIds)
        ? (data.deletedThoughtIds as string[])
        : [];
      writeCachedThoughts(thoughts, deletedThoughtIds);
      return { thoughts, deletedThoughtIds };
    }
  } catch {
    // Offline fallback uses local cache
  }
  return readCachedThoughts();
}

export function getMergedDailyThoughts(
  customCatalog?: { thoughts: CustomDailyThoughtEntry[]; deletedThoughtIds: string[] }
): CustomDailyThoughtEntry[] {
  const { thoughts: customThoughts, deletedThoughtIds } = customCatalog || readCachedThoughts();
  const deletedSet = new Set(deletedThoughtIds);
  const map = new Map<string, CustomDailyThoughtEntry>();

  for (const base of getAllTrilingualThoughts()) {
    if (!deletedSet.has(base.id)) {
      map.set(base.id, base);
    }
  }
  for (const custom of customThoughts) {
    if (custom && custom.id && !deletedSet.has(custom.id)) {
      map.set(custom.id, custom);
    }
  }

  return Array.from(map.values()).sort((a, b) => a.number - b.number);
}

export function resolveThoughtForCalendarDate(
  date: Date = new Date(),
  customCatalog?: { thoughts: CustomDailyThoughtEntry[]; deletedThoughtIds: string[] }
) {
  const isoDate = date.toISOString().slice(0, 10);
  const { thoughts: customThoughts, deletedThoughtIds } = customCatalog || readCachedThoughts();
  const deletedSet = new Set(deletedThoughtIds);

  // If Admin explicitly pinned a Thought of the Day to this YYYY-MM-DD calendar date, serve it first
  const pinned = customThoughts.find(
    (t) => t.pinnedDate === isoDate && !deletedSet.has(t.id)
  );
  const baseInfo = getThoughtForDate(date);
  if (pinned) {
    return {
      ...baseInfo,
      thought: pinned,
    };
  }

  // If base thought was deleted/hidden by Admin, pick next non-deleted merged thought deterministically
  const merged = getMergedDailyThoughts({ thoughts: customThoughts, deletedThoughtIds });
  if (deletedSet.has(baseInfo.thought.id) && merged.length > 0) {
    const idx = (baseInfo.dayCycleNumber - 1) % merged.length;
    return {
      ...baseInfo,
      thought: merged[idx],
      totalCollectionSize: merged.length,
    };
  }

  return {
    ...baseInfo,
    totalCollectionSize: Math.max(baseInfo.totalCollectionSize, merged.length),
  };
}

export function resolvePreviousDaysThoughts(
  daysCount = 30,
  anchorDate: Date = new Date(),
  customCatalog?: { thoughts: CustomDailyThoughtEntry[]; deletedThoughtIds: string[] }
) {
  const baseList = getPreviousDaysThoughts(daysCount, anchorDate);
  const catalog = customCatalog || readCachedThoughts();
  return baseList.map((item) => {
    const [y, m, d] = item.isoDate.split('-').map(Number);
    const dt = new Date(Date.UTC(y, (m || 1) - 1, d || 1));
    const resolved = resolveThoughtForCalendarDate(dt, catalog);
    return {
      ...item,
      thought: resolved.thought,
    };
  });
}

export async function upsertAdminDailyThought(input: {
  id?: string;
  category: ThoughtCategory;
  english: string;
  marathi: string;
  hindi: string;
  author?: string;
  isVerifiedPersonalityQuote?: boolean;
  tags?: string[];
  pinnedDate?: string;
}): Promise<{
  thoughts: CustomDailyThoughtEntry[];
  deletedThoughtIds: string[];
  savedThought?: CustomDailyThoughtEntry;
}> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (auth.currentUser) {
    headers.Authorization = `Bearer ${await auth.currentUser.getIdToken()}`;
  }
  const res = await fetch('/api/thoughts/custom', {
    method: 'POST',
    headers,
    body: JSON.stringify(input),
  });
  const payload = await res.json().catch(() => ({}));
  if (!res.ok || !payload?.success) {
    throw new Error(
      payload?.message ||
        `Server rejected Thought save (HTTP ${res.status}). Verified Admin login required.`
    );
  }
  const next = await syncFirebaseDailyThoughts();
  return {
    ...next,
    savedThought: payload.thought as CustomDailyThoughtEntry | undefined,
  };
}

export async function deleteAdminDailyThought(thoughtId: string): Promise<{
  thoughts: CustomDailyThoughtEntry[];
  deletedThoughtIds: string[];
}> {
  const headers: Record<string, string> = {};
  if (auth.currentUser) {
    headers.Authorization = `Bearer ${await auth.currentUser.getIdToken()}`;
  }
  const res = await fetch(`/api/thoughts/custom/${encodeURIComponent(thoughtId)}`, {
    method: 'DELETE',
    headers,
  });
  const payload = await res.json().catch(() => ({}));
  if (!res.ok || !payload?.success) {
    throw new Error(
      payload?.message ||
        `Server rejected Thought deletion (HTTP ${res.status}). Verified Admin login required.`
    );
  }
  return syncFirebaseDailyThoughts();
}
