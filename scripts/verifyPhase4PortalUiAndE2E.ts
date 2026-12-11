/**
 * Phase 4 Automated Verification Suite:
 * - Portal Scoping & Card Copy (Teacher, School, Institute ONLY; never Student/Parent/Home)
 * - Strict Multi-Tenant Local & Server Isolation (School A != School B, Teacher 1 != Teacher 2, Institute A != Institute B)
 * - Deterministic Cart Signature & Double-Submit Idempotency Helpers
 * - Combined Razorpay Checkout E2E Across Teacher, School & Institute Portals (Server Quote -> Signature Verify -> Activation -> Cancel/Fail/Retry -> No Password Exposure)
 * - Mobile Compatibility Layout & Live Server Port 3000 HTTP Smoke Checks
 */
import assert from 'assert';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

// Mock minimal Vite env / localStorage BEFORE importing services referencing Firebase
if (typeof (globalThis as any).localStorage === 'undefined') {
  const memStore = new Map<string, string>();
  (globalThis as any).localStorage = {
    getItem: (k: string) => (memStore.has(k) ? memStore.get(k)! : null),
    setItem: (k: string, v: string) => memStore.set(k, String(v)),
    removeItem: (k: string) => memStore.delete(k),
    clear: () => memStore.clear(),
  };
}

import { PORTAL_NAV_DEFINITIONS } from '../src/components/portals/portalNavConfig';
import { ADMIN_SUBSECTIONS } from '../src/components/admin/adminCatalogConfig';
import {
  buildBulkCartSignature,
  createDeterministicCheckoutIdempotencyKey,
  filterOwnedTenantRecords,
} from '../src/services/bulkPortalService';
import {
  buildSampleBulkWorkbookBytes,
  BULK_SAMPLE_PRESETS,
} from '../src/utils/bulkRegistrationExcel';
import {
  approveBulkRegistrationBatch,
  listBulkBatchesForCaller,
  listLinkedStudentsForCaller,
  submitBulkRegistrationUpload,
  type BulkAuthAdapter,
  type BulkCallerContext,
  type BulkStoreAdapter,
} from '../server/bulkRegistrationService';
import {
  calculateBulkSubscriptionQuote,
  createBulkSubscriptionOrder,
  listBulkSubscriptionOrdersForCaller,
  recordBulkSubscriptionPaymentFailure,
  verifyAndActivateBulkSubscriptionPayment,
  type BulkRazorpayGatewayAdapter,
} from '../server/bulkSubscriptionService';

class InMemoryBulkStore implements BulkStoreAdapter {
  public collections = new Map<string, Map<string, Record<string, any>>>();
  isConfigured(): boolean {
    return true;
  }
  private col(colPath: string): Map<string, Record<string, any>> {
    if (!this.collections.has(colPath)) this.collections.set(colPath, new Map());
    return this.collections.get(colPath)!;
  }
  async getDoc(colPath: string, docId: string): Promise<Record<string, any> | null> {
    const d = this.col(colPath).get(docId);
    return d ? JSON.parse(JSON.stringify(d)) : null;
  }
  async setDoc(
    colPath: string,
    docId: string,
    data: Record<string, any>,
    merge = true
  ): Promise<void> {
    const c = this.col(colPath);
    const prev = merge ? c.get(docId) || {} : {};
    c.set(docId, JSON.parse(JSON.stringify({ ...prev, ...data })));
  }
  async listCollection(
    colPath: string,
    limit = 1000
  ): Promise<Array<{ id: string; data: Record<string, any> }>> {
    const out: Array<{ id: string; data: Record<string, any> }> = [];
    for (const [id, data] of this.col(colPath).entries()) {
      out.push({ id, data: JSON.parse(JSON.stringify(data)) });
      if (out.length >= limit) break;
    }
    return out;
  }
  async queryWhereEquals(
    colPath: string,
    field: string,
    value: string,
    limit = 1000
  ): Promise<Array<{ id: string; data: Record<string, any> }>> {
    const out: Array<{ id: string; data: Record<string, any> }> = [];
    for (const [id, data] of this.col(colPath).entries()) {
      if (data?.[field] === value) {
        out.push({ id, data: JSON.parse(JSON.stringify(data)) });
        if (out.length >= limit) break;
      }
    }
    return out;
  }
}

