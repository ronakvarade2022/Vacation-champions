import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Volume2,
  Play,
  Pause,
  RotateCcw,
  Square,
  SkipBack,
  SkipForward,
  FileText,
  BookOpenCheck,
  ChevronDown,
  ChevronUp,
  Headphones,
} from 'lucide-react';
import {
  speechService,
  READING_SPEED_OPTIONS,
  type SpeechParagraphState,
} from '../../services/speechService';
import { globalAudioCoordinator } from '../../services/globalAudioCoordinator';
import { AudioVolumeControl } from '../AudioVolumeControl';
import type {
  AcademyLanguage,
  AcademyNarrationSegment,
  AcademySectionKey,
} from '../../data/aiAcademyTypes';

export interface AudioJumpRequest {
  sectionKey: AcademySectionKey;
  nonce: number;
}

export interface AiAcademyAudioPlayerProps {
  lessonId: string;
  lessonTitle: string;
  selectedLanguage: AcademyLanguage;
  onLanguageChange: (lang: AcademyLanguage) => void;
  segments: AcademyNarrationSegment[];
  jumpRequest: AudioJumpRequest | null;
  onActiveSectionChange: (sectionKey: AcademySectionKey | null) => void;
}

type ReaderMode = 'audio' | 'guided-text';

const LANGUAGE_OPTIONS: readonly { value: AcademyLanguage; label: string; tag: string }[] = [
  { value: 'English', label: 'English', tag: 'en-IN' },
  { value: 'Marathi', label: 'मराठी', tag: 'mr-IN' },
  { value: 'Hindi', label: 'हिन्दी', tag: 'hi-IN' },
];

const PLAYER_COPY: Record<
  AcademyLanguage,
  {
    headerTitle: string;
    play: string;
    resume: string;
    pause: string;
    replay: string;
    stop: string;
    prev: string;
    next: string;
    transcript: string;
    guidedMode: string;
    audioMode: string;
    guidedActiveNote: string;
    voiceUnavailableFallback: string;
    speedLabel: string;
    readyPrefix: string;
    speakingPrefix: string;
    pausedPrefix: string;
    completedPrefix: string;
    segmentOf: string;
  }
> = {
  English: {
    headerTitle: 'Three-Language Lesson Narration',
    play: 'Play',
    resume: 'Resume',
    pause: 'Pause',
    replay: 'Replay',
    stop: 'Stop',
    prev: 'Prev',
    next: 'Next',
    transcript: 'Script',
    guidedMode: 'Guided Reader',
    audioMode: 'Voice Audio',
    guidedActiveNote: 'Guided Text-Reading Mode active — highlighting each lesson segment in sequence at your chosen pace.',
    voiceUnavailableFallback:
      'Device voice output is unavailable for this language right now. Switched automatically to synchronized Guided Text-Reading Mode.',
    speedLabel: 'Narration speed',
    readyPrefix: 'Ready',
    speakingPrefix: 'Playing',
    pausedPrefix: 'Paused',
    completedPrefix: 'Completed',
    segmentOf: 'of',
  },
  Marathi: {
    headerTitle: 'त्रिभाषिक पाठ कथन (Audio & वाचन)',
    play: 'ऐका',
    resume: 'पुढे ऐका',
    pause: 'थांबवा',
    replay: 'पुन्हा ऐका',
    stop: 'बंद करा',
    prev: 'मागे',
    next: 'पुढे',
    transcript: 'संहिता',
    guidedMode: 'वाचन मोड',
    audioMode: 'आवाज कथन',
    guidedActiveNote: 'मार्गदर्शित वाचन मोड सुरू आहे — पाठाचा प्रत्येक भाग तुमच्या निवडलेल्या वेगाने क्रमाने अधोरेखित केला जात आहे.',
    voiceUnavailableFallback:
      'सध्या या उपकरणावर या भाषेचा आवाज उपलब्ध नाही. त्यामुळे समक्रमित मार्गदर्शित वाचन मोड स्वयंचलितपणे सुरू केला आहे.',
    speedLabel: 'कथन वेग',
    readyPrefix: 'तयार',
    speakingPrefix: 'सुरू आहे',
    pausedPrefix: 'थांबवले',
    completedPrefix: 'पूर्ण',
    segmentOf: 'पैकी',
  },
  Hindi: {
    headerTitle: 'त्रिभाषी पाठ वाचन (Audio & पठन)',
    play: 'सुनें',
    resume: 'जारी रखें',
    pause: 'रोकें',
    replay: 'दोबारा सुनें',
    stop: 'बंद करें',
    prev: 'पिछला',
    next: 'अगला',
    transcript: 'पाठ लिपि',
    guidedMode: 'पठन मोड',
    audioMode: 'आवाज़ पठन',
    guidedActiveNote: 'निर्देशित पाठ-पठन मोड सक्रिय है — आपकी चुनी गई गति से प्रत्येक अनुभाग क्रमशः हाइलाइट हो रहा है।',
    voiceUnavailableFallback:
      'इस डिवाइस पर अभी इस भाषा की आवाज़ उपलब्ध नहीं है। इसलिए समन्वित निर्देशित पाठ-पठन मोड स्वतः चालू किया गया है।',
    speedLabel: 'वाचन गति',
    readyPrefix: 'तैयार',
    speakingPrefix: 'चल रहा है',
    pausedPrefix: 'रुका हुआ',
    completedPrefix: 'पूर्ण',
    segmentOf: 'में से',
  },
};

