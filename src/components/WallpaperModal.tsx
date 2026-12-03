import { ChangeEvent, useRef, useState } from 'react';
import {
  Check,
  Clock,
  Image as ImageIcon,
  RefreshCw,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  CURATED_WALLPAPERS,
  WALLPAPER_INTERVAL_OPTIONS,
} from '../data/encyclopediaData';
import { WallpaperIntervalMode } from '../types';

interface WallpaperModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeWallpaperId: string;
  wallpaperInterval: WallpaperIntervalMode;
  customWallpaperUrl: string | null;
  onSelectWallpaper: (id: string) => void;
  onChangeWallpaperInterval: (mode: WallpaperIntervalMode) => void;
  onRotateWallpaperNow: () => void;
  onUploadCustomWallpaper: (dataUrl: string) => void;
  onClearCustomWallpaper: () => void;
}

function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('تعذر قراءة الصورة'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('ملف غير صالح كصورة'));
      img.onload = () => {
        const maxWidth = 1920;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function WallpaperModal({
  isOpen,
  onClose,
  activeWallpaperId,
  wallpaperInterval,
  customWallpaperUrl,
  onSelectWallpaper,
  onChangeWallpaperInterval,
  onRotateWallpaperNow,
  onUploadCustomWallpaper,
  onClearCustomWallpaper,
}: WallpaperModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  if (!isOpen) return null;

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setUploadError('يرجى اختيار ملف صورة صالح (JPG أو PNG أو WebP).');
      return;
    }
    setUploadError(null);
    setIsProcessing(true);
    try {
      const compressed = await compressImageToDataUrl(file);
      onUploadCustomWallpaper(compressed);
    } catch {
      setUploadError('تعذر معالجة الصورة المختارة، يرجى تجربة صورة أخرى.');
    } finally {
      setIsProcessing(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="wallpaper-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl rounded-xl border border-stone-200 dark:border-stone-800 bg-[#FAF7F2] dark:bg-[#141917] text-stone-900 dark:text-stone-100 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-200 dark:border-stone-800">
          <div>
            <h2 id="wallpaper-modal-title" className="text-lg font-bold">
              خلفيات الموسوعة
            </h2>
            <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5 tabular-nums">
              {CURATED_WALLPAPERS.length - 1} خلفية منتقاة · إمكانية التبديل التلقائي أو رفع صورة من جهازك
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق نافذة الخلفيات"
            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg border border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5 max-h-[78vh] overflow-y-auto">
          {/* Auto-Rotation Control Strip */}
          <div className="rounded-xl border border-stone-200 dark:border-stone-800 bg-white/80 dark:bg-stone-900/60 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-0.5">
              <p className="text-sm font-semibold text-stone-900 dark:text-stone-100 flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-emerald-800 dark:text-emerald-400" />
                <span>التبديل التلقائي للخلفيات</span>
              </p>
              <p className="text-xs text-stone-500 dark:text-stone-400">
                اختر مدة زمنية لتتبدل الخلفيات تلقائياً بين جميع الصور المتاحة
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="مؤقت تغيير الخلفيات تلقائياً"
                value={wallpaperInterval}
                onChange={(e) =>
                  onChangeWallpaperInterval(e.target.value as WallpaperIntervalMode)
                }
                className="px-3 py-2 text-xs sm:text-sm rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100"
              >
                {WALLPAPER_INTERVAL_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={onRotateWallpaperNow}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border border-stone-300 dark:border-stone-700 bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-800 dark:text-stone-200 transition-colors whitespace-nowrap shrink-0"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>تبديل الخلفية الآن</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {CURATED_WALLPAPERS.map((wp) => {
              const selected = activeWallpaperId === wp.id;
              return (
                <button
                  key={wp.id}
                  type="button"
                  onClick={() => onSelectWallpaper(wp.id)}
                  className={`group text-right rounded-xl border p-2.5 transition-all ${
                    selected
                      ? 'border-emerald-700 dark:border-emerald-500 bg-emerald-950/5 dark:bg-emerald-900/20'
                      : 'border-stone-200 dark:border-stone-800 hover:border-stone-400 dark:hover:border-stone-600'
                  }`}
                >
                  <div className="relative h-28 w-full rounded-lg overflow-hidden bg-stone-100 dark:bg-stone-900 border border-stone-200/60 dark:border-stone-800/60 flex items-center justify-center">
                    {wp.src ? (
                      <img
                        src={wp.src}
                        alt={wp.label}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="flex flex-col items-center gap-1.5 text-stone-500 dark:text-stone-400">
                        <ImageIcon className="w-6 h-6" />
                        <span className="text-xs">لون ورق المصحف الصافي</span>
                      </div>
                    )}
                    {selected && (
                      <span className="absolute top-2 left-2 w-6 h-6 rounded-full bg-emerald-700 text-white flex items-center justify-center shadow">
                        <Check className="w-3.5 h-3.5" />
                      </span>
                    )}
                  </div>
                  <div className="mt-2.5 flex items-center justify-between px-1">
                    <span className="text-xs sm:text-sm font-medium truncate">{wp.label}</span>
                  </div>
                </button>
              );
            })}

            {customWallpaperUrl && (
              <div
                className={`rounded-xl border p-2.5 transition-all ${
                  activeWallpaperId === 'custom'
                    ? 'border-emerald-700 dark:border-emerald-500 bg-emerald-950/5 dark:bg-emerald-900/20'
                    : 'border-stone-200 dark:border-stone-800'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelectWallpaper('custom')}
                  className="w-full text-right"
                >
                  <div className="relative h-28 w-full rounded-lg overflow-hidden bg-stone-100 dark:bg-stone-900">
                    <img
                      src={customWallpaperUrl}
                      alt="خلفية المستخدم المخصصة"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    {activeWallpaperId === 'custom' && (
                      <span className="absolute top-2 left-2 w-6 h-6 rounded-full bg-emerald-700 text-white flex items-center justify-center shadow">
                        <Check className="w-3.5 h-3.5" />
                      </span>
                    )}
                  </div>
                </button>
                <div className="mt-2.5 flex items-center justify-between px-1">
                  <span className="text-xs sm:text-sm font-medium">صورتك المرفوعة</span>
                  <button
                    type="button"
                    onClick={onClearCustomWallpaper}
                    aria-label="حذف الصورة المرفوعة"
                    className="text-xs text-red-700 dark:text-red-400 hover:underline inline-flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    حذف
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-stone-200 dark:border-stone-800 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium">رفع صورة من جهازك</p>
              <p className="text-xs text-stone-500 dark:text-stone-400">
                تُحفظ محلياً في متصفحك مع طبقة تباين تحافظ على وضوح القراءة
              </p>
            </div>

            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
                id="custom-wallpaper-upload"
              />
              <button
                type="button"
                disabled={isProcessing}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium bg-emerald-800 hover:bg-emerald-900 text-white dark:bg-emerald-700 dark:hover:bg-emerald-600 transition-colors whitespace-nowrap shrink-0 disabled:opacity-60"
              >
                <Upload className="w-4 h-4" />
                {isProcessing ? 'جارٍ التجهيز...' : 'اختيار صورة من الجهاز'}
              </button>
            </div>
          </div>

          {uploadError && (
            <p className="text-xs text-red-700 dark:text-red-400">{uploadError}</p>
          )}
        </div>
      </div>
    </div>
  );
}
