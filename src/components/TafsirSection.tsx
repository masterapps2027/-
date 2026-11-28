import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Columns2,
  ExternalLink,
  Headphones,
  ListPlus,
  Pause,
  Play,
  Search,
  Video,
} from 'lucide-react';
import {
  AudioTafsirEpisode,
  AudioTafsirScholarId,
  AudioTrack,
  AyahItem,
  TafsirAyahEntry,
  TafsirBookKey,
  TafsirSubTab,
  VideoTafsirScholarId,
} from '../types';
import {
  TAFSIR_BOOKS_META,
  VIDEO_TAFSIR_SCHOLARS,
} from '../data/encyclopediaData';
import {
  fetchAudioTafsirByScholar,
  fetchBaqarahTafsir,
  fetchSurahBaqarah,
  resolveArchiveAudioUrl,
} from '../services/quranApi';

interface TafsirSectionProps {
  initialAyah?: number;
  currentTrack: AudioTrack | null;
  isPlaying: boolean;
  onPlayTrack: (track: AudioTrack) => void;
  onTogglePlay: () => void;
  onAddTrackToPlaylist?: (track: AudioTrack) => void;
}

function toArabicDigits(num: number): string {
  return num.toString().replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);
}

const BOOK_ORDER: TafsirBookKey[] = [
  'mukhtasar',
  'muharrar',
  'tabari',
  'tadabbur',
  'ibn_kathir',
  'saadi',
];

const AUDIO_TAFSIR_SCHOLARS: Array<{
  id: AudioTafsirScholarId;
  label: string;
  description: string;
}> = [
  {
    id: 'shaarawy',
    label: 'الشيخ محمد متولي الشعراوي',
    description: 'خواطر فضيلة الشيخ الشعراوي حول سورة البقرة (تسجيل جامع + حلقات مفردة)',
  },
  {
    id: 'uthaymeen',
    label: 'الشيخ محمد بن صالح العثيمين',
    description: 'التفسير الصوتي التحليلي الكامل لسورة البقرة (٨٢ درساً صوتياً)',
  },
  {
    id: 'suhaimi',
    label: 'الشيخ صالح السحيمي (تفسير السعدي)',
    description: 'التعليق الصوتي الكامل على تفسير الإمام السعدي لسورة البقرة',
  },
  {
    id: 'faqihi',
    label: 'الشيخ علي فقيهي (تفسير السعدي)',
    description: 'دروس صوتية مقسمة بحسب أرقام الآيات لسورة البقرة من تفسير السعدي',
  },
];

const VIDEO_SCHOLAR_ORDER: VideoTafsirScholarId[] = [
  'abdelmonem',
  'shaarawy',
  'alkhamis',
  'nabulsi',
  'uthaymeen',
];

