import crypto from 'crypto';
import {
  buildBackendBoardClassKey,
  createRazorpayClient,
  getResolvedRazorpayCredentials,
  normalizeBackendBoard,
  normalizeBackendClassLevel,
  parseBackendBoardClassKey,
  VALID_CLASS_LEVELS,
  type BackendBoard,
} from '../firebase/index';
import {
  getPlanCatalogItem,
  isValidPlanSku,
  PLAN_CATALOG,
  PLAN_CATALOG_LIST,
  resolvePlanSku,
  type CategoryId,
  type PlanCatalogItem,
  type PlanSkuId,
} from '../src/data/planCatalog';
import {
  computeSubscriptionActivationDates,
  evaluateSubscriptionValidity,
  PAID_SUBSCRIPTION_VALIDITY_DAYS,
} from '../src/utils/subscriptionDateUtils';
import {
  createFirebaseAdminBulkAdapters,
  resolveBulkPortalEligibility,
  type BulkAuthAdapter,
  type BulkCallerContext,
  type BulkStoreAdapter,
  type BulkStudentLinkRecord,
  type BulkTenantType,
} from './bulkRegistrationService';

export type BulkSubscriptionOrderStatus =
  | 'CREATED'
  | 'ACTIVATED'
  | 'FAILED'
  | 'CANCELLED'
  | 'SUPERSEDED';

export interface BulkSubscriptionSelectionInput {
  studentId: string;
  planSku: PlanSkuId | string;
  selectedBoard?: string;
  selectedClass?: string;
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
  selectedBoard: BackendBoard;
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
  status: BulkSubscriptionOrderStatus;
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

export interface BulkPaymentLockRecord {
  id: string;
  paymentId: string;
  bulkOrderId: string;
  razorpayOrderId: string;
  ownerUid: string;
  amountPaise: number;
  status: 'PROCESSING' | 'ACTIVATED';
  createdAt: string;
  updatedAt: string;
}

export interface BulkRazorpayGatewayAdapter {
  isConfigured(): boolean;
  getPublicKeyId(): string;
  getKeySecret(): string;
  getMode(): 'LIVE' | 'TEST';
  createOrder(params: {
    amountPaise: number;
    currency: 'INR';
    receipt: string;
    notes: Record<string, string>;
  }): Promise<{ id: string; amount: number; currency: string; receipt?: string }>;
  verifyAndCapturePayment(params: {
    paymentId: string;
    expectedOrderId: string;
    expectedAmountPaise: number;
    fallbackMethod?: string;
  }): Promise<{
    confirmed: boolean;
    status: string;
    paymentId: string;
    orderId: string;
    amountPaise: number;
    currency: string;
    method: string;
    notes?: Record<string, string>;
    error?: string;
  }>;
}

export interface BulkSubscriptionServiceAdapters {
  store: BulkStoreAdapter;
  auth: BulkAuthAdapter;
  razorpay: BulkRazorpayGatewayAdapter;
}

const inFlightBulkOrderLocks = new Map<string, Promise<unknown>>();

async function withBulkOrderLock<T>(lockKey: string, fn: () => Promise<T>): Promise<T> {
  const previous = inFlightBulkOrderLocks.get(lockKey) || Promise.resolve();
  let release!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  const chained = previous.then(() => gate, () => gate);
  inFlightBulkOrderLocks.set(lockKey, chained);

  try {
    await previous.catch(() => {});
    return await fn();
  } finally {
    release();
    if (inFlightBulkOrderLocks.get(lockKey) === chained) {
      inFlightBulkOrderLocks.delete(lockKey);
    }
  }
}

function sanitizeId(raw: string): string {
  const clean = String(raw || '')
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .slice(0, 120);
  return clean || 'unknown';
}

function stripSensitiveFields<T>(val: T): T {
  const clone = JSON.parse(JSON.stringify(val));
  const scrub = (node: any) => {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) {
      for (const item of node) scrub(item);
      return;
    }
    delete node.password;
    delete node.passwordHash;
    delete node.tempPassword;
    delete node.resetLink;
    delete node.oobCode;
    delete node.keySecret;
    delete node.razorpaySignature;
    for (const k of Object.keys(node)) {
      scrub(node[k]);
    }
  };
  scrub(clone);
  return clone;
}

export function createProductionRazorpayGatewayAdapter(): BulkRazorpayGatewayAdapter {
  return {
    isConfigured() {
      return getResolvedRazorpayCredentials().isConfigured;
    },
    getPublicKeyId() {
      return getResolvedRazorpayCredentials().keyId;
    },
    getKeySecret() {
      return getResolvedRazorpayCredentials().keySecret;
    },
    getMode() {
      return getResolvedRazorpayCredentials().isLive ? 'LIVE' : 'TEST';
    },
    async createOrder({ amountPaise, currency, receipt, notes }) {
      const rzp = createRazorpayClient();
      const creds = getResolvedRazorpayCredentials();
      if (!rzp || !creds.isConfigured) {
        throw new Error('Razorpay LIVE API Key ID and Key Secret are not configured on the server.');
      }

      const orderPromise = rzp.orders.create({
        amount: amountPaise,
        currency,
        receipt,
        notes,
      });

      const timeoutPromise = new Promise<never>((_, reject) => {
        setTimeout(
          () =>
            reject(
              new Error(
                'Razorpay bulk order creation timed out after 15 seconds. Please check your network and try again.'
              )
            ),
          15000
        );
      });

      const order = await Promise.race([orderPromise, timeoutPromise]);
      if (!order || !order.id) {
        throw new Error('Razorpay API did not return a valid bulk order ID.');
      }

      return {
        id: String(order.id),
        amount: Number(order.amount) || amountPaise,
        currency: String(order.currency || 'INR'),
        receipt: order.receipt ? String(order.receipt) : receipt,
      };
    },
    async verifyAndCapturePayment({ paymentId, expectedOrderId, expectedAmountPaise, fallbackMethod = 'UPI' }) {
      const creds = getResolvedRazorpayCredentials();
      const rzp = createRazorpayClient();
      if (!rzp || !creds.isConfigured || !creds.keySecret) {
        return {
          confirmed: false,
          status: 'unconfigured',
          paymentId,
          orderId: expectedOrderId,
          amountPaise: 0,
          currency: 'INR',
          method: fallbackMethod,
          error: 'Razorpay LIVE API credentials are not configured on the server.',
        };
      }

      let payment: any = await rzp.payments.fetch(paymentId);

      if (payment.status === 'authorized') {
        try {
          payment = await rzp.payments.capture(
            paymentId,
            expectedAmountPaise,
            String(payment.currency || 'INR')
          );
        } catch (capErr: any) {
          payment = await rzp.payments.fetch(paymentId);
          if (payment.status !== 'captured') {
            return {
              confirmed: false,
              status: String(payment.status || 'authorized'),
              paymentId,
              orderId: String(payment.order_id || expectedOrderId),
              amountPaise: Number(payment.amount || 0),
              currency: String(payment.currency || 'INR'),
              method: String(payment.method || fallbackMethod).toUpperCase(),
              error: capErr?.message || 'Authorized bulk payment could not be captured.',
            };
          }
        }
      }

      const isCaptured = payment.status === 'captured' && payment.captured !== false;
      if (!isCaptured) {
        return {
          confirmed: false,
          status: String(payment.status || 'unknown'),
          paymentId,
          orderId: String(payment.order_id || expectedOrderId),
          amountPaise: Number(payment.amount || 0),
          currency: String(payment.currency || 'INR'),
          method: String(payment.method || fallbackMethod).toUpperCase(),
          error: `Payment status is '${payment.status}'. Bulk subscriptions activate only after confirmed payment capture.`,
        };
      }

      if (expectedOrderId && payment.order_id && String(payment.order_id) !== expectedOrderId) {
        return {
          confirmed: false,
          status: String(payment.status),
          paymentId,
          orderId: String(payment.order_id),
          amountPaise: Number(payment.amount || 0),
          currency: String(payment.currency || 'INR'),
          method: String(payment.method || fallbackMethod).toUpperCase(),
          error: `Order ID mismatch: payment belongs to ${payment.order_id}, expected ${expectedOrderId}.`,
        };
      }

      const actualAmountPaise = Number(payment.amount || 0);
      if (actualAmountPaise !== expectedAmountPaise) {
        return {
          confirmed: false,
          status: String(payment.status),
          paymentId,
          orderId: String(payment.order_id || expectedOrderId),
          amountPaise: actualAmountPaise,
          currency: String(payment.currency || 'INR'),
          method: String(payment.method || fallbackMethod).toUpperCase(),
          error: `Captured bulk payment amount mismatch: expected ₹${(expectedAmountPaise / 100).toFixed(2)}, received ₹${(actualAmountPaise / 100).toFixed(2)}.`,
        };
      }

      if (payment.currency && String(payment.currency).toUpperCase() !== 'INR') {
        return {
          confirmed: false,
          status: String(payment.status),
          paymentId,
          orderId: String(payment.order_id || expectedOrderId),
          amountPaise: actualAmountPaise,
          currency: String(payment.currency),
          method: String(payment.method || fallbackMethod).toUpperCase(),
          error: `Invalid currency '${payment.currency}'. Expected INR.`,
        };
      }

      return {
        confirmed: true,
        status: 'captured',
        paymentId: String(payment.id || paymentId),
        orderId: String(payment.order_id || expectedOrderId),
        amountPaise: actualAmountPaise,
        currency: 'INR',
        method: String(payment.method || fallbackMethod).toUpperCase(),
        notes: (payment.notes || {}) as Record<string, string>,
      };
    },
  };
}

