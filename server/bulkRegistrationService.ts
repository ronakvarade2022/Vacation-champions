import crypto from 'crypto';
import type { ClassLevel, EducationBoard } from '../src/types';
import type { InstructionMedium } from '../src/types/lessonPlanner';
import {
  getAdminAuth,
  getAdminFirestore,
  isFirebaseAdminConfigured,
  verifyAdminRequest,
  verifyBearerIdToken,
} from '../firebase/admin';
import {
  buildExistingAccountsIndex,
  buildFailedRowsReportBytes,
  buildProcessedRowsReportBytes,
  parseAndValidateBulkExcel,
  type BulkFailedStudentRow,
  type BulkProcessedReportRecord,
  type BulkValidatedStudentRow,
  type ExistingAccountLookupEntry,
} from '../src/utils/bulkRegistrationExcel';
import {
  buildStudentReferralLink,
  generateUniqueStudentReferralCode,
} from '../src/utils/referralCoding';

export type BulkTenantType = 'teacher' | 'school_admin' | 'institute_admin';
export type PortalVerificationStatus = 'PENDING_VERIFICATION' | 'VERIFIED' | 'REJECTED';
export type BulkBatchApprovalStatus = 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED';
export type BulkBatchItemStatus =
  | 'PENDING_APPROVAL'
  | 'NEW_CREATED'
  | 'EXISTING_LINKED'
  | 'FAILED_AT_APPROVAL'
  | 'REJECTED';

export interface BulkPortalEligibility {
  eligible: boolean;
  uid: string;
  email: string;
  role: BulkTenantType | 'student' | 'parent' | 'admin' | 'unknown';
  verificationStatus: PortalVerificationStatus | 'NOT_REGISTERED';
  tenantType?: BulkTenantType;
  tenantId?: string;
  tenantDisplayName?: string;
  displayName?: string;
  reason?: string;
}

