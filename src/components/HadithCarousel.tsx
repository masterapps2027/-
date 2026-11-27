import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Clock } from 'lucide-react';
import { HadithIntervalMode } from '../types';
import {
  HADITH_INTERVAL_OPTIONS,
  SURAH_BAQARAH_HADITHS,
} from '../data/encyclopediaData';

const STORAGE_INDEX_KEY = 'baqarah_hadith_index';
const STORAGE_INTERVAL_KEY = 'baqarah_hadith_interval';
const STORAGE_LAST_TS_KEY = 'baqarah_hadith_last_ts';

export function HadithCarousel() {
  const [intervalMode, setIntervalMode] = useState<HadithIntervalMode>(() => {
    const saved = localStorage.getItem(STORAGE_INTERVAL_KEY) as HadithIntervalMode | null;
    if (saved && HADITH_INTERVAL_OPTIONS.some((o) => o.id === saved)) {
      return saved;
    }
    return '15m';
  });

  const [index, setIndex] = useState<number>(() => {
    const saved = Number(localStorage.getItem(STORAGE_INDEX_KEY) || 0);
    return Number.isFinite(saved) && saved >= 0 && saved < SURAH_BAQARAH_HADITHS.length
      ? saved
      : 0;
  });

  // Check on mount and every 15s whether the configured rotation interval has elapsed
  useEffect(() => {
    localStorage.setItem(STORAGE_INTERVAL_KEY, intervalMode);
    const option = HADITH_INTERVAL_OPTIONS.find((o) => o.id === intervalMode);
    if (!option?.ms) return;

    const checkAndRotate = () => {
      const lastTs = Number(localStorage.getItem(STORAGE_LAST_TS_KEY) || 0);
      const now = Date.now();
      if (!lastTs) {
        localStorage.setItem(STORAGE_LAST_TS_KEY, String(now));
        return;
      }
      if (now - lastTs >= option.ms!) {
        setIndex((prev) => {
          const next = (prev + 1) % SURAH_BAQARAH_HADITHS.length;
          localStorage.setItem(STORAGE_INDEX_KEY, String(next));
          return next;
        });
        localStorage.setItem(STORAGE_LAST_TS_KEY, String(now));
      }
    };

    checkAndRotate();
    const timer = window.setInterval(checkAndRotate, 15000);
    return () => window.clearInterval(timer);
  }, [intervalMode]);

  const setAndPersistIndex = (nextIdx: number) => {
    const normalized =
      ((nextIdx % SURAH_BAQARAH_HADITHS.length) + SURAH_BAQARAH_HADITHS.length) %
      SURAH_BAQARAH_HADITHS.length;
    setIndex(normalized);
    localStorage.setItem(STORAGE_INDEX_KEY, String(normalized));
    localStorage.setItem(STORAGE_LAST_TS_KEY, String(Date.now()));
  };

  const current = SURAH_BAQARAH_HADITHS[index];

  return (
    <section
      aria-label="أحاديث في فضائل سورة البقرة"
      className="relative border border-stone-200/65 dark:border-stone-700/55 bg-white/62 dark:bg-[#141917]/58 backdrop-blur-md rounded-xl px-5 py-5 sm:px-8 sm:py-6 transition-colors"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b border-stone-300/50 dark:border-stone-700/50">
        <div className="flex items-center gap-2 text-xs text-stone-600 dark:text-stone-400">
          <span className="font-semibold text-emerald-900 dark:text-emerald-400">
            من فضائل سورة البقرة
          </span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">
            حديث {index + 1} من {SURAH_BAQARAH_HADITHS.length}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Rotation Interval Selector */}
          <label className="inline-flex items-center gap-1.5 text-xs text-stone-600 dark:text-stone-400">
            <Clock className="w-3.5 h-3.5 text-stone-500 dark:text-stone-400" />
            <span className="hidden sm:inline">التبديل:</span>
            <select
              aria-label="مؤقت تغيير أحاديث فضائل السورة"
              value={intervalMode}
              onChange={(e) => {
                const mode = e.target.value as HadithIntervalMode;
                setIntervalMode(mode);
                localStorage.setItem(STORAGE_LAST_TS_KEY, String(Date.now()));
              }}
              className="px-2.5 py-1.5 text-xs rounded-lg border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 text-stone-800 dark:text-stone-200"
            >
              {HADITH_INTERVAL_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setAndPersistIndex(index - 1)}
              aria-label="الحديث السابق"
              className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg border border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setAndPersistIndex(index + 1)}
              aria-label="الحديث التالي"
              className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg border border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <div key={current.id} className="pt-4 space-y-2.5 animate-[fadeIn_200ms_ease-out]">
        <p className="font-editorial text-xl sm:text-2xl leading-relaxed text-stone-900 dark:text-stone-100">
          {current.text}
        </p>
        <p className="text-sm text-stone-600 dark:text-stone-300 leading-relaxed">
          {current.benefit}
        </p>
        <div className="pt-1 flex flex-wrap items-center gap-2 text-xs text-stone-500 dark:text-stone-400">
          <span>راوي الحديث: {current.narrator}</span>
          <span aria-hidden="true">·</span>
          <span>المصدر: {current.source}</span>
        </div>
      </div>
    </section>
  );
}
