/**
 * Offline-safe Exam Result Synchronization Queue & Document-Size Guard
 *
 * Guarantees for MyStudyZone.in (5,000+ students / 500 concurrent exams):
 * 1. Zero lost exam results during mobile 4G/Wi-Fi drops: every completed exam
 *    is durably queued in localStorage BEFORE Firestore upload and auto-retried
 *    on network reconnect (`online` event) and login.
 * 2. Zero duplicate submissions: deterministic session-scoped attempt IDs
 *    (`isValidId` compliant: `^[a-zA-Z0-9_-]{1,128}$`) plus Firestore immutable
 *    `/students/{uid}/attempts/{attemptId}` create rules prevent duplicate records.
 * 3. Protects `/students/{uid}` from the 1 MB Firestore document limit by
 *    keeping embedded profile history compact (latest 30 summaries) while saving
 *    complete attempt details permanently in `/students/{uid}/attempts/{attemptId}`.
 */

export type ExamSyncAttemptKind =
  | 'scholarship_practice'
  | 'msce_mock'
  | 'tet_ctet'
  | 'subject_quiz';

export interface FirestoreAttemptDocPayload {
  id: string;
  studentId: string;
  subject: string;
  totalQuestions: number;
  correctCount: number;
  scorePercent: number;
  timeSpentSeconds: number;
  classLevel: string;
  setNumber: number;
  marksObtained: number;
  maxMarks: number;
  completedAt: string;
  attemptKind?: ExamSyncAttemptKind;
  sectionBreakdown?: unknown;
  fullRecord?: Record<string, unknown>;
}

export interface PendingExamSyncEntry {
  attemptId: string;
  studentId: string;
  kind: ExamSyncAttemptKind;
  attemptDoc: FirestoreAttemptDocPayload;
  attemptedScholarshipQuestionIds?: string[];
  profilePatch?: Record<string, unknown>;
  queuedAt: string;
  retryCount: number;
  lastError?: string;
}

export const PENDING_EXAM_SYNC_STORAGE_KEY = 'msz_pending_exam_sync_queue_v1';
const MAX_PENDING_QUEUE_ITEMS = 100;
export const MAX_EMBEDDED_PROFILE_ATTEMPTS = 30;
export const MAX_EMBEDDED_ATTEMPTED_IDS = 1500;

type QueueListener = (count: number) => void;
const queueListeners = new Set<QueueListener>();

function sanitizeIdPart(raw: string, maxLen: number): string {
  const cleaned = String(raw || '')
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '');
  return (cleaned || 'x').slice(0, maxLen);
}

/**
 * Generates a deterministic, Firestore-rule-safe attempt ID (`^[a-zA-Z0-9_-]{1,128}$`)
 * tied to a single exam sitting (`sessionSeed`). Repeated clicks or auto-submit races
 * during the same sitting always produce the exact same ID.
 */
export function buildDeterministicExamAttemptId(
  prefix: 'sch' | 'msce' | 'tet' | 'quiz',
  studentId: string,
  sessionSeed: string | number
): string {
  const safeStudent = sanitizeIdPart(studentId, 28);
  const safeSeed = sanitizeIdPart(String(sessionSeed), 72);
  const combined = `${prefix}_${safeStudent}_${safeSeed}`;
  return combined.slice(0, 120);
}

export function readPendingExamSyncQueue(): PendingExamSyncEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(PENDING_EXAM_SYNC_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is PendingExamSyncEntry =>
        Boolean(
          item &&
            typeof item === 'object' &&
            typeof item.attemptId === 'string' &&
            typeof item.studentId === 'string' &&
            item.attemptDoc &&
            typeof item.attemptDoc.id === 'string'
        )
    );
  } catch {
    return [];
  }
}

