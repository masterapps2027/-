import { useState } from 'react';
import { Check, ListMusic, Plus, X } from 'lucide-react';
import { AudioTrack, UserPlaylist } from '../types';

interface AddToPlaylistModalProps {
  track: AudioTrack | null;
  playlists: UserPlaylist[];
  onClose: () => void;
  onToggleTrackInPlaylist: (playlistId: string, track: AudioTrack) => void;
  onCreatePlaylistWithTrack: (name: string, track: AudioTrack) => void;
}

export function AddToPlaylistModal({
  track,
  playlists,
  onClose,
  onToggleTrackInPlaylist,
  onCreatePlaylistWithTrack,
}: AddToPlaylistModalProps) {
  const [newName, setNewName] = useState('');

  if (!track) return null;

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    onCreatePlaylistWithTrack(trimmed, track);
    setNewName('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-to-playlist-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-xl border border-stone-200 dark:border-stone-800 bg-[#FAF7F2] dark:bg-[#121714] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-stone-200 dark:border-stone-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <ListMusic className="w-4 h-4 text-emerald-800 dark:text-emerald-400 shrink-0" />
            <div className="min-w-0">
              <h2
                id="add-to-playlist-title"
                className="text-sm font-bold text-stone-900 dark:text-stone-100"
              >
                إضافة إلى قائمة تشغيل
              </h2>
              <p className="text-xs text-stone-500 dark:text-stone-400 truncate">
                {track.title} · {track.subtitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق النافذة"
            className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg border border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-4">
          {playlists.length === 0 ? (
            <p className="text-xs text-stone-600 dark:text-stone-400 text-center py-3">
              لا توجد قوائم تشغيل بعد. أنشئ أول قائمة بالأسفل لإضافة هذه التلاوة.
            </p>
          ) : (
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {playlists.map((pl) => {
                const exists = pl.tracks.some((t) => t.id === track.id || t.url === track.url);
                return (
                  <button
                    key={pl.id}
                    type="button"
                    onClick={() => onToggleTrackInPlaylist(pl.id, track)}
                    className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg border text-right transition-colors ${
                      exists
                        ? 'border-emerald-700/50 dark:border-emerald-500/50 bg-emerald-50/85 dark:bg-emerald-950/35 text-emerald-950 dark:text-emerald-200'
                        : 'border-stone-200 dark:border-stone-800 bg-white/85 dark:bg-[#171D1A] text-stone-800 dark:text-stone-200 hover:bg-stone-100/70 dark:hover:bg-stone-800/60'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold truncate">{pl.name}</p>
                      <p className="text-xs text-stone-500 dark:text-stone-400 tabular-nums">
                        {pl.tracks.length} {pl.tracks.length === 1 ? 'مقطع' : 'مقاطع'}
                      </p>
                    </div>
                    <span
                      className={`w-6 h-6 rounded-md flex items-center justify-center border shrink-0 ${
                        exists
                          ? 'bg-emerald-800 border-emerald-800 text-white'
                          : 'border-stone-300 dark:border-stone-700 text-transparent'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          <form
            onSubmit={handleCreate}
            className="pt-3 border-t border-stone-200 dark:border-stone-800 flex items-center gap-2"
          >
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="اسم قائمة جديدة (مثلاً: ورد المساء)..."
              className="flex-1 px-3 py-2 text-xs sm:text-sm rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-emerald-700/40"
            />
            <button
              type="submit"
              disabled={!newName.trim()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg bg-emerald-800 text-white hover:bg-emerald-900 disabled:opacity-45 transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              إنشاء وإضافة
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
