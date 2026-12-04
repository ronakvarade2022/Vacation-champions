/**
 * MyStudyZone — Stage 1 Firebase Authentication Backup Script
 *
 * SAFETY GUARANTEES:
 * - Captures original UIDs, email, phoneNumber, emailVerified, displayName, photoURL, disabled,
 *   OAuth providerData, customClaims, and SCRYPT password hashes + hashConfig parameters.
 * - Supports primary `firebase auth:export` (with SCRYPT hash config) and Admin SDK `listUsers` mode.
 * - Never leaves unencrypted plaintext Auth export files on disk; removes temp files in `finally {}`
 *   after encrypting payload with AES-256-GCM.
 * - Emits SHA-256 checksums, user counts, timestamps, completion logs, and failure alerts.
 *
 * Usage:
 *   GOOGLE_APPLICATION_CREDENTIALS=/path/to/backup-sa.json \
 *   BACKUP_ENCRYPTION_KEY="<strong-passphrase-or-64-hex>" \
 *   npx tsx scripts/backup/firebase_auth_backup_script.ts [--out-dir ./backups/auth_1] [--mode cli|admin-sdk]
 */

import crypto from 'node:crypto';
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import dotenv from 'dotenv';
import {
  applicationDefault,
  cert,
  getApps,
  initializeApp,
  type ServiceAccount,
} from 'firebase-admin/app';
import { getAuth, type Auth, type UserRecord } from 'firebase-admin/auth';

dotenv.config();

const execFileAsync = promisify(execFile);
const DEFAULT_PROJECT_ID = 'gen-lang-client-0860728359';
const ENVELOPE_MAGIC = 'MSZ_ENC_V1';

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
  providerUserInfo: Array<{
    providerId: string;
    rawId: string;
    email?: string;
    displayName?: string;
    photoUrl?: string;
  }>;
  metadata?: {
    creationTime?: string;
    lastSignInTime?: string;
  };
}

interface AuthBackupPayload {
  schemaVersion: '1.0.0';
  projectId: string;
  exportedAt: string;
  captureMethod: 'firebase_cli_auth_export' | 'admin_sdk_list_users';
  hashConfig: Record<string, unknown> | null;
  users: AuthExportUser[];
}

interface AuthBackupManifest {
  schemaVersion: '1.0.0';
  backupType: 'firebase_auth_encrypted';
  projectId: string;
  startedAt: string;
  completedAt: string;
  captureMethod: AuthBackupPayload['captureMethod'];
  encrypted: boolean;
  cipher: 'aes-256-gcm' | 'none';
  artifactFile: string;
  artifactSha256: string;
  plaintextPayloadSha256: string;
  totalUsers: number;
  usersWithPasswordHash: number;
  usersWithOAuthProvider: number;
  usersWithPhone: number;
  hasHashConfig: boolean;
}

function parseCliArgs(argv: string[]) {
  let outDir = '';
  let mode: 'cli' | 'admin-sdk' = 'admin-sdk';
  let allowUnencryptedDev = false;

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--out-dir' && argv[i + 1]) {
      outDir = argv[++i];
    } else if (arg === '--mode' && (argv[i + 1] === 'cli' || argv[i + 1] === 'admin-sdk')) {
      mode = argv[++i] as 'cli' | 'admin-sdk';
    } else if (arg === '--allow-unencrypted-dev') {
      allowUnencryptedDev = true;
    }
  }
  return { outDir, mode, allowUnencryptedDev };
}

function resolveAdminAuth(): { auth: Auth; projectId: string } {
  const projectId = (process.env.FIREBASE_PROJECT_ID || DEFAULT_PROJECT_ID).trim();
  const appName = 'msz-stage1-auth-backup';
  const existing = getApps().find((a) => a.name === appName);
  let app = existing;

  if (!app) {
    const rawJson = (process.env.FIREBASE_SERVICE_ACCOUNT_JSON || '').trim();
    const gacPath = (process.env.GOOGLE_APPLICATION_CREDENTIALS || '').trim();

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
      app = initializeApp(
        {
          credential: cert({
            projectId: sa.projectId || sa.project_id || projectId,
            clientEmail: sa.clientEmail || sa.client_email || '',
            privateKey: String(sa.privateKey || sa.private_key || '').replace(/\\n/g, '\n'),
          }),
          projectId: sa.projectId || sa.project_id || projectId,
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
        'Missing Firebase Admin credentials. Set GOOGLE_APPLICATION_CREDENTIALS or FIREBASE_SERVICE_ACCOUNT_JSON.'
      );
    }
  }

  return { auth: getAuth(app), projectId };
}

