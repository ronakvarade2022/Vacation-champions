// Universal Multi-Tier Audio Playback Service for MyStudyZone
// Implements the 3-tier priority architecture across Smart TVs, Desktops/Laptops, Tablets & Mobile:
//   Priority 1A: Prerecorded custom audio file URL (HTML5 <audio> MP3/M4A/WAV)
//   Priority 1B: Server-generated universal MP3 audio (/api/audio/tts?lang=...&text=...)
//                Dual-engine playback for 100% cross-device reliability:
//                  - Engine A: DOM-attached persistent HTMLAudioElement (preserves user gesture,
//                    pitch-preserving playbackRate 0.5x–2.0x, bypasses iOS/iPadOS hardware mute switch)
//                  - Engine B: Web Audio API (fetch + AudioContext.decodeAudioData -> masterGain)
//                    Bypasses LG webOS Starfish / Samsung Tizen <audio> HTTP Range & 24kHz MP3 quirks!
//   Priority 2:  Hardened Browser SpeechSynthesis fallback (managed by speechService)
//   Priority 3:  Guided Visual Reading + subtle Web Audio chime cue (managed by speechService)

import { globalAudioCoordinator, mapHtmlAudioError } from './globalAudioCoordinator';

export type UniversalAudioLang = 'en-IN' | 'hi-IN' | 'mr-IN';
export type UniversalPlaybackSource =
  | 'prerecorded-audio'
  | 'generated-mp3'
  | 'browser-speech'
  | 'guided-reader';

export interface PlayManagedMp3Options {
  url: string;
  playbackRate?: number;
  volumeScale?: number;
  loadTimeoutMs?: number;
  onBufferingChange?: (buffering: boolean) => void;
  onPlaying?: () => void;
  onEnded?: () => void;
  onError?: (reason: string, meta?: { isAutoplayBlocked?: boolean; isNetworkOrServer?: boolean }) => void;
}

type ActiveEngineMode = 'none' | 'html-audio' | 'web-audio';

const SERVER_TTS_COOLDOWN_MS = 20_000;
const MAX_CONSECUTIVE_FAILURES_BEFORE_COOLDOWN = 2;
const MAX_DECODED_BUFFER_CACHE = 24;

function clampRate(rate: number | undefined): number {
  if (typeof rate !== 'number' || !Number.isFinite(rate)) return 1.0;
  return Math.max(0.5, Math.min(2.0, rate));
}

function clampScale(scale: number | undefined): number {
  if (typeof scale !== 'number' || !Number.isFinite(scale)) return 1.0;
  return Math.max(0, Math.min(1.0, scale));
}

export function mapStoryLangToTtsCode(
  lang: 'English' | 'Hindi' | 'Marathi' | 'en-IN' | 'hi-IN' | 'mr-IN'
): UniversalAudioLang {
  if (lang === 'Marathi' || lang === 'mr-IN') return 'mr-IN';
  if (lang === 'Hindi' || lang === 'hi-IN') return 'hi-IN';
  return 'en-IN';
}

export function buildServerTtsUrl(text: string, lang: UniversalAudioLang): string {
  const cleanText = (text || '').replace(/\s+/g, ' ').trim();
  const params = new URLSearchParams({
    lang,
    text: cleanText,
  });
  return `/api/audio/tts?${params.toString()}`;
}

function decodeAudioDataCompat(ctx: AudioContext, arrayBuffer: ArrayBuffer): Promise<AudioBuffer> {
  return new Promise((resolve, reject) => {
    try {
      // Slice a copy so detached ArrayBuffer issues never occur on retry/Safari
      const copy = arrayBuffer.slice(0);
      let settled = false;
      const onSuccess = (decoded: AudioBuffer) => {
        if (settled) return;
        settled = true;
        resolve(decoded);
      };
      const onFailure = (err: unknown) => {
        if (settled) return;
        settled = true;
        reject(err instanceof Error ? err : new Error('Failed to decode audio buffer'));
      };
      const maybePromise = ctx.decodeAudioData(copy, onSuccess, onFailure);
      if (maybePromise && typeof maybePromise.then === 'function') {
        maybePromise.then(onSuccess, onFailure);
      }
    } catch (err) {
      reject(err instanceof Error ? err : new Error('AudioContext decodeAudioData threw'));
    }
  });
}

function isSameOriginAudioUrl(url: string): boolean {
  if (url.startsWith('/')) return true;
  if (typeof window === 'undefined' || !window.location) return false;
  try {
    const parsed = new URL(url, window.location.origin);
    return parsed.origin === window.location.origin;
  } catch {
    return false;
  }
}

class UniversalAudioManager {
  // Engine A: Single persistent DOM-attached HTMLAudioElement reused across narrated chunks.
  // Never mutated with silent WAV data URIs — direct user-gesture play() unlocks it cleanly
  // with zero muted/AbortError race conditions.
  private primaryAudio: HTMLAudioElement | null = null;
  private primaryUnlocked = false;