function getDefaultAdapters(override?: Partial<BulkSubscriptionServiceAdapters>): BulkSubscriptionServiceAdapters {
  const firebaseAdapters = createFirebaseAdminBulkAdapters();
  return {
    store: override?.store || firebaseAdapters.store,
    auth: override?.auth || firebaseAdapters.auth,
    razorpay: override?.razorpay || createProductionRazorpayGatewayAdapter(),
  };
}

/**
 * Verifies HMAC-SHA256 Razorpay Checkout signature (`order_id|payment_id`) via timing-safe compare.
 */
export function verifyBulkCheckoutSignature(params: {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
  keySecret: string;
}): boolean {
  const { razorpayOrderId, razorpayPaymentId, razorpaySignature, keySecret } = params;
  if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature || !keySecret) {
    return false;
  }
  const expectedHex = crypto
    .createHmac('sha256', keySecret)
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest('hex');
  const expectedBuf = Buffer.from(expectedHex, 'utf8');
  const providedBuf = Buffer.from(String(razorpaySignature).trim(), 'utf8');
  if (expectedBuf.length !== providedBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(expectedBuf, providedBuf);
}

/**
 * Reconstructs clean Class & Category subscription maps from an existing student document
 * without altering unrelated fields.
 */
function extractExistingMaps(studentData: Record<string, any> | null) {
  const existingMap: Record<string, any> = {};
  if (studentData?.classSubscriptions && typeof studentData.classSubscriptions === 'object') {
    for (const [rawKey, rawRec] of Object.entries(studentData.classSubscriptions)) {
      if (!rawRec || typeof rawRec !== 'object') continue;
      const parsedKey = parseBackendBoardClassKey(rawKey);
      const cls = normalizeBackendClassLevel((rawRec as any).classLevel || parsedKey?.classLevel);
      if (!cls) continue;
      const recBoard = (rawRec as any).board
        ? normalizeBackendBoard((rawRec as any).board)
        : rawKey.includes('__')
          ? parsedKey?.board || 'Maharashtra'
          : 'Maharashtra';
      const compKey = buildBackendBoardClassKey(recBoard, cls);
      existingMap[compKey] = {
        ...(rawRec as any),
        board: recBoard,
        classLevel: cls,
      };
    }
  }

  if (studentData?.plan && studentData.plan !== 'free' && studentData.activatedClassLevel) {
    const legacyBoard = normalizeBackendBoard(
      studentData.activatedBoard || studentData.primaryBoard || studentData.board || 'Maharashtra'
    );
    const legacyClass =
      normalizeBackendClassLevel(studentData.activatedClassLevel) ||
      normalizeBackendClassLevel(studentData.classLevel) ||
      'Class 1';
    const legacyCompKey = buildBackendBoardClassKey(legacyBoard, legacyClass);
    if (!existingMap[legacyCompKey]) {
      existingMap[legacyCompKey] = {
        board: legacyBoard,
        classLevel: legacyClass,
        plan: studentData.plan === 'basic' ? 'basic' : 'premium',
        status: 'ACTIVE',
        purchasedAt: studentData.planPurchasedAt,
        expiresAt: studentData.planExpiresAt,
        paymentId: studentData.lastPaymentId,
        orderId: studentData.lastOrderId,
        amountInr: 99,
        validityDays: PAID_SUBSCRIPTION_VALIDITY_DAYS,
      };
    }
  }

  const existingCatMap: Record<string, any> = {};
  if (studentData?.categorySubscriptions && typeof studentData.categorySubscriptions === 'object') {
    for (const [catKey, rawRec] of Object.entries(studentData.categorySubscriptions)) {
      if (!rawRec || typeof rawRec !== 'object') continue;
      existingCatMap[catKey] = { ...(rawRec as any), categoryId: catKey };
    }
  }

  return { existingMap, existingCatMap };
}

function collectActiveClassKeysAndNames(map: Record<string, any>, now: Date) {
  const keys: string[] = [];
  const mhClasses = new Set<string>();
  for (const [key, rec] of Object.entries(map)) {
    if (!rec || rec.plan === 'free') continue;
    if (evaluateSubscriptionValidity(rec.plan, rec.purchasedAt, rec.expiresAt, now).isExpired) {
      continue;
    }
    const parsed = parseBackendBoardClassKey(key);
    const b = normalizeBackendBoard(rec.board || parsed?.board);
    const c = normalizeBackendClassLevel(rec.classLevel || parsed?.classLevel);
    if (!c) continue;
    const comp = buildBackendBoardClassKey(b, c);
    if (!keys.includes(comp)) keys.push(comp);
    if (b === 'Maharashtra') mhClasses.add(c);
  }
  return {
    activatedClassKeys: keys,
    activatedClasses: VALID_CLASS_LEVELS.filter((c) => mhClasses.has(c)),
  };
}

function collectActiveCategories(catMap: Record<string, any>, now: Date): CategoryId[] {
  const activeCats: CategoryId[] = [];
  for (const [catId, rec] of Object.entries(catMap)) {
    if (!rec || rec.status === 'EXPIRED') continue;
    if (evaluateSubscriptionValidity('premium', rec.purchasedAt, rec.expiresAt, now).isExpired) {
      continue;
    }
    if (!activeCats.includes(catId as CategoryId)) {
      activeCats.push(catId as CategoryId);
    }
  }
  return activeCats;
}

