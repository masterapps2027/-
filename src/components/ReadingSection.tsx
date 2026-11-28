import { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  EyeOff,
  FileText,
  List,
  Search,
  Volume2,
  Square,
} from 'lucide-react';
import { AudioTrack, AyahBookmark, AyahItem, Riwayah } from '../types';
import { fetchSurahBaqarah } from '../services/quranApi';
import {
  AYAH_BY_AYAH_RECITERS,
  BISMILLAH_TEXT,
  SURAH_LANDMARKS,
} from '../data/encyclopediaData';

interface ReadingSectionProps {
  bookmarks: AyahBookmark[];
  jumpTarget: { ayah: number; page: number; nonce: number } | null;
  currentTrack: AudioTrack | null;
  isPlaying: boolean;
  focusMode: boolean;
  onToggleFocusMode: () => void;
  onToggleBookmark: (ayah: AyahItem) => void;
  onOpenBookmarks: () => void;
  onOpenTafsirForAyah: (ayahNumber: number) => void;
  onPlayTrack: (track: AudioTrack) => void;
  onTogglePlay: () => void;
}

const RIWAYAT_LABELS: Record<Riwayah, { title: string; subtitle: string }> = {
  hafs: {
    title: 'رواية حفص عن عاصم',
    subtitle: 'مصحف المدينة المنورة · الرسم العثماني',
  },
  qaloon: {
    title: 'رواية قالون عن نافع',
    subtitle: 'القراءة المدنية · رواية الإمام قالون',
  },
  warsh: {
    title: 'رواية ورش عن نافع',
    subtitle: 'القراءة المدنية · رواية الإمام ورش',
  },
};

function toArabicDigits(num: number): string {
  return num.toString().replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);
}

function normalizeArabicForSearch(text: string): string {
  return text
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه');
}

