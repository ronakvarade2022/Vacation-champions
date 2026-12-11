// Unified Global Audio Coordinator, Smart TV / Browser AudioContext Unlocker,
// Master Volume Manager, Single-Track Mutual Exclusion Registry, and Safe HTML5 Audio Loader.
// Works across Smart TVs (Samsung Tizen, LG webOS, Android TV / Google TV), Laptops, Desktops, Tablets & Mobile.

export type AudioEngineId = 'speech' | 'kg-audio' | 'kg-singing' | 'html-audio';

export interface AudioCodecSupport {
  mp3: boolean;
  aacM4a: boolean;
  wav: boolean;
  ogg: boolean;
  webm: boolean;
}

export interface AudioEnvironmentDiagnostics {
  hasWebAudio: boolean;
  audioContextState: AudioContextState | 'unavailable';
  hasSpeechSynthesis: boolean;
  speechVoiceCount: number;
  isSmartTv: boolean;
  tvPlatform: 'samsung-tizen' | 'lg-webos' | 'android-tv' | 'smart-tv-other' | 'standard';
  codecs: AudioCodecSupport;
  isGestureUnlocked: boolean;
  masterVolume: number;
  isMuted: boolean;
}

export interface EnsureAudioContextResult {
  ctx: AudioContext | null;
  masterGain: GainNode | null;
  state: AudioContextState | 'unavailable';
  error?: string;
}

export interface ManagedHtmlAudioOptions {
  volume?: number;
  playbackRate?: number;
  loadTimeoutMs?: number;
  onBufferingChange?: (buffering: boolean) => void;
  onEnded?: () => void;
  onError?: (reason: string) => void;
}

const VOLUME_STORAGE_KEY = 'msz_master_audio_volume';
const MUTED_STORAGE_KEY = 'msz_master_audio_muted';

function clampVolume(value: number): number {
  if (typeof value !== 'number' || Number.isNaN(value)) return 1.0;
  return Math.max(0, Math.min(1, value));
}

function readPersistedNumber(key: string, fallback: number): number {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return fallback;
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    const parsed = parseFloat(raw);
    return Number.isFinite(parsed) ? clampVolume(parsed) : fallback;
  } catch {
    return fallback;
  }
}

function readPersistedBoolean(key: string, fallback: boolean): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return fallback;
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    return raw === 'true';
  } catch {
    return fallback;
  }
}

function writePersistedValue(key: string, value: string): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(key, value);
    }
  } catch {
    // Ignore storage quota/privacy errors on Smart TVs
  }
}

export function detectTvAudioPlatform(): AudioEnvironmentDiagnostics['tvPlatform'] {
  if (typeof navigator === 'undefined') return 'standard';
  const ua = navigator.userAgent || '';
  if (/Tizen|SMART-TV.*Samsung|SamsungBrowser.*TV/i.test(ua)) return 'samsung-tizen';
  if (/Web0S|WebOS|NetCast|LGE/i.test(ua)) return 'lg-webos';
  if (/Android TV|GoogleTV|BRAVIA|MiTV|AFTT|AFTM|AFTB|AFTN|CrKey|ViewSonic|ViewBoard|IFP/i.test(ua)) {
    return 'android-tv';
  }
  if (/SmartTV|SMART-TV|HbbTV|Viera|Aquos|PhilipsTV|Hisense|TCL/i.test(ua)) {
    return 'smart-tv-other';
  }
  return 'standard';
}

export function probeAudioCodecSupport(): AudioCodecSupport {
  if (typeof document === 'undefined' || typeof document.createElement !== 'function') {
    return { mp3: true, aacM4a: true, wav: true, ogg: false, webm: false };
  }
  try {
    const audio = document.createElement('audio');
    if (!audio || typeof audio.canPlayType !== 'function') {
      return { mp3: false, aacM4a: false, wav: false, ogg: false, webm: false };
    }
    return {
      mp3: audio.canPlayType('audio/mpeg') !== '',
      aacM4a: audio.canPlayType('audio/mp4; codecs="mp4a.40.2"') !== '' || audio.canPlayType('audio/aac') !== '',
      wav: audio.canPlayType('audio/wav; codecs="1"') !== '' || audio.canPlayType('audio/wav') !== '',
      ogg: audio.canPlayType('audio/ogg; codecs="vorbis"') !== '',
      webm: audio.canPlayType('audio/webm; codecs="opus"') !== '',
    };
  } catch {
    return { mp3: true, aacM4a: true, wav: true, ogg: false, webm: false };
  }
}