/**
 * Returns authoritative server subscription catalog for bulk pricing display.
 */
export function getBulkSubscriptionPlansCatalog(): {
  plans: PlanCatalogItem[];
  currency: 'INR';
  maxStudentsPerOrder: number;
} {
  return {
    plans: PLAN_CATALOG_LIST,
    currency: 'INR',
    maxStudentsPerOrder: 500,
  };
}

/**
 * Server-authoritative Bulk Subscription Quote Calculator.
 * - Never trusts browser-sent amounts, prices, or validity days.
 * - Enforces portal eligibility & strict tenant ownership of every linked student.
 * - Supports heterogeneous multi-student selections (e.g. BOARD_CLASS + SCHOLARSHIP_COMBO + TET/CTET).
 */
export async function calculateBulkSubscriptionQuote(params: {
  caller: BulkCallerContext;
  selections: BulkSubscriptionSelectionInput[];
  preferredTenantType?: BulkTenantType;
  adapters?: Partial<BulkSubscriptionServiceAdapters>;
}): Promise<{
  statusCode: number;
  body: Record<string, any>;
  quote?: BulkSubscriptionQuoteResult;
}> {
  const { store } = getDefaultAdapters(params.adapters);
  if (!store.isConfigured()) {
    return {
      statusCode: 503,
      body: {
        success: false,
        errorCode: 'ADMIN_SDK_UNCONFIGURED',
        error: 'Firebase Admin SDK Service Account is required on the server.',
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
        error: eligibility.reason || 'Your portal account is not verified for bulk subscriptions.',
      },
    };
  }

  if (!Array.isArray(params.selections) || params.selections.length === 0) {
    return {
      statusCode: 400,
      body: { success: false, error: 'Select at least one student and subscription plan.' },
    };
  }
  if (params.selections.length > 500) {
    return {
      statusCode: 400,
      body: { success: false, error: 'Maximum 500 student subscription items allowed per combined checkout.' },
    };
  }

  // Load strict tenant student links (multi-teacher safe: filters only links owned by caller.uid)
  const rawLinks = params.caller.isAdmin
    ? await store.listCollection('bulk_student_links', 5000)
    : await store.queryWhereEquals('bulk_student_links', 'ownerUid', params.caller.uid, 2000);

  const linkByStudentId = new Map<string, BulkStudentLinkRecord>();
  for (const row of rawLinks) {
    const link = row.data as BulkStudentLinkRecord;
    if (!link || link.status === 'REVOKED') continue;
    if (!params.caller.isAdmin && link.ownerUid !== params.caller.uid) continue;
    if (!linkByStudentId.has(link.studentId)) {
      linkByStudentId.set(link.studentId, link);
    }
  }

  const uniqueStudentIds = Array.from(
    new Set(params.selections.map((s) => String(s?.studentId || '').trim()).filter(Boolean))
  );

  // Enforce strict tenant isolation before quoting
  const studentDocs = new Map<string, Record<string, any>>();
  for (const studentId of uniqueStudentIds) {
    const link = linkByStudentId.get(studentId);
    if (!link && !params.caller.isAdmin) {
      return {
        statusCode: 403,
        body: {
          success: false,
          errorCode: 'CROSS_TENANT_FORBIDDEN',
          error: `Forbidden: Student "${studentId}" is not linked to your Teacher, School, or Institute account.`,
        },
      };
    }
    const studentDoc = await store.getDoc('students', studentId);
    if (!studentDoc) {
      return {
        statusCode: 404,
        body: {
          success: false,
          error: `Linked student profile "${studentId}" was not found.`,
        },
      };
    }
    studentDocs.set(studentId, studentDoc);
  }

  const now = new Date();
  const seenKeys = new Set<string>();
  const quotedItems: BulkQuotedLineItem[] = [];
  let deduplicatedCount = 0;

  for (let idx = 0; idx < params.selections.length; idx++) {
    const sel = params.selections[idx];
    const studentId = String(sel?.studentId || '').trim();
    if (!studentId || !studentDocs.has(studentId)) {
      return {
        statusCode: 400,
        body: { success: false, error: `Invalid studentId at row ${idx + 1}.` },
      };
    }

    const rawSku = String(sel?.planSku || '').trim();
    if (!rawSku || !isValidPlanSku(rawSku)) {
      return {
        statusCode: 400,
        body: { success: false, error: `Invalid subscription plan SKU "${rawSku}" for student "${studentId}".` },
      };
    }

    const resolvedSku = resolvePlanSku(rawSku);
    const planItem = getPlanCatalogItem(resolvedSku);
    const studentDoc = studentDocs.get(studentId)!;
    const linkDoc = linkByStudentId.get(studentId);

    const selectedBoard = normalizeBackendBoard(
      sel.selectedBoard || studentDoc.primaryBoard || studentDoc.board || linkDoc?.board || 'Maharashtra'
    );
    const selectedClass =
      normalizeBackendClassLevel(
        sel.selectedClass || studentDoc.primaryClassLevel || studentDoc.classLevel || linkDoc?.classLevel
      ) || 'Class 1';

    const targetBoardClassKey = planItem.requiresBoardClass
      ? buildBackendBoardClassKey(selectedBoard, selectedClass)
      : resolvedSku;

    const dedupeKey = `${studentId}::${resolvedSku}::${targetBoardClassKey}`;
    if (seenKeys.has(dedupeKey)) {
      deduplicatedCount++;
      continue;
    }
    seenKeys.add(dedupeKey);

    const { existingMap, existingCatMap } = extractExistingMaps(studentDoc);
    let existingExpiresAt: string | undefined;
    let activationMode: 'NEW_ACTIVATION' | 'EXTEND_EXISTING' = 'NEW_ACTIVATION';

    if (planItem.requiresBoardClass) {
      const existingEntry = existingMap[targetBoardClassKey];
      if (existingEntry) {
        const val = evaluateSubscriptionValidity(
          existingEntry.plan || 'premium',
          existingEntry.purchasedAt,
          existingEntry.expiresAt,
          now
        );
        if (!val.isExpired && existingEntry.expiresAt) {
          existingExpiresAt = existingEntry.expiresAt;
          activationMode = 'EXTEND_EXISTING';
        }
      }
    } else if (planItem.unlockedCategories.length > 0) {
      let maxExpiry = '';
      for (const catId of planItem.unlockedCategories) {
        const catEntry = existingCatMap[catId];
        if (!catEntry || catEntry.status === 'EXPIRED') continue;
        const val = evaluateSubscriptionValidity('premium', catEntry.purchasedAt, catEntry.expiresAt, now);
        if (!val.isExpired && catEntry.expiresAt && catEntry.expiresAt > maxExpiry) {
          maxExpiry = catEntry.expiresAt;
        }
      }
      if (maxExpiry) {
        existingExpiresAt = maxExpiry;
        activationMode = 'EXTEND_EXISTING';
      }
    }

    const projected = computeSubscriptionActivationDates({
      verificationTimestamp: now,
      existingPlan: existingExpiresAt ? 'premium' : 'free',
      existingExpiresAt,
      validityDays: planItem.validityDays,
    });

    quotedItems.push({
      id: `item_${String(quotedItems.length + 1).padStart(4, '0')}`,
      studentId,
      studentName: String(studentDoc.name || linkDoc?.studentName || 'Student'),
      studentEmail: String(studentDoc.email || linkDoc?.studentEmail || ''),
      studentMobile: String(studentDoc.mobile || linkDoc?.studentMobile || ''),
      planSku: resolvedSku,
      planTitle: planItem.title,
      requiresBoardClass: planItem.requiresBoardClass,
      selectedBoard,
      selectedClass,
      boardClassKey: targetBoardClassKey,
      unlockedCategories: [...planItem.unlockedCategories],
      validityDays: planItem.validityDays,
      validityLabel: planItem.validityLabel,
      amountInr: planItem.amountInr,
      amountPaise: planItem.amountPaise,
      activationMode,
      existingExpiresAt,
      projectedStartDate: projected.purchasedDateIst,
      projectedExpiryDate: projected.expiryDateIst,
    });
  }

  if (quotedItems.length === 0) {
    return {
      statusCode: 400,
      body: { success: false, error: 'No valid subscription items remain after deduplication.' },
    };
  }

  const totalAmountInr = quotedItems.reduce((sum, item) => sum + item.amountInr, 0);
  const totalAmountPaise = quotedItems.reduce((sum, item) => sum + item.amountPaise, 0);
  const uniqueStudentsInQuote = new Set(quotedItems.map((i) => i.studentId)).size;

  const skuSummaryMap = new Map<
    PlanSkuId,
    { planSku: PlanSkuId; planTitle: string; quantity: number; unitAmountInr: number; subtotalInr: number }
  >();
  for (const item of quotedItems) {
    const prev = skuSummaryMap.get(item.planSku);
    if (prev) {
      prev.quantity += 1;
      prev.subtotalInr += item.amountInr;
    } else {
      skuSummaryMap.set(item.planSku, {
        planSku: item.planSku,
        planTitle: item.planTitle,
        quantity: 1,
        unitAmountInr: item.amountInr,
        subtotalInr: item.amountInr,
      });
    }
  }

  const quote: BulkSubscriptionQuoteResult = {
    tenantType: eligibility.tenantType,
    tenantId: eligibility.tenantId,
    tenantDisplayName: eligibility.tenantDisplayName || eligibility.displayName || params.caller.email,
    ownerUid: params.caller.uid,
    items: quotedItems,
    uniqueStudentCount: uniqueStudentsInQuote,
    lineItemCount: quotedItems.length,
    totalAmountInr,
    totalAmountPaise,
    currency: 'INR',
    deduplicatedCount,
    skuBreakdown: Array.from(skuSummaryMap.values()),
  };

  return {
    statusCode: 200,
    quote,
    body: {
      success: true,
      quote: stripSensitiveFields(quote),
    },
  };
}

