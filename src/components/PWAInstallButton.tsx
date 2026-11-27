import { useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
    } else {
      setShowGuide(true);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-emerald-800 hover:bg-emerald-900 text-white dark:bg-emerald-700 dark:hover:bg-emerald-600 transition-colors whitespace-nowrap shrink-0"
      >
        <Download className="w-3.5 h-3.5" />
        <span>تثبيت التطبيق</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-md rounded-xl border border-stone-200 dark:border-stone-800 bg-[#FAF7F2] dark:bg-[#141917] p-6 shadow-2xl space-y-4 text-stone-900 dark:text-stone-100"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-stone-200 dark:border-stone-800 pb-3">
              <div className="flex items-center gap-2">
                <Smartphone className="w-5 h-5 text-emerald-800 dark:text-emerald-400" />
                <h2 id="pwa-guide-title" className="text-base font-bold">
                  تثبيت موسوعة سورة البقرة
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="إغلاق"
                className="p-1.5 rounded-lg border border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <div className="text-sm text-stone-700 dark:text-stone-300 space-y-2 leading-relaxed">
                <p>لتثبيت التطبيق على شاشة iPhone أو iPad الرئيسية:</p>
                <ol className="list-decimal list-inside space-y-1.5 pr-1">
                  <li>افتح التطبيق في متصفح <strong>Safari</strong>.</li>
                  <li>اضغط على زر <strong>المشاركة (Share)</strong> في شريط الأدوات.</li>
                  <li>اختر <strong>إضافة إلى الشاشة الرئيسية (Add to Home Screen)</strong>.</li>
                </ol>
              </div>
            ) : (
              <div className="text-sm text-stone-700 dark:text-stone-300 space-y-2 leading-relaxed">
                <p>لتثبيت التطبيق على الموبايل أو سطح المكتب:</p>
                <ol className="list-decimal list-inside space-y-1.5 pr-1">
                  <li>افتح رابط التطبيق في نافذة متصفح مستقلة (Chrome أو Edge).</li>
                  <li>اضغط على أيقونة التثبيت في شريط العنوان أو قائمة المتصفح (⋮) ثم اختر <strong>تثبيت التطبيق / إضافة إلى الشاشة الرئيسية</strong>.</li>
                </ol>
                <p className="text-xs text-stone-500 dark:text-stone-400 pt-1">
                  ملاحظة: عند فتح التطبيق في نافذة مستقلة خارج إطار المعاينة سيظهر طلب التثبيت المباشر تلقائياً.
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full py-2.5 text-sm font-medium rounded-lg bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900"
            >
              فهمت
            </button>
          </div>
        </div>
      )}
    </>
  );
}