export function mapHtmlAudioError(
  mediaError: MediaError | null | undefined,
  err?: unknown
): string {
  if (err && typeof err === 'object') {
    const name = String((err as { name?: string }).name || '');
    if (name === 'NotAllowedError') {
      return 'Audio playback was blocked by browser autoplay settings. Please press Play / OK on your remote or click Play again.';
    }
    if (name === 'NotSupportedError') {
      return 'This audio format is not supported by your TV or browser. MP3 or M4A (AAC) audio is recommended.';
    }
    if (name === 'AbortError') {
      return 'Audio loading was interrupted. Please tap Play to try again.';
    }
  }

  switch (mediaError?.code) {
    case 1: // MEDIA_ERR_ABORTED
      return 'Audio playback was cancelled before it finished loading.';
    case 2: // MEDIA_ERR_NETWORK
      return 'Network error while loading audio. Please check your internet connection and tap Play again.';
    case 3: // MEDIA_ERR_DECODE
      return 'Audio file could not be decoded by this browser. Please try again or use a different browser.';
    case 4: // MEDIA_ERR_SRC_NOT_SUPPORTED
      return 'This audio file format is unsupported or the file could not be loaded on this device.';
    default:
      return 'Unable to play this audio clip on your device right now. Please check device volume and tap Play again.';
  }
}

class GlobalAudioCoordinator {
  private sharedAudioCtx: AudioContext | null = null;
  private masterGainNode: GainNode | null = null;
  private isGestureUnlocked = false;
  private unlockListenersInstalled = false;

  private masterVolume: number = readPersistedNumber(VOLUME_STORAGE_KEY, 1.0);
  private muted: boolean = readPersistedBoolean(MUTED_STORAGE_KEY, false);
  private lastNonZeroVolume: number = this.masterVolume > 0 ? this.masterVolume : 1.0;

  private volumeListeners = new Set<(effectiveVolume: number, rawVolume: number, muted: boolean) => void>();
  private engineStopHandlers = new Map<AudioEngineId, () => void>();
  private gestureUnlockHooks = new Set<() => void>();
  private activeHtmlAudioSet = new Set<HTMLAudioElement>();
  private activeEngineId: AudioEngineId | null = null;

  public registerEngine(id: AudioEngineId, stopHandler: () => void): void {
    this.engineStopHandlers.set(id, stopHandler);
  }

  public registerGestureUnlockHook(hook: () => void): void {
    this.gestureUnlockHooks.add(hook);
  }

  /**
   * Stops every OTHER registered audio engine so multiple audio tracks never overlap.
   */
  public claimActiveAudio(id: AudioEngineId): void {
    this.activeEngineId = id;
    this.engineStopHandlers.forEach((stopFn, engineId) => {
      if (engineId !== id) {
        try {
          stopFn();
        } catch {
          // Ignore individual engine stop errors
        }
      }
    });
  }

  /**
   * Stops ALL playing audio across the entire platform (called on route/tab change, Smart TV Back, logout).
   */
  public stopAllPlatformAudio(exceptId?: AudioEngineId): void {
    if (!exceptId) {
      this.activeEngineId = null;
    }
    this.engineStopHandlers.forEach((stopFn, engineId) => {
      if (exceptId && engineId === exceptId) return;
      try {
        stopFn();
      } catch {
        // Ignore stop errors
      }
    });
    if (!exceptId || exceptId !== 'html-audio') {
      this.activeHtmlAudioSet.forEach((el) => {
        try {
          el.pause();
          el.currentTime = 0;
        } catch {
          // Ignore
        }
      });
      this.activeHtmlAudioSet.clear();
    }
  }

  public getActiveEngineId(): AudioEngineId | null {
    return this.activeEngineId;
  }

  public getRawVolume(): number {
    return this.masterVolume;
  }

  public isMuted(): boolean {
    return this.muted || this.masterVolume <= 0.001;
  }

  public getEffectiveVolume(): number {
    return this.muted ? 0 : this.masterVolume;
  }

  public setMasterVolume(nextVolume: number): number {
    const clamped = clampVolume(nextVolume);
    this.masterVolume = clamped;
    if (clamped > 0.001) {
      this.lastNonZeroVolume = clamped;
      this.muted = false;
    } else {
      this.muted = true;
    }
    writePersistedValue(VOLUME_STORAGE_KEY, String(this.masterVolume));
    writePersistedValue(MUTED_STORAGE_KEY, String(this.muted));
    this.applyMasterGainNow();
    this.syncActiveHtmlAudioVolumes();
    this.notifyVolumeListeners();
    return this.getEffectiveVolume();
  }

