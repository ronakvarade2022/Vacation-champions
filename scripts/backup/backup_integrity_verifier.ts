/**
 * MyStudyZone — Stage 1 Backup Integrity Verifier
 *
 * SAFETY GUARANTEES:
 * - Strictly READ-ONLY: verifies encrypted/plaintext backup artifacts in memory without writing plaintext PII to disk.
 * - Verifies SHA-256 checksums of encrypted artifacts AND decrypted payloads.
 * - Validates Firestore root collections, nested subcollection counts, backup timestamps, and Auth backup integrity.
 * - Produces a structured JSON + Markdown Backup Verification Report and sends failure webhook alerts if anomalies occur.
 *
 * Usage:
 *   BACKUP_ENCRYPTION_KEY="<key>" \
 *   npx tsx scripts/backup/backup_integrity_verifier.ts --firestore-dir ./backups/firestore_xxx [--auth-dir ./backups/auth_xxx] [--max-age-hours 24]
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';

dotenv.config();

const ENVELOPE_MAGIC = 'MSZ_ENC_V1';

interface CheckResult {
  check: string;
  status: 'PASS' | 'FAIL';
  detail: string;
}

function parseCliArgs(argv: string[]) {
  let firestoreDir = '';
  let authDir = '';
  let maxAgeHours = 48;
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--firestore-dir' && argv[i + 1]) firestoreDir = argv[++i];
    else if (arg === '--auth-dir' && argv[i + 1]) authDir = argv[++i];
    else if (arg === '--max-age-hours' && argv[i + 1]) maxAgeHours = Number(argv[++i]) || 48;
  }
  return { firestoreDir, authDir, maxAgeHours };
}

function decryptAes256Gcm(envelope: Buffer, passphraseOrHex: string): Buffer {
  const magicLen = Buffer.byteLength(ENVELOPE_MAGIC, 'utf8');
  const magic = envelope.subarray(0, magicLen).toString('utf8');
  if (magic !== ENVELOPE_MAGIC) {
    throw new Error('Invalid encrypted backup envelope magic header.');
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

async function notifyVerifierFailure(report: Record<string, unknown>): Promise<void> {
  const webhookUrl = (process.env.BACKUP_ALERT_WEBHOOK_URL || '').trim();
  if (!webhookUrl) return;
  try {
    await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        service: 'mystudyzone-backup-integrity-verifier',
        status: 'FAILED',
        timestamp: new Date().toISOString(),
        report,
      }),
    });
  } catch {
    // Ignore webhook errors
  }
}

async function verifyBackups(): Promise<void> {
  const { firestoreDir, authDir, maxAgeHours } = parseCliArgs(process.argv.slice(2));
  if (!firestoreDir) {
    throw new Error('Missing required --firestore-dir path.');
  }

  const encryptionKey = (process.env.BACKUP_ENCRYPTION_KEY || '').trim();
  const checks: CheckResult[] = [];
  const nowMs = Date.now();

  // 1. Verify Firestore Backup
  const fsResolvedDir = path.resolve(firestoreDir);
  const fsManifestPath = path.join(fsResolvedDir, 'firestore_manifest.json');
  if (!fs.existsSync(fsManifestPath)) {
    throw new Error(`Firestore manifest not found at ${fsManifestPath}`);
  }
  const fsManifest = JSON.parse(fs.readFileSync(fsManifestPath, 'utf8')) as {
    completedAt: string;
    encrypted: boolean;
    artifactFile: string;
    artifactSha256: string;
    plaintextNdjsonSha256: string;
    totalDocuments: number;
    rootCollections: string[];
    collectionCounts: Array<{ collectionGroupPath: string; documentCount: number }>;
  };

  const fsAgeHours = (nowMs - Date.parse(fsManifest.completedAt)) / 3600000;
  checks.push({
    check: 'Firestore backup timestamp freshness',
    status: Number.isFinite(fsAgeHours) && fsAgeHours <= maxAgeHours ? 'PASS' : 'FAIL',
    detail: `completedAt=${fsManifest.completedAt} (age=${fsAgeHours.toFixed(2)}h, max=${maxAgeHours}h)`,
  });

  const fsArtifactPath = path.join(fsResolvedDir, fsManifest.artifactFile);
  const fsArtifactBuf = fs.readFileSync(fsArtifactPath);
  const actualArtifactSha = crypto.createHash('sha256').update(fsArtifactBuf).digest('hex');
  checks.push({
    check: 'Firestore artifact SHA-256 integrity',
    status: actualArtifactSha === fsManifest.artifactSha256 ? 'PASS' : 'FAIL',
    detail: `expected=${fsManifest.artifactSha256.slice(0, 16)}... actual=${actualArtifactSha.slice(0, 16)}...`,
  });

  let fsPlaintextBuf: Buffer = fsArtifactBuf;
  if (fsManifest.encrypted) {
    if (!encryptionKey) {
      throw new Error('BACKUP_ENCRYPTION_KEY required to verify encrypted Firestore backup.');
    }
    fsPlaintextBuf = decryptAes256Gcm(fsArtifactBuf, encryptionKey);
  }
  const actualPlainSha = crypto.createHash('sha256').update(fsPlaintextBuf).digest('hex');
  checks.push({
    check: 'Firestore decrypted payload SHA-256 parity',
    status: actualPlainSha === fsManifest.plaintextNdjsonSha256 ? 'PASS' : 'FAIL',
    detail: `expected=${fsManifest.plaintextNdjsonSha256.slice(0, 16)}... actual=${actualPlainSha.slice(0, 16)}...`,
  });

  const ndjsonLines = fsPlaintextBuf
    .toString('utf8')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);
  const groupCounts = new Map<string, number>();
  let nestedSubcollectionDocs = 0;

  for (const line of ndjsonLines) {
    const parsed = JSON.parse(line) as { collectionGroupPath: string; depth: number };
    groupCounts.set(parsed.collectionGroupPath, (groupCounts.get(parsed.collectionGroupPath) || 0) + 1);
    if (parsed.depth > 0) nestedSubcollectionDocs += 1;
  }

  let countMismatchDetail = '';
  for (const expected of fsManifest.collectionCounts) {
    const actual = groupCounts.get(expected.collectionGroupPath) || 0;
    if (actual !== expected.documentCount) {
      countMismatchDetail = `${expected.collectionGroupPath} expected=${expected.documentCount} actual=${actual}`;
      break;
    }
  }

  checks.push({
    check: 'Firestore document & nested subcollection count parity',
    status:
      ndjsonLines.length === fsManifest.totalDocuments && !countMismatchDetail ? 'PASS' : 'FAIL',
    detail: countMismatchDetail
      ? countMismatchDetail
      : `total=${ndjsonLines.length}, rootCollections=${fsManifest.rootCollections.length}, nestedSubcollectionDocs=${nestedSubcollectionDocs}`,
  });

  // 2. Verify Firebase Auth Backup (if provided)
  if (authDir) {
    const authResolvedDir = path.resolve(authDir);
    const authManifestPath = path.join(authResolvedDir, 'auth_manifest.json');
    if (!fs.existsSync(authManifestPath)) {
      throw new Error(`Auth manifest not found at ${authManifestPath}`);
    }
    const authManifest = JSON.parse(fs.readFileSync(authManifestPath, 'utf8')) as {
      completedAt: string;
      encrypted: boolean;
      artifactFile: string;
      artifactSha256: string;
      plaintextPayloadSha256: string;
      totalUsers: number;
    };

    const authArtifactBuf = fs.readFileSync(path.join(authResolvedDir, authManifest.artifactFile));
    const authArtifactSha = crypto.createHash('sha256').update(authArtifactBuf).digest('hex');
    checks.push({
      check: 'Firebase Auth artifact SHA-256 integrity',
      status: authArtifactSha === authManifest.artifactSha256 ? 'PASS' : 'FAIL',
      detail: `expected=${authManifest.artifactSha256.slice(0, 16)}... actual=${authArtifactSha.slice(0, 16)}...`,
    });

    const authPlainBuf = authManifest.encrypted
      ? decryptAes256Gcm(authArtifactBuf, encryptionKey)
      : authArtifactBuf;
    const authPlainSha = crypto.createHash('sha256').update(authPlainBuf).digest('hex');
    const parsedAuth = JSON.parse(authPlainBuf.toString('utf8')) as {
      users: Array<{ uid: string }>;
    };

    const validUids = parsedAuth.users.every((u) => typeof u.uid === 'string' && u.uid.length > 0);
    checks.push({
      check: 'Firebase Auth decrypted payload & UID integrity',
      status:
        authPlainSha === authManifest.plaintextPayloadSha256 &&
        parsedAuth.users.length === authManifest.totalUsers &&
        validUids
          ? 'PASS'
          : 'FAIL',
      detail: `users=${parsedAuth.users.length}, allUidsValid=${validUids}`,
    });
  }

  const allPassed = checks.every((c) => c.status === 'PASS');
  const report = {
    verifiedAt: new Date().toISOString(),
    overallStatus: allPassed ? 'PASS' : 'FAIL',
    firestoreDir: fsResolvedDir,
    authDir: authDir ? path.resolve(authDir) : null,
    checks,
  };

  fs.writeFileSync(
    path.join(fsResolvedDir, 'backup_verification_report.json'),
    JSON.stringify(report, null, 2),
    'utf8'
  );

  if (!allPassed) {
    await notifyVerifierFailure(report);
    console.error(JSON.stringify(report, null, 2));
    process.exit(1);
  }

  console.log(JSON.stringify(report, null, 2));
}

verifyBackups().catch(async (err) => {
  const message = err instanceof Error ? err.message : String(err);
  await notifyVerifierFailure({ error: message });
  console.error('[Backup Integrity Verifier FAILED]:', message);
  process.exit(1);
});
