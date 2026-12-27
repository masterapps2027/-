import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RefreshCw,
  Search,
  Tv,
  Video,
} from 'lucide-react';
import { AyahItem, Riwayah, SurahMeta, TafsirAyahEntry, VideoEntry } from '../types';
import {
  ALMAJD_PLAYLIST_URL,
  ALMAJD_YOUTUBE_VIDEOS,
  AYAH_BY_AYAH_RECITERS,
  BISMILLAH_TEXT,
  CURATED_WALLPAPERS,
} from '../data/encyclopediaData';
import {
  fetchAllSurahsList,
  fetchAlMajdPlaylistUpdate,
  fetchSurahByNumber,
  fetchSurahMukhtasar,
} from '../services/quranApi';

interface VisualSectionProps {
  externalAudioStopNonce: number;
  onStopOtherAudio: () => void;
  onPlayingStateChange?: (playing: boolean) => void;
}

const ALMAJD_CACHE_KEY = 'baqarah_almajd_videos_v1';
const ALMAJD_LAST_SYNC_KEY = 'baqarah_almajd_last_sync_v1';

const FALLBACK_SURAHS_META: SurahMeta[] = [
  {
    number: 1,
    name: 'سُورَةُ ٱلْفَاتِحَةِ',
    englishName: 'Al-Fatiha',
    numberOfAyahs: 7,
    revelationType: 'Meccan',
  },
  {
    number: 2,
    name: 'سُورَةُ البَقَرَةِ',
    englishName: 'Al-Baqarah',
    numberOfAyahs: 286,
    revelationType: 'Medinan',
  },
];

function toArabicDigits(num: number): string {
  return num.toString().replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);
}