export const AiAcademyAudioPlayer: React.FC<AiAcademyAudioPlayerProps> = ({
  lessonId,
  lessonTitle,
  selectedLanguage,
  onLanguageChange,
  segments,
  jumpRequest,
  onActiveSectionChange,
}) => {
  const copy = PLAYER_COPY[selectedLanguage];

  const isSpeechSupported = useMemo(() => speechService.isSupported(), []);

  const [readerMode, setReaderMode] = useState<ReaderMode>(() =>
    isSpeechSupported ? 'audio' : 'guided-text'
  );
  const [fallbackNotice, setFallbackNotice] = useState<string | null>(null);
  const [selectedRate, setSelectedRate] = useState<number>(1.0);
  const [showScript, setShowScript] = useState<boolean>(false);

  // Audio playback state from speechService
  const [speechState, setSpeechState] = useState<SpeechParagraphState | null>(null);
  const [isAudioActive, setIsAudioActive] = useState<boolean>(false);

  // Guided Text-Reading Mode timer state
  const [guidedIndex, setGuidedIndex] = useState<number>(0);
  const [guidedStatus, setGuidedStatus] = useState<'idle' | 'playing' | 'paused' | 'completed'>('idle');
  const guidedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isMountedRef = useRef<boolean>(true);
  const sessionKeyRef = useRef<string>(`${lessonId}-${selectedLanguage}`);

  const clearGuidedTimer = useCallback(() => {
    if (guidedTimerRef.current) {
      clearTimeout(guidedTimerRef.current);
      guidedTimerRef.current = null;
    }
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      clearGuidedTimer();
      speechService.stop();
    };
  }, [clearGuidedTimer]);

  // Reset playback cleanly whenever lesson or language changes (preserves quiz & completion outside!)
  useEffect(() => {
    sessionKeyRef.current = `${lessonId}-${selectedLanguage}`;
    clearGuidedTimer();
    speechService.stop();
    setIsAudioActive(false);
    setSpeechState(null);
    setGuidedIndex(0);
    setGuidedStatus('idle');
    setFallbackNotice(null);
    onActiveSectionChange(null);

    if (!speechService.isSupported()) {
      setReaderMode('guided-text');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lessonId, selectedLanguage]);

  const stopAll = useCallback(() => {
    clearGuidedTimer();
    speechService.stop();
    setIsAudioActive(false);
    setSpeechState(null);
    setGuidedStatus('idle');
    setGuidedIndex(0);
    onActiveSectionChange(null);
  }, [clearGuidedTimer, onActiveSectionChange]);

  const startGuidedFromIndex = useCallback(
    (idx: number) => {
      if (segments.length === 0) return;
      clearGuidedTimer();
      const clamped = Math.max(0, Math.min(idx, segments.length - 1));
      setGuidedIndex(clamped);
      setGuidedStatus('playing');
      onActiveSectionChange(segments[clamped].sectionKey);
    },
    [clearGuidedTimer, onActiveSectionChange, segments]
  );

  // Advance Guided Text-Reading timer based on word count & reading rate
  useEffect(() => {
    if (readerMode !== 'guided-text' || guidedStatus !== 'playing' || segments.length === 0) {
      return;
    }

    const activeSeg = segments[guidedIndex];
    if (!activeSeg) return;

    onActiveSectionChange(activeSeg.sectionKey);

    const words = activeSeg.text.trim().split(/\s+/).filter(Boolean).length;
    // Roughly ~140 words/min scaled by speed, bounded cleanly between 3.5s and 18s per section
    const baseMs = Math.max(3500, Math.min(18000, Math.round((words / 2.2) * 1000)));
    const durationMs = Math.max(2200, Math.round(baseMs / Math.max(0.5, selectedRate)));

    clearGuidedTimer();
    guidedTimerRef.current = setTimeout(() => {
      if (!isMountedRef.current) return;
      if (guidedIndex + 1 < segments.length) {
        setGuidedIndex((prev) => prev + 1);
      } else {
        setGuidedStatus('completed');
        onActiveSectionChange(null);
      }
    }, durationMs);

    return () => {
      clearGuidedTimer();
    };
  }, [
    clearGuidedTimer,
    guidedIndex,
    guidedStatus,
    onActiveSectionChange,
    readerMode,
    segments,
    selectedRate,
  ]);

  const startAudioFromIndex = useCallback(
    async (startIdx: number = 0) => {
      if (segments.length === 0) return;

      globalAudioCoordinator.unlockFromUserGesture();

      const currentSession = `${lessonId}-${selectedLanguage}`;
      if (!speechService.isSupported()) {
        setReaderMode('guided-text');
        setFallbackNotice(copy.voiceUnavailableFallback);
        startGuidedFromIndex(startIdx);
        return;
      }

      setFallbackNotice(null);
      setReaderMode('audio');
      clearGuidedTimer();
      setGuidedStatus('idle');
      setIsAudioActive(true);
      speechService.setRate(selectedRate);

      const safeStart = Math.max(0, Math.min(startIdx, segments.length - 1));
      onActiveSectionChange(segments[safeStart].sectionKey);

      void speechService.startStoryNarration(
        segments.map((s) => s.text),
        selectedLanguage,
        (nextState) => {
          if (!isMountedRef.current || sessionKeyRef.current !== currentSession) return;

          if (
            nextState.error &&
            (nextState.error.toLowerCase().includes('not installed') ||
              nextState.error.toLowerCase().includes('unavailable'))
          ) {
            speechService.stop();
            setIsAudioActive(false);
            setSpeechState(null);
            setReaderMode('guided-text');
            setFallbackNotice(copy.voiceUnavailableFallback);
            startGuidedFromIndex(nextState.currentParagraphIndex || safeStart);
            return;
          }

          setSpeechState(nextState);
          const seg = segments[nextState.currentParagraphIndex];
          if (nextState.isPlaying && seg) {
            onActiveSectionChange(seg.sectionKey);
          } else if (nextState.status === 'completed' || nextState.status === 'stopped') {
            setIsAudioActive(false);
            onActiveSectionChange(null);
          }
        },
        () => {
          if (!isMountedRef.current || sessionKeyRef.current !== currentSession) return;
          setIsAudioActive(false);
          onActiveSectionChange(null);
        },
        safeStart
      );
    },
    [
      clearGuidedTimer,
      copy.voiceUnavailableFallback,
      lessonId,
      onActiveSectionChange,
      segments,
      selectedLanguage,
      selectedRate,
      startGuidedFromIndex,
    ]
  );

  // Handle section/topic Listen triggers from parent lesson cards
  useEffect(() => {
    if (!jumpRequest || segments.length === 0) return;
    const idx = segments.findIndex((s) => s.sectionKey === jumpRequest.sectionKey);
    if (idx < 0) return;

    if (readerMode === 'guided-text') {
      startGuidedFromIndex(idx);
    } else {
      void startAudioFromIndex(idx);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jumpRequest]);

  const handlePlayOrResume = () => {
    if (segments.length === 0) return;
    if (readerMode === 'guided-text') {
      if (guidedStatus === 'paused') {
        setGuidedStatus('playing');
      } else if (guidedStatus === 'completed') {
        startGuidedFromIndex(0);
      } else {
        startGuidedFromIndex(guidedIndex);
      }
      return;
    }

    if (isAudioActive && speechState?.isPaused) {
      speechService.resume();
      const seg = segments[speechState.currentParagraphIndex];
      if (seg) onActiveSectionChange(seg.sectionKey);
      return;
    }

    void startAudioFromIndex(0);
  };

  const handlePause = () => {
    if (readerMode === 'guided-text') {
      clearGuidedTimer();
      setGuidedStatus('paused');
      return;
    }
    if (isAudioActive) {
      speechService.pause();
    }
  };

  const handleReplay = () => {
    if (segments.length === 0) return;
    if (readerMode === 'guided-text') {
      startGuidedFromIndex(0);
      return;
    }
    speechService.stop();
    void startAudioFromIndex(0);
  };

  const handlePrevSegment = () => {
    if (segments.length === 0) return;
    if (readerMode === 'guided-text') {
      const target = Math.max(0, guidedIndex - 1);
      startGuidedFromIndex(target);
      return;
    }
    const curr = isAudioActive && speechState ? speechState.currentParagraphIndex : 0;
    const target = Math.max(0, curr - 1);
    if (isAudioActive) {
      speechService.jumpToParagraph(target);
      onActiveSectionChange(segments[target].sectionKey);
    } else {
      void startAudioFromIndex(target);
    }
  };

  const handleNextSegment = () => {
    if (segments.length === 0) return;
    if (readerMode === 'guided-text') {
      const target = Math.min(segments.length - 1, guidedIndex + 1);
      startGuidedFromIndex(target);
      return;
    }
    const curr = isAudioActive && speechState ? speechState.currentParagraphIndex : 0;
    const target = Math.min(segments.length - 1, curr + 1);
    if (isAudioActive) {
      speechService.jumpToParagraph(target);
      onActiveSectionChange(segments[target].sectionKey);
    } else {
      void startAudioFromIndex(target);
    }
  };

  const handleRateChange = (newRate: number) => {
    setSelectedRate(newRate);
    if (readerMode === 'audio' && isAudioActive) {
      speechService.setRate(newRate);
    }
  };

  const handleToggleMode = () => {
    if (readerMode === 'audio') {
      const resumeIdx = speechState?.currentParagraphIndex || 0;
      const wasPlaying = isAudioActive && Boolean(speechState?.isPlaying);
      speechService.stop();
      setIsAudioActive(false);
      setSpeechState(null);
      setReaderMode('guided-text');
      if (wasPlaying) {
        startGuidedFromIndex(resumeIdx);
      } else {
        setGuidedIndex(resumeIdx);
        setGuidedStatus('idle');
      }
    } else if (isSpeechSupported) {
      const resumeIdx = guidedIndex;
      const wasPlaying = guidedStatus === 'playing';
      clearGuidedTimer();
      setGuidedStatus('idle');
      setReaderMode('audio');
      setFallbackNotice(null);
      if (wasPlaying) {
        void startAudioFromIndex(resumeIdx);
      }
    }
  };

  const isPlaying =
    readerMode === 'guided-text'
      ? guidedStatus === 'playing'
      : isAudioActive && Boolean(speechState?.isPlaying);

  const isPaused =
    readerMode === 'guided-text'
      ? guidedStatus === 'paused'
      : isAudioActive && Boolean(speechState?.isPaused);

  const isCompleted =
    readerMode === 'guided-text'
      ? guidedStatus === 'completed'
      : speechState?.status === 'completed';

  const currentIdx =
    readerMode === 'guided-text'
      ? Math.min(guidedIndex, Math.max(0, segments.length - 1))
      : isAudioActive && speechState
      ? Math.min(speechState.currentParagraphIndex, Math.max(0, segments.length - 1))
      : 0;

  const activeSeg = segments[currentIdx];

  const progressPercent =
    readerMode === 'guided-text'
      ? isCompleted
        ? 100
        : isPlaying || isPaused
        ? Math.max(10, Math.round(((currentIdx + 1) / Math.max(1, segments.length)) * 100))
        : 0
      : speechState?.progressPercent || 0;

  const isLoading =
    readerMode === 'audio' &&
    isAudioActive &&
    Boolean(speechState?.isLoading || speechState?.status === 'loading');

  const statusLabel = isLoading
    ? selectedLanguage === 'Marathi'
      ? 'ऑडिओ लोड होत आहे…'
      : selectedLanguage === 'Hindi'
      ? 'ऑडियो लोड हो रहा है…'
      : 'Loading Audio…'
    : isPlaying
    ? copy.speakingPrefix
    : isPaused
    ? copy.pausedPrefix
    : isCompleted
    ? copy.completedPrefix
    : copy.readyPrefix;

  const activeDisplayLine =
    readerMode === 'audio' && isAudioActive && speechState?.activeSentenceText
      ? speechState.activeSentenceText
      : activeSeg?.text || lessonTitle;

  return (
    <div className="rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-50/90 via-white to-purple-50/70 p-4 sm:p-5 shadow-xs space-y-3.5">
      {/* Top Row: Language Selector + Mode Switch */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
              isPlaying
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-900 text-amber-300'
            }`}
          >
            {readerMode === 'guided-text' ? (
              <BookOpenCheck className="w-5 h-5" />
            ) : (
              <Headphones className="w-5 h-5" />
            )}
          </div>
          <div className="min-w-0">
            <h4 className="text-xs sm:text-sm font-extrabold text-slate-900 truncate">
              {copy.headerTitle}
            </h4>
            <p className="text-[11px] font-semibold text-slate-600 truncate">
              {lessonTitle}
            </p>
          </div>
        </div>

        {/* Simple Language Selector: English | मराठी | हिन्दी */}
        <div
          className="inline-flex items-center rounded-xl bg-slate-100 p-1 border border-slate-200 self-start sm:self-auto"
          role="group"
          aria-label="Lesson language selector"
        >
          {LANGUAGE_OPTIONS.map((opt) => {
            const active = selectedLanguage === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => onLanguageChange(opt.value)}
                aria-pressed={active}
                className={`px-3 py-1.5 rounded-lg text-xs font-extrabold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                  active
                    ? 'bg-purple-700 text-white shadow-xs'
                    : 'text-slate-700 hover:text-slate-950 hover:bg-white/80'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Controls Bar */}
      <div className="flex flex-wrap items-center gap-2">
        {!isPlaying ? (
          <button
            type="button"
            onClick={handlePlayOrResume}
            disabled={segments.length === 0}
            className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white text-xs font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
          >
            <Play className="w-3.5 h-3.5" />
            <span>{isPaused ? copy.resume : copy.play}</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={handlePause}
            className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
          >
            <Pause className="w-3.5 h-3.5" />
            <span>{copy.pause}</span>
          </button>
        )}

        <button
          type="button"
          onClick={handleReplay}
          disabled={segments.length === 0}
          className="px-3 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>{copy.replay}</span>
        </button>

        {(isPlaying || isPaused) && (
          <button
            type="button"
            onClick={stopAll}
            className="px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-300 text-rose-800 text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Square className="w-3.5 h-3.5" />
            <span>{copy.stop}</span>
          </button>
        )}

        <div className="inline-flex items-center rounded-xl border border-slate-300 bg-white overflow-hidden shrink-0">
          <button
            type="button"
            onClick={handlePrevSegment}
            disabled={segments.length === 0 || currentIdx === 0}
            aria-label={copy.prev}
            className="px-2.5 py-2 hover:bg-slate-50 disabled:opacity-35 text-slate-700 text-xs font-bold inline-flex items-center gap-1 cursor-pointer border-r border-slate-200"
          >
            <SkipBack className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{copy.prev}</span>
          </button>
          <button
            type="button"
            onClick={handleNextSegment}
            disabled={segments.length === 0 || currentIdx >= segments.length - 1}
            aria-label={copy.next}
            className="px-2.5 py-2 hover:bg-slate-50 disabled:opacity-35 text-slate-700 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
          >
            <span className="hidden sm:inline">{copy.next}</span>
            <SkipForward className="w-3.5 h-3.5" />
          </button>
        </div>

        <select
          value={selectedRate}
          onChange={(e) => handleRateChange(Number(e.target.value))}
          aria-label={copy.speedLabel}
          className="px-2.5 py-2 rounded-xl bg-white border border-slate-300 text-xs font-bold text-slate-800 shrink-0 cursor-pointer"
        >
          {READING_SPEED_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.value}x
            </option>
          ))}
        </select>

        <AudioVolumeControl compact tone="indigo" ariaLabel="Lesson audio volume" />

        {isSpeechSupported && (
          <button
            type="button"
            onClick={handleToggleMode}
            className={`px-3 py-2 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              readerMode === 'guided-text'
                ? 'bg-amber-100 border-amber-300 text-amber-950'
                : 'bg-white border-indigo-200 text-indigo-900 hover:bg-indigo-50'
            }`}
          >
            {readerMode === 'audio' ? (
              <>
                <BookOpenCheck className="w-3.5 h-3.5" />
                <span>{copy.guidedMode}</span>
              </>
            ) : (
              <>
                <Volume2 className="w-3.5 h-3.5" />
                <span>{copy.audioMode}</span>
              </>
            )}
          </button>
        )}

        <button
          type="button"
          onClick={() => setShowScript((v) => !v)}
          className="px-3 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ml-auto"
        >
          <FileText className="w-3.5 h-3.5 text-purple-700" />
          <span>{copy.transcript}</span>
          {showScript ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* Guided Mode or Voice Fallback Banner */}
      {(fallbackNotice || readerMode === 'guided-text') && (
        <div className="rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 text-xs text-amber-950 font-semibold flex items-start gap-2">
          <BookOpenCheck className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
          <span>{fallbackNotice || copy.guidedActiveNote}</span>
        </div>
      )}

      {/* Runtime Speech Notice */}
      {speechState?.error && readerMode === 'audio' && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2 text-xs text-rose-900 font-semibold">
          {speechState.error}
        </div>
      )}

      {/* Synchronized Live Progress + Active Caption */}
      <div className="rounded-xl bg-white border border-slate-200 p-3 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold text-slate-600">
          <span className="inline-flex items-center gap-2 text-slate-900">
            <span className="px-2 py-0.5 rounded-md bg-slate-900 text-amber-300 font-mono text-[10px] uppercase">
              {statusLabel}
            </span>
            <span className="truncate">{activeSeg?.sectionLabel}</span>
          </span>
          <span className="font-mono text-[11px] text-slate-500">
            {currentIdx + 1} {copy.segmentOf} {Math.max(1, segments.length)}
          </span>
        </div>

        <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-purple-600 to-emerald-500 transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        <p className="text-xs sm:text-sm text-slate-800 leading-relaxed font-medium">
          {activeDisplayLine}
        </p>
      </div>

      {/* Collapsible Synchronized Multilingual Script */}
      {showScript && (
        <div className="rounded-xl bg-white border border-slate-200 p-3.5 space-y-2 max-h-64 overflow-y-auto">
          {segments.map((seg, idx) => {
            const isCurrent = idx === currentIdx && (isPlaying || isPaused);
            return (
              <button
                key={seg.id}
                type="button"
                onClick={() => {
                  if (readerMode === 'guided-text') {
                    startGuidedFromIndex(idx);
                  } else {
                    void startAudioFromIndex(idx);
                  }
                }}
                className={`w-full text-left p-2.5 rounded-xl border text-xs transition-colors cursor-pointer ${
                  isCurrent
                    ? 'bg-purple-50 border-purple-400 text-slate-950 font-semibold'
                    : 'bg-slate-50/60 hover:bg-slate-100 border-slate-200 text-slate-700'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-extrabold text-[11px] text-purple-800">
                    [{idx + 1}] {seg.sectionLabel}
                  </span>
                  <span className="text-[10px] font-bold text-slate-500">{copy.play}</span>
                </div>
                <p className="leading-relaxed">{seg.text}</p>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