  public setMuted(nextMuted: boolean): number {
    this.muted = Boolean(nextMuted);
    if (!this.muted && this.masterVolume <= 0.001) {
      this.masterVolume = this.lastNonZeroVolume > 0.05 ? this.lastNonZeroVolume : 1.0;
    }
    writePersistedValue(VOLUME_STORAGE_KEY, String(this.masterVolume));
    writePersistedValue(MUTED_STORAGE_KEY, String(this.muted));
    this.applyMasterGainNow();
    this.syncActiveHtmlAudioVolumes();
    this.notifyVolumeListeners();
    return this.getEffectiveVolume();
  }

  public toggleMute(): number {
    return this.setMuted(!this.isMuted());
  }

  public subscribeVolume(
    listener: (effectiveVolume: number, rawVolume: number, muted: boolean) => void
  ): () => void {
    this.volumeListeners.add(listener);
    return () => {
      this.volumeListeners.delete(listener);
    };
  }

  private notifyVolumeListeners(): void {
    const eff = this.getEffectiveVolume();
    this.volumeListeners.forEach((fn) => {
      try {
        fn(eff, this.masterVolume, this.muted);
      } catch {
        // Ignore subscriber errors
      }
    });
  }

  private applyMasterGainNow(): void {
    if (!this.sharedAudioCtx || !this.masterGainNode) return;
    try {
      const target = this.getEffectiveVolume();
      const now = this.sharedAudioCtx.currentTime;
      this.masterGainNode.gain.cancelScheduledValues(now);
      this.masterGainNode.gain.setTargetAtTime(target, now, 0.015);
    } catch {
      try {
        this.masterGainNode.gain.value = this.getEffectiveVolume();
      } catch {
        // Ignore
      }
    }
  }

  private syncActiveHtmlAudioVolumes(): void {
    const eff = this.getEffectiveVolume();
    this.activeHtmlAudioSet.forEach((audio) => {
      try {
        audio.volume = eff;
        audio.muted = eff <= 0.001;
      } catch {
        // Ignore
      }
    });
  }

  private getAudioContextConstructor(): typeof AudioContext | null {
    if (typeof window === 'undefined') return null;
    const win = window as unknown as {
      AudioContext?: typeof AudioContext;
      webkitAudioContext?: typeof AudioContext;
    };
    return win.AudioContext || win.webkitAudioContext || null;
  }

  private createOrGetSharedAudioContext(): {
    ctx: AudioContext | null;
    masterGain: GainNode | null;
  } {
    const Ctx = this.getAudioContextConstructor();
    if (!Ctx) return { ctx: null, masterGain: null };

    try {
      if (!this.sharedAudioCtx || this.sharedAudioCtx.state === 'closed') {
        this.sharedAudioCtx = new Ctx();
        this.masterGainNode = this.sharedAudioCtx.createGain();
        this.masterGainNode.gain.value = this.getEffectiveVolume();
        this.masterGainNode.connect(this.sharedAudioCtx.destination);
      } else if (!this.masterGainNode) {
        this.masterGainNode = this.sharedAudioCtx.createGain();
        this.masterGainNode.gain.value = this.getEffectiveVolume();
        this.masterGainNode.connect(this.sharedAudioCtx.destination);
      }
      return { ctx: this.sharedAudioCtx, masterGain: this.masterGainNode };
    } catch {
      return { ctx: null, masterGain: null };
    }
  }

