import assert from 'assert';
import crypto from 'crypto';
import {
  calculateBulkSubscriptionQuote,
  createBulkSubscriptionOrder,
  getBulkSubscriptionOrderDetailForCaller,
  getBulkSubscriptionPlansCatalog,
  isBulkCheckoutWebhookPayload,
  listBulkSubscriptionOrdersForCaller,
  recordBulkSubscriptionPaymentFailure,
  verifyAndActivateBulkSubscriptionPayment,
  verifyBulkCheckoutSignature,
  type BulkRazorpayGatewayAdapter,
} from '../server/bulkSubscriptionService';
import type {
  BulkAuthAdapter,
  BulkCallerContext,
  BulkStoreAdapter,
} from '../server/bulkRegistrationService';
import { verifyWebhookSignature } from '../functions/webhook';
import {
  getPlanCatalogItem,
  resolvePlanSku,
} from '../src/data/planCatalog';
import { verifyRazorpaySignatureBackend } from '../firebase/index';

class InMemoryPhase3Store implements BulkStoreAdapter {
  public collections = new Map<string, Map<string, Record<string, any>>>();

  isConfigured(): boolean {
    return true;
  }

  private getCol(path: string): Map<string, Record<string, any>> {
    let col = this.collections.get(path);
    if (!col) {
      col = new Map<string, Record<string, any>>();
      this.collections.set(path, col);
    }
    return col;
  }

  async getDoc(collectionPath: string, docId: string): Promise<Record<string, any> | null> {
    const val = this.getCol(collectionPath).get(docId);
    return val ? JSON.parse(JSON.stringify(val)) : null;
  }

  async setDoc(
    collectionPath: string,
    docId: string,
    data: Record<string, any>,
    merge = true
  ): Promise<void> {
    const col = this.getCol(collectionPath);
    const clean = JSON.parse(JSON.stringify(data));
    if (merge && col.has(docId)) {
      col.set(docId, { ...col.get(docId)!, ...clean });
    } else {
      col.set(docId, clean);
    }
  }

  async queryWhereEquals(
    collectionPath: string,
    field: string,
    value: string | boolean | number,
    maxLimit = 500
  ): Promise<Array<{ id: string; data: Record<string, any> }>> {
    const col = this.getCol(collectionPath);
    const out: Array<{ id: string; data: Record<string, any> }> = [];
    for (const [id, data] of col.entries()) {
      if (data[field] === value) {
        out.push({ id, data: JSON.parse(JSON.stringify(data)) });
        if (out.length >= maxLimit) break;
      }
    }
    return out;
  }

  async listCollection(
    collectionPath: string,
    maxLimit = 1000
  ): Promise<Array<{ id: string; data: Record<string, any> }>> {
    const col = this.getCol(collectionPath);
    const out: Array<{ id: string; data: Record<string, any> }> = [];
    for (const [id, data] of col.entries()) {
      out.push({ id, data: JSON.parse(JSON.stringify(data)) });
      if (out.length >= maxLimit) break;
    }
    return out;
  }
}

class MockBulkAuthAdapter implements BulkAuthAdapter {
  isConfigured(): boolean {
    return true;
  }
  async getUserByEmail() {
    return null;
  }
  async createUser(): Promise<{ uid: string }> {
    throw new Error('Not expected during checkout tests');
  }
  async generatePasswordResetLink(): Promise<string> {
    return '';
  }
}

interface MockPaymentBehaviour {
  status: string;
  orderId: string;
  amountPaise: number;
  currency?: string;
  method?: string;
  error?: string;
}

class MockRazorpayGateway implements BulkRazorpayGatewayAdapter {
  public readonly keyId = 'rzp_test_bulk_phase3';
  public readonly keySecret = 'test_secret_key_for_phase3_hmac_123456';
  public createdOrders: Array<{
    id: string;
    amountPaise: number;
    currency: string;
    receipt: string;
    notes: Record<string, string>;
  }> = [];
  public payments = new Map<string, MockPaymentBehaviour>();
  private seq = 1;

  isConfigured(): boolean {
    return true;
  }
  getPublicKeyId(): string {
    return this.keyId;
  }
  getKeySecret(): string {
    return this.keySecret;
  }
  getMode(): 'LIVE' | 'TEST' {
    return 'TEST';
  }

  async createOrder(params: {
    amountPaise: number;
    currency: 'INR';
    receipt: string;
    notes: Record<string, string>;
  }) {
    const id = `order_mock_bulk_${String(this.seq++).padStart(4, '0')}`;
    this.createdOrders.push({
      id,
      amountPaise: params.amountPaise,
      currency: params.currency,
      receipt: params.receipt,
      notes: { ...params.notes },
    });
    return {
      id,
      amount: params.amountPaise,
      currency: params.currency,
      receipt: params.receipt,
    };
  }

  signPayment(orderId: string, paymentId: string): string {
    return crypto
      .createHmac('sha256', this.keySecret)
      .update(`${orderId}|${paymentId}`)
      .digest('hex');
  }

