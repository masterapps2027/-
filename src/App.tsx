import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  Image as ImageIcon,
  ListMusic,
  Moon,
  Radio,
  Star,
  Sun,
  WifiOff,
  Zap,
} from 'lucide-react';
import {
  ActiveAudioQueue,
  ActiveSection,
  AudioTrack,
  AyahBookmark,
  AyahItem,
  FavoriteReading,
  UserPlaylist,
  WallpaperIntervalMode,
} from './types';
import {
  CAIRO_QURAN_RADIO_STREAMS,
  CURATED_WALLPAPERS,
  FEATURED_EGYPTIAN_RECITERS,
  WALLPAPER_INTERVAL_OPTIONS,
} from './data/encyclopediaData';
import { HadithCarousel } from './components/HadithCarousel';
import { ReadingSection } from './components/ReadingSection';
import { ListeningSection } from './components/ListeningSection';
import { VisualSection } from './components/VisualSection';
import { TafsirSection } from './components/TafsirSection';
import { WallpaperModal } from './components/WallpaperModal';
import { BookmarksDrawer } from './components/BookmarksDrawer';
import { PlaylistsDrawer } from './components/PlaylistsDrawer';
import { AddToPlaylistModal } from './components/AddToPlaylistModal';
import { GlobalAudioPlayer } from './components/GlobalAudioPlayer';
import { PWAInstallButton } from './components/PWAInstallButton';

function buildInitialPlaylists(): UserPlaylist[] {
  const starterTracks: AudioTrack[] = FEATURED_EGYPTIAN_RECITERS.slice(0, 4)
    .map((rec): AudioTrack | null => {
      const m = rec.moshaf[0];
      if (!m) return null;
      return {
        id: `starter-${rec.id}-${m.id}`,
        title: `سورة البقرة · ${rec.name}`,
        subtitle: m.name,
        url: m.surahUrl,
        sourceLabel: 'موسوعة قراء سورة البقرة',
        isLive: false,
      };
    })
    .filter((t): t is AudioTrack => t !== null);

  return [
    {
      id: 'starter-egyptian-giants',
      name: 'عمالقة الإذاعة المصرية',
      tracks: starterTracks,
      createdAt: Date.now(),
    },
  ];
}

const NAV_SECTIONS: Array<{ id: ActiveSection; label: string }> = [
  { id: 'home', label: 'الرئيسية' },
  { id: 'reading', label: 'القراءة' },
  { id: 'listening', label: 'الاستماع' },
  { id: 'visual', label: 'المرئية' },
  { id: 'tafsir', label: 'التفسير' },
];

