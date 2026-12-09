// KG Child-Friendly Audio Pronunciation, Verified Marathi/Hindi/English Speech, Multi-Line Sequence & Feedback SFX Engine
// Supports:
// 1. Verified custom uploaded audio clips (HTMLAudioElement) with Play, Pause, Resume, Replay & natural completion tracking
// 2. Native browser voice detection for Marathi (mr-IN), Hindi (hi-IN), and Indian English (en-IN)
//    - Never blindly feeds Devanagari into an English voice when native mr-IN/hi-IN voice packs are unavailable
// 3. Full beginning-to-end line/sentence sequence playback with active segment callbacks, Pause/Resume, and Replay

import { speechService } from './speechService';
import { globalAudioCoordinator } from './globalAudioCoordinator';
import { universalAudioService } from './universalAudioService';
import {
  kgSingingRhymeEngine,
  type KgRhymePlayMode,
} from './kgSingingRhymeEngine';

export type KgAudioLang = 'en-IN' | 'mr-IN' | 'hi-IN';
export type KgPlaybackStatus = 'idle' | 'loading' | 'playing' | 'paused' | 'stopped' | 'completed';
export type { KgRhymePlayMode };

export interface KgAudioPlaybackCallbacks {
  onStart?: () => void;
  onPlaying?: () => void;
  onComplete?: () => void;
  onError?: (reason: string) => void;
}

export interface KgAudioPlayOptions {
  lang?: KgAudioLang;
  customAudioUrl?: string;
  rate?: number;
  phoneticCue?: string;
  callbacks?: KgAudioPlaybackCallbacks;
}

export interface KgAudioSequenceSegment {
  text: string;
  audioUrl?: string;
  phoneticCue?: string;
}

export interface KgAudioSequenceOptions {
  lang: KgAudioLang;
  customFullAudioUrl?: string;
  rate?: number;
  onSegmentChange?: (index: number) => void;
  onStateChange?: (state: KgPlaybackStatus) => void;
  onComplete?: (completedNaturally: boolean) => void;
  onError?: (reason: string) => void;
}

export interface KgVoiceInspectionResult {
  lang: KgAudioLang;
  hasNativeVoice: boolean;
  hasDevanagariVoice: boolean;
  canSpeakCleanly: boolean;
  voiceName?: string;
  notice?: string;
}

interface ActiveSequenceSession {
  segments: KgAudioSequenceSegment[];
  options: KgAudioSequenceOptions;
  currentIndex: number;
  rate: number;
  status: KgPlaybackStatus;
  mode: 'custom-full' | 'segments';
}

class KgAudioEngine {
  private activeHtmlAudio: HTMLAudioElement | null = null;
  private playbackSequenceId = 0;
  private lastRequest: { text: string; options?: Omit<KgAudioPlayOptions, 'callbacks'> } | null = null;
  private activeSequence: ActiveSequenceSession | null = null;

  constructor() {
    globalAudioCoordinator.registerEngine('kg-audio', () => {
      this.stopOwnAudioOnly();
    });
  }

  public setVolume(vol: number): number {
    return globalAudioCoordinator.setMasterVolume(vol);
  }

  public getVolume(): number {
    return globalAudioCoordinator.getEffectiveVolume();
  }

  public setSequenceRate(nextRate: number): void {
    const clamped = Math.max(0.6, Math.min(1.5, nextRate));
    if (this.activeSequence) {
      this.activeSequence.rate = clamped;
    }
    if (this.activeHtmlAudio) {
      try {
        this.activeHtmlAudio.playbackRate = clamped;
      } catch {
        // Ignore
      }
    }
    speechService.setRate(clamped);
  }

  private stopOwnAudioOnly(): void {
    this.playbackSequenceId++;
    if (this.activeSequence && this.activeSequence.status !== 'completed') {
      this.activeSequence.status = 'stopped';
      this.activeSequence.options.onStateChange?.('stopped');
    }
    this.activeSequence = null;

    if (this.activeHtmlAudio) {
      try {
        this.activeHtmlAudio.onended = null;
        this.activeHtmlAudio.onerror = null;
        this.activeHtmlAudio.pause();
        this.activeHtmlAudio.currentTime = 0;
      } catch {
        // Ignore cleanup errors
      }
      this.activeHtmlAudio = null;
    }
  }