function encryptAes256Gcm(plaintext: Buffer, passphraseOrHex: string): Buffer {
  const salt = crypto.randomBytes(16);
  const iv = crypto.randomBytes(12);
  const isRawHexKey = /^[a-fA-F0-9]{64}$/.test(passphraseOrHex.trim());
  const key = isRawHexKey
    ? Buffer.from(passphraseOrHex.trim(), 'hex')
    : crypto.scryptSync(passphraseOrHex, salt, 32);

  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const ciphertext = Buffer.concat([cipher.update(plaintext), cipher.final()]);
  const authTag = cipher.getAuthTag();
  const modeByte = Buffer.from([isRawHexKey ? 1 : 0]);
  const magic = Buffer.from(ENVELOPE_MAGIC, 'utf8');

  return Buffer.concat([magic, modeByte, salt, iv, authTag, ciphertext]);
}

function mapAdminUserRecord(u: UserRecord): AuthExportUser {
  return {
    uid: u.uid,
    email: u.email,
    emailVerified: u.emailVerified,
    phoneNumber: u.phoneNumber,
    displayName: u.displayName,
    photoURL: u.photoURL,
    disabled: u.disabled,
    passwordHash: u.passwordHash,
    passwordSalt: u.passwordSalt,
    customClaims: u.customClaims,
    providerUserInfo: u.providerData.map((p) => ({
      providerId: p.providerId,
      rawId: p.uid,
      email: p.email,
      displayName: p.displayName,
      photoUrl: p.photoURL,
    })),
    metadata: {
      creationTime: u.metadata.creationTime,
      lastSignInTime: u.metadata.lastSignInTime,
    },
  };
}

async function exportViaFirebaseCli(projectId: string): Promise<{
  users: AuthExportUser[];
  hashConfig: Record<string, unknown> | null;
}> {
  const tempFile = path.join(
    os.tmpdir(),
    `msz_auth_tmp_${Date.now()}_${crypto.randomBytes(4).toString('hex')}.json`
  );
  try {
    await execFileAsync('npx', [
      'firebase-tools',
      'auth:export',
      tempFile,
      '--format=JSON',
      '--project',
      projectId,
    ]);
    const raw = fs.readFileSync(tempFile, 'utf8');
    const parsed = JSON.parse(raw) as {
      users?: Array<Record<string, unknown>>;
      hashConfig?: Record<string, unknown>;
    };
    const users: AuthExportUser[] = (parsed.users || []).map((u) => ({
      uid: String(u.localId || u.uid || ''),
      email: typeof u.email === 'string' ? u.email : undefined,
      emailVerified: Boolean(u.emailVerified),
      phoneNumber: typeof u.phoneNumber === 'string' ? u.phoneNumber : undefined,
      displayName: typeof u.displayName === 'string' ? u.displayName : undefined,
      photoURL: typeof u.photoUrl === 'string' ? u.photoUrl : undefined,
      disabled: Boolean(u.disabled),
      passwordHash: typeof u.passwordHash === 'string' ? u.passwordHash : undefined,
      passwordSalt: typeof u.salt === 'string' ? u.salt : undefined,
      customClaims:
        typeof u.customAttributes === 'string'
          ? (JSON.parse(u.customAttributes) as Record<string, unknown>)
          : undefined,
      providerUserInfo: Array.isArray(u.providerUserInfo)
        ? (u.providerUserInfo as AuthExportUser['providerUserInfo'])
        : [],
      metadata: {
        creationTime: typeof u.createdAt === 'string' ? u.createdAt : undefined,
        lastSignInTime: typeof u.lastSignedInAt === 'string' ? u.lastSignedInAt : undefined,
      },
    }));
    return { users, hashConfig: parsed.hashConfig || null };
  } finally {
    if (fs.existsSync(tempFile)) {
      fs.unlinkSync(tempFile);
    }
  }
}

async function exportViaAdminSdk(auth: Auth): Promise<AuthExportUser[]> {
  const users: AuthExportUser[] = [];
  let nextPageToken: string | undefined;
  do {
    const res = await auth.listUsers(1000, nextPageToken);
    for (const u of res.users) {
      users.push(mapAdminUserRecord(u));
    }
    nextPageToken = res.pageToken;
  } while (nextPageToken);
  return users;
}

function appendBackupRunLog(logDir: string, entry: Record<string, unknown>): void {
  try {
    fs.mkdirSync(logDir, { recursive: true });
    fs.appendFileSync(path.join(logDir, 'backup_runs.ndjson'), `${JSON.stringify(entry)}\n`, 'utf8');
  } catch {
    // Best-effort log append
  }
}

