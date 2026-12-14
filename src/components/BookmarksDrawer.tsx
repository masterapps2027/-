import { useEffect, useState } from 'react';
import { Bookmark, BookOpen, Headphones, Pause, Play, Star, Trash2, X } from 'lucide-react';
import { AudioTrack, AyahBookmark, FavoriteReading } from '../types';

interface BookmarksDrawerProps {
  isOpen: boolean;
  initialTab?: 'readings' | 'ayahs';
  onClose: () => void;
  bookmarks: AyahBookmark[];
  favoriteReadings: FavoriteReading[];
  currentTrack: AudioTrack | null;
  isPlaying: boolean;
  onGoToBookmark: (bookmark: AyahBookmark) => void;
  onRemoveBookmark: (ayahNumber: number) => void;
  onUpdateBookmarkNote: (ayahNumber: number, note: string) => void;
  onPlayTrack: (track: AudioTrack) => void;
  onTogglePlay: () => void;
  onRemoveFavoriteReading: (id: string) => void;
  userEmail?: string | null;
  authBusy?: boolean;
  onSignIn?: () => void;
}

function toArabicDigits(num: number): string {
  return num.toString().replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);
}

export function BookmarksDrawer({
  isOpen,
  initialTab = 'readings',
  onClose,
  bookmarks,
  favoriteReadings,
  currentTrack,
  isPlaying,
  onGoToBookmark,
  onRemoveBookmark,
  onUpdateBookmarkNote,
  onPlayTrack,
  onTogglePlay,
  onRemoveFavoriteReading,
  userEmail,
  authBusy,
  onSignIn,
}: BookmarksDrawerProps) {
  const [activeTab, setActiveTab] = useState<'readings' | 'ayahs'>(initialTab);
  const [editingAyah, setEditingAyah] = useState<number | null>(null);
  const [draftNote, setDraftNote] = useState('');

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
    }
  }, [isOpen, initialTab]);

  if (!isOpen) return null;

  const handlePlayReading = (item: FavoriteReading) => {
    const trackId = `fav-reading-${item.id}`;
    if (currentTrack?.id === trackId) {
      onTogglePlay();
      return;
    }
    onPlayTrack({
      id: trackId,
      title: `سورة البقرة · ${item.reciterName}`,
      subtitle: item.moshafName,
      url: item.surahUrl,
      sourceLabel: 'التلاوات المفضلة',
      isLive: false,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="favorites-drawer-title"
      onClick={onClose}
    >
      <aside
        className="w-full max-w-md h-full bg-[#FAF7F2] dark:bg-[#121714] border-r border-stone-200 dark:border-stone-800 shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-stone-200 dark:border-stone-800 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Star className="w-4 h-4 text-amber-600 dark:text-amber-400 fill-current" />
              <div>
                <h2
                  id="favorites-drawer-title"
                  className="text-base font-bold text-stone-900 dark:text-stone-100"
                >
                  قائمة المفضلة
                </h2>
                <p className="text-xs text-stone-500 dark:text-stone-400 tabular-nums">
                  {favoriteReadings.length} تلاوة · {bookmarks.length} آية محفوظة
                  {userEmail ? ` · متزامن (${userEmail})` : ''}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="إغلاق قائمة المفضلة"
              className="min-w-[38px] min-h-[38px] flex items-center justify-center rounded-lg border border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Drawer Tabs: Favorite Readings vs Saved Ayahs */}
          <div className="grid grid-cols-2 gap-1 p-1 bg-stone-100 dark:bg-stone-900 rounded-lg border border-stone-200 dark:border-stone-800">
            <button
              type="button"
              onClick={() => setActiveTab('readings')}
              className={`inline-flex items-center justify-center gap-1.5 py-2 text-xs font-medium rounded-md transition-colors ${
                activeTab === 'readings'
                  ? 'bg-white dark:bg-[#1F2723] text-emerald-900 dark:text-emerald-300 shadow-sm'
                  : 'text-stone-600 dark:text-stone-400'
              }`}
            >
              <Headphones className="w-3.5 h-3.5" />
              التلاوات ({toArabicDigits(favoriteReadings.length)})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('ayahs')}
              className={`inline-flex items-center justify-center gap-1.5 py-2 text-xs font-medium rounded-md transition-colors ${
                activeTab === 'ayahs'
                  ? 'bg-white dark:bg-[#1F2723] text-emerald-900 dark:text-emerald-300 shadow-sm'
                  : 'text-stone-600 dark:text-stone-400'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" />
              الآيات ({toArabicDigits(bookmarks.length)})
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {!userEmail && onSignIn && (
            <div className="rounded-xl border border-stone-200 dark:border-stone-800 bg-white/85 dark:bg-[#171D1A] px-3.5 py-2.5 flex items-center justify-between gap-2">
              <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
                سجّل الدخول بحساب Google لحفظ المفضلة سحابياً على جميع أجهزتك.
              </p>
              <button
                type="button"
                onClick={onSignIn}
                disabled={authBusy}
                className="px-3 py-1.5 rounded-lg bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 text-xs font-medium hover:opacity-90 whitespace-nowrap shrink-0 disabled:opacity-50"
              >
                {authBusy ? 'جارٍ الدخول...' : 'دخول بـ Google'}
              </button>
            </div>
          )}

          {activeTab === 'readings' ? (
            favoriteReadings.length === 0 ? (
              <div className="py-16 px-4 text-center space-y-2">
                <Star className="w-8 h-8 text-stone-400 mx-auto" />
                <p className="text-sm font-medium text-stone-700 dark:text-stone-300">
                  لا توجد تلاوات مفضلة بعد
                </p>
                <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed">
                  في قسم «الاستماع»، اضغط على أيقونة النجمة بجانب القراءة أو التلاوة التي تعجبك لحفظها هنا والوصول إليها فوراً.
                </p>
              </div>
            ) : (
              favoriteReadings.map((item) => {
                const trackId = `fav-reading-${item.id}`;
                const active = currentTrack?.id === trackId;
                return (
                  <div
                    key={item.id}
                    className={`border rounded-xl p-4 space-y-3 transition-colors ${
                      active
                        ? 'border-emerald-700/50 dark:border-emerald-500/50 bg-emerald-50/80 dark:bg-emerald-950/30'
                        : 'border-stone-200/90 dark:border-stone-800 bg-white/90 dark:bg-[#171D1A]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-stone-900 dark:text-stone-100">
                          {item.reciterName}
                        </p>
                        <p className="text-xs text-stone-600 dark:text-stone-400 mt-0.5">
                          {item.moshafName}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveFavoriteReading(item.id)}
                        aria-label={`إزالة ${item.reciterName} من المفضلة`}
                        className="text-red-700 dark:text-red-400 hover:underline text-xs inline-flex items-center gap-1 shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        حذف
                      </button>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-1">
                      <span className="text-xs text-stone-500 dark:text-stone-400">
                        {item.riwayahTag}
                      </span>
                      <button
                        type="button"
                        onClick={() => handlePlayReading(item)}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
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
                            تشغيل التلاوة
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })
            )
          ) : bookmarks.length === 0 ? (
            <div className="py-16 px-4 text-center space-y-2">
              <Bookmark className="w-8 h-8 text-stone-400 mx-auto" />
              <p className="text-sm font-medium text-stone-700 dark:text-stone-300">
                لا توجد آيات محفوظة بعد
              </p>
              <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed">
                في قسم «القراءة»، اضغط على أي آية ثم اختر «حفظ في المفضلة» لتتمكن من الرجوع إليها سريعاً من هنا.
              </p>
            </div>
          ) : (
            bookmarks
              .slice()
              .sort((a, b) => a.ayah - b.ayah)
              .map((bm) => {
                const isEditing = editingAyah === bm.ayah;
                return (
                  <div
                    key={bm.ayah}
                    className="border border-stone-200/90 dark:border-stone-800 bg-white/90 dark:bg-[#171D1A] rounded-xl p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between text-xs text-stone-500 dark:text-stone-400">
                      <span className="font-semibold text-emerald-900 dark:text-emerald-400">
                        الآية {toArabicDigits(bm.ayah)} · صفحة {toArabicDigits(bm.page)}
                      </span>
                      <button
                        type="button"
                        onClick={() => onRemoveBookmark(bm.ayah)}
                        aria-label={`حذف العلامة المرجعية للآية ${bm.ayah}`}
                        className="text-red-700 dark:text-red-400 hover:underline inline-flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        حذف
                      </button>
                    </div>

                    <p className="font-quran text-lg leading-loose text-stone-900 dark:text-stone-100 line-clamp-2">
                      {bm.textPreview}
                    </p>

                    {isEditing ? (
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={draftNote}
                          onChange={(e) => setDraftNote(e.target.value)}
                          placeholder="أضف ملاحظة (مثلاً: ورد الحفظ اليومي)..."
                          className="flex-1 px-2.5 py-1.5 text-xs rounded-lg border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-900"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            onUpdateBookmarkNote(bm.ayah, draftNote.trim());
                            setEditingAyah(null);
                          }}
                          className="px-3 py-1.5 text-xs font-medium rounded-lg bg-emerald-800 text-white"
                        >
                          حفظ
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingAyah(bm.ayah);
                            setDraftNote(bm.note || '');
                          }}
                          className="text-xs text-stone-500 dark:text-stone-400 hover:text-stone-800 dark:hover:text-stone-200 underline-offset-4 hover:underline truncate"
                        >
                          {bm.note ? `ملاحظة: ${bm.note}` : '+ إضافة ملاحظة'}
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            onGoToBookmark(bm);
                            onClose();
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 hover:opacity-90 whitespace-nowrap shrink-0"
                        >
                          <BookOpen className="w-3.5 h-3.5" />
                          الانتقال للآية
                        </button>
                      </div>
                    )}
                  </div>
                );
              })
          )}
        </div>
      </aside>
    </div>
  );
}
