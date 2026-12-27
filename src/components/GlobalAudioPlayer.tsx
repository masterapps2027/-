import {
  Pause,
  Play,
  Radio,
  RotateCcw,
  RotateCw,
  SkipBack,
  SkipForward,
  Timer,
  Volume2,
  X,
} from 'lucide-react';
import { ActiveAudioQueue, AudioTrack } from '../types';

interface GlobalAudioPlayerProps {
  track: AudioTrack | null;
  activeQueue?: ActiveAudioQueue | null;
  isPlaying: boolean;
  isLoading: boolean;
  currentTime: number;
  duration: number;
  playbackRate: number;
  audioError: string | null;
  sleepSecondsLeft: number | null;
  sleepNotice: string | null;
  onSetSleepMinutes: (minutes: number | null) => void;
  onTogglePlay: () => void;
  onPrevTrack?: () => void;
  onNextTrack?: () => void;
  onSeek: (time: number) => void;
  onChangeRate: (rate: number) => void;
  onClose: () => void;
  onTryFallbackRadio?: () => void;
}

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec <= 0) return '00:00';
  const hrs = Math.floor(sec / 3600);
  const mins = Math.floor((sec % 3600) / 60);
  const secs = Math.floor(sec % 60);
  const pad = (n: number) => String(n).padStart(2, '0');
  return hrs > 0 ? `${hrs}:${pad(mins)}:${pad(secs)}` : `${pad(mins)}:${pad(secs)}`;
}