export default function App() {
  const [activeSection, setActiveSection] = useState<ActiveSection>('home');
  const [visitedSections, setVisitedSections] = useState<Set<ActiveSection>>(
    () => new Set(['home'])
  );
  const [tafsirInitialAyah, setTafsirInitialAyah] = useState<number>(1);

  const navigateTo = useCallback((section: ActiveSection) => {
    setActiveSection(section);
    setVisitedSections((prev) => {
      if (prev.has(section)) return prev;
      const next = new Set(prev);
      next.add(section);
      return next;
    });
  }, []);

  // Online / Offline indicator for PWA
  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  // Theme State (Light / Dark)
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('baqarah_theme');
    return saved === 'dark';
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    localStorage.setItem('baqarah_theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  // Wallpaper State (Curated + Custom Device Upload + Periodic Auto-Rotation)
  const [wallpaperId, setWallpaperId] = useState<string>(() => {
    return localStorage.getItem('baqarah_wallpaper_id') || 'madinah';
  });
  const [wallpaperInterval, setWallpaperInterval] = useState<WallpaperIntervalMode>(() => {
    const saved = localStorage.getItem('baqarah_wallpaper_interval') as WallpaperIntervalMode | null;
    if (saved && WALLPAPER_INTERVAL_OPTIONS.some((o) => o.id === saved)) {
      return saved;
    }
    return 'manual';
  });
  const [customWallpaper, setCustomWallpaper] = useState<string | null>(() => {
    return localStorage.getItem('baqarah_custom_wallpaper');
  });
  const [wallpaperModalOpen, setWallpaperModalOpen] = useState(false);

  const rotatableWallpaperIds = useMemo(() => {
    const ids = CURATED_WALLPAPERS.filter((w) => w.src !== null).map((w) => w.id);
    if (customWallpaper) ids.push('custom');
    return ids;
  }, [customWallpaper]);

  const activeWallpaperSrc = useMemo(() => {
    if (wallpaperId === 'custom' && customWallpaper) return customWallpaper;
    return CURATED_WALLPAPERS.find((w) => w.id === wallpaperId)?.src ?? null;
  }, [wallpaperId, customWallpaper]);

  const handleSelectWallpaper = useCallback((id: string) => {
    setWallpaperId(id);
    localStorage.setItem('baqarah_wallpaper_id', id);
    localStorage.setItem('baqarah_wallpaper_last_ts', String(Date.now()));
  }, []);

  const handleRotateWallpaperNow = useCallback(() => {
    if (rotatableWallpaperIds.length === 0) return;
    setWallpaperId((prev) => {
      const idx = rotatableWallpaperIds.indexOf(prev);
      const next = rotatableWallpaperIds[(idx + 1) % rotatableWallpaperIds.length];
      localStorage.setItem('baqarah_wallpaper_id', next);
      localStorage.setItem('baqarah_wallpaper_last_ts', String(Date.now()));
      return next;
    });
  }, [rotatableWallpaperIds]);

  const handleChangeWallpaperInterval = useCallback(
    (mode: WallpaperIntervalMode) => {
      setWallpaperInterval(mode);
      localStorage.setItem('baqarah_wallpaper_interval', mode);
      localStorage.setItem('baqarah_wallpaper_last_ts', String(Date.now()));
      if (mode !== 'manual' && wallpaperId === 'none' && rotatableWallpaperIds.length > 0) {
        const firstId = rotatableWallpaperIds[0];
        setWallpaperId(firstId);
        localStorage.setItem('baqarah_wallpaper_id', firstId);
      }
    },
    [wallpaperId, rotatableWallpaperIds]
  );

  useEffect(() => {
    localStorage.setItem('baqarah_wallpaper_interval', wallpaperInterval);
    const option = WALLPAPER_INTERVAL_OPTIONS.find((o) => o.id === wallpaperInterval);
    if (!option?.ms || rotatableWallpaperIds.length === 0) return;

    const checkAndRotate = () => {
      const lastTs = Number(localStorage.getItem('baqarah_wallpaper_last_ts') || 0);
      const nowMs = Date.now();
      if (!lastTs) {
        localStorage.setItem('baqarah_wallpaper_last_ts', String(nowMs));
        return;
      }
      if (nowMs - lastTs >= option.ms!) {
        setWallpaperId((prev) => {
          const idx = rotatableWallpaperIds.indexOf(prev);
          const next = rotatableWallpaperIds[(idx + 1) % rotatableWallpaperIds.length];
          localStorage.setItem('baqarah_wallpaper_id', next);
          return next;
        });
        localStorage.setItem('baqarah_wallpaper_last_ts', String(nowMs));
      }
    };

    checkAndRotate();
    const timer = window.setInterval(checkAndRotate, 10000);
    return () => window.clearInterval(timer);
  }, [wallpaperInterval, rotatableWallpaperIds]);

  const handleUploadCustomWallpaper = (dataUrl: string) => {
    try {
      localStorage.setItem('baqarah_custom_wallpaper', dataUrl);
      localStorage.setItem('baqarah_wallpaper_id', 'custom');
    } catch {
      // Keep in state if storage quota is exceeded
    }
    setCustomWallpaper(dataUrl);
    setWallpaperId('custom');
    localStorage.setItem('baqarah_wallpaper_last_ts', String(Date.now()));
  };

  const handleClearCustomWallpaper = () => {
    localStorage.removeItem('baqarah_custom_wallpaper');
    setCustomWallpaper(null);
    if (wallpaperId === 'custom') {
      handleSelectWallpaper('madinah');
    }
  };

  // Unified Favorites State: Individual Recitations + Ayah Bookmarks
  const [bookmarks, setBookmarks] = useState<AyahBookmark[]>(() => {
    try {
      const raw = localStorage.getItem('baqarah_bookmarks_v2');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
      const legacyAyah = Number(localStorage.getItem('baqarah_bookmark_ayah'));
      const legacyPage = Number(localStorage.getItem('baqarah_bookmark_page'));
      if (legacyAyah >= 1 && legacyAyah <= 286) {
        return [
          {
            ayah: legacyAyah,
            page: legacyPage >= 2 && legacyPage <= 49 ? legacyPage : 2,
            textPreview: `الآية ${legacyAyah} من سورة البقرة`,
            createdAt: Date.now(),
          },
        ];
      }
    } catch {
      // ignore parse errors
    }
    return [];
  });

  const [favoriteReadings, setFavoriteReadings] = useState<FavoriteReading[]>(() => {
    try {
      const raw = localStorage.getItem('baqarah_fav_readings_v1');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore parse errors
    }
    return [];
  });

  const [favoritesDrawerOpen, setFavoritesDrawerOpen] = useState(false);
  const [favoritesInitialTab, setFavoritesInitialTab] = useState<'readings' | 'ayahs'>('readings');
  const [readingJumpTarget, setReadingJumpTarget] = useState<{
    ayah: number;
    page: number;
    nonce: number;
  } | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem('baqarah_bookmarks_v2', JSON.stringify(bookmarks));
    } catch {
      // ignore storage quota errors
    }
  }, [bookmarks]);

  useEffect(() => {
    try {
      localStorage.setItem('baqarah_fav_readings_v1', JSON.stringify(favoriteReadings));
    } catch {
      // ignore storage quota errors
    }
  }, [favoriteReadings]);

  const handleToggleFavoriteReading = useCallback((reading: FavoriteReading) => {
    setFavoriteReadings((prev) => {
      const exists = prev.some((r) => r.id === reading.id);
      if (exists) return prev.filter((r) => r.id !== reading.id);
      return [reading, ...prev];
    });
  }, []);

  const handleRemoveFavoriteReading = useCallback((id: string) => {
    setFavoriteReadings((prev) => prev.filter((r) => r.id !== id));
  }, []);

  const handleToggleBookmark = useCallback((ayah: AyahItem) => {
    setBookmarks((prev) => {
      const exists = prev.some((b) => b.ayah === ayah.numberInSurah);
      if (exists) {
        return prev.filter((b) => b.ayah !== ayah.numberInSurah);
      }
      return [
        ...prev,
        {
          ayah: ayah.numberInSurah,
          page: ayah.page,
          textPreview: ayah.text,
          createdAt: Date.now(),
        },
      ];
    });
  }, []);

  const handleRemoveBookmark = useCallback((ayahNumber: number) => {
    setBookmarks((prev) => prev.filter((b) => b.ayah !== ayahNumber));
  }, []);

  const handleUpdateBookmarkNote = useCallback((ayahNumber: number, note: string) => {
    setBookmarks((prev) =>
      prev.map((b) => (b.ayah === ayahNumber ? { ...b, note } : b))
    );
  }, []);

  const handleGoToBookmark = useCallback(
    (bm: AyahBookmark) => {
      navigateTo('reading');
      setReadingJumpTarget({
        ayah: bm.ayah,
        page: bm.page,
        nonce: Date.now(),
      });
    },
    [navigateTo]
  );

  const openFavorites = useCallback((tab: 'readings' | 'ayahs') => {
    setFavoritesInitialTab(tab);
    setFavoritesDrawerOpen(true);
  }, []);

  // User Audio Playlists State
  const [playlists, setPlaylists] = useState<UserPlaylist[]>(() => {
    try {
      const raw = localStorage.getItem('baqarah_playlists_v1');
      if (raw !== null) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
      return buildInitialPlaylists();
    } catch {
      return buildInitialPlaylists();
    }
  });
  const [playlistsDrawerOpen, setPlaylistsDrawerOpen] = useState(false);
  const [trackForPlaylistModal, setTrackForPlaylistModal] = useState<AudioTrack | null>(null);
  const [activeQueue, setActiveQueue] = useState<ActiveAudioQueue | null>(null);
  const activeQueueRef = useRef<ActiveAudioQueue | null>(null);
  useEffect(() => {
    activeQueueRef.current = activeQueue;
  }, [activeQueue]);

  useEffect(() => {
    try {
      localStorage.setItem('baqarah_playlists_v1', JSON.stringify(playlists));
    } catch {
      // ignore storage quota errors
    }
  }, [playlists]);

  const handleCreatePlaylist = useCallback((name: string) => {
    const newPl: UserPlaylist = {
      id: `pl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name,
      tracks: [],
      createdAt: Date.now(),
    };
    setPlaylists((prev) => [newPl, ...prev]);
  }, []);

  const handleCreatePlaylistWithTrack = useCallback((name: string, track: AudioTrack) => {
    const newPl: UserPlaylist = {
      id: `pl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name,
      tracks: [track],
      createdAt: Date.now(),
    };
    setPlaylists((prev) => [newPl, ...prev]);
  }, []);

  const handleToggleTrackInPlaylist = useCallback((playlistId: string, track: AudioTrack) => {
    setPlaylists((prev) =>
      prev.map((pl) => {
        if (pl.id !== playlistId) return pl;
        const exists = pl.tracks.some((t) => t.id === track.id || t.url === track.url);
        return {
          ...pl,
          tracks: exists
            ? pl.tracks.filter((t) => t.id !== track.id && t.url !== track.url)
            : [...pl.tracks, track],
        };
      })
    );
  }, []);

  const handleRenamePlaylist = useCallback((id: string, name: string) => {
    setPlaylists((prev) => prev.map((pl) => (pl.id === id ? { ...pl, name } : pl)));
    setActiveQueue((q) => (q && q.playlistId === id ? { ...q, playlistName: name } : q));
  }, []);

  const handleDeletePlaylist = useCallback((id: string) => {
    setPlaylists((prev) => prev.filter((pl) => pl.id !== id));
    setActiveQueue((q) => (q && q.playlistId === id ? null : q));
  }, []);

  const handleRemoveTrackFromPlaylist = useCallback((playlistId: string, trackIndex: number) => {
    setPlaylists((prev) =>
      prev.map((pl) => {
        if (pl.id !== playlistId) return pl;
        return {
          ...pl,
          tracks: pl.tracks.filter((_, idx) => idx !== trackIndex),
        };
      })
    );
  }, []);

  const handleMoveTrackInPlaylist = useCallback(
    (playlistId: string, fromIndex: number, toIndex: number) => {
      setPlaylists((prev) =>
        prev.map((pl) => {
          if (pl.id !== playlistId) return pl;
          if (toIndex < 0 || toIndex >= pl.tracks.length) return pl;
          const next = pl.tracks.slice();
          const [moved] = next.splice(fromIndex, 1);
          next.splice(toIndex, 0, moved);
          return { ...pl, tracks: next };
        })
      );
    },
    []
  );

  // Reading Focus Mode (auto-hide header & nav on scroll down)
  const [focusMode, setFocusMode] = useState<boolean>(() => {
    return localStorage.getItem('baqarah_reading_focus_mode') === 'true';
  });
  const [headerHiddenOnScroll, setHeaderHiddenOnScroll] = useState(false);
  const lastScrollYRef = useRef(0);

  useEffect(() => {
    localStorage.setItem('baqarah_reading_focus_mode', String(focusMode));
  }, [focusMode]);

  useEffect(() => {
    if (activeSection !== 'reading' || !focusMode) {
      setHeaderHiddenOnScroll(false);
      return;
    }

    lastScrollYRef.current = window.scrollY;
    let rafId = 0;

    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        const currentY = window.scrollY;
        const prevY = lastScrollYRef.current;

        if (currentY <= 48) {
          setHeaderHiddenOnScroll(false);
        } else if (currentY > prevY + 8 && currentY > 90) {
          setHeaderHiddenOnScroll(true);
        } else if (currentY < prevY - 6) {
          setHeaderHiddenOnScroll(false);
        }
        lastScrollYRef.current = currentY;
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [activeSection, focusMode]);

  // Screen Wake Lock ("البقاء مضاءً أثناء الاستخدام")
  const [wakeLockEnabled, setWakeLockEnabled] = useState<boolean>(() => {
    return localStorage.getItem('baqarah_wakelock') === 'true';
  });
  const [wakeLockNote, setWakeLockNote] = useState<string | null>(null);
  const wakeLockSentinelRef = useRef<WakeLockSentinel | null>(null);

  const acquireWakeLock = useCallback(async () => {
    if (!('wakeLock' in navigator)) {
      setWakeLockNote('المتصفح الحالي لا يدعم ميزة منع إطفاء الشاشة تلقائياً.');
      return;
    }
    try {
      wakeLockSentinelRef.current = await navigator.wakeLock.request('screen');
      setWakeLockNote(null);
      wakeLockSentinelRef.current.addEventListener('release', () => {
        wakeLockSentinelRef.current = null;
      });
    } catch {
      setWakeLockNote('تم التفعيل (قد يقيد الإطار المدمج قفل الشاشة في بعض المتصفحات).');
    }
  }, []);

  const releaseWakeLock = useCallback(async () => {
    if (wakeLockSentinelRef.current) {
      try {
        await wakeLockSentinelRef.current.release();
      } catch {
        // ignore
      }
      wakeLockSentinelRef.current = null;
    }
    setWakeLockNote(null);
  }, []);

  useEffect(() => {
    localStorage.setItem('baqarah_wakelock', String(wakeLockEnabled));
    if (wakeLockEnabled) {
      acquireWakeLock();
    } else {
      releaseWakeLock();
    }
    const handleVisibility = () => {
      if (document.visibilityState === 'visible' && wakeLockEnabled) {
        acquireWakeLock();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      releaseWakeLock();
    };
  }, [wakeLockEnabled, acquireWakeLock, releaseWakeLock]);

  // Live Clock, Hijri Date & Gregorian Date
  const [now, setNow] = useState<Date>(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const formattedDates = useMemo(() => {
    const timeStr = new Intl.DateTimeFormat('ar-EG', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    }).format(now);

    const gregorianStr = new Intl.DateTimeFormat('ar-EG', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(now);

    let hijriStr = '';
    try {
      hijriStr = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }).format(now);
    } catch {
      hijriStr = new Intl.DateTimeFormat('ar-EG-u-ca-islamic', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }).format(now);
    }

    return { timeStr, gregorianStr, hijriStr };
  }, [now]);

  // Global Audio Engine + Sleep Timer + Visual Cinema Sync
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [currentTrack, setCurrentTrack] = useState<AudioTrack | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isAudioLoading, setIsAudioLoading] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [radioStreamIndex, setRadioStreamIndex] = useState(0);

  const [externalAudioStopNonce, setExternalAudioStopNonce] = useState(0);
  const [visualCinemaPlaying, setVisualCinemaPlaying] = useState(false);

  const [sleepEndAt, setSleepEndAt] = useState<number | null>(null);
  const [sleepSecondsLeft, setSleepSecondsLeft] = useState<number | null>(null);
  const [sleepNotice, setSleepNotice] = useState<string | null>(null);

  const stopGlobalAudio = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
    }
    setIsPlaying(false);
  }, []);

  const handleSetSleepMinutes = useCallback((minutes: number | null) => {
    setSleepNotice(null);
    if (minutes === null) {
      setSleepEndAt(null);
      setSleepSecondsLeft(null);
      return;
    }
    const target = Date.now() + minutes * 60 * 1000;
    setSleepEndAt(target);
    setSleepSecondsLeft(minutes * 60);
  }, []);

  useEffect(() => {
    if (!sleepEndAt) return;
    const tick = () => {
      const remaining = Math.ceil((sleepEndAt - Date.now()) / 1000);
      if (remaining <= 0) {
        audioRef.current?.pause();
        setIsPlaying(false);
        setExternalAudioStopNonce((n) => n + 1);
        setSleepEndAt(null);
        setSleepSecondsLeft(null);
        setSleepNotice('تم إيقاف الصوت تلقائياً بانتهاء مؤقت النوم.');
      } else {
        setSleepSecondsLeft(remaining);
      }
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [sleepEndAt]);

  const startTrackEngine = useCallback(
    (track: AudioTrack, queue: ActiveAudioQueue | null) => {
      setExternalAudioStopNonce((n) => n + 1);
      setActiveQueue(queue);
      activeQueueRef.current = queue;

      if (!audioRef.current) {
        audioRef.current = new Audio();
      }
      const audio = audioRef.current;
      setAudioError(null);
      setSleepNotice(null);
      setIsAudioLoading(true);
      setCurrentTrack(track);
      setCurrentTime(0);
      setDuration(0);

      audio.src = track.url;
      audio.playbackRate = track.isLive ? 1 : playbackRate;

      audio.oncanplay = () => {
        setIsAudioLoading(false);
      };
      audio.ontimeupdate = () => {
        setCurrentTime(audio.currentTime);
      };
      audio.onloadedmetadata = () => {
        if (Number.isFinite(audio.duration)) setDuration(audio.duration);
      };
      audio.onended = () => {
        const q = activeQueueRef.current;
        if (q && q.currentIndex + 1 < q.tracks.length) {
          const nextIdx = q.currentIndex + 1;
          const nextQueue: ActiveAudioQueue = { ...q, currentIndex: nextIdx };
          startTrackEngine(q.tracks[nextIdx], nextQueue);
        } else {
          setIsPlaying(false);
        }
      };
      audio.onerror = () => {
        setIsAudioLoading(false);
        setIsPlaying(false);
        setAudioError('تعذر تشغيل هذا المقطع الصوتي حالياً، جرب خادماً أو قارئاً آخر.');
      };

      audio
        .play()
        .then(() => {
          setIsPlaying(true);
          setIsAudioLoading(false);
        })
        .catch(() => {
          setIsAudioLoading(false);
          setIsPlaying(false);
          setAudioError('اضغط تشغيل لبدء الصوت.');
        });
    },
    [playbackRate]
  );

  const playTrack = useCallback(
    (track: AudioTrack) => {
      startTrackEngine(track, null);
    },
    [startTrackEngine]
  );

  const handlePlayPlaylist = useCallback(
    (playlist: UserPlaylist, startIndex = 0) => {
      if (!playlist.tracks.length) return;
      const idx = Math.max(0, Math.min(startIndex, playlist.tracks.length - 1));
      const queue: ActiveAudioQueue = {
        playlistId: playlist.id,
        playlistName: playlist.name,
        tracks: playlist.tracks,
        currentIndex: idx,
      };
      startTrackEngine(playlist.tracks[idx], queue);
    },
    [startTrackEngine]
  );

  const handlePlayFavoritesQueue = useCallback(() => {
    if (!favoriteReadings.length) return;
    const tracks: AudioTrack[] = favoriteReadings.map((item) => ({
      id: `fav-q-${item.id}`,
      title: `سورة البقرة · ${item.reciterName}`,
      subtitle: item.moshafName,
      url: item.surahUrl,
      sourceLabel: 'التلاوات المفضلة',
      isLive: false,
    }));
    const queue: ActiveAudioQueue = {
      playlistId: 'favorites-queue',
      playlistName: 'التلاوات المفضلة',
      tracks,
      currentIndex: 0,
    };
    startTrackEngine(tracks[0], queue);
  }, [favoriteReadings, startTrackEngine]);

  const handlePrevQueueTrack = useCallback(() => {
    const q = activeQueueRef.current;
    if (!q || q.currentIndex <= 0) return;
    const prevIdx = q.currentIndex - 1;
    startTrackEngine(q.tracks[prevIdx], { ...q, currentIndex: prevIdx });
  }, [startTrackEngine]);

  const handleNextQueueTrack = useCallback(() => {
    const q = activeQueueRef.current;
    if (!q || q.currentIndex >= q.tracks.length - 1) return;
    const nextIdx = q.currentIndex + 1;
    startTrackEngine(q.tracks[nextIdx], { ...q, currentIndex: nextIdx });
  }, [startTrackEngine]);

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !currentTrack) return;
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      setExternalAudioStopNonce((n) => n + 1);
      setAudioError(null);
      setSleepNotice(null);
      audio
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setAudioError('تعذر استئناف التشغيل.'));
    }
  }, [currentTrack, isPlaying]);

  const toggleCairoRadio = useCallback(() => {
    if (currentTrack?.id === 'cairo-quran-radio') {
      togglePlay();
      return;
    }
    const url = CAIRO_QURAN_RADIO_STREAMS[radioStreamIndex];
    playTrack({
      id: 'cairo-quran-radio',
      title: 'إذاعة القرآن الكريم من القاهرة',
      subtitle: 'البث الحي المباشر على مدار الساعة',
      url,
      sourceLabel: 'البث المباشر · القاهرة',
      isLive: true,
    });
  }, [currentTrack?.id, playTrack, radioStreamIndex, togglePlay]);

  const tryNextRadioServer = useCallback(() => {
    const nextIdx = (radioStreamIndex + 1) % CAIRO_QURAN_RADIO_STREAMS.length;
    setRadioStreamIndex(nextIdx);
    playTrack({
      id: 'cairo-quran-radio',
      title: 'إذاعة القرآن الكريم من القاهرة',
      subtitle: `البث المباشر (خادم رقم ${nextIdx + 1})`,
      url: CAIRO_QURAN_RADIO_STREAMS[nextIdx],
      sourceLabel: 'البث المباشر · القاهرة',
      isLive: true,
    });
  }, [playTrack, radioStreamIndex]);

  useEffect(() => {
    return () => {
      audioRef.current?.pause();
    };
  }, []);

  const handleOpenTafsirForAyah = useCallback(
    (ayahNumber: number) => {
      setTafsirInitialAyah(ayahNumber);
      navigateTo('tafsir');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [navigateTo]
  );

  const isHome = activeSection === 'home';
  const totalFavoritesCount = favoriteReadings.length + bookmarks.length;
  const shouldHideChrome = activeSection === 'reading' && focusMode && headerHiddenOnScroll;

  return (
    <div className="relative min-h-screen flex flex-col">
      {/* Background Wallpaper Layer */}
      {activeWallpaperSrc && (
        <div className="fixed inset-0 -z-10 pointer-events-none">
          <img
            src={activeWallpaperSrc}
            alt=""
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div
            className={`absolute inset-0 transition-colors duration-300 ${
              isHome
                ? 'bg-[#FAF7F2]/10 dark:bg-[#0B0F0D]/18'
                : 'bg-[#FAF7F2]/84 dark:bg-[#0B0F0D]/86 backdrop-blur-[2px]'
            }`}
          />
        </div>
      )}

      {/* Topmost Operational Utility Bar (Date, Time, Favorites, Playlists, Wake Lock, Theme, Wallpapers, Install) */}
      <section
        aria-label="شريط التاريخ والأدوات"
        className="relative z-30 border-b border-stone-200/70 dark:border-stone-800/70 bg-[#FAF7F2]/76 dark:bg-[#0D110F]/76 backdrop-blur-md"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2 flex flex-col lg:flex-row lg:items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] sm:text-xs text-stone-700 dark:text-stone-300">
            <span className="font-semibold text-stone-900 dark:text-stone-100 tabular-nums">
              {formattedDates.timeStr}
            </span>
            <span aria-hidden="true" className="text-stone-400">
              ·
            </span>
            <span>{formattedDates.hijriStr} هـ</span>
            <span aria-hidden="true" className="text-stone-400">
              ·
            </span>
            <span className="text-stone-600 dark:text-stone-400">{formattedDates.gregorianStr}</span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {/* Unified Favorites Drawer Trigger */}
            <button
              type="button"
              onClick={() =>
                openFavorites(activeSection === 'reading' ? 'ayahs' : 'readings')
              }
              className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] sm:text-xs font-medium rounded-lg border border-amber-700/35 dark:border-amber-500/35 bg-amber-50/75 dark:bg-amber-950/30 text-amber-900 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-950/50 transition-colors whitespace-nowrap shrink-0 tabular-nums"
            >
              <Star className="w-3.5 h-3.5 fill-current" />
              <span>المفضلة ({totalFavoritesCount})</span>
            </button>

            {/* Playlists Drawer Trigger */}
            <button
              type="button"
              onClick={() => setPlaylistsDrawerOpen(true)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] sm:text-xs font-medium rounded-lg border border-emerald-700/35 dark:border-emerald-500/35 bg-emerald-50/75 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-950/50 transition-colors whitespace-nowrap shrink-0 tabular-nums"
            >
              <ListMusic className="w-3.5 h-3.5" />
              <span>قوائم التشغيل ({playlists.length})</span>
            </button>

            {/* Keep Screen Awake Toggle */}
            <button
              type="button"
              onClick={() => setWakeLockEnabled((v) => !v)}
              aria-pressed={wakeLockEnabled}
              title="منع إطفاء شاشة الجهاز أثناء القراءة والتلاوة"
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] sm:text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                wakeLockEnabled
                  ? 'border-emerald-700/50 dark:border-emerald-500/50 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-300'
                  : 'border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800'
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              <span>البقاء مضاءً: {wakeLockEnabled ? 'مفعل' : 'متوقف'}</span>
            </button>

            {/* Light / Dark Mode Toggle */}
            <button
              type="button"
              onClick={() => setDarkMode((d) => !d)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] sm:text-xs font-medium rounded-lg border border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors whitespace-nowrap shrink-0"
            >
              {darkMode ? (
                <>
                  <Sun className="w-3.5 h-3.5" />
                  <span>الوضع المشرق</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5" />
                  <span>الوضع الداكن</span>
                </>
              )}
            </button>

            {/* Wallpapers Modal Trigger */}
            <button
              type="button"
              onClick={() => setWallpaperModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] sm:text-xs font-medium rounded-lg border border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors whitespace-nowrap shrink-0"
            >
              <ImageIcon className="w-3.5 h-3.5" />
              <span>الخلفيات</span>
            </button>

            {/* PWA Install Button */}
            <PWAInstallButton />
          </div>
        </div>
      </section>

      {/* Main Navigation Header: Strict 3-Zone Contract, auto-hides on scroll in Focus Mode */}
      <header
        className={`sticky top-0 z-30 border-b border-stone-200/85 dark:border-stone-800/85 bg-[#FAF7F2]/88 dark:bg-[#0D110F]/88 backdrop-blur-md transition-all duration-300 ${
          shouldHideChrome
            ? '-translate-y-full opacity-0 pointer-events-none'
            : 'translate-y-0 opacity-100'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Title */}
          <button
            type="button"
            onClick={() => navigateTo('home')}
            className="font-editorial text-xl sm:text-2xl font-bold text-stone-900 dark:text-stone-100 whitespace-nowrap shrink-0 text-right"
          >
            موسوعة سورة البقرة
          </button>

          {/* Zone 2: Clean Single-Line Nav Links */}
          <nav
            aria-label="الأقسام الرئيسية"
            className="hidden md:flex items-center gap-7 text-sm font-medium"
          >
            {NAV_SECTIONS.map((sec) => {
              const active = activeSection === sec.id;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => navigateTo(sec.id)}
                  className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                    active
                      ? 'border-emerald-800 dark:border-emerald-400 text-emerald-950 dark:text-emerald-300 font-semibold'
                      : 'border-transparent text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
                  }`}
                >
                  {sec.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action (Cairo Quran Radio) */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={toggleCairoRadio}
              className={`inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                currentTrack?.id === 'cairo-quran-radio' && isPlaying
                  ? 'bg-emerald-800 text-white hover:bg-emerald-900'
                  : 'bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 hover:opacity-90'
              }`}
            >
              <Radio className="w-4 h-4" />
              <span>
                {currentTrack?.id === 'cairo-quran-radio' && isPlaying
                  ? 'إذاعة القاهرة · مباشر'
                  : 'إذاعة القاهرة'}
              </span>
            </button>
          </div>
        </div>

        {/* Mobile Compact Section Bar */}
        <nav
          aria-label="تنقل الجوال"
          className="md:hidden border-t border-stone-200/70 dark:border-stone-800/70 px-3 py-1.5 flex items-center justify-around gap-1.5"
        >
          {NAV_SECTIONS.map((sec) => {
            const active = activeSection === sec.id;
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => navigateTo(sec.id)}
                className={`px-2 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-emerald-900/10 dark:bg-emerald-500/20 text-emerald-900 dark:text-emerald-300 font-semibold'
                    : 'text-stone-600 dark:text-stone-400'
                }`}
              >
                {sec.label}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Discreet Floating Reveal Button when Focus Mode hides the header */}
      {shouldHideChrome && (
        <button
          type="button"
          onClick={() => setHeaderHiddenOnScroll(false)}
          className="fixed top-3 left-4 z-40 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-stone-300/80 dark:border-stone-700/80 bg-white/85 dark:bg-[#141917]/85 backdrop-blur-md text-stone-800 dark:text-stone-200 shadow-sm hover:bg-white dark:hover:bg-stone-900 transition-colors"
        >
          <ChevronDown className="w-3.5 h-3.5" />
          <span>إظهار التنقل</span>
        </button>
      )}

      {/* Main Content Container */}
      <main
        className={`flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 pt-4 space-y-5 ${
          currentTrack ? 'pb-28' : 'pb-12'
        }`}
      >
        {wakeLockNote && (
          <p className="text-xs text-stone-700 dark:text-stone-300 bg-white/80 dark:bg-stone-900/80 rounded-lg px-3 py-1.5 inline-block">
            {wakeLockNote}
          </p>
        )}

        {/* Background Visual Cinema Quick Return Banner when active on other tabs */}
        {visualCinemaPlaying && activeSection !== 'visual' && (
          <div className="border border-emerald-700/40 dark:border-emerald-500/40 bg-white/90 dark:bg-[#141917]/90 backdrop-blur-md rounded-xl px-4 py-2.5 flex items-center justify-between gap-3 text-xs">
            <span className="font-medium text-emerald-900 dark:text-emerald-300">
              المصحف المرئي المتزامن يعمل حالياً في الخلفية
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => navigateTo('visual')}
                className="px-3 py-1 rounded-md bg-emerald-800 text-white hover:bg-emerald-900 transition-colors"
              >
                عرض الشاشة المرئية
              </button>
              <button
                type="button"
                onClick={() => setExternalAudioStopNonce((n) => n + 1)}
                className="px-3 py-1 rounded-md border border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-300"
              >
                إيقاف
              </button>
            </div>
          </div>
        )}

        {/* Compact Periodic Hadith Virtues Display — shown on Home page only */}
        {activeSection === 'home' && <HadithCarousel />}

        {/* Mounted Sections (kept alive across tab switches) */}
        {visitedSections.has('reading') && (
          <div className={activeSection === 'reading' ? 'block' : 'hidden'}>
            <ReadingSection
              bookmarks={bookmarks}
              jumpTarget={readingJumpTarget}
              currentTrack={currentTrack}
              isPlaying={isPlaying}
              focusMode={focusMode}
              onToggleFocusMode={() => setFocusMode((f) => !f)}
              onToggleBookmark={handleToggleBookmark}
              onOpenBookmarks={() => openFavorites('ayahs')}
              onOpenTafsirForAyah={handleOpenTafsirForAyah}
              onPlayTrack={playTrack}
              onTogglePlay={togglePlay}
            />
          </div>
        )}

        {visitedSections.has('listening') && (
          <div className={activeSection === 'listening' ? 'block' : 'hidden'}>
            <ListeningSection
              currentTrack={currentTrack}
              isPlaying={isPlaying}
              favoriteReadings={favoriteReadings}
              playlistsCount={playlists.length}
              onToggleFavoriteReading={handleToggleFavoriteReading}
              onOpenFavorites={() => openFavorites('readings')}
              onOpenPlaylists={() => setPlaylistsDrawerOpen(true)}
              onAddTrackToPlaylist={(track) => setTrackForPlaylistModal(track)}
              onPlayFavoritesQueue={handlePlayFavoritesQueue}
              onPlayTrack={playTrack}
              onTogglePlay={togglePlay}
              onToggleCairoRadio={toggleCairoRadio}
              isCairoRadioActive={currentTrack?.id === 'cairo-quran-radio'}
            />
          </div>
        )}

        {visitedSections.has('visual') && (
          <div className={activeSection === 'visual' ? 'block' : 'hidden'}>
            <VisualSection
              externalAudioStopNonce={externalAudioStopNonce}
              onStopOtherAudio={stopGlobalAudio}
              onPlayingStateChange={setVisualCinemaPlaying}
            />
          </div>
        )}

        {visitedSections.has('tafsir') && (
          <div className={activeSection === 'tafsir' ? 'block' : 'hidden'}>
            <TafsirSection
              initialAyah={tafsirInitialAyah}
              currentTrack={currentTrack}
              isPlaying={isPlaying}
              onPlayTrack={playTrack}
              onTogglePlay={togglePlay}
              onAddTrackToPlaylist={(track) => setTrackForPlaylistModal(track)}
            />
          </div>
        )}
      </main>

      {/* Quiet Editorial Footer */}
      <footer
        className={`border-t border-stone-200/70 dark:border-stone-800/70 backdrop-blur-md py-3.5 px-4 text-center text-xs text-stone-600 dark:text-stone-400 ${
          isHome ? 'bg-white/55 dark:bg-[#0D110F]/55' : 'bg-white/80 dark:bg-[#0D110F]/80'
        }`}
      >
        موسوعة سورة البقرة · أخذها بركة · القراءة بالروايات المتواترة · تسجيلات الإذاعة المصرية · موسوعة التفسير
      </footer>

      {/* Offline Status Banner */}
      {!isOnline && (
        <div className="fixed bottom-20 left-4 z-50 flex items-center gap-2 rounded-lg bg-amber-700 px-3 py-2 text-xs font-medium text-white shadow-lg">
          <WifiOff className="w-3.5 h-3.5" />
          <span>وضع عدم الاتصال — يتم استخدام البيانات المحفوظة</span>
        </div>
      )}

      {/* Unified Favorites Drawer (Recitations + Bookmarked Ayahs) */}
      <BookmarksDrawer
        isOpen={favoritesDrawerOpen}
        initialTab={favoritesInitialTab}
        onClose={() => setFavoritesDrawerOpen(false)}
        bookmarks={bookmarks}
        favoriteReadings={favoriteReadings}
        currentTrack={currentTrack}
        isPlaying={isPlaying}
        onGoToBookmark={handleGoToBookmark}
        onRemoveBookmark={handleRemoveBookmark}
        onUpdateBookmarkNote={handleUpdateBookmarkNote}
        onPlayTrack={playTrack}
        onTogglePlay={togglePlay}
        onRemoveFavoriteReading={handleRemoveFavoriteReading}
      />

      {/* User Playlists Drawer */}
      <PlaylistsDrawer
        isOpen={playlistsDrawerOpen}
        onClose={() => setPlaylistsDrawerOpen(false)}
        playlists={playlists}
        currentTrack={currentTrack}
        activeQueue={activeQueue}
        isPlaying={isPlaying}
        onCreatePlaylist={handleCreatePlaylist}
        onRenamePlaylist={handleRenamePlaylist}
        onDeletePlaylist={handleDeletePlaylist}
        onRemoveTrackFromPlaylist={handleRemoveTrackFromPlaylist}
        onMoveTrackInPlaylist={handleMoveTrackInPlaylist}
        onPlayPlaylist={handlePlayPlaylist}
        onTogglePlay={togglePlay}
      />

      {/* Add Track to Playlist Modal */}
      <AddToPlaylistModal
        track={trackForPlaylistModal}
        playlists={playlists}
        onClose={() => setTrackForPlaylistModal(null)}
        onToggleTrackInPlaylist={handleToggleTrackInPlaylist}
        onCreatePlaylistWithTrack={handleCreatePlaylistWithTrack}
      />

      {/* Wallpaper Picker, Auto-Rotation & Device Upload Modal */}
      <WallpaperModal
        isOpen={wallpaperModalOpen}
        onClose={() => setWallpaperModalOpen(false)}
        activeWallpaperId={wallpaperId}
        wallpaperInterval={wallpaperInterval}
        customWallpaperUrl={customWallpaper}
        onSelectWallpaper={handleSelectWallpaper}
        onChangeWallpaperInterval={handleChangeWallpaperInterval}
        onRotateWallpaperNow={handleRotateWallpaperNow}
        onUploadCustomWallpaper={handleUploadCustomWallpaper}
        onClearCustomWallpaper={handleClearCustomWallpaper}
      />

      {/* Persistent Global Audio Player with Sleep Timer & Playlist Controls */}
      <GlobalAudioPlayer
        track={currentTrack}
        activeQueue={activeQueue}
        isPlaying={isPlaying}
        isLoading={isAudioLoading}
        currentTime={currentTime}
        duration={duration}
        playbackRate={playbackRate}
        audioError={audioError}
        sleepSecondsLeft={sleepSecondsLeft}
        sleepNotice={sleepNotice}
        onSetSleepMinutes={handleSetSleepMinutes}
        onTogglePlay={togglePlay}
        onPrevTrack={handlePrevQueueTrack}
        onNextTrack={handleNextQueueTrack}
        onSeek={(time) => {
          if (audioRef.current) {
            audioRef.current.currentTime = time;
            setCurrentTime(time);
          }
        }}
        onChangeRate={(rate) => {
          setPlaybackRate(rate);
          if (audioRef.current && !currentTrack?.isLive) {
            audioRef.current.playbackRate = rate;
          }
        }}
        onClose={() => {
          audioRef.current?.pause();
          setIsPlaying(false);
          setCurrentTrack(null);
          setActiveQueue(null);
          handleSetSleepMinutes(null);
        }}
        onTryFallbackRadio={
          currentTrack?.id === 'cairo-quran-radio' ? tryNextRadioServer : undefined
        }
      />
    </div>
  );
}