  seedCapturedPayment(paymentId: string, orderId: string, amountPaise: number, method = 'UPI') {
    this.payments.set(paymentId, {
      status: 'captured',
      orderId,
      amountPaise,
      currency: 'INR',
      method,
    });
  }

  seedBadPayment(paymentId: string, behavior: MockPaymentBehaviour) {
    this.payments.set(paymentId, behavior);
  }

  async verifyAndCapturePayment(params: {
    paymentId: string;
    expectedOrderId: string;
    expectedAmountPaise: number;
    fallbackMethod?: string;
  }) {
    const p = this.payments.get(params.paymentId);
    if (!p) {
      return {
        confirmed: false,
        status: 'not_found',
        paymentId: params.paymentId,
        orderId: params.expectedOrderId,
        amountPaise: 0,
        currency: 'INR',
        method: params.fallbackMethod || 'UPI',
        error: `Mock payment ${params.paymentId} does not exist.`,
      };
    }
    if (p.status === 'authorized') {
      p.status = 'captured';
    }
    if (p.status !== 'captured') {
      return {
        confirmed: false,
        status: p.status,
        paymentId: params.paymentId,
        orderId: p.orderId,
        amountPaise: p.amountPaise,
        currency: p.currency || 'INR',
        method: p.method || 'UPI',
        error: p.error || `Payment status is '${p.status}' (not captured).`,
      };
    }
    if (p.orderId !== params.expectedOrderId) {
      return {
        confirmed: false,
        status: 'captured',
        paymentId: params.paymentId,
        orderId: p.orderId,
        amountPaise: p.amountPaise,
        currency: p.currency || 'INR',
        method: p.method || 'UPI',
        error: `Order ID mismatch: expected ${params.expectedOrderId}, got ${p.orderId}.`,
      };
    }
    if (p.amountPaise !== params.expectedAmountPaise) {
      return {
        confirmed: false,
        status: 'captured',
        paymentId: params.paymentId,
        orderId: p.orderId,
        amountPaise: p.amountPaise,
        currency: p.currency || 'INR',
        method: p.method || 'UPI',
        error: `Amount mismatch: expected ${params.expectedAmountPaise} paise, received ${p.amountPaise} paise.`,
      };
    }
    return {
      confirmed: true,
      status: 'captured',
      paymentId: params.paymentId,
      orderId: p.orderId,
      amountPaise: p.amountPaise,
      currency: p.currency || 'INR',
      method: p.method || params.fallbackMethod || 'UPI',
    };
  }
}

function assertNoSensitiveLeaks(payload: unknown, label: string) {
  const s = JSON.stringify(payload);
  assert(!s.includes('"password"'), `${label} must not expose password`);
  assert(!s.includes('"passwordHash"'), `${label} must not expose passwordHash`);
  assert(!s.includes('"tempPassword"'), `${label} must not expose tempPassword`);
  assert(!s.includes('"keySecret"'), `${label} must not expose keySecret`);
  assert(!s.includes('"oobCode"'), `${label} must not expose oobCode`);
  assert(!s.includes('"razorpaySignature"'), `${label} must not echo razorpaySignature`);
}

