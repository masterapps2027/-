export type Riwayah = 'hafs' | 'qaloon' | 'warsh';

export type ActiveSection = 'home' | 'reading' | 'listening' | 'visual' | 'tafsir';

export type TafsirSubTab = 'written' | 'audio' | 'video';

export type HadithIntervalMode = '15m' | '1h' | '4h' | '12h' | '24h' | 'manual';

export type WallpaperIntervalMode = 'manual' | '1m' | '5m' | '15m' | '1h' | '4h' | '24h';

export type AudioTafsirScholarId = 'shaarawy' | 'uthaymeen' | 'suhaimi' | 'faqihi';

export type VideoTafsirScholarId =
  | 'abdelmonem'
  | 'shaarawy'
  | 'alkhamis'
  | 'nabulsi'
  | 'uthaymeen';

export type TafsirBookKey =
  | 'mukhtasar'
  | 'muharrar'
  | 'tabari'
  | 'tadabbur'
  | 'ibn_kathir'
  | 'saadi';

export interface AyahItem {
  numberInSurah: number;
  globalNumber: number;
  text: string;
  page: number;
  juz: number;
  hizbQuarter: number;
}

export interface AyahBookmark {
  ayah: number;
  page: number;
  textPreview: string;
  note?: string;
  createdAt: number;
}

export interface FavoriteReading {
  id: string;
  reciterName: string;
  moshafName: string;
  riwayahTag: string;
  surahUrl: string;
}

export interface SurahHadith {
  id: string;
  text: string;
  narrator: string;
  source: string;
  benefit: string;
}

export interface SurahLandmark {
  label: string;
  ayah: number;
  page: number;
  subtitle: string;
}

export interface MoshafStream {
  id: number;
  name: string;
  server: string;
  surahUrl: string;
  riwayahTag: string;
}

export interface ReciterEntry {
  id: number | string;
  name: string;
  isEgyptianRadio?: boolean;
  eraNote?: string;
  moshaf: MoshafStream[];
}

export interface SurahMeta {
  number: number;
  name: string;
  englishName: string;
  numberOfAyahs: number;
  revelationType: string;
}

export interface AyahAudioReciter {
  id: string;
  name: string;
  style: string;
  riwayah: Riwayah | 'all';
  group?: 'egyptian' | 'haramain' | 'riwayat';
  getAyahUrl: (ayahInSurah: number, globalAyah: number, surahNumber?: number) => string;
}

export interface VideoEntry {
  id: string;
  youtubeId: string;
  title: string;
  reciterOrSpeaker: string;
  channel: string;
  scope: string;
}

export interface AudioTrack {
  id: string;
  title: string;
  subtitle: string;
  url: string;
  sourceLabel: string;
  isLive?: boolean;
}

export interface UserPlaylist {
  id: string;
  name: string;
  tracks: AudioTrack[];
  createdAt: number;
}

export interface ActiveAudioQueue {
  playlistId: string;
  playlistName: string;
  tracks: AudioTrack[];
  currentIndex: number;
  isRandom?: boolean;
}

export interface WallpaperOption {
  id: string;
  label: string;
  src: string | null;
  themeHint: 'light' | 'dark' | 'both';
}

export interface TafsirAyahEntry {
  ayah: number;
  text: string;
}

export interface AudioTafsirEpisode {
  id: string;
  title: string;
  subtitle: string;
  audioUrl?: string;
  archiveIdentifier?: string;
}
