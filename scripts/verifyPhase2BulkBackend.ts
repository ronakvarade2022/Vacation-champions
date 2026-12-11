import assert from 'assert';
import * as XLSXNamespace from 'xlsx';
import {
  approveBulkRegistrationBatch,
  authenticateBulkCaller,
  buildBulkStudentLinkDocId,
  getAdminBulkOverview,
  getBulkBatchDetailsOrReport,
  listBulkBatchesForCaller,
  listLinkedStudentsForCaller,
  rejectBulkRegistrationBatch,
  resolveBulkPortalEligibility,
  submitBulkRegistrationUpload,
  updatePortalBulkEligibilityByAdmin,
  type BulkAuthAdapter,
  type BulkCallerContext,
  type BulkStoreAdapter,
} from '../server/bulkRegistrationService';
import { parseAndValidateBulkExcel } from '../src/utils/bulkRegistrationExcel';

const XLSX: typeof XLSXNamespace =
  (XLSXNamespace as unknown as { CFB?: typeof XLSXNamespace.CFB }).CFB &&
  XLSXNamespace.utils
    ? XLSXNamespace
    : ((XLSXNamespace as unknown as { default?: typeof XLSXNamespace }).default ??
        XLSXNamespace);

function createXlsxBytes(rows: unknown[][], sheetName = 'Students Upload'): Uint8Array {
  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.aoa_to_sheet(rows);
  XLSX.utils.book_append_sheet(wb, ws, sheetName);
  return new Uint8Array(XLSX.write(wb, { type: 'array', bookType: 'xlsx' }) as ArrayBuffer);
}

class InMemoryBulkStore implements BulkStoreAdapter {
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

  snapshotAll(): string {
    const obj: Record<string, Record<string, any>> = {};
    for (const [k, v] of this.collections.entries()) {
      obj[k] = Object.fromEntries(v.entries());
    }
    return JSON.stringify(obj);
  }
}

class InMemoryBulkAuth implements BulkAuthAdapter {
  public usersByEmail = new Map<
    string,
    { uid: string; email: string; displayName: string; password: string }
  >();
  public resetLinksGenerated: Array<{ email: string; link: string }> = [];
  private seq = 1;

  isConfigured(): boolean {
    return true;
  }

  seedUser(uid: string, email: string, displayName: string, password = 'existing-unchanged-hash') {
    this.usersByEmail.set(email.toLowerCase(), {
      uid,
      email: email.toLowerCase(),
      displayName,
      password,
    });
  }

  async getUserByEmail(email: string): Promise<{ uid: string; email?: string } | null> {
    const u = this.usersByEmail.get(email.toLowerCase());
    return u ? { uid: u.uid, email: u.email } : null;
  }

  async createUser(params: {
    email: string;
    password: string;
    displayName: string;
    emailVerified?: boolean;
    disabled?: boolean;
  }): Promise<{ uid: string }> {
    const key = params.email.toLowerCase();
    if (this.usersByEmail.has(key)) {
      throw new Error(`auth/email-already-exists (${key})`);
    }
    const uid = `bulk_stu_${String(this.seq++).padStart(4, '0')}`;
    this.usersByEmail.set(key, {
      uid,
      email: key,
      displayName: params.displayName,
      password: params.password,
    });
    return { uid };
  }

  async generatePasswordResetLink(email: string): Promise<string> {
    const link = `https://mystudyzone.in/__/auth/action?mode=resetPassword&email=${encodeURIComponent(
      email
    )}&oobCode=ephemeral_test_code`;
    this.resetLinksGenerated.push({ email: email.toLowerCase(), link });
    return link;
  }
}

function assertNoPlaintextSecretsAnywhere(obj: unknown, contextLabel: string) {
  const serialized = JSON.stringify(obj);
  assert(
    !serialized.includes('SecretPass99!'),
    `${contextLabel} MUST NEVER retain uploaded plain-text password`
  );
  assert(
    !serialized.includes('oobCode'),
    `${contextLabel} MUST NEVER store or return reset oobCode`
  );
  assert(
    !serialized.includes('"passwordHash"'),
    `${contextLabel} MUST NEVER include passwordHash`
  );
  assert(
    !serialized.includes('"password":'),
    `${contextLabel} MUST NEVER store or return plain-text password property`
  );
  assert(
    !serialized.includes('"tempPassword":'),
    `${contextLabel} MUST NEVER store or return tempPassword property`
  );
}