/**
 * Creates a combined Razorpay Order strictly using server-calculated pricing.
 * Supports idempotencyKey to prevent duplicate Razorpay orders on double-clicks/retries,
 * and supports explicit retry after FAILED/CANCELLED payments.
 */
export async function createBulkSubscriptionOrder(params: {
  caller: BulkCallerContext;
  selections: BulkSubscriptionSelectionInput[];
  idempotencyKey?: string;
  retryFromBulkOrderId?: string;
  preferredTenantType?: BulkTenantType;
  adapters?: Partial<BulkSubscriptionServiceAdapters>;
}): Promise<{
  statusCode: number;
  body: Record<string, any>;
}> {
  const fullAdapters = getDefaultAdapters(params.adapters);
  const { store, razorpay } = fullAdapters;

  if (!store.isConfigured()) {
    return {
      statusCode: 503,
      body: {
        success: false,
        errorCode: 'ADMIN_SDK_UNCONFIGURED',
        error: 'Firebase Admin SDK Service Account is required on the server.',
      },
    };
  }
  if (!razorpay.isConfigured()) {
    return {
      statusCode: 503,
      body: {
        success: false,
        errorCode: 'RAZORPAY_UNCONFIGURED',
        error: 'Razorpay API credentials are not configured on the server.',
      },
    };
  }

  const cleanIdempotencyKey = params.idempotencyKey
    ? sanitizeId(params.idempotencyKey).slice(0, 80)
    : undefined;

  const lockScope = cleanIdempotencyKey
    ? `create:${params.caller.uid}:${cleanIdempotencyKey}`
    : `create:${params.caller.uid}:${Date.now()}`;

  return withBulkOrderLock(lockScope, async () => {
    // 1. Validate retry source if specified
    let cleanRetryId: string | undefined;
    if (params.retryFromBulkOrderId) {
      cleanRetryId = sanitizeId(params.retryFromBulkOrderId);
      const prevOrder = await store.getDoc('bulk_subscription_orders', cleanRetryId);
      if (!prevOrder) {
        return {
          statusCode: 404,
          body: { success: false, error: `Previous bulk order "${cleanRetryId}" not found.` },
        };
      }
      if (!params.caller.isAdmin && prevOrder.ownerUid !== params.caller.uid) {
        return {
          statusCode: 403,
          body: { success: false, error: 'Forbidden: Cannot retry another tenant order.' },
        };
      }
      if (prevOrder.status === 'ACTIVATED') {
        return {
          statusCode: 409,
          body: {
            success: false,
            error: `Bulk order "${cleanRetryId}" is already paid and activated. Retry blocked to prevent duplicate billing.`,
          },
        };
      }
    }

    // 2. Server-authoritative quote calculation
    const quoteRes = await calculateBulkSubscriptionQuote({
      caller: params.caller,
      selections: params.selections,
      preferredTenantType: params.preferredTenantType,
      adapters: fullAdapters,
    });
    if (!quoteRes.quote || quoteRes.statusCode !== 200) {
      return { statusCode: quoteRes.statusCode, body: quoteRes.body };
    }
    const quote = quoteRes.quote;

    // 3. Idempotency check against existing caller orders for this key
    if (cleanIdempotencyKey) {
      const callerOrders = await store.queryWhereEquals(
        'bulk_subscription_orders',
        'ownerUid',
        params.caller.uid,
        200
      );
      const matchingExisting = callerOrders.find(
        (o) => o.data?.idempotencyKey === cleanIdempotencyKey && o.data?.status !== 'SUPERSEDED'
      );
      if (matchingExisting) {
        const existingOrder = matchingExisting.data as BulkSubscriptionOrderRecord;
        if (existingOrder.status === 'ACTIVATED') {
          return {
            statusCode: 409,
            body: {
              success: false,
              errorCode: 'DUPLICATE_ORDER_ALREADY_ACTIVATED',
              error: 'This bulk subscription checkout was already paid and activated.',
              order: stripSensitiveFields(existingOrder),
            },
          };
        }
        if (
          existingOrder.status === 'CREATED' &&
          existingOrder.totalAmountPaise === quote.totalAmountPaise &&
          existingOrder.lineItemCount === quote.lineItemCount
        ) {
          const existingItems = await store.listCollection(
            `bulk_subscription_orders/${existingOrder.id}/items`,
            600
          );
          return {
            statusCode: 200,
            body: stripSensitiveFields({
              success: true,
              reusedExistingOrder: true,
              bulkOrderId: existingOrder.id,
              razorpayOrderId: existingOrder.razorpayOrderId,
              orderId: existingOrder.razorpayOrderId,
              amount: existingOrder.totalAmountPaise,
              amountRupees: existingOrder.totalAmountInr,
              currency: 'INR',
              keyId: razorpay.getPublicKeyId(),
              receiptNumber: existingOrder.receiptNumber,
              mode: existingOrder.mode,
              order: existingOrder,
              items: existingItems.map((it) => it.data),
              quote,
            }),
          };
        }
      }
    }

    const nowIso = new Date().toISOString();
    const bulkOrderId = `bulk_ord_${Date.now().toString(36)}_${crypto.randomBytes(3).toString('hex')}`;
    const receiptNumber = `REC-BULK-${Date.now().toString().slice(-8)}`;

    const rzpOrder = await razorpay.createOrder({
      amountPaise: quote.totalAmountPaise,
      currency: 'INR',
      receipt: receiptNumber,
      notes: {
        bulkCheckout: 'true',
        bulkOrderId,
        ownerUid: params.caller.uid.slice(0, 128),
        tenantType: quote.tenantType,
        tenantId: quote.tenantId.slice(0, 128),
        uniqueStudentCount: String(quote.uniqueStudentCount),
        lineItemCount: String(quote.lineItemCount),
        totalAmountPaise: String(quote.totalAmountPaise),
      },
    });

    const portalDoc = await store.getDoc('portal_roles', params.caller.uid).catch(() => null);
    const buyerName = String(
      portalDoc?.displayName || quote.tenantDisplayName || params.caller.email || 'Authorized User'
    ).slice(0, 120);

    const orderDoc: BulkSubscriptionOrderRecord = {
      id: bulkOrderId,
      ownerUid: params.caller.uid,
      tenantType: quote.tenantType,
      tenantId: quote.tenantId,
      tenantDisplayName: quote.tenantDisplayName,
      buyerName,
      buyerEmail: params.caller.email,
      razorpayOrderId: rzpOrder.id,
      receiptNumber,
      ...(cleanIdempotencyKey ? { idempotencyKey: cleanIdempotencyKey } : {}),
      ...(cleanRetryId ? { retryFromBulkOrderId: cleanRetryId } : {}),
      status: 'CREATED',
      lineItemCount: quote.lineItemCount,
      uniqueStudentCount: quote.uniqueStudentCount,
      totalAmountInr: quote.totalAmountInr,
      totalAmountPaise: quote.totalAmountPaise,
      currency: 'INR',
      mode: razorpay.getMode(),
      activatedCount: 0,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    await store.setDoc('bulk_subscription_orders', bulkOrderId, orderDoc, false);

    const persistedItems: BulkSubscriptionOrderItemRecord[] = [];
    for (const qItem of quote.items) {
      const itemDoc: BulkSubscriptionOrderItemRecord = {
        ...qItem,
        bulkOrderId,
        ownerUid: params.caller.uid,
        tenantId: quote.tenantId,
        status: 'PENDING',
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      await store.setDoc(`bulk_subscription_orders/${bulkOrderId}/items`, qItem.id, itemDoc, false);
      persistedItems.push(itemDoc);
    }

    if (cleanRetryId) {
      await store.setDoc(
        'bulk_subscription_orders',
        cleanRetryId,
        {
          status: 'SUPERSEDED',
          supersededByOrderId: bulkOrderId,
          updatedAt: nowIso,
        },
        true
      );
    }

    return {
      statusCode: 201,
      body: stripSensitiveFields({
        success: true,
        reusedExistingOrder: false,
        bulkOrderId,
        razorpayOrderId: rzpOrder.id,
        orderId: rzpOrder.id,
        amount: quote.totalAmountPaise,
        amountRupees: quote.totalAmountInr,
        currency: 'INR',
        keyId: razorpay.getPublicKeyId(),
        receiptNumber,
        mode: razorpay.getMode(),
        order: orderDoc,
        items: persistedItems,
        quote,
      }),
    };
  });
}

/**
 * Verifies payment signature & Razorpay capture, enforces strict idempotency,
 * and activates all student subscriptions in the bulk order atomically without
 * overwriting existing profiles, passwords, or unrelated subscriptions.
 */
export async function verifyAndActivateBulkSubscriptionPayment(params: {
  caller?: BulkCallerContext;
  isWebhook?: boolean;
  bulkOrderId?: string;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature?: string;
  paymentMethod?: string;
  adapters?: Partial<BulkSubscriptionServiceAdapters>;
}): Promise<{
  statusCode: number;
  body: Record<string, any>;
}> {
  const fullAdapters = getDefaultAdapters(params.adapters);
  const { store, razorpay } = fullAdapters;

  if (!store.isConfigured()) {
    return {
      statusCode: 503,
      body: { success: false, error: 'Firebase Admin SDK is not configured on the server.' },
    };
  }
  if (!razorpay.isConfigured()) {
    return {
      statusCode: 503,
      body: { success: false, error: 'Razorpay credentials are not configured on the server.' },
    };
  }

  const cleanRazorpayOrderId = String(params.razorpayOrderId || '').trim();
  const cleanPaymentId = String(params.razorpayPaymentId || '').trim();
  if (!cleanRazorpayOrderId || !cleanPaymentId) {
    return {
      statusCode: 400,
      body: {
        success: false,
        error: 'Incomplete transaction details: razorpayOrderId and razorpayPaymentId are required.',
      },
    };
  }

  // Locate target bulk order
  let targetBulkOrderId = params.bulkOrderId ? sanitizeId(params.bulkOrderId) : '';
  let orderData = targetBulkOrderId
    ? await store.getDoc('bulk_subscription_orders', targetBulkOrderId)
    : null;

  if (!orderData) {
    const byRzpOrder = await store.queryWhereEquals(
      'bulk_subscription_orders',
      'razorpayOrderId',
      cleanRazorpayOrderId,
      2
    );
    if (byRzpOrder[0]) {
      targetBulkOrderId = byRzpOrder[0].id;
      orderData = byRzpOrder[0].data;
    }
  }

  if (!orderData || !targetBulkOrderId) {
    return {
      statusCode: 404,
      body: {
        success: false,
        error: `Bulk subscription order not found for Razorpay order "${cleanRazorpayOrderId}".`,
      },
    };
  }

  // Serialize concurrent verification + webhook calls on the same bulkOrderId
  return withBulkOrderLock(`activate:${targetBulkOrderId}`, async () => {
    const freshOrder = (await store.getDoc(
      'bulk_subscription_orders',
      targetBulkOrderId
    )) as BulkSubscriptionOrderRecord | null;
    if (!freshOrder) {
      return { statusCode: 404, body: { success: false, error: 'Bulk order not found.' } };
    }

    // Tenant authorization (browser verification requires owner or Admin)
    if (!params.isWebhook) {
      if (!params.caller) {
        return { statusCode: 401, body: { success: false, error: 'Authentication required.' } };
      }
      if (!params.caller.isAdmin && freshOrder.ownerUid !== params.caller.uid) {
        return {
          statusCode: 403,
          body: {
            success: false,
            error: 'Forbidden: You cannot verify or activate another organization’s bulk order.',
          },
        };
      }
    }

    // Cross-order mismatch protection
    if (freshOrder.razorpayOrderId !== cleanRazorpayOrderId) {
      return {
        statusCode: 400,
        body: {
          success: false,
          error: `Order ID mismatch: expected "${freshOrder.razorpayOrderId}", got "${cleanRazorpayOrderId}".`,
        },
      };
    }

    // Persistent payment replay lock across different orders
    const lockId = sanitizeId(cleanPaymentId);
    const existingPaymentLock = (await store.getDoc(
      'bulk_payment_locks',
      lockId
    )) as BulkPaymentLockRecord | null;
    if (existingPaymentLock && existingPaymentLock.bulkOrderId !== targetBulkOrderId) {
      return {
        statusCode: 409,
        body: {
          success: false,
          errorCode: 'PAYMENT_ALREADY_USED',
          error: `Payment "${cleanPaymentId}" was already used for another bulk order (${existingPaymentLock.bulkOrderId}).`,
        },
      };
    }

    // Strict Idempotency: if order is already ACTIVATED, return success with zero re-extension
    if (freshOrder.status === 'ACTIVATED') {
      const existingItems = await store.listCollection(
        `bulk_subscription_orders/${targetBulkOrderId}/items`,
        600
      );
      return {
        statusCode: 200,
        body: stripSensitiveFields({
          success: true,
          alreadyProcessed: true,
          bulkCheckout: true,
          bulkOrderId: targetBulkOrderId,
          razorpayOrderId: freshOrder.razorpayOrderId,
          paymentId: freshOrder.paymentId || cleanPaymentId,
          order: freshOrder,
          items: existingItems.map((d) => d.data),
          message: 'This bulk payment was already verified and subscriptions are active.',
        }),
      };
    }

    // Cryptographic HMAC signature check for browser verify-payment calls
    if (!params.isWebhook) {
      const sigOk = verifyBulkCheckoutSignature({
        razorpayOrderId: cleanRazorpayOrderId,
        razorpayPaymentId: cleanPaymentId,
        razorpaySignature: String(params.razorpaySignature || ''),
        keySecret: razorpay.getKeySecret(),
      });
      if (!sigOk) {
        return {
          statusCode: 400,
          body: {
            success: false,
            errorCode: 'INVALID_SIGNATURE',
            error: 'Cryptographic Razorpay payment signature verification failed.',
          },
        };
      }
    }

    // Server-to-server Razorpay Payment API capture & amount verification
    const captureCheck = await razorpay.verifyAndCapturePayment({
      paymentId: cleanPaymentId,
      expectedOrderId: cleanRazorpayOrderId,
      expectedAmountPaise: freshOrder.totalAmountPaise,
      fallbackMethod: params.paymentMethod || 'UPI',
    });

    if (!captureCheck.confirmed) {
      const failNowIso = new Date().toISOString();
      await store.setDoc(
        'bulk_subscription_orders',
        targetBulkOrderId,
        {
          status: 'FAILED',
          failureReason: captureCheck.error || 'Payment capture not confirmed.',
          paymentId: cleanPaymentId,
          updatedAt: failNowIso,
        },
        true
      );
      return {
        statusCode: 400,
        body: {
          success: false,
          errorCode: 'PAYMENT_NOT_CAPTURED',
          error:
            captureCheck.error ||
            'Payment was not confirmed as captured by Razorpay. Subscriptions were NOT activated.',
        },
      };
    }

    const now = new Date();
    const nowIso = now.toISOString();

    // Persist payment replay lock before mutating student subscriptions
    const paymentLockDoc: BulkPaymentLockRecord = {
      id: lockId,
      paymentId: cleanPaymentId,
      bulkOrderId: targetBulkOrderId,
      razorpayOrderId: cleanRazorpayOrderId,
      ownerUid: freshOrder.ownerUid,
      amountPaise: freshOrder.totalAmountPaise,
      status: 'PROCESSING',
      createdAt: existingPaymentLock?.createdAt || nowIso,
      updatedAt: nowIso,
    };
    await store.setDoc('bulk_payment_locks', lockId, paymentLockDoc, true);

    const itemDocs = await store.listCollection(
      `bulk_subscription_orders/${targetBulkOrderId}/items`,
      600
    );
    const items = itemDocs
      .map((d) => d.data as BulkSubscriptionOrderItemRecord)
      .sort((a, b) => a.id.localeCompare(b.id));

    // Cache student docs in memory across line items so multiple plans for the same student merge cleanly
    const workingStudents = new Map<string, Record<string, any>>();
    const touchedStudentIds = new Set<string>();
    const updatedItems: BulkSubscriptionOrderItemRecord[] = [];
    let activatedCount = 0;

    for (const item of items) {
      if (item.status === 'ACTIVATED' && item.paymentId === cleanPaymentId) {
        updatedItems.push(item);
        activatedCount++;
        continue;
      }

      let studentData = workingStudents.get(item.studentId);
      if (!studentData) {
        const fetched = await store.getDoc('students', item.studentId);
        if (!fetched) continue;
        studentData = JSON.parse(JSON.stringify(fetched));
        workingStudents.set(item.studentId, studentData!);
      }

      const planItem = getPlanCatalogItem(item.planSku);
      const { existingMap, existingCatMap } = extractExistingMaps(studentData!);
      const updatedClassMap = { ...existingMap };
      const updatedCatMap = { ...existingCatMap };

      let startDateIso = '';
      let expiryDateIso = '';
      let verifiedAtUtcIso = nowIso;

      if (planItem.requiresBoardClass) {
        const targetBoard = normalizeBackendBoard(item.selectedBoard);
        const targetClass = normalizeBackendClassLevel(item.selectedClass) || 'Class 1';
        const targetKey = buildBackendBoardClassKey(targetBoard, targetClass);
        const targetExistingEntry = updatedClassMap[targetKey];

        const activation = computeSubscriptionActivationDates({
          verificationTimestamp: now,
          existingPlan: targetExistingEntry?.plan || 'free',
          existingExpiresAt: targetExistingEntry?.expiresAt || undefined,
          validityDays: planItem.validityDays,
        });
        startDateIso = activation.purchasedDateIst;
        expiryDateIso = activation.expiryDateIst;
        verifiedAtUtcIso = activation.verifiedAtUtcIso;

        updatedClassMap[targetKey] = {
          board: targetBoard,
          classLevel: targetClass,
          plan: 'premium',
          status: 'ACTIVE',
          purchasedAt: startDateIso,
          expiresAt: expiryDateIso,
          paymentId: cleanPaymentId,
          orderId: cleanRazorpayOrderId,
          bulkOrderId: targetBulkOrderId,
          amountInr: planItem.amountInr,
          validityDays: planItem.validityDays,
          updatedAt: verifiedAtUtcIso,
        };

        if (targetClass === 'Class 4') {
          updatedCatMap['scholarship_4th'] = {
            categoryId: 'scholarship_4th',
            planSku: 'BOARD_CLASS',
            status: 'ACTIVE',
            purchasedAt: startDateIso,
            expiresAt: expiryDateIso,
            paymentId: cleanPaymentId,
            orderId: cleanRazorpayOrderId,
            amountInr: planItem.amountInr,
            validityDays: planItem.validityDays,
            updatedAt: verifiedAtUtcIso,
          };
        } else if (targetClass === 'Class 7') {
          updatedCatMap['scholarship_7th'] = {
            categoryId: 'scholarship_7th',
            planSku: 'BOARD_CLASS',
            status: 'ACTIVE',
            purchasedAt: startDateIso,
            expiresAt: expiryDateIso,
            paymentId: cleanPaymentId,
            orderId: cleanRazorpayOrderId,
            amountInr: planItem.amountInr,
            validityDays: planItem.validityDays,
            updatedAt: verifiedAtUtcIso,
          };
        }

        studentData!.board = targetBoard;
        studentData!.classLevel = targetClass;
        studentData!.activatedBoard = targetBoard;
        studentData!.activatedClassLevel = targetClass;
      } else {
        for (const catId of planItem.unlockedCategories) {
          const prevCat = updatedCatMap[catId];
          const catAct = computeSubscriptionActivationDates({
            verificationTimestamp: now,
            existingPlan: prevCat ? 'premium' : 'free',
            existingExpiresAt: prevCat?.expiresAt,
            validityDays: planItem.validityDays,
          });
          if (!startDateIso) {
            startDateIso = catAct.purchasedDateIst;
            expiryDateIso = catAct.expiryDateIst;
            verifiedAtUtcIso = catAct.verifiedAtUtcIso;
          }
          updatedCatMap[catId] = {
            categoryId: catId,
            planSku: item.planSku,
            status: 'ACTIVE',
            purchasedAt: catAct.purchasedDateIst,
            expiresAt: catAct.expiryDateIst,
            paymentId: cleanPaymentId,
            orderId: cleanRazorpayOrderId,
            bulkOrderId: targetBulkOrderId,
            amountInr: planItem.amountInr,
            validityDays: planItem.validityDays,
            updatedAt: catAct.verifiedAtUtcIso,
          };
        }
      }

      const { activatedClasses, activatedClassKeys } = collectActiveClassKeysAndNames(updatedClassMap, now);
      const activatedCategoryKeys = collectActiveCategories(updatedCatMap, now);

      const preservedPrimaryBoard = normalizeBackendBoard(
        studentData!.primaryBoard || studentData!.board || item.selectedBoard
      );
      const preservedPrimaryClass =
        normalizeBackendClassLevel(studentData!.primaryClassLevel) ||
        normalizeBackendClassLevel(studentData!.classLevel) ||
        item.selectedClass;

      // Update working student object cleanly without modifying name/email/mobile/points/referral/password
      studentData!.primaryBoard = preservedPrimaryBoard;
      studentData!.primaryClassLevel = preservedPrimaryClass;
      studentData!.activatedClasses = activatedClasses;
      studentData!.activatedClassKeys = activatedClassKeys;
      studentData!.classSubscriptions = updatedClassMap;
      studentData!.activatedCategoryKeys = activatedCategoryKeys;
      studentData!.categorySubscriptions = updatedCatMap;
      studentData!.plan = 'premium';
      studentData!.subscriptionTier = 'premium';
      studentData!.isLifetimeFree = false;
      studentData!.planPurchasedAt = studentData!.planPurchasedAt || startDateIso;
      studentData!.planExpiresAt =
        studentData!.planExpiresAt && studentData!.planExpiresAt > expiryDateIso
          ? studentData!.planExpiresAt
          : expiryDateIso;
      studentData!.subscriptionValidityDays = PAID_SUBSCRIPTION_VALIDITY_DAYS;
      studentData!.subscriptionStatus = 'ACTIVE';
      studentData!.lastPaymentId = cleanPaymentId;
      studentData!.lastOrderId = cleanRazorpayOrderId;
      studentData!.lastPaymentAmountInr = planItem.amountInr;
      studentData!.verifiedAtUtc = verifiedAtUtcIso;
      studentData!.subscriptionUpdatedAt = verifiedAtUtcIso;
      touchedStudentIds.add(item.studentId);

      const txId = sanitizeId(`tx_${cleanPaymentId}_${item.id}`);
      const itemReceipt = `${freshOrder.receiptNumber}-${item.id.replace('item_', '')}`;
      const planLabel = planItem.requiresBoardClass
        ? `PREMIUM PLAN (${item.selectedBoard} • ${item.selectedClass}) – ₹${planItem.amountInr} – ${planItem.validityDays} Days`
        : `${planItem.title} – ₹${planItem.amountInr} – ${planItem.validityLabel}`;

      await store.setDoc(
        'transactions',
        txId,
        {
          id: txId,
          receiptNumber: itemReceipt,
          studentId: item.studentId,
          studentName: item.studentName.slice(0, 100),
          parentEmail: item.studentEmail.slice(0, 150),
          parentMobile: item.studentMobile.slice(0, 20),
          selectedBoard: planItem.requiresBoardClass ? item.selectedBoard : undefined,
          selectedClass: planItem.requiresBoardClass ? item.selectedClass : undefined,
          classLevel: item.selectedClass,
          planId: 'premium',
          planSku: item.planSku,
          activatedCategories: planItem.unlockedCategories,
          planTitle: planLabel,
          amount: planItem.amountInr,
          currency: 'INR',
          orderId: cleanRazorpayOrderId,
          paymentId: cleanPaymentId,
          bulkOrderId: targetBulkOrderId,
          paidByTenantOwnerUid: freshOrder.ownerUid,
          paidByTenantType: freshOrder.tenantType,
          paidByTenantId: freshOrder.tenantId,
          method: captureCheck.method,
          status: 'SUCCESS',
          createdAt: nowIso,
          verifiedAt: nowIso,
          membershipStartDate: startDateIso,
          membershipExpiryDate: expiryDateIso,
        },
        true
      );

      const activatedItemPatch: Partial<BulkSubscriptionOrderItemRecord> = {
        status: 'ACTIVATED',
        activatedStartDate: startDateIso,
        activatedExpiryDate: expiryDateIso,
        transactionId: txId,
        paymentId: cleanPaymentId,
        updatedAt: nowIso,
      };
      await store.setDoc(
        `bulk_subscription_orders/${targetBulkOrderId}/items`,
        item.id,
        activatedItemPatch,
        true
      );

      updatedItems.push({ ...item, ...activatedItemPatch });
      activatedCount++;
    }

    // Flush updated subscription patches strictly using merge-safe subscription fields ONLY
    for (const studentId of touchedStudentIds) {
      const s = workingStudents.get(studentId)!;
      const patch: Record<string, any> = {
        id: studentId,
        primaryBoard: s.primaryBoard,
        primaryClassLevel: s.primaryClassLevel,
        activatedClasses: s.activatedClasses,
        activatedClassKeys: s.activatedClassKeys,
        classSubscriptions: s.classSubscriptions,
        activatedCategoryKeys: s.activatedCategoryKeys,
        categorySubscriptions: s.categorySubscriptions,
        plan: s.plan,
        subscriptionTier: s.subscriptionTier,
        isLifetimeFree: false,
        planPurchasedAt: s.planPurchasedAt,
        planExpiresAt: s.planExpiresAt,
        subscriptionValidityDays: s.subscriptionValidityDays,
        subscriptionStatus: 'ACTIVE',
        lastPaymentId: cleanPaymentId,
        lastOrderId: cleanRazorpayOrderId,
        lastPaymentAmountInr: s.lastPaymentAmountInr,
        verifiedAtUtc: s.verifiedAtUtc,
        subscriptionUpdatedAt: s.subscriptionUpdatedAt,
      };
      if (s.board) patch.board = s.board;
      if (s.classLevel) patch.classLevel = s.classLevel;
      if (s.activatedBoard) patch.activatedBoard = s.activatedBoard;
      if (s.activatedClassLevel) patch.activatedClassLevel = s.activatedClassLevel;
      await store.setDoc('students', studentId, patch, true);
    }

    const { failureReason: _ignoredFailure, ...cleanFreshOrder } = freshOrder as BulkSubscriptionOrderRecord & {
      failureReason?: string;
    };
    const finalOrder: BulkSubscriptionOrderRecord = {
      ...cleanFreshOrder,
      status: 'ACTIVATED',
      paymentId: cleanPaymentId,
      paymentMethod: captureCheck.method,
      activatedCount,
      verifiedAt: nowIso,
      updatedAt: nowIso,
    };
    await store.setDoc('bulk_subscription_orders', targetBulkOrderId, finalOrder, false);
    await store.setDoc(
      'bulk_payment_locks',
      lockId,
      { status: 'ACTIVATED', updatedAt: nowIso },
      true
    );

    return {
      statusCode: 200,
      body: stripSensitiveFields({
        success: true,
        alreadyProcessed: false,
        bulkCheckout: true,
        bulkOrderId: targetBulkOrderId,
        razorpayOrderId: cleanRazorpayOrderId,
        paymentId: cleanPaymentId,
        method: captureCheck.method,
        activatedCount,
        order: finalOrder,
        items: updatedItems,
        message: `Verified Razorpay payment ${cleanPaymentId} and activated ${activatedCount} bulk subscription(s).`,
      }),
    };
  });
}

/**
 * Records payment failure or cancellation without activating any subscriptions.
 * Never downgrades an already-ACTIVATED order.
 */
export async function recordBulkSubscriptionPaymentFailure(params: {
  caller?: BulkCallerContext;
  isWebhook?: boolean;
  bulkOrderId?: string;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  outcome: 'FAILED' | 'CANCELLED';
  reason?: string;
  adapters?: Partial<BulkSubscriptionServiceAdapters>;
}): Promise<{
  statusCode: number;
  body: Record<string, any>;
}> {
  const { store } = getDefaultAdapters(params.adapters);
  if (!store.isConfigured()) {
    return {
      statusCode: 503,
      body: { success: false, error: 'Firebase Admin SDK is not configured on the server.' },
    };
  }

  let targetBulkOrderId = params.bulkOrderId ? sanitizeId(params.bulkOrderId) : '';
  let orderData = targetBulkOrderId
    ? await store.getDoc('bulk_subscription_orders', targetBulkOrderId)
    : null;

  if (!orderData && params.razorpayOrderId) {
    const found = await store.queryWhereEquals(
      'bulk_subscription_orders',
      'razorpayOrderId',
      String(params.razorpayOrderId).trim(),
      2
    );
    if (found[0]) {
      targetBulkOrderId = found[0].id;
      orderData = found[0].data;
    }
  }

  if (!orderData || !targetBulkOrderId) {
    return { statusCode: 404, body: { success: false, error: 'Bulk subscription order not found.' } };
  }

  if (!params.isWebhook) {
    if (!params.caller) {
      return { statusCode: 401, body: { success: false, error: 'Authentication required.' } };
    }
    if (!params.caller.isAdmin && orderData.ownerUid !== params.caller.uid) {
      return {
        statusCode: 403,
        body: { success: false, error: 'Forbidden: Cannot modify another tenant bulk order.' },
      };
    }
  }

  if (orderData.status === 'ACTIVATED') {
    return {
      statusCode: 200,
      body: stripSensitiveFields({
        success: true,
        alreadyActivated: true,
        order: orderData,
        message: 'Order is already activated; late failure/cancel event ignored safely.',
      }),
    };
  }

  const nowIso = new Date().toISOString();
  const nextStatus: BulkSubscriptionOrderStatus =
    params.outcome === 'CANCELLED' ? 'CANCELLED' : 'FAILED';
  const cleanReason = String(
    params.reason ||
      (params.outcome === 'CANCELLED'
        ? 'Checkout cancelled by user before payment completion.'
        : 'Payment failed or declined.')
  ).slice(0, 400);

  const updatedOrder: BulkSubscriptionOrderRecord = {
    ...(orderData as BulkSubscriptionOrderRecord),
    status: nextStatus,
    ...(params.razorpayPaymentId ? { paymentId: String(params.razorpayPaymentId).trim() } : {}),
    failureReason: cleanReason,
    updatedAt: nowIso,
  };
  await store.setDoc('bulk_subscription_orders', targetBulkOrderId, updatedOrder, true);

  const items = await store.listCollection(`bulk_subscription_orders/${targetBulkOrderId}/items`, 600);
  for (const item of items) {
    if (item.data?.status === 'PENDING') {
      await store.setDoc(
        `bulk_subscription_orders/${targetBulkOrderId}/items`,
        item.id,
        { status: nextStatus, updatedAt: nowIso },
        true
      );
    }
  }

  return {
    statusCode: 200,
    body: stripSensitiveFields({
      success: true,
      canRetry: true,
      order: updatedOrder,
      message: `Bulk order marked as ${nextStatus}. Zero subscriptions activated; safe to retry.`,
    }),
  };
}

/**
 * Tenant-isolated listing of bulk subscription orders.
 */
export async function listBulkSubscriptionOrdersForCaller(params: {
  caller: BulkCallerContext;
  adapters?: Partial<BulkSubscriptionServiceAdapters>;
}): Promise<{ statusCode: number; body: Record<string, any> }> {
  const { store } = getDefaultAdapters(params.adapters);
  if (!store.isConfigured()) {
    return {
      statusCode: 503,
      body: { success: false, error: 'Firebase Admin SDK is not configured on the server.' },
    };
  }

  const rows = params.caller.isAdmin
    ? await store.listCollection('bulk_subscription_orders', 300)
    : await store.queryWhereEquals('bulk_subscription_orders', 'ownerUid', params.caller.uid, 200);

  const orders = rows
    .map((r) => stripSensitiveFields(r.data as BulkSubscriptionOrderRecord))
    .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));

  return {
    statusCode: 200,
    body: {
      success: true,
      orders,
      catalog: PLAN_CATALOG,
    },
  };
}

