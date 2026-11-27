import { useState } from 'react';
import { Bookmark, BookOpen, Trash2, X } from 'lucide-react';
import { AyahBookmark } from '../types';

interface BookmarksDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  bookmarks: AyahBookmark[];
  onGoToBookmark: (bookmark: AyahBookmark) => void;
  onRemoveBookmark: (ayahNumber: number) => void;
  onUpdateBookmarkNote: (ayahNumber: number, note: string) => void;
}

function toArabicDigits(num: number): string {
  return num.toString().replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);
}

export function BookmarksDrawer({
  isOpen,
  onClose,
  bookmarks,
  onGoToBookmark,
  onRemoveBookmark,
  onUpdateBookmarkNote,
}: BookmarksDrawerProps) {
  const [editingAyah, setEditingAyah] = useState<number | null>(null);
  const [draftNote, setDraftNote] = useState('');

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bookmarks-drawer-title"
      onClick={onClose}
    >
      <aside
        className="w-full max-w-md h-full bg-[#FAF7F2] dark:bg-[#121714] border-r border-stone-200 dark:border-stone-800 shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-stone-200 dark:border-stone-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bookmark className="w-4 h-4 text-emerald-800 dark:text-emerald-400" />
            <div>
              <h2 id="bookmarks-drawer-title" className="text-base font-bold text-stone-900 dark:text-stone-100">
                الآيات المحفوظة (العلامات المرجعية)
              </h2>
              <p className="text-xs text-stone-500 dark:text-stone-400 tabular-nums">
                {bookmarks.length} {bookmarks.length === 1 ? 'آية محفوظة' : 'آيات محفوظة'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق قائمة المحفوظات"
            className="min-w-[38px] min-h-[38px] flex items-center justify-center rounded-lg border border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {bookmarks.length === 0 ? (
            <div className="py-16 px-4 text-center space-y-2">
              <Bookmark className="w-8 h-8 text-stone-400 mx-auto" />
              <p className="text-sm font-medium text-stone-700 dark:text-stone-300">
                لا توجد آيات محفوظة بعد
              </p>
              <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed">
                في قسم القراءة، اضغط على أي آية ثم اختر «حفظ في المفضلة» لتتمكن من الرجوع إليها سريعاً من هنا.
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
