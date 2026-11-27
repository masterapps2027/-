import { useEffect, useMemo, useState } from 'react';
import { Download, Headphones, Pause, Play, Radio, Search, Star } from 'lucide-react';
import { AudioTrack, ReciterEntry } from '../types';
import { fetchBaqarahReciters } from '../services/quranApi';
import { FEATURED_EGYPTIAN_RECITERS } from '../data/encyclopediaData';

interface ListeningSectionProps {
  currentTrack: AudioTrack | null;
  isPlaying: boolean;
  onPlayTrack: (track: AudioTrack) => void;
  onTogglePlay: () => void;
  onToggleCairoRadio: () => void;
  isCairoRadioActive: boolean;
}

type FilterStyle = 'all' | 'favorites' | 'egyptian' | 'mujawwad' | 'murattal' | 'riwayat';

const FAVORITE_RECITERS_STORAGE_KEY = 'baqarah_fav_reciters_v1';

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
  onPlayTrack,
  onTogglePlay,
  onToggleCairoRadio,
  isCairoRadioActive,
}: ListeningSectionProps) {
  const [reciters, setReciters] = useState<ReciterEntry[]>(FEATURED_EGYPTIAN_RECITERS);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStyle, setFilterStyle] = useState<FilterStyle>('all');
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(FAVORITE_RECITERS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed.map(String);
      }
    } catch {
      // ignore parse errors
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem(FAVORITE_RECITERS_STORAGE_KEY, JSON.stringify(favoriteIds));
    } catch {
      // ignore storage errors
    }
  }, [favoriteIds]);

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

  const favoriteSet = useMemo(() => new Set(favoriteIds), [favoriteIds]);

  const toggleFavorite = (reciterId: number | string) => {
    const key = String(reciterId);
    setFavoriteIds((prev) =>
      prev.includes(key) ? prev.filter((id) => id !== key) : [...prev, key]
    );
  };

  const favoriteReciters = useMemo(
    () => reciters.filter((r) => favoriteSet.has(String(r.id))),
    [reciters, favoriteSet]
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

      if (filterStyle === 'favorites') return favoriteSet.has(String(rec.id));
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
  }, [reciters, search, filterStyle, favoriteSet]);

  const handlePlayMoshaf = (
    reciterName: string,
    moshafName: string,
    surahUrl: string,
    id: string
  ) => {
    if (currentTrack?.id === id) {
      onTogglePlay();
      return;
    }
    onPlayTrack({
      id,
      title: `سورة البقرة · ${reciterName}`,
      subtitle: moshafName,
      url: surahUrl,
      sourceLabel: 'موسوعة قراء سورة البقرة',
      isLive: false,
    });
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
              ? 'إيقاف بث إذاعة القرآن · القاهرة'
              : 'استمع لبث إذاعة القرآن الكريم من القاهرة'}
          </span>
        </button>
      </div>

      {/* Pinned Favorite Reciters Section */}
      {favoriteReciters.length > 0 && (
        <section
          aria-label="قراؤك المفضلون"
          className="border border-amber-700/35 dark:border-amber-500/35 bg-amber-50/75 dark:bg-[#191A14]/90 backdrop-blur-md rounded-xl p-5 sm:p-6 space-y-4"
        >
          <div className="flex items-center justify-between gap-2 border-b border-amber-700/20 dark:border-amber-500/20 pb-3">
            <div>
              <h2 className="font-editorial text-xl font-bold text-stone-900 dark:text-stone-100">
                قراؤك المفضلون لسورة البقرة
              </h2>
              <p className="text-xs text-stone-600 dark:text-stone-400 mt-0.5">
                وصول سريع لقرائك المختارين دون الحاجة للبحث في كل مرة
              </p>
            </div>
            <span className="text-xs font-medium text-amber-900 dark:text-amber-300 tabular-nums">
              {favoriteReciters.length} {favoriteReciters.length === 1 ? 'قارئ' : 'قراء'}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {favoriteReciters.map((reciter) => (
              <div
                key={`fav-${reciter.id}`}
                className="border border-stone-200/90 dark:border-stone-800 rounded-xl p-4 bg-white/90 dark:bg-[#141917]/90 flex flex-col justify-between gap-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-base font-bold text-stone-900 dark:text-stone-100">
                    {reciter.name}
                  </h3>
                  <button
                    type="button"
                    onClick={() => toggleFavorite(reciter.id)}
                    aria-label={`إزالة ${reciter.name} من المفضلة`}
                    title="إزالة من المفضلة"
                    className="p-1.5 rounded-lg text-amber-600 dark:text-amber-400 hover:bg-amber-100/70 dark:hover:bg-amber-950/50 transition-colors shrink-0"
                  >
                    <Star className="w-4 h-4 fill-current" />
                  </button>
                </div>

                <div className="space-y-1.5 pt-2 border-t border-stone-200/70 dark:border-stone-800/70">
                  {reciter.moshaf.slice(0, 3).map((m) => {
                    const trackId = `fav-${reciter.id}-${m.id}`;
                    const active = currentTrack?.id === trackId;
                    return (
                      <div key={m.id} className="flex items-center justify-between gap-2">
                        <span className="text-xs text-stone-700 dark:text-stone-300 truncate">
                          {m.name}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            handlePlayMoshaf(reciter.name, m.name, m.surahUrl, trackId)
                          }
                          className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                            active && isPlaying
                              ? 'bg-emerald-800 text-white'
                              : 'bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 hover:opacity-90'
                          }`}
                        >
                          {active && isPlaying ? 'إيقاف' : 'تشغيل'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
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
              التسجيلات الإذاعية المعتمدة (المجود والمرتل والمعلم والروايات)
            </p>
          </div>
          <span className="text-xs text-stone-500 dark:text-stone-400 tabular-nums">
            {egyptianArchive.length} أئمة وقراء
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {egyptianArchive.slice(0, 4).map((reciter) => {
            const isFav = favoriteSet.has(String(reciter.id));
            return (
              <div
                key={reciter.id}
                className="border border-stone-200/90 dark:border-stone-800/90 bg-white/92 dark:bg-[#141917]/92 backdrop-blur-md rounded-xl p-5 space-y-4"
              >
                <div className="border-b border-stone-200/70 dark:border-stone-800/70 pb-3">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-editorial text-xl font-bold text-stone-900 dark:text-stone-100">
                      {reciter.name}
                    </h3>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs text-emerald-800 dark:text-emerald-400 font-medium">
                        الإذاعة المصرية
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleFavorite(reciter.id)}
                        aria-label={
                          isFav
                            ? `إزالة ${reciter.name} من المفضلة`
                            : `إضافة ${reciter.name} إلى المفضلة`
                        }
                        title={isFav ? 'إزالة من المفضلة' : 'إضافة للمفضلة'}
                        className={`p-1.5 rounded-lg border transition-colors ${
                          isFav
                            ? 'border-amber-600/40 bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400'
                            : 'border-stone-200 dark:border-stone-700 text-stone-400 hover:text-amber-600 dark:hover:text-amber-400'
                        }`}
                      >
                        <Star className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
                      </button>
                    </div>
                  </div>
                  {reciter.eraNote && (
                    <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">
                      {reciter.eraNote}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  {reciter.moshaf.map((m) => {
                    const trackId = `eg-${reciter.id}-${m.id}`;
                    const active = currentTrack?.id === trackId;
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
            );
          })}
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
                  ['favorites', `المفضلة (${favoriteReciters.length})`],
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

        {filteredReciters.length === 0 ? (
          <p className="text-sm text-stone-500 dark:text-stone-400 py-10 text-center">
            {filterStyle === 'favorites'
              ? 'لم تقم بإضافة أي قارئ للمفضلة بعد. اضغط على أيقونة النجمة بجانب أي قارئ لإضافته.'
              : 'لم يتم العثور على قراء مطابقين لبحثك.'}
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {filteredReciters.map((reciter) => {
              const primaryMoshaf = reciter.moshaf[0];
              if (!primaryMoshaf) return null;
              const isFav = favoriteSet.has(String(reciter.id));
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
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => toggleFavorite(reciter.id)}
                          aria-label={
                            isFav
                              ? `إزالة ${reciter.name} من المفضلة`
                              : `إضافة ${reciter.name} إلى المفضلة`
                          }
                          title={isFav ? 'إزالة من المفضلة' : 'إضافة للمفضلة'}
                          className={`p-1.5 rounded-lg transition-colors ${
                            isFav
                              ? 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40'
                              : 'text-stone-400 hover:text-amber-600 dark:hover:text-amber-400'
                          }`}
                        >
                          <Star className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
                        </button>
                        <Headphones className="w-4 h-4 text-stone-400" />
                      </div>
                    </div>
                    <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">
                      {reciter.moshaf.length}{' '}
                      {reciter.moshaf.length === 1 ? 'مصحف متاح' : 'مصاحف متاحة'} · سورة البقرة
                    </p>
                  </div>

                  <div className="space-y-1.5 pt-2 border-t border-stone-200/60 dark:border-stone-800/60">
                    {reciter.moshaf.slice(0, 3).map((m) => {
                      const trackId = `rec-${reciter.id}-${m.id}`;
                      const active = currentTrack?.id === trackId;
                      return (
                        <div key={m.id} className="flex items-center justify-between gap-2">
                          <span className="text-xs text-stone-700 dark:text-stone-300 truncate">
                            {m.name}
                          </span>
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
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
