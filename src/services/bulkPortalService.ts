import { auth } from './firebase';
import { getLocalSessionHeaders, notifyIfSessionInvalidatedResponse } from './deviceSessionService';
import type { ClassLevel, EducationBoard } from '../types';
import type { InstructionMedium } from '../types/lessonPlanner';
import type { CategoryId, PlanCatalogItem, PlanSkuId } from '../data/planCatalog';

export type BulkTenantType = 'teacher' | 'school_admin' | 'institute_admin';
export type PortalVerificationStatus = 'PENDING_VERIFICATION' | 'VERIFIED' | 'REJECTED';
export type BulkBatchApprovalStatus = 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED';

export interface BulkPortalEligibilityResponse {
  success: boolean;
  eligibility?: {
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
  };
  error?: string;
}

export interface BulkBatchSummary {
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
  rejectionReason?: string;
  reviewedByEmail?: string;
  reviewedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface BulkBatchItemDetail {
  id: string;
  batchId: string;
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
  itemStatus:
    | 'PENDING_APPROVAL'
    | 'NEW_CREATED'
    | 'EXISTING_LINKED'
    | 'FAILED_AT_APPROVAL'
    | 'REJECTED';
  studentId?: string;
  existingStudentId?: string;
  passwordSetupMode?:
    | 'PENDING_ADMIN_APPROVAL'
    | 'FIRST_LOGIN_SETUP_LINK_READY'
    | 'EXISTING_USER_PASSWORD_PRESERVED';
  errorReason?: string;
}

export interface BulkBatchFailedRowDetail {
  id?: string;
  excelRowNumber: number;
  serialNumber: string;
  rawStudentFullName: string;
  rawParentName: string;
  rawEmail: string;
  rawMobile: string;
  rawBoard: string;
  rawClassLevel: string;
  rawMedium: string;
  errorType: string;
  errors: string[];
  errorSummary: string;
  fixHint: string;
}

export interface BulkLinkedStudent {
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

export interface BulkSubscriptionSelectionInput {
  studentId: string;
  planSku: PlanSkuId;
  selectedBoard?: EducationBoard;
  selectedClass?: ClassLevel;
}

export interface BulkQuotedLineItem {
  id: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  studentMobile: string;
  planSku: PlanSkuId;
  planTitle: string;
  requiresBoardClass: boolean;
  selectedBoard: EducationBoard;
  selectedClass: string;
  boardClassKey: string;
  unlockedCategories: CategoryId[];
  validityDays: number;
  validityLabel: string;
  amountInr: number;
  amountPaise: number;
  activationMode: 'NEW_ACTIVATION' | 'EXTEND_EXISTING';
  existingExpiresAt?: string;
  projectedStartDate?: string;
  projectedExpiryDate?: string;
}

export interface BulkSubscriptionQuoteResult {
  tenantType: BulkTenantType;
  tenantId: string;
  tenantDisplayName: string;
  ownerUid: string;
  items: BulkQuotedLineItem[];
  uniqueStudentCount: number;
  lineItemCount: number;
  totalAmountInr: number;
  totalAmountPaise: number;
  currency: 'INR';
  deduplicatedCount: number;
  skuBreakdown: Array<{
    planSku: PlanSkuId;
    planTitle: string;
    quantity: number;
    unitAmountInr: number;
    subtotalInr: number;
  }>;
}

export interface BulkSubscriptionOrderRecord {
  id: string;
  ownerUid: string;
  tenantType: BulkTenantType;
  tenantId: string;
  tenantDisplayName: string;
  buyerName: string;
  buyerEmail: string;
  razorpayOrderId: string;
  receiptNumber: string;
  idempotencyKey?: string;
  supersededByOrderId?: string;
  retryFromBulkOrderId?: string;
  status: 'CREATED' | 'ACTIVATED' | 'FAILED' | 'CANCELLED' | 'SUPERSEDED';
  lineItemCount: number;
  uniqueStudentCount: number;
  totalAmountInr: number;
  totalAmountPaise: number;
  currency: 'INR';
  mode: 'LIVE' | 'TEST';
  paymentId?: string;
  paymentMethod?: string;
  failureReason?: string;
  activatedCount: number;
  createdAt: string;
  updatedAt: string;
  verifiedAt?: string;
}

export interface BulkSubscriptionOrderItemRecord extends BulkQuotedLineItem {
  bulkOrderId: string;
  ownerUid: string;
  tenantId: string;
  status: 'PENDING' | 'ACTIVATED' | 'FAILED' | 'CANCELLED';
  activatedStartDate?: string;
  activatedExpiryDate?: string;
  transactionId?: string;
  paymentId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AdminBulkOverviewPayload {
  success: boolean;
  teachers: Array<{
    uid: string;
    name: string;
    email: string;
    mobile: string;
    verificationStatus: PortalVerificationStatus;
    createdAt: string;
  }>;
  schools: Array<{
    id: string;
    ownerUserId: string;
    name: string;
    city: string;
    verificationStatus: PortalVerificationStatus;
    createdAt: string;
  }>;
  institutes: Array<{
    id: string;
    ownerUserId: string;
    name: string;
    city: string;
    verificationStatus: PortalVerificationStatus;
    createdAt: string;
  }>;
  batches: BulkBatchSummary[];
  error?: string;
}

function getApiBaseCandidates(): string[] {
  return ['/api', '/.netlify/functions/api'];
}

export async function getBulkAuthHeaders(): Promise<Record<string, string>> {
  const headers: Record<string, string> = {
    ...getLocalSessionHeaders(),
  };
  try {
    const user = auth.currentUser;
    if (user) {
      const token = await user.getIdToken();
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
    }
  } catch {
    // Allow backend fail-closed 401 when token unavailable
  }
  return headers;
}

async function fetchWithTimeout(
  url: string,
  options: RequestInit = {},
  timeoutMs = 20000
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      ...options,
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timer);
  }
}

async function bulkJsonRequest<T extends { success?: boolean; error?: string }>(
  subPath: string,
  options: RequestInit = {},
  timeoutMs = 20000
): Promise<T & { httpStatus: number }> {
  const authHeaders = await getBulkAuthHeaders();
  const mergedHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
    ...authHeaders,
    ...((options.headers as Record<string, string>) || {}),
  };