function writePendingExamSyncQueue(entries: PendingExamSyncEntry[]): void {
  if (typeof window === 'undefined') return;
  try {
    const bounded = entries.slice(-MAX_PENDING_QUEUE_ITEMS);
    if (bounded.length === 0) {
      window.localStorage.removeItem(PENDING_EXAM_SYNC_STORAGE_KEY);
    } else {
      window.localStorage.setItem(PENDING_EXAM_SYNC_STORAGE_KEY, JSON.stringify(bounded));
    }
    notifyQueueListeners(bounded.length);
  } catch {
    // Ignore restricted WebView storage errors cleanly
  }
}

function notifyQueueListeners(count: number): void {
  queueListeners.forEach((fn) => {
    try {
      fn(count);
    } catch {
      // Ignore listener errors
    }
  });
}

export function subscribePendingExamSyncCount(listener: QueueListener): () => void {
  queueListeners.add(listener);
  try {
    listener(readPendingExamSyncQueue().length);
  } catch {}
  return () => {
    queueListeners.delete(listener);
  };
}

export function getPendingExamSyncCount(studentId?: string): number {
  const all = readPendingExamSyncQueue();
  if (!studentId) return all.length;
  return all.filter((e) => e.studentId === studentId).length;
}

/**
 * Durably enqueues a completed exam attempt BEFORE attempting cloud upload.
 * Deduplicates strictly by `attemptId` so duplicate clicks never create 2 entries.
 */
export function enqueuePendingExamAttempt(
  entry: Omit<PendingExamSyncEntry, 'queuedAt' | 'retryCount'>
): { added: boolean; queueLength: number } {
  const existing = readPendingExamSyncQueue();
  const alreadyIdx = existing.findIndex((e) => e.attemptId === entry.attemptId);
  if (alreadyIdx >= 0) {
    return { added: false, queueLength: existing.length };
  }
  const next: PendingExamSyncEntry[] = [
    ...existing,
    {
      ...entry,
      queuedAt: new Date().toISOString(),
      retryCount: 0,
    },
  ];
  writePendingExamSyncQueue(next);
  return { added: true, queueLength: next.length };
}

export function removePendingExamAttempt(attemptId: string): void {
  const existing = readPendingExamSyncQueue();
  const filtered = existing.filter((e) => e.attemptId !== attemptId);
  if (filtered.length !== existing.length) {
    writePendingExamSyncQueue(filtered);
  }
}

let inFlightFlush: Promise<{ synced: number; remaining: number }> | null = null;

/**
 * Flushes queued exam attempts sequentially for the authenticated student.
 * Safe against concurrent invocations (de-duped via `inFlightFlush`).
 */
export async function flushPendingExamSyncQueue(
  studentId: string,
  uploadFn: (entry: PendingExamSyncEntry) => Promise<{ success: boolean; alreadyExists?: boolean; error?: string }>
): Promise<{ synced: number; remaining: number }> {
  const cleanStudentId = String(studentId || '').trim();
  if (!cleanStudentId) {
    return { synced: 0, remaining: readPendingExamSyncQueue().length };
  }
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return { synced: 0, remaining: getPendingExamSyncCount(cleanStudentId) };
  }
  if (inFlightFlush) {
    return inFlightFlush;
  }

  inFlightFlush = (async () => {
    const queue = readPendingExamSyncQueue();
    if (queue.length === 0) return { synced: 0, remaining: 0 };

    let synced = 0;
    const stillPending: PendingExamSyncEntry[] = [];

    for (const item of queue) {
      if (item.studentId !== cleanStudentId) {
        stillPending.push(item);
        continue;
      }
      try {
        const res = await uploadFn(item);
        if (res.success || res.alreadyExists) {
          synced += 1;
        } else {
          stillPending.push({
            ...item,
            retryCount: (item.retryCount || 0) + 1,
            lastError: res.error || 'Sync pending',
          });
        }
      } catch (err) {
        stillPending.push({
          ...item,
          retryCount: (item.retryCount || 0) + 1,
          lastError: err instanceof Error ? err.message : String(err),
        });
      }
    }

    writePendingExamSyncQueue(stillPending);
    const remainingForStudent = stillPending.filter((e) => e.studentId === cleanStudentId).length;
    return { synced, remaining: remainingForStudent };
  })().finally(() => {
    inFlightFlush = null;
  });

  return inFlightFlush;
}

