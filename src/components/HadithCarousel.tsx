import { useEffect, useState } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Clock } from 'lucide-react';
import { HadithIntervalMode } from '../types';
import {
  HADITH_INTERVAL_OPTIONS,
  SURAH_BAQARAH_HADITHS,
} from '../data/encyclopediaData';

const STORAGE_INDEX_KEY = 'baqarah_hadith_index';
const STORAGE_INTERVAL_KEY = 'baqarah_hadith_interval';
const STORAGE_LAST_TS_KEY = 'baqarah_hadith_last_ts';
const STORAGE_COLLAPSED_KEY = 'baqarah_hadith_collapsed';

export function HadithCarousel() {
  const [intervalMode, setIntervalMode] = useState<HadithIntervalMode>(() => {
    const saved = localStorage.getItem(STORAGE_INTERVAL_KEY) as HadithIntervalMode | null;
    if (saved && HADITH_INTERVAL_OPTIONS.some((o) => o.id === saved)) {
      return saved;
    }
    return '15m';
  });

  const [collapsed, setCollapsed] = useState<boolean>(() => {
    return localStorage.getItem(STORAGE_COLLAPSED_KEY) === 'true';
  });

  const [index, setIndex] = useState<number>(() => {
    const saved = Number(localStorage.getItem(STORAGE_INDEX_KEY) || 0);
    return Number.isFinite(saved) && saved >= 0 && saved < SURAH_BAQARAH_HADITHS.length
      ? saved
      : 0;
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_COLLAPSED_KEY, String(collapsed));
  }, [collapsed]);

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
      className="max-w-3xl mx-auto border border-stone-200/55 dark:border-stone-700/50 bg-white/54 dark:bg-[#141917]/50 backdrop-blur-md rounded-xl px-4 py-2.5 sm:px-5 sm:py-3 transition-colors"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-[11px] sm:text-xs text-stone-700 dark:text-stone-300">
          <span className="font-semibold text-emerald-950 dark:text-emerald-300">
            من فضائل سورة البقرة
          </span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums text-stone-600 dark:text-stone-400">
            {index + 1} / {SURAH_BAQARAH_HADITHS.length}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <label className="inline-flex items-center gap-1 text-[11px] text-stone-700 dark:text-stone-300">
            <Clock className="w-3 h-3 text-stone-500 dark:text-stone-400" />
            <select
              aria-label="مؤقت تغيير أحاديث فضائل السورة"
              value={intervalMode}
              onChange={(e) => {
                const mode = e.target.value as HadithIntervalMode;
                setIntervalMode(mode);
                localStorage.setItem(STORAGE_LAST_TS_KEY, String(Date.now()));
              }}
              className="px-2 py-1 text-[11px] rounded-md border border-stone-300/70 dark:border-stone-700/70 bg-white/75 dark:bg-stone-900/75 text-stone-800 dark:text-stone-200"
            >
              {HADITH_INTERVAL_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            onClick={() => setAndPersistIndex(index - 1)}
            aria-label="الحديث السابق"
            className="w-7 h-7 flex items-center justify-center rounded-md border border-stone-300/70 dark:border-stone-700/70 bg-white/60 dark:bg-stone-900/60 text-stone-700 dark:text-stone-300 hover:bg-white/90 dark:hover:bg-stone-800 transition-colors"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setAndPersistIndex(index + 1)}
            aria-label="الحديث التالي"
            className="w-7 h-7 flex items-center justify-center rounded-md border border-stone-300/70 dark:border-stone-700/70 bg-white/60 dark:bg-stone-900/60 text-stone-700 dark:text-stone-300 hover:bg-white/90 dark:hover:bg-stone-800 transition-colors"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? 'توسيع نص الحديث' : 'تصغير إطار الحديث لإظهار الخلفية'}
            title={collapsed ? 'عرض الحديث' : 'تصغير الإطار'}
            className="w-7 h-7 flex items-center justify-center rounded-md border border-stone-300/70 dark:border-stone-700/70 bg-white/60 dark:bg-stone-900/60 text-stone-700 dark:text-stone-300 hover:bg-white/90 dark:hover:bg-stone-800 transition-colors"
          >
            {collapsed ? (
              <ChevronDown className="w-3.5 h-3.5" />
            ) : (
              <ChevronUp className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
      </div>

      {!collapsed && (
        <div
          key={current.id}
          className="mt-2 pt-2 border-t border-stone-300/45 dark:border-stone-700/45 space-y-1 animate-[fadeIn_200ms_ease-out]"
        >
          <p className="font-editorial text-[15px] sm:text-base leading-relaxed text-stone-900 dark:text-stone-100">
            {current.text}
          </p>
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5 text-[11px] text-stone-700 dark:text-stone-300">
            <span className="line-clamp-1">{current.benefit}</span>
            <span className="text-stone-600 dark:text-stone-400 shrink-0">
              {current.narrator} · {current.source}
            </span>
          </div>
        </div>
      )}
    </section>
  );
}