  public inspectBrowserVoice(lang: KgAudioLang): KgVoiceInspectionResult {
    // Priority 1B: Universal Server MP3 Audio works natively for English (en-IN), Hindi (hi-IN),
    // and Marathi (mr-IN) on Smart TVs, Windows/Mac desktops, iPads, and Android without requiring
    // local SpeechSynthesis voice packs!
    if (universalAudioService.isServerTtsAvailableNow()) {
      const label =
        lang === 'mr-IN'
          ? 'HD Marathi Audio (MP3)'
          : lang === 'hi-IN'
          ? 'HD Hindi Audio (MP3)'
          : 'HD Indian English Audio (MP3)';
      return {
        lang,
        hasNativeVoice: true,
        hasDevanagariVoice: lang !== 'en-IN',
        canSpeakCleanly: true,
        voiceName: label,
      };
    }

    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return {
        lang,
        hasNativeVoice: false,
        hasDevanagariVoice: false,
        canSpeakCleanly: false,
        notice: 'Browser speech playback is unavailable offline. Reconnect to play HD Audio or attach a verified audio clip.',
      };
    }

    const voices = speechService.loadVoices();
    const isMobileOS =
      typeof navigator !== 'undefined' && /android|iphone|ipad|ipod|mobile/i.test(navigator.userAgent || '');

    if (lang === 'en-IN') {
      const best = speechService.selectBestVoice('English');
      return {
        lang,
        hasNativeVoice: Boolean(best),
        hasDevanagariVoice: false,
        canSpeakCleanly: Boolean(best) || voices.length === 0 || isMobileOS,
        voiceName: best?.name,
      };
    }

    const targetName = lang === 'mr-IN' ? 'Marathi' : 'Hindi';
    const availability = speechService.getVoiceAvailabilityInfo(targetName);
    const matched = availability.voice;
    const norm = matched ? matched.lang.replace(/_/g, '-').toLowerCase() : '';

    if (matched) {
      const exactMatch =
        lang === 'mr-IN'
          ? norm.startsWith('mr') || matched.name.toLowerCase().includes('marathi')
          : norm.startsWith('hi') || matched.name.toLowerCase().includes('hindi');
      return {
        lang,
        hasNativeVoice: exactMatch,
        hasDevanagariVoice: true,
        canSpeakCleanly: true,
        voiceName: matched.name,
        notice: exactMatch
          ? undefined
          : `${targetName} native voice unavailable; using Devanagari voice (${matched.name}). For exact ${targetName} pronunciation, attach a verified audio clip in KG Admin CMS.`,
      };
    }

    if (isMobileOS) {
      return {
        lang,
        hasNativeVoice: true,
        hasDevanagariVoice: true,
        canSpeakCleanly: true,
      };
    }