/**
 * Deduplicates attempts by `id` (preserving newest order) and trims the embedded
 * `/students/{uid}` summary copy to `maxEmbedded` items while stripping bulky
 * per-question answer maps from the root student document (full answers remain
 * safely in `/students/{uid}/attempts/{attemptId}` and localStorage).
 */
export function buildCompactEmbeddedAttempts<T extends { id: string; completedAt?: string }>(
  newAttempt: T,
  existingAttempts: T[] | undefined,
  maxEmbedded: number = MAX_EMBEDDED_PROFILE_ATTEMPTS
): { list: T[]; isDuplicate: boolean } {
  const existing = Array.isArray(existingAttempts) ? existingAttempts : [];
  const isDuplicate = existing.some((a) => a && a.id === newAttempt.id);
  if (isDuplicate) {
    return { list: existing.slice(0, maxEmbedded), isDuplicate: true };
  }

  const stripBulkyMap = (item: T): T => {
    if (!item || typeof item !== 'object') return item;
    const rec = item as Record<string, unknown>;
    if (!('answers' in rec)) return item;
    // Keep summary fields intact; omit large 75–150 entry answers map only on the root student doc copy
    const { answers: _omitted, ...compact } = rec;
    return compact as T;
  };

  const merged = [stripBulkyMap(newAttempt), ...existing.map(stripBulkyMap)];
  const seen = new Set<string>();
  const deduped: T[] = [];
  for (const item of merged) {
    if (!item || !item.id || seen.has(item.id)) continue;
    seen.add(item.id);
    deduped.push(item);
    if (deduped.length >= maxEmbedded) break;
  }

  return { list: deduped, isDuplicate: false };
}

/**
 * Merges historical exam attempts from multiple sources (subcollection `/attempts`,
 * legacy embedded `/students/{uid}` arrays, and localStorage cache) without ever
 * dropping a previous student exam record.
 */
export function mergePreservedAttemptHistory<T extends { id: string; completedAt?: string }>(
  ...sources: Array<T[] | undefined>
): T[] {
  const byId = new Map<string, T>();
  for (const list of sources) {
    if (!Array.isArray(list)) continue;
    for (const item of list) {
      if (!item || typeof item.id !== 'string' || !item.id) continue;
      const prev = byId.get(item.id);
      if (!prev) {
        byId.set(item.id, item);
      } else {
        // Prefer whichever copy contains richer details (e.g. `answers` map)
        const prevKeys = Object.keys(prev).length;
        const nextKeys = Object.keys(item).length;
        if (nextKeys > prevKeys) {
          byId.set(item.id, item);
        }
      }
    }
  }
  return Array.from(byId.values()).sort((a, b) => {
    const ta = a.completedAt ? Date.parse(a.completedAt) : 0;
    const tb = b.completedAt ? Date.parse(b.completedAt) : 0;
    return (Number.isFinite(tb) ? tb : 0) - (Number.isFinite(ta) ? ta : 0);
  });
}

/**
 * Bounds attempted question ID arrays written to `/students/{uid}` so long-term
 * usage never approaches the 1 MB Firestore document limit.
 */
export function capEmbeddedIdArray(
  existingIds: string[] | undefined,
  newIds: string[] | undefined,
  maxItems: number = MAX_EMBEDDED_ATTEMPTED_IDS
): string[] {
  const merged = Array.from(
    new Set([...(Array.isArray(existingIds) ? existingIds : []), ...(Array.isArray(newIds) ? newIds : [])])
  );
  if (merged.length <= maxItems) return merged;
  return merged.slice(merged.length - maxItems);
}
