/**
 * MyStudyZone — Stage 1 Read-Only Complete Firestore Backup Script
 *
 * SAFETY GUARANTEES:
 * - Strictly READ-ONLY against Firestore (zero writes, updates, or deletes).
 * - Recursively traverses ALL root collections and ALL nested subcollections at any depth.
 * - Preserves lossless Firestore native types (Timestamp, GeoPoint, Bytes, DocumentReference).
 * - Encrypts exported NDJSON data with AES-256-GCM before persisting to disk.
 * - Computes SHA-256 checksums, collection/subcollection counts, timestamps, completion logs,
 *   and sends failure notifications (without secrets/PII) if BACKUP_ALERT_WEBHOOK_URL is set.
 *
 * Usage:
 *   GOOGLE_APPLICATION_CREDENTIALS=/path/to/backup-sa.json \
 *   BACKUP_ENCRYPTION_KEY="<strong-passphrase-or-64-hex>" \
 *   npx tsx scripts/backup/firestore_backup_script.ts [--out-dir ./backups/run_1] [--allow-unencrypted-dev]
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import {
  cert,
  applicationDefault,
  getApps,
  initializeApp,
  type ServiceAccount,
} from 'firebase-admin/app';
import {
  getFirestore,
  Timestamp,
  GeoPoint,
  DocumentReference,
  type Firestore,
  type CollectionReference,
} from 'firebase-admin/firestore';

dotenv.config();

const DEFAULT_PROJECT_ID = 'gen-lang-client-0860728359';
const DEFAULT_DATABASE_ID = 'ai-studio-vacationchampion-cedf2d74-0d25-42f6-8aaa-1a9e2fb4514d';
const ENVELOPE_MAGIC = 'MSZ_ENC_V1';

interface SerializedValue {
  __mszType?: 'timestamp' | 'geopoint' | 'bytes' | 'docref';
  seconds?: number;
  nanoseconds?: number;
  latitude?: number;
  longitude?: number;
  base64?: string;
  path?: string;
}

interface BackupDocumentLine {
  docPath: string;
  rootCollection: string;
  collectionGroupPath: string;
  depth: number;
  data: Record<string, unknown>;
}

interface CollectionCountSummary {
  collectionGroupPath: string;
  documentCount: number;
}

interface FirestoreBackupManifest {
  schemaVersion: '1.0.0';
  backupType: 'firestore_full_recursive';
  projectId: string;
  databaseId: string;
  startedAt: string;
  completedAt: string;
  encrypted: boolean;
  cipher: 'aes-256-gcm' | 'none';
  artifactFile: string;
  artifactSha256: string;
  plaintextNdjsonSha256: string;
  totalDocuments: number;
  rootCollections: string[];
  collectionCounts: CollectionCountSummary[];
  domainChecks: {
    students: number;
    teachers: number;
    parents: number;
    transactions: number;
    institutions: number;
    coachingInstitutes: number;
    homeworkAssignments: number;
    additionalCurriculumChapters: number;
    specialContent: number;
    studyMaterials: number;
  };
}

function parseCliArgs(argv: string[]) {
  let outDir = '';
  let allowUnencryptedDev = false;
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--out-dir' && argv[i + 1]) {
      outDir = argv[++i];
    } else if (arg === '--allow-unencrypted-dev') {
      allowUnencryptedDev = true;
    }
  }
  return { outDir, allowUnencryptedDev };
}

function resolveAdminFirestore(): { db: Firestore; projectId: string; databaseId: string } {
  const projectId = (process.env.FIREBASE_PROJECT_ID || DEFAULT_PROJECT_ID).trim();
  const databaseId = (process.env.FIRESTORE_DATABASE_ID || DEFAULT_DATABASE_ID).trim();
  const appName = 'msz-stage1-firestore-backup';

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
        'Missing Firebase Admin credentials. Set GOOGLE_APPLICATION_CREDENTIALS or FIREBASE_SERVICE_ACCOUNT_JSON for backup-operator SA.'
      );
    }
  }

  return {
    db: getFirestore(app, databaseId),
    projectId,
    databaseId,
  };
}

function serializeFirestoreValue(value: unknown): unknown {
  if (value === null || value === undefined) return value;
  if (value instanceof Timestamp) {
    const wrapped: SerializedValue = {
      __mszType: 'timestamp',
      seconds: value.seconds,
      nanoseconds: value.nanoseconds,
    };
    return wrapped;
  }
  if (value instanceof GeoPoint) {
    const wrapped: SerializedValue = {
      __mszType: 'geopoint',
      latitude: value.latitude,
      longitude: value.longitude,
    };
    return wrapped;
  }
  if (value instanceof DocumentReference) {
    const wrapped: SerializedValue = {
      __mszType: 'docref',
      path: value.path,
    };
    return wrapped;
  }
  if (Buffer.isBuffer(value) || value instanceof Uint8Array) {
    const wrapped: SerializedValue = {
      __mszType: 'bytes',
      base64: Buffer.from(value).toString('base64'),
    };
    return wrapped;
  }
  if (Array.isArray(value)) {
    return value.map((item) => serializeFirestoreValue(item));
  }
  if (typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) {
        out[k] = serializeFirestoreValue(v);
      }
    }
    return out;
  }
  return value;
}

function normalizeCollectionGroupPath(collectionPath: string): string {
  const parts = collectionPath.split('/');
  return parts.map((seg, idx) => (idx % 2 === 1 ? '*' : seg)).join('/');
}

function encryptAes256Gcm(plaintext: Buffer, passphraseOrHex: string): Buffer {
  const salt = crypto.randomBytes(16);
  const iv = crypto.randomBytes(12);
  const key = /^[a-fA-F0-9]{64}$/.test(passphraseOrHex.trim())
    ? Buffer.from(passphraseOrHex.trim(), 'hex')
    : crypto.scryptSync(passphraseOrHex, salt, 32);

  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const ciphertext = Buffer.concat([cipher.update(plaintext), cipher.final()]);
  const authTag = cipher.getAuthTag();
  const modeByte = Buffer.from([/^[a-fA-F0-9]{64}$/.test(passphraseOrHex.trim()) ? 1 : 0]);
  const magic = Buffer.from(ENVELOPE_MAGIC, 'utf8');

  return Buffer.concat([magic, modeByte, salt, iv, authTag, ciphertext]);
}

async function notifyBackupFailure(message: string, details: Record<string, unknown>): Promise<void> {
  const webhookUrl = (process.env.BACKUP_ALERT_WEBHOOK_URL || '').trim();
  if (!webhookUrl) return;
  try {
    await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        service: 'mystudyzone-firestore-backup',
        status: 'FAILED',
        timestamp: new Date().toISOString(),
        message,
        details,
      }),
    });
  } catch {
    // Do not mask primary backup error if webhook delivery fails
  }
}

function appendBackupRunLog(logDir: string, entry: Record<string, unknown>): void {
  try {
    fs.mkdirSync(logDir, { recursive: true });
    const logPath = path.join(logDir, 'backup_runs.ndjson');
    fs.appendFileSync(logPath, `${JSON.stringify(entry)}\n`, 'utf8');
  } catch {
    // Best-effort log append
  }
}

async function traverseCollectionRecursive(
  colRef: CollectionReference,
  rootCollection: string,
  depth: number,
  lines: string[],
  countsMap: Map<string, number>,
  domainChecks: FirestoreBackupManifest['domainChecks']
): Promise<void> {
  const snapshot = await colRef.get();
  const groupPath = normalizeCollectionGroupPath(colRef.path);
  countsMap.set(groupPath, (countsMap.get(groupPath) || 0) + snapshot.size);

  for (const docSnap of snapshot.docs) {
    const rawData = docSnap.data();
    if (depth === 0) {
      if (rootCollection === 'students') {
        domainChecks.students += 1;
        if (rawData?.accountRole === 'teacher') domainChecks.teachers += 1;
      } else if (rootCollection === 'parents') {
        domainChecks.parents += 1;
      } else if (rootCollection === 'transactions') {
        domainChecks.transactions += 1;
      } else if (rootCollection === 'institutions') {
        domainChecks.institutions += 1;
      } else if (rootCollection === 'coaching_institutes') {
        domainChecks.coachingInstitutes += 1;
      } else if (rootCollection === 'homework_assignments') {
        domainChecks.homeworkAssignments += 1;
      } else if (rootCollection === 'additional_curriculum_chapters') {
        domainChecks.additionalCurriculumChapters += 1;
      } else if (rootCollection === 'special_content') {
        domainChecks.specialContent += 1;
      } else if (rootCollection === 'study_materials') {
        domainChecks.studyMaterials += 1;
      }
    }

    const lineRecord: BackupDocumentLine = {
      docPath: docSnap.ref.path,
      rootCollection,
      collectionGroupPath: groupPath,
      depth,
      data: serializeFirestoreValue(rawData) as Record<string, unknown>,
    };
    lines.push(JSON.stringify(lineRecord));

    const subCollections = await docSnap.ref.listCollections();
    for (const subCol of subCollections) {
      await traverseCollectionRecursive(
        subCol,
        rootCollection,
        depth + 1,
        lines,
        countsMap,
        domainChecks
      );
    }
  }
}

async function runFirestoreBackup(): Promise<void> {
  const { outDir: cliOutDir, allowUnencryptedDev } = parseCliArgs(process.argv.slice(2));
  const startedAt = new Date().toISOString();
  const timestampSlug = startedAt.replace(/[:.]/g, '-');
  const targetDir = path.resolve(
    cliOutDir || path.join(process.cwd(), 'backups', `firestore_${timestampSlug}`)
  );
  const encryptionKey = (process.env.BACKUP_ENCRYPTION_KEY || '').trim();

  if (!encryptionKey && !allowUnencryptedDev) {
    throw new Error(
      'BACKUP_ENCRYPTION_KEY is required for Stage 1 Firestore backups (pass --allow-unencrypted-dev ONLY for non-production local tests).'
    );
  }

  fs.mkdirSync(targetDir, { recursive: true });

  const { db, projectId, databaseId } = resolveAdminFirestore();
  const rootCols = await db.listCollections();
  const lines: string[] = [];
  const countsMap = new Map<string, number>();
  const domainChecks: FirestoreBackupManifest['domainChecks'] = {
    students: 0,
    teachers: 0,
    parents: 0,
    transactions: 0,
    institutions: 0,
    coachingInstitutes: 0,
    homeworkAssignments: 0,
    additionalCurriculumChapters: 0,
    specialContent: 0,
    studyMaterials: 0,
  };

  const rootCollectionNames: string[] = [];
  for (const rootCol of rootCols) {
    rootCollectionNames.push(rootCol.id);
    await traverseCollectionRecursive(rootCol, rootCol.id, 0, lines, countsMap, domainChecks);
  }

  const ndjsonBuffer = Buffer.from(lines.join('\n') + (lines.length ? '\n' : ''), 'utf8');
  const plaintextNdjsonSha256 = crypto.createHash('sha256').update(ndjsonBuffer).digest('hex');

  const isEncrypted = Boolean(encryptionKey);
  const artifactFile = isEncrypted ? 'firestore_export.ndjson.enc' : 'firestore_export.ndjson';
  const artifactBuffer = isEncrypted
    ? encryptAes256Gcm(ndjsonBuffer, encryptionKey)
    : ndjsonBuffer;
  const artifactSha256 = crypto.createHash('sha256').update(artifactBuffer).digest('hex');

  fs.writeFileSync(path.join(targetDir, artifactFile), artifactBuffer);

  const completedAt = new Date().toISOString();
  const collectionCounts: CollectionCountSummary[] = Array.from(countsMap.entries())
    .map(([collectionGroupPath, documentCount]) => ({ collectionGroupPath, documentCount }))
    .sort((a, b) => a.collectionGroupPath.localeCompare(b.collectionGroupPath));

  const manifest: FirestoreBackupManifest = {
    schemaVersion: '1.0.0',
    backupType: 'firestore_full_recursive',
    projectId,
    databaseId,
    startedAt,
    completedAt,
    encrypted: isEncrypted,
    cipher: isEncrypted ? 'aes-256-gcm' : 'none',
    artifactFile,
    artifactSha256,
    plaintextNdjsonSha256,
    totalDocuments: lines.length,
    rootCollections: rootCollectionNames.sort(),
    collectionCounts,
    domainChecks,
  };

  fs.writeFileSync(
    path.join(targetDir, 'firestore_manifest.json'),
    JSON.stringify(manifest, null, 2),
    'utf8'
  );

  appendBackupRunLog(path.dirname(targetDir), {
    backupType: 'firestore_full_recursive',
    status: 'SUCCESS',
    startedAt,
    completedAt,
    targetDir,
    totalDocuments: lines.length,
    rootCollectionsCount: rootCollectionNames.length,
    subcollectionGroupsCount: collectionCounts.length,
    artifactSha256,
  });

  console.log(
    JSON.stringify(
      {
        status: 'SUCCESS',
        targetDir,
        projectId,
        databaseId,
        totalDocuments: lines.length,
        collectionGroups: collectionCounts.length,
        encrypted: isEncrypted,
        artifactSha256,
      },
      null,
      2
    )
  );
}

runFirestoreBackup().catch(async (err) => {
  const message = err instanceof Error ? err.message : String(err);
  appendBackupRunLog(path.resolve(process.cwd(), 'backups'), {
    backupType: 'firestore_full_recursive',
    status: 'FAILED',
    timestamp: new Date().toISOString(),
    error: message,
  });
  await notifyBackupFailure(message, { stage: 'firestore_backup_script' });
  console.error('[Firestore Backup FAILED]:', message);
  process.exit(1);
});
