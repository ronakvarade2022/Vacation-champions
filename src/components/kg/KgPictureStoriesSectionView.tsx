import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Gauge,
  Heart,
  Languages,
  Loader2,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Square,
} from 'lucide-react';
import type { KgClassLevel } from '../../types';
import type { KgPictureAsset } from '../../data/kg/kgPictureLibrary';
import {
  KG_SUPPORTED_LANGUAGES,
  type KgLanguageCode,
  type KgPictureStoryItem,
} from '../../data/kg/kgPhase3RhymesAndStoriesData';
import { getMergedKgStories } from '../../services/kgCmsFirestoreService';
import {
  kgAudioService,
  type KgPlaybackStatus,
} from '../../services/kgAudioService';
import {
  recordKgStoryCompleted,
  recordKgStoryOpened,
  recordKgStoryPageViewed,
  type KgPhase1ProgressState,
} from '../../services/kgProgressService';
import { KgPictureAssetView } from './KgPictureAssetView';
import { AudioVolumeControl } from '../AudioVolumeControl';

const KG_STORY_SPEED_OPTIONS: { value: number; label: string }[] = [
  { value: 0.75, label: '0.75x Slow' },
  { value: 0.85, label: '0.85x Gentle' },
  { value: 1.0, label: '1.0x Normal' },
  { value: 1.25, label: '1.25x Fast' },
];

export interface KgPictureStoriesSectionViewProps {
  kgClass: KgClassLevel;
  classDisplayName: string;
  pictureLibrary: KgPictureAsset[];
  progress: KgPhase1ProgressState;
  isAdminPreview?: boolean;
  cmsRevision: number;
  onProgressChange: (next: KgPhase1ProgressState) => void;
}

