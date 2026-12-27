import { useEffect, useMemo, useState } from 'react';
import {
  Download,
  Headphones,
  ListMusic,
  ListPlus,
  Pause,
  Play,
  Radio,
  Search,
  Shuffle,
  Star,
} from 'lucide-react';
import { AudioTrack, FavoriteReading, ReciterEntry } from '../types';
import { fetchBaqarahReciters } from '../services/quranApi';
import {
  FEATURED_ADDITIONAL_RECITERS,
  FEATURED_EGYPTIAN_RECITERS,
} from '../data/encyclopediaData';

interface ListeningSectionProps {
  currentTrack: AudioTrack | null;
  isPlaying: boolean;
  favoriteReadings: FavoriteReading[];
  playlistsCount: number;
  onToggleFavoriteReading: (reading: FavoriteReading) => void;
  onOpenFavorites: () => void;
  onOpenPlaylists: () => void;
  onAddTrackToPlaylist: (track: AudioTrack) => void;
  onPlayFavoritesQueue: () => void;
  onPlayRandomQueue: (tracks: AudioTrack[], label: string) => void;
  onPlayTrack: (track: AudioTrack) => void;
  onTogglePlay: () => void;
  onToggleCairoRadio: () => void;
  isCairoRadioActive: boolean;
}

type FilterStyle = 'all' | 'egyptian' | 'mujawwad' | 'murattal' | 'riwayat';