export function ReadingSection({
  bookmarks,
  jumpTarget,
  currentTrack,
  isPlaying,
  focusMode,
  onToggleFocusMode,
  onToggleBookmark,
  onOpenBookmarks,
  onOpenTafsirForAyah,
  onPlayTrack,
  onTogglePlay,
}: ReadingSectionProps) {
  const [riwayah, setRiwayah] = useState<Riwayah>('hafs');
  const [viewMode, setViewMode] = useState<'page' | 'list'>('page');
  const [currentPage, setCurrentPage] = useState<number>(() => {
    const saved = localStorage.getItem('baqarah_last_page');
    const parsed = saved ? Number(saved) : 2;
    return parsed >= 2 && parsed <= 49 ? parsed : 2;
  });
  const [ayahs, setAyahs] = useState<AyahItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [fontSize, setFontSize] = useState<number>(28);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAyah, setSelectedAyah] = useState<AyahItem | null>(null);
  const [quickReciterId, setQuickReciterId] = useState<string>('husary_murattal');

  useEffect(() => {
    localStorage.setItem('baqarah_last_page', String(currentPage));
  }, [currentPage]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    fetchSurahBaqarah(riwayah)
      .then((data) => {
        if (!active) return;
        setAyahs(data);
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setError('تعذر تحميل نص سورة البقرة حالياً. يرجى التحقق من الاتصال والمحاولة مجدداً.');
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [riwayah, retryCount]);

  useEffect(() => {
    if (riwayah === 'warsh') setQuickReciterId('warsh_abdulbasit');
    else setQuickReciterId('husary_murattal');
  }, [riwayah]);

  useEffect(() => {
    if (!jumpTarget) return;
    setViewMode('page');
    setSearchQuery('');
    setCurrentPage(jumpTarget.page >= 2 && jumpTarget.page <= 49 ? jumpTarget.page : 2);
    const match = ayahs.find((a) => a.numberInSurah === jumpTarget.ayah);
    if (match) setSelectedAyah(match);
  }, [jumpTarget, ayahs]);

  const bookmarkedSet = useMemo(
    () => new Set(bookmarks.map((b) => b.ayah)),
    [bookmarks]
  );

  const filteredAyahs = useMemo(() => {
    const q = searchQuery.trim();
    if (!q) return ayahs;
    const normQ = normalizeArabicForSearch(q);
    const asNum = Number(q);
    return ayahs.filter(
      (a) =>
        (!Number.isNaN(asNum) && asNum === a.numberInSurah) ||
        normalizeArabicForSearch(a.text).includes(normQ)
    );
  }, [ayahs, searchQuery]);

  const pageAyahs = useMemo(() => {
    return ayahs.filter((a) => a.page === currentPage);
  }, [ayahs, currentPage]);

  const currentPageMeta = useMemo(() => {
    const first = pageAyahs[0];
    return {
      juz: first?.juz ?? 1,
      hizb: first ? Math.ceil(first.hizbQuarter / 4) : 1,
    };
  }, [pageAyahs]);

  const handlePlaySingleAyah = (ayah: AyahItem) => {
    const reciter =
      AYAH_BY_AYAH_RECITERS.find((r) => r.id === quickReciterId) ??
      AYAH_BY_AYAH_RECITERS[0];
    const trackId = `single-ayah-${reciter.id}-${ayah.numberInSurah}`;

    if (currentTrack?.id === trackId) {
      onTogglePlay();
      return;
    }

    onPlayTrack({
      id: trackId,
      title: `سورة البقرة · الآية ${toArabicDigits(ayah.numberInSurah)}`,
      subtitle: `${reciter.name} (${reciter.style})`,
      url: reciter.getAyahUrl(ayah.numberInSurah, ayah.globalNumber),
      sourceLabel: 'تلاوة آية من المصحف',
      isLive: false,
    });
  };

  const jumpToAyah = (ayahNum: number, pageNum?: number) => {
    const target = ayahs.find((a) => a.numberInSurah === ayahNum);
    const p = pageNum ?? target?.page ?? 2;
    setCurrentPage(p);
    setViewMode('page');
    setSearchQuery('');
    if (target) setSelectedAyah(target);
  };

  return (
    <div className="space-y-6">
      {/* Section Header & Riwayah Selector */}
      <div className="border border-stone-200/90 dark:border-stone-800/90 bg-white/90 dark:bg-[#141917]/90 backdrop-blur-md rounded-xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h1 className="font-editorial text-2xl sm:text-3xl font-bold text-stone-900 dark:text-stone-100">
              مصحف سورة البقرة — {RIWAYAT_LABELS[riwayah].title}
            </h1>
            <p className="text-sm text-stone-500 dark:text-stone-400 mt-1">
              {RIWAYAT_LABELS[riwayah].subtitle} · ٢٨٦ آية · الصفحات ٢ إلى ٤٩
            </p>
          </div>

          <div
            className="flex flex-wrap items-center gap-1 p-1 bg-stone-100 dark:bg-stone-900 rounded-lg border border-stone-200 dark:border-stone-800"
            role="tablist"
            aria-label="اختيار الرواية"
          >
            {(['hafs', 'qaloon', 'warsh'] as Riwayah[]).map((r) => (
              <button
                key={r}
                type="button"
                role="tab"
                aria-selected={riwayah === r}
                onClick={() => setRiwayah(r)}
                className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  riwayah === r
                    ? 'bg-white dark:bg-[#1F2723] text-emerald-900 dark:text-emerald-300 shadow-sm'
                    : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
                }`}
              >
                {r === 'hafs' ? 'حفص عن عاصم' : r === 'qaloon' ? 'قالون عن نافع' : 'ورش عن نافع'}
              </button>
            ))}
          </div>
        </div>

        {/* Reading Controls Toolbar */}
        <div className="pt-4 border-t border-stone-200/80 dark:border-stone-800/80 flex flex-wrap items-center justify-between gap-3">
          <div className="w-full lg:w-64 relative">
            <Search className="w-4 h-4 text-stone-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث بكلمة أو رقم الآية (مثال: ٢٥٥)"
              className="w-full pr-9 pl-3 py-2 text-sm rounded-lg border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-900/70 text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-emerald-700/40"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1 p-1 bg-stone-100 dark:bg-stone-900 rounded-lg border border-stone-200 dark:border-stone-800">
              <button
                type="button"
                onClick={() => setViewMode('page')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  viewMode === 'page'
                    ? 'bg-white dark:bg-[#1F2723] text-stone-900 dark:text-stone-100 shadow-sm'
                    : 'text-stone-600 dark:text-stone-400'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                صفحات المصحف
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  viewMode === 'list'
                    ? 'bg-white dark:bg-[#1F2723] text-stone-900 dark:text-stone-100 shadow-sm'
                    : 'text-stone-600 dark:text-stone-400'
                }`}
              >
                <List className="w-3.5 h-3.5" />
                سرد الآيات
              </button>
            </div>

            <label className="flex items-center gap-2 text-xs text-stone-600 dark:text-stone-400">
              <span>حجم الخط</span>
              <input
                type="range"
                min={20}
                max={42}
                value={fontSize}
                onChange={(e) => setFontSize(Number(e.target.value))}
                className="w-24 accent-emerald-700"
              />
              <span className="tabular-nums w-6">{fontSize}</span>
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onToggleFocusMode}
              aria-pressed={focusMode}
              title="إخفاء الترويسة وشريط التنقل تلقائياً عند التمرير للأسفل لتقليل التشتت"
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                focusMode
                  ? 'border-emerald-700 bg-emerald-800 text-white hover:bg-emerald-900'
                  : 'border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800'
              }`}
            >
              <EyeOff className="w-3.5 h-3.5" />
              <span>وضع التركيز: {focusMode ? 'مفعل' : 'متوقف'}</span>
            </button>

            <button
              type="button"
              onClick={onOpenBookmarks}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-amber-700/35 dark:border-amber-500/35 bg-amber-50/80 dark:bg-amber-950/30 text-amber-900 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-950/50 transition-colors whitespace-nowrap shrink-0 tabular-nums"
            >
              <Bookmark className="w-3.5 h-3.5" />
              المحفوظة ({toArabicDigits(bookmarks.length)})
            </button>

            <select
              aria-label="الانتقال إلى موضع مشهور"
              onChange={(e) => {
                const val = Number(e.target.value);
                if (val) jumpToAyah(val);
              }}
              value=""
              className="px-3 py-2 text-xs rounded-lg border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 text-stone-800 dark:text-stone-200"
            >
              <option value="" disabled>
                مواضع السورة...
              </option>
              {SURAH_LANDMARKS.map((lm) => (
                <option key={lm.ayah} value={lm.ayah}>
                  {lm.label} (ص {toArabicDigits(lm.page)})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Selected Ayah Action Strip */}
      {selectedAyah && (
        <div className="border border-emerald-700/30 dark:border-emerald-500/30 bg-emerald-50/85 dark:bg-[#13221A]/90 backdrop-blur-md rounded-xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="text-sm text-stone-800 dark:text-stone-200">
            <span className="font-bold text-emerald-900 dark:text-emerald-300">
              الآية {toArabicDigits(selectedAyah.numberInSurah)}
            </span>
            <span className="mx-2 text-stone-400">·</span>
            <span className="text-xs text-stone-600 dark:text-stone-400">
              صفحة {toArabicDigits(selectedAyah.page)} · الجزء {toArabicDigits(selectedAyah.juz)}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="اختيار قارئ الاستماع السريع"
              value={quickReciterId}
              onChange={(e) => setQuickReciterId(e.target.value)}
              className="px-2.5 py-1.5 text-xs rounded-lg border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-800 dark:text-stone-200"
            >
              {AYAH_BY_AYAH_RECITERS.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name} ({r.style})
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => handlePlaySingleAyah(selectedAyah)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-emerald-800 text-white hover:bg-emerald-900 transition-colors whitespace-nowrap shrink-0"
            >
              {currentTrack?.id === `single-ayah-${quickReciterId}-${selectedAyah.numberInSurah}` &&
              isPlaying ? (
                <>
                  <Square className="w-3.5 h-3.5" />
                  إيقاف التلاوة
                </>
              ) : (
                <>
                  <Volume2 className="w-3.5 h-3.5" />
                  استماع للآية
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => onOpenTafsirForAyah(selectedAyah.numberInSurah)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-800 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors whitespace-nowrap shrink-0"
            >
              <FileText className="w-3.5 h-3.5" />
              تفسير الآية
            </button>

            <button
              type="button"
              onClick={() => onToggleBookmark(selectedAyah)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                bookmarkedSet.has(selectedAyah.numberInSurah)
                  ? 'border-amber-700/50 bg-amber-100 dark:bg-amber-950/50 text-amber-900 dark:text-amber-300'
                  : 'border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-800 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" />
              {bookmarkedSet.has(selectedAyah.numberInSurah)
                ? 'محفوظة في المفضلة'
                : 'حفظ في المفضلة'}
            </button>
          </div>
        </div>
      )}

      {/* Main Mushaf Canvas */}
      {loading ? (
        <div className="border border-stone-200 dark:border-stone-800 bg-white/85 dark:bg-[#141917]/85 rounded-xl p-12 text-center space-y-3">
          <div className="w-8 h-8 border-2 border-emerald-700 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm text-stone-600 dark:text-stone-400">
            جارٍ تحميل مصحف سورة البقرة ({RIWAYAT_LABELS[riwayah].title})...
          </p>
        </div>
      ) : error ? (
        <div className="border border-red-200 dark:border-red-900/50 bg-red-50/90 dark:bg-red-950/30 rounded-xl p-8 text-center space-y-3">
          <p className="text-sm text-red-800 dark:text-red-300">{error}</p>
          <button
            type="button"
            onClick={() => setRetryCount((c) => c + 1)}
            className="px-4 py-2 text-xs font-medium rounded-lg bg-red-700 text-white"
          >
            إعادة المحاولة
          </button>
        </div>
      ) : searchQuery.trim() ? (
        <div className="border border-stone-200/90 dark:border-stone-800/90 bg-white/92 dark:bg-[#141917]/92 backdrop-blur-md rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-stone-200 dark:border-stone-800 pb-3">
            <h2 className="text-base font-semibold">
              نتائج البحث ({toArabicDigits(filteredAyahs.length)} آية)
            </h2>
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="text-xs text-emerald-800 dark:text-emerald-400 hover:underline"
            >
              مسح البحث والعودة للمصحف
            </button>
          </div>
          {filteredAyahs.length === 0 ? (
            <p className="text-sm text-stone-500 py-8 text-center">
              لم يتم العثور على آيات مطابقة لبحثك.
            </p>
          ) : (
            <div className="divide-y divide-stone-200/70 dark:divide-stone-800/70">
              {filteredAyahs.map((ayah) => (
                <div
                  key={ayah.numberInSurah}
                  className="py-4 flex flex-col gap-3 hover:bg-stone-50/70 dark:hover:bg-stone-900/40 px-3 rounded-lg transition-colors"
                >
                  <p
                    className="font-quran text-stone-900 dark:text-stone-100 text-right"
                    style={{ fontSize: `${Math.max(22, fontSize - 2)}px` }}
                  >
                    {ayah.text}{' '}
                    <span className="text-emerald-800 dark:text-emerald-400 text-lg">
                      ﴿{toArabicDigits(ayah.numberInSurah)}﴾
                    </span>
                  </p>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-500 dark:text-stone-400">
                    <span>
                      الآية {toArabicDigits(ayah.numberInSurah)} · الصفحة{' '}
                      {toArabicDigits(ayah.page)} · الجزء {toArabicDigits(ayah.juz)}
                    </span>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => jumpToAyah(ayah.numberInSurah, ayah.page)}
                        className="text-emerald-800 dark:text-emerald-400 hover:underline"
                      >
                        عرض في المصحف
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleBookmark(ayah)}
                        className="text-amber-800 dark:text-amber-400 hover:underline"
                      >
                        {bookmarkedSet.has(ayah.numberInSurah) ? 'إزالة العلامة' : 'حفظ'}
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenTafsirForAyah(ayah.numberInSurah)}
                        className="text-stone-700 dark:text-stone-300 hover:underline"
                      >
                        التفسير
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : viewMode === 'page' ? (
        <article className="max-w-4xl mx-auto border border-stone-300/80 dark:border-stone-700/80 bg-[#FDFBF6]/95 dark:bg-[#131815]/95 backdrop-blur-md rounded-xl shadow-sm overflow-hidden">
          <div className="px-6 py-3.5 border-b border-stone-200 dark:border-stone-800 flex items-center justify-between text-xs text-stone-600 dark:text-stone-400 bg-stone-100/60 dark:bg-stone-900/50">
            <span>الجزء {toArabicDigits(currentPageMeta.juz)} · الحزب {toArabicDigits(currentPageMeta.hizb)}</span>
            <span className="font-editorial text-sm font-bold text-stone-900 dark:text-stone-200">
              سورة البقرة
            </span>
            <span className="tabular-nums">صفحة {toArabicDigits(currentPage)} من ٤٩</span>
          </div>

          <div className="px-6 py-8 sm:px-12 sm:py-10">
            {currentPage === 2 && (
              <div className="mb-8 text-center space-y-3 pb-6 border-b border-stone-200/80 dark:border-stone-800/80">
                <div className="inline-block px-8 py-2 border border-stone-300 dark:border-stone-700 rounded-lg bg-stone-50/80 dark:bg-stone-900/60">
                  <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-stone-900 dark:text-stone-100">
                    سُورَةُ الْبَقَرَةِ
                  </h2>
                </div>
                <p className="font-quran text-2xl sm:text-3xl text-emerald-900 dark:text-emerald-300 pt-2">
                  {BISMILLAH_TEXT}
                </p>
              </div>
            )}

            <div
              className="font-quran text-justify text-stone-900 dark:text-stone-100 select-text"
              style={{ fontSize: `${fontSize}px` }}
              dir="rtl"
            >
              {pageAyahs.map((ayah) => {
                const isSelected = selectedAyah?.numberInSurah === ayah.numberInSurah;
                const isPlayingAyah =
                  currentTrack?.id === `single-ayah-${quickReciterId}-${ayah.numberInSurah}` &&
                  isPlaying;
                const isBookmarked = bookmarkedSet.has(ayah.numberInSurah);
                return (
                  <span
                    key={ayah.numberInSurah}
                    onClick={() => setSelectedAyah(ayah)}
                    title="اضغط لاختيار الآية للاستماع أو الحفظ أو التفسير"
                    className={`cursor-pointer rounded px-1 transition-colors ${
                      isPlayingAyah
                        ? 'bg-emerald-200/70 dark:bg-emerald-800/50'
                        : isSelected
                        ? 'bg-amber-200/50 dark:bg-amber-800/40'
                        : isBookmarked
                        ? 'underline decoration-amber-600/70 decoration-2 underline-offset-8'
                        : 'hover:bg-stone-200/50 dark:hover:bg-stone-800/50'
                    }`}
                  >
                    {ayah.text}{' '}
                    <span className="inline-block text-emerald-800 dark:text-emerald-400 font-normal mx-1 select-none">
                      ﴿{toArabicDigits(ayah.numberInSurah)}﴾
                    </span>{' '}
                  </span>
                );
              })}
            </div>
            <p className="mt-6 text-center text-xs text-stone-500 dark:text-stone-400">
              اضغط على أي آية لحفظها في المفضلة أو الاستماع إليها أو عرض تفسيرها
            </p>
          </div>

          <div className="px-6 py-4 border-t border-stone-200 dark:border-stone-800 bg-stone-100/60 dark:bg-stone-900/50 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              disabled={currentPage <= 2}
              onClick={() => setCurrentPage((p) => Math.max(2, p - 1))}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-800 dark:text-stone-200 disabled:opacity-40 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
              الصفحة السابقة
            </button>

            <div className="flex items-center gap-2">
              <label htmlFor="mushaf-page-select" className="text-xs text-stone-500 dark:text-stone-400">
                انتقل إلى صفحة:
              </label>
              <select
                id="mushaf-page-select"
                value={currentPage}
                onChange={(e) => setCurrentPage(Number(e.target.value))}
                className="px-2.5 py-1.5 text-xs rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 tabular-nums"
              >
                {Array.from({ length: 48 }, (_, i) => i + 2).map((p) => (
                  <option key={p} value={p}>
                    صفحة {toArabicDigits(p)}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              disabled={currentPage >= 49}
              onClick={() => setCurrentPage((p) => Math.min(49, p + 1))}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-800 dark:text-stone-200 disabled:opacity-40 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
            >
              الصفحة التالية
              <ChevronLeft className="w-4 h-4" />
            </button>
          </div>
        </article>
      ) : (
        <div className="border border-stone-200/90 dark:border-stone-800/90 bg-white/92 dark:bg-[#141917]/92 backdrop-blur-md rounded-xl p-5 sm:p-8 space-y-2 divide-y divide-stone-200/70 dark:divide-stone-800/70">
          <div className="pb-4 text-center">
            <p className="font-quran text-2xl sm:text-3xl text-emerald-900 dark:text-emerald-300">
              {BISMILLAH_TEXT}
            </p>
          </div>
          {ayahs.map((ayah) => {
            const isPlayingAyah =
              currentTrack?.id === `single-ayah-${quickReciterId}-${ayah.numberInSurah}` &&
              isPlaying;
            const isBookmarked = bookmarkedSet.has(ayah.numberInSurah);
            return (
              <div
                key={ayah.numberInSurah}
                className={`py-5 px-3 rounded-lg transition-colors ${
                  isPlayingAyah ? 'bg-emerald-50 dark:bg-emerald-950/30' : ''
                }`}
              >
                <p
                  className="font-quran text-stone-900 dark:text-stone-100 leading-loose"
                  style={{ fontSize: `${fontSize}px` }}
                >
                  {ayah.text}{' '}
                  <span className="text-emerald-800 dark:text-emerald-400">
                    ﴿{toArabicDigits(ayah.numberInSurah)}﴾
                  </span>
                </p>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-stone-500 dark:text-stone-400">
                  <span>
                    الآية {toArabicDigits(ayah.numberInSurah)} · ص {toArabicDigits(ayah.page)} · ج{' '}
                    {toArabicDigits(ayah.juz)}
                  </span>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => handlePlaySingleAyah(ayah)}
                      className="inline-flex items-center gap-1 text-emerald-800 dark:text-emerald-400 hover:underline"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      {isPlayingAyah ? 'إيقاف' : 'استماع'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenTafsirForAyah(ayah.numberInSurah)}
                      className="inline-flex items-center gap-1 hover:text-stone-900 dark:hover:text-stone-200 hover:underline"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      التفسير
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleBookmark(ayah)}
                      className={`inline-flex items-center gap-1 hover:underline ${
                        isBookmarked
                          ? 'text-amber-700 dark:text-amber-400 font-semibold'
                          : 'hover:text-stone-900 dark:hover:text-stone-200'
                      }`}
                    >
                      <Bookmark className="w-3.5 h-3.5" />
                      {isBookmarked ? 'محفوظة' : 'حفظ'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
