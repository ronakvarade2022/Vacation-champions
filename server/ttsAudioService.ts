// Universal Server-Side MP3 Audio Synthesis & HTTP Byte-Range Streaming Service
// Produces universal `audio/mpeg` (MP3) narration for Indian English (en-IN), Hindi (hi-IN),
// and Marathi (mr-IN) so Smart TVs (Samsung Tizen, LG webOS, Android TV), Desktops/Laptops
// (Windows/macOS Chrome, Edge, Safari, Firefox), Tablets (iPad/Android), and Mobile phones
// play authentic Indian-language audio even when browser SpeechSynthesis or local voice packs
// are missing or broken.

import type { Request, Response } from 'express';

export type SupportedTtsLangCode = 'en-IN' | 'hi-IN' | 'mr-IN';

const UPSTREAM_LANG_MAP: Record<string, { normalized: SupportedTtsLangCode; tl: string }> = {
  'en-in': { normalized: 'en-IN', tl: 'en-IN' },
  en: { normalized: 'en-IN', tl: 'en-IN' },
  english: { normalized: 'en-IN', tl: 'en-IN' },
  'hi-in': { normalized: 'hi-IN', tl: 'hi' },
  hi: { normalized: 'hi-IN', tl: 'hi' },
  hindi: { normalized: 'hi-IN', tl: 'hi' },
  'mr-in': { normalized: 'mr-IN', tl: 'mr' },
  mr: { normalized: 'mr-IN', tl: 'mr' },
  marathi: { normalized: 'mr-IN', tl: 'mr' },
};

const MAX_TEXT_CHARS = 220;
const MAX_CACHE_ENTRIES = 320;
const MAX_CACHE_TOTAL_BYTES = 8 * 1024 * 1024; // 8 MB hard cap for memory safety
const CACHE_TTL_MS = 1000 * 60 * 60 * 6; // 6 hours
const UPSTREAM_TIMEOUT_MS = 6500;
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 180;

interface CachedAudioEntry {
  buffer: Buffer;
  createdAt: number;
  lastAccessedAt: number;
}

const audioCache = new Map<string, CachedAudioEntry>();
let totalCachedBytes = 0;