/**
 * Tenant-isolated detail view of a specific bulk subscription order and its student line items.
 */
export async function getBulkSubscriptionOrderDetailForCaller(params: {
  caller: BulkCallerContext;
  bulkOrderId: string;
  adapters?: Partial<BulkSubscriptionServiceAdapters>;
}): Promise<{ statusCode: number; body: Record<string, any> }> {
  const { store } = getDefaultAdapters(params.adapters);
  if (!store.isConfigured()) {
    return {
      statusCode: 503,
      body: { success: false, error: 'Firebase Admin SDK is not configured on the server.' },
    };
  }

  const cleanOrderId = sanitizeId(params.bulkOrderId);
  const orderData = await store.getDoc('bulk_subscription_orders', cleanOrderId);
  if (!orderData) {
    return { statusCode: 404, body: { success: false, error: `Bulk order "${cleanOrderId}" not found.` } };
  }

  if (!params.caller.isAdmin && orderData.ownerUid !== params.caller.uid) {
    return {
      statusCode: 403,
      body: {
        success: false,
        error: 'Forbidden: You do not have permission to view another organization’s bulk order.',
      },
    };
  }

  const itemDocs = await store.listCollection(`bulk_subscription_orders/${cleanOrderId}/items`, 600);
  const items = itemDocs
    .map((d) => stripSensitiveFields(d.data as BulkSubscriptionOrderItemRecord))
    .sort((a, b) => a.id.localeCompare(b.id));

  return {
    statusCode: 200,
    body: {
      success: true,
      order: stripSensitiveFields(orderData),
      items,
    },
  };
}

/**
 * Inspects whether an incoming Razorpay webhook event belongs to a Bulk Checkout order.
 */
export function isBulkCheckoutWebhookPayload(
  paymentEntity?: Record<string, any>,
  orderEntity?: Record<string, any>
): { isBulk: boolean; bulkOrderId?: string; razorpayOrderId?: string } {
  const notes = {
    ...(orderEntity?.notes || {}),
    ...(paymentEntity?.notes || {}),
  };
  const bulkOrderId = String(notes.bulkOrderId || '').trim();
  const isBulk = String(notes.bulkCheckout || '').toLowerCase() === 'true' || Boolean(bulkOrderId);
  const razorpayOrderId = String(paymentEntity?.order_id || orderEntity?.id || '').trim();
  return {
    isBulk,
    bulkOrderId: bulkOrderId || undefined,
    razorpayOrderId: razorpayOrderId || undefined,
  };
}