  /**
   * Synchronously unlocks Web Audio API (including iOS Safari / Samsung Tizen / LG webOS
   * 1-sample silent buffer warm-up) and wakes up SpeechSynthesis inside a genuine user gesture.
   * MUST be safe to call synchronously inside click / touchstart / pointerdown / keydown handlers!
   */
  public unlockFromUserGesture(): boolean {
    let unlockedAny = false;

    const { ctx } = this.createOrGetSharedAudioContext();
    if (ctx) {
      try {
        if (ctx.state === 'suspended') {
          void ctx.resume().catch(() => {});
        }
        // Play a 1-sample silent buffer to unlock audio hardware on iOS Safari, Samsung Tizen & LG webOS
        if (!this.isGestureUnlocked) {
          try {
            const silentBuffer = ctx.createBuffer(1, 1, 22050);
            const src = ctx.createBufferSource();
            src.buffer = silentBuffer;
            src.connect(ctx.destination);
            src.start(0);
          } catch {
            // Non-fatal
          }
        }
        if (ctx.state === 'running') {
          this.isGestureUnlocked = true;
        }
        unlockedAny = true;
      } catch {
        // Ignore unlock errors
      }
    }

    // Wake up SpeechSynthesis voice list on first user gesture (does not interrupt active speech)
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        const synth = window.speechSynthesis;
        synth.getVoices();
        if (synth.paused && !synth.speaking) {
          synth.resume();
        }
        unlockedAny = true;
      } catch {
        // Ignore
      }
    }

    // Invoke registered HTML5 audio unlock hooks synchronously inside user click / TV remote OK gesture
    this.gestureUnlockHooks.forEach((hook) => {
      try {
        hook();
        unlockedAny = true;
      } catch {
        // Ignore individual hook errors
      }
    });

    if (unlockedAny) {
      this.isGestureUnlocked = true;
    }
    return unlockedAny;
  }

  /**
   * Ensures the shared Web Audio AudioContext is created AND actively in `'running'` state
   * before scheduling any sound, awaiting `ctx.resume()` with a safe timeout.
   */
  public async ensureAudioContextRunning(): Promise<EnsureAudioContextResult> {
    const { ctx, masterGain } = this.createOrGetSharedAudioContext();
    if (!ctx || !masterGain) {
      return {
        ctx: null,
        masterGain: null,
        state: 'unavailable',
        error:
          'Web Audio API is not supported in this browser. Please update your TV/device browser or use Chrome, Edge, Firefox, or Safari.',
      };
    }

    this.applyMasterGainNow();

    if (ctx.state === 'running') {
      this.isGestureUnlocked = true;
      return { ctx, masterGain, state: 'running' };
    }

    try {
      await Promise.race([
        ctx.resume(),
        new Promise<void>((resolve) => setTimeout(resolve, 450)),
      ]);
    } catch {
      // Handled below by state inspection
    }

    const finalState = ctx.state as AudioContextState;
    if (finalState === 'running') {
      this.isGestureUnlocked = true;
      return { ctx, masterGain, state: 'running' };
    }

    return {
      ctx,
      masterGain,
      state: finalState,
      error:
        'Browser audio is paused by autoplay protection. Please press Play (or OK on your TV remote) again and check that your device volume is turned up.',
    };
  }

  /**
   * Installs global once-needed gesture listeners so the very first click, tap, or TV remote OK/Enter
   * keypress anywhere in MyStudyZone unlocks Web Audio and SpeechSynthesis immediately.
   */
  public installGlobalAudioUnlock(): void {
    if (typeof window === 'undefined' || typeof document === 'undefined' || this.unlockListenersInstalled) {
      return;
    }
    this.unlockListenersInstalled = true;

    const handleGesture = () => {
      this.unlockFromUserGesture();
    };

    const handleKeyGesture = (e: KeyboardEvent) => {
      const key = e.key || '';
      const code = e.keyCode || e.which || 0;
      if (
        key === 'Enter' ||
        key === ' ' ||
        key === 'Select' ||
        key === 'OK' ||
        key === 'Execute' ||
        key === 'MediaPlayPause' ||
        key === 'MediaPlay' ||
        code === 13 ||
        code === 23 ||
        code === 32 ||
        code === 66 ||
        code === 415 // LG/Samsung Media Play
      ) {
        this.unlockFromUserGesture();
      }
    };

    window.addEventListener('pointerdown', handleGesture, { passive: true, capture: true });
    window.addEventListener('touchstart', handleGesture, { passive: true, capture: true });
    window.addEventListener('click', handleGesture, { passive: true, capture: true });
    window.addEventListener('keydown', handleKeyGesture, { passive: true, capture: true });

    // Cleanly stop audio when navigating away or closing the TV browser tab
    window.addEventListener('pagehide', () => {
      this.stopAllPlatformAudio();
    });
  }

  /**
   * Loads and plays an HTML5 Audio URL safely with preload, slow-network timeout,
   * master volume synchronization, playbackRate support, and clear error diagnostics.
   */
  public async loadAndPlayHtmlAudio(
    url: string,
    options?: ManagedHtmlAudioOptions
  ): Promise<{ audio: HTMLAudioElement | null; started: boolean; error?: string }> {
    const cleanUrl = (url || '').trim();
    if (!cleanUrl) {
      return { audio: null, started: false, error: 'Audio source link is missing.' };
    }
    if (typeof Audio === 'undefined') {
      return {
        audio: null,
        started: false,
        error: 'HTML5 audio playback is not supported in this browser.',
      };
    }

    this.unlockFromUserGesture();

    const audio = new Audio();
    audio.preload = 'auto';
    audio.volume =
      typeof options?.volume === 'number'
        ? clampVolume(options.volume) * this.getEffectiveVolume()
        : this.getEffectiveVolume();
    audio.muted = audio.volume <= 0.001;
    const targetPlaybackRate =
      typeof options?.playbackRate === 'number' && Number.isFinite(options.playbackRate)
        ? Math.max(0.5, Math.min(2.0, options.playbackRate))
        : 1.0;
    try {
      audio.defaultPlaybackRate = targetPlaybackRate;
      audio.playbackRate = targetPlaybackRate;
    } catch {
      // Ignore
    }

    const loadTimeoutMs = options?.loadTimeoutMs ?? 12000;
    this.activeHtmlAudioSet.add(audio);

    const cleanupTracking = () => {
      this.activeHtmlAudioSet.delete(audio);
    };

    audio.onwaiting = () => options?.onBufferingChange?.(true);
    audio.onloadedmetadata = () => {
      try {
        audio.playbackRate = targetPlaybackRate;
      } catch {
        // Ignore
      }
    };
    audio.onplaying = () => {
      try {
        audio.playbackRate = targetPlaybackRate;
      } catch {
        // Ignore
      }
      options?.onBufferingChange?.(false);
    };
    audio.oncanplay = () => options?.onBufferingChange?.(false);

    audio.onended = () => {
      cleanupTracking();
      options?.onBufferingChange?.(false);
      options?.onEnded?.();
    };

    return new Promise((resolve) => {
      let settled = false;
      let timeoutId: ReturnType<typeof setTimeout> | null = null;

      const finish = (started: boolean, errMsg?: string) => {
        if (settled) return;
        settled = true;
        if (timeoutId) {
          clearTimeout(timeoutId);
          timeoutId = null;
        }
        if (!started) {
          cleanupTracking();
          try {
            audio.pause();
            audio.src = '';
          } catch {
            // Ignore cleanup errors
          }
          if (errMsg) {
            options?.onError?.(errMsg);
          }
          resolve({ audio: null, started: false, error: errMsg });
        } else {
          resolve({ audio, started: true });
        }
      };

      audio.onerror = () => {
        const msg = mapHtmlAudioError(audio.error);
        if (!settled) {
          finish(false, msg);
        } else {
          cleanupTracking();
          options?.onError?.(msg);
        }
      };

      timeoutId = setTimeout(() => {
        finish(
          false,
          'Audio took too long to load on this connection. Please check your internet speed and tap Play again.'
        );
      }, loadTimeoutMs);

      try {
        audio.src = cleanUrl;
        const playPromise = audio.play();
        if (playPromise && typeof playPromise.then === 'function') {
          playPromise
            .then(() => finish(true))
            .catch((err) => {
              finish(false, mapHtmlAudioError(audio.error, err));
            });
        } else {
          finish(true);
        }
      } catch (err) {
        finish(false, mapHtmlAudioError(audio.error, err));
      }
    });
  }

  public getDiagnostics(): AudioEnvironmentDiagnostics {
    const tvPlatform = detectTvAudioPlatform();
    const hasSpeech =
      typeof window !== 'undefined' &&
      'speechSynthesis' in window &&
      typeof SpeechSynthesisUtterance !== 'undefined';
    let voiceCount = 0;
    if (hasSpeech) {
      try {
        voiceCount = window.speechSynthesis.getVoices().length;
      } catch {
        voiceCount = 0;
      }
    }

    return {
      hasWebAudio: Boolean(this.getAudioContextConstructor()),
      audioContextState: this.sharedAudioCtx ? this.sharedAudioCtx.state : 'unavailable',
      hasSpeechSynthesis: hasSpeech,
      speechVoiceCount: voiceCount,
      isSmartTv: tvPlatform !== 'standard',
      tvPlatform,
      codecs: probeAudioCodecSupport(),
      isGestureUnlocked: this.isGestureUnlocked,
      masterVolume: this.masterVolume,
      isMuted: this.isMuted(),
    };
  }
}

import { registerLoadedAudioStopHandler, registerLoadedAudioUnlockHandler } from './lazyAudioBridge';

export const globalAudioCoordinator = new GlobalAudioCoordinator();

registerLoadedAudioStopHandler(() => {
  globalAudioCoordinator.stopAllPlatformAudio();
});

registerLoadedAudioUnlockHandler(() => {
  globalAudioCoordinator.unlockFromUserGesture();
});

if (typeof window !== 'undefined') {
  globalAudioCoordinator.installGlobalAudioUnlock();
}