  let lastErr: Error | null = null;
  for (const base of getApiBaseCandidates()) {
    try {
      const res = await fetchWithTimeout(
        `${base}${subPath}`,
        { ...options, headers: mergedHeaders },
        timeoutMs
      );
      const ct = (res.headers.get('content-type') || '').toLowerCase();
      if (!ct.includes('application/json') && res.status === 404) {
        continue;
      }
      const data = (await res.json().catch(() => ({}))) as T;
      notifyIfSessionInvalidatedResponse(res.status, data as { code?: string; error?: string; message?: string });
      return {
        ...data,
        httpStatus: res.status,
      };
    } catch (err: any) {
      lastErr = err instanceof Error ? err : new Error(String(err));
    }
  }

  return {
    success: false,
    error: lastErr?.message || 'Unable to connect to bulk registration server.',
    httpStatus: 0,
  } as T & { httpStatus: number };
}

export async function fetchBulkEligibility(
  preferredTenantType?: BulkTenantType
): Promise<BulkPortalEligibilityResponse & { httpStatus: number }> {
  const qs = preferredTenantType
    ? `?preferredTenantType=${encodeURIComponent(preferredTenantType)}`
    : '';
  return bulkJsonRequest<BulkPortalEligibilityResponse>(`/bulk/eligibility${qs}`, {
    method: 'GET',
  });
}

export async function uploadBulkRegistrationExcel(params: {
  fileBase64: string;
  fileName: string;
  preferredTenantType: BulkTenantType;
}): Promise<{
  success: boolean;
  httpStatus: number;
  batch?: BulkBatchSummary;
  validCount?: number;
  failedCount?: number;
  failedRows?: BulkBatchFailedRowDetail[];
  hasPasswordColumnIgnored?: boolean;
  message?: string;
  error?: string;
}> {
  return bulkJsonRequest('/bulk/register-students', {
    method: 'POST',
    body: JSON.stringify(params),
  }, 35000);
}

export async function fetchBulkBatches(): Promise<{
  success: boolean;
  httpStatus: number;
  batches?: BulkBatchSummary[];
  error?: string;
}> {
  return bulkJsonRequest('/bulk/batches', { method: 'GET' });
}