async function run() {
  console.log('=== PHASE 3 BULK SUBSCRIPTION & RAZORPAY CHECKOUT VERIFICATION ===');

  const store = new InMemoryPhase3Store();
  const auth = new MockBulkAuthAdapter();
  const razorpay = new MockRazorpayGateway();
  const adapters = { store, auth, razorpay };

  // Callers
  const teacherA: BulkCallerContext = { uid: 'teacher_a', email: 'teachera@example.in', emailVerified: true, isAdmin: false };
  const teacherB: BulkCallerContext = { uid: 'teacher_b', email: 'teacherb@example.in', emailVerified: true, isAdmin: false };
  const verifiedSchool: BulkCallerContext = { uid: 'school_ok', email: 'school@example.in', emailVerified: true, isAdmin: false };
  const pendingSchool: BulkCallerContext = { uid: 'school_pending', email: 'pending.school@example.in', emailVerified: true, isAdmin: false };
  const verifiedInstitute: BulkCallerContext = { uid: 'inst_ok', email: 'inst@example.in', emailVerified: true, isAdmin: false };
  const pendingInstitute: BulkCallerContext = { uid: 'inst_pending', email: 'pending.inst@example.in', emailVerified: true, isAdmin: false };
  const studentCaller: BulkCallerContext = { uid: 'stu_unlinked', email: 'unlinked@example.in', emailVerified: true, isAdmin: false };

  // Seed portal roles + organizations
  await store.setDoc('portal_roles', 'teacher_a', {
    id: 'teacher_a', role: 'teacher', displayName: 'Prof. Teacher A', email: 'teachera@example.in', verificationStatus: 'VERIFIED',
  }, false);
  await store.setDoc('portal_roles', 'teacher_b', {
    id: 'teacher_b', role: 'teacher', displayName: 'Prof. Teacher B', email: 'teacherb@example.in', verificationStatus: 'VERIFIED',
  }, false);
  await store.setDoc('portal_roles', 'school_ok', {
    id: 'school_ok', role: 'school_admin', displayName: 'Saraswati Vidyalaya', email: 'school@example.in', verificationStatus: 'VERIFIED', institutionId: 'inst_school_ok',
  }, false);
  await store.setDoc('institutions', 'inst_school_ok', {
    id: 'inst_school_ok', ownerUserId: 'school_ok', institutionName: 'Saraswati Vidyalaya', verificationStatus: 'VERIFIED',
  }, false);
  await store.setDoc('portal_roles', 'school_pending', {
    id: 'school_pending', role: 'school_admin', displayName: 'Pending Vidyalaya', email: 'pending.school@example.in', verificationStatus: 'PENDING_VERIFICATION', institutionId: 'inst_school_pending',
  }, false);
  await store.setDoc('portal_roles', 'inst_ok', {
    id: 'inst_ok', role: 'institute_admin', displayName: 'Apex Coaching Academy', email: 'inst@example.in', verificationStatus: 'VERIFIED', instituteId: 'coach_ok',
  }, false);
  await store.setDoc('coaching_institutes', 'coach_ok', {
    id: 'coach_ok', ownerUserId: 'inst_ok', instituteName: 'Apex Coaching Academy', verificationStatus: 'VERIFIED',
  }, false);
  await store.setDoc('portal_roles', 'inst_pending', {
    id: 'inst_pending', role: 'institute_admin', displayName: 'Pending Coaching', email: 'pending.inst@example.in', verificationStatus: 'PENDING_VERIFICATION', instituteId: 'coach_pending',
  }, false);
  await store.setDoc('portal_roles', 'stu_unlinked', {
    id: 'stu_unlinked', role: 'student', displayName: 'Independent Student', email: 'unlinked@example.in',
  }, false);

  // Seed students (preserve untouched profile fields, points, referrals, existing subscriptions)
  const seedStudent = async (
    id: string,
    name: string,
    board: string,
    classLevel: string,
    extra: Record<string, any> = {}
  ) => {
    await store.setDoc('students', id, {
      id,
      firebaseUid: id,
      name,
      email: `${id}@example.in`,
      mobile: '9822001001',
      board,
      primaryBoard: board,
      classLevel,
      primaryClassLevel: classLevel,
      medium: 'English',
      plan: 'free',
      points: 350,
      referralCode: `REF_${id.toUpperCase()}`,
      quizHistoryCount: 12,
      accountRole: 'student',
      ...extra,
    }, false);
  };

  await seedStudent('stu_1', 'Aarav Patil', 'Maharashtra', 'Class 5', { points: 910, quizHistoryCount: 24 });
  await seedStudent('stu_2', 'Ananya Deshmukh', 'Maharashtra', 'Class 7');
  await seedStudent('stu_3', 'Kavita Joshi', 'Maharashtra', 'Class 10');
  await seedStudent('stu_4', 'Rohan Kulkarni', 'CBSE', 'Class 9');
  await seedStudent('stu_5', 'Priya Nair', 'ICSE', 'Class 8');
  await seedStudent('stu_shared', 'Shared Multi-Teacher Student', 'Maharashtra', 'Class 6');
  await seedStudent('stu_existing_paid', 'Already Active Student', 'Maharashtra', 'Class 4', {
    plan: 'premium',
    subscriptionTier: 'premium',
    activatedClasses: ['Class 4'],
    activatedClassKeys: ['Maharashtra__Class 4'],
    classSubscriptions: {
      'Maharashtra__Class 4': {
        board: 'Maharashtra',
        classLevel: 'Class 4',
        plan: 'premium',
        status: 'ACTIVE',
        purchasedAt: '2026-06-01',
        expiresAt: '2099-06-01',
        paymentId: 'pay_prior_single_001',
      },
    },
    planPurchasedAt: '2026-06-01',
    planExpiresAt: '2099-06-01',
  });
  await seedStudent('stu_unlinked', 'Independent Untouched Student', 'CBSE', 'Class 10', {
    plan: 'premium',
    points: 2020,
    referralCode: 'INDEP2020',
  });
  await seedStudent('stu_teacher_a_only', 'Teacher A Exclusive Student', 'Maharashtra', 'Class 3');
  await seedStudent('stu_inst_only', 'Institute Exclusive Student', 'Maharashtra', 'Class 10');

  const untouchSnapshotBefore = await store.getDoc('students', 'stu_unlinked');

  // Seed multi-teacher / cross-tenant links
  const linkStudent = async (
    linkId: string,
    studentId: string,
    ownerUid: string,
    tenantType: 'teacher' | 'school_admin' | 'institute_admin',
    tenantId: string
  ) => {
    await store.setDoc('bulk_student_links', linkId, {
      id: linkId,
      studentId,
      studentName: studentId,
      studentEmail: `${studentId}@example.in`,
      studentMobile: '9822001001',
      board: 'Maharashtra',
      classLevel: 'Class 5',
      medium: 'English',
      tenantType,
      tenantId,
      tenantDisplayName: tenantId,
      ownerUid,
      batchId: 'batch_seed_1',
      status: 'ACTIVE',
      linkedAt: '2026-10-01T00:00:00.000Z',
      updatedAt: '2026-10-01T00:00:00.000Z',
    }, false);
  };

  for (const sid of ['stu_1', 'stu_2', 'stu_3', 'stu_4', 'stu_5', 'stu_existing_paid', 'stu_teacher_a_only']) {
    await linkStudent(`link_ta_${sid}`, sid, 'teacher_a', 'teacher', 'teacher_a');
  }
  // Shared student linked to Teacher A, Teacher B, and Verified School
  await linkStudent('link_ta_shared', 'stu_shared', 'teacher_a', 'teacher', 'teacher_a');
  await linkStudent('link_tb_shared', 'stu_shared', 'teacher_b', 'teacher', 'teacher_b');
  await linkStudent('link_sch_shared', 'stu_shared', 'school_ok', 'school_admin', 'inst_school_ok');
  // Institute exclusive student
  await linkStudent('link_inst_only', 'stu_inst_only', 'inst_ok', 'institute_admin', 'coach_ok');

  // -------------------------------------------------------------------------
  // TEST 1: Catalog accuracy & server-side price calculation + anti-tampering
  // -------------------------------------------------------------------------
  const catalog = getBulkSubscriptionPlansCatalog();
  assert.strictEqual(catalog.currency, 'INR');
  assert(catalog.plans.length >= 8, 'Must expose full authoritative PLAN_CATALOG');

  // Browser sends tampered fake amounts (1 rupee / 9999 days) — must be completely ignored!
  const tamperedSelections = [
    { studentId: 'stu_1', planSku: 'BOARD_CLASS', selectedBoard: 'Maharashtra', selectedClass: 'Class 5', amount: 1, amountInr: 1, amountPaise: 100, validityDays: 9999 } as any,
    // Exact duplicate of stu_1 BOARD_CLASS -> must deduplicate so no accidental double charge
    { studentId: 'stu_1', planSku: 'BOARD_CLASS', selectedBoard: 'Maharashtra', selectedClass: 'Class 5' },
    // Same student ALSO selects a DIFFERENT category (SCHOLARSHIP_COMBO) -> allowed!
    { studentId: 'stu_1', planSku: 'SCHOLARSHIP_COMBO' },
    { studentId: 'stu_2', planSku: 'SCHOLARSHIP_COMBO' },
    { studentId: 'stu_3', planSku: 'TET_6M' },
    { studentId: 'stu_4', planSku: 'CTET_1Y' },
    { studentId: 'stu_5', planSku: 'TET_CTET_COMBO_1Y' },
  ];

  const quoteRes = await calculateBulkSubscriptionQuote({
    caller: teacherA,
    selections: tamperedSelections,
    adapters,
  });
  assert.strictEqual(quoteRes.statusCode, 200);
  assert(quoteRes.quote);
  assert.strictEqual(quoteRes.quote.deduplicatedCount, 1, 'Duplicate selection must be deduplicated');
  assert.strictEqual(quoteRes.quote.uniqueStudentCount, 5);
  assert.strictEqual(quoteRes.quote.lineItemCount, 6);
  // 99 + 99 + 99 + 199 + 299 + 499 = 1294
  assert.strictEqual(quoteRes.quote.totalAmountInr, 1294);
  assert.strictEqual(quoteRes.quote.totalAmountPaise, 129400);

  const badSkuRes = await calculateBulkSubscriptionQuote({
    caller: teacherA,
    selections: [{ studentId: 'stu_1', planSku: 'FREE_FOR_1_RUPEE' }],
    adapters,
  });
  assert.strictEqual(badSkuRes.statusCode, 400);
  console.log('[PASS 1] Server-authoritative multi-SKU quote accuracy, deduplication & anti-tampering verified (₹1,294 across 5 students / 6 items)');

  // -------------------------------------------------------------------------
  // TEST 2: Portal eligibility & strict cross-tenant isolation
  // -------------------------------------------------------------------------
  for (const ineligible of [pendingSchool, pendingInstitute, studentCaller]) {
    const r = await calculateBulkSubscriptionQuote({
      caller: ineligible,
      selections: [{ studentId: 'stu_1', planSku: 'BOARD_CLASS' }],
      adapters,
    });
    assert.strictEqual(r.statusCode, 403, `Ineligible caller ${ineligible.uid} must receive 403`);
  }

  // Teacher B cannot quote Teacher A's exclusive student
  const crossTenantQuote = await calculateBulkSubscriptionQuote({
    caller: teacherB,
    selections: [{ studentId: 'stu_teacher_a_only', planSku: 'BOARD_CLASS' }],
    adapters,
  });
  assert.strictEqual(crossTenantQuote.statusCode, 403);
  assert.strictEqual(crossTenantQuote.body.errorCode, 'CROSS_TENANT_FORBIDDEN');

  // Shared student CAN be quoted by Teacher B and Verified School independently
  const sharedSchoolQuote = await calculateBulkSubscriptionQuote({
    caller: verifiedSchool,
    selections: [{ studentId: 'stu_shared', planSku: 'BOARD_CLASS', selectedBoard: 'Maharashtra', selectedClass: 'Class 6' }],
    adapters,
  });
  assert.strictEqual(sharedSchoolQuote.statusCode, 200);
  assert.strictEqual(sharedSchoolQuote.quote?.totalAmountInr, 99);

  // Verified Institute can quote its own student, not School's student
  const instQuoteOwn = await calculateBulkSubscriptionQuote({
    caller: verifiedInstitute,
    selections: [{ studentId: 'stu_inst_only', planSku: 'TET_1Y' }],
    adapters,
  });
  assert.strictEqual(instQuoteOwn.statusCode, 200);
  assert.strictEqual(instQuoteOwn.quote?.totalAmountInr, 299);
  const instQuoteOther = await calculateBulkSubscriptionQuote({
    caller: verifiedInstitute,
    selections: [{ studentId: 'stu_shared', planSku: 'BOARD_CLASS' }],
    adapters,
  });
  assert.strictEqual(instQuoteOther.statusCode, 403);
  console.log('[PASS 2] Eligibility enforcement, multi-teacher shared student access & strict cross-tenant isolation verified');

  // -------------------------------------------------------------------------
  // TEST 3: Order creation, idempotencyKey reuse & NO premature activation
  // -------------------------------------------------------------------------
  const createRes1 = await createBulkSubscriptionOrder({
    caller: teacherA,
    selections: tamperedSelections,
    idempotencyKey: 'idem_teacherA_batch_01',
    adapters,
  });
  assert.strictEqual(createRes1.statusCode, 201);
  assert.strictEqual(createRes1.body.reusedExistingOrder, false);
  assert.strictEqual(createRes1.body.amount, 129400);
  assert.strictEqual(createRes1.body.amountRupees, 1294);
  assert.strictEqual(razorpay.createdOrders.length, 1);
  assert.strictEqual(razorpay.createdOrders[0].amountPaise, 129400);
  assert.strictEqual(razorpay.createdOrders[0].notes.bulkCheckout, 'true');

  // Duplicate create-order click with same idempotencyKey must reuse existing Razorpay order
  const createResDup = await createBulkSubscriptionOrder({
    caller: teacherA,
    selections: tamperedSelections,
    idempotencyKey: 'idem_teacherA_batch_01',
    adapters,
  });
  assert.strictEqual(createResDup.statusCode, 200);
  assert.strictEqual(createResDup.body.reusedExistingOrder, true);
  assert.strictEqual(createResDup.body.bulkOrderId, createRes1.body.bulkOrderId);
  assert.strictEqual(razorpay.createdOrders.length, 1, 'No second Razorpay order may be created on duplicate click');

  // Verify NO students were activated prior to payment verification
  for (const sid of ['stu_1', 'stu_2', 'stu_3', 'stu_4', 'stu_5']) {
    const sDoc = await store.getDoc('students', sid);
    assert.strictEqual(sDoc?.plan, 'free', `Student ${sid} must stay free until payment is captured`);
  }
  console.log('[PASS 3] Idempotent Razorpay order creation & zero pre-payment activation verified');

  // -------------------------------------------------------------------------
  // TEST 4: Failed signature, uncaptured/amount-tampered payment rejection & cross-tenant order access block
  // -------------------------------------------------------------------------
  const primaryBulkOrderId = createRes1.body.bulkOrderId as string;
  const primaryRzpOrderId = createRes1.body.razorpayOrderId as string;

  // Cross-tenant access to view or verify Teacher A's order must fail with 403
  const crossDetail = await getBulkSubscriptionOrderDetailForCaller({
    caller: teacherB,
    bulkOrderId: primaryBulkOrderId,
    adapters,
  });
  assert.strictEqual(crossDetail.statusCode, 403);

  // Bad signature -> 400 INVALID_SIGNATURE, zero activation
  razorpay.seedCapturedPayment('pay_bulk_good_01', primaryRzpOrderId, 129400);
  const badSigRes = await verifyAndActivateBulkSubscriptionPayment({
    caller: teacherA,
    bulkOrderId: primaryBulkOrderId,
    razorpayOrderId: primaryRzpOrderId,
    razorpayPaymentId: 'pay_bulk_good_01',
    razorpaySignature: '0'.repeat(64),
    adapters,
  });
  assert.strictEqual(badSigRes.statusCode, 400);
  assert.strictEqual(badSigRes.body.errorCode, 'INVALID_SIGNATURE');
  assert.strictEqual((await store.getDoc('students', 'stu_1'))?.plan, 'free');

  // Valid signature but payment amount mismatch in Razorpay API -> 400 PAYMENT_NOT_CAPTURED
  razorpay.seedBadPayment('pay_bulk_short_01', {
    status: 'captured',
    orderId: primaryRzpOrderId,
    amountPaise: 9900, // tampered ₹99 instead of ₹1294
  });
  const shortPaySig = razorpay.signPayment(primaryRzpOrderId, 'pay_bulk_short_01');
  const shortPayRes = await verifyAndActivateBulkSubscriptionPayment({
    caller: teacherA,
    bulkOrderId: primaryBulkOrderId,
    razorpayOrderId: primaryRzpOrderId,
    razorpayPaymentId: 'pay_bulk_short_01',
    razorpaySignature: shortPaySig,
    adapters,
  });
  assert.strictEqual(shortPayRes.statusCode, 400);
  assert.strictEqual(shortPayRes.body.errorCode, 'PAYMENT_NOT_CAPTURED');
  assert.strictEqual((await store.getDoc('students', 'stu_3'))?.plan, 'free');
  console.log('[PASS 4] Invalid signature, short-amount payment rejection & cross-tenant order access block verified');

  // -------------------------------------------------------------------------
  // TEST 5: Successful verification + concurrent webhook/verify race idempotency + profile preservation
  // -------------------------------------------------------------------------
  const validSig = razorpay.signPayment(primaryRzpOrderId, 'pay_bulk_good_01');
  const [raceVerifyClient, raceWebhook1, raceWebhook2] = await Promise.all([
    verifyAndActivateBulkSubscriptionPayment({
      caller: teacherA,
      isWebhook: false,
      bulkOrderId: primaryBulkOrderId,
      razorpayOrderId: primaryRzpOrderId,
      razorpayPaymentId: 'pay_bulk_good_01',
      razorpaySignature: validSig,
      paymentMethod: 'UPI',
      adapters,
    }),
    verifyAndActivateBulkSubscriptionPayment({
      isWebhook: true,
      bulkOrderId: primaryBulkOrderId,
      razorpayOrderId: primaryRzpOrderId,
      razorpayPaymentId: 'pay_bulk_good_01',
      paymentMethod: 'UPI',
      adapters,
    }),
    verifyAndActivateBulkSubscriptionPayment({
      isWebhook: true,
      bulkOrderId: primaryBulkOrderId,
      razorpayOrderId: primaryRzpOrderId,
      razorpayPaymentId: 'pay_bulk_good_01',
      paymentMethod: 'UPI',
      adapters,
    }),
  ]);

  assert.strictEqual(raceVerifyClient.statusCode, 200);
  assert.strictEqual(raceWebhook1.statusCode, 200);
  assert.strictEqual(raceWebhook2.statusCode, 200);

  const alreadyProcessedCount = [raceVerifyClient, raceWebhook1, raceWebhook2].filter(
    (r) => r.body.alreadyProcessed === true
  ).length;
  assert.strictEqual(alreadyProcessedCount, 2, 'Exactly 1 call must activate and 2 concurrent replays must return alreadyProcessed: true');

  const stu1After = await store.getDoc('students', 'stu_1');
  assert.strictEqual(stu1After?.plan, 'premium');
  assert.strictEqual(stu1After?.points, 910, 'Existing points must be preserved');
  assert.strictEqual(stu1After?.quizHistoryCount, 24, 'Existing quiz metadata must be preserved');
  assert.strictEqual(stu1After?.referralCode, 'REF_STU_1', 'Existing referralCode must be preserved');
  assert(stu1After?.classSubscriptions?.['Maharashtra__Class 5']?.plan === 'premium', 'stu_1 Board+Class activated');
  assert(stu1After?.categorySubscriptions?.['scholarship_4th']?.status === 'ACTIVE', 'stu_1 Scholarship Std 4 activated');
  assert(stu1After?.categorySubscriptions?.['scholarship_7th']?.status === 'ACTIVE', 'stu_1 Scholarship Std 7 activated');

  const stu3After = await store.getDoc('students', 'stu_3');
  assert(stu3After?.activatedCategoryKeys?.includes('maha_tet'), 'stu_3 maha_tet unlocked');
  const stu5After = await store.getDoc('students', 'stu_5');
  assert(
    stu5After?.activatedCategoryKeys?.includes('maha_tet') &&
      stu5After?.activatedCategoryKeys?.includes('ctet_paper_1') &&
      stu5After?.activatedCategoryKeys?.includes('ctet_paper_2'),
    'stu_5 TET+CTET Combo unlocked'
  );

  const allTxs = await store.listCollection('transactions', 500);
  const orderTxs = allTxs.filter((t) => t.data.bulkOrderId === primaryBulkOrderId);
  assert.strictEqual(orderTxs.length, 6, 'Must write exactly 6 item transaction receipts (zero duplicates from concurrent replays)');

  // Late failure webhook arriving AFTER activation must NOT downgrade activated order
  const lateFailRes = await recordBulkSubscriptionPaymentFailure({
    isWebhook: true,
    bulkOrderId: primaryBulkOrderId,
    razorpayOrderId: primaryRzpOrderId,
    outcome: 'FAILED',
    reason: 'Late out-of-order failure event',
    adapters,
  });
  assert.strictEqual(lateFailRes.statusCode, 200);
  assert.strictEqual(lateFailRes.body.alreadyActivated, true);
  assert.strictEqual((await store.getDoc('bulk_subscription_orders', primaryBulkOrderId))?.status, 'ACTIVATED');

  // Re-using same idempotencyKey after activation returns 409
  const postActDupOrder = await createBulkSubscriptionOrder({
    caller: teacherA,
    selections: tamperedSelections,
    idempotencyKey: 'idem_teacherA_batch_01',
    adapters,
  });
  assert.strictEqual(postActDupOrder.statusCode, 409);

  // Unlinked existing student remains byte-for-byte untouched
  const untouchSnapshotAfter = await store.getDoc('students', 'stu_unlinked');
  assert.deepStrictEqual(untouchSnapshotAfter, untouchSnapshotBefore, 'Unlinked student must be 100% untouched');
  console.log('[PASS 5] Concurrent verify+webhook race idempotency, multi-SKU merge & existing user preservation verified');

  // -------------------------------------------------------------------------
  // TEST 6: Cancellation, failure, retry flow, and payment-ID replay protection
  // -------------------------------------------------------------------------
  const cancelOrderRes = await createBulkSubscriptionOrder({
    caller: verifiedSchool,
    selections: [{ studentId: 'stu_shared', planSku: 'BOARD_CLASS', selectedBoard: 'Maharashtra', selectedClass: 'Class 6' }],
    adapters,
  });
  assert.strictEqual(cancelOrderRes.statusCode, 201);
  const cancelledBulkId = cancelOrderRes.body.bulkOrderId as string;

  const markCancelled = await recordBulkSubscriptionPaymentFailure({
    caller: verifiedSchool,
    bulkOrderId: cancelledBulkId,
    outcome: 'CANCELLED',
    reason: 'User closed Razorpay modal',
    adapters,
  });
  assert.strictEqual(markCancelled.statusCode, 200);
  assert.strictEqual(markCancelled.body.canRetry, true);
  assert.strictEqual((await store.getDoc('students', 'stu_shared'))?.plan, 'free');

  // Retry from cancelled bulk order
  const retryOrderRes = await createBulkSubscriptionOrder({
    caller: verifiedSchool,
    selections: [{ studentId: 'stu_shared', planSku: 'BOARD_CLASS', selectedBoard: 'Maharashtra', selectedClass: 'Class 6' }],
    retryFromBulkOrderId: cancelledBulkId,
    adapters,
  });
  assert.strictEqual(retryOrderRes.statusCode, 201);
  const retryBulkId = retryOrderRes.body.bulkOrderId as string;
  const retryRzpId = retryOrderRes.body.razorpayOrderId as string;
  assert.strictEqual((await store.getDoc('bulk_subscription_orders', cancelledBulkId))?.status, 'SUPERSEDED');

  // Attempting to reuse payment ID pay_bulk_good_01 from Teacher A's order must fail with 409 PAYMENT_ALREADY_USED
  const replayPayRes = await verifyAndActivateBulkSubscriptionPayment({
    caller: verifiedSchool,
    bulkOrderId: retryBulkId,
    razorpayOrderId: retryRzpId,
    razorpayPaymentId: 'pay_bulk_good_01',
    razorpaySignature: razorpay.signPayment(retryRzpId, 'pay_bulk_good_01'),
    adapters,
  });
  assert.strictEqual(replayPayRes.statusCode, 409);
  assert.strictEqual(replayPayRes.body.errorCode, 'PAYMENT_ALREADY_USED');

  // Pay retry order cleanly with fresh payment ID
  razorpay.seedCapturedPayment('pay_bulk_retry_02', retryRzpId, 9900, 'CARD');
  const verifyRetryRes = await verifyAndActivateBulkSubscriptionPayment({
    caller: verifiedSchool,
    bulkOrderId: retryBulkId,
    razorpayOrderId: retryRzpId,
    razorpayPaymentId: 'pay_bulk_retry_02',
    razorpaySignature: razorpay.signPayment(retryRzpId, 'pay_bulk_retry_02'),
    adapters,
  });
  assert.strictEqual(verifyRetryRes.statusCode, 200);
  assert.strictEqual(verifyRetryRes.body.activatedCount, 1);
  assert.strictEqual((await store.getDoc('students', 'stu_shared'))?.plan, 'premium');

  // Retrying an ALREADY activated order must be blocked with 409
  const retryActiveBlocked = await createBulkSubscriptionOrder({
    caller: verifiedSchool,
    selections: [{ studentId: 'stu_shared', planSku: 'BOARD_CLASS' }],
    retryFromBulkOrderId: retryBulkId,
    adapters,
  });
  assert.strictEqual(retryActiveBlocked.statusCode, 409);
  console.log('[PASS 6] Payment cancellation, safe retry flow, payment replay lock & active retry block verified');

  // -------------------------------------------------------------------------
  // TEST 7: Existing subscription extension (never truncates existing expiry)
  // -------------------------------------------------------------------------
  const extQuote = await calculateBulkSubscriptionQuote({
    caller: teacherA,
    selections: [{ studentId: 'stu_existing_paid', planSku: 'BOARD_CLASS', selectedBoard: 'Maharashtra', selectedClass: 'Class 4' }],
    adapters,
  });
  assert.strictEqual(extQuote.statusCode, 200);
  assert.strictEqual(extQuote.quote?.items[0].activationMode, 'EXTEND_EXISTING');
  assert.strictEqual(extQuote.quote?.items[0].existingExpiresAt, '2099-06-01');
  assert(extQuote.quote?.items[0].projectedExpiryDate && extQuote.quote.items[0].projectedExpiryDate > '2099-06-01');
  console.log('[PASS 7] Existing active subscription extension calculation verified');

  // -------------------------------------------------------------------------
  // TEST 8: Webhook HMAC-SHA256 verification & bulk/single payload router
  // -------------------------------------------------------------------------
  const prevWebhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
  process.env.RAZORPAY_WEBHOOK_SECRET = 'phase3_webhook_secret_test_key_987654';
  try {
    const bulkWebhookBody = Buffer.from(
      JSON.stringify({
        event: 'payment.captured',
        payload: {
          payment: {
            entity: {
              id: 'pay_wh_bulk_999',
              order_id: retryRzpId,
              amount: 9900,
              notes: { bulkCheckout: 'true', bulkOrderId: retryBulkId },
            },
          },
        },
      }),
      'utf8'
    );
    const validWhSig = crypto
      .createHmac('sha256', process.env.RAZORPAY_WEBHOOK_SECRET)
      .update(bulkWebhookBody)
      .digest('hex');

    assert.strictEqual(verifyWebhookSignature(bulkWebhookBody, validWhSig).valid, true);
    assert.strictEqual(verifyWebhookSignature(Buffer.from(bulkWebhookBody.toString('utf8').replace('9900', '100')), validWhSig).valid, false);
    assert.strictEqual(verifyWebhookSignature(bulkWebhookBody, undefined).valid, false);

    const bulkCheckYes = isBulkCheckoutWebhookPayload(
      { order_id: retryRzpId, notes: { bulkCheckout: 'true', bulkOrderId: retryBulkId } },
      undefined
    );
    assert.strictEqual(bulkCheckYes.isBulk, true);
    assert.strictEqual(bulkCheckYes.bulkOrderId, retryBulkId);

    const bulkCheckSingle = isBulkCheckoutWebhookPayload(
      { order_id: 'order_single_123', notes: { studentId: 'stu_1', planSku: 'BOARD_CLASS' } },
      undefined
    );
    assert.strictEqual(bulkCheckSingle.isBulk, false);
  } finally {
    if (prevWebhookSecret === undefined) {
      delete process.env.RAZORPAY_WEBHOOK_SECRET;
    } else {
      process.env.RAZORPAY_WEBHOOK_SECRET = prevWebhookSecret;
    }
  }
  console.log('[PASS 8] Webhook HMAC-SHA256 verification & bulk vs single-student webhook routing verified');

  // -------------------------------------------------------------------------
  // TEST 9: Single-student pricing & signature intact + zero secret leaks anywhere
  // -------------------------------------------------------------------------
  assert.strictEqual(getPlanCatalogItem('BOARD_CLASS').amountPaise, 9900);
  assert.strictEqual(getPlanCatalogItem('TET_CTET_COMBO_1Y').amountPaise, 49900);
  assert.strictEqual(resolvePlanSku('BOARD_CLASS'), 'BOARD_CLASS');
  assert.strictEqual(verifyBulkCheckoutSignature({
    razorpayOrderId: 'order_abc',
    razorpayPaymentId: 'pay_xyz',
    razorpaySignature: crypto.createHmac('sha256', 'sec123').update('order_abc|pay_xyz').digest('hex'),
    keySecret: 'sec123',
  }), true);
  assert.strictEqual(typeof verifyRazorpaySignatureBackend, 'function');

  const teacherAList = await listBulkSubscriptionOrdersForCaller({ caller: teacherA, adapters });
  const schoolList = await listBulkSubscriptionOrdersForCaller({ caller: verifiedSchool, adapters });
  assert.strictEqual(teacherAList.statusCode, 200);
  assert.strictEqual(schoolList.statusCode, 200);
  // Teacher A must not see School's orders
  assert(teacherAList.body.orders.every((o: any) => o.ownerUid === 'teacher_a'));
  assert(schoolList.body.orders.every((o: any) => o.ownerUid === 'school_ok'));

  assertNoSensitiveLeaks(quoteRes.body, 'Quote response');
  assertNoSensitiveLeaks(createRes1.body, 'Create order response');
  assertNoSensitiveLeaks(raceVerifyClient.body, 'Verify payment response');
  assertNoSensitiveLeaks(teacherAList.body, 'Order history response');
  assertNoSensitiveLeaks(Array.from(store.collections.values()).map((m) => Array.from(m.values())), 'Persisted store');
  console.log('[PASS 9] Single-student pricing compatibility, tenant-isolated order history & zero sensitive leak check verified');

  console.log('ALL 9 PHASE 3 VERIFICATION SUITES PASSED SUCCESSFULLY.');
}

run().catch((err) => {
  console.error('Phase 3 verification FAILED:', err);
  process.exit(1);
});