export function GlobalAudioPlayer({
  track,
  activeQueue,
  isPlaying,
  isLoading,
  currentTime,
  duration,
  playbackRate,
  audioError,
  sleepSecondsLeft,
  sleepNotice,
  onSetSleepMinutes,
  onTogglePlay,
  onPrevTrack,
  onNextTrack,
  onSeek,
  onChangeRate,
  onClose,
  onTryFallbackRadio,
}: GlobalAudioPlayerProps) {
  if (!track) return null;

  return (
    <div
      className="fixed bottom-0 inset-x-0 z-40 border-t border-stone-200 dark:border-stone-800 bg-white/95 dark:bg-[#111613]/95 backdrop-blur-lg shadow-lg"
      role="region"
      aria-label="مشغل الصوت"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-col lg:flex-row items-center justify-between gap-3">
        {/* Track Info */}
        <div className="flex items-center gap-3 min-w-0 w-full lg:w-72">
          <div className="w-10 h-10 rounded-lg bg-emerald-900/10 dark:bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 flex items-center justify-center shrink-0">
            {track.isLive ? <Radio className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <p className="text-sm font-bold text-stone-900 dark:text-stone-100 truncate">
                {track.title}
              </p>
              {track.isLive && (
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-400 shrink-0">
                  {isPlaying && (
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400 animate-pulse" />
                  )}
                  مباشر
                </span>
              )}
            </div>
            <p className="text-xs text-stone-500 dark:text-stone-400 truncate">
              {audioError ||
                sleepNotice ||
                (activeQueue
                  ? activeQueue.isRandom
                    ? `${activeQueue.playlistName} (${activeQueue.currentIndex + 1}/${activeQueue.tracks.length}) · ${track.subtitle}`
                    : `قائمة: ${activeQueue.playlistName} (${activeQueue.currentIndex + 1}/${activeQueue.tracks.length}) · ${track.subtitle}`
                  : track.subtitle)}
            </p>
          </div>
        </div>

        {/* Transport & Scrubber */}
        <div className="flex items-center gap-2 w-full lg:flex-1 lg:max-w-xl">
          {activeQueue && onPrevTrack && (
            <button
              type="button"
              disabled={activeQueue.currentIndex <= 0}
              onClick={onPrevTrack}
              aria-label="المقطع السابق في القائمة"
              title="المقطع السابق"
              className="p-2 rounded-lg text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 disabled:opacity-35"
            >
              <SkipForward className="w-4 h-4" />
            </button>
          )}

          {!track.isLive && (
            <button
              type="button"
              onClick={() => onSeek(Math.max(0, currentTime - 15))}
              aria-label="تقديم 15 ثانية للخلف"
              className="p-2 rounded-lg text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800"
            >
              <RotateCw className="w-4 h-4" />
            </button>
          )}

          <button
            type="button"
            onClick={onTogglePlay}
            aria-label={isPlaying ? 'إيقاف مؤقت' : 'تشغيل'}
            className="min-w-[40px] min-h-[40px] rounded-lg bg-emerald-800 hover:bg-emerald-900 text-white flex items-center justify-center shrink-0 transition-colors"
          >
            {isLoading ? (
              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : isPlaying ? (
              <Pause className="w-4 h-4" />
            ) : (
              <Play className="w-4 h-4" />
            )}
          </button>

          {!track.isLive && (
            <button
              type="button"
              onClick={() => onSeek(Math.min(duration || 0, currentTime + 15))}
              aria-label="تقديم 15 ثانية للأمام"
              className="p-2 rounded-lg text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          )}

          {activeQueue && onNextTrack && (
            <button
              type="button"
              disabled={activeQueue.currentIndex >= activeQueue.tracks.length - 1}
              onClick={onNextTrack}
              aria-label="المقطع التالي في القائمة"
              title="المقطع التالي"
              className="p-2 rounded-lg text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 disabled:opacity-35"
            >
              <SkipBack className="w-4 h-4" />
            </button>
          )}

          {track.isLive ? (
            <div className="flex-1 flex items-center justify-between gap-2 text-xs text-stone-600 dark:text-stone-400">
              <span>بث إذاعة القرآن الكريم من القاهرة</span>
              {onTryFallbackRadio && (
                <button
                  type="button"
                  onClick={onTryFallbackRadio}
                  className="text-emerald-800 dark:text-emerald-400 hover:underline whitespace-nowrap shrink-0"
                >
                  تبديل الخادم
                </button>
              )}
            </div>
          ) : (
            <div className="flex-1 flex items-center gap-2">
              <span className="text-[11px] tabular-nums text-stone-500 dark:text-stone-400 w-12 text-left">
                {formatTime(currentTime)}
              </span>
              <input
                type="range"
                min={0}
                max={duration || 100}
                value={Math.min(currentTime, duration || 100)}
                onChange={(e) => onSeek(Number(e.target.value))}
                aria-label="مؤشر التقدم الصوتي"
                className="flex-1 accent-emerald-700"
              />
              <span className="text-[11px] tabular-nums text-stone-500 dark:text-stone-400 w-12">
                {formatTime(duration)}
              </span>
            </div>
          )}
        </div>

        {/* Sleep Timer, Playback Speed & Close */}
        <div className="flex items-center justify-end gap-2 w-full lg:w-auto shrink-0">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-900">
            <Timer className="w-3.5 h-3.5 text-emerald-800 dark:text-emerald-400 shrink-0" />
            {sleepSecondsLeft !== null ? (
              <div className="flex items-center gap-1.5 text-xs">
                <span className="tabular-nums font-semibold text-emerald-900 dark:text-emerald-300">
                  {formatTime(sleepSecondsLeft)}
                </span>
                <button
                  type="button"
                  onClick={() => onSetSleepMinutes(null)}
                  className="text-stone-500 hover:text-red-600 dark:hover:text-red-400"
                  title="إلغاء مؤقت النوم"
                >
                  إلغاء
                </button>
              </div>
            ) : (
              <select
                aria-label="مؤقت النوم لإيقاف الصوت تلقائياً"
                value=""
                onChange={(e) => {
                  const mins = Number(e.target.value);
                  if (mins > 0) onSetSleepMinutes(mins);
                }}
                className="bg-transparent text-xs text-stone-700 dark:text-stone-300 focus:outline-none"
              >
                <option value="" disabled className="bg-white dark:bg-stone-900">
                  مؤقت النوم
                </option>
                <option value="15" className="bg-white dark:bg-stone-900">
                  ١٥ دقيقة
                </option>
                <option value="30" className="bg-white dark:bg-stone-900">
                  ٣٠ دقيقة
                </option>
                <option value="45" className="bg-white dark:bg-stone-900">
                  ٤٥ دقيقة
                </option>
                <option value="60" className="bg-white dark:bg-stone-900">
                  ٦٠ دقيقة
                </option>
                <option value="90" className="bg-white dark:bg-stone-900">
                  ٩٠ دقيقة
                </option>
              </select>
            )}
          </div>

          {!track.isLive && (
            <button
              type="button"
              onClick={() => {
                const rates = [1, 1.25, 1.5, 0.75];
                const next = rates[(rates.indexOf(playbackRate) + 1) % rates.length];
                onChangeRate(next);
              }}
              className="px-2.5 py-1.5 text-xs font-medium rounded-lg border border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300 tabular-nums"
              title="سرعة التلاوة"
            >
              {playbackRate}×
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق المشغل"
            className="p-2 rounded-lg text-stone-500 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
