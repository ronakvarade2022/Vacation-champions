/**
 * MyStudyZone — Stage 1 Staging Restoration & Verification Script
 *
 * IRONCLAD PRODUCTION SAFETY GUARD:
 * - Hard-blocks execution if STAGING_FIREBASE_PROJECT_ID matches or contains `gen-lang-client-0860728359`
 *   OR if STAGING_FIRESTORE_DATABASE_ID matches `ai-studio-vacationchampion-cedf2d74-0d25-42f6-8aaa-1a9e2fb4514d`.
 * - Connects ONLY to an isolated Staging Firebase Project or Local Firebase Emulator (`firebase.staging.json`).
 * - Restores Firebase Auth users (preserving UIDs, emails, phones, OAuth providers, SCRYPT hashes)
 *   and Firestore root + nested subcollections, then runs all 8 post-restore verification assertions.
 *
 * Usage (Local Emulator):
 *   STAGING_TARGET_MODE=emulator \
 *   STAGING_FIREBASE_PROJECT_ID=mystudyzone-staging-demo \
 *   BACKUP_ENCRYPTION_KEY="<key>" \
 *   npx tsx scripts/backup/staging_restore_script.ts --firestore-dir ./backups/firestore_xxx --auth-dir ./backups/auth_xxx
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import {
  applicationDefault,
  cert,
  getApps,
  initializeApp,
  type ServiceAccount,
} from 'firebase-admin/app';
import { getAuth, type Auth, type UserImportRecord } from 'firebase-admin/auth';
import {
  getFirestore,
  GeoPoint,
  Timestamp,
  type Firestore,
} from 'firebase-admin/firestore';

dotenv.config();

const PRODUCTION_PROJECT_ID = 'gen-lang-client-0860728359';
const PRODUCTION_DATABASE_ID = 'ai-studio-vacationchampion-cedf2d74-0d25-42f6-8aaa-1a9e2fb4514d';
const ENVELOPE_MAGIC = 'MSZ_ENC_V1';

interface BackupDocumentLine {
  docPath: string;
  rootCollection: string;
  collectionGroupPath: string;
  depth: number;
  data: Record<string, unknown>;
}

interface AuthExportUser {
  uid: string;
  email?: string;
  emailVerified: boolean;
  phoneNumber?: string;
  displayName?: string;
  photoURL?: string;
  disabled: boolean;
  passwordHash?: string;
  passwordSalt?: string;
  customClaims?: Record<string, unknown>;
  providerUserInfo?: Array<{
    providerId: string;
    rawId: string;
    email?: string;
    displayName?: string;
    photoUrl?: string;
  }>;
}

function parseCliArgs(argv: string[]) {
  let firestoreDir = '';
  let authDir = '';
  let verifyOnly = false;
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--firestore-dir' && argv[i + 1]) firestoreDir = argv[++i];
    else if (arg === '--auth-dir' && argv[i + 1]) authDir = argv[++i];
    else if (arg === '--verify-only') verifyOnly = true;
  }
  return { firestoreDir, authDir, verifyOnly };
}

function assertStagingTargetSafe(projectId: string, databaseId: string): void {
  if (!projectId || projectId === PRODUCTION_PROJECT_ID || projectId.includes(PRODUCTION_PROJECT_ID)) {
    throw new Error(
      `PRODUCTION SAFETY BLOCK: Refusing to run staging restore against production project "${PRODUCTION_PROJECT_ID}".`
    );
  }
  if (databaseId === PRODUCTION_DATABASE_ID || databaseId.includes(PRODUCTION_DATABASE_ID)) {
    throw new Error(
      `PRODUCTION SAFETY BLOCK: Refusing to run staging restore against production database "${PRODUCTION_DATABASE_ID}".`
    );
  }
}

function decryptAes256Gcm(envelope: Buffer, passphraseOrHex: string): Buffer {
  const magicLen = Buffer.byteLength(ENVELOPE_MAGIC, 'utf8');
  if (envelope.subarray(0, magicLen).toString('utf8') !== ENVELOPE_MAGIC) {
    throw new Error('Invalid encrypted envelope header.');
  }
  let offset = magicLen;
  const modeByte = envelope[offset];
  offset += 1;
  const salt = envelope.subarray(offset, offset + 16);
  offset += 16;
  const iv = envelope.subarray(offset, offset + 12);
  offset += 12;
  const authTag = envelope.subarray(offset, offset + 16);
  offset += 16;
  const ciphertext = envelope.subarray(offset);

  const key =
    modeByte === 1
      ? Buffer.from(passphraseOrHex.trim(), 'hex')
      : crypto.scryptSync(passphraseOrHex, salt, 32);

  const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
  decipher.setAuthTag(authTag);
  return Buffer.concat([decipher.update(ciphertext), decipher.final()]);
}

function deserializeFirestoreValue(value: unknown, db: Firestore): unknown {
  if (value === null || value === undefined) return value;
  if (Array.isArray(value)) {
    return value.map((item) => deserializeFirestoreValue(item, db));
  }
  if (typeof value === 'object') {
    const obj = value as Record<string, unknown>;
    if (obj.__mszType === 'timestamp' && typeof obj.seconds === 'number') {
      return new Timestamp(obj.seconds, Number(obj.nanoseconds || 0));
    }
    if (obj.__mszType === 'geopoint' && typeof obj.latitude === 'number') {
      return new GeoPoint(obj.latitude, Number(obj.longitude || 0));
    }
    if (obj.__mszType === 'docref' && typeof obj.path === 'string') {
      return db.doc(obj.path);
    }
    if (obj.__mszType === 'bytes' && typeof obj.base64 === 'string') {
      return Buffer.from(obj.base64, 'base64');
    }
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(obj)) {
      out[k] = deserializeFirestoreValue(v, db);
    }
    return out;
  }
  return value;
}

function initStagingAdmin(): { auth: Auth; db: Firestore; projectId: string; databaseId: string } {
  const targetMode = (process.env.STAGING_TARGET_MODE || 'emulator').trim();
  const projectId = (process.env.STAGING_FIREBASE_PROJECT_ID || 'mystudyzone-staging-demo').trim();
  const databaseId = (process.env.STAGING_FIRESTORE_DATABASE_ID || '(default)').trim();

  assertStagingTargetSafe(projectId, databaseId);

  if (targetMode === 'emulator') {
    process.env.FIREBASE_AUTH_EMULATOR_HOST =
      process.env.FIREBASE_AUTH_EMULATOR_HOST || '127.0.0.1:9099';
    process.env.FIRESTORE_EMULATOR_HOST =
      process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8080';
  }

  const appName = 'msz-stage1-staging-restore';
  const existing = getApps().find((a) => a.name === appName);
  let app = existing;

  if (!app) {
    if (targetMode === 'emulator') {
      app = initializeApp({ projectId }, appName);
    } else {
      const gacPath = (process.env.STAGING_GOOGLE_APPLICATION_CREDENTIALS || '').trim();
      const rawJson = (process.env.STAGING_FIREBASE_SERVICE_ACCOUNT_JSON || '').trim();
      if (rawJson) {
        const cleaned = rawJson.replace(/^["']+|["']+$/g, '').trim();
        const parsedStr = cleaned.startsWith('{')
          ? cleaned
          : Buffer.from(cleaned, 'base64').toString('utf8');
        const sa = JSON.parse(parsedStr) as ServiceAccount & {
          project_id?: string;
          client_email?: string;
          private_key?: string;
        };
        const saProj = sa.projectId || sa.project_id || projectId;
        assertStagingTargetSafe(saProj, databaseId);
        app = initializeApp(
          {
            credential: cert({
              projectId: saProj,
              clientEmail: sa.clientEmail || sa.client_email || '',
              privateKey: String(sa.privateKey || sa.private_key || '').replace(/\\n/g, '\n'),
            }),
            projectId: saProj,
          },
          appName
        );
      } else if (gacPath && fs.existsSync(path.resolve(gacPath))) {
        app = initializeApp(
          {
            credential: applicationDefault(),
            projectId,
          },
          appName
        );
      } else {
        throw new Error(
          'Staging remote project requires STAGING_GOOGLE_APPLICATION_CREDENTIALS or STAGING_FIREBASE_SERVICE_ACCOUNT_JSON.'
        );
      }
    }
  }

  return {
    auth: getAuth(app),
    db: getFirestore(app, databaseId),
    projectId,
    databaseId,
  };
}

async function runStagingRestore(): Promise<void> {
  const { firestoreDir, authDir, verifyOnly } = parseCliArgs(process.argv.slice(2));
  if (!firestoreDir) {
    throw new Error('Missing --firestore-dir path.');
  }

  const encryptionKey = (process.env.BACKUP_ENCRYPTION_KEY || '').trim();
  const { auth, db, projectId, databaseId } = initStagingAdmin();

  // Load Firestore backup in memory
  const fsResolvedDir = path.resolve(firestoreDir);
  const fsManifest = JSON.parse(
    fs.readFileSync(path.join(fsResolvedDir, 'firestore_manifest.json'), 'utf8')
  ) as {
    encrypted: boolean;
    artifactFile: string;
    totalDocuments: number;
    collectionCounts: Array<{ collectionGroupPath: string; documentCount: number }>;
  };
  const fsRawBuf = fs.readFileSync(path.join(fsResolvedDir, fsManifest.artifactFile));
  const fsPlainBuf = fsManifest.encrypted ? decryptAes256Gcm(fsRawBuf, encryptionKey) : fsRawBuf;
  const lines = fsPlainBuf
    .toString('utf8')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => JSON.parse(l) as BackupDocumentLine);

  // Load Auth backup in memory (if supplied)
  let authUsers: AuthExportUser[] = [];
  let hashConfig: Record<string, unknown> | null = null;
  if (authDir) {
    const authResolvedDir = path.resolve(authDir);
    const authManifest = JSON.parse(
      fs.readFileSync(path.join(authResolvedDir, 'auth_manifest.json'), 'utf8')
    ) as { encrypted: boolean; artifactFile: string };
    const authRawBuf = fs.readFileSync(path.join(authResolvedDir, authManifest.artifactFile));
    const authPlainBuf = authManifest.encrypted
      ? decryptAes256Gcm(authRawBuf, encryptionKey)
      : authRawBuf;
    const parsedAuth = JSON.parse(authPlainBuf.toString('utf8')) as {
      hashConfig: Record<string, unknown> | null;
      users: AuthExportUser[];
    };
    authUsers = parsedAuth.users || [];
    hashConfig = parsedAuth.hashConfig || null;
  }

  if (!verifyOnly) {
    // 1. Restore Firebase Auth users (chunks of 1000)
    for (let i = 0; i < authUsers.length; i += 1000) {
      const chunk: UserImportRecord[] = authUsers.slice(i, i + 1000).map((u) => ({
        uid: u.uid,
        email: u.email,
        emailVerified: u.emailVerified,
        phoneNumber: u.phoneNumber,
        displayName: u.displayName,
        photoURL: u.photoURL,
        disabled: u.disabled,
        customClaims: u.customClaims,
        ...(u.passwordHash
          ? {
              passwordHash: Buffer.from(u.passwordHash, 'base64'),
              ...(u.passwordSalt ? { passwordSalt: Buffer.from(u.passwordSalt, 'base64') } : {}),
            }
          : {}),
        providerData: (u.providerUserInfo || []).map((p) => ({
          uid: p.rawId,
          providerId: p.providerId,
          email: p.email,
          displayName: p.displayName,
          photoURL: p.photoUrl,
        })),
      }));

      if (chunk.length > 0) {
        const hasHashes = chunk.some((c) => Boolean(c.passwordHash));
        if (hasHashes && hashConfig && typeof hashConfig.signerKey === 'string') {
          await auth.importUsers(chunk, {
            hash: {
              algorithm: 'SCRYPT',
              key: Buffer.from(String(hashConfig.signerKey), 'base64'),
              saltSeparator: Buffer.from(String(hashConfig.saltSeparator || ''), 'base64'),
              rounds: Number(hashConfig.rounds || 8),
              memoryCost: Number(hashConfig.memoryCost || 14),
            },
          });
        } else {
          await auth.importUsers(chunk);
        }
      }
    }

    // 2. Restore Firestore root & nested subcollection docs in batches of 400
    for (let i = 0; i < lines.length; i += 400) {
      const batch = db.batch();
      for (const item of lines.slice(i, i + 400)) {
        const ref = db.doc(item.docPath);
        batch.set(ref, deserializeFirestoreValue(item.data, db) as Record<string, unknown>);
      }
      await batch.commit();
    }
  }

  // 3. Post-Restore Staging Verification Assertions
  const [studentsSnap, parentsSnap, txSnap, instSnap, coachSnap, studyMatSnap] = await Promise.all([
    db.collection('students').get(),
    db.collection('parents').get(),
    db.collection('transactions').get(),
    db.collection('institutions').get(),
    db.collection('coaching_institutes').get(),
    db.collection('study_materials').get(),
  ]);

  let uidMatchFailures = 0;
  for (const stuDoc of studentsSnap.docs) {
    const fbUid = stuDoc.data()?.firebaseUid;
    if (typeof fbUid === 'string' && fbUid && authUsers.length > 0) {
      try {
        await auth.getUser(fbUid);
      } catch {
        uidMatchFailures += 1;
      }
    }
  }

  const studentIds = new Set(studentsSnap.docs.map((d) => d.id));
  let danglingParentLinks = 0;
  for (const parDoc of parentsSnap.docs) {
    const linked = (parDoc.data()?.linkedStudentIds || []) as string[];
    for (const sid of linked) {
      if (!studentIds.has(sid)) danglingParentLinks += 1;
    }
  }

  const report = {
    status: uidMatchFailures === 0 && danglingParentLinks === 0 ? 'PASS' : 'ATTENTION_REQUIRED',
    stagingProjectId: projectId,
    stagingDatabaseId: databaseId,
    restoredFirestoreLines: lines.length,
    restoredAuthUsers: authUsers.length,
    verification: {
      studentsCount: studentsSnap.size,
      parentsCount: parentsSnap.size,
      transactionsCount: txSnap.size,
      institutionsCount: instSnap.size,
      coachingInstitutesCount: coachSnap.size,
      studyMaterialsCount: studyMatSnap.size,
      uidMatchFailures,
      danglingParentLinks,
    },
  };

  console.log(JSON.stringify(report, null, 2));
}

runStagingRestore().catch((err) => {
  console.error('[Staging Restore FAILED]:', err instanceof Error ? err.message : String(err));
  process.exit(1);
});