function normalizeSearch(s: string): string {
  return s
    .replace(/[\u064B-\u065F]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .toLowerCase();
}

export function ListeningSection({
  currentTrack,
  isPlaying,
  favoriteReadings,
  playlistsCount,
  onToggleFavoriteReading,
  onOpenFavorites,
  onOpenPlaylists,
  onAddTrackToPlaylist,
  onPlayFavoritesQueue,
  onPlayRandomQueue,
  onPlayTrack,
  onTogglePlay,
  onToggleCairoRadio,
  isCairoRadioActive,
}: ListeningSectionProps) {
  const [reciters, setReciters] = useState<ReciterEntry[]>([
    ...FEATURED_EGYPTIAN_RECITERS,
    ...FEATURED_ADDITIONAL_RECITERS,
  ]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStyle, setFilterStyle] = useState<FilterStyle>('all');
  const [randomCount, setRandomCount] = useState<1 | 2 | 3 | 5>(2);
  const [randomPool, setRandomPool] = useState<FilterStyle | 'favorites'>('all');
  const [lastRandomPick, setLastRandomPick] = useState<AudioTrack[]>([]);

  useEffect(() => {
    let mounted = true;
    fetchBaqarahReciters()
      .then((list) => {
        if (!mounted) return;
        setReciters(list);
        setLoading(false);
      })
      .catch(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const favoriteIdsSet = useMemo(
    () => new Set(favoriteReadings.map((f) => f.id)),
    [favoriteReadings]
  );

  const egyptianArchive = useMemo(
    () => reciters.filter((r) => r.isEgyptianRadio),
    [reciters]
  );

  const filteredReciters = useMemo(() => {
    const q = normalizeSearch(search.trim());
    return reciters.filter((rec) => {
      const nameMatch = !q || normalizeSearch(rec.name).includes(q);
      if (!nameMatch) return false;

      if (filterStyle === 'egyptian') return Boolean(rec.isEgyptianRadio);
      if (filterStyle === 'mujawwad') {
        return rec.moshaf.some((m) => m.name.includes('مجود') || m.name.includes('المجود'));
      }
      if (filterStyle === 'murattal') {
        return rec.moshaf.some((m) => m.name.includes('مرتل') || m.name.includes('المرتل'));
      }
      if (filterStyle === 'riwayat') {
        return rec.moshaf.some(
          (m) =>
            m.name.includes('ورش') ||
            m.name.includes('قالون') ||
            m.name.includes('الدوري') ||
            m.name.includes('شعبة')
        );
      }
      return true;
    });
  }, [reciters, search, filterStyle]);

  const handlePlayMoshaf = (
    reciterName: string,
    moshafName: string,
    surahUrl: string,
    trackId: string
  ) => {
    if (currentTrack?.id === trackId) {
      onTogglePlay();
      return;
    }
    onPlayTrack({
      id: trackId,
      title: `سورة البقرة · ${reciterName}`,
      subtitle: moshafName,
      url: surahUrl,
      sourceLabel: 'موسوعة قراء سورة البقرة',
      isLive: false,
    });
  };

  const buildRandomBaqarahQueue = (
    count: number,
    pool: FilterStyle | 'favorites'
  ): AudioTrack[] => {
    const candidates: Array<{ key: string; track: AudioTrack }> = [];

    if (pool === 'favorites' && favoriteReadings.length > 0) {
      for (const fav of favoriteReadings) {
        candidates.push({
          key: fav.reciterName,
          track: {
            id: `rand-fav-${fav.id}-${Date.now()}`,
            title: `سورة البقرة · ${fav.reciterName}`,
            subtitle: fav.moshafName,
            url: fav.surahUrl,
            sourceLabel: 'تشغيل عشوائي من المفضلة',
            isLive: false,
          },
        });
      }
    } else {
      for (const rec of reciters) {
        if (pool === 'egyptian' && !rec.isEgyptianRadio) continue;

        const matchingMoshafs = rec.moshaf.filter((m) => {
          if (pool === 'mujawwad') return m.name.includes('مجود') || m.name.includes('المجود');
          if (pool === 'murattal') return m.name.includes('مرتل') || m.name.includes('المرتل');
          if (pool === 'riwayat') {
            return (
              m.name.includes('ورش') ||
              m.name.includes('قالون') ||
              m.name.includes('الدوري') ||
              m.name.includes('شعبة')
            );
          }
          return true;
        });

        if (matchingMoshafs.length === 0) continue;
        const chosenMoshaf =
          matchingMoshafs[Math.floor(Math.random() * matchingMoshafs.length)];
        candidates.push({
          key: String(rec.id),
          track: {
            id: `rand-${rec.id}-${chosenMoshaf.id}-${Date.now()}`,
            title: `سورة البقرة · ${rec.name}`,
            subtitle: chosenMoshaf.name,
            url: chosenMoshaf.surahUrl,
            sourceLabel: 'تشغيل عشوائي لسورة البقرة',
            isLive: false,
          },
        });
      }
    }

    // Fisher-Yates shuffle ensuring distinct reciters
    for (let i = candidates.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
    }

    const picked: AudioTrack[] = [];
    const usedKeys = new Set<string>();
    for (const c of candidates) {
      if (picked.length >= count) break;
      if (usedKeys.has(c.key)) continue;
      usedKeys.add(c.key);
      picked.push(c.track);
    }

    return picked;
  };

  const handleStartRandom = () => {
    const picked = buildRandomBaqarahQueue(randomCount, randomPool);
    if (picked.length === 0) return;
    setLastRandomPick(picked);
    const label =
      picked.length === 1
        ? 'اختيار عشوائي (تلاوة واحدة)'
        : picked.length === 2
        ? 'اختيار عشوائي (تلاوتان)'
        : `اختيار عشوائي (${picked.length} تلاوات)`;
    onPlayRandomQueue(picked, label);
  };

  return (
    <div className="space-y-8">
      {/* Header & Cairo Live Radio Strip */}
      <div className="border border-stone-200/90 dark:border-stone-800/90 bg-white/90 dark:bg-[#141917]/90 backdrop-blur-md rounded-xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div>
          <h1 className="font-editorial text-2xl sm:text-3xl font-bold text-stone-900 dark:text-stone-100">
            موسوعة تلاوات سورة البقرة
          </h1>
          <p className="text-sm text-stone-600 dark:text-stone-400 mt-1">
            تسجيلات الإذاعة المصرية الخالدة للمنشاوي والحصري وعبد الباسط والبنا، وموسوعة شاملة لأكثر من ٢٠٠ قارئ لسورة البقرة كاملة
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenFavorites}
            className="inline-flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium border border-amber-700/35 dark:border-amber-500/35 bg-amber-50/80 dark:bg-amber-950/30 text-amber-900 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-950/50 transition-colors whitespace-nowrap shrink-0 tabular-nums"
          >
            <Star className="w-4 h-4 fill-current" />
            <span>قائمة المفضلة ({favoriteReadings.length})</span>
          </button>

          <button
            type="button"
            onClick={onOpenPlaylists}
            className="inline-flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium border border-emerald-700/35 dark:border-emerald-500/35 bg-emerald-50/80 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-950/50 transition-colors whitespace-nowrap shrink-0 tabular-nums"
          >
            <ListMusic className="w-4 h-4" />
            <span>قوائم التشغيل ({playlistsCount})</span>
          </button>

          <button
            type="button"
            onClick={onToggleCairoRadio}
            className={`inline-flex items-center justify-center gap-2.5 px-5 py-3 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap shrink-0 border ${
              isCairoRadioActive && isPlaying
                ? 'bg-emerald-800 text-white border-emerald-700 hover:bg-emerald-900'
                : 'bg-stone-100 dark:bg-stone-900 text-stone-900 dark:text-stone-100 border-stone-300 dark:border-stone-700 hover:bg-stone-200/80 dark:hover:bg-stone-800'
            }`}
          >
            <Radio className="w-4 h-4" />
            <span>
              {isCairoRadioActive && isPlaying
                ? 'إيقاف إذاعة القاهرة'
                : 'إذاعة القرآن الكريم · القاهرة'}
            </span>
          </button>
        </div>
      </div>

      {/* Random Surah Al-Baqarah Auto-Queue Card */}
      <section
        aria-label="التشغيل العشوائي لسورة البقرة"
        className="border border-emerald-700/35 dark:border-emerald-500/35 bg-emerald-50/70 dark:bg-[#111A15]/90 backdrop-blur-md rounded-xl p-5 sm:p-6 space-y-4"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-800 text-white flex items-center justify-center shrink-0">
              <Shuffle className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-editorial text-xl font-bold text-stone-900 dark:text-stone-100">
                تشغيل عشوائي لسورة البقرة
              </h2>
              <p className="text-xs text-stone-600 dark:text-stone-400 mt-0.5 leading-relaxed">
                اختر عدد مرات التشغيل العشوائي؛ وعند انتهاء التلاوة الأولى سينتقل المشغل تلقائياً لقارئ آخر مختلف
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Count Selector: 1, 2, 3, 5 */}
            <div
              role="group"
              aria-label="عدد مرات التشغيل العشوائي"
              className="flex items-center gap-1 p-1 bg-white/90 dark:bg-stone-900 rounded-lg border border-stone-200 dark:border-stone-700"
            >
              {(
                [
                  [1, 'مرة'],
                  [2, 'مرتان'],
                  [3, '٣ مرات'],
                  [5, '٥ مرات'],
                ] as Array<[1 | 2 | 3 | 5, string]>
              ).map(([val, label]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setRandomCount(val)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    randomCount === val
                      ? 'bg-emerald-800 text-white shadow-sm'
                      : 'text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <select
              aria-label="نطاق القراء للاختيار العشوائي"
              value={randomPool}
              onChange={(e) => setRandomPool(e.target.value as FilterStyle | 'favorites')}
              className="px-3 py-2 text-xs font-medium rounded-lg border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-800 dark:text-stone-200"
            >
              <option value="all">جميع القراء ({reciters.length})</option>
              <option value="egyptian">عمالقة الإذاعة المصرية</option>
              <option value="murattal">المصاحف المرتلة</option>
              <option value="mujawwad">المصاحف المجودة</option>
              <option value="riwayat">ورش وقالون والروايات</option>
              {favoriteReadings.length > 0 && (
                <option value="favorites">المفضلة فقط ({favoriteReadings.length})</option>
              )}
            </select>

            <button
              type="button"
              onClick={handleStartRandom}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-800 hover:bg-emerald-900 text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <Shuffle className="w-4 h-4" />
              <span>{lastRandomPick.length > 0 ? 'اختيار عشوائي جديد' : 'تشغيل عشوائي الآن'}</span>
            </button>
          </div>
        </div>

        {lastRandomPick.length > 0 && (
          <div className="pt-3 border-t border-emerald-700/20 dark:border-emerald-500/20 flex flex-wrap items-center gap-2 text-xs">
            <span className="font-semibold text-emerald-900 dark:text-emerald-300 shrink-0">
              الترتيب المختار:
            </span>
            {lastRandomPick.map((tr, idx) => (
              <span
                key={tr.id}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/85 dark:bg-[#141917] border border-emerald-700/20 dark:border-emerald-500/25 text-stone-800 dark:text-stone-200"
              >
                <span className="font-bold text-emerald-800 dark:text-emerald-400 tabular-nums">
                  {idx + 1}.
                </span>
                <span>{tr.title.replace('سورة البقرة · ', '')}</span>
              </span>
            ))}
          </div>
        )}
      </section>

      {/* Pinned Favorite Individual Readings Shelf */}
      {favoriteReadings.length > 0 && (
        <section
          aria-label="التلاوات المفضلة"
          className="border border-amber-700/35 dark:border-amber-500/35 bg-amber-50/75 dark:bg-[#191A14]/90 backdrop-blur-md rounded-xl p-5 sm:p-6 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-700/20 dark:border-amber-500/20 pb-3">
            <div>
              <h2 className="font-editorial text-xl font-bold text-stone-900 dark:text-stone-100">
                تلاواتك المفضلة
              </h2>
              <p className="text-xs text-stone-600 dark:text-stone-400 mt-0.5">
                التلاوات المحددة التي اخترتها للوصول والتشغيل المباشر بضغطة واحدة
              </p>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="text-xs font-medium text-amber-900 dark:text-amber-300 tabular-nums">
                {favoriteReadings.length} {favoriteReadings.length === 1 ? 'تلاوة' : 'تلاوات'}
              </span>
              {favoriteReadings.length > 1 && (
                <button
                  type="button"
                  onClick={onPlayFavoritesQueue}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-emerald-800 text-white hover:bg-emerald-900 transition-colors whitespace-nowrap shrink-0"
                >
                  <Play className="w-3.5 h-3.5" />
                  تشغيل الكل كقائمة
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {favoriteReadings.map((item) => {
              const trackId = `fav-reading-${item.id}`;
              const active = currentTrack?.id === trackId;
              return (
                <div
                  key={item.id}
                  className={`flex items-center justify-between gap-3 px-4 py-3 rounded-xl border transition-colors ${
                    active
                      ? 'border-emerald-700/50 dark:border-emerald-500/50 bg-emerald-50/90 dark:bg-emerald-950/35'
                      : 'border-stone-200/90 dark:border-stone-800 bg-white/90 dark:bg-[#141917]/90'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-stone-900 dark:text-stone-100 truncate">
                      {item.reciterName}
                    </p>
                    <p className="text-xs text-stone-600 dark:text-stone-400 truncate">
                      {item.moshafName}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        onAddTrackToPlaylist({
                          id: `pl-${item.id}`,
                          title: `سورة البقرة · ${item.reciterName}`,
                          subtitle: item.moshafName,
                          url: item.surahUrl,
                          sourceLabel: 'موسوعة قراء سورة البقرة',
                          isLive: false,
                        })
                      }
                      aria-label={`إضافة ${item.moshafName} إلى قائمة تشغيل`}
                      title="إضافة لقائمة تشغيل"
                      className="p-2 rounded-lg text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
                    >
                      <ListPlus className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleFavoriteReading(item)}
                      aria-label={`إزالة ${item.moshafName} من المفضلة`}
                      title="إزالة من المفضلة"
                      className="p-2 rounded-lg text-amber-600 dark:text-amber-400 hover:bg-amber-100/80 dark:hover:bg-amber-950/50 transition-colors"
                    >
                      <Star className="w-4 h-4 fill-current" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handlePlayMoshaf(
                          item.reciterName,
                          item.moshafName,
                          item.surahUrl,
                          trackId
                        )
                      }
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        active && isPlaying
                          ? 'bg-emerald-800 text-white'
                          : 'bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 hover:opacity-90'
                      }`}
                    >
                      {active && isPlaying ? (
                        <>
                          <Pause className="w-3.5 h-3.5" />
                          إيقاف
                        </>
                      ) : (
                        <>
                          <Play className="w-3.5 h-3.5" />
                          تشغيل
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Curated Egyptian Radio Archive (Al-Minshawi, Al-Husary, Abdulbasit, Al-Banna) */}
      <section aria-label="تسجيلات الإذاعة المصرية الخالدة" className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="font-editorial text-xl sm:text-2xl font-bold text-stone-900 dark:text-stone-100">
              عمالقة الإذاعة المصرية — تسجيلات سورة البقرة كاملة
            </h2>
            <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
              اضغط على النجمة بجانب أي تسجيل لإضافة تلك القراءة بعينها إلى المفضلة
            </p>
          </div>
          <span className="text-xs text-stone-500 dark:text-stone-400 tabular-nums">
            {egyptianArchive.length} أئمة وقراء
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {egyptianArchive.slice(0, 4).map((reciter) => (
            <div
              key={reciter.id}
              className="border border-stone-200/90 dark:border-stone-800/90 bg-white/92 dark:bg-[#141917]/92 backdrop-blur-md rounded-xl p-5 space-y-4"
            >
              <div className="border-b border-stone-200/70 dark:border-stone-800/70 pb-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-editorial text-xl font-bold text-stone-900 dark:text-stone-100">
                    {reciter.name}
                  </h3>
                  <span className="text-xs text-emerald-800 dark:text-emerald-400 font-medium">
                    الإذاعة المصرية
                  </span>
                </div>
                {reciter.eraNote && (
                  <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">
                    {reciter.eraNote}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                {reciter.moshaf.map((m) => {
                  const readingId = `${reciter.id}-${m.id}`;
                  const trackId = `eg-${readingId}`;
                  const active = currentTrack?.id === trackId;
                  const isFav = favoriteIdsSet.has(readingId);
                  return (
                    <div
                      key={m.id}
                      className={`flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg border transition-colors ${
                        active
                          ? 'border-emerald-700/50 dark:border-emerald-500/50 bg-emerald-50/80 dark:bg-emerald-950/30'
                          : 'border-stone-200/70 dark:border-stone-800/70 hover:bg-stone-50 dark:hover:bg-stone-900/50'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-stone-900 dark:text-stone-100 truncate">
                          {m.name}
                        </p>
                        <p className="text-xs text-stone-500 dark:text-stone-400">
                          {m.riwayahTag} · سورة البقرة كاملة
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            onAddTrackToPlaylist({
                              id: `pl-${readingId}`,
                              title: `سورة البقرة · ${reciter.name}`,
                              subtitle: m.name,
                              url: m.surahUrl,
                              sourceLabel: 'موسوعة قراء سورة البقرة',
                              isLive: false,
                            })
                          }
                          aria-label={`إضافة ${m.name} إلى قائمة تشغيل`}
                          title="إضافة لقائمة تشغيل"
                          className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg border border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-300 hover:text-emerald-800 dark:hover:text-emerald-400 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
                        >
                          <ListPlus className="w-4 h-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            onToggleFavoriteReading({
                              id: readingId,
                              reciterName: reciter.name,
                              moshafName: m.name,
                              riwayahTag: m.riwayahTag,
                              surahUrl: m.surahUrl,
                            })
                          }
                          aria-label={
                            isFav
                              ? `إزالة ${m.name} من المفضلة`
                              : `إضافة ${m.name} إلى المفضلة`
                          }
                          title={isFav ? 'إزالة التلاوة من المفضلة' : 'إضافة التلاوة للمفضلة'}
                          className={`min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg border transition-colors ${
                            isFav
                              ? 'border-amber-600/40 bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400'
                              : 'border-stone-200 dark:border-stone-700 text-stone-400 hover:text-amber-600 dark:hover:text-amber-400'
                          }`}
                        >
                          <Star className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
                        </button>

                        <a
                          href={m.surahUrl}
                          download={`Al-Baqarah-${reciter.name}.mp3`}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`تحميل تلاوة ${reciter.name}`}
                          className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg border border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
                        >
                          <Download className="w-4 h-4" />
                        </a>

                        <button
                          type="button"
                          onClick={() =>
                            handlePlayMoshaf(reciter.name, m.name, m.surahUrl, trackId)
                          }
                          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                            active && isPlaying
                              ? 'bg-emerald-800 text-white'
                              : 'bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 hover:opacity-90'
                          }`}
                        >
                          {active && isPlaying ? (
                            <>
                              <Pause className="w-3.5 h-3.5" />
                              إيقاف
                            </>
                          ) : (
                            <>
                              <Play className="w-3.5 h-3.5" />
                              تشغيل
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Complete Reciters Directory for Surah Al-Baqarah */}
      <section
        aria-label="الموسوعة الكاملة لقراء سورة البقرة"
        className="border border-stone-200/90 dark:border-stone-800/90 bg-white/92 dark:bg-[#141917]/92 backdrop-blur-md rounded-xl p-5 sm:p-6 space-y-5"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-stone-200 dark:border-stone-800 pb-4">
          <div>
            <h2 className="font-editorial text-xl sm:text-2xl font-bold text-stone-900 dark:text-stone-100">
              الموسوعة الشاملة لقراء سورة البقرة
            </h2>
            <p className="text-xs text-stone-500 dark:text-stone-400 mt-1 tabular-nums">
              {loading
                ? 'جارٍ جلب فهرس القراء الكامل...'
                : `${filteredReciters.length} قارئ متاح لسورة البقرة (٠٠٢)`}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-stone-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="ابحث باسم القارئ..."
                className="w-full sm:w-64 pr-9 pl-3 py-2 text-sm rounded-lg border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-900/70 text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-emerald-700/40"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1 p-1 bg-stone-100 dark:bg-stone-900 rounded-lg border border-stone-200 dark:border-stone-800">
              {(
                [
                  ['all', 'الكل'],
                  ['egyptian', 'الإذاعة المصرية'],
                  ['mujawwad', 'المجود'],
                  ['murattal', 'المرتل'],
                  ['riwayat', 'ورش وقالون'],
                ] as Array<[FilterStyle, string]>
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setFilterStyle(key)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    filterStyle === key
                      ? 'bg-white dark:bg-[#1F2723] text-emerald-900 dark:text-emerald-300 shadow-sm'
                      : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {filteredReciters.map((reciter) => {
            const primaryMoshaf = reciter.moshaf[0];
            if (!primaryMoshaf) return null;
            return (
              <div
                key={reciter.id}
                className="border border-stone-200/80 dark:border-stone-800/80 rounded-xl p-4 flex flex-col justify-between gap-3 bg-stone-50/40 dark:bg-stone-900/30"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-base font-bold text-stone-900 dark:text-stone-100">
                      {reciter.name}
                    </h3>
                    <Headphones className="w-4 h-4 text-stone-400 shrink-0 mt-1" />
                  </div>
                  <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">
                    {reciter.moshaf.length}{' '}
                    {reciter.moshaf.length === 1 ? 'مصحف متاح' : 'مصاحف متاحة'} · سورة البقرة
                  </p>
                </div>

                <div className="space-y-1.5 pt-2 border-t border-stone-200/60 dark:border-stone-800/60">
                  {reciter.moshaf.map((m) => {
                    const readingId = `${reciter.id}-${m.id}`;
                    const trackId = `rec-${readingId}`;
                    const active = currentTrack?.id === trackId;
                    const isFav = favoriteIdsSet.has(readingId);
                    return (
                      <div key={m.id} className="flex items-center justify-between gap-2">
                        <span className="text-xs text-stone-700 dark:text-stone-300 truncate flex-1">
                          {m.name}
                        </span>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() =>
                              onAddTrackToPlaylist({
                                id: `pl-${readingId}`,
                                title: `سورة البقرة · ${reciter.name}`,
                                subtitle: m.name,
                                url: m.surahUrl,
                                sourceLabel: 'موسوعة قراء سورة البقرة',
                                isLive: false,
                              })
                            }
                            aria-label={`إضافة ${m.name} إلى قائمة تشغيل`}
                            title="إضافة لقائمة تشغيل"
                            className="p-1.5 rounded-md text-stone-500 dark:text-stone-400 hover:text-emerald-800 dark:hover:text-emerald-400 hover:bg-stone-200/60 dark:hover:bg-stone-800 transition-colors"
                          >
                            <ListPlus className="w-3.5 h-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              onToggleFavoriteReading({
                                id: readingId,
                                reciterName: reciter.name,
                                moshafName: m.name,
                                riwayahTag: m.riwayahTag,
                                surahUrl: m.surahUrl,
                              })
                            }
                            aria-label={
                              isFav
                                ? `إزالة ${m.name} من المفضلة`
                                : `إضافة ${m.name} إلى المفضلة`
                            }
                            title={isFav ? 'إزالة من المفضلة' : 'إضافة للمفضلة'}
                            className={`p-1.5 rounded-md transition-colors ${
                              isFav
                                ? 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40'
                                : 'text-stone-400 hover:text-amber-600 dark:hover:text-amber-400'
                            }`}
                          >
                            <Star className={`w-3.5 h-3.5 ${isFav ? 'fill-current' : ''}`} />
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              handlePlayMoshaf(reciter.name, m.name, m.surahUrl, trackId)
                            }
                            className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                              active && isPlaying
                                ? 'bg-emerald-800 text-white'
                                : 'border border-stone-300 dark:border-stone-700 text-stone-800 dark:text-stone-200 hover:bg-stone-200/70 dark:hover:bg-stone-800'
                            }`}
                          >
                            {active && isPlaying ? 'إيقاف' : 'استماع'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
