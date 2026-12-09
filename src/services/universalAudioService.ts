// Universal Multi-Tier Audio Playback Service for MyStudyZone
// Implements the required 3-tier priority architecture across Smart TVs, Desktops/Laptops, Tablets & Mobile:
//   Priority 1A: Prerecorded custom audio file URL (HTML5 <audio> MP3/M4A/WAV)
//   Priority 1B: Server-generated universal MP3 audio (/api/audio/tts?lang=...&text=...)
//                played through ONE persistent unlocked HTMLAudioElement (so iPad Safari,
//                macOS Safari, Samsung Tizen & LG webOS NEVER lose user-gesture activation
//                across multi-sentence / multi-paragraph narrations!)
//   Priority 2:  Hardened Browser SpeechSynthesis fallback (managed by speechService)
//   Priority 3:  Guided Visual Reading + subtle Web Audio chime fallback (managed by speechService)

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

// Tiny valid silent WAV data URI (44-byte header + 4 silent PCM bytes) used strictly to unlock
// the persistent primary HTMLAudioElement synchronously inside the first click / TV remote OK gesture
// without triggering any network request.
const SILENT_UNLOCK_WAV_DATA_URI =
  'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';

const SERVER_TTS_COOLDOWN_MS = 20_000;
const MAX_CONSECUTIVE_FAILURES_BEFORE_COOLDOWN = 2;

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

class UniversalAudioManager {
  // Single persistent HTMLAudioElement reused across every narrated chunk in the session.
  // Reusing one unlocked element preserves user-gesture activation on iPad Safari, macOS Safari,
  // Samsung Tizen, LG webOS, and Android TV browsers across 50+ sentences in a story.
  private primaryAudio: HTMLAudioElement | null = null;
  private primaryUnlocked = false;
  private activePlayToken = 0;
  private activeRate = 1.0;
  private activeVolumeScale = 1.0;
  private activeLoadTimer: ReturnType<typeof setTimeout> | null = null;

  // Network/server availability tracker with automatic online recovery
  private consecutiveServerFailures = 0;
  private serverUnavailableUntil = 0;
  private onlineListenerInstalled = false;