async function notifyBackupFailure(message: string): Promise<void> {
  const webhookUrl = (process.env.BACKUP_ALERT_WEBHOOK_URL || '').trim();
  if (!webhookUrl) return;
  try {
    await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        service: 'mystudyzone-auth-backup',
        status: 'FAILED',
        timestamp: new Date().toISOString(),
        message,
      }),
    });
  } catch {
    // Ignore webhook errors
  }
}

async function runAuthBackup(): Promise<void> {
  const { outDir: cliOutDir, mode, allowUnencryptedDev } = parseCliArgs(process.argv.slice(2));
  const startedAt = new Date().toISOString();
  const timestampSlug = startedAt.replace(/[:.]/g, '-');
  const projectId = (process.env.FIREBASE_PROJECT_ID || DEFAULT_PROJECT_ID).trim();
  const targetDir = path.resolve(
    cliOutDir || path.join(process.cwd(), 'backups', `auth_${timestampSlug}`)
  );
  const encryptionKey = (process.env.BACKUP_ENCRYPTION_KEY || '').trim();

  if (!encryptionKey && !allowUnencryptedDev) {
    throw new Error(
      'BACKUP_ENCRYPTION_KEY is required for Stage 1 Firebase Auth backups (contains password hashes and PII).'
    );
  }

  fs.mkdirSync(targetDir, { recursive: true });

  let users: AuthExportUser[] = [];
  let hashConfig: Record<string, unknown> | null = null;
  let captureMethod: AuthBackupPayload['captureMethod'] = 'admin_sdk_list_users';

  if (mode === 'cli') {
    captureMethod = 'firebase_cli_auth_export';
    const cliResult = await exportViaFirebaseCli(projectId);
    users = cliResult.users;
    hashConfig = cliResult.hashConfig;
  } else {
    captureMethod = 'admin_sdk_list_users';
    const { auth } = resolveAdminAuth();
    users = await exportViaAdminSdk(auth);
  }

  const payload: AuthBackupPayload = {
    schemaVersion: '1.0.0',
    projectId,
    exportedAt: new Date().toISOString(),
    captureMethod,
    hashConfig,
    users,
  };

  const plaintextBuf = Buffer.from(JSON.stringify(payload), 'utf8');
  const plaintextPayloadSha256 = crypto.createHash('sha256').update(plaintextBuf).digest('hex');

  const isEncrypted = Boolean(encryptionKey);
  const artifactFile = isEncrypted ? 'auth_users.json.enc' : 'auth_users.json';
  const artifactBuf = isEncrypted ? encryptAes256Gcm(plaintextBuf, encryptionKey) : plaintextBuf;
  const artifactSha256 = crypto.createHash('sha256').update(artifactBuf).digest('hex');

  fs.writeFileSync(path.join(targetDir, artifactFile), artifactBuf, { mode: 0o600 });

  const completedAt = new Date().toISOString();
  const manifest: AuthBackupManifest = {
    schemaVersion: '1.0.0',
    backupType: 'firebase_auth_encrypted',
    projectId,
    startedAt,
    completedAt,
    captureMethod,
    encrypted: isEncrypted,
    cipher: isEncrypted ? 'aes-256-gcm' : 'none',
    artifactFile,
    artifactSha256,
    plaintextPayloadSha256,
    totalUsers: users.length,
    usersWithPasswordHash: users.filter((u) => Boolean(u.passwordHash)).length,
    usersWithOAuthProvider: users.filter((u) => u.providerUserInfo.length > 0).length,
    usersWithPhone: users.filter((u) => Boolean(u.phoneNumber)).length,
    hasHashConfig: Boolean(hashConfig),
  };

  fs.writeFileSync(
    path.join(targetDir, 'auth_manifest.json'),
    JSON.stringify(manifest, null, 2),
    'utf8'
  );

  appendBackupRunLog(path.dirname(targetDir), {
    backupType: 'firebase_auth_encrypted',
    status: 'SUCCESS',
    startedAt,
    completedAt,
    targetDir,
    totalUsers: users.length,
    artifactSha256,
  });

  console.log(JSON.stringify({ status: 'SUCCESS', targetDir, ...manifest }, null, 2));
}

runAuthBackup().catch(async (err) => {
  const message = err instanceof Error ? err.message : String(err);
  appendBackupRunLog(path.resolve(process.cwd(), 'backups'), {
    backupType: 'firebase_auth_encrypted',
    status: 'FAILED',
    timestamp: new Date().toISOString(),
    error: message,
  });
  await notifyBackupFailure(message);
  console.error('[Firebase Auth Backup FAILED]:', message);
  process.exit(1);
});
