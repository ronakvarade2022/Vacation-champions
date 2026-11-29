import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  setDoc,
  where,
  limit,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from './firebase';
import type {
  DailyActivityAttemptRecord,
  DailyActivityItem,
  StudentDailyActivitySet,
  TeacherDailyActivitySession,
} from '../types/dailyActivity';
import { CURATED_MASTER_ACTIVITY_BANK } from '../data/dailyActivityBank';

const LOCAL_BANK_KEY = 'msz_daz_master_bank_overrides_v1';
const LOCAL_SET_PREFIX = 'msz_daz_daily_set_';
const LOCAL_ATTEMPTS_PREFIX = 'msz_daz_attempts_';
const LOCAL_TEACHER_SESSIONS_PREFIX = 'msz_daz_teacher_sessions_';

function readLocalJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeLocalJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota limits safely
  }
}

/**
 * Merges curated Master Activity Bank with Firestore-persisted custom/admin/pending/edited entries
 * and local overrides so there is always ONE central authoritative bank.
 */
export async function loadMasterActivityBank(includeUnverified = false): Promise<DailyActivityItem[]> {
  const localOverrides = readLocalJson<Record<string, DailyActivityItem>>(LOCAL_BANK_KEY, {});
  const byId = new Map<string, DailyActivityItem>();

  for (const item of CURATED_MASTER_ACTIVITY_BANK) {
    byId.set(item.id, item);
  }
  for (const item of Object.values(localOverrides)) {
    byId.set(item.id, item);
  }

  if (auth.currentUser) {
    const path = 'daily_activity_bank';
    try {
      const colRef = collection(db, path);
      const q = includeUnverified
        ? query(colRef, limit(500))
        : query(colRef, where('verificationStatus', '==', 'VERIFIED'), limit(500));
      const snap = await getDocs(q);
      snap.forEach((docSnap) => {
        const data = docSnap.data() as DailyActivityItem;
        if (data && data.id) {
          byId.set(data.id, data);
        }
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.toLowerCase().includes('permission')) {
        try {
          handleFirestoreError(err, OperationType.LIST, path);
        } catch {
          // Graceful fallback to verified offline curated bank if guest/restricted
        }
      }
    }
  }

  const all = Array.from(byId.values());
  return includeUnverified ? all : all.filter((item) => item.verificationStatus === 'VERIFIED');
}

export async function saveMasterActivityItemToFirestore(item: DailyActivityItem): Promise<void> {
  const localOverrides = readLocalJson<Record<string, DailyActivityItem>>(LOCAL_BANK_KEY, {});
  localOverrides[item.id] = item;
  writeLocalJson(LOCAL_BANK_KEY, localOverrides);

  if (!auth.currentUser) return;
  const path = `daily_activity_bank/${item.id}`;
  try {
    await setDoc(doc(db, 'daily_activity_bank', item.id), item, { merge: true });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function deleteMasterActivityItemFromFirestore(activityId: string): Promise<void> {
  const localOverrides = readLocalJson<Record<string, DailyActivityItem>>(LOCAL_BANK_KEY, {});
  if (localOverrides[activityId]) {
    delete localOverrides[activityId];
    writeLocalJson(LOCAL_BANK_KEY, localOverrides);
  }

  if (!auth.currentUser) return;
  const path = `daily_activity_bank/${activityId}`;
  try {
    await deleteDoc(doc(db, 'daily_activity_bank', activityId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function loadStudentDailyActivitySet(
  studentId: string,
  dateKey: string
): Promise<StudentDailyActivitySet | null> {
  const cacheKey = `${LOCAL_SET_PREFIX}${studentId}__${dateKey}`;
  const localCached = readLocalJson<StudentDailyActivitySet | null>(cacheKey, null);

  if (!auth.currentUser || studentId.startsWith('guest')) {
    return localCached;
  }

  const path = `students/${studentId}/daily_activity_sets/${dateKey}`;
  try {
    const snap = await getDoc(doc(db, 'students', studentId, 'daily_activity_sets', dateKey));
    if (snap.exists()) {
      const remote = snap.data() as StudentDailyActivitySet;
      writeLocalJson(cacheKey, remote);
      return remote;
    }
    return localCached;
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.toLowerCase().includes('permission')) {
      try {
        handleFirestoreError(err, OperationType.GET, path);
      } catch {
        return localCached;
      }
    }
    return localCached;
  }
}

export async function saveStudentDailyActivitySet(dailySet: StudentDailyActivitySet): Promise<void> {
  const cacheKey = `${LOCAL_SET_PREFIX}${dailySet.studentId}__${dailySet.dateKey}`;
  writeLocalJson(cacheKey, dailySet);

  if (!auth.currentUser || dailySet.studentId.startsWith('guest')) {
    return;
  }

  const path = `students/${dailySet.studentId}/daily_activity_sets/${dailySet.dateKey}`;
  try {
    await setDoc(doc(db, 'students', dailySet.studentId, 'daily_activity_sets', dailySet.dateKey), dailySet, {
      merge: true,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.toLowerCase().includes('permission')) {
      try {
        handleFirestoreError(err, OperationType.WRITE, path);
      } catch {
        // Already cached locally
      }
    }
  }
}

export async function saveStudentDailyActivityAttempt(
  attempt: DailyActivityAttemptRecord
): Promise<void> {
  const cacheKey = `${LOCAL_ATTEMPTS_PREFIX}${attempt.studentId}`;
  const existing = readLocalJson<DailyActivityAttemptRecord[]>(cacheKey, []);
  const next = [attempt, ...existing.filter((a) => a.id !== attempt.id)].slice(0, 200);
  writeLocalJson(cacheKey, next);

  if (!auth.currentUser || attempt.studentId.startsWith('guest')) {
    return;
  }

  const path = `students/${attempt.studentId}/daily_activity_attempts/${attempt.id}`;
  try {
    await setDoc(
      doc(db, 'students', attempt.studentId, 'daily_activity_attempts', attempt.id),
      attempt
    );
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.toLowerCase().includes('permission')) {
      try {
        handleFirestoreError(err, OperationType.CREATE, path);
      } catch {
        // Cached locally
      }
    }
  }
}

export async function loadStudentDailyActivityHistory(
  studentId: string
): Promise<DailyActivityAttemptRecord[]> {
  const cacheKey = `${LOCAL_ATTEMPTS_PREFIX}${studentId}`;
  const localHistory = readLocalJson<DailyActivityAttemptRecord[]>(cacheKey, []);

  if (!auth.currentUser || studentId.startsWith('guest')) {
    return localHistory;
  }

  const path = `students/${studentId}/daily_activity_attempts`;
  try {
    const q = query(
      collection(db, 'students', studentId, 'daily_activity_attempts'),
      orderBy('completedAt', 'desc'),
      limit(120)
    );
    const snap = await getDocs(q);
    const rows: DailyActivityAttemptRecord[] = [];
    snap.forEach((d) => rows.push(d.data() as DailyActivityAttemptRecord));
    if (rows.length > 0) {
      writeLocalJson(cacheKey, rows);
      return rows;
    }
    return localHistory;
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.toLowerCase().includes('permission')) {
      try {
        handleFirestoreError(err, OperationType.LIST, path);
      } catch {
        return localHistory;
      }
    }
    return localHistory;
  }
}

/**
 * Isolated Teacher Classroom Session & Group Challenge storage.
 * Stored under /students/{teacherId}/teacher_daily_activities/{sessionId}
 * so it NEVER affects any student's personal daily history or scores.
 */
export async function loadTeacherDailyActivitySessions(
  teacherId: string
): Promise<TeacherDailyActivitySession[]> {
  const cacheKey = `${LOCAL_TEACHER_SESSIONS_PREFIX}${teacherId}`;
  const localSessions = readLocalJson<TeacherDailyActivitySession[]>(cacheKey, []);

  if (!auth.currentUser || teacherId.startsWith('guest')) {
    return localSessions;
  }

  const path = `students/${teacherId}/teacher_daily_activities`;
  try {
    const q = query(
      collection(db, 'students', teacherId, 'teacher_daily_activities'),
      orderBy('updatedAt', 'desc'),
      limit(50)
    );
    const snap = await getDocs(q);
    const rows: TeacherDailyActivitySession[] = [];
    snap.forEach((d) => rows.push(d.data() as TeacherDailyActivitySession));
    if (rows.length > 0) {
      writeLocalJson(cacheKey, rows);
      return rows;
    }
    return localSessions;
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.toLowerCase().includes('permission')) {
      try {
        handleFirestoreError(err, OperationType.LIST, path);
      } catch {
        return localSessions;
      }
    }
    return localSessions;
  }
}

export async function saveTeacherDailyActivitySession(
  session: TeacherDailyActivitySession
): Promise<void> {
  const cacheKey = `${LOCAL_TEACHER_SESSIONS_PREFIX}${session.teacherId}`;
  const existing = readLocalJson<TeacherDailyActivitySession[]>(cacheKey, []);
  const next = [session, ...existing.filter((s) => s.id !== session.id)].slice(0, 50);
  writeLocalJson(cacheKey, next);

  if (!auth.currentUser || session.teacherId.startsWith('guest')) {
    return;
  }

  const path = `students/${session.teacherId}/teacher_daily_activities/${session.id}`;
  try {
    await setDoc(
      doc(db, 'students', session.teacherId, 'teacher_daily_activities', session.id),
      session,
      { merge: true }
    );
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.toLowerCase().includes('permission')) {
      try {
        handleFirestoreError(err, OperationType.WRITE, path);
      } catch {
        // Cached locally
      }
    }
  }
}