export interface BulkBatchRecord {
  id: string;
  ownerUid: string;
  tenantType: BulkTenantType;
  tenantId: string;
  tenantDisplayName: string;
  uploadedByName: string;
  uploadedByEmail: string;
  fileName: string;
  approvalStatus: BulkBatchApprovalStatus;
  totalSheetRows: number;
  validSubmittedCount: number;
  failedValidationCount: number;
  newCreatedCount: number;
  existingLinkedCount: number;
  approvalFailureCount: number;
  hasPasswordColumnIgnored: boolean;
  duplicateSummary: {
    inFileDuplicateEmails: number;
    inFileDuplicateMobiles: number;
    inFileExactPairDuplicates: number;
    existingStudentLinks: number;
    existingAccountConflicts: number;
    portalRoleConflicts: number;
  };
  reviewedByUid?: string;
  reviewedByEmail?: string;
  reviewedAt?: string;
  rejectionReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface BulkBatchItemRecord {
  id: string;
  batchId: string;
  ownerUid: string;
  tenantType: BulkTenantType;
  tenantId: string;
  excelRowNumber: number;
  serialNumber: string;
  studentFullName: string;
  parentName: string;
  email: string;
  mobile: string;
  board: EducationBoard;
  classLevel: ClassLevel;
  medium: InstructionMedium;
  stagedAction: 'NEW_ACCOUNT' | 'LINK_EXISTING';
  itemStatus: BulkBatchItemStatus;
  studentId?: string;
  existingStudentId?: string;
  passwordSetupMode?:
    | 'PENDING_ADMIN_APPROVAL'
    | 'FIRST_LOGIN_SETUP_LINK_READY'
    | 'EXISTING_USER_PASSWORD_PRESERVED';
  errorReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface BulkBatchFailedDocRecord extends BulkFailedStudentRow {
  id: string;
  batchId: string;
  ownerUid: string;
  createdAt: string;
}

export interface BulkStudentLinkRecord {
  id: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  studentMobile: string;
  board: EducationBoard;
  classLevel: ClassLevel;
  medium: InstructionMedium;
  tenantType: BulkTenantType;
  tenantId: string;
  tenantDisplayName: string;
  ownerUid: string;
  batchId: string;
  status: 'ACTIVE' | 'REVOKED';
  linkedAt: string;
  updatedAt: string;
}

export interface BulkStoreAdapter {
  isConfigured(): boolean;
  getDoc(collectionPath: string, docId: string): Promise<Record<string, any> | null>;
  setDoc(
    collectionPath: string,
    docId: string,
    data: Record<string, any>,
    merge?: boolean
  ): Promise<void>;
  queryWhereEquals(
    collectionPath: string,
    field: string,
    value: string | boolean | number,
    maxLimit?: number
  ): Promise<Array<{ id: string; data: Record<string, any> }>>;
  listCollection(
    collectionPath: string,
    maxLimit?: number
  ): Promise<Array<{ id: string; data: Record<string, any> }>>;
}

export interface BulkAuthAdapter {
  isConfigured(): boolean;
  getUserByEmail(email: string): Promise<{ uid: string; email?: string } | null>;
  createUser(params: {
    email: string;
    password: string;
    displayName: string;
    emailVerified?: boolean;
    disabled?: boolean;
  }): Promise<{ uid: string }>;
  generatePasswordResetLink(email: string): Promise<string>;
}

export interface BulkCallerContext {
  uid: string;
  email: string;
  emailVerified: boolean;
  isAdmin: boolean;
}

function sanitizeSafeIdSegment(raw: string): string {
  const clean = String(raw || '')
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .slice(0, 64);
  return clean || 'default';
}

export function buildBulkStudentLinkDocId(
  tenantType: BulkTenantType,
  tenantId: string,
  studentId: string
): string {
  return `lnk_${tenantType}_${sanitizeSafeIdSegment(tenantId)}_${sanitizeSafeIdSegment(studentId)}`.slice(
    0,
    128
  );
}

function isKgClass(classLevel: ClassLevel): boolean {
  return classLevel === 'Nursery' || classLevel === 'LKG' || classLevel === 'UKG';
}

function stripPasswordFieldsFromObject<T extends Record<string, any>>(obj: T): T {
  const clone = JSON.parse(JSON.stringify(obj));
  delete clone.password;
  delete clone.passwordHash;
  delete clone.tempPassword;
  delete clone.resetLink;
  delete clone.oobCode;
  return clone;
}

/**
 * Production Firebase Admin Store + Auth Adapter (active whenever Service Account credentials exist).
 */
export function createFirebaseAdminBulkAdapters(): {
  store: BulkStoreAdapter;
  auth: BulkAuthAdapter;
} {
  const store: BulkStoreAdapter = {
    isConfigured: () => isFirebaseAdminConfigured(),
    async getDoc(collectionPath: string, docId: string) {
      const db = getAdminFirestore();
      if (!db) {
        throw new Error('Firebase Admin Firestore is not configured on this server instance.');
      }
      const snap = await db.collection(collectionPath).doc(docId).get();
      return snap.exists ? (snap.data() as Record<string, any>) : null;
    },
    async setDoc(collectionPath: string, docId: string, data: Record<string, any>, merge = true) {
      const db = getAdminFirestore();
      if (!db) {
        throw new Error('Firebase Admin Firestore is not configured on this server instance.');
      }
      const cleanData = JSON.parse(JSON.stringify(data));
      await db.collection(collectionPath).doc(docId).set(cleanData, { merge });
    },
    async queryWhereEquals(
      collectionPath: string,
      field: string,
      value: string | boolean | number,
      maxLimit = 500
    ) {
      const db = getAdminFirestore();
      if (!db) {
        throw new Error('Firebase Admin Firestore is not configured on this server instance.');
      }
      const snap = await db
        .collection(collectionPath)
        .where(field, '==', value)
        .limit(maxLimit)
        .get();
      return snap.docs.map((d) => ({ id: d.id, data: d.data() as Record<string, any> }));
    },
    async listCollection(collectionPath: string, maxLimit = 1000) {
      const db = getAdminFirestore();
      if (!db) {
        throw new Error('Firebase Admin Firestore is not configured on this server instance.');
      }
      const snap = await db.collection(collectionPath).limit(maxLimit).get();
      return snap.docs.map((d) => ({ id: d.id, data: d.data() as Record<string, any> }));
    },
  };

  const auth: BulkAuthAdapter = {
    isConfigured: () => Boolean(isFirebaseAdminConfigured() && getAdminAuth()),
    async getUserByEmail(email: string) {
      const adminAuth = getAdminAuth();
      if (!adminAuth || !isFirebaseAdminConfigured()) {
        throw new Error('Firebase Admin Auth is not configured on this server instance.');
      }
      try {
        const user = await adminAuth.getUserByEmail(email);
        return { uid: user.uid, email: user.email };
      } catch (err: any) {
        if (err?.code === 'auth/user-not-found') return null;
        throw err;
      }
    },
    async createUser(params) {
      const adminAuth = getAdminAuth();
      if (!adminAuth || !isFirebaseAdminConfigured()) {
        throw new Error('Firebase Admin Auth is not configured on this server instance.');
      }
      const record = await adminAuth.createUser({
        email: params.email,
        password: params.password,
        displayName: params.displayName,
        emailVerified: Boolean(params.emailVerified),
        disabled: Boolean(params.disabled),
      });
      return { uid: record.uid };
    },
    async generatePasswordResetLink(email: string) {
      const adminAuth = getAdminAuth();
      if (!adminAuth || !isFirebaseAdminConfigured()) {
        throw new Error('Firebase Admin Auth is not configured on this server instance.');
      }
      return adminAuth.generatePasswordResetLink(email);
    },
  };

  return { store, auth };
}

/**
 * Verifies HTTP caller identity (Firebase ID token or verified Admin secret).
 */
export async function authenticateBulkCaller(headers: {
  authorization?: string | string[];
  'x-admin-secret'?: string | string[];
}): Promise<{ ok: true; caller: BulkCallerContext } | { ok: false; statusCode: number; error: string }> {
  const adminCheck = await verifyAdminRequest(headers);
  if (adminCheck.authorized) {
    return {
      ok: true,
      caller: {
        uid: adminCheck.uid || 'admin_secret',
        email: adminCheck.email || 'ronakvarade2022@gmail.com',
        emailVerified: true,
        isAdmin: true,
      },
    };
  }

  const tokenCheck = await verifyBearerIdToken(headers.authorization);
  if (!tokenCheck.valid || !tokenCheck.uid) {
    return {
      ok: false,
      statusCode: tokenCheck.statusCode || 401,
      error: tokenCheck.error || 'Authentication required. Please sign in again.',
    };
  }

  return {
    ok: true,
    caller: {
      uid: tokenCheck.uid,
      email: String(tokenCheck.email || '').toLowerCase(),
      emailVerified: Boolean(tokenCheck.emailVerified),
      isAdmin: false,
    },
  };
}

/**
 * Resolves strict server-side portal eligibility:
 * - Approved Teachers (`verificationStatus === 'VERIFIED'`) -> Allowed
 * - Pending/Unapproved Teachers -> Blocked
 * - Verified Schools (`verificationStatus === 'VERIFIED'` & owned institution) -> Allowed
 * - Pending Schools -> Blocked
 * - Verified Institutes (`verificationStatus === 'VERIFIED'` & owned institute) -> Allowed
 * - Pending Institutes -> Blocked
 * - Students & Parents -> Blocked
 */
export async function resolveBulkPortalEligibility(
  caller: BulkCallerContext,
  store: BulkStoreAdapter,
  preferredTenantType?: BulkTenantType
): Promise<BulkPortalEligibility> {
  if (!store.isConfigured()) {
    return {
      eligible: false,
      uid: caller.uid,
      email: caller.email,
      role: caller.isAdmin ? 'admin' : 'unknown',
      verificationStatus: 'NOT_REGISTERED',
      reason: 'Firebase Admin SDK Service Account is required on the server to enforce tenant approvals.',
    };
  }

  const portalDoc = await store.getDoc('portal_roles', caller.uid);
  const studentDoc = await store.getDoc('students', caller.uid);

  const detectedRole =
    (portalDoc?.role as BulkPortalEligibility['role']) ||
    (studentDoc?.accountRole === 'teacher'
      ? 'teacher'
      : studentDoc
      ? 'student'
      : caller.isAdmin
      ? 'admin'
      : 'unknown');

  if (caller.isAdmin && !portalDoc && !studentDoc) {
    const adminTenantType: BulkTenantType = preferredTenantType || 'school_admin';
    return {
      eligible: true,
      uid: caller.uid,
      email: caller.email,
      role: 'admin',
      verificationStatus: 'VERIFIED',
      tenantType: adminTenantType,
      tenantId: `admin_${sanitizeSafeIdSegment(caller.uid)}`,
      tenantDisplayName: 'MyStudyZone Administrator',
      displayName: 'Authorized Administrator',
    };
  }

  if (detectedRole === 'student' || detectedRole === 'parent') {
    return {
      eligible: false,
      uid: caller.uid,
      email: caller.email,
      role: detectedRole,
      verificationStatus: 'VERIFIED',
      reason:
        detectedRole === 'student'
          ? 'Bulk Student Registration is not available in the Student Portal.'
          : 'Bulk Student Registration is not available in the Parent Portal.',
    };
  }

  if (detectedRole === 'teacher') {
    const verificationStatus: PortalVerificationStatus =
      portalDoc?.verificationStatus === 'VERIFIED'
        ? 'VERIFIED'
        : portalDoc?.verificationStatus === 'REJECTED'
        ? 'REJECTED'
        : 'PENDING_VERIFICATION';

    if (verificationStatus !== 'VERIFIED') {
      return {
        eligible: false,
        uid: caller.uid,
        email: caller.email,
        role: 'teacher',
        verificationStatus,
        displayName: String(portalDoc?.displayName || studentDoc?.name || caller.email),
        reason:
          verificationStatus === 'REJECTED'
            ? 'Your Teacher Portal bulk-registration access was rejected by Administrator.'
            : 'Teacher approval pending: Bulk student registration is allowed only after Administrator approval.',
      };
    }

    const displayName = String(portalDoc?.displayName || studentDoc?.name || caller.email);
    return {
      eligible: true,
      uid: caller.uid,
      email: caller.email,
      role: 'teacher',
      verificationStatus: 'VERIFIED',
      tenantType: 'teacher',
      tenantId: caller.uid,
      tenantDisplayName: `${displayName} (Teacher)`,
      displayName,
    };
  }

  if (detectedRole === 'school_admin') {
    const ownedInstitutions = await store.queryWhereEquals('institutions', 'ownerUserId', caller.uid, 5);
    const linkedId = String(portalDoc?.institutionId || '').trim();
    const primaryInst =
      (linkedId ? await store.getDoc('institutions', linkedId) : null) ||
      ownedInstitutions[0]?.data ||
      null;
    const instId = String(primaryInst?.id || linkedId || ownedInstitutions[0]?.id || '').trim();

    const portalStatus = portalDoc?.verificationStatus as PortalVerificationStatus | undefined;
    const instStatus = primaryInst?.verificationStatus as PortalVerificationStatus | undefined;

    const isVerified =
      Boolean(instId) &&
      portalStatus !== 'REJECTED' &&
      instStatus !== 'REJECTED' &&
      (instStatus === 'VERIFIED' || portalStatus === 'VERIFIED') &&
      (!instStatus || instStatus === 'VERIFIED') &&
      (!portalStatus || portalStatus === 'VERIFIED');

    const effectiveStatus: PortalVerificationStatus =
      portalStatus === 'REJECTED' || instStatus === 'REJECTED'
        ? 'REJECTED'
        : isVerified
        ? 'VERIFIED'
        : 'PENDING_VERIFICATION';

    if (!isVerified) {
      return {
        eligible: false,
        uid: caller.uid,
        email: caller.email,
        role: 'school_admin',
        verificationStatus: effectiveStatus,
        tenantType: 'school_admin',
        tenantId: instId || undefined,
        tenantDisplayName: String(primaryInst?.institutionName || portalDoc?.displayName || ''),
        reason:
          effectiveStatus === 'REJECTED'
            ? 'School verification was rejected. Bulk registration is not allowed.'
            : 'Pending School: Bulk registration is allowed only for Verified Schools.',
      };
    }

    const schoolName = String(
      primaryInst?.institutionName || portalDoc?.displayName || 'Verified School'
    );
    return {
      eligible: true,
      uid: caller.uid,
      email: caller.email,
      role: 'school_admin',
      verificationStatus: 'VERIFIED',
      tenantType: 'school_admin',
      tenantId: instId,
      tenantDisplayName: schoolName,
      displayName: String(portalDoc?.displayName || schoolName),
    };
  }

  if (detectedRole === 'institute_admin') {
    const ownedInstitutes = await store.queryWhereEquals(
      'coaching_institutes',
      'ownerUserId',
      caller.uid,
      5
    );
    const linkedId = String(portalDoc?.instituteId || '').trim();
    const primaryInst =
      (linkedId ? await store.getDoc('coaching_institutes', linkedId) : null) ||
      ownedInstitutes[0]?.data ||
      null;
    const instId = String(primaryInst?.id || linkedId || ownedInstitutes[0]?.id || '').trim();

    const portalStatus = portalDoc?.verificationStatus as PortalVerificationStatus | undefined;
    const instStatus = primaryInst?.verificationStatus as PortalVerificationStatus | undefined;

    const isVerified =
      Boolean(instId) &&
      portalStatus !== 'REJECTED' &&
      instStatus !== 'REJECTED' &&
      (instStatus === 'VERIFIED' || portalStatus === 'VERIFIED') &&
      (!instStatus || instStatus === 'VERIFIED') &&
      (!portalStatus || portalStatus === 'VERIFIED');

    const effectiveStatus: PortalVerificationStatus =
      portalStatus === 'REJECTED' || instStatus === 'REJECTED'
        ? 'REJECTED'
        : isVerified
        ? 'VERIFIED'
        : 'PENDING_VERIFICATION';

    if (!isVerified) {
      return {
        eligible: false,
        uid: caller.uid,
        email: caller.email,
        role: 'institute_admin',
        verificationStatus: effectiveStatus,
        tenantType: 'institute_admin',
        tenantId: instId || undefined,
        tenantDisplayName: String(primaryInst?.instituteName || portalDoc?.displayName || ''),
        reason:
          effectiveStatus === 'REJECTED'
            ? 'Institute verification was rejected. Bulk registration is not allowed.'
            : 'Pending Institute: Bulk registration is allowed only for Verified Institutes.',
      };
    }

    const instituteName = String(
      primaryInst?.instituteName || portalDoc?.displayName || 'Verified Institute'
    );
    return {
      eligible: true,
      uid: caller.uid,
      email: caller.email,
      role: 'institute_admin',
      verificationStatus: 'VERIFIED',
      tenantType: 'institute_admin',
      tenantId: instId,
      tenantDisplayName: instituteName,
      displayName: String(portalDoc?.displayName || instituteName),
    };
  }

  return {
    eligible: false,
    uid: caller.uid,
    email: caller.email,
    role: 'unknown',
    verificationStatus: 'NOT_REGISTERED',
    reason: 'Account is not registered as an approved Teacher, Verified School, or Verified Institute.',
  };
}

/**
 * Builds existing account index from live Firestore collections (`/students`, `/portal_roles`, `/parents`)
 * without modifying any existing records.
 */
async function loadLiveAccountsIndex(store: BulkStoreAdapter) {
  const [students, portalRoles, parents] = await Promise.all([
    store.listCollection('students', 5000),
    store.listCollection('portal_roles', 2000),
    store.listCollection('parents', 2000),
  ]);

  const entries: ExistingAccountLookupEntry[] = [];
  const usedReferralCodes: string[] = [];

  for (const s of students) {
    const d = s.data || {};
    if (typeof d.referralCode === 'string' && d.referralCode) {
      usedReferralCodes.push(d.referralCode);
    }
    const email = String(d.email || '').trim().toLowerCase();
    const mobile = String(d.mobile || '').replace(/\D/g, '').slice(-10);
    if (!email && !mobile) continue;
    entries.push({
      uid: String(d.firebaseUid || s.id),
      studentId: s.id,
      name: String(d.name || 'Student'),
      email,
      mobile,
      role: d.accountRole === 'teacher' ? 'teacher' : 'student',
      board: d.board,
      classLevel: d.classLevel,
    });
  }

  for (const p of portalRoles) {
    const d = p.data || {};
    const role = d.role;
    if (role !== 'teacher' && role !== 'parent' && role !== 'school_admin' && role !== 'institute_admin') {
      continue;
    }
    const email = String(d.email || '').trim().toLowerCase();
    const mobile = String(d.mobile || '').replace(/\D/g, '').slice(-10);
    if (!email && !mobile) continue;
    entries.push({
      uid: p.id,
      name: String(d.displayName || 'Portal Account'),
      email,
      mobile,
      role,
    });
  }

  for (const pr of parents) {
    const d = pr.data || {};
    const email = String(d.email || '').trim().toLowerCase();
    const mobile = String(d.mobile || '').replace(/\D/g, '').slice(-10);
    if (!email && !mobile) continue;
    entries.push({
      uid: pr.id,
      name: String(d.name || 'Parent'),
      email,
      mobile,
      role: 'parent',
    });
  }

  return {
    accountsIndex: buildExistingAccountsIndex(entries),
    usedReferralCodes,
  };
}

/**
 * Checks whether an email/mobile pair already sits inside an unreviewed PENDING_APPROVAL batch
 * for the same tenant so teachers do not accidentally queue duplicate pending accounts.
 */
async function loadPendingTenantEmailsAndMobiles(
  store: BulkStoreAdapter,
  ownerUid: string
): Promise<{ pendingEmails: Map<string, string>; pendingMobiles: Map<string, string> }> {
  const pendingEmails = new Map<string, string>();
  const pendingMobiles = new Map<string, string>();

  const batches = await store.queryWhereEquals('bulk_batches', 'ownerUid', ownerUid, 100);
  const pendingBatches = batches.filter((b) => b.data?.approvalStatus === 'PENDING_APPROVAL');

  for (const batch of pendingBatches) {
    const items = await store.listCollection(`bulk_batches/${batch.id}/items`, 1000);
    for (const item of items) {
      if (item.data?.itemStatus !== 'PENDING_APPROVAL') continue;
      const email = String(item.data.email || '').trim().toLowerCase();
      const mobile = String(item.data.mobile || '').replace(/\D/g, '').slice(-10);
      if (email && !pendingEmails.has(email)) pendingEmails.set(email, batch.id);
      if (mobile && !pendingMobiles.has(mobile)) pendingMobiles.set(mobile, batch.id);
    }
  }

  return { pendingEmails, pendingMobiles };
}

/**
 * Stage 1 of Bulk Registration:
 * Validates Excel on server, checks existing accounts & pending batches,
 * stages valid rows as PENDING_APPROVAL (creating ZERO unapproved Auth logins),
 * and persists failed rows for downloadable recovery report.
 */
export async function submitBulkRegistrationUpload(params: {
  caller: BulkCallerContext;
  fileBase64: string;
  fileName?: string;
  preferredTenantType?: BulkTenantType;
  adapters?: { store: BulkStoreAdapter; auth: BulkAuthAdapter };
}): Promise<{
  statusCode: number;
  body: Record<string, any>;
}> {
  const { store } = params.adapters || createFirebaseAdminBulkAdapters();
  if (!store.isConfigured()) {
    return {
      statusCode: 503,
      body: {
        success: false,
        errorCode: 'ADMIN_SDK_UNCONFIGURED',
        error:
          'Firebase Admin SDK Service Account credentials are not configured on this server instance.',
      },
    };
  }

  const eligibility = await resolveBulkPortalEligibility(
    params.caller,
    store,
    params.preferredTenantType
  );
  if (!eligibility.eligible || !eligibility.tenantType || !eligibility.tenantId) {
    return {
      statusCode: 403,
      body: {
        success: false,
        errorCode: 'PORTAL_NOT_ELIGIBLE',
        verificationStatus: eligibility.verificationStatus,
        error: eligibility.reason || 'Your portal account is not verified for bulk registration.',
      },
    };
  }

  const rawBase64 = String(params.fileBase64 || '').trim();
  if (!rawBase64) {
    return {
      statusCode: 400,
      body: { success: false, error: 'Excel file content (fileBase64) is required.' },
    };
  }
  const cleanBase64 = rawBase64.includes('base64,') ? rawBase64.split('base64,').pop()! : rawBase64;
  let fileBytes: Uint8Array;
  try {
    fileBytes = new Uint8Array(Buffer.from(cleanBase64, 'base64'));
  } catch {
    return {
      statusCode: 400,
      body: { success: false, error: 'Invalid base64 Excel payload.' },
    };
  }

  const { accountsIndex } = await loadLiveAccountsIndex(store);
  const parseRes = parseAndValidateBulkExcel(fileBytes, { existingAccounts: accountsIndex });

  if (!parseRes.success) {
    return {
      statusCode: 400,
      body: {
        success: false,
        error: parseRes.fatalError || 'Excel validation failed.',
        hasPasswordColumnIgnored: parseRes.hasPasswordColumnIgnored,
      },
    };
  }

  // Prevent duplicating rows already queued in an unapproved batch for this tenant
  const { pendingEmails, pendingMobiles } = await loadPendingTenantEmailsAndMobiles(
    store,
    params.caller.uid
  );

  const finalValidRows: BulkValidatedStudentRow[] = [];
  const finalFailedRows: BulkFailedStudentRow[] = [...parseRes.failedRows];

  for (const row of parseRes.validRows) {
    const emailPendingBatch = pendingEmails.get(row.email);
    const mobilePendingBatch = pendingMobiles.get(row.mobile);
    if (emailPendingBatch || mobilePendingBatch) {
      const pendingRef = emailPendingBatch || mobilePendingBatch;
      finalFailedRows.push({
        excelRowNumber: row.excelRowNumber,
        serialNumber: row.serialNumber,
        rawStudentFullName: row.studentFullName,
        rawParentName: row.parentName,
        rawEmail: row.email,
        rawMobile: row.mobile,
        rawBoard: row.board,
        rawClassLevel: row.classLevel,
        rawMedium: row.medium,
        errorType: 'EXISTING_CONFLICT',
        errors: [
          `Already queued in pending batch "${pendingRef}" awaiting Administrator approval.`,
        ],
        errorSummary: `Already queued in pending batch "${pendingRef}" awaiting Administrator approval.`,
        fixHint: 'Wait for Administrator review of the pending batch, or remove this duplicate row.',
      });
      continue;
    }
    finalValidRows.push(row);
  }

  const nowIso = new Date().toISOString();
  const batchId = `batch_${Date.now().toString(36)}_${crypto.randomBytes(3).toString('hex')}`;
  const cleanFileName = String(params.fileName || 'bulk_upload.xlsx')
    .replace(/[^a-zA-Z0-9._\-\s]/g, '_')
    .slice(0, 120);

  const batchDoc: BulkBatchRecord = {
    id: batchId,
    ownerUid: params.caller.uid,
    tenantType: eligibility.tenantType,
    tenantId: eligibility.tenantId,
    tenantDisplayName: eligibility.tenantDisplayName || eligibility.displayName || params.caller.email,
    uploadedByName: eligibility.displayName || params.caller.email,
    uploadedByEmail: params.caller.email,
    fileName: cleanFileName,
    approvalStatus: 'PENDING_APPROVAL',
    totalSheetRows: parseRes.totalSheetDataRows,
    validSubmittedCount: finalValidRows.length,
    failedValidationCount: finalFailedRows.length,
    newCreatedCount: 0,
    existingLinkedCount: 0,
    approvalFailureCount: 0,
    hasPasswordColumnIgnored: parseRes.hasPasswordColumnIgnored,
    duplicateSummary: parseRes.duplicateSummary,
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  await store.setDoc('bulk_batches', batchId, batchDoc, false);

  for (let i = 0; i < finalValidRows.length; i++) {
    const row = finalValidRows[i];
    const itemId = `item_${String(i + 1).padStart(4, '0')}`;
    const itemDoc: BulkBatchItemRecord = {
      id: itemId,
      batchId,
      ownerUid: params.caller.uid,
      tenantType: eligibility.tenantType,
      tenantId: eligibility.tenantId,
      excelRowNumber: row.excelRowNumber,
      serialNumber: row.serialNumber,
      studentFullName: row.studentFullName,
      parentName: row.parentName,
      email: row.email,
      mobile: row.mobile,
      board: row.board,
      classLevel: row.classLevel,
      medium: row.medium,
      stagedAction: row.accountAction === 'LINK_EXISTING' ? 'LINK_EXISTING' : 'NEW_ACCOUNT',
      itemStatus: 'PENDING_APPROVAL',
      existingStudentId: row.existingStudentId,
      passwordSetupMode:
        row.accountAction === 'LINK_EXISTING'
          ? 'EXISTING_USER_PASSWORD_PRESERVED'
          : 'PENDING_ADMIN_APPROVAL',
      createdAt: nowIso,
      updatedAt: nowIso,
    };
    await store.setDoc(`bulk_batches/${batchId}/items`, itemId, itemDoc, false);
  }

  for (let i = 0; i < finalFailedRows.length; i++) {
    const fRow = finalFailedRows[i];
    const failId = `fail_${String(i + 1).padStart(4, '0')}`;
    const failDoc: BulkBatchFailedDocRecord = {
      ...fRow,
      id: failId,
      batchId,
      ownerUid: params.caller.uid,
      createdAt: nowIso,
    };
    await store.setDoc(`bulk_batches/${batchId}/failed_rows`, failId, failDoc, false);
  }

  return {
    statusCode: 201,
    body: {
      success: true,
      batch: batchDoc,
      validCount: finalValidRows.length,
      failedCount: finalFailedRows.length,
      failedRows: finalFailedRows,
      hasPasswordColumnIgnored: parseRes.hasPasswordColumnIgnored,
      message:
        finalValidRows.length > 0
          ? `Batch "${batchId}" submitted with ${finalValidRows.length} valid student(s) awaiting Administrator approval (${finalFailedRows.length} failed row(s) flagged). Unapproved accounts do not have login access yet.`
          : `All ${finalFailedRows.length} row(s) failed validation. Download the Failed Rows report, fix errors, and re-upload.`,
    },
  };
}

/**
 * Admin-only action: Approve a PENDING_APPROVAL bulk registration batch.
 * - Creates Auth accounts ONLY upon approval with ephemeral CSPRNG secret (never persisted/returned).
 * - Preserves all existing users & links existing matched students via multi-teacher BulkStudentLinks.
 * - Triggers first-login password setup link generation.
 */
export async function approveBulkRegistrationBatch(params: {
  adminCaller: BulkCallerContext;
  batchId: string;
  adapters?: { store: BulkStoreAdapter; auth: BulkAuthAdapter };
}): Promise<{
  statusCode: number;
  body: Record<string, any>;
}> {
  if (!params.adminCaller.isAdmin) {
    return {
      statusCode: 403,
      body: {
        success: false,
        error: 'Forbidden: Only authorized administrators can approve bulk registrations.',
      },
    };
  }

  const { store, auth } = params.adapters || createFirebaseAdminBulkAdapters();
  if (!store.isConfigured() || !auth.isConfigured()) {
    return {
      statusCode: 503,
      body: {
        success: false,
        error:
          'Firebase Admin SDK credentials (Firestore & Auth) are required to activate student accounts.',
      },
    };
  }

  const cleanBatchId = sanitizeSafeIdSegment(params.batchId);
  const batchData = await store.getDoc('bulk_batches', cleanBatchId);
  if (!batchData) {
    return {
      statusCode: 404,
      body: { success: false, error: `Bulk batch "${cleanBatchId}" not found.` },
    };
  }

  if (batchData.approvalStatus === 'APPROVED') {
    return {
      statusCode: 200,
      body: {
        success: true,
        alreadyApproved: true,
        batch: batchData,
        message: 'Batch is already approved.',
      },
    };
  }

  if (batchData.approvalStatus === 'REJECTED') {
    return {
      statusCode: 409,
      body: {
        success: false,
        error: 'Rejected batches cannot be approved. Please ask the portal owner to re-upload.',
      },
    };
  }

  const itemDocs = await store.listCollection(`bulk_batches/${cleanBatchId}/items`, 1200);
  const { accountsIndex, usedReferralCodes } = await loadLiveAccountsIndex(store);
  const existingFailDocs = await store.listCollection(`bulk_batches/${cleanBatchId}/failed_rows`, 1200);
  let nextFailSeq = existingFailDocs.length;

  const nowIso = new Date().toISOString();
  let newCreatedCount = 0;
  let existingLinkedCount = 0;
  let approvalFailureCount = 0;

  for (const entry of itemDocs) {
    const item = entry.data as BulkBatchItemRecord;
    if (item.itemStatus !== 'PENDING_APPROVAL') continue;

    const cleanEmail = String(item.email || '').trim().toLowerCase();
    const cleanMobile = String(item.mobile || '').replace(/\D/g, '').slice(-10);

    try {
      const emailMatch = accountsIndex.byEmail.get(cleanEmail);
      const mobileMatch = accountsIndex.byMobile.get(cleanMobile);

      // 1. Live collision guard against Portal / Parent accounts
      if ((emailMatch && emailMatch.role !== 'student') || (mobileMatch && mobileMatch.role !== 'student')) {
        const hit = emailMatch && emailMatch.role !== 'student' ? emailMatch : mobileMatch!;
        const errMsg = `Account conflict at approval: "${hit.email || hit.mobile}" belongs to a ${hit.role.replace('_', ' ')} account.`;
        await store.setDoc(
          `bulk_batches/${cleanBatchId}/items`,
          entry.id,
          { itemStatus: 'FAILED_AT_APPROVAL', errorReason: errMsg, updatedAt: nowIso },
          true
        );
        nextFailSeq++;
        await store.setDoc(
          `bulk_batches/${cleanBatchId}/failed_rows`,
          `fail_${String(nextFailSeq).padStart(4, '0')}`,
          {
            id: `fail_${String(nextFailSeq).padStart(4, '0')}`,
            batchId: cleanBatchId,
            ownerUid: batchData.ownerUid,
            excelRowNumber: item.excelRowNumber,
            serialNumber: item.serialNumber,
            rawStudentFullName: item.studentFullName,
            rawParentName: item.parentName,
            rawEmail: cleanEmail,
            rawMobile: cleanMobile,
            rawBoard: item.board,
            rawClassLevel: item.classLevel,
            rawMedium: item.medium,
            errorType: 'PORTAL_ROLE_CONFLICT',
            errors: [errMsg],
            errorSummary: errMsg,
            fixHint: 'Use a separate student Email and Mobile Number.',
            createdAt: nowIso,
          },
          false
        );
        approvalFailureCount++;
        continue;
      }

      // 2. Live Existing Student Match (Email + Mobile belong to exact same existing student -> Link without altering existing profile!)
      const existingSameStudent =
        emailMatch &&
        mobileMatch &&
        (emailMatch.studentId || emailMatch.uid) === (mobileMatch.studentId || mobileMatch.uid)
          ? emailMatch
          : null;

      if (existingSameStudent) {
        const targetStudentId = String(existingSameStudent.studentId || existingSameStudent.uid);
        const linkId = buildBulkStudentLinkDocId(
          batchData.tenantType,
          batchData.tenantId,
          targetStudentId
        );
        const existingLink = await store.getDoc('bulk_student_links', linkId);
        const linkRecord: BulkStudentLinkRecord = {
          id: linkId,
          studentId: targetStudentId,
          studentName: existingSameStudent.name || item.studentFullName,
          studentEmail: cleanEmail,
          studentMobile: cleanMobile,
          board: (existingSameStudent.board || item.board) as EducationBoard,
          classLevel: (existingSameStudent.classLevel || item.classLevel) as ClassLevel,
          medium: item.medium,
          tenantType: batchData.tenantType,
          tenantId: batchData.tenantId,
          tenantDisplayName: batchData.tenantDisplayName,
          ownerUid: batchData.ownerUid,
          batchId: cleanBatchId,
          status: 'ACTIVE',
          linkedAt: String(existingLink?.linkedAt || nowIso),
          updatedAt: nowIso,
        };
        await store.setDoc('bulk_student_links', linkId, linkRecord, true);
        await store.setDoc(
          `bulk_batches/${cleanBatchId}/items`,
          entry.id,
          {
            itemStatus: 'EXISTING_LINKED',
            studentId: targetStudentId,
            existingStudentId: targetStudentId,
            passwordSetupMode: 'EXISTING_USER_PASSWORD_PRESERVED',
            updatedAt: nowIso,
          },
          true
        );
        existingLinkedCount++;
        continue;
      }

      // 3. Partial email OR mobile conflict (do NOT overwrite either existing account)
      if (emailMatch || mobileMatch) {
        const errMsg = emailMatch
          ? `Email "${cleanEmail}" already belongs to "${emailMatch.name}" with a different mobile.`
          : `Mobile "${cleanMobile}" already belongs to "${mobileMatch!.name}" with a different email.`;
        await store.setDoc(
          `bulk_batches/${cleanBatchId}/items`,
          entry.id,
          { itemStatus: 'FAILED_AT_APPROVAL', errorReason: errMsg, updatedAt: nowIso },
          true
        );
        nextFailSeq++;
        await store.setDoc(
          `bulk_batches/${cleanBatchId}/failed_rows`,
          `fail_${String(nextFailSeq).padStart(4, '0')}`,
          {
            id: `fail_${String(nextFailSeq).padStart(4, '0')}`,
            batchId: cleanBatchId,
            ownerUid: batchData.ownerUid,
            excelRowNumber: item.excelRowNumber,
            serialNumber: item.serialNumber,
            rawStudentFullName: item.studentFullName,
            rawParentName: item.parentName,
            rawEmail: cleanEmail,
            rawMobile: cleanMobile,
            rawBoard: item.board,
            rawClassLevel: item.classLevel,
            rawMedium: item.medium,
            errorType: 'EXISTING_CONFLICT',
            errors: [errMsg],
            errorSummary: errMsg,
            fixHint: 'Provide the exact registered Email+Mobile pair or a new student Email+Mobile.',
            createdAt: nowIso,
          },
          false
        );
        approvalFailureCount++;
        continue;
      }

      // 4. Auth collision safety check (never overwrite pre-existing Firebase Auth account)
      const existingAuthUser = await auth.getUserByEmail(cleanEmail);
      if (existingAuthUser) {
        const errMsg = `Firebase Auth account already exists for "${cleanEmail}". Please verify exact registered Mobile Number before linking.`;
        await store.setDoc(
          `bulk_batches/${cleanBatchId}/items`,
          entry.id,
          { itemStatus: 'FAILED_AT_APPROVAL', errorReason: errMsg, updatedAt: nowIso },
          true
        );
        nextFailSeq++;
        await store.setDoc(
          `bulk_batches/${cleanBatchId}/failed_rows`,
          `fail_${String(nextFailSeq).padStart(4, '0')}`,
          {
            id: `fail_${String(nextFailSeq).padStart(4, '0')}`,
            batchId: cleanBatchId,
            ownerUid: batchData.ownerUid,
            excelRowNumber: item.excelRowNumber,
            serialNumber: item.serialNumber,
            rawStudentFullName: item.studentFullName,
            rawParentName: item.parentName,
            rawEmail: cleanEmail,
            rawMobile: cleanMobile,
            rawBoard: item.board,
            rawClassLevel: item.classLevel,
            rawMedium: item.medium,
            errorType: 'EXISTING_CONFLICT',
            errors: [errMsg],
            errorSummary: errMsg,
            fixHint: 'Enter the exact student email + mobile pair or use a fresh email.',
            createdAt: nowIso,
          },
          false
        );
        approvalFailureCount++;
        continue;
      }

      // 5. Create brand-new Firebase Auth student user with ephemeral random CSPRNG secret (NEVER persisted/logged/returned)
      const ephemeralPassword = `${crypto.randomBytes(24).toString('base64url')}Aa1!`;
      const createdAuth = await auth.createUser({
        email: cleanEmail,
        password: ephemeralPassword,
        displayName: item.studentFullName,
        emailVerified: false,
        disabled: false,
      });

      // Trigger first-login password setup link generation cleanly (never exposed in plain-text reports)
      await auth.generatePasswordResetLink(cleanEmail).catch(() => '');

      const newUid = createdAuth.uid;
      const referralCode = generateUniqueStudentReferralCode(
        newUid,
        item.studentFullName,
        usedReferralCodes
      );
      usedReferralCodes.push(referralCode);
      const referralLink = buildStudentReferralLink(referralCode);

      // Write schema-compliant /students/{newUid} doc (never writes passwordHash, isAdmin, or role)
      const newStudentDoc = {
        id: newUid,
        firebaseUid: newUid,
        name: item.studentFullName,
        parentName: item.parentName || item.studentFullName,
        mobile: cleanMobile,
        email: cleanEmail,
        board: item.board,
        educationCategory: isKgClass(item.classLevel) ? 'KG' : 'SCHOOL',
        classLevel: item.classLevel,
        primaryBoard: item.board,
        primaryClassLevel: item.classLevel,
        medium: item.medium,
        parentConsent: true,
        accountRole: 'student',
        plan: 'free',
        points: 100,
        coins: 50,
        level: 1,
        streakDays: 1,
        lastActiveDate: nowIso,
        registeredAt: nowIso,
        avatar: '🌟',
        referralCode,
        referralLink,
        activatedClasses: [],
        activatedClassKeys: [],
        classSubscriptions: {},
        activatedCategoryKeys: [],
        categorySubscriptions: {},
        attemptedQuestionIds: [],
        attemptedPuzzleIds: [],
        completedStoryIds: [],
        classChangeLogs: [],
        isEmailVerified: false,
        isPhoneVerified: false,
      };
      await store.setDoc('students', newUid, newStudentDoc, true);

      await store.setDoc(
        'portal_roles',
        newUid,
        {
          id: newUid,
          role: 'student',
          displayName: item.studentFullName,
          email: cleanEmail,
          mobile: cleanMobile,
          board: item.board,
          classLevel: item.classLevel,
          medium: item.medium,
          createdAt: nowIso,
          updatedAt: nowIso,
        },
        true
      );

      const linkId = buildBulkStudentLinkDocId(batchData.tenantType, batchData.tenantId, newUid);
      const linkRecord: BulkStudentLinkRecord = {
        id: linkId,
        studentId: newUid,
        studentName: item.studentFullName,
        studentEmail: cleanEmail,
        studentMobile: cleanMobile,
        board: item.board,
        classLevel: item.classLevel,
        medium: item.medium,
        tenantType: batchData.tenantType,
        tenantId: batchData.tenantId,
        tenantDisplayName: batchData.tenantDisplayName,
        ownerUid: batchData.ownerUid,
        batchId: cleanBatchId,
        status: 'ACTIVE',
        linkedAt: nowIso,
        updatedAt: nowIso,
      };
      await store.setDoc('bulk_student_links', linkId, linkRecord, true);

      await store.setDoc(
        `bulk_batches/${cleanBatchId}/items`,
        entry.id,
        {
          itemStatus: 'NEW_CREATED',
          studentId: newUid,
          passwordSetupMode: 'FIRST_LOGIN_SETUP_LINK_READY',
          updatedAt: nowIso,
        },
        true
      );

      // Update local index in memory for subsequent rows
      const lookupEntry: ExistingAccountLookupEntry = {
        uid: newUid,
        studentId: newUid,
        name: item.studentFullName,
        email: cleanEmail,
        mobile: cleanMobile,
        role: 'student',
        board: item.board,
        classLevel: item.classLevel,
      };
      accountsIndex.byEmail.set(cleanEmail, lookupEntry);
      accountsIndex.byMobile.set(cleanMobile, lookupEntry);
      newCreatedCount++;
    } catch (err: any) {
      const errMsg = err?.message || 'Provisioning failed during approval.';
      await store.setDoc(
        `bulk_batches/${cleanBatchId}/items`,
        entry.id,
        { itemStatus: 'FAILED_AT_APPROVAL', errorReason: errMsg, updatedAt: nowIso },
        true
      );
      approvalFailureCount++;
    }
  }

  const updatedBatch: BulkBatchRecord = {
    ...(batchData as BulkBatchRecord),
    approvalStatus: 'APPROVED',
    newCreatedCount,
    existingLinkedCount,
    approvalFailureCount,
    failedValidationCount: nextFailSeq,
    reviewedByUid: params.adminCaller.uid,
    reviewedByEmail: params.adminCaller.email,
    reviewedAt: nowIso,
    updatedAt: nowIso,
  };
  await store.setDoc('bulk_batches', cleanBatchId, updatedBatch, true);

  return {
    statusCode: 200,
    body: {
      success: true,
      batch: stripPasswordFieldsFromObject(updatedBatch),
      summary: {
        newCreatedCount,
        existingLinkedCount,
        approvalFailureCount,
      },
      message: `Batch "${cleanBatchId}" approved: ${newCreatedCount} new student(s) created, ${existingLinkedCount} existing student(s) linked, ${approvalFailureCount} failed.`,
    },
  };
}

/**
 * Admin-only action: Reject a PENDING_APPROVAL bulk registration batch.
 * Zero Firebase Auth users or student links are created.
 */
export async function rejectBulkRegistrationBatch(params: {
  adminCaller: BulkCallerContext;
  batchId: string;
  reason: string;
  adapters?: { store: BulkStoreAdapter; auth: BulkAuthAdapter };
}): Promise<{
  statusCode: number;
  body: Record<string, any>;
}> {
  if (!params.adminCaller.isAdmin) {
    return {
      statusCode: 403,
      body: {
        success: false,
        error: 'Forbidden: Only authorized administrators can reject bulk registrations.',
      },
    };
  }

  const cleanReason = String(params.reason || '').trim();
  if (cleanReason.length < 5) {
    return {
      statusCode: 400,
      body: { success: false, error: 'Rejection reason (minimum 5 characters) is required.' },
    };
  }

  const { store } = params.adapters || createFirebaseAdminBulkAdapters();
  if (!store.isConfigured()) {
    return {
      statusCode: 503,
      body: { success: false, error: 'Firebase Admin SDK is not configured on this server.' },
    };
  }

  const cleanBatchId = sanitizeSafeIdSegment(params.batchId);
  const batchData = await store.getDoc('bulk_batches', cleanBatchId);
  if (!batchData) {
    return { statusCode: 404, body: { success: false, error: `Batch "${cleanBatchId}" not found.` } };
  }
  if (batchData.approvalStatus === 'APPROVED') {
    return {
      statusCode: 409,
      body: { success: false, error: 'Already approved batches cannot be rejected.' },
    };
  }

  const nowIso = new Date().toISOString();
  const itemDocs = await store.listCollection(`bulk_batches/${cleanBatchId}/items`, 1200);
  for (const entry of itemDocs) {
    if (entry.data?.itemStatus === 'PENDING_APPROVAL') {
      await store.setDoc(
        `bulk_batches/${cleanBatchId}/items`,
        entry.id,
        { itemStatus: 'REJECTED', errorReason: cleanReason, updatedAt: nowIso },
        true
      );
    }
  }

  const updatedBatch: BulkBatchRecord = {
    ...(batchData as BulkBatchRecord),
    approvalStatus: 'REJECTED',
    rejectionReason: cleanReason,
    reviewedByUid: params.adminCaller.uid,
    reviewedByEmail: params.adminCaller.email,
    reviewedAt: nowIso,
    updatedAt: nowIso,
  };
  await store.setDoc('bulk_batches', cleanBatchId, updatedBatch, true);

  return {
    statusCode: 200,
    body: {
      success: true,
      batch: stripPasswordFieldsFromObject(updatedBatch),
      message: `Batch "${cleanBatchId}" rejected. No student accounts or logins were created.`,
    },
  };
}

/**
 * Admin-only action: Approve or reject Teacher / School / Institute eligibility for bulk registration.
 */
export async function updatePortalBulkEligibilityByAdmin(params: {
  adminCaller: BulkCallerContext;
  targetUid: string;
  targetRole: BulkTenantType;
  decision: 'VERIFIED' | 'REJECTED';
  institutionOrInstituteId?: string;
  adapters?: { store: BulkStoreAdapter; auth: BulkAuthAdapter };
}): Promise<{
  statusCode: number;
  body: Record<string, any>;
}> {
  if (!params.adminCaller.isAdmin) {
    return {
      statusCode: 403,
      body: {
        success: false,
        error: 'Forbidden: Only authorized administrators can verify Teachers, Schools, or Institutes.',
      },
    };
  }

  const { store } = params.adapters || createFirebaseAdminBulkAdapters();
  if (!store.isConfigured()) {
    return {
      statusCode: 503,
      body: { success: false, error: 'Firebase Admin SDK is not configured on this server.' },
    };
  }

  const cleanTargetUid = sanitizeSafeIdSegment(params.targetUid);
  const nowIso = new Date().toISOString();

  const existingRole = await store.getDoc('portal_roles', cleanTargetUid);
  const existingStudent = await store.getDoc('students', cleanTargetUid);

  if (!existingRole && !existingStudent) {
    return {
      statusCode: 404,
      body: { success: false, error: `Target user "${cleanTargetUid}" not found.` },
    };
  }

  if (existingRole) {
    await store.setDoc(
      'portal_roles',
      cleanTargetUid,
      {
        verificationStatus: params.decision,
        updatedAt: nowIso,
      },
      true
    );
  } else if (existingStudent && params.targetRole === 'teacher') {
    // Seed additive /portal_roles doc for legacy Teacher without altering /students/{uid}
    await store.setDoc(
      'portal_roles',
      cleanTargetUid,
      {
        id: cleanTargetUid,
        role: 'teacher',
        displayName: String(existingStudent.name || 'Teacher'),
        email: String(existingStudent.email || '').toLowerCase(),
        mobile: String(existingStudent.mobile || '').replace(/\D/g, '').slice(-10),
        verificationStatus: params.decision,
        createdAt: String(existingStudent.registeredAt || nowIso),
        updatedAt: nowIso,
      },
      true
    );
  }

  if (params.targetRole === 'school_admin') {
    const instId =
      sanitizeSafeIdSegment(params.institutionOrInstituteId || existingRole?.institutionId || '');
    if (instId && instId !== 'default') {
      await store.setDoc(
        'institutions',
        instId,
        { verificationStatus: params.decision, updatedAt: nowIso },
        true
      );
    } else {
      const owned = await store.queryWhereEquals('institutions', 'ownerUserId', cleanTargetUid, 5);
      for (const item of owned) {
        await store.setDoc(
          'institutions',
          item.id,
          { verificationStatus: params.decision, updatedAt: nowIso },
          true
        );
      }
    }
  }

  if (params.targetRole === 'institute_admin') {
    const instId =
      sanitizeSafeIdSegment(params.institutionOrInstituteId || existingRole?.instituteId || '');
    if (instId && instId !== 'default') {
      await store.setDoc(
        'coaching_institutes',
        instId,
        { verificationStatus: params.decision, updatedAt: nowIso },
        true
      );
    } else {
      const owned = await store.queryWhereEquals(
        'coaching_institutes',
        'ownerUserId',
        cleanTargetUid,
        5
      );
      for (const item of owned) {
        await store.setDoc(
          'coaching_institutes',
          item.id,
          { verificationStatus: params.decision, updatedAt: nowIso },
          true
        );
      }
    }
  }

  return {
    statusCode: 200,
    body: {
      success: true,
      targetUid: cleanTargetUid,
      targetRole: params.targetRole,
      verificationStatus: params.decision,
      message: `${params.targetRole.replace('_', ' ')} (${cleanTargetUid}) updated to ${params.decision}.`,
    },
  };
}

/**
 * Tenant-isolated query: lists ONLY batches owned by caller.uid (or all batches if Admin).
 */
export async function listBulkBatchesForCaller(params: {
  caller: BulkCallerContext;
  adapters?: { store: BulkStoreAdapter; auth: BulkAuthAdapter };
}): Promise<{ statusCode: number; body: Record<string, any> }> {
  const { store } = params.adapters || createFirebaseAdminBulkAdapters();
  if (!store.isConfigured()) {
    return {
      statusCode: 503,
      body: { success: false, error: 'Firebase Admin SDK is not configured on this server.' },
    };
  }

  const rows = params.caller.isAdmin
    ? await store.listCollection('bulk_batches', 200)
    : await store.queryWhereEquals('bulk_batches', 'ownerUid', params.caller.uid, 100);

  const batches = rows
    .map((r) => stripPasswordFieldsFromObject(r.data as BulkBatchRecord))
    .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));

  return {
    statusCode: 200,
    body: {
      success: true,
      batches,
    },
  };
}

/**
 * Tenant-isolated batch detail & Excel report fetch (blocks cross-teacher / cross-tenant access with 403).
 */
export async function getBulkBatchDetailsOrReport(params: {
  caller: BulkCallerContext;
  batchId: string;
  reportType?: 'processed' | 'failed';
  adapters?: { store: BulkStoreAdapter; auth: BulkAuthAdapter };
}): Promise<{
  statusCode: number;
  body?: Record<string, any>;
  xlsxBytes?: Uint8Array;
  xlsxFilename?: string;
}> {
  const { store } = params.adapters || createFirebaseAdminBulkAdapters();
  if (!store.isConfigured()) {
    return {
      statusCode: 503,
      body: { success: false, error: 'Firebase Admin SDK is not configured on this server.' },
    };
  }

  const cleanBatchId = sanitizeSafeIdSegment(params.batchId);
  const batchData = await store.getDoc('bulk_batches', cleanBatchId);
  if (!batchData) {
    return { statusCode: 404, body: { success: false, error: `Batch "${cleanBatchId}" not found.` } };
  }

  if (!params.caller.isAdmin && batchData.ownerUid !== params.caller.uid) {
    return {
      statusCode: 403,
      body: {
        success: false,
        error: 'Forbidden: You do not have permission to access another teacher or organization batch.',
      },
    };
  }

  const [itemDocs, failedDocs] = await Promise.all([
    store.listCollection(`bulk_batches/${cleanBatchId}/items`, 1200),
    store.listCollection(`bulk_batches/${cleanBatchId}/failed_rows`, 1200),
  ]);

  const items = itemDocs
    .map((d) => stripPasswordFieldsFromObject(d.data as BulkBatchItemRecord))
    .sort((a, b) => a.excelRowNumber - b.excelRowNumber);

  const failedRows = failedDocs
    .map((d) => stripPasswordFieldsFromObject(d.data as BulkBatchFailedDocRecord))
    .sort((a, b) => a.excelRowNumber - b.excelRowNumber);

  if (params.reportType === 'processed') {
    const processedRecords: BulkProcessedReportRecord[] = items
      .filter((it) => it.itemStatus === 'NEW_CREATED' || it.itemStatus === 'EXISTING_LINKED' || it.itemStatus === 'PENDING_APPROVAL')
      .map((it) => ({
        excelRowNumber: it.excelRowNumber,
        serialNumber: it.serialNumber,
        studentId: it.studentId || it.existingStudentId || 'Pending Admin Approval',
        studentFullName: it.studentFullName,
        parentName: it.parentName,
        email: it.email,
        mobile: it.mobile,
        board: it.board,
        classLevel: it.classLevel,
        medium: it.medium,
        registrationStatus:
          it.itemStatus === 'NEW_CREATED'
            ? 'NEW_CREATED'
            : it.itemStatus === 'EXISTING_LINKED'
            ? 'EXISTING_LINKED'
            : 'VALID_READY',
        passwordSetup:
          it.itemStatus === 'EXISTING_LINKED'
            ? 'Existing account password preserved'
            : it.itemStatus === 'NEW_CREATED'
            ? 'Set via First-Login / Password Setup Link'
            : 'Awaiting Admin Approval',
        remarks:
          it.itemStatus === 'PENDING_APPROVAL'
            ? 'Pending Admin approval (no login access yet)'
            : it.itemStatus === 'EXISTING_LINKED'
            ? 'Existing student safely linked'
            : 'Created & activated',
      }));
    const bytes = buildProcessedRowsReportBytes(processedRecords, {
      batchId: cleanBatchId,
      portalLabel: String(batchData.tenantType || ''),
      uploadedByName: String(batchData.uploadedByName || ''),
      uploadedByEmail: String(batchData.uploadedByEmail || ''),
      institutionOrInstituteName: String(batchData.tenantDisplayName || ''),
    });
    return {
      statusCode: 200,
      xlsxBytes: bytes,
      xlsxFilename: `MyStudyZone_Processed_${cleanBatchId}.xlsx`,
    };
  }

  if (params.reportType === 'failed') {
    const allFailed: BulkFailedStudentRow[] = [
      ...failedRows,
      ...items
        .filter((it) => it.itemStatus === 'FAILED_AT_APPROVAL' || it.itemStatus === 'REJECTED')
        .map((it) => ({
          excelRowNumber: it.excelRowNumber,
          serialNumber: it.serialNumber,
          rawStudentFullName: it.studentFullName,
          rawParentName: it.parentName,
          rawEmail: it.email,
          rawMobile: it.mobile,
          rawBoard: it.board,
          rawClassLevel: it.classLevel,
          rawMedium: it.medium,
          errorType: 'EXISTING_CONFLICT' as const,
          errors: [it.errorReason || 'Failed during approval'],
          errorSummary: it.errorReason || 'Failed during approval',
          fixHint: 'Fix highlighted fields and re-upload.',
        })),
    ];

    const bytes = buildFailedRowsReportBytes(allFailed, {
      batchId: cleanBatchId,
      portalLabel: String(batchData.tenantType || ''),
      uploadedByName: String(batchData.uploadedByName || ''),
      uploadedByEmail: String(batchData.uploadedByEmail || ''),
      institutionOrInstituteName: String(batchData.tenantDisplayName || ''),
    });
    return {
      statusCode: 200,
      xlsxBytes: bytes,
      xlsxFilename: `MyStudyZone_Failed_${cleanBatchId}.xlsx`,
    };
  }

  return {
    statusCode: 200,
    body: {
      success: true,
      batch: stripPasswordFieldsFromObject(batchData),
      items,
      failedRows,
    },
  };
}

/**
 * Tenant-isolated linked students directory:
 * Returns ONLY students linked to caller.uid via /bulk_student_links.
 * Supports multiple teachers linking the exact same student independently without cross-teacher leakage.
 */
export async function listLinkedStudentsForCaller(params: {
  caller: BulkCallerContext;
  adapters?: { store: BulkStoreAdapter; auth: BulkAuthAdapter };
}): Promise<{ statusCode: number; body: Record<string, any> }> {
  const { store } = params.adapters || createFirebaseAdminBulkAdapters();
  if (!store.isConfigured()) {
    return {
      statusCode: 503,
      body: { success: false, error: 'Firebase Admin SDK is not configured on this server.' },
    };
  }

  const rows = params.caller.isAdmin
    ? await store.listCollection('bulk_student_links', 1000)
    : await store.queryWhereEquals('bulk_student_links', 'ownerUid', params.caller.uid, 1000);

  const links = rows
    .map((r) => stripPasswordFieldsFromObject(r.data as BulkStudentLinkRecord))
    .filter((l) => l.status !== 'REVOKED');

  return {
    statusCode: 200,
    body: {
      success: true,
      students: links,
      totalCount: links.length,
    },
  };
}

/**
 * Admin-only overview of Teachers, Schools, Institutes & Bulk Batches awaiting or past approval.
 */
export async function getAdminBulkOverview(params: {
  adminCaller: BulkCallerContext;
  adapters?: { store: BulkStoreAdapter; auth: BulkAuthAdapter };
}): Promise<{ statusCode: number; body: Record<string, any> }> {
  if (!params.adminCaller.isAdmin) {
    return {
      statusCode: 403,
      body: { success: false, error: 'Administrator privileges required.' },
    };
  }

  const { store } = params.adapters || createFirebaseAdminBulkAdapters();
  if (!store.isConfigured()) {
    return {
      statusCode: 503,
      body: { success: false, error: 'Firebase Admin SDK is not configured on this server.' },
    };
  }

  const [portalRoles, institutions, institutes, batches] = await Promise.all([
    store.listCollection('portal_roles', 1000),
    store.listCollection('institutions', 500),
    store.listCollection('coaching_institutes', 500),
    store.listCollection('bulk_batches', 500),
  ]);

  const teachers = portalRoles
    .filter((p) => p.data?.role === 'teacher')
    .map((p) => ({
      uid: p.id,
      name: String(p.data?.displayName || ''),
      email: String(p.data?.email || ''),
      mobile: String(p.data?.mobile || ''),
      verificationStatus: (p.data?.verificationStatus || 'PENDING_VERIFICATION') as PortalVerificationStatus,
      createdAt: String(p.data?.createdAt || ''),
    }));

  const schools = institutions.map((s) => ({
    id: s.id,
    ownerUserId: String(s.data?.ownerUserId || ''),
    name: String(s.data?.institutionName || ''),
    city: String(s.data?.city || ''),
    verificationStatus: (s.data?.verificationStatus || 'PENDING_VERIFICATION') as PortalVerificationStatus,
    createdAt: String(s.data?.createdAt || ''),
  }));

  const coachingInstitutes = institutes.map((c) => ({
    id: c.id,
    ownerUserId: String(c.data?.ownerUserId || ''),
    name: String(c.data?.instituteName || ''),
    city: String(c.data?.city || ''),
    verificationStatus: (c.data?.verificationStatus || 'PENDING_VERIFICATION') as PortalVerificationStatus,
    createdAt: String(c.data?.createdAt || ''),
  }));

  const sortedBatches = batches
    .map((b) => stripPasswordFieldsFromObject(b.data as BulkBatchRecord))
    .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));

  return {
    statusCode: 200,
    body: {
      success: true,
      teachers,
      schools,
      institutes: coachingInstitutes,
      batches: sortedBatches,
    },
  };
}