export function TafsirSection({
  initialAyah = 1,
  currentTrack,
  isPlaying,
  onPlayTrack,
  onTogglePlay,
  onAddTrackToPlaylist,
}: TafsirSectionProps) {
  const [subTab, setSubTab] = useState<TafsirSubTab>('written');

  // Written Tafsir State
  const [selectedAyahNum, setSelectedAyahNum] = useState<number>(initialAyah);
  const [primaryBook, setPrimaryBook] = useState<TafsirBookKey>('mukhtasar');
  const [compareMode, setCompareMode] = useState(false);
  const [secondaryBook, setSecondaryBook] = useState<TafsirBookKey>('tabari');
  const [ayahs, setAyahs] = useState<AyahItem[]>([]);
  const [primaryEntries, setPrimaryEntries] = useState<TafsirAyahEntry[]>([]);
  const [secondaryEntries, setSecondaryEntries] = useState<TafsirAyahEntry[]>([]);
  const [loadingPrimary, setLoadingPrimary] = useState(true);
  const [loadingSecondary, setLoadingSecondary] = useState(false);
  const [tafsirError, setTafsirError] = useState<string | null>(null);

  // Audio Tafsir State
  const [audioScholar, setAudioScholar] = useState<AudioTafsirScholarId>('shaarawy');
  const [audioEpisodes, setAudioEpisodes] = useState<AudioTafsirEpisode[]>([]);
  const [audioSearch, setAudioSearch] = useState('');
  const [loadingAudioEps, setLoadingAudioEps] = useState(false);
  const [resolvingId, setResolvingId] = useState<string | null>(null);

  // Video Tafsir State
  const [videoSpeaker, setVideoSpeaker] = useState<VideoTafsirScholarId>('abdelmonem');
  const [activeVideoId, setActiveVideoId] = useState(
    VIDEO_TAFSIR_SCHOLARS.abdelmonem.videos[0].youtubeId
  );

  useEffect(() => {
    setSelectedAyahNum(initialAyah);
  }, [initialAyah]);

  useEffect(() => {
    fetchSurahBaqarah('hafs').then(setAyahs).catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    setLoadingPrimary(true);
    setTafsirError(null);
    fetchBaqarahTafsir(primaryBook)
      .then((entries) => {
        if (!active) return;
        setPrimaryEntries(entries);
        setLoadingPrimary(false);
      })
      .catch(() => {
        if (!active) return;
        setTafsirError('تعذر تحميل التفسير حالياً، يرجى المحاولة مجدداً.');
        setLoadingPrimary(false);
      });
    return () => {
      active = false;
    };
  }, [primaryBook]);

  useEffect(() => {
    if (!compareMode) return;
    let active = true;
    setLoadingSecondary(true);
    fetchBaqarahTafsir(secondaryBook)
      .then((entries) => {
        if (!active) return;
        setSecondaryEntries(entries);
        setLoadingSecondary(false);
      })
      .catch(() => {
        if (active) setLoadingSecondary(false);
      });
    return () => {
      active = false;
    };
  }, [compareMode, secondaryBook]);

  useEffect(() => {
    if (subTab !== 'audio') return;
    let active = true;
    setLoadingAudioEps(true);
    setAudioSearch('');
    fetchAudioTafsirByScholar(audioScholar)
      .then((eps) => {
        if (!active) return;
        setAudioEpisodes(eps);
        setLoadingAudioEps(false);
      })
      .catch(() => {
        if (active) setLoadingAudioEps(false);
      });
    return () => {
      active = false;
    };
  }, [subTab, audioScholar]);

  const filteredAudioEpisodes = useMemo(() => {
    const q = audioSearch.trim();
    if (!q) return audioEpisodes;
    return audioEpisodes.filter((e) => e.title.includes(q));
  }, [audioEpisodes, audioSearch]);

  const currentAyahObj = useMemo(
    () => ayahs.find((a) => a.numberInSurah === selectedAyahNum),
    [ayahs, selectedAyahNum]
  );

  const primaryTafsirText = useMemo(
    () => primaryEntries.find((t) => t.ayah === selectedAyahNum)?.text ?? '',
    [primaryEntries, selectedAyahNum]
  );

  const secondaryTafsirText = useMemo(
    () => secondaryEntries.find((t) => t.ayah === selectedAyahNum)?.text ?? '',
    [secondaryEntries, selectedAyahNum]
  );

  const handlePlayAudioTafsir = async (ep: AudioTafsirEpisode) => {
    const trackId = `tafsir-audio-${ep.id}`;
    if (currentTrack?.id === trackId) {
      onTogglePlay();
      return;
    }

    let url = ep.audioUrl;
    if (!url && ep.archiveIdentifier) {
      setResolvingId(ep.id);
      const resolved = await resolveArchiveAudioUrl(ep.archiveIdentifier);
      setResolvingId(null);
      if (!resolved) return;
      url = resolved;
      setAudioEpisodes((prev) =>
        prev.map((item) => (item.id === ep.id ? { ...item, audioUrl: resolved } : item))
      );
    }

    if (!url) return;

    onPlayTrack({
      id: trackId,
      title: ep.title,
      subtitle: ep.subtitle,
      url,
      sourceLabel: 'التفسير المسموع · سورة البقرة',
      isLive: false,
    });
  };

  const handleQueueAudioTafsir = async (ep: AudioTafsirEpisode) => {
    if (!onAddTrackToPlaylist) return;
    let url = ep.audioUrl;
    if (!url && ep.archiveIdentifier) {
      setResolvingId(ep.id);
      const resolved = await resolveArchiveAudioUrl(ep.archiveIdentifier);
      setResolvingId(null);
      if (!resolved) return;
      url = resolved;
      setAudioEpisodes((prev) =>
        prev.map((item) => (item.id === ep.id ? { ...item, audioUrl: resolved } : item))
      );
    }
    if (!url) return;
    onAddTrackToPlaylist({
      id: `pl-tafsir-${ep.id}`,
      title: ep.title,
      subtitle: ep.subtitle,
      url,
      sourceLabel: 'التفسير المسموع · سورة البقرة',
      isLive: false,
    });
  };

  const activeScholarMeta = VIDEO_TAFSIR_SCHOLARS[videoSpeaker];
  const activeVideoObj =
    activeScholarMeta.videos.find((v) => v.youtubeId === activeVideoId) ??
    activeScholarMeta.videos[0];

  return (
    <div className="space-y-6">
      <div className="border border-stone-200/90 dark:border-stone-800/90 bg-white/90 dark:bg-[#141917]/90 backdrop-blur-md rounded-xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="font-editorial text-2xl sm:text-3xl font-bold text-stone-900 dark:text-stone-100">
            موسوعة تفسير سورة البقرة
          </h1>
          <p className="text-sm text-stone-600 dark:text-stone-400 mt-1">
            التفسير المقروء (المختصر، المحرر، الطبري، تدبر وعمل) · التفسير المسموع (الشعراوي، العثيمين، السعدي) · التفسير المرئي (د. أحمد عبد المنعم وآخرون)
          </p>
        </div>

        <div
          className="flex flex-wrap items-center gap-1 p-1 bg-stone-100 dark:bg-stone-900 rounded-lg border border-stone-200 dark:border-stone-800 shrink-0"
          role="tablist"
          aria-label="أقسام التفسير"
        >
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'written'}
            onClick={() => setSubTab('written')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              subTab === 'written'
                ? 'bg-white dark:bg-[#1F2723] text-emerald-900 dark:text-emerald-300 shadow-sm'
                : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            التفسير المقروء
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'audio'}
            onClick={() => setSubTab('audio')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              subTab === 'audio'
                ? 'bg-white dark:bg-[#1F2723] text-emerald-900 dark:text-emerald-300 shadow-sm'
                : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
            }`}
          >
            <Headphones className="w-4 h-4" />
            التفسير المسموع
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'video'}
            onClick={() => setSubTab('video')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              subTab === 'video'
                ? 'bg-white dark:bg-[#1F2723] text-emerald-900 dark:text-emerald-300 shadow-sm'
                : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
            }`}
          >
            <Video className="w-4 h-4" />
            التفسير المرئي
          </button>
        </div>
      </div>

      {/* Sub-Section 1: Written Tafsir */}
      {subTab === 'written' && (
        <div className="space-y-5">
          <div className="border border-stone-200/90 dark:border-stone-800/90 bg-white/92 dark:bg-[#141917]/92 backdrop-blur-md rounded-xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                {BOOK_ORDER.map((bookKey) => (
                  <button
                    key={bookKey}
                    type="button"
                    onClick={() => setPrimaryBook(bookKey)}
                    className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                      primaryBook === bookKey
                        ? 'bg-emerald-800 text-white border-emerald-800 dark:bg-emerald-700 dark:border-emerald-700'
                        : 'border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800'
                    }`}
                  >
                    {TAFSIR_BOOKS_META[bookKey].name}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setCompareMode((c) => !c)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                  compareMode
                    ? 'border-amber-700/60 bg-amber-50 dark:bg-amber-950/30 text-amber-900 dark:text-amber-300'
                    : 'border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800'
                }`}
              >
                <Columns2 className="w-4 h-4" />
                {compareMode ? 'إلغاء المقارنة' : 'مقارنة بين تفسيرين'}
              </button>
            </div>

            <div className="pt-3 border-t border-stone-200/70 dark:border-stone-800/70 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <label htmlFor="tafsir-ayah-select" className="text-xs font-medium text-stone-600 dark:text-stone-400">
                  اختر الآية:
                </label>
                <select
                  id="tafsir-ayah-select"
                  value={selectedAyahNum}
                  onChange={(e) => setSelectedAyahNum(Number(e.target.value))}
                  className="px-3 py-1.5 text-sm rounded-lg border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 text-stone-900 dark:text-stone-100 tabular-nums"
                >
                  {Array.from({ length: 286 }, (_, i) => i + 1).map((n) => (
                    <option key={n} value={n}>
                      الآية {toArabicDigits(n)}
                    </option>
                  ))}
                </select>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={selectedAyahNum <= 1}
                    onClick={() => setSelectedAyahNum((a) => Math.max(1, a - 1))}
                    className="px-2.5 py-1.5 text-xs rounded-lg border border-stone-200 dark:border-stone-700 disabled:opacity-40"
                  >
                    السابقة
                  </button>
                  <button
                    type="button"
                    disabled={selectedAyahNum >= 286}
                    onClick={() => setSelectedAyahNum((a) => Math.min(286, a + 1))}
                    className="px-2.5 py-1.5 text-xs rounded-lg border border-stone-200 dark:border-stone-700 disabled:opacity-40"
                  >
                    التالية
                  </button>
                </div>
              </div>

              {compareMode && (
                <div className="flex items-center gap-2">
                  <label htmlFor="secondary-tafsir-select" className="text-xs text-stone-500">
                    التفسير المقارن:
                  </label>
                  <select
                    id="secondary-tafsir-select"
                    value={secondaryBook}
                    onChange={(e) => setSecondaryBook(e.target.value as TafsirBookKey)}
                    className="px-3 py-1.5 text-xs rounded-lg border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-900"
                  >
                    {BOOK_ORDER.map((k) => (
                      <option key={k} value={k}>
                        {TAFSIR_BOOKS_META[k].name}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          </div>

          {currentAyahObj && (
            <div className="border border-stone-200/90 dark:border-stone-800/90 bg-[#FDFBF6]/95 dark:bg-[#131815]/95 rounded-xl p-6 text-center space-y-2">
              <p className="font-quran text-2xl sm:text-3xl text-stone-900 dark:text-stone-100 leading-loose">
                {currentAyahObj.text}{' '}
                <span className="text-emerald-800 dark:text-emerald-400">
                  ﴿{toArabicDigits(currentAyahObj.numberInSurah)}﴾
                </span>
              </p>
              <p className="text-xs text-stone-500 dark:text-stone-400">
                سورة البقرة · الآية {toArabicDigits(currentAyahObj.numberInSurah)} · الصفحة{' '}
                {toArabicDigits(currentAyahObj.page)} · الجزء {toArabicDigits(currentAyahObj.juz)}
              </p>
            </div>
          )}

          <div className={`grid gap-5 ${compareMode ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1'}`}>
            <article className="border border-stone-200/90 dark:border-stone-800/90 bg-white/92 dark:bg-[#141917]/92 backdrop-blur-md rounded-xl p-6 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-2 pb-3 border-b border-stone-200 dark:border-stone-800">
                <div>
                  <h2 className="font-editorial text-xl font-bold text-stone-900 dark:text-stone-100">
                    {TAFSIR_BOOKS_META[primaryBook].name}
                  </h2>
                  <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
                    {TAFSIR_BOOKS_META[primaryBook].author}
                  </p>
                </div>
                {TAFSIR_BOOKS_META[primaryBook].externalUrl && (
                  <a
                    href={TAFSIR_BOOKS_META[primaryBook].externalUrl!(selectedAyahNum)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-emerald-800 dark:text-emerald-400 hover:underline"
                  >
                    عرض في الدرر السنية
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>

              {loadingPrimary ? (
                <p className="text-sm text-stone-500 py-6">جارٍ تحميل نص التفسير...</p>
              ) : tafsirError ? (
                <p className="text-sm text-red-700 dark:text-red-400 py-6">{tafsirError}</p>
              ) : (
                <div className="text-base sm:text-[17px] leading-[1.95] text-stone-800 dark:text-stone-200 whitespace-pre-line">
                  {primaryTafsirText || 'لا يتوفر نص لهذه الآية في هذا المصدر.'}
                </div>
              )}
            </article>

            {compareMode && (
              <article className="border border-stone-200/90 dark:border-stone-800/90 bg-white/92 dark:bg-[#141917]/92 backdrop-blur-md rounded-xl p-6 space-y-4">
                <div className="pb-3 border-b border-stone-200 dark:border-stone-800">
                  <h2 className="font-editorial text-xl font-bold text-stone-900 dark:text-stone-100">
                    {TAFSIR_BOOKS_META[secondaryBook].name}
                  </h2>
                  <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
                    {TAFSIR_BOOKS_META[secondaryBook].author}
                  </p>
                </div>

                {loadingSecondary ? (
                  <p className="text-sm text-stone-500 py-6">جارٍ تحميل التفسير المقارن...</p>
                ) : (
                  <div className="text-base sm:text-[17px] leading-[1.95] text-stone-800 dark:text-stone-200 whitespace-pre-line">
                    {secondaryTafsirText || 'لا يتوفر نص لهذه الآية في هذا المصدر.'}
                  </div>
                )}
              </article>
            )}
          </div>
        </div>
      )}

      {/* Sub-Section 2: Expanded Audio Tafsir (Shaarawy + Ibn Uthaymeen + Al-Suhaimi + Al-Faqihi) */}
      {subTab === 'audio' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            {AUDIO_TAFSIR_SCHOLARS.map((sch) => (
              <button
                key={sch.id}
                type="button"
                onClick={() => setAudioScholar(sch.id)}
                className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                  audioScholar === sch.id
                    ? 'bg-emerald-800 text-white border-emerald-800'
                    : 'border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800'
                }`}
              >
                {sch.label}
              </button>
            ))}
          </div>

          <div className="border border-stone-200/90 dark:border-stone-800/90 bg-white/92 dark:bg-[#141917]/92 backdrop-blur-md rounded-xl p-5 sm:p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-200 dark:border-stone-800 pb-4">
              <div>
                <h2 className="font-editorial text-xl sm:text-2xl font-bold text-stone-900 dark:text-stone-100">
                  {AUDIO_TAFSIR_SCHOLARS.find((s) => s.id === audioScholar)?.label}
                </h2>
                <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400 mt-1">
                  {AUDIO_TAFSIR_SCHOLARS.find((s) => s.id === audioScholar)?.description}
                </p>
              </div>

              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-stone-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={audioSearch}
                  onChange={(e) => setAudioSearch(e.target.value)}
                  placeholder="تصفية الدروس أو الآيات..."
                  className="w-full pr-9 pl-3 py-2 text-xs sm:text-sm rounded-lg border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-900/70 text-stone-900 dark:text-stone-100"
                />
              </div>
            </div>

            {loadingAudioEps ? (
              <p className="text-sm text-stone-500 py-8 text-center">
                جارٍ جلب أرشيف الدروس الصوتية لسورة البقرة...
              </p>
            ) : filteredAudioEpisodes.length === 0 ? (
              <p className="text-sm text-stone-500 py-8 text-center">
                لا توجد حلقات مطابقة لبحثك في هذه السلسلة.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[540px] overflow-y-auto pr-1">
                {filteredAudioEpisodes.map((ep) => {
                  const trackId = `tafsir-audio-${ep.id}`;
                  const active = currentTrack?.id === trackId;
                  const busy = resolvingId === ep.id;
                  return (
                    <div
                      key={ep.id}
                      className={`flex items-center justify-between gap-3 p-4 rounded-xl border transition-colors ${
                        active
                          ? 'border-emerald-700 dark:border-emerald-500 bg-emerald-50/80 dark:bg-emerald-950/30'
                          : 'border-stone-200/80 dark:border-stone-800/80 hover:bg-stone-50 dark:hover:bg-stone-900/40'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                          {ep.title}
                        </p>
                        <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5 truncate">
                          {ep.subtitle}
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {onAddTrackToPlaylist && (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleQueueAudioTafsir(ep)}
                            aria-label={`إضافة ${ep.title} إلى قائمة تشغيل`}
                            title="إضافة لقائمة تشغيل"
                            className="p-2 rounded-lg border border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-300 hover:text-emerald-800 dark:hover:text-emerald-400 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
                          >
                            <ListPlus className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handlePlayAudioTafsir(ep)}
                          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                            active && isPlaying
                              ? 'bg-emerald-800 text-white'
                              : 'bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 hover:opacity-90'
                          }`}
                        >
                          {busy ? (
                            'جارٍ التحميل...'
                          ) : active && isPlaying ? (
                            <>
                              <Pause className="w-3.5 h-3.5" />
                              إيقاف
                            </>
                          ) : (
                            <>
                              <Play className="w-3.5 h-3.5" />
                              استماع
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Sub-Section 3: Expanded Video Tafsir (5 Scholars) */}
      {subTab === 'video' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            {VIDEO_SCHOLAR_ORDER.map((schId) => (
              <button
                key={schId}
                type="button"
                onClick={() => {
                  setVideoSpeaker(schId);
                  setActiveVideoId(VIDEO_TAFSIR_SCHOLARS[schId].videos[0].youtubeId);
                }}
                className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                  videoSpeaker === schId
                    ? 'bg-emerald-800 text-white border-emerald-800'
                    : 'border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800'
                }`}
              >
                {VIDEO_TAFSIR_SCHOLARS[schId].label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8 border border-stone-200/90 dark:border-stone-800/90 bg-white/92 dark:bg-[#141917]/92 backdrop-blur-md rounded-xl overflow-hidden">
              <div className="aspect-video w-full bg-black">
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${activeVideoObj.youtubeId}?rel=0`}
                  title={activeVideoObj.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="w-full h-full border-0"
                />
              </div>
              <div className="p-5 space-y-1.5">
                <h2 className="font-editorial text-xl font-bold text-stone-900 dark:text-stone-100">
                  {activeVideoObj.title}
                </h2>
                <p className="text-xs text-stone-500 dark:text-stone-400">
                  {activeVideoObj.reciterOrSpeaker} · {activeVideoObj.channel} ·{' '}
                  {activeVideoObj.scope}
                </p>
              </div>
            </div>

            <div className="lg:col-span-4 border border-stone-200/90 dark:border-stone-800/90 bg-white/92 dark:bg-[#141917]/92 backdrop-blur-md rounded-xl p-4 space-y-3">
              <div className="pb-2 border-b border-stone-200 dark:border-stone-800">
                <h3 className="text-base font-bold text-stone-900 dark:text-stone-100">
                  {activeScholarMeta.label}
                </h3>
                <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
                  {activeScholarMeta.subtitle}
                </p>
              </div>

              <div className="space-y-2 max-h-[420px] overflow-y-auto">
                {activeScholarMeta.videos.map((v) => {
                  const selected = v.youtubeId === activeVideoObj.youtubeId;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setActiveVideoId(v.youtubeId)}
                      className={`w-full text-right p-3 rounded-lg border transition-colors ${
                        selected
                          ? 'border-emerald-700 dark:border-emerald-500 bg-emerald-50/80 dark:bg-emerald-950/30'
                          : 'border-stone-200/80 dark:border-stone-800/80 hover:bg-stone-50 dark:hover:bg-stone-900/50'
                      }`}
                    >
                      <p className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                        {v.title}
                      </p>
                      <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
                        {v.scope}
                      </p>
                    </button>
                  );
                })}
              </div>

              <a
                href={activeScholarMeta.playlistUrl}
                target="_blank"
                rel="noreferrer"
                className="block text-center py-2.5 text-xs font-medium rounded-lg border border-stone-300 dark:border-stone-700 text-stone-800 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
              >
                فتح السلسلة الكاملة على يوتيوب
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
