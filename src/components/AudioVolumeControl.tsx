import React, { useEffect, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { globalAudioCoordinator } from '../services/globalAudioCoordinator';

export interface AudioVolumeControlProps {
  /** Compact inline pill variant for tight toolbars */
  compact?: boolean;
  /** Visual tone to match host player palette */
  tone?: 'amber' | 'indigo' | 'pink' | 'slate';
  /** Accessible label prefix */
  ariaLabel?: string;
}

const TONE_CLASSES: Record<
  NonNullable<AudioVolumeControlProps['tone']>,
  {
    wrapper: string;
    icon: string;
    accent: string;
    text: string;
  }
> = {
  amber: {
    wrapper: 'bg-white border-amber-300 text-amber-950',
    icon: 'text-amber-700',
    accent: 'accent-amber-600',
    text: 'text-amber-950',
  },
  indigo: {
    wrapper: 'bg-white border-indigo-300 text-slate-800',
    icon: 'text-indigo-700',
    accent: 'accent-indigo-600',
    text: 'text-slate-700',
  },
  pink: {
    wrapper: 'bg-white border-pink-300 text-slate-800',
    icon: 'text-pink-600',
    accent: 'accent-pink-600',
    text: 'text-slate-700',
  },
  slate: {
    wrapper: 'bg-white border-slate-300 text-slate-800',
    icon: 'text-slate-700',
    accent: 'accent-indigo-600',
    text: 'text-slate-700',
  },
};

/**
 * Shared accessible Volume & Mute control synced to `globalAudioCoordinator`.
 * Updates Web Audio masterGain, HTML5 Audio, and SpeechSynthesis volume globally,
 * and supports Smart TV remote / keyboard Left & Right arrows on the slider.
 */
export const AudioVolumeControl: React.FC<AudioVolumeControlProps> = ({
  compact = false,
  tone = 'slate',
  ariaLabel = 'Audio volume',
}) => {
  const [volumePercent, setVolumePercent] = useState<number>(() =>
    Math.round(globalAudioCoordinator.getEffectiveVolume() * 100)
  );

  useEffect(() => {
    const sync = (eff: number) => {
      setVolumePercent(Math.round(eff * 100));
    };
    setVolumePercent(Math.round(globalAudioCoordinator.getEffectiveVolume() * 100));
    return globalAudioCoordinator.subscribeVolume(sync);
  }, []);

  const styles = TONE_CLASSES[tone];
  const isMuted = volumePercent <= 0;

  const handleRangeChange = (nextPct: number) => {
    const clamped = Math.max(0, Math.min(100, Math.round(nextPct)));
    globalAudioCoordinator.unlockFromUserGesture();
    globalAudioCoordinator.setMasterVolume(clamped / 100);
  };

  const handleToggleMute = () => {
    globalAudioCoordinator.unlockFromUserGesture();
    globalAudioCoordinator.toggleMute();
  };

  return (
    <div
      className={`inline-flex items-center gap-1.5 rounded-xl border shadow-2xs shrink-0 ${
        compact ? 'px-2 py-1' : 'px-2.5 py-1.5'
      } ${styles.wrapper}`}
      data-testid="audio-volume-control"
    >
      <button
        type="button"
        onClick={handleToggleMute}
        aria-label={isMuted ? `Unmute ${ariaLabel}` : `Mute ${ariaLabel}`}
        title={isMuted ? 'Unmute audio' : 'Mute audio'}
        className="p-0.5 rounded-md hover:bg-slate-100 cursor-pointer transition-colors"
      >
        {isMuted ? (
          <VolumeX className="w-4 h-4 text-rose-600 shrink-0" />
        ) : (
          <Volume2 className={`w-4 h-4 shrink-0 ${styles.icon}`} />
        )}
      </button>
      <input
        type="range"
        min={0}
        max={100}
        step={5}
        value={volumePercent}
        onChange={(e) => handleRangeChange(Number(e.target.value))}
        aria-label={ariaLabel}
        className={`${compact ? 'w-14 sm:w-18' : 'w-16 sm:w-20'} cursor-pointer ${styles.accent}`}
      />
      <span
        className={`text-[11px] font-extrabold tabular-nums w-8 text-right ${styles.text}`}
      >
        {volumePercent}%
      </span>
    </div>
  );
};