export const KgPictureStoriesSectionView: React.FC<KgPictureStoriesSectionViewProps> = ({
  kgClass,
  classDisplayName,
  pictureLibrary,
  progress,
  isAdminPreview = false,
  cmsRevision,
  onProgressChange,
}) => {
  const [selectedLang, setSelectedLang] = useState<KgLanguageCode>('en-IN');
  const [selectedStoryId, setSelectedStoryId] = useState<string>('');
  const [pageIdx, setPageIdx] = useState<number>(0);
  const [playbackStatus, setPlaybackStatus] = useState<KgPlaybackStatus>('idle');
  const [storyRate, setStoryRate] = useState<number>(0.85);
  const [showPhonetics, setShowPhonetics] = useState<boolean>(true);
  const [audioNotice, setAudioNotice] = useState<string | null>(null);

  const pictureMap = useMemo(() => {
    const map = new Map<string, KgPictureAsset>();
    pictureLibrary.forEach((p) => map.set(p.id, p));
    return map;
  }, [pictureLibrary]);

  const stories: KgPictureStoryItem[] = useMemo(() => {
    void cmsRevision;
    return getMergedKgStories(kgClass, selectedLang, { includeUnpublished: false });
  }, [kgClass, selectedLang, cmsRevision]);

  const activeStory = useMemo(() => {
    if (stories.length === 0) return null;
    return stories.find((s) => s.id === selectedStoryId) || stories[0];
  }, [stories, selectedStoryId]);

  const safePageIdx =
    activeStory && activeStory.pages.length > 0
      ? Math.min(pageIdx, activeStory.pages.length - 1)
      : 0;
  const activePage = activeStory?.pages[safePageIdx] || null;

  useEffect(() => {
    kgAudioService.stopAll();
    setPlaybackStatus('idle');
    setAudioNotice(null);
    setPageIdx(0);
    if (stories.length > 0 && !stories.some((s) => s.id === selectedStoryId)) {
      setSelectedStoryId(stories[0].id);
    }
  }, [kgClass, selectedLang, stories, selectedStoryId]);

  useEffect(() => {
    return () => {
      kgAudioService.stopAll();
    };
  }, []);

  // Genuine page-view tracking whenever the student views an active story page
  useEffect(() => {
    if (!activeStory || !activePage) return;
    let next = recordKgStoryOpened(progress, activeStory.id, isAdminPreview);
    next = recordKgStoryPageViewed(
      next,
      activeStory.id,
      activePage.pageNumber,
      activeStory.pages.length,
      isAdminPreview
    );
    if (next !== progress) {
      onProgressChange(next);
    }
  }, [activeStory, activePage, isAdminPreview, progress, onProgressChange]);

  const voiceInspection = useMemo(() => {
    void selectedLang;
    return kgAudioService.inspectBrowserVoice(selectedLang);
  }, [selectedLang]);

  const activeLanguageMeta =
    KG_SUPPORTED_LANGUAGES.find((l) => l.code === selectedLang) || KG_SUPPORTED_LANGUAGES[0];

  const handleSelectStory = (storyId: string) => {
    kgAudioService.stopAll();
    setSelectedStoryId(storyId);
    setPageIdx(0);
    setPlaybackStatus('idle');
    setAudioNotice(null);
  };

  const handlePlayCurrentPage = async (forceRestart = false) => {
    if (!activeStory || !activePage) return;
    setAudioNotice(null);

    if (!forceRestart && playbackStatus === 'paused') {
      const resumed = await kgAudioService.resumeSequence();
      if (resumed) return;
    }

    const res = await kgAudioService.playSequence(
      [
        {
          text: activePage.text,
          audioUrl: activePage.customAudioUrl,
          phoneticCue: activePage.phoneticText,
        },
      ],
      {
        lang: activeStory.language,
        rate: storyRate,
        onStateChange: (state) => setPlaybackStatus(state),
        onComplete: (completedNaturally) => {
          if (
            completedNaturally &&
            safePageIdx === activeStory.pages.length - 1
          ) {
            kgAudioService.playCelebrationFanfare();
            const completedNext = recordKgStoryCompleted(
              progress,
              activeStory.id,
              isAdminPreview
            );
            if (completedNext !== progress) {
              onProgressChange(completedNext);
            }
          }
        },
        onError: (msg) => setAudioNotice(msg),
      }
    );

    if (!res.started && res.notice) {
      setAudioNotice(res.notice);
    }
  };

  const handlePlayFullStory = async () => {
    if (!activeStory || activeStory.pages.length === 0) return;
    setAudioNotice(null);

    const segments = activeStory.pages.map((p) => ({
      text: p.text,
      audioUrl: p.customAudioUrl,
      phoneticCue: p.phoneticText,
    }));

    const res = await kgAudioService.playSequence(segments, {
      lang: activeStory.language,
      customFullAudioUrl: activeStory.customAudioUrl,
      rate: storyRate,
      onSegmentChange: (idx) => {
        if (idx >= 0 && idx < activeStory.pages.length) {
          setPageIdx(idx);
        }
      },
      onStateChange: (state) => setPlaybackStatus(state),
      onComplete: (completedNaturally) => {
        if (completedNaturally) {
          kgAudioService.playCelebrationFanfare();
          const completedNext = recordKgStoryCompleted(
            progress,
            activeStory.id,
            isAdminPreview
          );
          if (completedNext !== progress) {
            onProgressChange(completedNext);
          }
        }
      },
      onError: (msg) => setAudioNotice(msg),
    });

    if (!res.started && res.notice) {
      setAudioNotice(res.notice);
    }
  };

  const handlePauseAudio = () => {
    kgAudioService.pauseSequence();
  };

  const handleStopAudio = () => {
    kgAudioService.stopAll();
    setPlaybackStatus('stopped');
    setAudioNotice(null);
  };

  const handleSpeedChange = (nextRate: number) => {
    setStoryRate(nextRate);
    kgAudioService.setSequenceRate(nextRate);
  };

  const handleChangePage = (nextIdx: number) => {
    if (!activeStory) return;
    kgAudioService.stopAll();
    setPlaybackStatus('idle');
    setAudioNotice(null);
    setPageIdx(Math.max(0, Math.min(activeStory.pages.length - 1, nextIdx)));
  };

  const totalStoriesInClass = useMemo(() => {
    void cmsRevision;
    return KG_SUPPORTED_LANGUAGES.reduce(
      (sum, l) => sum + getMergedKgStories(kgClass, l.code, { includeUnpublished: false }).length,
      0
    );
  }, [kgClass, cmsRevision]);

  const completedStoriesCount = progress.storiesCompletedIds.filter((id) =>
    KG_SUPPORTED_LANGUAGES.some((l) =>
      getMergedKgStories(kgClass, l.code, { includeUnpublished: false }).some((s) => s.id === id)
    )
  ).length;

  return (
    <div className="space-y-6">
      {/* Header & Language Selector */}
      <div className="bg-white rounded-[2rem] border-4 border-indigo-300 shadow-lg p-5 sm:p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-100 text-indigo-950 border border-indigo-300 text-xs font-black uppercase">
              <BookOpen className="w-3.5 h-3.5" />
              <span>{classDisplayName} • Illustrated Picture Stories</span>
            </span>
            <h2 className="text-2xl sm:text-3xl font-display font-black text-slate-900">
              Read &amp; Listen to Happy Picture Stories!
            </h2>
            <p className="text-xs sm:text-sm font-bold text-slate-600">
              Turn each illustrated page, listen to the gentle story voice, and discover the moral lesson!
            </p>
          </div>

          <div className="flex items-center gap-3 bg-emerald-50 border-2 border-emerald-300 rounded-2xl px-4 py-2.5 shrink-0">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <div>
              <p className="text-[11px] font-black uppercase text-emerald-800">Stories Finished</p>
              <p className="text-base font-black text-emerald-950">
                {completedStoriesCount} / {totalStoriesInClass} Completed
              </p>
            </div>
          </div>
        </div>

        {/* Language Isolation Tabs */}
        <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t-2 border-slate-100">
          <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase text-slate-500 mr-1">
            <Languages className="w-4 h-4 text-indigo-600" />
            <span>Story Language:</span>
          </span>
          {KG_SUPPORTED_LANGUAGES.map((langMeta) => {
            const active = selectedLang === langMeta.code;
            const count = getMergedKgStories(kgClass, langMeta.code, {
              includeUnpublished: false,
            }).length;
            return (
              <button
                key={langMeta.code}
                type="button"
                onClick={() => setSelectedLang(langMeta.code)}
                className={`min-h-[46px] px-4 py-2 rounded-2xl text-xs sm:text-sm font-black border-2 flex items-center gap-2 transition-all cursor-pointer ${
                  active
                    ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white border-purple-700 shadow-md scale-[1.02]'
                    : 'bg-slate-50 hover:bg-indigo-50 text-slate-800 border-slate-200'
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

        {selectedLang !== 'en-IN' &&
          !voiceInspection.canSpeakCleanly &&
          !activeStory?.customAudioUrl &&
          !activePage?.customAudioUrl && (
            <div className="p-3 rounded-2xl bg-amber-50 border-2 border-amber-300 text-amber-950 text-xs font-bold">
              {voiceInspection.notice ||
                `${activeLanguageMeta.label} native voice is not installed in this browser. Use the reading aid or attach an audio file in KG Admin CMS.`}
            </div>
          )}
      </div>

      {/* Story Shelf + Illustrated Reader */}
      {stories.length === 0 ? (
        <div className="bg-white rounded-[2rem] border-4 border-slate-200 p-8 text-center text-slate-600 font-bold">
          No published {activeLanguageMeta.label} picture stories for {classDisplayName} yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Story Shelf */}
          <div className="lg:col-span-4 space-y-3">
            {stories.map((story, idx) => {
              const isSelected = activeStory?.id === story.id;
              const isCompleted = progress.storiesCompletedIds.includes(story.id);
              const viewedPages = progress.storyPagesViewedById[story.id]?.length || 0;
              const heroArt = pictureMap.get(story.heroPictureId);

              return (
                <button
                  key={story.id}
                  type="button"
                  onClick={() => handleSelectStory(story.id)}
                  className={`w-full text-left p-4 rounded-3xl border-4 transition-all cursor-pointer flex items-center gap-3.5 ${
                    isSelected
                      ? 'bg-gradient-to-br from-indigo-50 to-sky-50 border-indigo-500 shadow-lg scale-[1.01]'
                      : 'bg-white hover:bg-indigo-50/40 border-slate-200 shadow-xs'
                  }`}
                >
                  <KgPictureAssetView
                    asset={heroArt}
                    customImageUrl={story.customImageUrl}
                    size="sm"
                    className="shrink-0"
                  />
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-black uppercase text-indigo-700">
                        Story {idx + 1} • {story.pages.length} Pages
                      </span>
                      {isCompleted ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Finished</span>
                        </span>
                      ) : viewedPages > 0 ? (
                        <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-black">
                          {viewedPages}/{story.pages.length} Pages
                        </span>
                      ) : null}
                    </div>
                    <h3 className="text-base sm:text-lg font-display font-black text-slate-900 truncate">
                      {story.title}
                    </h3>
                    <p className="text-xs font-bold text-slate-600 truncate">{story.topic}</p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right Stage: Page-by-Page Storybook */}
          {activeStory && activePage && (
            <div className="lg:col-span-8 bg-white rounded-[2rem] border-4 border-indigo-300 shadow-xl overflow-hidden">
              {/* Storybook Banner */}
              <div className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 p-5 sm:p-6 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-black/20 text-white text-xs font-black uppercase">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>
                      {activeLanguageMeta.label} • {activeStory.topic}
                    </span>
                  </span>
                  <h3 className="text-2xl sm:text-3xl font-display font-black mt-1">
                    {activeStory.title}
                  </h3>
                </div>

                <div className="px-4 py-2 rounded-2xl bg-white text-indigo-950 font-black text-sm shadow-xs self-start sm:self-center">
                  Page {safePageIdx + 1} of {activeStory.pages.length}
                </div>
              </div>

              {/* Active Page Illustration & Large Text */}
              <div className="p-5 sm:p-8 space-y-6">
                <div className="rounded-3xl bg-gradient-to-br from-amber-50/80 via-sky-50/70 to-indigo-50/80 border-2 border-indigo-200 p-5 sm:p-7 flex flex-col md:flex-row items-center gap-6">
                  <KgPictureAssetView
                    asset={pictureMap.get(activePage.pictureId)}
                    customImageUrl={activePage.customImageUrl}
                    size="xl"
                    className="shrink-0"
                  />

                  <div className="flex-1 space-y-3 text-center md:text-left">
                    <span className="inline-block px-3 py-1 rounded-full bg-indigo-100 text-indigo-900 text-xs font-black uppercase">
                      Page {safePageIdx + 1}
                    </span>
                    <p className="text-xl sm:text-2xl lg:text-3xl font-display font-black text-slate-900 leading-relaxed">
                      {activePage.text}
                    </p>
                    {showPhonetics && activePage.phoneticText && (
                      <p className="text-sm sm:text-base font-bold text-indigo-700 bg-white/80 px-3.5 py-2 rounded-xl border border-indigo-200 inline-block">
                        {activePage.phoneticText}
                      </p>
                    )}
                  </div>
                </div>

                {/* Audio Narration Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2.5">
                    {playbackStatus === 'playing' || playbackStatus === 'loading' ? (
                      <button
                        type="button"
                        onClick={handlePauseAudio}
                        className="min-h-[50px] px-5 py-2.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-sm flex items-center gap-2 shadow-[0_4px_0_#b45309] active:translate-y-0.5 cursor-pointer"
                      >
                        {playbackStatus === 'loading' ? (
                          <Loader2 className="w-5 h-5 animate-spin" />
                        ) : (
                          <Pause className="w-5 h-5" />
                        )}
                        <span>{playbackStatus === 'loading' ? 'Loading Audio…' : 'Pause Story'}</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => void handlePlayCurrentPage(false)}
                        className="min-h-[50px] px-5 py-2.5 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-black text-sm flex items-center gap-2 shadow-[0_4px_0_#047857] active:translate-y-0.5 cursor-pointer"
                      >
                        <Play className="w-5 h-5" />
                        <span>
                          {playbackStatus === 'paused' ? 'Resume' : 'Listen to This Page'}
                        </span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => void handlePlayFullStory()}
                      className="min-h-[50px] px-5 py-2.5 rounded-2xl bg-indigo-500 hover:bg-indigo-600 text-white font-black text-sm flex items-center gap-2 shadow-[0_4px_0_#3730a3] active:translate-y-0.5 cursor-pointer"
                    >
                      <Play className="w-4 h-4" />
                      <span>Play Full Story</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => void handlePlayCurrentPage(true)}
                      className="min-h-[50px] px-4 py-2.5 rounded-2xl bg-sky-500 hover:bg-sky-600 text-white font-black text-sm flex items-center gap-2 shadow-[0_4px_0_#0369a1] active:translate-y-0.5 cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>Replay Page</span>
                    </button>

                    {(playbackStatus === 'playing' ||
                      playbackStatus === 'loading' ||
                      playbackStatus === 'paused') && (
                      <button
                        type="button"
                        onClick={handleStopAudio}
                        className="min-h-[50px] px-4 py-2.5 rounded-2xl bg-rose-500 hover:bg-rose-600 text-white font-black text-sm flex items-center gap-2 shadow-[0_4px_0_#9f1239] active:translate-y-0.5 cursor-pointer"
                      >
                        <Square className="w-4 h-4" />
                        <span>Stop</span>
                      </button>
                    )}

                    <div className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border-2 border-indigo-300 text-xs font-extrabold text-indigo-950">
                      <Gauge className="w-4 h-4 text-indigo-600 shrink-0" />
                      <select
                        aria-label="Story reading speed"
                        value={storyRate}
                        onChange={(e) => handleSpeedChange(parseFloat(e.target.value))}
                        className="bg-transparent font-extrabold text-indigo-950 focus:outline-hidden cursor-pointer"
                      >
                        {KG_STORY_SPEED_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <AudioVolumeControl tone="indigo" ariaLabel="Picture story volume" />
                  </div>

                  {/* Page Dots */}
                  <div className="flex items-center gap-2">
                    {activeStory.pages.map((pg, idx) => {
                      const viewed = (
                        progress.storyPagesViewedById[activeStory.id] || []
                      ).includes(pg.pageNumber);
                      return (
                        <button
                          key={pg.pageNumber}
                          type="button"
                          onClick={() => handleChangePage(idx)}
                          className={`w-9 h-9 rounded-full text-xs font-black border-2 transition-all cursor-pointer ${
                            idx === safePageIdx
                              ? 'bg-indigo-600 text-white border-indigo-800 scale-110'
                              : viewed
                              ? 'bg-emerald-100 text-emerald-900 border-emerald-400'
                              : 'bg-slate-100 text-slate-700 border-slate-300'
                          }`}
                        >
                          {pg.pageNumber}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {audioNotice && (
                  <div className="p-3 rounded-2xl bg-amber-50 border-2 border-amber-300 text-amber-950 text-xs font-bold">
                    {audioNotice}
                  </div>
                )}

                {/* Moral Message Card (Highlighted prominently on Final Page, subtle preview otherwise) */}
                {safePageIdx === activeStory.pages.length - 1 && (
                  <div className="rounded-3xl bg-gradient-to-r from-emerald-50 to-teal-50 border-3 border-emerald-400 p-5 flex items-start gap-3.5 shadow-sm">
                    <div className="w-11 h-11 rounded-2xl bg-emerald-500 text-white flex items-center justify-center shrink-0">
                      <Heart className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-xs font-black uppercase text-emerald-800">
                        Story Moral / Good Lesson
                      </p>
                      <p className="text-base sm:text-lg font-display font-black text-emerald-950 mt-0.5">
                        {activeStory.moralMessage}
                      </p>
                    </div>
                  </div>
                )}

                {/* Previous / Next Page Large Navigation */}
                <div className="flex items-center justify-between gap-3 pt-3 border-t-2 border-slate-100">
                  <button
                    type="button"
                    disabled={safePageIdx === 0}
                    onClick={() => handleChangePage(safePageIdx - 1)}
                    className="min-h-[52px] px-5 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-900 font-black text-sm sm:text-base flex items-center gap-2 border-2 border-slate-300 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <ChevronLeft className="w-5 h-5" />
                    <span>Previous Page</span>
                  </button>

                  <button
                    type="button"
                    disabled={safePageIdx >= activeStory.pages.length - 1}
                    onClick={() => handleChangePage(safePageIdx + 1)}
                    className="min-h-[52px] px-6 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white font-black text-sm sm:text-base flex items-center gap-2 shadow-[0_4px_0_#3730a3] active:translate-y-0.5 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <span>Next Page</span>
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