export async function fetchBulkBatchDetail(batchId: string): Promise<{
  success: boolean;
  httpStatus: number;
  batch?: BulkBatchSummary;
  items?: BulkBatchItemDetail[];
  failedRows?: BulkBatchFailedRowDetail[];
  error?: string;
}> {
  return bulkJsonRequest(`/bulk/batches/${encodeURIComponent(batchId)}`, {
    method: 'GET',
  });
}

export async function downloadBulkBatchReportXlsx(
  batchId: string,
  reportType: 'processed' | 'failed'
): Promise<{ success: boolean; error?: string }> {
  const authHeaders = await getBulkAuthHeaders();
  const subPath = `/bulk/batches/${encodeURIComponent(batchId)}/report?type=${reportType}`;

  for (const base of getApiBaseCandidates()) {
    try {
      const res = await fetchWithTimeout(`${base}${subPath}`, {
        method: 'GET',
        headers: authHeaders,
      });
      const ct = (res.headers.get('content-type') || '').toLowerCase();
      if (!res.ok) {
        if (res.status === 404 && ct.includes('text/html')) continue;
        const errPayload = await res.json().catch(() => ({}));
        return {
          success: false,
          error: errPayload?.error || `Unable to download ${reportType} Excel report.`,
        };
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download =
        reportType === 'failed'
          ? `MyStudyZone_Failed_${batchId}.xlsx`
          : `MyStudyZone_Processed_${batchId}.xlsx`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      return { success: true };
    } catch {
      // try next base
    }
  }
  return { success: false, error: 'Failed to download Excel report from server.' };
}

export async function fetchLinkedBulkStudents(): Promise<{
  success: boolean;
  httpStatus: number;
  students?: BulkLinkedStudent[];
  totalCount?: number;
  error?: string;
}> {
  return bulkJsonRequest('/bulk/students', { method: 'GET' });
}

export async function fetchBulkPlansCatalog(): Promise<{
  success: boolean;
  httpStatus: number;
  plans?: PlanCatalogItem[];
  catalogBySku?: Record<string, PlanCatalogItem>;
  error?: string;
}> {
  return bulkJsonRequest('/bulk/subscriptions/plans', { method: 'GET' });
}

export async function calculateBulkSubscriptionQuote(params: {
  selections: BulkSubscriptionSelectionInput[];
  preferredTenantType: BulkTenantType;
}): Promise<{
  success: boolean;
  httpStatus: number;
  quote?: BulkSubscriptionQuoteResult;
  error?: string;
}> {
  return bulkJsonRequest('/bulk/subscriptions/quote', {
    method: 'POST',
    body: JSON.stringify(params),
  });
}

export async function createBulkSubscriptionOrder(params: {
  selections: BulkSubscriptionSelectionInput[];
  idempotencyKey: string;
  retryFromBulkOrderId?: string;
  preferredTenantType: BulkTenantType;
}): Promise<{
  success: boolean;
  httpStatus: number;
  reusedExistingOrder?: boolean;
  bulkOrderId?: string;
  razorpayOrderId?: string;
  orderId?: string;
  amount?: number;
  amountRupees?: number;
  currency?: 'INR';
  keyId?: string;
  receiptNumber?: string;
  mode?: 'LIVE' | 'TEST';
  order?: BulkSubscriptionOrderRecord;
  items?: BulkSubscriptionOrderItemRecord[];
  quote?: BulkSubscriptionQuoteResult;
  errorCode?: string;
  error?: string;
}> {
  return bulkJsonRequest('/bulk/subscriptions/create-order', {
    method: 'POST',
    body: JSON.stringify(params),
  });
}

export async function verifyBulkSubscriptionPayment(params: {
  bulkOrderId: string;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
  paymentMethod?: string;
}): Promise<{
  success: boolean;
  httpStatus: number;
  alreadyProcessed?: boolean;
  bulkOrderId?: string;
  paymentId?: string;
  order?: BulkSubscriptionOrderRecord;
  items?: BulkSubscriptionOrderItemRecord[];
  message?: string;
  errorCode?: string;
  error?: string;
}> {
  return bulkJsonRequest('/bulk/subscriptions/verify-payment', {
    method: 'POST',
    body: JSON.stringify(params),
  });
}

export async function reportBulkSubscriptionPaymentFailure(params: {
  bulkOrderId?: string;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  outcome: 'FAILED' | 'CANCELLED';
  reason?: string;
}): Promise<{
  success: boolean;
  httpStatus: number;
  status?: string;
  error?: string;
}> {
  return bulkJsonRequest('/bulk/subscriptions/payment-failed', {
    method: 'POST',
    body: JSON.stringify(params),
  });
}

export async function fetchBulkSubscriptionOrders(): Promise<{
  success: boolean;
  httpStatus: number;
  orders?: BulkSubscriptionOrderRecord[];
  error?: string;
}> {
  return bulkJsonRequest('/bulk/subscriptions/orders', { method: 'GET' });
}

export async function fetchBulkSubscriptionOrderDetail(bulkOrderId: string): Promise<{
  success: boolean;
  httpStatus: number;
  order?: BulkSubscriptionOrderRecord;
  items?: BulkSubscriptionOrderItemRecord[];
  error?: string;
}> {
  return bulkJsonRequest(
    `/bulk/subscriptions/orders/${encodeURIComponent(bulkOrderId)}`,
    { method: 'GET' }
  );
}

// Admin bulk governance API wrappers
export async function fetchAdminBulkOverview(): Promise<
  AdminBulkOverviewPayload & { httpStatus: number }
> {
  return bulkJsonRequest<AdminBulkOverviewPayload>('/admin/bulk/overview', {
    method: 'GET',
  });
}

export async function updateAdminPortalEligibility(params: {
  targetUid: string;
  targetRole: BulkTenantType;
  decision: 'VERIFIED' | 'REJECTED';
  institutionOrInstituteId?: string;
}): Promise<{
  success: boolean;
  httpStatus: number;
  message?: string;
  error?: string;
}> {
  return bulkJsonRequest('/admin/bulk/portal-eligibility', {
    method: 'POST',
    body: JSON.stringify(params),
  });
}

export async function approveAdminBulkBatch(batchId: string): Promise<{
  success: boolean;
  httpStatus: number;
  alreadyApproved?: boolean;
  batch?: BulkBatchSummary;
  message?: string;
  error?: string;
}> {
  return bulkJsonRequest(`/admin/bulk/batches/${encodeURIComponent(batchId)}/approve`, {
    method: 'POST',
    body: JSON.stringify({}),
  }, 45000);
}

export async function rejectAdminBulkBatch(
  batchId: string,
  reason: string
): Promise<{
  success: boolean;
  httpStatus: number;
  batch?: BulkBatchSummary;
  message?: string;
  error?: string;
}> {
  return bulkJsonRequest(`/admin/bulk/batches/${encodeURIComponent(batchId)}/reject`, {
    method: 'POST',
    body: JSON.stringify({ reason }),
  });
}

/**
 * Pure deterministic selection key builder so idempotency keys remain stable for
 * identical carts (deduping double-clicks) and rotate cleanly when selections change.
 */
export function buildBulkCartSignature(
  selections: readonly BulkSubscriptionSelectionInput[],
  tenantType: BulkTenantType
): string {
  const normalized = selections
    .map((s) => `${s.studentId}|${s.planSku}|${s.selectedBoard || ''}|${s.selectedClass || ''}`)
    .sort()
    .join(';');
  return `${tenantType}::${normalized}`;
}

export function createDeterministicCheckoutIdempotencyKey(
  tenantType: BulkTenantType,
  selections: readonly BulkSubscriptionSelectionInput[],
  nonce: string
): string {
  const sig = buildBulkCartSignature(selections, tenantType);
  let hash = 2166136261;
  for (let i = 0; i < sig.length; i++) {
    hash ^= sig.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `blk_${tenantType}_${(hash >>> 0).toString(36)}_${nonce}`;
}

/**
 * Strict tenant-scoping helpers for School & Institute portals in browser storage:
 * Non-admin portals NEVER see another owner's schools, batches, students, or notices.
 */
export function filterOwnedTenantRecords<T extends { ownerUserId?: string }>(
  records: readonly T[],
  userId: string,
  isGlobalAdmin: boolean
): T[] {
  if (isGlobalAdmin) return [...records];
  const cleanUid = String(userId || '').trim();
  if (!cleanUid) return [];
  return records.filter((r) => String(r.ownerUserId || '').trim() === cleanUid);
}

export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(new Error('Could not read Excel file.'));
    reader.readAsDataURL(file);
  });
}