class InMemoryBulkAuth implements BulkAuthAdapter {
  public usersByEmail = new Map<string, { uid: string; email: string }>();
  private seq = 100;
  isConfigured(): boolean {
    return true;
  }
  async getUserByEmail(email: string): Promise<{ uid: string; email?: string } | null> {
    return this.usersByEmail.get(email.toLowerCase()) || null;
  }
  async createUser(params: {
    email: string;
    password: string;
    displayName: string;
  }): Promise<{ uid: string; email?: string }> {
    this.seq += 1;
    const uid = `phase4_stu_${this.seq}`;
    const u = { uid, email: params.email.toLowerCase() };
    this.usersByEmail.set(u.email, u);
    return u;
  }
  async generatePasswordResetLink(email: string): Promise<string> {
    return `https://mystudyzone.in/__/auth/action?mode=resetPassword&oobCode=ok_${encodeURIComponent(
      email
    )}`;
  }
}

class MockRazorpayGateway implements BulkRazorpayGatewayAdapter {
  public keyId = 'rzp_live_Phase4MockKey';
  public keySecret = 'phase4_mock_secret_only_for_hmac_verification';
  public capturedIds = new Set<string>();
  public orderSeq = 0;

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
    return 'LIVE';
  }
  async createOrder(params: {
    amountPaise: number;
    currency: 'INR';
    receipt: string;
  }): Promise<{ id: string; amount: number; currency: string; receipt?: string }> {
    this.orderSeq += 1;
    return {
      id: `order_p4_${this.orderSeq}`,
      amount: params.amountPaise,
      currency: params.currency,
      receipt: params.receipt,
    };
  }
  async verifyAndCapturePayment(params: {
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
    error?: string;
  }> {
    if (!this.capturedIds.has(params.paymentId)) {
      return {
        confirmed: false,
        status: 'failed',
        paymentId: params.paymentId,
        orderId: params.expectedOrderId,
        amountPaise: params.expectedAmountPaise,
        currency: 'INR',
        method: params.fallbackMethod || 'UPI',
        error: 'Not captured in gateway',
      };
    }
    return {
      confirmed: true,
      status: 'captured',
      paymentId: params.paymentId,
      orderId: params.expectedOrderId,
      amountPaise: params.expectedAmountPaise,
      currency: 'INR',
      method: params.fallbackMethod || 'UPI',
    };
  }
  signCheckout(razorpayOrderId: string, razorpayPaymentId: string): string {
    return crypto
      .createHmac('sha256', this.keySecret)
      .update(`${razorpayOrderId}|${razorpayPaymentId}`)
      .digest('hex');
  }
}

function readRepoFile(relPath: string): string {
  return fs.readFileSync(path.resolve(process.cwd(), relPath), 'utf8');
}

