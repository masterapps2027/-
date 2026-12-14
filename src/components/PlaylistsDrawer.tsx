import { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ListMusic,
  Pause,
  Pencil,
  Play,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { ActiveAudioQueue, AudioTrack, UserPlaylist } from '../types';

interface PlaylistsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  playlists: UserPlaylist[];
  currentTrack: AudioTrack | null;
  activeQueue: ActiveAudioQueue | null;
  isPlaying: boolean;
  onCreatePlaylist: (name: string) => void;
  onRenamePlaylist: (id: string, name: string) => void;
  onDeletePlaylist: (id: string) => void;
  onRemoveTrackFromPlaylist: (playlistId: string, trackIndex: number) => void;
  onMoveTrackInPlaylist: (playlistId: string, fromIndex: number, toIndex: number) => void;
  onPlayPlaylist: (playlist: UserPlaylist, startIndex?: number) => void;
  onTogglePlay: () => void;
  userEmail?: string | null;
  authBusy?: boolean;
  onSignIn?: () => void;
}

function toArabicDigits(num: number): string {
  return num.toString().replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);
}

export function PlaylistsDrawer({
  isOpen,
  onClose,
  playlists,
  currentTrack,
  activeQueue,
  isPlaying,
  onCreatePlaylist,
  onRenamePlaylist,
  onDeletePlaylist,
  onRemoveTrackFromPlaylist,
  onMoveTrackInPlaylist,
  onPlayPlaylist,
  onTogglePlay,
  userEmail,
  authBusy,
  onSignIn,
}: PlaylistsDrawerProps) {
  const [newName, setNewName] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState('');

  if (!isOpen) return null;

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    onCreatePlaylist(trimmed);
    setNewName('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="playlists-drawer-title"
      onClick={onClose}
    >
      <aside
        className="w-full max-w-md h-full bg-[#FAF7F2] dark:bg-[#121714] border-r border-stone-200 dark:border-stone-800 shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-stone-200 dark:border-stone-800 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ListMusic className="w-4 h-4 text-emerald-800 dark:text-emerald-400" />
              <div>
                <h2
                  id="playlists-drawer-title"
                  className="text-base font-bold text-stone-900 dark:text-stone-100"
                >
                  قوائم التشغيل
                </h2>
                <p className="text-xs text-stone-500 dark:text-stone-400 tabular-nums">
                  {toArabicDigits(playlists.length)} {playlists.length === 1 ? 'قائمة' : 'قوائم'} · تشغيل متتابع تلقائي
                  {userEmail ? ` · متزامن` : ''}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="إغلاق قوائم التشغيل"
              className="min-w-[38px] min-h-[38px] flex items-center justify-center rounded-lg border border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleCreate} className="flex items-center gap-2">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="إنشاء قائمة تشغيل جديدة..."
              className="flex-1 px-3 py-2 text-xs rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-emerald-700/40"
            />
            <button
              type="submit"
              disabled={!newName.trim()}
              className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium rounded-lg bg-emerald-800 text-white hover:bg-emerald-900 disabled:opacity-45 transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              إنشاء
            </button>
          </form>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {!userEmail && onSignIn && (
            <div className="rounded-xl border border-stone-200 dark:border-stone-800 bg-white/85 dark:bg-[#171D1A] px-3.5 py-2.5 flex items-center justify-between gap-2">
              <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
                سجّل الدخول بحساب Google لمزامنة قوائم التشغيل وحفظها تلقائياً.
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

          {playlists.length === 0 ? (
            <div className="py-16 px-4 text-center space-y-2">
              <ListMusic className="w-8 h-8 text-stone-400 mx-auto" />
              <p className="text-sm font-medium text-stone-700 dark:text-stone-300">
                لا توجد قوائم تشغيل بعد
              </p>
              <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed">
                أنشئ قائمة جديدة من الأعلى أو اضغط على زر الإضافة بجانب أي تلاوة أو تفسير صوتي لتكوين قائمة خاصة بك.
              </p>
            </div>
          ) : (
            playlists.map((pl) => {
              const isExpanded = expandedId === pl.id || playlists.length === 1;
              const isQueueActive = activeQueue?.playlistId === pl.id;
              const isRenaming = renamingId === pl.id;

              return (
                <div
                  key={pl.id}
                  className={`border rounded-xl overflow-hidden transition-colors ${
                    isQueueActive
                      ? 'border-emerald-700/50 dark:border-emerald-500/50 bg-emerald-50/55 dark:bg-emerald-950/25'
                      : 'border-stone-200/90 dark:border-stone-800 bg-white/90 dark:bg-[#171D1A]'
                  }`}
                >
                  <div className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setExpandedId(isExpanded ? null : pl.id)}
                        className="text-right min-w-0 flex-1"
                      >
                        {isRenaming ? (
                          <div
                            className="flex items-center gap-1.5"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <input
                              type="text"
                              value={renameDraft}
                              onChange={(e) => setRenameDraft(e.target.value)}
                              className="flex-1 px-2 py-1 text-xs rounded border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                if (renameDraft.trim()) {
                                  onRenamePlaylist(pl.id, renameDraft.trim());
                                }
                                setRenamingId(null);
                              }}
                              className="px-2 py-1 text-xs rounded bg-emerald-800 text-white"
                            >
                              حفظ
                            </button>
                          </div>
                        ) : (
                          <>
                            <p className="text-sm font-bold text-stone-900 dark:text-stone-100 truncate">
                              {pl.name}
                            </p>
                            <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5 tabular-nums">
                              {toArabicDigits(pl.tracks.length)}{' '}
                              {pl.tracks.length === 1 ? 'مقطع' : 'مقاطع'}
                              {isQueueActive ? ' · قيد التشغيل الآن' : ''}
                            </p>
                          </>
                        )}
                      </button>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setRenamingId(pl.id);
                            setRenameDraft(pl.name);
                          }}
                          aria-label={`تعديل اسم ${pl.name}`}
                          className="p-1.5 rounded-lg text-stone-500 hover:text-stone-800 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeletePlaylist(pl.id)}
                          aria-label={`حذف قائمة ${pl.name}`}
                          className="p-1.5 rounded-lg text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setExpandedId(expandedId === pl.id ? null : pl.id)}
                        className="text-xs text-stone-600 dark:text-stone-400 hover:underline"
                      >
                        {isExpanded ? 'إخفاء المقاطع' : 'عرض وترتيب المقاطع'}
                      </button>

                      <button
                        type="button"
                        disabled={pl.tracks.length === 0}
                        onClick={() => {
                          if (isQueueActive) {
                            onTogglePlay();
                          } else {
                            onPlayPlaylist(pl, 0);
                          }
                        }}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 disabled:opacity-40 ${
                          isQueueActive && isPlaying
                            ? 'bg-emerald-800 text-white'
                            : 'bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 hover:opacity-90'
                        }`}
                      >
                        {isQueueActive && isPlaying ? (
                          <>
                            <Pause className="w-3.5 h-3.5" />
                            إيقاف مؤقت
                          </>
                        ) : (
                          <>
                            <Play className="w-3.5 h-3.5" />
                            تشغيل القائمة
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="border-t border-stone-200/80 dark:border-stone-800/80 bg-stone-50/70 dark:bg-stone-900/40 px-3 py-2.5 space-y-1.5">
                      {pl.tracks.length === 0 ? (
                        <p className="text-xs text-stone-500 text-center py-3">
                          هذه القائمة فارغة؛ أضف تلاوات أو تفاسير صوتية من علامة الإضافة.
                        </p>
                      ) : (
                        pl.tracks.map((tr, idx) => {
                          const trackActive =
                            isQueueActive &&
                            activeQueue?.currentIndex === idx &&
                            currentTrack?.url === tr.url;
                          return (
                            <div
                              key={`${tr.id}-${idx}`}
                              className={`flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg border text-xs transition-colors ${
                                trackActive
                                  ? 'border-emerald-700/50 bg-emerald-50 dark:bg-emerald-950/40'
                                  : 'border-stone-200/70 dark:border-stone-800/70 bg-white/80 dark:bg-[#141917]/80'
                              }`}
                            >
                              <button
                                type="button"
                                onClick={() => {
                                  if (trackActive) {
                                    onTogglePlay();
                                  } else {
                                    onPlayPlaylist(pl, idx);
                                  }
                                }}
                                className="flex items-center gap-2 min-w-0 flex-1 text-right"
                              >
                                <span className="w-5 h-5 rounded flex items-center justify-center bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 shrink-0 tabular-nums">
                                  {trackActive && isPlaying ? (
                                    <Pause className="w-3 h-3 text-emerald-700 dark:text-emerald-400" />
                                  ) : (
                                    toArabicDigits(idx + 1)
                                  )}
                                </span>
                                <div className="min-w-0">
                                  <p className="font-semibold text-stone-900 dark:text-stone-100 truncate">
                                    {tr.title}
                                  </p>
                                  <p className="text-[11px] text-stone-500 dark:text-stone-400 truncate">
                                    {tr.subtitle}
                                  </p>
                                </div>
                              </button>

                              <div className="flex items-center gap-0.5 shrink-0">
                                <button
                                  type="button"
                                  disabled={idx === 0}
                                  onClick={() => onMoveTrackInPlaylist(pl.id, idx, idx - 1)}
                                  aria-label="تحريك للأعلى"
                                  className="p-1 text-stone-500 hover:text-stone-900 dark:hover:text-stone-100 disabled:opacity-30"
                                >
                                  <ArrowUp className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  disabled={idx === pl.tracks.length - 1}
                                  onClick={() => onMoveTrackInPlaylist(pl.id, idx, idx + 1)}
                                  aria-label="تحريك للأسفل"
                                  className="p-1 text-stone-500 hover:text-stone-900 dark:hover:text-stone-100 disabled:opacity-30"
                                >
                                  <ArrowDown className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onRemoveTrackFromPlaylist(pl.id, idx)}
                                  aria-label="إزالة من القائمة"
                                  className="p-1 text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 rounded"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          );
                        })
                      )}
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
