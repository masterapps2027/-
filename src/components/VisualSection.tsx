import { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Tv,
  Video,
} from 'lucide-react';
import { AyahItem, TafsirAyahEntry } from '../types';
import {
  ALMAJD_YOUTUBE_VIDEOS,
  AYAH_BY_AYAH_RECITERS,
  CURATED_WALLPAPERS,
} from '../data/encyclopediaData';
import { fetchBaqarahTafsir, fetchSurahBaqarah } from '../services/quranApi';

interface VisualSectionProps {
  externalAudioStopNonce: number;
  onStopOtherAudio: () => void;
  onPlayingStateChange?: (playing: boolean) => void;
}

function toArabicDigits(num: number): string {
  return num.toString().replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);
}

export function VisualSection({
  externalAudioStopNonce,
  onStopOtherAudio,
  onPlayingStateChange,
}: VisualSectionProps) {
  const [subMode, setSubMode] = useState<'cinema' | 'youtube'>('cinema');

  // Synchronized Visual Mushaf Cinema State
  const [ayahs, setAyahs] = useState<AyahItem[]>([]);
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

  // Al-Majd YouTube State
  const [activeVideoId, setActiveVideoId] = useState(ALMAJD_YOUTUBE_VIDEOS[0].youtubeId);

  useEffect(() => {
    fetchSurahBaqarah('hafs').then(setAyahs).catch(() => {});
    fetchBaqarahTafsir('mukhtasar').then(setMukhtasar).catch(() => {});
  }, []);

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

  const currentAyah = ayahs[currentAyahIndex];
  const currentTafsir = mukhtasar.find((t) => t.ayah === currentAyah?.numberInSurah);
  const activeReciter =
    AYAH_BY_AYAH_RECITERS.find((r) => r.id === reciterId) ?? AYAH_BY_AYAH_RECITERS[0];

  useEffect(() => {
    if (!isPlaying || !currentAyah) return;
    onStopOtherAudio();

    if (!audioRef.current) {
      audioRef.current = new Audio();
    }

    setAudioError(null);
    const url = activeReciter.getAyahUrl(currentAyah.numberInSurah, currentAyah.globalNumber);
    audioRef.current.src = url;
    audioRef.current.onended = () => {
      if (currentAyahIndex < ayahs.length - 1) {
        setCurrentAyahIndex((prev) => prev + 1);
      } else {
        setIsPlaying(false);
      }
    };
    audioRef.current.onerror = () => {
      setIsPlaying(false);
      setAudioError('تعذر تحميل صوت هذه الآية للقارئ المحدد، يرجى اختيار قارئ آخر أو المحاولة مجدداً.');
    };
    audioRef.current.play().catch(() => {
      setIsPlaying(false);
      setAudioError('اضغط زر التشغيل لبدء التلاوة المرئية.');
    });
  }, [isPlaying, currentAyahIndex, reciterId, ayahs.length]);

  const togglePlay = () => {
    if (!currentAyah) return;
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

  const selectedScene =
    CURATED_WALLPAPERS.find((w) => w.id === sceneId)?.src ??
    '/src/assets/images/bg_night_dome_1795731621796.jpg';

  const activeYoutubeEntry =
    ALMAJD_YOUTUBE_VIDEOS.find((v) => v.youtubeId === activeVideoId) ?? ALMAJD_YOUTUBE_VIDEOS[0];

  return (
    <div className="space-y-6">
      <div className="border border-stone-200/90 dark:border-stone-800/90 bg-white/90 dark:bg-[#141917]/90 backdrop-blur-md rounded-xl p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-editorial text-2xl sm:text-3xl font-bold text-stone-900 dark:text-stone-100">
            الموسوعة المرئية لسورة البقرة
          </h1>
          <p className="text-sm text-stone-600 dark:text-stone-400 mt-1">
            عرض مرئي تفاعلي متزامن للآيات مع الصوت على طراز قناة المجد، ومختارات مرئية كاملة من قناة المجد للقرآن الكريم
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
            المصحف المرئي المتزامن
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
            قناة المجد (يوتيوب)
          </button>
        </div>
      </div>

      {subMode === 'cinema' ? (
        <div
          ref={cinemaContainerRef}
          className="relative rounded-xl overflow-hidden border border-stone-300/80 dark:border-stone-800 shadow-xl min-h-[540px] flex flex-col justify-between bg-[#0E1411] text-white"
        >
          <img
            src={selectedScene}
            alt="خلفية المصحف المرئي"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/65 to-black/75" />

          <div className="relative z-10 px-6 py-4 flex flex-wrap items-center justify-between gap-3 border-b border-white/10">
            <div className="text-xs sm:text-sm text-stone-200 flex items-center gap-2">
              <span className="font-semibold text-emerald-300">سورة البقرة</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                الآية {currentAyah ? toArabicDigits(currentAyah.numberInSurah) : '١'} من ٢٨٦
              </span>
              {currentAyah && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>الجزء {toArabicDigits(currentAyah.juz)}</span>
                </>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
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

          <div className="relative z-10 px-6 sm:px-14 py-10 flex-1 flex flex-col items-center justify-center text-center max-w-4xl mx-auto space-y-6">
            {currentAyah ? (
              <>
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
              <p className="text-sm text-stone-300">جارٍ تحميل الآيات للمصحف المرئي...</p>
            )}
            {audioError && (
              <p className="text-xs text-amber-300 bg-amber-950/60 border border-amber-500/40 rounded-lg px-3 py-2">
                {audioError}
              </p>
            )}
          </div>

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
                onClick={togglePlay}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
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
            <div className="p-5 space-y-1.5">
              <h2 className="font-editorial text-xl font-bold text-stone-900 dark:text-stone-100">
                {activeYoutubeEntry.title}
              </h2>
              <p className="text-xs text-stone-500 dark:text-stone-400">
                {activeYoutubeEntry.reciterOrSpeaker} · {activeYoutubeEntry.channel} ·{' '}
                {activeYoutubeEntry.scope}
              </p>
            </div>
          </div>

          <div className="lg:col-span-4 border border-stone-200/90 dark:border-stone-800/90 bg-white/92 dark:bg-[#141917]/92 backdrop-blur-md rounded-xl p-4 space-y-3">
            <div className="pb-2 border-b border-stone-200 dark:border-stone-800">
              <h3 className="text-base font-bold text-stone-900 dark:text-stone-100">
                تلاوات قناة المجد للقرآن الكريم
              </h3>
              <p className="text-xs text-stone-500 dark:text-stone-400">
                صوت خاشع مع عرض الآيات من المصحف الشريف
              </p>
            </div>

            <div className="space-y-2">
              {ALMAJD_YOUTUBE_VIDEOS.map((vid) => {
                const selected = vid.youtubeId === activeVideoId;
                return (
                  <button
                    key={vid.id}
                    type="button"
                    onClick={() => setActiveVideoId(vid.youtubeId)}
                    className={`w-full text-right p-3 rounded-lg border transition-colors ${
                      selected
                        ? 'border-emerald-700 dark:border-emerald-500 bg-emerald-50/80 dark:bg-emerald-950/30'
                        : 'border-stone-200/80 dark:border-stone-800/80 hover:bg-stone-50 dark:hover:bg-stone-900/50'
                    }`}
                  >
                    <p className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                      {vid.reciterOrSpeaker}
                    </p>
                    <p className="text-xs text-stone-600 dark:text-stone-400 mt-0.5 line-clamp-2">
                      {vid.title}
                    </p>
                  </button>
                );
              })}
            </div>

            <a
              href="https://www.youtube.com/playlist?list=PL7itay8SQqIpaLQ-IbwD2y3-NAg4qhuS6"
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