  // Engine B: Web Audio API decoded-buffer player (bypasses LG webOS / Samsung Tizen <audio> bugs)
  private activeWebAudioSource: AudioBufferSourceNode | null = null;
  private activeWebAudioBuffer: AudioBuffer | null = null;
  private activeWebAudioGain: GainNode | null = null;
  private activeWebAudioFetchController: AbortController | null = null;
  private webAudioStartedAtCtxTime = 0;
  private webAudioPausedOffsetSec = 0;
  private webAudioIsPaused = false;
  private webAudioActiveEndedCb: (() => void) | null = null;
  private webAudioActiveBufferingCb: ((b: boolean) => void) | null = null;
  private decodedBufferCache = new Map<string, AudioBuffer>();

  private activeEngine: ActiveEngineMode = 'none';
  private activePlayToken = 0;
  private activeRate = 1.0;
  private activeVolumeScale = 1.0;
  private activeLoadTimer: ReturnType<typeof setTimeout> | null = null;

  // Network/server availability tracker with automatic online recovery
  private consecutiveServerFailures = 0;
  private serverUnavailableUntil = 0;
  private onlineListenerInstalled = false;

  // Lightweight next-chunk HTTP prefetch tracking (bounded, Smart TV memory safe)
  private activePrefetchController: AbortController | null = null;
  private lastPrefetchedUrl = '';
  private prefetchedUrls = new Set<string>();

  constructor() {
    globalAudioCoordinator.subscribeVolume(() => {
      this.applyVolumeToPrimary();
    });
    globalAudioCoordinator.registerGestureUnlockHook(() => {
      this.unlockPrimaryAudioElement();
    });
    this.installNetworkRecoveryListener();
  }

  private installNetworkRecoveryListener(): void {
    if (typeof window === 'undefined' || this.onlineListenerInstalled) return;
    this.onlineListenerInstalled = true;
    window.addEventListener('online', () => {
      this.resetServerTtsCooldown();
    });
  }

  public isHtmlAudioSupported(): boolean {
    const diag = globalAudioCoordinator.getDiagnostics();
    if (typeof Audio !== 'undefined' && (diag.codecs.mp3 || diag.codecs.aacM4a || diag.codecs.wav)) {
      return true;
    }
    return diag.hasWebAudio;
  }