async function run() {
  console.log('=== PHASE 2 BULK REGISTRATION & TENANT LINKING VERIFICATION ===');

  const store = new InMemoryBulkStore();
  const auth = new InMemoryBulkAuth();

  // Seed existing users (1 existing student with paid membership & quiz history, 1 existing parent,
  // 2 teachers [1 verified, 1 pending], 2 schools [1 verified, 1 pending], 2 institutes [1 verified, 1 pending], 1 admin)
  auth.seedUser('stu_existing_safe', 'existing.stu@example.in', 'Riya Existing Student', 'OrigStudentPass!');
  auth.seedUser('parent_existing_1', 'existing.parent@example.in', 'Sunita Parent', 'OrigParentPass!');
  auth.seedUser('teacher_a', 'teachera@example.in', 'Sunita Teacher A', 'OrigTeacherAPass!');
  auth.seedUser('teacher_b', 'teacherb@example.in', 'Ramesh Teacher B', 'OrigTeacherBPass!');
  auth.seedUser('school_verified_owner', 'school.ok@example.in', 'Principal Kulkarni');
  auth.seedUser('school_pending_owner', 'school.pending@example.in', 'Principal Pending');
  auth.seedUser('inst_verified_owner', 'inst.ok@example.in', 'Director Joshi');
  auth.seedUser('inst_pending_owner', 'inst.pending@example.in', 'Director Pending');

  const originalExistingStudentDoc = {
    id: 'stu_existing_safe',
    firebaseUid: 'stu_existing_safe',
    name: 'Riya Existing Student',
    email: 'existing.stu@example.in',
    mobile: '9822000001',
    board: 'Maharashtra',
    classLevel: 'Class 5',
    plan: 'premium',
    points: 1450,
    referralCode: 'RIYA1450',
    accountRole: 'student',
  };
  await store.setDoc('students', 'stu_existing_safe', originalExistingStudentDoc, false);

  const originalParentDoc = {
    id: 'parent_existing_1',
    firebaseUid: 'parent_existing_1',
    name: 'Sunita Parent',
    email: 'existing.parent@example.in',
    mobile: '9822000002',
    linkedStudentIds: ['stu_existing_safe'],
  };
  await store.setDoc('parents', 'parent_existing_1', originalParentDoc, false);

  // Teacher A (VERIFIED) & Teacher B (initially PENDING_VERIFICATION)
  await store.setDoc(
    'portal_roles',
    'teacher_a',
    {
      id: 'teacher_a',
      role: 'teacher',
      displayName: 'Sunita Teacher A',
      email: 'teachera@example.in',
      mobile: '9822000011',
      verificationStatus: 'VERIFIED',
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
    },
    false
  );
  await store.setDoc(
    'portal_roles',
    'teacher_b',
    {
      id: 'teacher_b',
      role: 'teacher',
      displayName: 'Ramesh Teacher B',
      email: 'teacherb@example.in',
      mobile: '9822000012',
      verificationStatus: 'PENDING_VERIFICATION',
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
    },
    false
  );

  // Verified School + Pending School
  await store.setDoc(
    'institutions',
    'school_inst_verified',
    {
      id: 'school_inst_verified',
      ownerUserId: 'school_verified_owner',
      institutionName: 'Vidya Niketan Verified High School',
      verificationStatus: 'VERIFIED',
    },
    false
  );
  await store.setDoc(
    'portal_roles',
    'school_verified_owner',
    {
      id: 'school_verified_owner',
      role: 'school_admin',
      displayName: 'Principal Kulkarni',
      email: 'school.ok@example.in',
      mobile: '9822000021',
      institutionId: 'school_inst_verified',
      verificationStatus: 'VERIFIED',
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
    },
    false
  );

  await store.setDoc(
    'institutions',
    'school_inst_pending',
    {
      id: 'school_inst_pending',
      ownerUserId: 'school_pending_owner',
      institutionName: 'New Horizon Pending School',
      verificationStatus: 'PENDING_VERIFICATION',
    },
    false
  );
  await store.setDoc(
    'portal_roles',
    'school_pending_owner',
    {
      id: 'school_pending_owner',
      role: 'school_admin',
      displayName: 'Principal Pending',
      email: 'school.pending@example.in',
      mobile: '9822000022',
      institutionId: 'school_inst_pending',
      verificationStatus: 'PENDING_VERIFICATION',
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
    },
    false
  );

  // Verified Institute + Pending Institute
  await store.setDoc(
    'coaching_institutes',
    'coach_inst_verified',
    {
      id: 'coach_inst_verified',
      ownerUserId: 'inst_verified_owner',
      instituteName: 'Apex Verified Coaching Institute',
      verificationStatus: 'VERIFIED',
    },
    false
  );
  await store.setDoc(
    'portal_roles',
    'inst_verified_owner',
    {
      id: 'inst_verified_owner',
      role: 'institute_admin',
      displayName: 'Director Joshi',
      email: 'inst.ok@example.in',
      mobile: '9822000031',
      instituteId: 'coach_inst_verified',
      verificationStatus: 'VERIFIED',
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
    },
    false
  );

  await store.setDoc(
    'coaching_institutes',
    'coach_inst_pending',
    {
      id: 'coach_inst_pending',
      ownerUserId: 'inst_pending_owner',
      instituteName: 'Unverified Coaching Academy',
      verificationStatus: 'PENDING_VERIFICATION',
    },
    false
  );
  await store.setDoc(
    'portal_roles',
    'inst_pending_owner',
    {
      id: 'inst_pending_owner',
      role: 'institute_admin',
      displayName: 'Director Pending',
      email: 'inst.pending@example.in',
      mobile: '9822000032',
      instituteId: 'coach_inst_pending',
      verificationStatus: 'PENDING_VERIFICATION',
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
    },
    false
  );

  const callerAdmin: BulkCallerContext = {
    uid: 'admin_root',
    email: 'ronakvarade2022@gmail.com',
    emailVerified: true,
    isAdmin: true,
  };
  const callerStudent: BulkCallerContext = {
    uid: 'stu_existing_safe',
    email: 'existing.stu@example.in',
    emailVerified: true,
    isAdmin: false,
  };
  const callerParent: BulkCallerContext = {
    uid: 'parent_existing_1',
    email: 'existing.parent@example.in',
    emailVerified: true,
    isAdmin: false,
  };
  const callerTeacherA: BulkCallerContext = {
    uid: 'teacher_a',
    email: 'teachera@example.in',
    emailVerified: true,
    isAdmin: false,
  };
  const callerTeacherB: BulkCallerContext = {
    uid: 'teacher_b',
    email: 'teacherb@example.in',
    emailVerified: true,
    isAdmin: false,
  };
  const callerSchoolVerified: BulkCallerContext = {
    uid: 'school_verified_owner',
    email: 'school.ok@example.in',
    emailVerified: true,
    isAdmin: false,
  };
  const callerSchoolPending: BulkCallerContext = {
    uid: 'school_pending_owner',
    email: 'school.pending@example.in',
    emailVerified: true,
    isAdmin: false,
  };
  const callerInstVerified: BulkCallerContext = {
    uid: 'inst_verified_owner',
    email: 'inst.ok@example.in',
    emailVerified: true,
    isAdmin: false,
  };
  const callerInstPending: BulkCallerContext = {
    uid: 'inst_pending_owner',
    email: 'inst.pending@example.in',
    emailVerified: true,
    isAdmin: false,
  };

  // TEST 1: Unauthenticated caller fails closed with 401
  const unauthRes = await authenticateBulkCaller({});
  assert.strictEqual(unauthRes.ok, false);
  if (!unauthRes.ok) {
    assert.strictEqual(unauthRes.statusCode, 401);
  }
  console.log('PASS 1: Unauthenticated request rejected with 401.');

  // TEST 2: Portal eligibility enforcement (Student, Parent, Pending Teacher/School/Institute blocked; Verified allowed)
  const dummyValidBytes = createXlsxBytes([
    [
      'Serial Number',
      'Student Full Name *',
      'Parent Name',
      'Email Address *',
      'Mobile Number *',
      'Board *',
      'Class *',
      'Medium',
    ],
    ['1', 'Test Dummy', 'Parent', 'dummy.user@example.in', '9800011122', 'Maharashtra', 'Class 4', 'English'],
  ]);
  const dummyB64 = Buffer.from(dummyValidBytes).toString('base64');

  for (const [label, c] of [
    ['Student', callerStudent],
    ['Parent', callerParent],
    ['Pending Teacher', callerTeacherB],
    ['Pending School', callerSchoolPending],
    ['Pending Institute', callerInstPending],
  ] as const) {
    const elig = await resolveBulkPortalEligibility(c, store);
    assert.strictEqual(elig.eligible, false, `${label} must NOT be eligible`);
    const uploadTry = await submitBulkRegistrationUpload({
      caller: c,
      fileBase64: dummyB64,
      fileName: 'blocked.xlsx',
      adapters: { store, auth },
    });
    assert.strictEqual(uploadTry.statusCode, 403, `${label} upload must return 403`);
  }

  for (const [label, c, expectedType] of [
    ['Verified Teacher A', callerTeacherA, 'teacher'],
    ['Verified School', callerSchoolVerified, 'school_admin'],
    ['Verified Institute', callerInstVerified, 'institute_admin'],
  ] as const) {
    const elig = await resolveBulkPortalEligibility(c, store);
    assert.strictEqual(elig.eligible, true, `${label} MUST be eligible`);
    assert.strictEqual(elig.tenantType, expectedType);
  }
  console.log('PASS 2: Portal eligibility strictly enforced across all 5 portals & verification states.');

  // TEST 3: Non-admin blocked from approving portals; Admin approves Teacher B -> becomes eligible
  const nonAdminPortalTry = await updatePortalBulkEligibilityByAdmin({
    adminCaller: callerTeacherA,
    targetUid: 'teacher_b',
    targetRole: 'teacher',
    decision: 'VERIFIED',
    adapters: { store, auth },
  });
  assert.strictEqual(nonAdminPortalTry.statusCode, 403);

  const adminVerifyTeacherB = await updatePortalBulkEligibilityByAdmin({
    adminCaller: callerAdmin,
    targetUid: 'teacher_b',
    targetRole: 'teacher',
    decision: 'VERIFIED',
    adapters: { store, auth },
  });
  assert.strictEqual(adminVerifyTeacherB.statusCode, 200);
  const eligTeacherBNow = await resolveBulkPortalEligibility(callerTeacherB, store);
  assert.strictEqual(eligTeacherBNow.eligible, true, 'Teacher B must now be eligible after Admin approval');
  console.log('PASS 3: Admin-only portal approval verified.');

  // TEST 4: Bulk Upload Staging (PENDING_APPROVAL) + Zero Unapproved Auth Logins + Failed Rows Capture + Password Column Stripping
  const teacherABytes = createXlsxBytes([
    [
      'Serial Number',
      'Student Full Name *',
      'Parent Name',
      'Email Address *',
      'Mobile Number *',
      'Board *',
      'Class *',
      'Medium',
      'Password',
    ],
    // 1. Brand-new student 1 (with Password column that MUST be ignored)
    ['1', 'Ananya New Student', 'Rajesh', 'ananya.new@example.in', '9811100001', 'Maharashtra', 'Class 4', 'English', 'SecretPass99!'],
    // 2. Brand-new student 2
    ['2', 'Kabir New Student', '', 'kabir.new@example.in', '9811100002', 'CBSE', 'Class 6', 'Hindi', 'SecretPass99!'],
    // 3. Existing student match (same email + mobile -> stages LINK_EXISTING safely)
    ['3', 'Riya Existing Match', 'Parent Riya', 'existing.stu@example.in', '9822000001', 'Maharashtra', 'Class 5', 'English', 'SecretPass99!'],
    // 4. Existing email with WRONG mobile -> conflict (must fail, never overwrite)
    ['4', 'Wrong Mobile Match', 'Parent X', 'existing.stu@example.in', '9899999999', 'Maharashtra', 'Class 5', 'English', 'SecretPass99!'],
    // 5. Parent email collision -> portal conflict
    ['5', 'Parent Email Collision', 'Parent Y', 'existing.parent@example.in', '9811100005', 'ICSE', 'Class 7', 'English', 'SecretPass99!'],
    // 6. In-file duplicate email
    ['6', 'Duplicate Email Row', 'Parent Z', 'ananya.new@example.in', '9811100006', 'Maharashtra', 'Class 4', 'English', 'SecretPass99!'],
    // 7. Invalid mobile & board
    ['7', 'Bad Row Student', 'Parent W', 'bad.row@example.in', '12345', 'NIOS', 'Class 12', 'English', 'SecretPass99!'],
  ]);

  const authCountBeforeUpload = auth.usersByEmail.size;
  const uploadTeacherA = await submitBulkRegistrationUpload({
    caller: callerTeacherA,
    fileBase64: Buffer.from(teacherABytes).toString('base64'),
    fileName: 'TeacherA_Class4_Batch.xlsx',
    adapters: { store, auth },
  });
  assert.strictEqual(uploadTeacherA.statusCode, 201);
  assert.strictEqual(uploadTeacherA.body.validCount, 3, 'Expected 3 staged valid rows');
  assert.strictEqual(uploadTeacherA.body.failedCount, 4, 'Expected 4 failed rows');
  assert.strictEqual(uploadTeacherA.body.hasPasswordColumnIgnored, true);
  assert.strictEqual(uploadTeacherA.body.batch.approvalStatus, 'PENDING_APPROVAL');
  assert.strictEqual(
    auth.usersByEmail.size,
    authCountBeforeUpload,
    'ZERO Firebase Auth accounts may be created before Admin approval!'
  );
  assert.strictEqual(auth.resetLinksGenerated.length, 0);
  const batchIdA: string = uploadTeacherA.body.batch.id;

  // Duplicate upload of same email while PENDING_APPROVAL must guard against duplicate queuing
  const dupPendingBytes = createXlsxBytes([
    ['Serial Number', 'Student Full Name *', 'Parent Name', 'Email Address *', 'Mobile Number *', 'Board *', 'Class *', 'Medium'],
    ['1', 'Ananya Again', 'Rajesh', 'ananya.new@example.in', '9811100001', 'Maharashtra', 'Class 4', 'English'],
  ]);
  const dupPendingUpload = await submitBulkRegistrationUpload({
    caller: callerTeacherA,
    fileBase64: Buffer.from(dupPendingBytes).toString('base64'),
    fileName: 'dup_pending.xlsx',
    adapters: { store, auth },
  });
  assert.strictEqual(dupPendingUpload.statusCode, 201);
  assert.strictEqual(dupPendingUpload.body.validCount, 0);
  assert.strictEqual(dupPendingUpload.body.failedCount, 1);
  console.log('PASS 4: Bulk staging (PENDING_APPROVAL), zero pre-approval logins, password stripping & pending duplicate guard verified.');

  // TEST 5: Non-admin approval/rejection blocked (403); Admin rejection leaves zero Auth users & locks rejected batch
  const nonAdminApproveTry = await approveBulkRegistrationBatch({
    adminCaller: callerTeacherA,
    batchId: batchIdA,
    adapters: { store, auth },
  });
  assert.strictEqual(nonAdminApproveTry.statusCode, 403);

  const nonAdminRejectTry = await rejectBulkRegistrationBatch({
    adminCaller: callerTeacherB,
    batchId: batchIdA,
    reason: 'Unauthorized try',
    adapters: { store, auth },
  });
  assert.strictEqual(nonAdminRejectTry.statusCode, 403);

  // Stage a small batch and reject it by Admin
  const rejectTargetUpload = await submitBulkRegistrationUpload({
    caller: callerTeacherB,
    fileBase64: Buffer.from(
      createXlsxBytes([
        ['Serial Number', 'Student Full Name *', 'Parent Name', 'Email Address *', 'Mobile Number *', 'Board *', 'Class *', 'Medium'],
        ['1', 'Should Not Activate', 'Parent', 'rejected.stu@example.in', '9811199901', 'CBSE', 'Class 3', 'English'],
      ])
    ).toString('base64'),
    fileName: 'to_reject.xlsx',
    adapters: { store, auth },
  });
  assert.strictEqual(rejectTargetUpload.statusCode, 201);
  const rejectedBatchId = rejectTargetUpload.body.batch.id;

  const adminRejectRes = await rejectBulkRegistrationBatch({
    adminCaller: callerAdmin,
    batchId: rejectedBatchId,
    reason: 'Parent mobile numbers unverified',
    adapters: { store, auth },
  });
  assert.strictEqual(adminRejectRes.statusCode, 200);
  assert.strictEqual(adminRejectRes.body.batch.approvalStatus, 'REJECTED');
  assert.strictEqual(await auth.getUserByEmail('rejected.stu@example.in'), null, 'Rejected student must have NO Auth user');

  const approveRejectedTry = await approveBulkRegistrationBatch({
    adminCaller: callerAdmin,
    batchId: rejectedBatchId,
    adapters: { store, auth },
  });
  assert.strictEqual(approveRejectedTry.statusCode, 409, 'Rejected batch cannot be approved afterwards');
  console.log('PASS 5: Non-admin approval rejection (403) and Admin batch rejection verified.');

  // TEST 6: Admin approval creates new Auth accounts with ephemeral password + reset links, links existing student safely
  const approveARes = await approveBulkRegistrationBatch({
    adminCaller: callerAdmin,
    batchId: batchIdA,
    adapters: { store, auth },
  });
  assert.strictEqual(approveARes.statusCode, 200);
  assert.strictEqual(approveARes.body.summary.newCreatedCount, 2);
  assert.strictEqual(approveARes.body.summary.existingLinkedCount, 1);
  assert.strictEqual(approveARes.body.summary.approvalFailureCount, 0);

  const ananyaAuth = auth.usersByEmail.get('ananya.new@example.in');
  const kabirAuth = auth.usersByEmail.get('kabir.new@example.in');
  assert(ananyaAuth && kabirAuth, 'Approved new students must receive Firebase Auth users');
  assert.notStrictEqual(ananyaAuth.password, 'SecretPass99!', 'Ignored Excel password must never be used');
  assert(ananyaAuth.password.length >= 24, 'Generated ephemeral Auth password must be high entropy');
  assert.strictEqual(auth.resetLinksGenerated.length, 2, 'First-login password reset link must be generated for each new student');

  // Verify idempotent re-approval returns 200 without duplicating
  const reApproveARes = await approveBulkRegistrationBatch({
    adminCaller: callerAdmin,
    batchId: batchIdA,
    adapters: { store, auth },
  });
  assert.strictEqual(reApproveARes.statusCode, 200);
  assert.strictEqual(reApproveARes.body.alreadyApproved, true);

  // Audit zero plain-text passwords anywhere in store or API responses
  assertNoPlaintextSecretsAnywhere(approveARes, 'approveARes');
  assertNoPlaintextSecretsAnywhere(uploadTeacherA, 'uploadTeacherA');
  assertNoPlaintextSecretsAnywhere(JSON.parse(store.snapshotAll()), 'Firestore store snapshot');
  console.log('PASS 6: Admin approval, CSPRNG ephemeral password, first-login reset link & zero plain-text password audit verified.');

  // TEST 7: Multi-Teacher, Verified School, and Verified Institute linking for the SAME student(s)
  const teacherBBytes = createXlsxBytes([
    ['Serial Number', 'Student Full Name *', 'Parent Name', 'Email Address *', 'Mobile Number *', 'Board *', 'Class *', 'Medium'],
    // Existing student already linked to Teacher A
    ['1', 'Riya Existing Match', 'Parent Riya', 'existing.stu@example.in', '9822000001', 'Maharashtra', 'Class 5', 'English'],
    // Ananya newly created via Teacher A -> now ALSO linked to Teacher B!
    ['2', 'Ananya New Student', 'Rajesh', 'ananya.new@example.in', '9811100001', 'Maharashtra', 'Class 4', 'English'],
    // Brand-new student under Teacher B only
    ['3', 'Meera Only B', 'Parent Meera', 'meera.b@example.in', '9811100099', 'ICSE', 'Class 8', 'English'],
  ]);
  const uploadTeacherB = await submitBulkRegistrationUpload({
    caller: callerTeacherB,
    fileBase64: Buffer.from(teacherBBytes).toString('base64'),
    fileName: 'TeacherB_MultiLink.xlsx',
    adapters: { store, auth },
  });
  assert.strictEqual(uploadTeacherB.statusCode, 201);
  assert.strictEqual(uploadTeacherB.body.validCount, 3);
  const approveBRes = await approveBulkRegistrationBatch({
    adminCaller: callerAdmin,
    batchId: uploadTeacherB.body.batch.id,
    adapters: { store, auth },
  });
  assert.strictEqual(approveBRes.statusCode, 200);
  assert.strictEqual(approveBRes.body.summary.newCreatedCount, 1);
  assert.strictEqual(approveBRes.body.summary.existingLinkedCount, 2);

  // Verified School & Verified Institute also link stu_existing_safe
  const schoolUpload = await submitBulkRegistrationUpload({
    caller: callerSchoolVerified,
    fileBase64: Buffer.from(
      createXlsxBytes([
        ['Serial Number', 'Student Full Name *', 'Parent Name', 'Email Address *', 'Mobile Number *', 'Board *', 'Class *', 'Medium'],
        ['1', 'Riya Existing Match', 'Parent Riya', 'existing.stu@example.in', '9822000001', 'Maharashtra', 'Class 5', 'English'],
      ])
    ).toString('base64'),
    fileName: 'School_Link.xlsx',
    adapters: { store, auth },
  });
  assert.strictEqual(schoolUpload.statusCode, 201);
  await approveBulkRegistrationBatch({
    adminCaller: callerAdmin,
    batchId: schoolUpload.body.batch.id,
    adapters: { store, auth },
  });

  const instUpload = await submitBulkRegistrationUpload({
    caller: callerInstVerified,
    fileBase64: Buffer.from(
      createXlsxBytes([
        ['Serial Number', 'Student Full Name *', 'Parent Name', 'Email Address *', 'Mobile Number *', 'Board *', 'Class *', 'Medium'],
        ['1', 'Riya Existing Match', 'Parent Riya', 'existing.stu@example.in', '9822000001', 'Maharashtra', 'Class 5', 'English'],
      ])
    ).toString('base64'),
    fileName: 'Institute_Link.xlsx',
    adapters: { store, auth },
  });
  assert.strictEqual(instUpload.statusCode, 201);
  await approveBulkRegistrationBatch({
    adminCaller: callerAdmin,
    batchId: instUpload.body.batch.id,
    adapters: { store, auth },
  });

  const riyaLinks = await store.queryWhereEquals('bulk_student_links', 'studentId', 'stu_existing_safe', 50);
  assert.strictEqual(riyaLinks.length, 4, 'Same student must support Teacher A + Teacher B + School + Institute links independently');
  assert(await store.getDoc('bulk_student_links', buildBulkStudentLinkDocId('teacher', 'teacher_a', 'stu_existing_safe')));
  assert(await store.getDoc('bulk_student_links', buildBulkStudentLinkDocId('teacher', 'teacher_b', 'stu_existing_safe')));
  assert(await store.getDoc('bulk_student_links', buildBulkStudentLinkDocId('school_admin', 'school_inst_verified', 'stu_existing_safe')));
  assert(await store.getDoc('bulk_student_links', buildBulkStudentLinkDocId('institute_admin', 'coach_inst_verified', 'stu_existing_safe')));
  console.log('PASS 7: Multi-teacher, School & Institute linking for shared students verified.');

  // TEST 8: Strict Tenant Isolation across teachers/organizations
  const crossBatchTry = await getBulkBatchDetailsOrReport({
    caller: callerTeacherB,
    batchId: batchIdA,
    adapters: { store, auth },
  });
  assert.strictEqual(crossBatchTry.statusCode, 403, 'Teacher B must NOT access Teacher A batch');

  const crossReportTry = await getBulkBatchDetailsOrReport({
    caller: callerTeacherB,
    batchId: batchIdA,
    reportType: 'processed',
    adapters: { store, auth },
  });
  assert.strictEqual(crossReportTry.statusCode, 403, 'Teacher B must NOT download Teacher A reports');

  const listA = await listLinkedStudentsForCaller({ caller: callerTeacherA, adapters: { store, auth } });
  const listB = await listLinkedStudentsForCaller({ caller: callerTeacherB, adapters: { store, auth } });
  const emailsA = new Set(listA.body.students.map((s: any) => s.studentEmail));
  const emailsB = new Set(listB.body.students.map((s: any) => s.studentEmail));
  assert(emailsA.has('kabir.new@example.in') && !emailsB.has('kabir.new@example.in'), 'Teacher B must NOT see Teacher A exclusive student Kabir');
  assert(emailsB.has('meera.b@example.in') && !emailsA.has('meera.b@example.in'), 'Teacher A must NOT see Teacher B exclusive student Meera');
  assert(emailsA.has('ananya.new@example.in') && emailsB.has('ananya.new@example.in'), 'Both Teacher A & B see shared student Ananya');

  const batchesB = await listBulkBatchesForCaller({ caller: callerTeacherB, adapters: { store, auth } });
  assert(batchesB.body.batches.every((b: any) => b.ownerUid === 'teacher_b'), 'Teacher B batch list must be strictly owner-scoped');
  console.log('PASS 8: Strict cross-tenant & cross-teacher isolation verified.');

  // TEST 9: Failure Recovery Report Download -> Fix Failed Rows -> Safe Re-upload without Duplicating Valid Rows
  const processedReportRes = await getBulkBatchDetailsOrReport({
    caller: callerTeacherA,
    batchId: batchIdA,
    reportType: 'processed',
    adapters: { store, auth },
  });
  assert.strictEqual(processedReportRes.statusCode, 200);
  assert(processedReportRes.xlsxBytes);
  const procWb = XLSX.read(processedReportRes.xlsxBytes, { type: 'array' });
  assert.deepStrictEqual(procWb.SheetNames, ['Processed Rows', 'Batch Summary']);
  assertNoPlaintextSecretsAnywhere(XLSX.utils.sheet_to_json(procWb.Sheets['Processed Rows']), 'Processed Excel report');

  const failedReportRes = await getBulkBatchDetailsOrReport({
    caller: callerTeacherA,
    batchId: batchIdA,
    reportType: 'failed',
    adapters: { store, auth },
  });
  assert.strictEqual(failedReportRes.statusCode, 200);
  assert(failedReportRes.xlsxBytes);
  const failedWb = XLSX.read(failedReportRes.xlsxBytes, { type: 'array' });
  assert.deepStrictEqual(failedWb.SheetNames, ['Failed Rows', 'Fix & Re-Upload Guide']);
  const failedAoa = XLSX.utils.sheet_to_json<string[]>(failedWb.Sheets['Failed Rows'], { header: 1 });
  assert.strictEqual(failedAoa.length - 1, 4, 'Failed report must have 4 failed rows');

  // Fix the 4 failed rows inside downloaded workbook
  failedAoa[1][3] = 'recovered.stu1@example.in'; // fix wrong-mobile conflict email -> new unique email
  failedAoa[2][3] = 'recovered.stu2@example.in'; // fix parent email collision -> new unique email
  failedAoa[3][3] = 'recovered.stu3@example.in'; // fix duplicate email -> new unique email
  failedAoa[4][4] = '9811100077'; // fix bad mobile
  failedAoa[4][5] = 'ICSE'; // fix bad board
  failedAoa[4][6] = 'Class 9'; // fix bad class

  const fixedReuploadBytes = createXlsxBytes(failedAoa, 'Failed Rows');
  const parseCheckBefore = parseAndValidateBulkExcel(fixedReuploadBytes);
  assert.strictEqual(parseCheckBefore.validRows.length, 4);

  const reuploadRes = await submitBulkRegistrationUpload({
    caller: callerTeacherA,
    fileBase64: Buffer.from(fixedReuploadBytes).toString('base64'),
    fileName: 'TeacherA_Recovered_FailedRows.xlsx',
    adapters: { store, auth },
  });
  assert.strictEqual(reuploadRes.statusCode, 201);
  assert.strictEqual(reuploadRes.body.validCount, 4);
  assert.strictEqual(reuploadRes.body.failedCount, 0);

  const approveRecoveredRes = await approveBulkRegistrationBatch({
    adminCaller: callerAdmin,
    batchId: reuploadRes.body.batch.id,
    adapters: { store, auth },
  });
  assert.strictEqual(approveRecoveredRes.statusCode, 200);
  assert.strictEqual(approveRecoveredRes.body.summary.newCreatedCount, 4);
  console.log('PASS 9: Failure recovery (.xlsx Failed Rows download -> fix -> safe re-upload & approval) verified.');

  // TEST 10: Admin Overview & Existing Student / Parent / Teacher Profile Untouched Verification
  const nonAdminOverviewTry = await getAdminBulkOverview({ adminCaller: callerTeacherA, adapters: { store, auth } });
  assert.strictEqual(nonAdminOverviewTry.statusCode, 403);
  const adminOverview = await getAdminBulkOverview({ adminCaller: callerAdmin, adapters: { store, auth } });
  assert.strictEqual(adminOverview.statusCode, 200);
  assert(adminOverview.body.batches.length >= 6);

  const finalExistingStudent = await store.getDoc('students', 'stu_existing_safe');
  const finalExistingParent = await store.getDoc('parents', 'parent_existing_1');
  const finalExistingAuthStu = auth.usersByEmail.get('existing.stu@example.in');
  const finalExistingAuthParent = auth.usersByEmail.get('existing.parent@example.in');
  assert.deepStrictEqual(finalExistingStudent, originalExistingStudentDoc, 'Existing student profile/marks/plan/referral MUST remain byte-for-byte untouched');
  assert.deepStrictEqual(finalExistingParent, originalParentDoc, 'Existing parent profile MUST remain byte-for-byte untouched');
  assert.strictEqual(finalExistingAuthStu?.password, 'OrigStudentPass!', 'Existing student Auth password MUST remain untouched');
  assert.strictEqual(finalExistingAuthParent?.password, 'OrigParentPass!', 'Existing parent Auth password MUST remain untouched');
  console.log('PASS 10: Existing student, parent, auth passwords & Admin overview integrity verified.');
  console.log('=== ALL 10 PHASE 2 BACKEND VERIFICATION CHECKS PASSED ===');
}

run().catch((err) => {
  console.error('Phase 2 verification FAILED:', err);
  process.exit(1);
});