  // Lightweight next-chunk HTTP prefetch tracking (no Blob accumulation — Smart TV memory safe)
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
    if (typeof Audio === 'undefined') return false;
    const codecs = globalAudioCoordinator.getDiagnostics().codecs;
    return codecs.mp3 || codecs.aacM4a || codecs.wav;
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
      const audio = new Audio();
      audio.preload = 'auto';
      // Ensure inline playback on iOS Safari / iPadOS (never hijack fullscreen player)
      try {
        audio.setAttribute('playsinline', 'true');
        audio.setAttribute('webkit-playsinline', 'true');
      } catch {
        // Ignore attribute errors on non-DOM test shims
      }
      this.primaryAudio = audio;
    }
    return this.primaryAudio;
  }

  /**
   * Synchronously unlocks the persistent primary HTMLAudioElement inside a user click,
   * touchstart, or Smart TV remote OK/Enter gesture. Never interrupts already-playing narration!
   */
  public unlockPrimaryAudioElement(): boolean {
    if (this.primaryUnlocked) return true;
    const audio = this.getOrCreatePrimaryAudio();
    if (!audio) return false;

    // Do not disturb active playback if already playing
    if (!audio.paused && audio.currentTime > 0) {
      this.primaryUnlocked = true;
      return true;
    }

    try {
      const prevMuted = audio.muted;
      audio.muted = true;
      audio.src = SILENT_UNLOCK_WAV_DATA_URI;
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            // Only pause the silent warm-up if no real narration URL has been loaded onto this element yet
            if (audio.src === SILENT_UNLOCK_WAV_DATA_URI) {
              try {
                audio.pause();
                audio.currentTime = 0;
              } catch {
                // Ignore
              }
            }
            audio.muted = globalAudioCoordinator.getEffectiveVolume() <= 0.001;
            this.primaryUnlocked = true;
          })
          .catch(() => {
            audio.muted = prevMuted;
          });
      } else {
        this.primaryUnlocked = true;
        audio.muted = globalAudioCoordinator.getEffectiveVolume() <= 0.001;
      }
      return true;
    } catch {
      return false;
    }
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

  private applyRateToPrimary(): void {
    if (!this.primaryAudio) return;
    const safeRate = clampRate(this.activeRate);
    try {
      this.primaryAudio.defaultPlaybackRate = safeRate;
      this.primaryAudio.playbackRate = safeRate;
    } catch {
      // Ignore rate errors on unsupported older engines
    }
  }

  private applyVolumeToPrimary(): void {
    if (!this.primaryAudio) return;
    const eff = Math.max(0, Math.min(1, globalAudioCoordinator.getEffectiveVolume() * this.activeVolumeScale));
    try {
      this.primaryAudio.volume = eff;
      this.primaryAudio.muted = eff <= 0.001;
    } catch {
      // Ignore volume errors (e.g., iOS read-only hardware volume)
    }
  }

  /**
   * Plays a single MP3/audio URL through the persistent unlocked HTMLAudioElement.
   * Re-applies `playbackRate` on BOTH `loadedmetadata` AND `playing` to fix the Safari/iPadOS
   * bug where changing `audio.src` resets `playbackRate` back to 1.0x.
   */
  public playUrlOnPrimary(options: PlayManagedMp3Options): {
    token: number;
    promise: Promise<{ started: boolean; error?: string; isAutoplayBlocked?: boolean; isNetworkOrServer?: boolean }>;
  } {
    const token = ++this.activePlayToken;
    this.clearLoadTimer();

    const cleanUrl = (options.url || '').trim();
    const audio = this.getOrCreatePrimaryAudio();

    if (!cleanUrl || !audio) {
      const errMsg = !audio
        ? 'HTML5 audio is not supported in this browser.'
        : 'Audio source URL is missing.';
      options.onError?.(errMsg, { isNetworkOrServer: false });
      return {
        token,
        promise: Promise.resolve({ started: false, error: errMsg }),
      };
    }

    this.activeRate = clampRate(options.playbackRate);
    this.activeVolumeScale = clampScale(options.volumeScale);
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

    const promise = new Promise<{
      started: boolean;
      error?: string;
      isAutoplayBlocked?: boolean;
      isNetworkOrServer?: boolean;
    }>((resolve) => {
      let settled = false;
      let startedOnce = false;

      const settle = (
        started: boolean,
        error?: string,
        meta?: { isAutoplayBlocked?: boolean; isNetworkOrServer?: boolean }
      ) => {
        if (settled) return;
        settled = true;
        this.clearLoadTimer();
        if (!started) {
          options.onBufferingChange?.(false);
          if (token === this.activePlayToken) {
            this.clearPrimaryHandlers(audio);
            try {
              audio.pause();
            } catch {
              // Ignore
            }
            if (error) {
              options.onError?.(error, meta);
            }
          }
          resolve({
            started: false,
            error,
            isAutoplayBlocked: meta?.isAutoplayBlocked,
            isNetworkOrServer: meta?.isNetworkOrServer,
          });
        } else {
          resolve({ started: true });
        }
      };

      const isCurrent = () => token === this.activePlayToken;

      options.onBufferingChange?.(true);

      audio.onwaiting = () => {
        if (!isCurrent()) return;
        options.onBufferingChange?.(true);
      };

      // CRITICAL FOR iPAD SAFARI & macOS SAFARI: re-apply playbackRate as soon as metadata arrives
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
        this.clearLoadTimer();
        // Re-apply playbackRate again once actively playing (fixes iOS Safari rate reset)
        this.applyRateToPrimary();
        this.applyVolumeToPrimary();
        options.onBufferingChange?.(false);
        options.onPlaying?.();
        settle(true);
      };

      audio.onended = () => {
        if (!isCurrent()) return;
        this.clearLoadTimer();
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
          'Audio took too long to buffer. Switching to fallback voice.',
          { isNetworkOrServer: true }
        );
      }, loadTimeoutMs);

      try {
        this.applyVolumeToPrimary();
        this.applyRateToPrimary();
        audio.src = cleanUrl;
        audio.load();
        // Apply rate again right after load() for older Chromium Smart TVs
        this.applyRateToPrimary();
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
              if (errName === 'AbortError') {
                // Usually caused by rapid chunk switch or stop; do not mark server dead
                settle(false, mapHtmlAudioError(audio.error, err), { isNetworkOrServer: false });
                return;
              }
              const isAutoplayBlocked = errName === 'NotAllowedError';
              settle(false, mapHtmlAudioError(audio.error, err), {
                isAutoplayBlocked,
                isNetworkOrServer: !isAutoplayBlocked,
              });
            });
        } else {
          this.primaryUnlocked = true;
          this.applyRateToPrimary();
          options.onBufferingChange?.(false);
          options.onPlaying?.();
          settle(true);
        }
      } catch (err) {
        settle(false, mapHtmlAudioError(audio.error, err), { isNetworkOrServer: true });
      }
    });

    return { token, promise };
  }

  /**
   * Plays a server-generated universal MP3 TTS chunk (`/api/audio/tts`) with automatic
   * health tracking (1 retry on transient load issue handled by caller or cooldown tracking).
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
   * while the current chunk is playing. Keeps max 1 in-flight request and never allocates
   * long-lived Blob URLs so Smart TVs stay low-memory.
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

    // Cap tracking set size to prevent unbounded growth across long sessions
    if (this.prefetchedUrls.size > 60) {
      this.prefetchedUrls.clear();
    }

    try {
      const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
      this.activePrefetchController = controller;
      void fetch(url, {
        method: 'GET',
        signal: controller?.signal,
        cache: 'force-cache',
      })
        .then((resp) => {
          if (resp.ok) {
            this.prefetchedUrls.add(url);
            // Drain body cleanly to allow HTTP caching without holding Buffer references
            return resp.arrayBuffer().then(() => undefined);
          }
          return undefined;
        })
        .catch(() => {
          // Prefetch is strictly best-effort; ignore abort/network errors silently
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
    if (!this.primaryAudio) return false;
    try {
      this.primaryAudio.pause();
      return true;
    } catch {
      return false;
    }
  }

  public async resumePrimary(playbackRate?: number): Promise<{ resumed: boolean; error?: string }> {
    if (!this.primaryAudio || !this.primaryAudio.src || this.primaryAudio.src === SILENT_UNLOCK_WAV_DATA_URI) {
      return { resumed: false, error: 'No paused audio track to resume.' };
    }
    if (typeof playbackRate === 'number') {
      this.activeRate = clampRate(playbackRate);
    }
    this.applyRateToPrimary();
    this.applyVolumeToPrimary();
    try {
      const playPromise = this.primaryAudio.play();
      if (playPromise && typeof playPromise.then === 'function') {
        await playPromise;
      }
      this.applyRateToPrimary();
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
    if (!this.primaryAudio) return false;
    return !this.primaryAudio.paused && Boolean(this.primaryAudio.src) && this.primaryAudio.src !== SILENT_UNLOCK_WAV_DATA_URI;
  }

  public getDiagnostics() {
    const coord = globalAudioCoordinator.getDiagnostics();
    return {
      ...coord,
      htmlAudioSupported: this.isHtmlAudioSupported(),
      primaryAudioUnlocked: this.primaryUnlocked,
      serverTtsAvailableNow: this.isServerTtsAvailableNow(),
      consecutiveServerFailures: this.consecutiveServerFailures,
      serverCooldownRemainingMs: Math.max(0, this.serverUnavailableUntil - Date.now()),
    };
  }
}

export const universalAudioService = new UniversalAudioManager();