const ipRateWindow = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(clientIp: string): boolean {
  const now = Date.now();
  if (ipRateWindow.size > 2000) {
    for (const [key, entry] of ipRateWindow.entries()) {
      if (now >= entry.resetAt) ipRateWindow.delete(key);
    }
  }
  const key = clientIp || 'unknown';
  const current = ipRateWindow.get(key);
  if (!current || now >= current.resetAt) {
    ipRateWindow.set(key, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return true;
  }
  if (current.count >= RATE_LIMIT_MAX_REQUESTS) {
    return false;
  }
  current.count += 1;
  return true;
}

export function sanitizeTtsText(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const cleaned = raw
    // Strip ASCII control chars except whitespace
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return '';
  if (cleaned.length <= MAX_TEXT_CHARS) return cleaned;
  // Truncate cleanly at a word boundary without cutting mid-word
  const sliced = cleaned.slice(0, MAX_TEXT_CHARS);
  const lastSpace = sliced.lastIndexOf(' ');
  return lastSpace > MAX_TEXT_CHARS * 0.5 ? sliced.slice(0, lastSpace).trim() : sliced.trim();
}

export function resolveTtsLang(raw: unknown): { normalized: SupportedTtsLangCode; tl: string } | null {
  if (typeof raw !== 'string' || !raw.trim()) {
    return UPSTREAM_LANG_MAP['en-in'];
  }
  const key = raw.trim().replace(/_/g, '-').toLowerCase();
  return UPSTREAM_LANG_MAP[key] || null;
}

function getFromCache(cacheKey: string): Buffer | null {
  const entry = audioCache.get(cacheKey);
  if (!entry) return null;
  const now = Date.now();
  if (now - entry.createdAt > CACHE_TTL_MS) {
    audioCache.delete(cacheKey);
    totalCachedBytes = Math.max(0, totalCachedBytes - entry.buffer.length);
    return null;
  }
  // Refresh LRU order
  audioCache.delete(cacheKey);
  entry.lastAccessedAt = now;
  audioCache.set(cacheKey, entry);
  return entry.buffer;
}

function putInCache(cacheKey: string, buffer: Buffer): void {
  if (buffer.length === 0 || buffer.length > 512 * 1024) return;
  const existing = audioCache.get(cacheKey);
  if (existing) {
    totalCachedBytes = Math.max(0, totalCachedBytes - existing.buffer.length);
    audioCache.delete(cacheKey);
  }
  while (
    audioCache.size >= MAX_CACHE_ENTRIES ||
    (totalCachedBytes + buffer.length > MAX_CACHE_TOTAL_BYTES && audioCache.size > 0)
  ) {
    const oldestKey = audioCache.keys().next().value;
    if (!oldestKey) break;
    const oldest = audioCache.get(oldestKey);
    audioCache.delete(oldestKey);
    if (oldest) {
      totalCachedBytes = Math.max(0, totalCachedBytes - oldest.buffer.length);
    }
  }
  const now = Date.now();
  audioCache.set(cacheKey, {
    buffer,
    createdAt: now,
    lastAccessedAt: now,
  });
  totalCachedBytes += buffer.length;
}

function isLikelyValidMp3Buffer(buf: Buffer): boolean {
  if (!buf || buf.length < 128) return false;
  // MP3 frame sync (0xFF 0xE0..0xFF) OR ID3 tag header ("ID3")
  const hasId3 = buf[0] === 0x49 && buf[1] === 0x44 && buf[2] === 0x33;
  const hasFrameSync = buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0;
  return hasId3 || hasFrameSync;
}

const UPSTREAM_TTS_ENDPOINTS: ReadonlyArray<{
  baseUrl: string;
  client: string;
  referer: string;
}> = [
  {
    baseUrl: 'https://translate.google.com/translate_tts',
    client: 'tw-ob',
    referer: 'https://translate.google.com/',
  },
  {
    baseUrl: 'https://translate.googleapis.com/translate_tts',
    client: 'gtx',
    referer: 'https://translate.google.com/',
  },
];

async function fetchUpstreamMp3Once(
  text: string,
  tl: string,
  endpointIndex: number = 0
): Promise<Buffer> {
  const endpoint = UPSTREAM_TTS_ENDPOINTS[endpointIndex % UPSTREAM_TTS_ENDPOINTS.length];
  const params = new URLSearchParams({
    ie: 'UTF-8',
    client: endpoint.client,
    tl,
    q: text,
  });
  const url = `${endpoint.baseUrl}?${params.toString()}`;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);

  try {
    const response = await fetch(url, {
      method: 'GET',
      signal: controller.signal,
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        Accept: 'audio/mpeg, audio/*;q=0.9, */*;q=0.5',
        Referer: endpoint.referer,
      },
    });

    if (!response.ok) {
      throw new Error(`Upstream TTS (${endpoint.client}) returned HTTP ${response.status}`);
    }

    const arrayBuf = await response.arrayBuffer();
    const buf = Buffer.from(arrayBuf);
    if (!isLikelyValidMp3Buffer(buf)) {
      throw new Error(`Upstream TTS (${endpoint.client}) returned invalid audio payload (${buf.length} bytes)`);
    }
    return buf;
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function generateMp3Buffer(text: string, tl: string): Promise<{
  buffer: Buffer;
  cacheHit: boolean;
}> {
  const cacheKey = `${tl}:${text}`;
  const cached = getFromCache(cacheKey);
  if (cached) {
    return { buffer: cached, cacheHit: true };
  }

  let lastError: unknown = null;
  for (let attempt = 0; attempt < UPSTREAM_TTS_ENDPOINTS.length; attempt++) {
    try {
      const buf = await fetchUpstreamMp3Once(text, tl, attempt);
      putInCache(cacheKey, buf);
      return { buffer: buf, cacheHit: false };
    } catch (err) {
      lastError = err;
      if (attempt < UPSTREAM_TTS_ENDPOINTS.length - 1) {
        await new Promise((r) => setTimeout(r, 120));
      }
    }
  }
  throw lastError instanceof Error ? lastError : new Error('Unable to synthesize MP3 audio');
}

export function getTtsAudioServiceStatus() {
  return {
    ok: true,
    formats: ['audio/mpeg'],
    languages: ['en-IN', 'hi-IN', 'mr-IN'] as SupportedTtsLangCode[],
    maxTextChars: MAX_TEXT_CHARS,
    cacheEntries: audioCache.size,
    cacheBytes: totalCachedBytes,
  };
}

/**
 * Streams an MP3 Buffer with full RFC 7233 HTTP Byte-Range support (`Accept-Ranges: bytes` +
 * `206 Partial Content`). This is REQUIRED for iPad Safari, macOS Safari, and Smart TV media
 * pipelines which probe `<audio>` URLs with `Range: bytes=0-1` before playback begins.
 */
function sendMp3WithRangeSupport(
  req: Request,
  res: Response,
  buffer: Buffer,
  cacheHit: boolean
): void {
  const total = buffer.length;
  res.setHeader('Content-Type', 'audio/mpeg');
  res.setHeader('Accept-Ranges', 'bytes');
  res.setHeader('Cache-Control', 'public, max-age=86400');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
  res.setHeader('X-Audio-Cache', cacheHit ? 'HIT' : 'MISS');

  const rangeHeader = typeof req.headers.range === 'string' ? req.headers.range.trim() : '';

  if (rangeHeader) {
    const match = /^bytes=(\d*)-(\d*)$/i.exec(rangeHeader);
    if (!match) {
      res.setHeader('Content-Range', `bytes */${total}`);
      res.status(416).end();
      return;
    }

    const startStr = match[1];
    const endStr = match[2];
    let start = startStr ? parseInt(startStr, 10) : 0;
    let end = endStr ? parseInt(endStr, 10) : total - 1;

    if (!startStr && endStr) {
      // Suffix byte range: bytes=-N
      const suffixLen = parseInt(endStr, 10);
      start = Math.max(0, total - suffixLen);
      end = total - 1;
    }

    if (Number.isNaN(start) || Number.isNaN(end) || start < 0 || start >= total || start > end) {
      res.setHeader('Content-Range', `bytes */${total}`);
      res.status(416).end();
      return;
    }

    end = Math.min(end, total - 1);
    const chunkLen = end - start + 1;

    res.status(206);
    res.setHeader('Content-Range', `bytes ${start}-${end}/${total}`);
    res.setHeader('Content-Length', String(chunkLen));

    if (req.method === 'HEAD') {
      res.end();
      return;
    }
    res.end(buffer.subarray(start, end + 1));
    return;
  }

  res.status(200);
  res.setHeader('Content-Length', String(total));
  if (req.method === 'HEAD') {
    res.end();
    return;
  }
  res.end(buffer);
}

export async function handleTtsAudioRequest(
  req: Request,
  res: Response,
  clientIp: string
): Promise<void> {
  if (!checkRateLimit(clientIp)) {
    res.status(429).json({
      success: false,
      error: 'Too many audio narration requests. Please wait a few seconds and try again.',
    });
    return;
  }

  const text = sanitizeTtsText(req.query.text);
  if (!text) {
    res.status(400).json({
      success: false,
      error: 'Missing or empty narration text.',
    });
    return;
  }

  const resolvedLang = resolveTtsLang(req.query.lang);
  if (!resolvedLang) {
    res.status(400).json({
      success: false,
      error: 'Unsupported narration language. Allowed values: en-IN, hi-IN, mr-IN.',
    });
    return;
  }

  try {
    const { buffer, cacheHit } = await generateMp3Buffer(text, resolvedLang.tl);
    sendMp3WithRangeSupport(req, res, buffer, cacheHit);
  } catch (err) {
    console.warn(
      `[TTS Audio Service] Failed to synthesize (${resolvedLang.normalized}):`,
      err instanceof Error ? err.message : err
    );
    res.status(503).json({
      success: false,
      error: 'Audio narration stream is temporarily unavailable. Switching to device voice fallback.',
    });
  }
}
