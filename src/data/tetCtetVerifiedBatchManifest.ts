export interface VerifiedBatchManifestEntry {
  batchId: string;
  moduleId: 'MAHA_TET_P1' | 'MAHA_TET_P2' | 'CTET_P1' | 'CTET_P2';
  testStart: number;
  testEnd: number;
  totalQuestions: number;
  verifiedAt: string;
  canonicalStems: string[];
  numericSkeletons: string[];
}

export const VERIFIED_MANIFEST_GENERATED_AT = "2026-11-22T20:57:56.672Z";

let cachedPaper1: VerifiedBatchManifestEntry[] | null = null;
let cachedPaper2: VerifiedBatchManifestEntry[] | null = null;

export async function loadTetCtetVerifiedManifestForPaper(
  paper: 1 | 2
): Promise<VerifiedBatchManifestEntry[]> {
  if (paper === 1) {
    if (!cachedPaper1) {
      const mod = await import('./tetCtetVerifiedBatchManifestPaper1');
      cachedPaper1 = mod.VERIFIED_TET_CTET_MANIFEST_PAPER_1;
    }
    return cachedPaper1;
  }
  if (!cachedPaper2) {
    const mod = await import('./tetCtetVerifiedBatchManifestPaper2');
    cachedPaper2 = mod.VERIFIED_TET_CTET_MANIFEST_PAPER_2;
  }
  return cachedPaper2;
}

export async function loadAllTetCtetVerifiedManifest(): Promise<VerifiedBatchManifestEntry[]> {
  const [p1, p2] = await Promise.all([
    loadTetCtetVerifiedManifestForPaper(1),
    loadTetCtetVerifiedManifestForPaper(2),
  ]);
  return [...p1, ...p2];
}
