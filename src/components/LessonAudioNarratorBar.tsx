import React, { useEffect, useMemo, useState } from 'react';
import {
  Volume2,
  VolumeX,
  Play,
  Pause,
  RotateCcw,
  Square,
  FileText,
  ChevronDown,
  ChevronUp,
  AlertCircle,
} from 'lucide-react';
import {
  speechService,
  READING_SPEED_OPTIONS,
  type SpeechParagraphState,
  type StoryLanguage,
} from '../services/speechService';
import { globalAudioCoordinator } from '../services/globalAudioCoordinator';

export interface LessonAudioNarratorBarProps {
  lessonTitle?: string;
  title?: string;
  narrationParagraphs?: string[];
  paragraphs?: string[];
  languageOrMedium?: string;
  medium?: string;
  classLevelLabel?: string;
  isTeacherMode?: boolean;
  compact?: boolean;
  onActiveParagraphChange?: (paragraphIndex: number | null) => void;
}

function resolveSpeechLanguage(
  raw: string | undefined
): StoryLanguage {
  const lower = String(raw || 'English').toLowerCase();
  if (lower.startsWith('marathi') || lower === 'mr') return 'Marathi';
  if (lower.startsWith('hindi') || lower === 'hi') return 'Hindi';
  return 'English';
}