    return {
      lang,
      hasNativeVoice: false,
      hasDevanagariVoice: false,
      canSpeakCleanly: false,
      notice: `Native ${targetName} (${lang}) voice is not installed in this browser. Read the phonetic guide shown or upload a verified ${targetName} audio clip in KG Admin CMS.`,
    };
  }

  public getPlaybackStatus(): KgPlaybackStatus {
    return this.activeSequence?.status || 'idle';
  }

  public stopAll(): void {
    this.stopOwnAudioOnly();
    kgSingingRhymeEngine.stop();
    try {
      speechService.stop();
    } catch {
      // Ignore speech cleanup errors
    }
  }

  public pauseSequence(): boolean {
    if (
      !this.activeSequence ||
      (this.activeSequence.status !== 'playing' && this.activeSequence.status !== 'loading')
    ) {
      return false;
    }
    this.playbackSequenceId++;
    this.activeSequence.status = 'paused';

    if (this.activeSequence.mode === 'custom-full' && this.activeHtmlAudio) {
      try {
        this.activeHtmlAudio.pause();
      } catch {
        // Ignore pause errors
      }
    } else {
      try {
        if (this.activeHtmlAudio) {
          this.activeHtmlAudio.pause();
        }
        speechService.stop();
      } catch {
        // Ignore cleanup errors
      }
    }
    this.activeSequence.options.onStateChange?.('paused');
    return true;
  }

  public async resumeSequence(): Promise<boolean> {
    globalAudioCoordinator.unlockFromUserGesture();
    if (!this.activeSequence || this.activeSequence.status !== 'paused') {
      return false;
    }
    globalAudioCoordinator.claimActiveAudio('kg-audio');
    const session = this.activeSequence;
    const seq = ++this.playbackSequenceId;
    session.status = 'playing';
    session.options.onStateChange?.('playing');

    if (session.mode === 'custom-full' && this.activeHtmlAudio) {
      try {
        this.activeHtmlAudio.volume = globalAudioCoordinator.getEffectiveVolume();
        await this.activeHtmlAudio.play();
        return true;
      } catch (err) {
        if (seq === this.playbackSequenceId) {
          session.status = 'stopped';
          session.options.onStateChange?.('stopped');
          session.options.onError?.(
            err instanceof Error ? err.message : 'Unable to resume audio playback. Please tap Play again.'
          );
        }
        return false;
      }
    }

    await this.runSegmentsFromIndex(session, seq, session.currentIndex);
    return true;
  }

  public getLastPlaybackSummary(): { text: string; lang: KgAudioLang } | null {
    if (!this.lastRequest) return null;
    return {
      text: this.lastRequest.text,
      lang: this.lastRequest.options?.lang || 'en-IN',
    };
  }

  public async replayLast(callbacks?: KgAudioPlaybackCallbacks) {
    if (!this.lastRequest) {
      return { started: false as const, mode: 'unavailable' as const };
    }
    return this.playPronunciation(this.lastRequest.text, {
      ...this.lastRequest.options,
      callbacks,
    });
  }

  public async playSingingRhyme(params: {
    rhymeId: string;
    melodyPresetId?: string;
    lang: KgAudioLang;
    lines: string[];
    customFullAudioUrl?: string;
    bpm?: number;
    rateMultiplier?: number;
    mode: KgRhymePlayMode;
    onLineChange?: (lineIdx: number) => void;
    onBeatTick?: (beatIdx: number) => void;
    onStateChange?: (state: KgPlaybackStatus) => void;
    onComplete?: (completedNaturally: boolean) => void;
    onError?: (reason: string) => void;
  }): Promise<{ started: boolean; usingStudioAudio: boolean; voiceSingActive: boolean }> {
    // Synchronously unlock Web Audio & SpeechSynthesis inside the click / TV remote OK gesture
    globalAudioCoordinator.unlockFromUserGesture();

    const customFullUrl = (params.customFullAudioUrl || '').trim();
    if (customFullUrl) {
      const seqRes = await this.playSequence(
        params.lines.map((text) => ({ text })),
        {
          lang: params.lang,
          customFullAudioUrl: customFullUrl,
          rate: params.rateMultiplier || 1.0,
          onSegmentChange: params.onLineChange,
          onStateChange: params.onStateChange,
          onComplete: params.onComplete,
          onError: params.onError,
        }
      );
      if (seqRes.started) {
        return { started: true, usingStudioAudio: true, voiceSingActive: true };
      }
    }

    this.stopAll();
    // Inspect local browser voice synchronously for concurrent Web Audio singing overlay
    speechService.loadVoices();
    const localVoiceInfo =
      typeof window !== 'undefined' && 'speechSynthesis' in window
        ? speechService.getVoiceAvailabilityInfo(
            params.lang === 'mr-IN' ? 'Marathi' : params.lang === 'hi-IN' ? 'Hindi' : 'English'
          )
        : null;
    const canSpeakLyrics = Boolean(localVoiceInfo?.hasOSFallback) && params.mode === 'sing_along';

    const audioCheck = await globalAudioCoordinator.ensureAudioContextRunning();
    if (!audioCheck.ctx || audioCheck.state !== 'running') {
      params.onStateChange?.('stopped');
      params.onError?.(
        audioCheck.error ||
          'Musical audio could not start because the browser audio engine is paused. Please tap Sing Rhyme (or press OK on your TV remote) again.'
      );
      return { started: false, usingStudioAudio: false, voiceSingActive: false };
    }

    void kgSingingRhymeEngine.playRhyme({
      rhymeId: params.rhymeId,
      melodyPresetId: params.melodyPresetId,
      lang: params.lang,
      lines: params.lines,
      bpm: params.bpm,
      rateMultiplier: params.rateMultiplier,
      mode: params.mode,
      canSpeakLyrics,
      onLineChange: params.onLineChange,
      onBeatTick: params.onBeatTick,
      onStateChange: (st) => params.onStateChange?.(st as KgPlaybackStatus),
      onComplete: params.onComplete,
      onError: params.onError,
    });

    return { started: true, usingStudioAudio: false, voiceSingActive: canSpeakLyrics };
  }

  public async playSingingRhymeLine(params: {
    rhymeId: string;
    melodyPresetId?: string;
    lang: KgAudioLang;
    lines: string[];
    lineIndex: number;
    bpm?: number;
    rateMultiplier?: number;
    mode: KgRhymePlayMode;
    onLineChange?: (lineIdx: number) => void;
    onBeatTick?: (beatIdx: number) => void;
    onStateChange?: (state: KgPlaybackStatus) => void;
    onComplete?: (completedNaturally: boolean) => void;
    onError?: (reason: string) => void;
  }): Promise<boolean> {
    globalAudioCoordinator.unlockFromUserGesture();
    this.stopAll();
    speechService.loadVoices();
    const localVoiceInfo =
      typeof window !== 'undefined' && 'speechSynthesis' in window
        ? speechService.getVoiceAvailabilityInfo(
            params.lang === 'mr-IN' ? 'Marathi' : params.lang === 'hi-IN' ? 'Hindi' : 'English'
          )
        : null;
    const canSpeakLyrics = Boolean(localVoiceInfo?.hasOSFallback) && params.mode === 'sing_along';

    return kgSingingRhymeEngine.playSingleLine({
      rhymeId: params.rhymeId,
      melodyPresetId: params.melodyPresetId,
      lang: params.lang,
      lines: params.lines,
      lineIndex: params.lineIndex,
      bpm: params.bpm,
      rateMultiplier: params.rateMultiplier,
      mode: params.mode,
      canSpeakLyrics,
      onLineChange: params.onLineChange,
      onBeatTick: params.onBeatTick,
      onStateChange: (st) => params.onStateChange?.(st as KgPlaybackStatus),
      onComplete: params.onComplete,
      onError: params.onError,
    });
  }

  public pauseSingingRhyme(): boolean {
    if (kgSingingRhymeEngine.getStatus() === 'playing') {
      return kgSingingRhymeEngine.pause();
    }
    return this.pauseSequence();
  }

  public async resumeSingingRhyme(): Promise<boolean> {
    globalAudioCoordinator.unlockFromUserGesture();
    if (kgSingingRhymeEngine.getStatus() === 'paused') {
      return kgSingingRhymeEngine.resume();
    }
    return this.resumeSequence();
  }

  /**
   * Plays a full multi-line rhyme or multi-sentence story page from start to finish,
   * highlighting active segments, supporting Play/Pause/Resume/Replay, and only reporting
   * natural completion when playback reaches the actual end.
   */
  public async playSequence(
    segments: KgAudioSequenceSegment[],
    options: KgAudioSequenceOptions
  ): Promise<{
    started: boolean;
    mode: 'custom-audio' | 'speech-synthesis' | 'needs-verified-audio' | 'unavailable';
    notice?: string;
  }> {
    globalAudioCoordinator.unlockFromUserGesture();
    globalAudioCoordinator.claimActiveAudio('kg-audio');
    this.stopAll();
    const seq = this.playbackSequenceId;
    const cleanSegments = segments
      .map((s) => ({
        ...s,
        text: (s.text || '').trim(),
        audioUrl: s.audioUrl?.trim() || undefined,
      }))
      .filter((s) => s.text.length > 0 || Boolean(s.audioUrl));

    const customFullUrl = (options.customFullAudioUrl || '').trim();
    const defaultSeqRate = universalAudioService.isServerTtsAvailableNow() ? 1.0 : 0.86;
    const rate =
      typeof options.rate === 'number' ? Math.max(0.6, Math.min(1.5, options.rate)) : defaultSeqRate;

    if (!customFullUrl && cleanSegments.length === 0) {
      options.onStateChange?.('stopped');
      return { started: false, mode: 'unavailable' };
    }

    const session: ActiveSequenceSession = {
      segments: cleanSegments,
      options,
      currentIndex: 0,
      rate,
      status: 'playing',
      mode: customFullUrl ? 'custom-full' : 'segments',
    };
    this.activeSequence = session;

    // 1. Prefer full admin-uploaded custom audio clip (guaranteed authentic voice)
    if (customFullUrl && typeof Audio !== 'undefined') {
      options.onSegmentChange?.(0);
      options.onStateChange?.('playing');
      const loaded = await globalAudioCoordinator.loadAndPlayHtmlAudio(customFullUrl, {
        playbackRate: rate,
        onEnded: () => {
          if (this.activeSequence !== session) return;
          this.activeHtmlAudio = null;
          session.status = 'completed';
          this.activeSequence = null;
          options.onStateChange?.('completed');
          options.onComplete?.(true);
        },
        onError: (errMsg) => {
          if (this.activeSequence !== session) return;
          this.activeHtmlAudio = null;
          session.status = 'stopped';
          this.activeSequence = null;
          options.onStateChange?.('stopped');
          options.onError?.(errMsg);
          options.onComplete?.(false);
        },
      });
      if (seq !== this.playbackSequenceId) {
        return { started: false, mode: 'unavailable' };
      }
      if (loaded.started && loaded.audio) {
        this.activeHtmlAudio = loaded.audio;
        return { started: true, mode: 'custom-audio' };
      }
      // Cleanly fall through to segmented playback if custom audio element failed
      session.mode = 'segments';
    }

    const anySegmentHasCustomAudio = cleanSegments.some((s) => Boolean(s.audioUrl));
    const hasUniversalMp3 = universalAudioService.isServerTtsAvailableNow();
    if (!anySegmentHasCustomAudio && !hasUniversalMp3) {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        // Still allow Tier 3 Guided Visual Reading via speechService!
        options.onStateChange?.('playing');
        void this.runSegmentsFromIndex(session, seq, 0);
        return { started: true, mode: 'speech-synthesis' };
      }
      const mappedLang =
        options.lang === 'mr-IN' ? 'Marathi' : options.lang === 'hi-IN' ? 'Hindi' : 'English';
      speechService.loadVoices();
      const diag = globalAudioCoordinator.getDiagnostics();
      if (diag.speechVoiceCount === 0 && !diag.isSmartTv) {
        await speechService.ensureVoicesLoaded(mappedLang, 180);
      }
      if (seq !== this.playbackSequenceId || this.activeSequence !== session) {
        return { started: false, mode: 'unavailable' };
      }
    }

    options.onStateChange?.(hasUniversalMp3 && !anySegmentHasCustomAudio ? 'loading' : 'playing');
    void this.runSegmentsFromIndex(session, seq, 0);
    return {
      started: true,
      mode: anySegmentHasCustomAudio ? 'custom-audio' : 'speech-synthesis',
    };
  }

  private async runSegmentsFromIndex(
    session: ActiveSequenceSession,
    seq: number,
    startIdx: number
  ): Promise<void> {
    const { segments, options, rate } = session;
    for (let idx = startIdx; idx < segments.length; idx++) {
      if (
        seq !== this.playbackSequenceId ||
        this.activeSequence !== session ||
        (session.status !== 'playing' && session.status !== 'loading')
      ) {
        return;
      }

      session.currentIndex = idx;
      options.onSegmentChange?.(idx);
      const seg = segments[idx];

      let segOk = false;
      if (seg.audioUrl && typeof Audio !== 'undefined') {
        segOk = await this.playSingleCustomClip(seg.audioUrl, seq);
      } else if (seg.text) {
        segOk = await this.speakSingleSegment(seg.text, options.lang, rate, seq);
      } else {
        segOk = true;
      }

      if (
        seq !== this.playbackSequenceId ||
        this.activeSequence !== session ||
        (session.status !== 'playing' && session.status !== 'loading')
      ) {
        return;
      }

      if (!segOk) {
        session.status = 'stopped';
        this.activeSequence = null;
        options.onStateChange?.('stopped');
        options.onComplete?.(false);
        return;
      }
    }

    if (
      seq === this.playbackSequenceId &&
      this.activeSequence === session &&
      session.status === 'playing'
    ) {
      session.status = 'completed';
      this.activeSequence = null;
      options.onStateChange?.('completed');
      options.onComplete?.(true);
    }
  }

  private playSingleCustomClip(url: string, seq: number): Promise<boolean> {
    return new Promise((resolve) => {
      let settled = false;
      const done = (ok: boolean) => {
        if (settled) return;
        settled = true;
        resolve(ok);
      };

      void globalAudioCoordinator
        .loadAndPlayHtmlAudio(url, {
          playbackRate: this.activeSequence?.rate || 1.0,
          onEnded: () => {
            this.activeHtmlAudio = null;
            done(seq === this.playbackSequenceId);
          },
          onError: (errMsg) => {
            this.activeHtmlAudio = null;
            this.activeSequence?.options.onError?.(errMsg);
            done(false);
          },
        })
        .then((res) => {
          if (seq !== this.playbackSequenceId) {
            if (res.audio) {
              try {
                res.audio.pause();
              } catch {}
            }
            done(false);
            return;
          }
          if (res.started && res.audio) {
            this.activeHtmlAudio = res.audio;
          } else {
            done(false);
          }
        })
        .catch(() => done(false));
    });
  }

  private speakSingleSegment(
    text: string,
    lang: KgAudioLang,
    rate: number,
    seq: number
  ): Promise<boolean> {
    return new Promise((resolve) => {
      let settled = false;
      const done = (ok: boolean) => {
        if (settled) return;
        settled = true;
        resolve(ok);
      };

      void speechService
        .speakSimpleText(text, lang, {
          rate,
          // allowConcurrentMusic: false lets KG stories & lessons use Priority 1B Universal MP3 audio!
          // skipGlobalClaim: true avoids stopping kg-audio's active sequence session (already claimed above).
          allowConcurrentMusic: false,
          skipGlobalClaim: true,
          onState: (info) => {
            if (seq !== this.playbackSequenceId) {
              done(false);
              return;
            }
            if (info.status === 'loading' && this.activeSequence) {
              this.activeSequence.status = 'loading';
              this.activeSequence.options.onStateChange?.('loading');
            } else if (info.status === 'playing' && this.activeSequence) {
              this.activeSequence.status = 'playing';
              this.activeSequence.options.onStateChange?.('playing');
            } else if (info.status === 'completed') {
              done(true);
            } else if (info.error) {
              this.activeSequence?.options.onError?.(info.error);
              done(false);
            } else if (info.status === 'stopped') {
              done(false);
            }
          },
        })
        .then((started) => {
          if (!started) done(false);
        })
        .catch(() => done(false));
    });
  }

  /**
   * Plays verified custom uploaded audio URL first if provided;
   * otherwise verifies native browser voice availability for Marathi (mr-IN), Hindi (hi-IN), or English (en-IN)
   * before speaking cleanly without truncation.
   */
  public async playPronunciation(
    text: string,
    options?: KgAudioPlayOptions
  ): Promise<{
    started: boolean;
    mode: 'custom-audio' | 'speech-synthesis' | 'needs-verified-audio' | 'unavailable';
    notice?: string;
  }> {
    globalAudioCoordinator.unlockFromUserGesture();
    globalAudioCoordinator.claimActiveAudio('kg-audio');
    this.stopAll();
    const seq = this.playbackSequenceId;
    const customUrl = (options?.customAudioUrl || '').trim();
    // Strip phonetic IPA slash wrappers (e.g. /æ/) if present so TTS pronounces natural words cleanly
    const cleanText = (text || '')
      .replace(/\/[^/\s]{1,8}\//g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    const lang: KgAudioLang = options?.lang || 'en-IN';
    const defaultPronRate = universalAudioService.isServerTtsAvailableNow() ? 1.0 : 0.85;
    const rate =
      typeof options?.rate === 'number' ? Math.max(0.6, Math.min(1.5, options.rate)) : defaultPronRate;

    // If app master volume was accidentally muted in a prior session and user explicitly taps Hear/Listen,
    // restore audible volume automatically so Smart TV / desktop playback is never silently muted.
    if (globalAudioCoordinator.isMuted()) {
      globalAudioCoordinator.setMuted(false);
    }

    this.lastRequest = {
      text: cleanText,
      options: {
        lang,
        customAudioUrl: customUrl || undefined,
        rate,
        phoneticCue: options?.phoneticCue,
      },
    };

    if (customUrl && typeof Audio !== 'undefined') {
      options?.callbacks?.onStart?.();
      const loaded = await globalAudioCoordinator.loadAndPlayHtmlAudio(customUrl, {
        playbackRate: rate,
        onEnded: () => {
          if (seq === this.playbackSequenceId) {
            this.activeHtmlAudio = null;
            options?.callbacks?.onComplete?.();
          }
        },
        onError: (errMsg) => {
          if (seq === this.playbackSequenceId) {
            this.activeHtmlAudio = null;
            options?.callbacks?.onError?.(errMsg);
          }
        },
      });
      if (loaded.started && loaded.audio && seq === this.playbackSequenceId) {
        this.activeHtmlAudio = loaded.audio;
        options?.callbacks?.onPlaying?.();
        return { started: true, mode: 'custom-audio' };
      }
      if (seq !== this.playbackSequenceId) {
        return { started: false, mode: 'unavailable' };
      }
    }

    if (!cleanText) {
      options?.callbacks?.onComplete?.();
      return { started: false, mode: 'unavailable' };
    }

    if (!speechService.isSupported()) {
      const msg = options?.phoneticCue
        ? `Audio playback is unavailable in this browser. Say: ${options.phoneticCue}`
        : 'Audio playback is not supported in this environment.';
      options?.callbacks?.onError?.(msg);
      return { started: false, mode: 'unavailable', notice: msg };
    }

    const inspection = this.inspectBrowserVoice(lang);

    try {
      options?.callbacks?.onStart?.();
      let notifiedPlaying = false;
      let notifiedWarning = false;
      const started = await speechService.speakSimpleText(cleanText, lang, {
        rate,
        // allowConcurrentMusic: false lets KG alphabet/phonics/Maths/English/Hindi/Marathi use Priority 1B Universal MP3!
        allowConcurrentMusic: false,
        skipGlobalClaim: true,
        onState: (info) => {
          if (seq !== this.playbackSequenceId) return;
          if (info.status === 'playing' && !info.loading && !notifiedPlaying) {
            notifiedPlaying = true;
            options?.callbacks?.onPlaying?.();
          }
          if (info.playbackSource === 'guided-reader' && info.warning && !notifiedWarning) {
            notifiedWarning = true;
            options?.callbacks?.onError?.(info.warning);
          }
          if (info.status === 'completed') {
            options?.callbacks?.onComplete?.();
          } else if (info.error) {
            options?.callbacks?.onError?.(info.error);
          }
        },
      });
      return {
        started,
        mode: started ? 'speech-synthesis' : 'unavailable',
        notice: inspection.notice,
      };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Audio playback unavailable';
      options?.callbacks?.onError?.(msg);
      return { started: false, mode: 'unavailable', notice: msg };
    }
  }

  public playCardFlipSound(): void {
    void globalAudioCoordinator.ensureAudioContextRunning().then(({ ctx, masterGain, state }) => {
      if (!ctx || !masterGain || state !== 'running') return;
      try {
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(420, now);
        osc.frequency.exponentialRampToValueAtTime(680, now + 0.08);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
        osc.connect(gain);
        gain.connect(masterGain);
        osc.start(now);
        osc.stop(now + 0.11);
      } catch {
        // Ignore audio errors
      }
    });
  }

  public playSuccessChime(): void {
    void globalAudioCoordinator.ensureAudioContextRunning().then(({ ctx, masterGain, state }) => {
      if (!ctx || !masterGain || state !== 'running') return;
      try {
        const notes = [523.25, 659.25, 783.99];
        const now = ctx.currentTime;
        notes.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'triangle';
          const start = now + idx * 0.08;
          osc.frequency.setValueAtTime(freq, start);
          gain.gain.setValueAtTime(0.12, start);
          gain.gain.exponentialRampToValueAtTime(0.001, start + 0.18);
          osc.connect(gain);
          gain.connect(masterGain);
          osc.start(start);
          osc.stop(start + 0.19);
        });
      } catch {
        // Ignore audio errors
      }
    });
  }

  public playTryAgainTone(): void {
    void globalAudioCoordinator.ensureAudioContextRunning().then(({ ctx, masterGain, state }) => {
      if (!ctx || !masterGain || state !== 'running') return;
      try {
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(320, now);
        osc.frequency.exponentialRampToValueAtTime(240, now + 0.18);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        osc.connect(gain);
        gain.connect(masterGain);
        osc.start(now);
        osc.stop(now + 0.22);
      } catch {
        // Ignore audio errors
      }
    });
  }

  public playCelebrationFanfare(): void {
    void globalAudioCoordinator.ensureAudioContextRunning().then(({ ctx, masterGain, state }) => {
      if (!ctx || !masterGain || state !== 'running') return;
      try {
        const notes = [523.25, 659.25, 783.99, 1046.5];
        const now = ctx.currentTime;
        notes.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'triangle';
          const start = now + idx * 0.09;
          osc.frequency.setValueAtTime(freq, start);
          gain.gain.setValueAtTime(0.14, start);
          gain.gain.exponentialRampToValueAtTime(0.001, start + 0.28);
          osc.connect(gain);
          gain.connect(masterGain);
          osc.start(start);
          osc.stop(start + 0.3);
        });
      } catch {
        // Ignore audio errors
      }
    });
  }
}

export const kgAudioService = new KgAudioEngine();