async function runTests() {
  let passed = 0;
  const pass = (label: string) => {
    passed += 1;
    console.log(`PASS [${passed}]: ${label}`);
  };

  // TEST 1: Portal Sidebar & Exclusion Checks
  assert(
    PORTAL_NAV_DEFINITIONS.teacher.sidebarItems.some((i) => i.id === 'bulk-registration'),
    'Teacher portal must expose bulk-registration sidebar entry'
  );
  assert(
    PORTAL_NAV_DEFINITIONS.school_admin.sidebarItems.some((i) => i.id === 'bulk-registration'),
    'School portal must expose bulk-registration sidebar entry'
  );
  assert(
    PORTAL_NAV_DEFINITIONS.institute_admin.sidebarItems.some((i) => i.id === 'bulk-registration'),
    'Institute portal must expose bulk-registration sidebar entry'
  );
  assert(
    !PORTAL_NAV_DEFINITIONS.student.sidebarItems.some((i) => i.id === 'bulk-registration'),
    'Student portal MUST NOT expose bulk-registration'
  );
  assert(
    !PORTAL_NAV_DEFINITIONS.parent.sidebarItems.some((i) => i.id === 'bulk-registration'),
    'Parent portal MUST NOT expose bulk-registration'
  );
  assert(
    ADMIN_SUBSECTIONS.some((s) => s.id === 'bulk-approvals'),
    'Admin catalog must include bulk-approvals subsection'
  );
  pass('Portal sidebar definitions strictly enable Teacher/School/Institute and exclude Student/Parent');

  // TEST 2: Exact Required Card Copy + Student/Parent/Home Exclusion on UI Source Files
  const teacherHomeSrc = readRepoFile('src/components/portals/TeacherPortalHome.tsx');
  const schoolZoneSrc = readRepoFile('src/components/zones/SchoolCollegeZoneView.tsx');
  const instituteZoneSrc = readRepoFile('src/components/zones/CoachingInstituteZoneView.tsx');
  const bulkWorkspaceSrc = readRepoFile('src/components/portals/BulkStudentPortalWorkspace.tsx');
  const studentHomeSrc = readRepoFile('src/components/portals/StudentPortalHome.tsx');
  const parentZoneSrc = readRepoFile('src/components/zones/ParentZoneView.tsx');
  const publicHomeSrc = readRepoFile('src/components/PublicLandingHomepage.tsx');

  const requiredTitle = 'BULK STUDENT REGISTRATION';
  const requiredDesc =
    'Register multiple students together using one Excel file and manage their subscriptions through one combined payment.';

  assert(
    teacherHomeSrc.includes(requiredTitle) && teacherHomeSrc.includes(requiredDesc),
    'TeacherPortalHome must include exact BULK STUDENT REGISTRATION card copy'
  );
  assert(
    schoolZoneSrc.includes('BULK_REGISTRATION_CARD_TITLE') &&
      schoolZoneSrc.includes('BulkStudentPortalWorkspace'),
    'SchoolCollegeZoneView must render prominent card and BulkStudentPortalWorkspace'
  );
  assert(
    instituteZoneSrc.includes('BULK_REGISTRATION_CARD_TITLE') &&
      instituteZoneSrc.includes('BulkStudentPortalWorkspace'),
    'CoachingInstituteZoneView must render prominent card and BulkStudentPortalWorkspace'
  );
  assert(
    bulkWorkspaceSrc.includes(requiredTitle) && bulkWorkspaceSrc.includes(requiredDesc),
    'BulkStudentPortalWorkspace must display required title & description'
  );
  for (const [name, src] of [
    ['StudentPortalHome', studentHomeSrc],
    ['ParentZoneView', parentZoneSrc],
    ['PublicLandingHomepage', publicHomeSrc],
  ]) {
    assert(
      !src.includes('bulk-registration') &&
        !src.includes('BulkStudentPortalWorkspace') &&
        !src.includes(requiredTitle),
      `${name} must NOT contain any bulk student registration UI`
    );
  }
  pass('Exact dashboard card copy present across all 3 portals and 0 leakage into Student/Parent/Home');

  // TEST 3: Android Mobile Compatibility & Anti-Slop UI Discipline
  assert(
    bulkWorkspaceSrc.includes('min-h-[44px]') &&
      bulkWorkspaceSrc.includes('md:hidden') &&
      bulkWorkspaceSrc.includes('hidden md:block') &&
      bulkWorkspaceSrc.includes('tabular-nums'),
    'BulkStudentPortalWorkspace must support >=44px Android touch targets & responsive mobile cards'
  );
  assert(
    !bulkWorkspaceSrc.includes('animate-pulse') && !bulkWorkspaceSrc.includes('border-l-4'),
    'BulkStudentPortalWorkspace must adhere to clean UI discipline'
  );
  pass('Android mobile touch targets (>=44px), responsive mobile cards, and tabular numbers verified');

  // TEST 4: Local Multi-Tenant Isolation Helpers (Schools & Institutes)
  const sampleTenants = [
    { id: 'sch_A', ownerUserId: 'uid_school_A', name: 'Alpha School' },
    { id: 'sch_B', ownerUserId: 'uid_school_B', name: 'Beta School' },
    { id: 'sch_legacy', ownerUserId: '', name: 'Legacy' },
  ];
  const aOwned = filterOwnedTenantRecords(sampleTenants, 'uid_school_A', false);
  const bOwned = filterOwnedTenantRecords(sampleTenants, 'uid_school_B', false);
  const guestOwned = filterOwnedTenantRecords(sampleTenants, '', false);
  const adminOwned = filterOwnedTenantRecords(sampleTenants, 'uid_admin', true);
  assert.deepStrictEqual(aOwned.map((x) => x.id), ['sch_A']);
  assert.deepStrictEqual(bOwned.map((x) => x.id), ['sch_B']);
  assert.deepStrictEqual(guestOwned, []);
  assert.strictEqual(adminOwned.length, 3);
  pass('Local tenant isolation helper strictly isolates School A, School B, and guests');

  // TEST 5: Client Cart Signature & Idempotency Key Generation
  const cart1 = [
    { studentId: 's2', planSku: 'BOARD_CLASS' as const, selectedBoard: 'CBSE' as const, selectedClass: 'Class 6' as const },
    { studentId: 's1', planSku: 'BOARD_CLASS' as const, selectedBoard: 'Maharashtra' as const, selectedClass: 'Class 5' as const },
  ];
  const cart1Reordered = [cart1[1], cart1[0]];
  assert.strictEqual(
    buildBulkCartSignature(cart1, 'teacher'),
    buildBulkCartSignature(cart1Reordered, 'teacher'),
    'Cart signature must be order-independent for double-click stability'
  );
  const k1 = createDeterministicCheckoutIdempotencyKey('teacher', cart1, 'n1');
  const k2 = createDeterministicCheckoutIdempotencyKey('teacher', cart1Reordered, 'n1');
  const k3 = createDeterministicCheckoutIdempotencyKey(
    'teacher',
    [{ studentId: 's1', planSku: 'SCHOLARSHIP_COMBO' }],
    'n1'
  );
  assert.strictEqual(k1, k2);
  assert.notStrictEqual(k1, k3);
  pass('Deterministic idempotency keys dedupe identical carts and rotate on modification');

  // TEST 6: End-to-End Across ALL 3 Portals (Teacher, Verified School, Verified Institute) + Strict Isolation + Payment Verification/Cancel/Retry
  const store = new InMemoryBulkStore();
  const auth = new InMemoryBulkAuth();
  const rzp = new MockRazorpayGateway();

  const existingStudentPasswordHashBefore = 'EXISTING_USER_BCRYPT_OR_FIREBASE_HASH_UNTOUCHED';
  await store.setDoc('students', 'existing_stu_shared', {
    id: 'existing_stu_shared',
    name: 'Existing Student',
    email: 'existing.shared@example.com',
    mobile: '9876500001',
    board: 'Maharashtra',
    classLevel: 'Class 5',
    accountRole: 'student',
    plan: 'free',
    passwordHash: existingStudentPasswordHashBefore,
    activatedClassKeys: [],
    classSubscriptions: {},
  });

  // Seed verified Teacher 1, Teacher 2, School A, Institute A
  await store.setDoc('portal_roles', 'uid_teacher_1', {
    id: 'uid_teacher_1',
    role: 'teacher',
    displayName: 'Teacher One',
    email: 'teacher1@example.com',
    verificationStatus: 'VERIFIED',
  });
  await store.setDoc('portal_roles', 'uid_teacher_2', {
    id: 'uid_teacher_2',
    role: 'teacher',
    displayName: 'Teacher Two',
    email: 'teacher2@example.com',
    verificationStatus: 'VERIFIED',
  });
  await store.setDoc('portal_roles', 'uid_school_1', {
    id: 'uid_school_1',
    role: 'school_admin',
    displayName: 'School One Principal',
    email: 'school1@example.com',
    institutionId: 'inst_school_1',
    verificationStatus: 'VERIFIED',
  });
  await store.setDoc('institutions', 'inst_school_1', {
    id: 'inst_school_1',
    ownerUserId: 'uid_school_1',
    institutionName: 'Sahyadri Vidyalaya',
    verificationStatus: 'VERIFIED',
  });
  await store.setDoc('portal_roles', 'uid_inst_1', {
    id: 'uid_inst_1',
    role: 'institute_admin',
    displayName: 'Institute Director',
    email: 'inst1@example.com',
    instituteId: 'acad_inst_1',
    verificationStatus: 'VERIFIED',
  });
  await store.setDoc('coaching_institutes', 'acad_inst_1', {
    id: 'acad_inst_1',
    ownerUserId: 'uid_inst_1',
    instituteName: 'Vision Coaching Institute',
    verificationStatus: 'VERIFIED',
  });

  const adminCaller: BulkCallerContext = {
    uid: 'uid_super_admin',
    email: 'admin@mystudyzone.in',
    emailVerified: true,
    isAdmin: true,
  };

  const sampleB64 = Buffer.from(
    buildSampleBulkWorkbookBytes(BULK_SAMPLE_PRESETS.school_general.id)
  ).toString('base64');

  // 6a. Upload via Teacher 1, School 1, Institute 1
  for (const portalCase of [
    { uid: 'uid_teacher_1', email: 'teacher1@example.com', type: 'teacher' as const },
    { uid: 'uid_school_1', email: 'school1@example.com', type: 'school_admin' as const },
    { uid: 'uid_inst_1', email: 'inst1@example.com', type: 'institute_admin' as const },
  ]) {
    const caller: BulkCallerContext = {
      uid: portalCase.uid,
      email: portalCase.email,
      emailVerified: true,
      isAdmin: false,
    };
    const up = await submitBulkRegistrationUpload({
      caller,
      fileBase64: sampleB64,
      fileName: `${portalCase.type}_students.xlsx`,
      preferredTenantType: portalCase.type,
      adapters: { store, auth },
    });
    assert.strictEqual(up.statusCode, 201, `Upload failed for ${portalCase.type}: ${up.body?.error}`);
    assert.strictEqual(up.body.batch.approvalStatus, 'PENDING_APPROVAL');

    // Before approval: zero students linked!
    const preStudents = await listLinkedStudentsForCaller({ caller, adapters: { store, auth } });
    assert.strictEqual(preStudents.body.students.length, 0);

    // Approve as Admin
    const appRes = await approveBulkRegistrationBatch({
      adminCaller,
      batchId: up.body.batch.id,
      adapters: { store, auth },
    });
    assert.strictEqual(appRes.statusCode, 200);
    assert.strictEqual(appRes.body.batch.approvalStatus, 'APPROVED');

    // Verify zero passwords anywhere in batch response
    const serialized = JSON.stringify(appRes.body).toLowerCase();
    assert(!serialized.includes('passwordhash') && !serialized.includes('"password"'));

    // After approval: linked students exist strictly for this owner
    const postStudents = await listLinkedStudentsForCaller({ caller, adapters: { store, auth } });
    assert(postStudents.body.students.length >= 3);
  }
  pass('All 3 portals (Teacher, School, Institute) upload, Admin approval & linked student creation verified');

  // 6b. Cross-portal isolation checks (Teacher 2 sees 0 of Teacher 1's batches, students, orders)
  const teacher2Caller: BulkCallerContext = {
    uid: 'uid_teacher_2',
    email: 'teacher2@example.com',
    emailVerified: true,
    isAdmin: false,
  };
  const teacher1Caller: BulkCallerContext = {
    uid: 'uid_teacher_1',
    email: 'teacher1@example.com',
    emailVerified: true,
    isAdmin: false,
  };
  const t2Batches = await listBulkBatchesForCaller({ caller: teacher2Caller, adapters: { store, auth } });
  const t2Students = await listLinkedStudentsForCaller({ caller: teacher2Caller, adapters: { store, auth } });
  assert.strictEqual(t2Batches.body.batches.length, 0, 'Teacher 2 must see 0 batches from Teacher 1');
  assert.strictEqual(t2Students.body.students.length, 0, 'Teacher 2 must see 0 students from Teacher 1');

  const t1StudentsRes = await listLinkedStudentsForCaller({ caller: teacher1Caller, adapters: { store, auth } });
  const t1StudentIds = t1StudentsRes.body.students.map((s: any) => s.studentId);
  const t2CrossQuote = await calculateBulkSubscriptionQuote({
    caller: teacher2Caller,
    selections: [{ studentId: t1StudentIds[0], planSku: 'BOARD_CLASS', selectedBoard: 'Maharashtra', selectedClass: 'Class 5' }],
    preferredTenantType: 'teacher',
    adapters: { store, auth, razorpay: rzp },
  });
  assert.strictEqual(t2CrossQuote.statusCode, 403, 'Teacher 2 must get 403 quoting Teacher 1 student');
  pass('Cross-teacher / cross-tenant isolation enforced (403 blocked unauthorized quote/roster access)');

  // 6c. Frontend cannot activate without valid signature + Combined Payment Verification + Cancel/Retry
  const selections = t1StudentIds.slice(0, 2).map((sid: string) => ({
    studentId: sid,
    planSku: 'BOARD_CLASS' as const,
    selectedBoard: 'Maharashtra' as const,
    selectedClass: 'Class 5' as const,
  }));
  const quoteRes = await calculateBulkSubscriptionQuote({
    caller: teacher1Caller,
    selections,
    preferredTenantType: 'teacher',
    adapters: { store, auth, razorpay: rzp },
  });
  assert.strictEqual(quoteRes.statusCode, 200);
  assert.strictEqual(quoteRes.body.quote.totalAmountInr, 198);

  const ord1 = await createBulkSubscriptionOrder({
    caller: teacher1Caller,
    selections,
    idempotencyKey: 'p4_order_1',
    preferredTenantType: 'teacher',
    adapters: { store, auth, razorpay: rzp },
  });
  assert.strictEqual(ord1.statusCode, 201);

  // Tampered/fake frontend signature MUST NOT activate subscription
  const fakeVerify = await verifyAndActivateBulkSubscriptionPayment({
    caller: teacher1Caller,
    bulkOrderId: ord1.body.bulkOrderId,
    razorpayOrderId: ord1.body.razorpayOrderId,
    razorpayPaymentId: 'pay_fake_p4',
    razorpaySignature: 'tampered_signature',
    adapters: { store, auth, razorpay: rzp },
  });
  assert.strictEqual(fakeVerify.statusCode, 400);
  const unactivatedStudent = await store.getDoc('students', t1StudentIds[0]);
  assert.strictEqual(unactivatedStudent?.plan, 'free', 'Subscription must remain free after bad signature');

  // Cancel & Retry flow
  const cancelRes = await recordBulkSubscriptionPaymentFailure({
    caller: teacher1Caller,
    bulkOrderId: ord1.body.bulkOrderId,
    outcome: 'CANCELLED',
    reason: 'User dismissed modal',
    adapters: { store, auth, razorpay: rzp },
  });
  assert.strictEqual(cancelRes.statusCode, 200);

  const retryOrd = await createBulkSubscriptionOrder({
    caller: teacher1Caller,
    selections,
    idempotencyKey: 'p4_order_1_retry',
    retryFromBulkOrderId: ord1.body.bulkOrderId,
    preferredTenantType: 'teacher',
    adapters: { store, auth, razorpay: rzp },
  });
  assert.strictEqual(retryOrd.statusCode, 201);
  const oldCancelled = await store.getDoc('bulk_subscription_orders', ord1.body.bulkOrderId);
  assert.strictEqual(oldCancelled?.status, 'SUPERSEDED');

  const payId = 'pay_real_p4_ok';
  rzp.capturedIds.add(payId);
  const sig = rzp.signCheckout(retryOrd.body.razorpayOrderId, payId);
  const okVerify = await verifyAndActivateBulkSubscriptionPayment({
    caller: teacher1Caller,
    bulkOrderId: retryOrd.body.bulkOrderId,
    razorpayOrderId: retryOrd.body.razorpayOrderId,
    razorpayPaymentId: payId,
    razorpaySignature: sig,
    adapters: { store, auth, razorpay: rzp },
  });
  assert.strictEqual(okVerify.statusCode, 200);
  assert.strictEqual(okVerify.body.order.status, 'ACTIVATED');

  const activatedStudent = await store.getDoc('students', t1StudentIds[0]);
  assert.strictEqual(activatedStudent?.plan, 'premium');

  // Existing student account & password hash completely untouched
  const existingCheck = await store.getDoc('students', 'existing_stu_shared');
  assert.strictEqual(existingCheck?.passwordHash, existingStudentPasswordHashBefore);

  // Order history strictly isolated
  const t1Orders = await listBulkSubscriptionOrdersForCaller({ caller: teacher1Caller, adapters: { store, auth } });
  const t2Orders = await listBulkSubscriptionOrdersForCaller({ caller: teacher2Caller, adapters: { store, auth } });
  assert.strictEqual(t1Orders.body.orders.length, 2);
  assert.strictEqual(t2Orders.body.orders.length, 0);
  pass('Combined Razorpay verify-only activation, failed-signature rejection, cancel/retry & order isolation verified');

  // TEST 7: Live Local Server Port 3000 HTTP Smoke Checks (Real Server & Static Assets)
  const baseUrl = 'http://127.0.0.1:3000';
  const healthRes = await fetch(`${baseUrl}/api/health`);
  assert.strictEqual(healthRes.status, 200, 'Live /api/health must return 200');
  const healthJson = await healthRes.json();
  assert.strictEqual(healthJson.status, 'healthy');

  const rzpCfgRes = await fetch(`${baseUrl}/api/razorpay/config`);
  assert.strictEqual(rzpCfgRes.status, 200);
  const rzpCfgJson = await rzpCfgRes.json();
  assert.strictEqual(rzpCfgJson.configured, true);

  // Fail-closed auth check on live bulk API endpoints
  const unauthBulk = await fetch(`${baseUrl}/api/bulk/eligibility`);
  assert.strictEqual(unauthBulk.status, 401, 'Live /api/bulk/eligibility must reject unauthenticated callers with 401');

  const unauthAdminBulk = await fetch(`${baseUrl}/api/admin/bulk/overview`);
  assert.strictEqual(unauthAdminBulk.status, 401, 'Live /api/admin/bulk/overview must reject unauthenticated callers with 401');

  // Static downloadable Excel templates exist & respond 200
  const tplRes = await fetch(`${baseUrl}/bulk-templates/MyStudyZone_Bulk_Student_Registration_Template.xlsx`);
  assert.strictEqual(tplRes.status, 200, 'Static Excel template asset must be served at HTTP 200');
  pass('Live port 3000 HTTP checks (/api/health, /api/razorpay/config, fail-closed 401, Excel template download) verified');

  console.log(`\nALL PHASE 4 VERIFICATION TESTS PASSED (${passed}/${passed})`);
}

runTests().catch((err) => {
  console.error('Phase 4 verification failed:', err);
  process.exit(1);
});