function normalizeSearch(s: string): string {
  return s
    .replace(/[\u064B-\u065F]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .toLowerCase();
}

function mergeVideos(base: VideoEntry[], incoming: VideoEntry[]): { merged: VideoEntry[]; addedCount: number } {
  const seen = new Set(base.map((v) => v.youtubeId));
  const newlyAdded: VideoEntry[] = [];
  for (const item of incoming) {
    if (item.youtubeId && !seen.has(item.youtubeId)) {
      seen.add(item.youtubeId);
      newlyAdded.push(item);
    }
  }
  return {
    merged: [...newlyAdded, ...base],
    addedCount: newlyAdded.length,
  };
}

export function VisualSection({
  externalAudioStopNonce,
  onStopOtherAudio,
  onPlayingStateChange,
}: VisualSectionProps) {
  const [subMode, setSubMode] = useState<'cinema' | 'youtube'>('cinema');

  // Synchronized Full-Quran Visual Mushaf Cinema State
  const [surahsList, setSurahsList] = useState<SurahMeta[]>(FALLBACK_SURAHS_META);
  const [selectedSurahNum, setSelectedSurahNum] = useState<number>(2);
  const [riwayah, setRiwayah] = useState<Riwayah>('hafs');
  const [autoAdvanceSurah, setAutoAdvanceSurah] = useState<boolean>(true);
  const [ayahs, setAyahs] = useState<AyahItem[]>([]);
  const [loadingSurah, setLoadingSurah] = useState<boolean>(true);
  const [surahLoadError, setSurahLoadError] = useState<string | null>(null);
  const [mukhtasar, setMukhtasar] = useState<TafsirAyahEntry[]>([]);
  const [currentAyahIndex, setCurrentAyahIndex] = useState(0);
  const [reciterId, setReciterId] = useState('minshawi_mujawwad');
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [showTafsirOverlay, setShowTafsirOverlay] = useState(true);
  const [sceneId, setSceneId] = useState('night');
  const [isFullscreen, setIsFullscreen] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const cinemaContainerRef = useRef<HTMLDivElement | null>(null);
  const autoPlayAfterSurahLoadRef = useRef<boolean>(false);

  // Al-Majd YouTube State (preloaded 64 verified videos + live refresh + search)
  const [almajdVideos, setAlmajdVideos] = useState<VideoEntry[]>(() => {
    try {
      const raw = localStorage.getItem(ALMAJD_CACHE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return mergeVideos(ALMAJD_YOUTUBE_VIDEOS, parsed).merged;
        }
      }
    } catch {
      // ignore storage parse error
    }
    return ALMAJD_YOUTUBE_VIDEOS;
  });
  const [activeVideoId, setActiveVideoId] = useState<string>(() => {
    return ALMAJD_YOUTUBE_VIDEOS[0]?.youtubeId ?? 'gjn4xW0ECR4';
  });
  const [videoSearch, setVideoSearch] = useState('');
  const [refreshingPlaylist, setRefreshingPlaylist] = useState(false);
  const [refreshStatus, setRefreshStatus] = useState<string | null>(null);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(() => {
    return localStorage.getItem(ALMAJD_LAST_SYNC_KEY);
  });

  // Load 114 surahs metadata once
  useEffect(() => {
    let active = true;
    fetchAllSurahsList()
      .then((list) => {
        if (active && list.length === 114) {
          setSurahsList(list);
        }
      })
      .catch(() => {
        // keep fallback
      });
    return () => {
      active = false;
    };
  }, []);

  // Load selected surah text & synced Mukhtasar tafsir
  useEffect(() => {
    let active = true;
    setLoadingSurah(true);
    setSurahLoadError(null);
    setAudioError(null);

    Promise.all([
      fetchSurahByNumber(selectedSurahNum, riwayah),
      fetchSurahMukhtasar(selectedSurahNum).catch(() => [] as TafsirAyahEntry[]),
    ])
      .then(([surahAyahs, tafsirList]) => {
        if (!active) return;
        setAyahs(surahAyahs);
        setMukhtasar(tafsirList);
        setCurrentAyahIndex(0);
        setLoadingSurah(false);
        if (autoPlayAfterSurahLoadRef.current) {
          autoPlayAfterSurahLoadRef.current = false;
          setIsPlaying(true);
        }
      })
      .catch(() => {
        if (!active) return;
        setSurahLoadError('تعذر تحميل نص السورة المختارة حالياً. يرجى المحاولة مجدداً.');
        setLoadingSurah(false);
        setIsPlaying(false);
        autoPlayAfterSurahLoadRef.current = false;
      });

    return () => {
      active = false;
    };
  }, [selectedSurahNum, riwayah]);

  useEffect(() => {
    if (externalAudioStopNonce > 0) {
      audioRef.current?.pause();
      setIsPlaying(false);
    }
  }, [externalAudioStopNonce]);

  useEffect(() => {
    onPlayingStateChange?.(isPlaying);
  }, [isPlaying, onPlayingStateChange]);

  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFsChange);
      audioRef.current?.pause();
    };
  }, []);

  const currentSurahMeta = useMemo(
    () => surahsList.find((s) => s.number === selectedSurahNum) ?? FALLBACK_SURAHS_META[1],
    [surahsList, selectedSurahNum]
  );

  const currentAyah = ayahs[currentAyahIndex];
  const currentTafsir = mukhtasar.find((t) => t.ayah === currentAyah?.numberInSurah);
  const activeReciter =
    AYAH_BY_AYAH_RECITERS.find((r) => r.id === reciterId) ?? AYAH_BY_AYAH_RECITERS[0];

  useEffect(() => {
    if (!isPlaying || !currentAyah || loadingSurah) return;
    onStopOtherAudio();

    if (!audioRef.current) {
      audioRef.current = new Audio();
    }

    setAudioError(null);
    const url = activeReciter.getAyahUrl(
      currentAyah.numberInSurah,
      currentAyah.globalNumber,
      selectedSurahNum
    );
    audioRef.current.src = url;
    audioRef.current.onended = () => {
      if (currentAyahIndex < ayahs.length - 1) {
        setCurrentAyahIndex((prev) => prev + 1);
      } else if (autoAdvanceSurah && selectedSurahNum < 114) {
        autoPlayAfterSurahLoadRef.current = true;
        setIsPlaying(false);
        setSelectedSurahNum((n) => Math.min(114, n + 1));
      } else {
        setIsPlaying(false);
      }
    };
    audioRef.current.onerror = () => {
      setIsPlaying(false);
      setAudioError(
        'تعذر تحميل صوت هذه الآية للقارئ المحدد، يرجى اختيار قارئ آخر أو المحاولة مجدداً.'
      );
    };
    audioRef.current.play().catch(() => {
      setIsPlaying(false);
      setAudioError('اضغط زر التشغيل لبدء التلاوة المرئية.');
    });
  }, [
    isPlaying,
    currentAyahIndex,
    reciterId,
    selectedSurahNum,
    loadingSurah,
    ayahs.length,
    autoAdvanceSurah,
  ]);

  const handleSelectSurah = (num: number) => {
    const safe = Math.max(1, Math.min(114, num));
    if (safe === selectedSurahNum) return;
    audioRef.current?.pause();
    autoPlayAfterSurahLoadRef.current = isPlaying;
    setIsPlaying(false);
    setSelectedSurahNum(safe);
  };

  const togglePlay = () => {
    if (!currentAyah || loadingSurah) return;
    setAudioError(null);
    if (isPlaying) {
      audioRef.current?.pause();
      setIsPlaying(false);
    } else {
      onStopOtherAudio();
      setIsPlaying(true);
    }
  };

  const toggleFullscreen = () => {
    if (!cinemaContainerRef.current) return;
    if (!document.fullscreenElement) {
      cinemaContainerRef.current.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  const handleRefreshAlMajdPlaylist = async () => {
    setRefreshingPlaylist(true);
    setRefreshStatus(null);
    try {
      const result = await fetchAlMajdPlaylistUpdate();
      const { merged, addedCount } = mergeVideos(almajdVideos, result.videos);
      setAlmajdVideos(merged);
      setLastSyncedAt(result.updatedAt);
      try {
        localStorage.setItem(ALMAJD_CACHE_KEY, JSON.stringify(merged));
        localStorage.setItem(ALMAJD_LAST_SYNC_KEY, result.updatedAt);
      } catch {
        // ignore quota errors
      }
      if (addedCount > 0) {
        setRefreshStatus(
          `تم تحديث السلسلة وإضافة ${toArabicDigits(addedCount)} ${
            addedCount === 1 ? 'مقطع جديد' : 'مقاطع جديدة'
          } (الإجمالي: ${toArabicDigits(merged.length)}).`
        );
      } else {
        setRefreshStatus(
          `السلسلة محدّثة بالكامل بالفعل (${toArabicDigits(merged.length)} تلاوة متاحة من قناة المجد).`
        );
      }
    } catch {
      setRefreshStatus(
        'تعذر التحقق من وجود تحديثات جديدة من يوتيوب حالياً؛ يتم عرض جميع المقاطع المحفوظة.'
      );
    } finally {
      setRefreshingPlaylist(false);
    }
  };

  const filteredAlmajdVideos = useMemo(() => {
    const q = normalizeSearch(videoSearch.trim());
    if (!q) return almajdVideos;
    return almajdVideos.filter(
      (v) =>
        normalizeSearch(v.reciterOrSpeaker).includes(q) || normalizeSearch(v.title).includes(q)
    );
  }, [almajdVideos, videoSearch]);

  const activeYoutubeEntry =
    almajdVideos.find((v) => v.youtubeId === activeVideoId) ?? almajdVideos[0];
  const activeYoutubeIndex = almajdVideos.findIndex(
    (v) => v.youtubeId === activeYoutubeEntry?.youtubeId
  );

  const selectedScene =
    CURATED_WALLPAPERS.find((w) => w.id === sceneId)?.src ??
    '/src/assets/images/bg_night_dome_1795731621796.jpg';

  const shouldShowBismillah =
    currentAyah?.numberInSurah === 1 && selectedSurahNum !== 1 && selectedSurahNum !== 9;

  return (
    <div className="space-y-6">
      <div className="border border-stone-200/90 dark:border-stone-800/90 bg-white/90 dark:bg-[#141917]/90 backdrop-blur-md rounded-xl p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-editorial text-2xl sm:text-3xl font-bold text-stone-900 dark:text-stone-100">
            الموسوعة المرئية والمصحف المتزامن
          </h1>
          <p className="text-sm text-stone-600 dark:text-stone-400 mt-1">
            المصحف المرئي المتزامن للقرآن الكريم كاملاً (١١٤ سورة) على طراز قناة المجد، مع سلسلة قناة المجد الكاملة لسورة البقرة ({toArabicDigits(almajdVideos.length)} تلاوة)
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-stone-100 dark:bg-stone-900 rounded-lg border border-stone-200 dark:border-stone-800 shrink-0">
          <button
            type="button"
            onClick={() => setSubMode('cinema')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              subMode === 'cinema'
                ? 'bg-white dark:bg-[#1F2723] text-emerald-900 dark:text-emerald-300 shadow-sm'
                : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
            }`}
          >
            <Tv className="w-4 h-4" />
            المصحف المتزامن (القرآن كامل)
          </button>
          <button
            type="button"
            onClick={() => {
              audioRef.current?.pause();
              setIsPlaying(false);
              setSubMode('youtube');
            }}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              subMode === 'youtube'
                ? 'bg-white dark:bg-[#1F2723] text-emerald-900 dark:text-emerald-300 shadow-sm'
                : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
            }`}
          >
            <Video className="w-4 h-4" />
            قناة المجد ({toArabicDigits(almajdVideos.length)})
          </button>
        </div>
      </div>

      {subMode === 'cinema' ? (
        <div
          ref={cinemaContainerRef}
          className="relative rounded-xl overflow-hidden border border-stone-300/80 dark:border-stone-800 shadow-xl min-h-[560px] flex flex-col justify-between bg-[#0E1411] text-white"
        >
          <img
            src={selectedScene}
            alt="خلفية المصحف المرئي"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/65 to-black/75" />

          {/* Top Bar: Surah & Riwayah Selector + Visual Options */}
          <div className="relative z-10 px-5 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3 border-b border-white/10">
            <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-stone-200">
              <div className="inline-flex items-center gap-1">
                <button
                  type="button"
                  disabled={selectedSurahNum <= 1}
                  onClick={() => handleSelectSurah(selectedSurahNum - 1)}
                  aria-label="السورة السابقة"
                  title="السورة السابقة"
                  className="p-1.5 rounded-lg bg-black/45 border border-white/15 hover:bg-white/15 disabled:opacity-35 transition-colors"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
                <select
                  aria-label="اختيار السورة"
                  value={selectedSurahNum}
                  onChange={(e) => handleSelectSurah(Number(e.target.value))}
                  className="px-2.5 py-1.5 text-xs sm:text-sm rounded-lg bg-black/55 border border-emerald-400/40 text-emerald-200 font-semibold max-w-[200px]"
                >
                  {surahsList.map((s) => (
                    <option key={s.number} value={s.number} className="bg-stone-900 text-white">
                      {toArabicDigits(s.number)}. {s.name} ({toArabicDigits(s.numberOfAyahs)})
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  disabled={selectedSurahNum >= 114}
                  onClick={() => handleSelectSurah(selectedSurahNum + 1)}
                  aria-label="السورة التالية"
                  title="السورة التالية"
                  className="p-1.5 rounded-lg bg-black/45 border border-white/15 hover:bg-white/15 disabled:opacity-35 transition-colors"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
              </div>

              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                الآية {currentAyah ? toArabicDigits(currentAyah.numberInSurah) : '١'} من{' '}
                {toArabicDigits(ayahs.length || currentSurahMeta.numberOfAyahs)}
              </span>
              {currentAyah && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">الجزء {toArabicDigits(currentAyah.juz)}</span>
                  <span aria-hidden="true" className="hidden sm:inline">
                    ·
                  </span>
                  <span className="hidden sm:inline tabular-nums">
                    ص {toArabicDigits(currentAyah.page)}
                  </span>
                </>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="اختيار الرواية"
                value={riwayah}
                onChange={(e) => setRiwayah(e.target.value as Riwayah)}
                className="px-2.5 py-1.5 text-xs rounded-lg bg-black/50 border border-white/20 text-white"
              >
                <option value="hafs" className="bg-stone-900">
                  رواية حفص
                </option>
                <option value="qaloon" className="bg-stone-900">
                  رواية قالون
                </option>
                <option value="warsh" className="bg-stone-900">
                  رواية ورش
                </option>
              </select>

              <select
                aria-label="خلفية العرض المرئي"
                value={sceneId}
                onChange={(e) => setSceneId(e.target.value)}
                className="px-2.5 py-1.5 text-xs rounded-lg bg-black/50 border border-white/20 text-white"
              >
                {CURATED_WALLPAPERS.filter((w) => w.src).map((w) => (
                  <option key={w.id} value={w.id} className="bg-stone-900">
                    {w.label}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => setAutoAdvanceSurah((v) => !v)}
                aria-pressed={autoAdvanceSurah}
                title="الانتقال التلقائي للسورة التالية عند انتهاء السورة الحالية"
                className={`px-3 py-1.5 text-xs rounded-lg border transition-colors ${
                  autoAdvanceSurah
                    ? 'bg-emerald-900/60 border-emerald-400/50 text-emerald-200'
                    : 'bg-black/40 border-white/20 text-stone-300'
                }`}
              >
                متابعة السور: {autoAdvanceSurah ? 'مفعل' : 'متوقف'}
              </button>

              <button
                type="button"
                onClick={() => setShowTafsirOverlay((s) => !s)}
                className="px-3 py-1.5 text-xs rounded-lg bg-black/40 border border-white/20 text-stone-200 hover:bg-white/10 transition-colors"
              >
                {showTafsirOverlay ? 'إخفاء المختصر' : 'إظهار المختصر'}
              </button>

              <button
                type="button"
                onClick={toggleFullscreen}
                aria-label="ملء الشاشة"
                className="p-2 rounded-lg bg-black/40 border border-white/20 text-stone-200 hover:bg-white/10 transition-colors"
              >
                {isFullscreen ? (
                  <Minimize2 className="w-4 h-4" />
                ) : (
                  <Maximize2 className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          {/* Center Display: Calligraphic Ayah & Mukhtasar Overlay */}
          <div className="relative z-10 px-6 sm:px-14 py-10 flex-1 flex flex-col items-center justify-center text-center max-w-4xl mx-auto space-y-6">
            {loadingSurah ? (
              <p className="text-sm text-stone-200">
                جارٍ تحميل {currentSurahMeta.name}...
              </p>
            ) : surahLoadError ? (
              <p className="text-sm text-amber-300 bg-amber-950/60 border border-amber-500/40 rounded-lg px-4 py-2.5">
                {surahLoadError}
              </p>
            ) : currentAyah ? (
              <>
                {shouldShowBismillah && (
                  <p className="font-quran text-xl sm:text-2xl text-emerald-200/95 tracking-wide">
                    {BISMILLAH_TEXT}
                  </p>
                )}

                <p className="font-quran text-3xl sm:text-4xl lg:text-5xl leading-[2.2] text-white drop-shadow">
                  {currentAyah.text}{' '}
                  <span className="text-emerald-300 text-2xl sm:text-3xl mx-1">
                    ﴿{toArabicDigits(currentAyah.numberInSurah)}﴾
                  </span>
                </p>

                {showTafsirOverlay && currentTafsir && (
                  <p className="text-sm sm:text-base text-stone-200/90 max-w-2xl leading-relaxed border-t border-white/15 pt-4">
                    {currentTafsir.text}
                  </p>
                )}
              </>
            ) : (
              <p className="text-sm text-stone-300">لا توجد آيات معروضة حالياً.</p>
            )}

            {audioError && (
              <p className="text-xs text-amber-300 bg-amber-950/60 border border-amber-500/40 rounded-lg px-3 py-2">
                {audioError}
              </p>
            )}
          </div>

          {/* Bottom Controls */}
          <div className="relative z-10 px-6 py-4 border-t border-white/15 bg-black/55 backdrop-blur-md flex flex-col lg:flex-row items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto justify-center lg:justify-start">
              <div className="flex items-center gap-2">
                <select
                  aria-label="اختيار القارئ"
                  value={reciterId}
                  onChange={(e) => {
                    setAudioError(null);
                    setReciterId(e.target.value);
                  }}
                  className="px-3 py-2 text-xs sm:text-sm rounded-lg bg-stone-900/90 border border-white/20 text-white max-w-[270px] sm:max-w-xs"
                >
                  <optgroup label="أعلام الإذاعة المصرية">
                    {AYAH_BY_AYAH_RECITERS.filter((r) => r.group === 'egyptian').map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name} · {r.style}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="أئمة الحرمين والمرتلون">
                    {AYAH_BY_AYAH_RECITERS.filter((r) => r.group === 'haramain').map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name} · {r.style}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="المصحف المعلم ورواية ورش">
                    {AYAH_BY_AYAH_RECITERS.filter((r) => r.group === 'riwayat').map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name} · {r.style}
                      </option>
                    ))}
                  </optgroup>
                </select>
                <span className="text-[11px] text-emerald-300/90 whitespace-nowrap tabular-nums">
                  ({toArabicDigits(AYAH_BY_AYAH_RECITERS.length)} قارئاً)
                </span>
              </div>

              <select
                aria-label="الانتقال إلى آية"
                value={currentAyahIndex}
                onChange={(e) => {
                  setAudioError(null);
                  setCurrentAyahIndex(Number(e.target.value));
                }}
                className="px-3 py-2 text-xs sm:text-sm rounded-lg bg-stone-900/90 border border-white/20 text-white tabular-nums"
              >
                {ayahs.map((a, idx) => (
                  <option key={a.numberInSurah} value={idx}>
                    الآية {toArabicDigits(a.numberInSurah)}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                disabled={currentAyahIndex <= 0}
                onClick={() => setCurrentAyahIndex((i) => Math.max(0, i - 1))}
                aria-label="الآية السابقة"
                className="p-2.5 rounded-lg bg-white/10 hover:bg-white/20 disabled:opacity-40 transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                disabled={loadingSurah || !currentAyah}
                onClick={togglePlay}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 disabled:opacity-45 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                {isPlaying ? (
                  <>
                    <Pause className="w-4 h-4" />
                    إيقاف التلاوة المرئية
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4" />
                    تشغيل المصحف المرئي
                  </>
                )}
              </button>

              <button
                type="button"
                disabled={currentAyahIndex >= ayahs.length - 1}
                onClick={() => setCurrentAyahIndex((i) => Math.min(ayahs.length - 1, i + 1))}
                aria-label="الآية التالية"
                className="p-2.5 rounded-lg bg-white/10 hover:bg-white/20 disabled:opacity-40 transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Active Video Player */}
          <div className="lg:col-span-8 border border-stone-200/90 dark:border-stone-800/90 bg-white/92 dark:bg-[#141917]/92 backdrop-blur-md rounded-xl overflow-hidden">
            <div className="aspect-video w-full bg-black">
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${activeYoutubeEntry.youtubeId}?rel=0`}
                title={activeYoutubeEntry.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="w-full h-full border-0"
              />
            </div>
            <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1.5 min-w-0">
                <h2 className="font-editorial text-xl font-bold text-stone-900 dark:text-stone-100">
                  {activeYoutubeEntry.title}
                </h2>
                <p className="text-xs text-stone-500 dark:text-stone-400">
                  {activeYoutubeEntry.reciterOrSpeaker} · {activeYoutubeEntry.channel} ·{' '}
                  {activeYoutubeEntry.scope}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  disabled={activeYoutubeIndex <= 0}
                  onClick={() => {
                    if (activeYoutubeIndex > 0) {
                      setActiveVideoId(almajdVideos[activeYoutubeIndex - 1].youtubeId);
                    }
                  }}
                  className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium rounded-lg border border-stone-300 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 disabled:opacity-40"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                  السابق
                </button>
                <span className="text-xs text-stone-500 tabular-nums">
                  {toArabicDigits(activeYoutubeIndex + 1)}/{toArabicDigits(almajdVideos.length)}
                </span>
                <button
                  type="button"
                  disabled={activeYoutubeIndex >= almajdVideos.length - 1}
                  onClick={() => {
                    if (activeYoutubeIndex < almajdVideos.length - 1) {
                      setActiveVideoId(almajdVideos[activeYoutubeIndex + 1].youtubeId);
                    }
                  }}
                  className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium rounded-lg border border-stone-300 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 disabled:opacity-40"
                >
                  التالي
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Complete Expandable Playlist Sidebar */}
          <div className="lg:col-span-4 border border-stone-200/90 dark:border-stone-800/90 bg-white/92 dark:bg-[#141917]/92 backdrop-blur-md rounded-xl p-4 space-y-3">
            <div className="pb-3 border-b border-stone-200 dark:border-stone-800 space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-base font-bold text-stone-900 dark:text-stone-100">
                    سلسلة قناة المجد الكاملة
                  </h3>
                  <p className="text-xs text-stone-500 dark:text-stone-400 tabular-nums">
                    {toArabicDigits(almajdVideos.length)} تلاوة مرئية لسورة البقرة
                    {lastSyncedAt
                      ? ` · آخر تحديث: ${new Intl.DateTimeFormat('ar-EG', {
                          day: 'numeric',
                          month: 'short',
                        }).format(new Date(lastSyncedAt))}`
                      : ''}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleRefreshAlMajdPlaylist}
                  disabled={refreshingPlaylist}
                  title="التحقق من وجود تلاوات جديدة أضافتها قناة المجد على يوتيوب"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-emerald-800 hover:bg-emerald-900 text-white disabled:opacity-55 transition-colors whitespace-nowrap shrink-0"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${refreshingPlaylist ? 'animate-spin' : ''}`} />
                  <span>{refreshingPlaylist ? 'جارٍ التحديث...' : 'تحديث السلسلة'}</span>
                </button>
              </div>

              {refreshStatus && (
                <p className="text-[11px] leading-relaxed text-emerald-900 dark:text-emerald-300 bg-emerald-50/90 dark:bg-emerald-950/40 border border-emerald-700/25 rounded-lg px-2.5 py-1.5">
                  {refreshStatus}
                </p>
              )}

              <div className="relative">
                <Search className="w-3.5 h-3.5 text-stone-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={videoSearch}
                  onChange={(e) => setVideoSearch(e.target.value)}
                  placeholder="ابحث باسم القارئ في سلسلة المجد..."
                  className="w-full pr-8 pl-3 py-1.5 text-xs rounded-lg border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-900/70 text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-emerald-700/40"
                />
              </div>
            </div>

            <div className="space-y-1.5 max-h-[500px] overflow-y-auto pl-1">
              {filteredAlmajdVideos.length === 0 ? (
                <p className="text-xs text-stone-500 text-center py-6">
                  لا توجد تلاوة مطابقة لاسم القارئ المكتوب.
                </p>
              ) : (
                filteredAlmajdVideos.map((vid, idx) => {
                  const selected = vid.youtubeId === activeVideoId;
                  return (
                    <button
                      key={vid.id}
                      type="button"
                      onClick={() => setActiveVideoId(vid.youtubeId)}
                      className={`w-full text-right p-2.5 rounded-lg border transition-colors flex items-start gap-2.5 ${
                        selected
                          ? 'border-emerald-700 dark:border-emerald-500 bg-emerald-50/80 dark:bg-emerald-950/30'
                          : 'border-stone-200/80 dark:border-stone-800/80 hover:bg-stone-50 dark:hover:bg-stone-900/50'
                      }`}
                    >
                      <span
                        className={`w-6 h-6 rounded-md text-[11px] font-semibold flex items-center justify-center shrink-0 tabular-nums mt-0.5 ${
                          selected
                            ? 'bg-emerald-800 text-white'
                            : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300'
                        }`}
                      >
                        {toArabicDigits(idx + 1)}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-stone-900 dark:text-stone-100 truncate">
                          {vid.reciterOrSpeaker}
                        </p>
                        <p className="text-[11px] text-stone-600 dark:text-stone-400 mt-0.5 line-clamp-1">
                          {vid.scope}
                        </p>
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            <a
              href={ALMAJD_PLAYLIST_URL}
              target="_blank"
              rel="noreferrer"
              className="block text-center py-2.5 text-xs font-medium rounded-lg border border-stone-300 dark:border-stone-700 text-stone-800 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
            >
              فتح قائمة تشغيل قناة المجد الكاملة على يوتيوب
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