  public isServerTtsAvailableNow(): boolean {
    if (!this.isHtmlAudioSupported()) return false;
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      return false;
    }
    if (Date.now() < this.serverUnavailableUntil) {
      return false;
    }
    return true;
  }

  public markServerTtsSuccess(): void {
    this.consecutiveServerFailures = 0;
    this.serverUnavailableUntil = 0;
  }

  public markServerTtsFailure(immediateCooldown: boolean = false): void {
    this.consecutiveServerFailures += 1;
    if (immediateCooldown || this.consecutiveServerFailures >= MAX_CONSECUTIVE_FAILURES_BEFORE_COOLDOWN) {
      this.serverUnavailableUntil = Date.now() + SERVER_TTS_COOLDOWN_MS;
    }
  }

  public resetServerTtsCooldown(): void {
    this.consecutiveServerFailures = 0;
    this.serverUnavailableUntil = 0;
  }

  private getOrCreatePrimaryAudio(): HTMLAudioElement | null {
    if (typeof Audio === 'undefined') return null;
    if (!this.primaryAudio) {
      const audio =
        typeof document !== 'undefined' && typeof document.createElement === 'function'
          ? document.createElement('audio')
          : new Audio();
      audio.preload = 'auto';
      try {
        audio.setAttribute('playsinline', 'true');
        audio.setAttribute('webkit-playsinline', 'true');
        audio.setAttribute('aria-hidden', 'true');
        audio.className = 'sr-only';
        // Attach to document.body (without display:none) so LG webOS, Samsung Tizen & iOS Safari
        // keep the media pipeline active and never throttle detached Audio objects.
        if (typeof document !== 'undefined' && document.body && !audio.parentNode) {
          document.body.appendChild(audio);
        }
      } catch {
        // Ignore DOM attachment errors in headless/test shims
      }
      this.primaryAudio = audio;
    }
    return this.primaryAudio;
  }

  /**
   * Prepares the DOM-attached HTMLAudioElement on user gesture WITHOUT overwriting its `src`
   * or mutating `muted = true` (which previously caused muted/AbortError race conditions when
   * multiple gesture listeners fired on the same click!).
   */
  public unlockPrimaryAudioElement(): boolean {
    const audio = this.getOrCreatePrimaryAudio();
    if (!audio) return false;
    this.applyVolumeToPrimary();
    return true;
  }

  private clearLoadTimer(): void {
    if (this.activeLoadTimer) {
      clearTimeout(this.activeLoadTimer);
      this.activeLoadTimer = null;
    }
  }

  private clearPrimaryHandlers(audio: HTMLAudioElement): void {
    audio.onwaiting = null;
    audio.onplaying = null;
    audio.oncanplay = null;
    audio.onloadedmetadata = null;
    audio.onended = null;
    audio.onerror = null;
  }

  private stopWebAudioInternal(clearBuffer: boolean = true): void {
    if (this.activeWebAudioFetchController) {
      try {
        this.activeWebAudioFetchController.abort();
      } catch {
        // Ignore
      }
      this.activeWebAudioFetchController = null;
    }
    if (this.activeWebAudioSource) {
      try {
        this.activeWebAudioSource.onended = null;
        this.activeWebAudioSource.stop();
        this.activeWebAudioSource.disconnect();
      } catch {
        // Ignore already-stopped source errors
      }
      this.activeWebAudioSource = null;
    }
    if (this.activeWebAudioGain) {
      try {
        this.activeWebAudioGain.disconnect();
      } catch {
        // Ignore
      }
      this.activeWebAudioGain = null;
    }
    if (clearBuffer) {
      this.activeWebAudioBuffer = null;
      this.webAudioPausedOffsetSec = 0;
      this.webAudioIsPaused = false;
      this.webAudioActiveEndedCb = null;
      this.webAudioActiveBufferingCb = null;
    }
  }

  private applyRateToPrimary(): void {
    const safeRate = clampRate(this.activeRate);
    if (this.activeWebAudioSource) {
      try {
        this.activeWebAudioSource.playbackRate.value = safeRate;
      } catch {
        // Ignore
      }
    }
    if (!this.primaryAudio) return;
    try {
      const diag = globalAudioCoordinator.getDiagnostics();
      // On LG webOS / Samsung Tizen Starfish pipelines, setting playbackRate slightly off 1.0
      // can silence audio output; keep exact 1.0 when rate is effectively 1.0.
      const effectiveHtmlRate = diag.isSmartTv && Math.abs(safeRate - 1.0) < 0.05 ? 1.0 : safeRate;
      const pitchAudio = this.primaryAudio as HTMLAudioElement & {
        preservesPitch?: boolean;
        mozPreservesPitch?: boolean;
        webkitPreservesPitch?: boolean;
      };
      if (typeof pitchAudio.preservesPitch === 'boolean') pitchAudio.preservesPitch = true;
      if (typeof pitchAudio.mozPreservesPitch === 'boolean') pitchAudio.mozPreservesPitch = true;
      if (typeof pitchAudio.webkitPreservesPitch === 'boolean') pitchAudio.webkitPreservesPitch = true;

      this.primaryAudio.defaultPlaybackRate = effectiveHtmlRate;
      this.primaryAudio.playbackRate = effectiveHtmlRate;
    } catch {
      // Ignore rate errors on unsupported older engines
    }
  }

  private applyVolumeToPrimary(): void {
    const eff = Math.max(0, Math.min(1, globalAudioCoordinator.getEffectiveVolume() * this.activeVolumeScale));
    if (this.activeWebAudioGain) {
      try {
        this.activeWebAudioGain.gain.value = this.activeVolumeScale;
      } catch {
        // Ignore
      }
    }
    if (!this.primaryAudio) return;
    try {
      this.primaryAudio.volume = eff;
      this.primaryAudio.muted = eff <= 0.001;
    } catch {
      // Ignore volume errors (e.g., iOS read-only hardware volume)
    }
  }

  private getCachedDecodedBuffer(url: string): AudioBuffer | null {
    const existing = this.decodedBufferCache.get(url);
    if (!existing) return null;
    // Refresh LRU order
    this.decodedBufferCache.delete(url);
    this.decodedBufferCache.set(url, existing);
    return existing;
  }

  private putCachedDecodedBuffer(url: string, buffer: AudioBuffer): void {
    // Only cache short/medium clips (< 18s) to keep Smart TV memory usage minimal
    if (buffer.duration > 18) return;
    if (this.decodedBufferCache.has(url)) {
      this.decodedBufferCache.delete(url);
    }
    while (this.decodedBufferCache.size >= MAX_DECODED_BUFFER_CACHE) {
      const oldest = this.decodedBufferCache.keys().next().value;
      if (!oldest) break;
      this.decodedBufferCache.delete(oldest);
    }
    this.decodedBufferCache.set(url, buffer);
  }

  /**
   * Engine B: Fetches MP3 bytes via standard HTTP GET, verifies `audio/*` Content-Type,
   * decodes to raw PCM via `AudioContext.decodeAudioData()`, and plays through `masterGainNode`.
   * Completely immune to LG webOS / Samsung Tizen `<audio>` Range & codec pipeline bugs!
   */
  private async tryPlayUrlViaWebAudio(
    cleanUrl: string,
    token: number,
    options: PlayManagedMp3Options
  ): Promise<{ started: boolean; error?: string; isAutoplayBlocked?: boolean; isNetworkOrServer?: boolean }> {
    const isCurrent = () => token === this.activePlayToken;
    if (typeof fetch === 'undefined') {
      return { started: false, error: 'Fetch API unavailable for Web Audio decoding.', isNetworkOrServer: false };
    }
    if (!isSameOriginAudioUrl(cleanUrl)) {
      return { started: false, error: 'Cross-origin audio uses HTML5 audio element.', isNetworkOrServer: false };
    }

    const audioCheck = await globalAudioCoordinator.ensureAudioContextRunning();
    if (!isCurrent()) return { started: false };
    if (!audioCheck.ctx || !audioCheck.masterGain || audioCheck.state !== 'running') {
      return {
        started: false,
        error: audioCheck.error || 'Web Audio context is not running.',
        isAutoplayBlocked: audioCheck.state === 'suspended',
        isNetworkOrServer: false,
      };
    }

    const { ctx, masterGain } = audioCheck;
    options.onBufferingChange?.(true);

    let decodedBuffer = this.getCachedDecodedBuffer(cleanUrl);
    if (!decodedBuffer) {
      const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
      this.activeWebAudioFetchController = controller;
      const timeoutMs = options.loadTimeoutMs ?? 8500;
      const fetchTimer = setTimeout(() => {
        try {
          controller?.abort();
        } catch {
          // Ignore
        }
      }, timeoutMs);

      try {
        const resp = await fetch(cleanUrl, {
          method: 'GET',
          credentials: 'same-origin',
          signal: controller?.signal,
        });
        clearTimeout(fetchTimer);

        if (!isCurrent()) return { started: false };
        if (!resp.ok) {
          return {
            started: false,
            error: `Audio server returned HTTP ${resp.status}.`,
            isNetworkOrServer: true,
          };
        }
        const contentType = (resp.headers.get('content-type') || '').toLowerCase();
        if (contentType && !contentType.includes('audio/') && !contentType.includes('application/octet-stream')) {
          return {
            started: false,
            error: `Audio endpoint returned non-audio content (${contentType}).`,
            isNetworkOrServer: true,
          };
        }

        const arrayBuffer = await resp.arrayBuffer();
        if (!isCurrent()) return { started: false };
        if (!arrayBuffer || arrayBuffer.byteLength < 64) {
          return {
            started: false,
            error: 'Audio file was empty.',
            isNetworkOrServer: true,
          };
        }

        decodedBuffer = await decodeAudioDataCompat(ctx, arrayBuffer);
        if (!isCurrent()) return { started: false };
        this.putCachedDecodedBuffer(cleanUrl, decodedBuffer);
      } catch (err) {
        clearTimeout(fetchTimer);
        if (!isCurrent()) return { started: false };
        const errName =
          err && typeof err === 'object' ? String((err as { name?: string }).name || '') : '';
        return {
          started: false,
          error:
            errName === 'AbortError'
              ? 'Audio download timed out.'
              : err instanceof Error
              ? err.message
              : 'Unable to fetch or decode audio.',
          isNetworkOrServer: errName === 'AbortError' || errName === 'TypeError',
        };
      } finally {
        if (this.activeWebAudioFetchController === controller) {
          this.activeWebAudioFetchController = null;
        }
      }
    }

    if (!isCurrent() || !decodedBuffer) return { started: false };

    try {
      this.stopWebAudioInternal(false);
      const source = ctx.createBufferSource();
      source.buffer = decodedBuffer;
      source.playbackRate.value = clampRate(this.activeRate);

      const scaleGain = ctx.createGain();
      scaleGain.gain.value = this.activeVolumeScale;
      source.connect(scaleGain);
      scaleGain.connect(masterGain);

      this.activeEngine = 'web-audio';
      this.activeWebAudioSource = source;
      this.activeWebAudioBuffer = decodedBuffer;
      this.activeWebAudioGain = scaleGain;
      this.webAudioPausedOffsetSec = 0;
      this.webAudioIsPaused = false;
      this.webAudioStartedAtCtxTime = ctx.currentTime;
      this.webAudioActiveEndedCb = options.onEnded || null;
      this.webAudioActiveBufferingCb = options.onBufferingChange || null;
      this.primaryUnlocked = true;

      source.onended = () => {
        if (token !== this.activePlayToken || this.webAudioIsPaused) return;
        if (this.activeWebAudioSource === source) {
          this.activeWebAudioSource = null;
          this.activeEngine = 'none';
        }
        options.onBufferingChange?.(false);
        options.onEnded?.();
      };

      source.start(0, 0);
      options.onBufferingChange?.(false);
      options.onPlaying?.();
      return { started: true };
    } catch (err) {
      return {
        started: false,
        error: err instanceof Error ? err.message : 'Unable to start Web Audio playback.',
        isNetworkOrServer: false,
      };
    }
  }

  /**
   * Engine A: Plays a single MP3/audio URL through the persistent DOM-attached HTMLAudioElement.
   * Re-applies `playbackRate` & `muted = false` on `loadedmetadata`, `canplay`, and `playing`
   * to guarantee natural audio on Safari/iPadOS, Chrome, Edge, Firefox, and Smart TVs.
   */
  private tryPlayUrlViaHtmlAudio(
    cleanUrl: string,
    token: number,
    options: PlayManagedMp3Options
  ): Promise<{ started: boolean; error?: string; isAutoplayBlocked?: boolean; isNetworkOrServer?: boolean }> {
    const audio = this.getOrCreatePrimaryAudio();
    if (!audio) {
      return Promise.resolve({
        started: false,
        error: 'HTML5 audio is not supported in this browser.',
        isNetworkOrServer: false,
      });
    }

    const loadTimeoutMs = options.loadTimeoutMs ?? 9000;

    // Detach previous event handlers before changing src so no stale onerror/onended leaks
    this.clearPrimaryHandlers(audio);
    try {
      if (!audio.paused) {
        audio.pause();
      }
    } catch {
      // Ignore
    }

    return new Promise((resolve) => {
      let settled = false;
      let startedOnce = false;

      const isCurrent = () => token === this.activePlayToken;

      const settle = (
        started: boolean,
        error?: string,
        meta?: { isAutoplayBlocked?: boolean; isNetworkOrServer?: boolean }
      ) => {
        if (settled) return;
        settled = true;
        this.clearLoadTimer();
        if (!started) {
          if (isCurrent()) {
            this.clearPrimaryHandlers(audio);
            try {
              audio.pause();
            } catch {
              // Ignore
            }
          }
          resolve({
            started: false,
            error,
            isAutoplayBlocked: meta?.isAutoplayBlocked,
            isNetworkOrServer: meta?.isNetworkOrServer,
          });
        } else {
          this.activeEngine = 'html-audio';
          resolve({ started: true });
        }
      };

      options.onBufferingChange?.(true);

      audio.onwaiting = () => {
        if (!isCurrent()) return;
        options.onBufferingChange?.(true);
      };

      // CRITICAL FOR iPAD SAFARI & macOS SAFARI: re-apply playbackRate & volume as soon as metadata arrives
      audio.onloadedmetadata = () => {
        if (!isCurrent()) return;
        this.applyRateToPrimary();
        this.applyVolumeToPrimary();
      };

      audio.oncanplay = () => {
        if (!isCurrent()) return;
        this.applyRateToPrimary();
        this.applyVolumeToPrimary();
      };

      audio.onplaying = () => {
        if (!isCurrent()) return;
        startedOnce = true;
        this.primaryUnlocked = true;
        this.activeEngine = 'html-audio';
        this.clearLoadTimer();
        this.applyRateToPrimary();
        this.applyVolumeToPrimary();
        options.onBufferingChange?.(false);
        options.onPlaying?.();
        settle(true);
      };

      audio.onended = () => {
        if (!isCurrent()) return;
        this.clearLoadTimer();
        if (this.activeEngine === 'html-audio') {
          this.activeEngine = 'none';
        }
        options.onBufferingChange?.(false);
        options.onEnded?.();
      };

      audio.onerror = () => {
        if (!isCurrent()) return;
        const errCode = audio.error?.code;
        const msg = mapHtmlAudioError(audio.error);
        const isNetworkOrServer = errCode === 2 || errCode === 4 || !errCode;
        if (!settled) {
          settle(false, msg, { isNetworkOrServer });
        } else {
          options.onBufferingChange?.(false);
          options.onError?.(msg, { isNetworkOrServer });
        }
      };

      this.activeLoadTimer = setTimeout(() => {
        if (!isCurrent() || startedOnce) return;
        settle(
          false,
          'Audio took too long to buffer. Trying alternate playback engine.',
          { isNetworkOrServer: true }
        );
      }, loadTimeoutMs);

      try {
        this.applyVolumeToPrimary();
        this.applyRateToPrimary();
        audio.src = cleanUrl;
        // Do NOT call redundant `audio.load()` synchronously before `audio.play()` — assigning `src`
        // and calling `play()` directly preserves user-gesture activation on LG webOS & Safari!
        const playPromise = audio.play();
        if (playPromise && typeof playPromise.then === 'function') {
          playPromise
            .then(() => {
              if (!isCurrent()) {
                try {
                  audio.pause();
                } catch {
                  // Ignore
                }
                settle(false);
                return;
              }
              this.primaryUnlocked = true;
              this.activeEngine = 'html-audio';
              this.applyRateToPrimary();
              this.applyVolumeToPrimary();
              if (!startedOnce) {
                startedOnce = true;
                options.onBufferingChange?.(false);
                options.onPlaying?.();
              }
              settle(true);
            })
            .catch((err: unknown) => {
              if (!isCurrent()) {
                settle(false);
                return;
              }
              const errName =
                err && typeof err === 'object' ? String((err as { name?: string }).name || '') : '';
              const isAutoplayBlocked = errName === 'NotAllowedError';
              settle(false, mapHtmlAudioError(audio.error, err), {
                isAutoplayBlocked,
                isNetworkOrServer: !isAutoplayBlocked && errName !== 'AbortError',
              });
            });
        } else {
          this.primaryUnlocked = true;
          this.activeEngine = 'html-audio';
          this.applyRateToPrimary();
          this.applyVolumeToPrimary();
          options.onBufferingChange?.(false);
          options.onPlaying?.();
          settle(true);
        }
      } catch (err) {
        settle(false, mapHtmlAudioError(audio.error, err), { isNetworkOrServer: true });
      }
    });
  }

  /**
   * Plays a single MP3/audio URL using Dual-Engine Universal Routing:
   * - On Smart TVs (LG webOS, Samsung Tizen, Android TV) at ~1.0x speed: prefers Web Audio
   *   (`fetch` + `decodeAudioData` -> PCM speakers) with automatic failover to HTML5 `<audio>`.
   * - On Desktops, Laptops, Tablets & Mobile (and custom speeds): prefers DOM-attached HTML5
   *   `<audio>` (pitch-preserved speed + iOS mute-switch bypass) with automatic failover to
   *   Web Audio `decodeAudioData` if `<audio>` fails!
   */
  public playUrlOnPrimary(options: PlayManagedMp3Options): {
    token: number;
    promise: Promise<{ started: boolean; error?: string; isAutoplayBlocked?: boolean; isNetworkOrServer?: boolean }>;
  } {
    const token = ++this.activePlayToken;
    this.clearLoadTimer();
    this.stopWebAudioInternal(true);

    const cleanUrl = (options.url || '').trim();
    if (!cleanUrl) {
      const errMsg = 'Audio source URL is missing.';
      options.onError?.(errMsg, { isNetworkOrServer: false });
      return {
        token,
        promise: Promise.resolve({ started: false, error: errMsg }),
      };
    }

    this.activeRate = clampRate(options.playbackRate);
    this.activeVolumeScale = clampScale(options.volumeScale);
    this.activeEngine = 'none';

    const diag = globalAudioCoordinator.getDiagnostics();
    const canTryWebAudio = diag.hasWebAudio && typeof fetch !== 'undefined' && isSameOriginAudioUrl(cleanUrl);
    const canTryHtmlAudio = typeof Audio !== 'undefined';

    // Smart TVs at ~1.0x speed prefer software-decoded Web Audio PCM first (bypasses LG webOS
    // Starfish / Samsung Tizen <audio> HTTP Range & 24kHz MP3 quirks).
    const preferWebAudioFirst =
      canTryWebAudio && diag.isSmartTv && Math.abs(this.activeRate - 1.0) < 0.08;

    const run = async (): Promise<{
      started: boolean;
      error?: string;
      isAutoplayBlocked?: boolean;
      isNetworkOrServer?: boolean;
    }> => {
      const isCurrent = () => token === this.activePlayToken;

      if (preferWebAudioFirst) {
        const webRes = await this.tryPlayUrlViaWebAudio(cleanUrl, token, options);
        if (webRes.started || !isCurrent()) return webRes;

        if (canTryHtmlAudio) {
          const htmlRes = await this.tryPlayUrlViaHtmlAudio(cleanUrl, token, options);
          if (htmlRes.started || !isCurrent()) return htmlRes;
          options.onBufferingChange?.(false);
          if (htmlRes.error) {
            options.onError?.(htmlRes.error, {
              isAutoplayBlocked: htmlRes.isAutoplayBlocked,
              isNetworkOrServer: htmlRes.isNetworkOrServer || webRes.isNetworkOrServer,
            });
          }
          return htmlRes;
        }

        options.onBufferingChange?.(false);
        if (webRes.error) {
          options.onError?.(webRes.error, {
            isAutoplayBlocked: webRes.isAutoplayBlocked,
            isNetworkOrServer: webRes.isNetworkOrServer,
          });
        }
        return webRes;
      }

      // Standard priority: DOM-attached HTML5 <audio> first -> Web Audio PCM backup
      if (canTryHtmlAudio) {
        const htmlRes = await this.tryPlayUrlViaHtmlAudio(cleanUrl, token, options);
        if (htmlRes.started || !isCurrent()) return htmlRes;

        if (!htmlRes.isAutoplayBlocked && canTryWebAudio) {
          const webRes = await this.tryPlayUrlViaWebAudio(cleanUrl, token, options);
          if (webRes.started || !isCurrent()) return webRes;
          options.onBufferingChange?.(false);
          const finalErr = webRes.error || htmlRes.error;
          if (finalErr) {
            options.onError?.(finalErr, {
              isAutoplayBlocked: htmlRes.isAutoplayBlocked || webRes.isAutoplayBlocked,
              isNetworkOrServer: htmlRes.isNetworkOrServer || webRes.isNetworkOrServer,
            });
          }
          return webRes;
        }

        options.onBufferingChange?.(false);
        if (htmlRes.error) {
          options.onError?.(htmlRes.error, {
            isAutoplayBlocked: htmlRes.isAutoplayBlocked,
            isNetworkOrServer: htmlRes.isNetworkOrServer,
          });
        }
        return htmlRes;
      }

      if (canTryWebAudio) {
        const webRes = await this.tryPlayUrlViaWebAudio(cleanUrl, token, options);
        if (webRes.started || !isCurrent()) return webRes;
        options.onBufferingChange?.(false);
        if (webRes.error) {
          options.onError?.(webRes.error, {
            isAutoplayBlocked: webRes.isAutoplayBlocked,
            isNetworkOrServer: webRes.isNetworkOrServer,
          });
        }
        return webRes;
      }

      const fallbackErr = 'Audio playback is not supported in this browser.';
      options.onBufferingChange?.(false);
      options.onError?.(fallbackErr, { isNetworkOrServer: false });
      return { started: false, error: fallbackErr };
    };

    return { token, promise: run() };
  }

  /**
   * Plays a server-generated universal MP3 TTS chunk (`/api/audio/tts`) with automatic
   * health tracking and dual-engine playback (HTML5 `<audio>` + Web Audio PCM fallback).
   */
  public playGeneratedMp3Chunk(params: {
    text: string;
    lang: UniversalAudioLang;
    playbackRate?: number;
    loadTimeoutMs?: number;
    onBufferingChange?: (buffering: boolean) => void;
    onPlaying?: () => void;
    onEnded?: () => void;
    onError?: (reason: string, meta?: { isAutoplayBlocked?: boolean; isNetworkOrServer?: boolean }) => void;
  }) {
    const url = buildServerTtsUrl(params.text, params.lang);
    return this.playUrlOnPrimary({
      url,
      playbackRate: params.playbackRate,
      loadTimeoutMs: params.loadTimeoutMs ?? 8500,
      onBufferingChange: params.onBufferingChange,
      onPlaying: () => {
        this.markServerTtsSuccess();
        params.onPlaying?.();
      },
      onEnded: params.onEnded,
      onError: (reason, meta) => {
        if (meta?.isNetworkOrServer) {
          this.markServerTtsFailure(false);
        }
        params.onError?.(reason, meta);
      },
    });
  }

  /**
   * Warms the server LRU cache and browser HTTP cache for the very next sentence chunk
   * while the current chunk is playing. Keeps max 1 in-flight request so Smart TVs stay low-memory.
   */
  public prefetchTtsChunk(text: string, lang: UniversalAudioLang): void {
    if (!this.isServerTtsAvailableNow()) return;
    if (typeof fetch === 'undefined') return;
    const clean = (text || '').replace(/\s+/g, ' ').trim();
    if (!clean) return;

    const url = buildServerTtsUrl(clean, lang);
    if (url === this.lastPrefetchedUrl || this.prefetchedUrls.has(url)) return;

    this.cancelPrefetch();
    this.lastPrefetchedUrl = url;

    if (this.prefetchedUrls.size > 60) {
      this.prefetchedUrls.clear();
    }

    try {
      const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
      this.activePrefetchController = controller;
      void fetch(url, {
        method: 'GET',
        signal: controller?.signal,
        credentials: 'same-origin',
      })
        .then((resp) => {
          if (resp.ok) {
            this.prefetchedUrls.add(url);
            return resp.arrayBuffer().then(() => undefined);
          }
          return undefined;
        })
        .catch(() => {
          // Prefetch is strictly best-effort
        })
        .finally(() => {
          if (this.activePrefetchController === controller) {
            this.activePrefetchController = null;
          }
        });
    } catch {
      // Ignore prefetch errors
    }
  }

  public cancelPrefetch(): void {
    if (this.activePrefetchController) {
      try {
        this.activePrefetchController.abort();
      } catch {
        // Ignore
      }
      this.activePrefetchController = null;
    }
  }

  public pausePrimary(): boolean {
    this.clearLoadTimer();

    if (this.activeEngine === 'web-audio' && this.activeWebAudioSource && this.activeWebAudioBuffer) {
      try {
        const audioCtx = this.activeWebAudioSource.context;
        const elapsed = Math.max(0, (audioCtx.currentTime - this.webAudioStartedAtCtxTime) * this.activeRate);
        this.webAudioPausedOffsetSec = Math.min(
          Math.max(0, this.activeWebAudioBuffer.duration - 0.05),
          this.webAudioPausedOffsetSec + elapsed
        );
        this.webAudioIsPaused = true;
        this.activeWebAudioSource.onended = null;
        this.activeWebAudioSource.stop();
        this.activeWebAudioSource.disconnect();
        this.activeWebAudioSource = null;
        return true;
      } catch {
        return false;
      }
    }

    if (!this.primaryAudio) return false;
    try {
      this.primaryAudio.pause();
      return true;
    } catch {
      return false;
    }
  }

  public async resumePrimary(playbackRate?: number): Promise<{ resumed: boolean; error?: string }> {
    if (typeof playbackRate === 'number') {
      this.activeRate = clampRate(playbackRate);
    }

    if (this.activeEngine === 'web-audio' && this.webAudioIsPaused && this.activeWebAudioBuffer) {
      const audioCheck = await globalAudioCoordinator.ensureAudioContextRunning();
      if (!audioCheck.ctx || !audioCheck.masterGain || audioCheck.state !== 'running') {
        return { resumed: false, error: audioCheck.error || 'Web Audio context is paused.' };
      }
      try {
        const { ctx, masterGain } = audioCheck;
        const source = ctx.createBufferSource();
        source.buffer = this.activeWebAudioBuffer;
        source.playbackRate.value = this.activeRate;

        const scaleGain = ctx.createGain();
        scaleGain.gain.value = this.activeVolumeScale;
        source.connect(scaleGain);
        scaleGain.connect(masterGain);

        const token = this.activePlayToken;
        this.activeWebAudioSource = source;
        this.activeWebAudioGain = scaleGain;
        this.webAudioIsPaused = false;
        this.webAudioStartedAtCtxTime = ctx.currentTime;

        source.onended = () => {
          if (token !== this.activePlayToken || this.webAudioIsPaused) return;
          if (this.activeWebAudioSource === source) {
            this.activeWebAudioSource = null;
            this.activeEngine = 'none';
          }
          this.webAudioActiveBufferingCb?.(false);
          this.webAudioActiveEndedCb?.();
        };

        const offset = Math.max(0, Math.min(this.webAudioPausedOffsetSec, this.activeWebAudioBuffer.duration - 0.02));
        source.start(0, offset);
        return { resumed: true };
      } catch (err) {
        return { resumed: false, error: err instanceof Error ? err.message : 'Unable to resume audio.' };
      }
    }

    if (!this.primaryAudio || !this.primaryAudio.src) {
      return { resumed: false, error: 'No paused audio track to resume.' };
    }
    this.applyRateToPrimary();
    this.applyVolumeToPrimary();
    try {
      const playPromise = this.primaryAudio.play();
      if (playPromise && typeof playPromise.then === 'function') {
        await playPromise;
      }
      this.applyRateToPrimary();
      this.applyVolumeToPrimary();
      return { resumed: true };
    } catch (err) {
      return { resumed: false, error: mapHtmlAudioError(this.primaryAudio.error, err) };
    }
  }

  public setPrimaryPlaybackRate(nextRate: number): void {
    this.activeRate = clampRate(nextRate);
    this.applyRateToPrimary();
  }

  public stopPrimary(): void {
    this.activePlayToken++;
    this.clearLoadTimer();
    this.cancelPrefetch();
    this.stopWebAudioInternal(true);
    this.activeEngine = 'none';
    if (!this.primaryAudio) return;
    this.clearPrimaryHandlers(this.primaryAudio);
    try {
      this.primaryAudio.pause();
      this.primaryAudio.currentTime = 0;
    } catch {
      // Ignore stop errors
    }
  }

  public isPrimaryActive(): boolean {
    if (this.activeEngine === 'web-audio' && this.activeWebAudioSource && !this.webAudioIsPaused) {
      return true;
    }
    if (!this.primaryAudio) return false;
    return !this.primaryAudio.paused && Boolean(this.primaryAudio.src);
  }

  public getDiagnostics() {
    const coord = globalAudioCoordinator.getDiagnostics();
    return {
      ...coord,
      htmlAudioSupported: this.isHtmlAudioSupported(),
      primaryAudioUnlocked: this.primaryUnlocked,
      activeEngine: this.activeEngine,
      serverTtsAvailableNow: this.isServerTtsAvailableNow(),
      consecutiveServerFailures: this.consecutiveServerFailures,
      serverCooldownRemainingMs: Math.max(0, this.serverUnavailableUntil - Date.now()),
    };
  }
}

export const universalAudioService = new UniversalAudioManager();
