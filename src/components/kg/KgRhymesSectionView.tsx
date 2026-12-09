import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Languages,
  Music,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
} from 'lucide-react';
import type { KgClassLevel } from '../../types';
import type { KgPictureAsset } from '../../data/kg/kgPictureLibrary';
import {
  KG_SUPPORTED_LANGUAGES,
  type KgLanguageCode,
  type KgRhymeItem,
} from '../../data/kg/kgPhase3RhymesAndStoriesData';
import { getMergedKgRhymes } from '../../services/kgCmsFirestoreService';
import {
  kgAudioService,
  type KgPlaybackStatus,
} from '../../services/kgAudioService';
import {
  recordKgRhymeCompleted,
  recordKgRhymePlayed,
  type KgPhase1ProgressState,
} from '../../services/kgProgressService';
import { KgPictureAssetView } from './KgPictureAssetView';

export interface KgRhymesSectionViewProps {
  kgClass: KgClassLevel;
  classDisplayName: string;
  pictureLibrary: KgPictureAsset[];
  progress: KgPhase1ProgressState;
  isAdminPreview?: boolean;
  cmsRevision: number;
  onProgressChange: (next: KgPhase1ProgressState) => void;
}

export const KgRhymesSectionView: React.FC<KgRhymesSectionViewProps> = ({
  kgClass,
  classDisplayName,
  pictureLibrary,
  progress,
  isAdminPreview = false,
  cmsRevision,
  onProgressChange,
}) => {
  const [selectedLang, setSelectedLang] = useState<KgLanguageCode>('en-IN');
  const [selectedRhymeId, setSelectedRhymeId] = useState<string>('');
  const [playbackStatus, setPlaybackStatus] = useState<KgPlaybackStatus>('idle');
  const [activeLineIdx, setActiveLineIdx] = useState<number>(-1);
  const [showPhonetics, setShowPhonetics] = useState<boolean>(true);
  const [audioNotice, setAudioNotice] = useState<string | null>(null);

  const pictureMap = useMemo(() => {
    const map = new Map<string, KgPictureAsset>();
    pictureLibrary.forEach((p) => map.set(p.id, p));
    return map;
  }, [pictureLibrary]);

  const rhymes: KgRhymeItem[] = useMemo(() => {
    void cmsRevision;
    return getMergedKgRhymes(kgClass, selectedLang, { includeUnpublished: false });
  }, [kgClass, selectedLang, cmsRevision]);

  const activeRhyme = useMemo(() => {
    if (rhymes.length === 0) return null;
    return rhymes.find((r) => r.id === selectedRhymeId) || rhymes[0];
  }, [rhymes, selectedRhymeId]);

  useEffect(() => {
    kgAudioService.stopAll();
    setPlaybackStatus('idle');
    setActiveLineIdx(-1);
    setAudioNotice(null);
    if (rhymes.length > 0 && !rhymes.some((r) => r.id === selectedRhymeId)) {
      setSelectedRhymeId(rhymes[0].id);
    }
  }, [kgClass, selectedLang, rhymes, selectedRhymeId]);

  useEffect(() => {
    return () => {
      kgAudioService.stopAll();
    };
  }, []);

  const voiceInspection = useMemo(() => {
    void selectedLang;
    return kgAudioService.inspectBrowserVoice(selectedLang);
  }, [selectedLang]);

  const activeLanguageMeta =
    KG_SUPPORTED_LANGUAGES.find((l) => l.code === selectedLang) || KG_SUPPORTED_LANGUAGES[0];

  const handleSelectRhyme = (rhymeId: string) => {
    kgAudioService.stopAll();
    setSelectedRhymeId(rhymeId);
    setPlaybackStatus('idle');
    setActiveLineIdx(-1);
    setAudioNotice(null);
  };

  const handlePlayFullRhyme = async (forceRestart = false) => {
    if (!activeRhyme) return;
    setAudioNotice(null);

    if (!forceRestart && playbackStatus === 'paused') {
      const resumed = await kgAudioService.resumeSequence();
      if (resumed) return;
    }

    const updatedPlayed = recordKgRhymePlayed(progress, activeRhyme.id, isAdminPreview);
    if (updatedPlayed !== progress) {
      onProgressChange(updatedPlayed);
    }

    const segments = activeRhyme.lines.map((line, i) => ({
      text: line,
      phoneticCue: activeRhyme.phoneticLines?.[i],
    }));

    const res = await kgAudioService.playSequence(segments, {
      lang: activeRhyme.language,
      customFullAudioUrl: activeRhyme.customAudioUrl,
      rate: 0.84,
      onSegmentChange: (idx) => setActiveLineIdx(idx),
      onStateChange: (state) => {
        setPlaybackStatus(state);
        if (state === 'stopped' || state === 'idle') {
          setActiveLineIdx(-1);
        }
      },
      onComplete: (completedNaturally) => {
        setActiveLineIdx(-1);
        if (completedNaturally) {
          kgAudioService.playSuccessChime();
          const completedNext = recordKgRhymeCompleted(
            updatedPlayed,
            activeRhyme.id,
            isAdminPreview
          );
          if (completedNext !== progress) {
            onProgressChange(completedNext);
          }
        }
      },
      onError: (reason) => {
        setAudioNotice(reason);
      },
    });

    if (!res.started && res.notice) {
      setAudioNotice(res.notice);
    }
  };

  const handlePauseRhyme = () => {
    kgAudioService.pauseSequence();
  };

  const handlePlaySingleLine = async (line: string, lineIdx: number) => {
    if (!activeRhyme) return;
    setAudioNotice(null);
    setActiveLineIdx(lineIdx);
    const updatedPlayed = recordKgRhymePlayed(progress, activeRhyme.id, isAdminPreview);
    if (updatedPlayed !== progress) {
      onProgressChange(updatedPlayed);
    }
    const res = await kgAudioService.playPronunciation(line, {
      lang: activeRhyme.language,
      phoneticCue: activeRhyme.phoneticLines?.[lineIdx],
      rate: 0.84,
      callbacks: {
        onComplete: () => {
          setActiveLineIdx(-1);
        },
        onError: (msg) => {
          setActiveLineIdx(-1);
          setAudioNotice(msg);
        },
      },
    });
    if (!res.started && res.notice) {
      setAudioNotice(res.notice);
    }
  };

  const rhymesInClassCount = useMemo(() => {
    void cmsRevision;
    return KG_SUPPORTED_LANGUAGES.reduce(
      (sum, l) => sum + getMergedKgRhymes(kgClass, l.code, { includeUnpublished: false }).length,
      0
    );
  }, [kgClass, cmsRevision]);

  const completedInClassCount = progress.rhymesCompletedIds.filter((id) =>
    KG_SUPPORTED_LANGUAGES.some((l) =>
      getMergedKgRhymes(kgClass, l.code, { includeUnpublished: false }).some((r) => r.id === id)
    )
  ).length;

  return (
    <div className="space-y-6">
      {/* Header & Language Selector */}
      <div className="bg-white rounded-[2rem] border-4 border-pink-300 shadow-lg p-5 sm:p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-pink-100 text-pink-950 border border-pink-300 text-xs font-black uppercase">
              <Music className="w-3.5 h-3.5" />
              <span>{classDisplayName} • Action Rhymes &amp; Songs</span>
            </span>
            <h2 className="text-2xl sm:text-3xl font-display font-black text-slate-900">
              Sing Along with Illustrated Rhymes!
            </h2>
            <p className="text-xs sm:text-sm font-bold text-slate-600">
              Pick a language below, listen line by line from start to finish, and sing along!
            </p>
          </div>

          <div className="flex items-center gap-3 bg-emerald-50 border-2 border-emerald-300 rounded-2xl px-4 py-2.5 shrink-0">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <div>
              <p className="text-[11px] font-black uppercase text-emerald-800">Rhymes Listened</p>
              <p className="text-base font-black text-emerald-950">
                {completedInClassCount} / {rhymesInClassCount} Completed
              </p>
            </div>
          </div>
        </div>

        {/* Language Isolation Tabs */}
        <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t-2 border-slate-100">
          <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase text-slate-500 mr-1">
            <Languages className="w-4 h-4 text-pink-600" />
            <span>Language:</span>
          </span>
          {KG_SUPPORTED_LANGUAGES.map((langMeta) => {
            const active = selectedLang === langMeta.code;
            const count = getMergedKgRhymes(kgClass, langMeta.code, {
              includeUnpublished: false,
            }).length;
            return (
              <button
                key={langMeta.code}
                type="button"
                onClick={() => setSelectedLang(langMeta.code)}
                className={`min-h-[46px] px-4 py-2 rounded-2xl text-xs sm:text-sm font-black border-2 flex items-center gap-2 transition-all cursor-pointer ${
                  active
                    ? 'bg-gradient-to-r from-pink-500 to-rose-600 text-white border-rose-700 shadow-md scale-[1.02]'
                    : 'bg-slate-50 hover:bg-pink-50 text-slate-800 border-slate-200'
                }`}
              >
                <span className="text-lg">{langMeta.badgeEmoji}</span>
                <span>
                  {langMeta.label} {langMeta.nativeLabel !== langMeta.label ? `(${langMeta.nativeLabel})` : ''}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] font-black ${
                    active ? 'bg-white/25 text-white' : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}

          {selectedLang !== 'en-IN' && (
            <button
              type="button"
              onClick={() => setShowPhonetics((v) => !v)}
              className="ml-auto px-3.5 py-2 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-950 border border-amber-300 text-xs font-black cursor-pointer"
            >
              {showPhonetics ? 'Hide Reading Aid' : 'Show Reading Aid'}
            </button>
          )}
        </div>

        {selectedLang !== 'en-IN' && !voiceInspection.canSpeakCleanly && !activeRhyme?.customAudioUrl && (
          <div className="p-3 rounded-2xl bg-amber-50 border-2 border-amber-300 text-amber-950 text-xs font-bold">
            {voiceInspection.notice ||
              `${activeLanguageMeta.label} native browser voice is unavailable here. Use the reading aid below or attach a verified ${activeLanguageMeta.label} audio recording in KG Admin CMS.`}
          </div>
        )}
      </div>

      {/* Rhyme Selector Grid + Stage */}
      {rhymes.length === 0 ? (
        <div className="bg-white rounded-[2rem] border-4 border-slate-200 p-8 text-center text-slate-600 font-bold">
          No published {activeLanguageMeta.label} rhymes for {classDisplayName} yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Shelf: Rhymes List */}
          <div className="lg:col-span-4 space-y-3">
            {rhymes.map((rhyme, idx) => {
              const isSelected = activeRhyme?.id === rhyme.id;
              const isCompleted = progress.rhymesCompletedIds.includes(rhyme.id);
              const isPlayed = progress.rhymesPlayedIds.includes(rhyme.id);
              const art = pictureMap.get(rhyme.pictureId);

              return (
                <button
                  key={rhyme.id}
                  type="button"
                  onClick={() => handleSelectRhyme(rhyme.id)}
                  className={`w-full text-left p-4 rounded-3xl border-4 transition-all cursor-pointer flex items-center gap-3.5 ${
                    isSelected
                      ? 'bg-gradient-to-br from-pink-50 to-amber-50 border-pink-500 shadow-lg scale-[1.01]'
                      : 'bg-white hover:bg-pink-50/50 border-slate-200 shadow-xs'
                  }`}
                >
                  <KgPictureAssetView
                    asset={art}
                    customImageUrl={rhyme.customImageUrl}
                    size="sm"
                    className="shrink-0"
                  />
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-black uppercase text-pink-700">
                        Rhyme {idx + 1} • {rhyme.theme}
                      </span>
                      {isCompleted ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Done</span>
                        </span>
                      ) : isPlayed ? (
                        <span className="px-2 py-0.5 rounded-full bg-sky-100 text-sky-800 text-[10px] font-black">
                          Started
                        </span>
                      ) : null}
                    </div>
                    <h3 className="text-base sm:text-lg font-display font-black text-slate-900 truncate">
                      {rhyme.title}
                    </h3>
                    <p className="text-xs font-bold text-slate-600 truncate">{rhyme.subtitle}</p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right Stage: Illustrated Rhyme Player */}
          {activeRhyme && (
            <div className="lg:col-span-8 bg-white rounded-[2rem] border-4 border-pink-300 shadow-xl overflow-hidden">
              <div className="bg-gradient-to-r from-pink-500 via-rose-500 to-orange-400 p-5 sm:p-6 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-black/20 text-white text-xs font-black uppercase">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>
                      {activeLanguageMeta.label} • {activeRhyme.theme}
                    </span>
                  </span>
                  <h3 className="text-2xl sm:text-3xl font-display font-black mt-1">
                    {activeRhyme.title}
                  </h3>
                  <p className="text-xs sm:text-sm font-extrabold text-white/90">
                    {activeRhyme.subtitle}
                  </p>
                </div>

                {activeRhyme.customAudioUrl && (
                  <span className="px-3 py-1.5 rounded-full bg-white text-rose-800 text-xs font-black shadow-xs self-start sm:self-center">
                    Studio Audio Ready
                  </span>
                )}
              </div>

              <div className="p-5 sm:p-8 space-y-6">
                <div className="flex flex-col md:flex-row items-center gap-6">
                  <div className="shrink-0">
                    <KgPictureAssetView
                      asset={pictureMap.get(activeRhyme.pictureId)}
                      customImageUrl={activeRhyme.customImageUrl}
                      size="xl"
                    />
                  </div>

                  {/* Large Play / Pause / Replay Touch Controls */}
                  <div className="flex-1 w-full space-y-3">
                    <div className="flex flex-wrap items-center gap-3">
                      {playbackStatus === 'playing' ? (
                        <button
                          type="button"
                          onClick={handlePauseRhyme}
                          className="min-h-[54px] px-6 py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-sm sm:text-base flex items-center gap-2.5 shadow-[0_4px_0_#b45309] active:translate-y-0.5 cursor-pointer"
                        >
                          <Pause className="w-5 h-5" />
                          <span>Pause Rhyme</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => void handlePlayFullRhyme(false)}
                          className="min-h-[54px] px-6 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-black text-sm sm:text-base flex items-center gap-2.5 shadow-[0_4px_0_#047857] active:translate-y-0.5 cursor-pointer"
                        >
                          <Play className="w-5 h-5" />
                          <span>
                            {playbackStatus === 'paused' ? 'Resume Rhyme' : 'Play Full Rhyme'}
                          </span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => void handlePlayFullRhyme(true)}
                        className="min-h-[54px] px-5 py-3 rounded-2xl bg-sky-500 hover:bg-sky-600 text-white font-black text-sm sm:text-base flex items-center gap-2 shadow-[0_4px_0_#0369a1] active:translate-y-0.5 cursor-pointer"
                      >
                        <RotateCcw className="w-5 h-5" />
                        <span>Replay</span>
                      </button>
                    </div>

                    <p className="text-xs font-bold text-slate-600">
                      {playbackStatus === 'playing'
                        ? 'Playing from start to finish — watch each line glow!'
                        : playbackStatus === 'paused'
                        ? 'Paused! Tap Resume Rhyme to continue or Replay to start from line 1.'
                        : playbackStatus === 'completed'
                        ? 'Great singing! Rhyme completed from beginning to end.'
                        : 'Tap Play Full Rhyme or tap any single line below to hear it!'}
                    </p>

                    {audioNotice && (
                      <div className="p-3 rounded-2xl bg-amber-50 border-2 border-amber-300 text-amber-950 text-xs font-bold">
                        {audioNotice}
                      </div>
                    )}
                  </div>
                </div>

                {/* Full Untruncated Lyrics Card */}
                <div className="space-y-2.5 pt-2 border-t-2 border-slate-100">
                  {activeRhyme.lines.map((line, i) => {
                    const isActiveLine = activeLineIdx === i;
                    const phonetic = activeRhyme.phoneticLines?.[i];
                    return (
                      <button
                        key={i}
                        type="button"
                        onClick={() => void handlePlaySingleLine(line, i)}
                        className={`w-full text-left px-4 sm:px-5 py-3.5 rounded-2xl border-2 transition-all flex items-center justify-between gap-3 cursor-pointer ${
                          isActiveLine
                            ? 'bg-yellow-100 border-amber-500 shadow-md scale-[1.01]'
                            : 'bg-slate-50/80 hover:bg-pink-50 border-slate-200'
                        }`}
                      >
                        <div className="space-y-0.5">
                          <p
                            className={`text-base sm:text-xl font-display font-black leading-snug ${
                              isActiveLine ? 'text-amber-950' : 'text-slate-900'
                            }`}
                          >
                            {line}
                          </p>
                          {showPhonetics && phonetic && (
                            <p className="text-xs sm:text-sm font-bold text-indigo-700">
                              {phonetic}
                            </p>
                          )}
                        </div>
                        <span
                          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                            isActiveLine
                              ? 'bg-amber-400 text-slate-950'
                              : 'bg-white text-pink-600 border border-pink-200'
                          }`}
                        >
                          <Volume2 className="w-5 h-5" />
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