export const LessonAudioNarratorBar: React.FC<LessonAudioNarratorBarProps> = ({
  lessonTitle,
  title,
  narrationParagraphs,
  paragraphs,
  languageOrMedium,
  medium,
  classLevelLabel,
  isTeacherMode = false,
  compact = false,
  onActiveParagraphChange,
}) => {
  const resolvedTitle = lessonTitle || title || 'Lesson Audio Narration';
  const resolvedParagraphs = narrationParagraphs || paragraphs || [];
  const resolvedLanguage = languageOrMedium || medium || 'English';

  const isSpeechSupported = useMemo(() => speechService.isSupported(), []);

  const cleanParagraphs = useMemo(
    () =>
      (resolvedParagraphs || [])
        .map((p) => String(p || '').trim())
        .filter((p) => p.length > 0),
    [resolvedParagraphs]
  );

  const targetLang = useMemo(() => resolveSpeechLanguage(resolvedLanguage), [resolvedLanguage]);

  const [speechState, setSpeechState] = useState<SpeechParagraphState | null>(null);
  const [selectedRate, setSelectedRate] = useState<number>(1.0);
  const [volumePercent, setVolumePercent] = useState<number>(() =>
    Math.round(globalAudioCoordinator.getEffectiveVolume() * 100)
  );
  const [showTranscript, setShowTranscript] = useState<boolean>(false);
  const [isThisInstanceActive, setIsThisInstanceActive] = useState<boolean>(false);

  useEffect(() => {
    setVolumePercent(Math.round(globalAudioCoordinator.getEffectiveVolume() * 100));
    return globalAudioCoordinator.subscribeVolume((eff) => {
      setVolumePercent(Math.round(eff * 100));
    });
  }, []);

  // Stop speech when lesson content or language changes
  useEffect(() => {
    if (isThisInstanceActive) {
      speechService.stop();
      setIsThisInstanceActive(false);
      setSpeechState(null);
      onActiveParagraphChange?.(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resolvedTitle, targetLang]);

  useEffect(() => {
    return () => {
      if (isThisInstanceActive) {
        speechService.stop();
        onActiveParagraphChange?.(null);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isThisInstanceActive]);

  const handlePlayOrResume = () => {
    if (!isSpeechSupported || cleanParagraphs.length === 0) return;
    globalAudioCoordinator.unlockFromUserGesture();

    if (isThisInstanceActive && speechState?.isPaused) {
      speechService.resume();
      return;
    }

    setIsThisInstanceActive(true);
    speechService.setRate(selectedRate);
    void speechService.startStoryNarration(
      cleanParagraphs,
      targetLang,
      (nextState: SpeechParagraphState) => {
        setSpeechState(nextState);
        if (nextState.isPlaying || nextState.isPaused) {
          onActiveParagraphChange?.(nextState.currentParagraphIndex);
        } else {
          onActiveParagraphChange?.(null);
        }
        if (nextState.status === 'stopped' || nextState.status === 'completed') {
          if (nextState.status === 'completed') {
            setIsThisInstanceActive(false);
          }
        }
      },
      () => {
        setIsThisInstanceActive(false);
        onActiveParagraphChange?.(null);
      }
    );
  };

  const handlePause = () => {
    if (!isSpeechSupported || !isThisInstanceActive) return;
    speechService.pause();
  };

  const handleReplay = () => {
    if (!isSpeechSupported || cleanParagraphs.length === 0) return;
    speechService.stop();
    setIsThisInstanceActive(true);
    speechService.setRate(selectedRate);
    void speechService.startStoryNarration(
      cleanParagraphs,
      targetLang,
      (nextState: SpeechParagraphState) => {
        setSpeechState(nextState);
        if (nextState.isPlaying || nextState.isPaused) {
          onActiveParagraphChange?.(nextState.currentParagraphIndex);
        } else {
          onActiveParagraphChange?.(null);
        }
      },
      () => {
        setIsThisInstanceActive(false);
        onActiveParagraphChange?.(null);
      }
    );
  };

  const handleStop = () => {
    if (!isSpeechSupported) return;
    speechService.stop();
    setIsThisInstanceActive(false);
    setSpeechState(null);
    onActiveParagraphChange?.(null);
  };

  const handleRateChange = (newRate: number) => {
    setSelectedRate(newRate);
    if (isThisInstanceActive) {
      speechService.setRate(newRate);
    }
  };

  const handleVolumeChange = (nextPct: number) => {
    const clamped = Math.max(0, Math.min(100, Math.round(nextPct)));
    globalAudioCoordinator.unlockFromUserGesture();
    globalAudioCoordinator.setMasterVolume(clamped / 100);
  };

  const handleToggleMute = () => {
    globalAudioCoordinator.unlockFromUserGesture();
    globalAudioCoordinator.toggleMute();
  };

  if (cleanParagraphs.length === 0) {
    return null;
  }

  // Requirement 8: Never display a fake audio player if audio is unavailable
  if (!isSpeechSupported) {
    return (
      <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-950 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-bold">
            <AlertCircle className="w-4 h-4 text-amber-700 shrink-0" />
            <span>
              Browser Audio Narration Unavailable on This Device — Read Written Lesson Transcript Below
            </span>
          </div>
          <button
            type="button"
            onClick={() => setShowTranscript((v) => !v)}
            className="px-2.5 py-1 rounded-lg bg-white border border-amber-300 text-[11px] font-bold cursor-pointer"
          >
            {showTranscript ? 'Hide Transcript' : 'Show Full Transcript'}
          </button>
        </div>
        {showTranscript && (
          <div className="p-3 rounded-lg bg-white border border-amber-200 space-y-1.5 text-slate-800">
            {cleanParagraphs.map((p, idx) => (
              <p key={idx} className="leading-relaxed">
                {p}
              </p>
            ))}
          </div>
        )}
      </div>
    );
  }

  const isLoading =
    isThisInstanceActive &&
    Boolean(speechState?.isLoading || speechState?.status === 'loading');
  const isPlaying = isThisInstanceActive && Boolean(speechState?.isPlaying);
  const isPaused = isThisInstanceActive && Boolean(speechState?.isPaused);
  const activeCaption =
    isThisInstanceActive && speechState?.activeSentenceText
      ? speechState.activeSentenceText
      : cleanParagraphs[0];

  return (
    <div
      className={`rounded-2xl border ${
        isTeacherMode
          ? 'bg-teal-50/70 border-teal-200'
          : 'bg-indigo-50/70 border-indigo-200'
      } ${compact ? 'p-3' : 'p-4'} space-y-2.5`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div
            className={`p-2 rounded-xl ${
              isPlaying
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-900 text-amber-300'
            }`}
          >
            <Volume2 className="w-4 h-4" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-extrabold text-slate-900">
                {isTeacherMode ? 'Classroom Audio Narration' : 'Teacher Female Voice Narration'}
              </span>
              <span className="text-[11px] font-bold text-slate-600">
                · {targetLang === 'Marathi' ? 'Marathi Female (mr-IN)' : targetLang === 'Hindi' ? 'Hindi Female (hi-IN)' : 'Indian English Female (en-IN)'}
                {classLevelLabel ? ` · ${classLevelLabel}` : ''}
                {speechState?.voiceName ? ` · ${speechState.voiceName}` : ''}
              </span>
            </div>
            <p className="text-[11px] text-slate-600 truncate max-w-md">{resolvedTitle}</p>
            {(speechState?.error || speechState?.voiceWarning) && (
              <p className="text-[11px] font-semibold text-amber-800 mt-0.5">
                {speechState.error || speechState.voiceWarning}
              </p>
            )}
          </div>
        </div>

        {/* Play / Pause / Replay / Stop Controls + Speed + Transcript Toggle */}
        <div className="flex flex-wrap items-center gap-1.5">
          {!isPlaying ? (
            <button
              type="button"
              onClick={handlePlayOrResume}
              className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <Play className="w-3.5 h-3.5" />
              <span>{isPaused ? 'Resume Audio' : 'Play Narration'}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handlePause}
              className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <Pause className="w-3.5 h-3.5" />
              <span>{isLoading ? 'Loading Audio…' : 'Pause'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleReplay}
            className="px-2.5 py-1.5 rounded-xl bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
            title="Replay narration from start"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Replay</span>
          </button>

          {(isPlaying || isPaused) && (
            <button
              type="button"
              onClick={handleStop}
              className="px-2.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-300 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
              title="Stop narration"
            >
              <Square className="w-3.5 h-3.5" />
              <span>Stop</span>
            </button>
          )}

          <select
            value={selectedRate}
            onChange={(e) => handleRateChange(Number(e.target.value))}
            aria-label="Narration speed"
            className="px-2 py-1.5 rounded-xl bg-white border border-slate-300 text-[11px] font-bold text-slate-800"
          >
            {READING_SPEED_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.shortLabel}
              </option>
            ))}
          </select>

          <div
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-white border border-slate-300"
            data-testid="audio-volume-control"
          >
            <button
              type="button"
              onClick={handleToggleMute}
              aria-label={volumePercent === 0 ? 'Unmute narration' : 'Mute narration'}
              className="text-slate-700 hover:text-indigo-700 cursor-pointer p-0.5"
              title={volumePercent === 0 ? 'Unmute audio' : 'Mute audio'}
            >
              {volumePercent === 0 ? (
                <VolumeX className="w-3.5 h-3.5 text-rose-600" />
              ) : (
                <Volume2 className="w-3.5 h-3.5 text-indigo-700" />
              )}
            </button>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={volumePercent}
              onChange={(e) => handleVolumeChange(Number(e.target.value))}
              aria-label="Narration volume"
              className="w-16 sm:w-20 accent-indigo-600 cursor-pointer"
            />
            <span className="text-[10px] font-extrabold text-slate-700 tabular-nums w-7 text-right">
              {volumePercent}%
            </span>
          </div>

          <button
            type="button"
            onClick={() => setShowTranscript((v) => !v)}
            className="px-2.5 py-1.5 rounded-xl bg-white hover:bg-slate-100 text-indigo-900 border border-indigo-200 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5 text-indigo-600" />
            <span>Transcript</span>
            {showTranscript ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
      </div>

      {/* Live Caption Bar */}
      <div className="px-3 py-2 rounded-xl bg-white/90 border border-slate-200/90 text-xs text-slate-800 flex items-start gap-2">
        <span className="px-1.5 py-0.5 rounded bg-slate-900 text-amber-300 font-mono text-[10px] font-bold uppercase shrink-0 mt-0.5">
          {isLoading ? 'Loading Audio…' : isPlaying ? 'Live Caption' : 'Caption Ready'}
        </span>
        <p className="font-medium leading-relaxed">{activeCaption}</p>
      </div>

      {/* Collapsible Full Written Transcript */}
      {showTranscript && (
        <div className="p-3.5 rounded-xl bg-white border border-slate-200 space-y-2 text-xs text-slate-800 max-h-56 overflow-y-auto">
          <div className="flex items-center justify-between border-b border-slate-100 pb-1.5">
            <span className="font-extrabold text-slate-900 uppercase text-[10px]">
              Complete Written Transcript ({targetLang}) — {lessonTitle}
            </span>
            <span className="text-[10px] font-mono text-slate-500">
              {cleanParagraphs.length} Segment{cleanParagraphs.length === 1 ? '' : 's'}
            </span>
          </div>
          {cleanParagraphs.map((para, idx) => {
            const isCurrentPara =
              isThisInstanceActive && speechState?.currentParagraphIndex === idx;
            return (
              <p
                key={idx}
                className={`p-2 rounded-lg leading-relaxed ${
                  isCurrentPara
                    ? 'bg-amber-50 border border-amber-300 font-bold text-slate-950'
                    : 'text-slate-700'
                }`}
              >
                <span className="font-mono text-[10px] text-slate-400 mr-1.5">
                  [{idx + 1}]
                </span>
                {para}
              </p>
            );
          })}
        </div>
      )}
    </div>
  );
};
