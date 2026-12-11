/**
 * Bounded, Read-Only & Cached Firestore Sync Helpers for Admin Dashboard.
 * Preserves existing firestore.rules security checks (requires signed-in Admin)
 * and uses query limits + TTL caching so Admin clicks never trigger unbounded scans.
 */

import {
  collection,
  getDocs,
  query,
  limit,
  orderBy,
  where,
  type QueryConstraint,
} from 'firebase/firestore';
import { db, auth } from './firebase';
import { cachedAdminFetch, ADMIN_CACHE_DEFAULT_TTL_MS } from './adminCacheService';
import type { StudentProfile, ParentProfile, PaymentTransaction, EducationBoard } from '../types';

const ADMIN_STUDENTS_CACHE_KEY = 'admin:firestore:students';
const ADMIN_TRANSACTIONS_CACHE_KEY = 'admin:firestore:transactions';
const ADMIN_PARENTS_CACHE_KEY = 'admin:firestore:parents';

function isSignedInAdminUser(): boolean {
  const email = (auth.currentUser?.email || '').trim().toLowerCase();
  return Boolean(auth.currentUser && email === 'ronakvarade2022@gmail.com');
}

export async function fetchBoundedStudentsForAdmin(options?: {
  boardFilter?: 'all' | EducationBoard;
  pageSize?: number;
  forceRefresh?: boolean;
}): Promise<{ students: StudentProfile[]; fromFirestore: boolean }> {
  const boardFilter = options?.boardFilter || 'all';
  const pageSize = Math.min(Math.max(options?.pageSize ?? 500, 100), 2000);
  const cacheKey = `${ADMIN_STUDENTS_CACHE_KEY}:${boardFilter}:${pageSize}`;

  return cachedAdminFetch(
    cacheKey,
    async () => {
      try {
        const studentMap = new Map<string, StudentProfile>();

        // 1. Fetch from local storage first to ensure zero data loss
        try {
          const localRaw = localStorage.getItem('vc_students_list');
          if (localRaw) {
            const localParsed = JSON.parse(localRaw);
            if (Array.isArray(localParsed)) {
              for (const s of localParsed) {
                if (s && s.id) {
                  studentMap.set(s.id, s);
                }
              }
            }
          }
        } catch {}

        // 2. Fetch from Firestore 'students' collection (bounded for 25,000+ scalability)
        try {
          const constraints: QueryConstraint[] = [];
          if (boardFilter !== 'all') {
            constraints.push(where('board', '==', boardFilter));
          }
          constraints.push(limit(pageSize));

          const snap = await getDocs(query(collection(db, 'students'), ...constraints));
          snap.forEach((docSnap) => {
            const data = docSnap.data() as StudentProfile;
            if (data && (data.id || docSnap.id)) {
              const id = data.id || docSnap.id;
              const existing = studentMap.get(id);
              studentMap.set(id, { ...existing, ...data, id });
            }
          });
        } catch (err) {
          console.warn('Firestore students fetch warning:', err);
        }

        // 3. Also check portal_roles (strictly bounded with limit() to prevent 25K+ full-collection scans)
        try {
          const portalSnap = await getDocs(query(collection(db, 'portal_roles'), limit(pageSize)));
          portalSnap.forEach((docSnap) => {
            const roleData = docSnap.data();
            if (roleData && roleData.userId) {
              const userId = roleData.userId;
              const existing = studentMap.get(userId);
              if (existing) {
                existing.accountRole = roleData.role === 'teacher' ? 'teacher' : existing.accountRole;
              }
            }
          });
        } catch {}

        const allStudents = Array.from(studentMap.values());
        return { students: allStudents, fromFirestore: true };
      } catch (err) {
        console.warn('Admin fetch students fallback error:', err);
        // Fallback to local storage list
        try {
          const localRaw = localStorage.getItem('vc_students_list');
          if (localRaw) {
            const localParsed = JSON.parse(localRaw);
            if (Array.isArray(localParsed)) {
              return { students: localParsed, fromFirestore: false };
            }
          }
        } catch {}
        return { students: [], fromFirestore: false };
      }
    },
    {
      ttlMs: ADMIN_CACHE_DEFAULT_TTL_MS,
      forceRefresh: options?.forceRefresh,
    }
  );
}

export async function fetchBoundedTransactionsForAdmin(options?: {
  pageSize?: number;
  forceRefresh?: boolean;
}): Promise<{ transactions: PaymentTransaction[]; fromFirestore: boolean }> {
  const pageSize = Math.min(Math.max(options?.pageSize ?? 150, 20), 500);
  const cacheKey = `${ADMIN_TRANSACTIONS_CACHE_KEY}:${pageSize}`;

  return cachedAdminFetch(
    cacheKey,
    async () => {
      if (!isSignedInAdminUser()) {
        return { transactions: [], fromFirestore: false };
      }

      try {
        const snap = await getDocs(
          query(collection(db, 'transactions'), orderBy('createdAt', 'desc'), limit(pageSize))
        );
        const rows: PaymentTransaction[] = [];
        snap.forEach((docSnap) => {
          const data = docSnap.data() as PaymentTransaction;
          if (data && (data.id || docSnap.id)) {
            rows.push({ ...data, id: data.id || docSnap.id });
          }
        });
        return { transactions: rows, fromFirestore: true };
      } catch {
        try {
          const snap = await getDocs(query(collection(db, 'transactions'), limit(pageSize)));
          const rows: PaymentTransaction[] = [];
          snap.forEach((docSnap) => {
            const data = docSnap.data() as PaymentTransaction;
            if (data && (data.id || docSnap.id)) {
              rows.push({ ...data, id: data.id || docSnap.id });
            }
          });
          return { transactions: rows, fromFirestore: true };
        } catch {
          return { transactions: [], fromFirestore: false };
        }
      }
    },
    {
      ttlMs: ADMIN_CACHE_DEFAULT_TTL_MS,
      forceRefresh: options?.forceRefresh,
    }
  );
}

export async function fetchBoundedParentsForAdmin(options?: {
  pageSize?: number;
  forceRefresh?: boolean;
}): Promise<{ parents: ParentProfile[]; fromFirestore: boolean }> {
  const pageSize = Math.min(Math.max(options?.pageSize ?? 150, 20), 500);
  const cacheKey = `${ADMIN_PARENTS_CACHE_KEY}:${pageSize}`;

  return cachedAdminFetch(
    cacheKey,
    async () => {
      if (!isSignedInAdminUser()) {
        return { parents: [], fromFirestore: false };
      }
      try {
        const snap = await getDocs(query(collection(db, 'parents'), limit(pageSize)));
        const rows: ParentProfile[] = [];
        snap.forEach((docSnap) => {
          const data = docSnap.data() as ParentProfile;
          if (data && (data.id || docSnap.id)) {
            rows.push({ ...data, id: data.id || docSnap.id });
          }
        });
        return { parents: rows, fromFirestore: true };
      } catch {
        return { parents: [], fromFirestore: false };
      }
    },
    {
      ttlMs: ADMIN_CACHE_DEFAULT_TTL_MS,
      forceRefresh: options?.forceRefresh,
    }
  );
}
