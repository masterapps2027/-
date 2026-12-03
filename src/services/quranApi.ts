import {
  AudioTafsirEpisode,
  AudioTafsirScholarId,
  AyahItem,
  ReciterEntry,
  Riwayah,
  TafsirAyahEntry,
  TafsirBookKey,
} from '../types';
import {
  FEATURED_ADDITIONAL_RECITERS,
  FEATURED_EGYPTIAN_RECITERS,
  TAFSIR_BOOKS_META,
} from '../data/encyclopediaData';

const surahCache: Partial<Record<Riwayah, AyahItem[]>> = {};
const tafsirCache: Partial<Record<TafsirBookKey, TafsirAyahEntry[]>> = {};
let recitersCache: ReciterEntry[] | null = null;
const audioTafsirCache: Partial<Record<AudioTafsirScholarId, AudioTafsirEpisode[]>> = {};

interface AlQuranCloudAyah {
  number: number;
  text: string;
  numberInSurah: number;
  juz: number;
  page: number;
  hizbQuarter: number;
}

interface FawazAyah {
  chapter: number;
  verse: number;
  text: string;
}

export async function fetchSurahBaqarah(riwayah: Riwayah): Promise<AyahItem[]> {
  if (surahCache[riwayah]) {
    return surahCache[riwayah]!;
  }

  let hafsList = surahCache.hafs;
  if (!hafsList) {
    try {
      const res = await fetch('https://api.alquran.cloud/v1/surah/2/quran-uthmani');
      if (!res.ok) throw new Error('Failed to fetch Hafs text');
      const json = await res.json();
      const rawAyahs: AlQuranCloudAyah[] = json?.data?.ayahs ?? [];
      hafsList = rawAyahs.map((a) => ({
        numberInSurah: a.numberInSurah,
        globalNumber: a.number,
        text: a.text,
        page: a.page,
        juz: a.juz,
        hizbQuarter: a.hizbQuarter,
      }));
      surahCache.hafs = hafsList;
    } catch {
      const fallbackRes = await fetch(
        'https://cdn.jsdelivr.net/gh/fawazahmed0/quran-api@1/editions/ara-quranuthmani/2.json'
      );
      if (!fallbackRes.ok) throw new Error('تعذر تحميل نص سورة البقرة');
      const fallbackJson = await fallbackRes.json();
      const verses: FawazAyah[] = fallbackJson?.chapter ?? [];
      hafsList = verses.map((v, idx) => ({
        numberInSurah: v.verse,
        globalNumber: 7 + v.verse,
        text: v.text,
        page: Math.min(49, 2 + Math.floor(idx / 6)),
        juz: idx < 141 ? 1 : idx < 252 ? 2 : 3,
        hizbQuarter: 1 + Math.floor(idx / 15),
      }));
      surahCache.hafs = hafsList;
    }
  }

  if (riwayah === 'hafs') {
    return hafsList;
  }

  const edition = riwayah === 'qaloon' ? 'ara-quranqaloon' : 'ara-quranwarsh';
  const res = await fetch(
    `https://cdn.jsdelivr.net/gh/fawazahmed0/quran-api@1/editions/${edition}/2.json`
  );
  if (!res.ok) {
    throw new Error('تعذر تحميل نص الرواية المطلوبة');
  }
  const json = await res.json();
  const chapter: FawazAyah[] = json?.chapter ?? [];

  const merged: AyahItem[] = chapter.map((v, idx) => {
    const meta = hafsList![idx] ?? {
      globalNumber: 7 + v.verse,
      page: 2,
      juz: 1,
      hizbQuarter: 1,
    };
    return {
      numberInSurah: v.verse,
      globalNumber: meta.globalNumber,
      text: v.text,
      page: meta.page,
      juz: meta.juz,
      hizbQuarter: meta.hizbQuarter,
    };
  });

  surahCache[riwayah] = merged;
  return merged;
}

interface Mp3QuranReciterApi {
  id: number;
  name: string;
  moshaf: Array<{
    id: number;
    name: string;
    server: string;
    surah_list: string;
  }>;
}

export async function fetchBaqarahReciters(): Promise<ReciterEntry[]> {
  if (recitersCache) return recitersCache;

  try {
    const res = await fetch('https://www.mp3quran.net/api/v3/reciters?language=ar');
    if (!res.ok) throw new Error('Failed to fetch reciters');
    const json = await res.json();
    const list: Mp3QuranReciterApi[] = json?.reciters ?? [];

    const egyptianFeaturedIds = new Set([112, 118, 51, 121]);
    const additionalEgyptianNames = /مصطفى إسماعيل|الشحات محمد أنور|محمد رفعت|شعيشع|الطبلاوي|الحذيفي/;

    const mapped: ReciterEntry[] = list
      .map((rec) => {
        const validMoshafs = (rec.moshaf ?? [])
          .filter((m) => m.surah_list?.split(',').includes('2'))
          .map((m) => {
            const cleanServer = m.server.endsWith('/') ? m.server : `${m.server}/`;
            return {
              id: m.id,
              name: m.name,
              server: cleanServer,
              surahUrl: `${cleanServer}002.mp3`,
              riwayahTag: m.name.split('-')[0]?.trim() || 'حفص',
            };
          });

        if (validMoshafs.length === 0) return null;

        const isEgyptianRadio =
          egyptianFeaturedIds.has(rec.id) || additionalEgyptianNames.test(rec.name);

        return {
          id: rec.id,
          name: rec.name,
          isEgyptianRadio,
          moshaf: validMoshafs,
        } as ReciterEntry;
      })
      .filter((x): x is ReciterEntry => x !== null && !egyptianFeaturedIds.has(Number(x.id)));

    const combined = [
      ...FEATURED_EGYPTIAN_RECITERS,
      ...FEATURED_ADDITIONAL_RECITERS,
      ...mapped,
    ];
    recitersCache = combined;
    return combined;
  } catch {
    return [...FEATURED_EGYPTIAN_RECITERS, ...FEATURED_ADDITIONAL_RECITERS];
  }
}

export async function fetchBaqarahTafsir(book: TafsirBookKey): Promise<TafsirAyahEntry[]> {
  if (tafsirCache[book]) {
    return tafsirCache[book]!;
  }

  const meta = TAFSIR_BOOKS_META[book];

  try {
    const res = await fetch(
      `https://raw.githubusercontent.com/spa5k/tafsir_api/main/tafsir/${meta.slug}/2.json`
    );
    if (!res.ok) throw new Error('Tafsir fetch failed');
    const json = await res.json();

    const list: Array<{ ayah: number; text: string }> = Array.isArray(json)
      ? json
      : Array.isArray(json?.ayahs)
      ? json.ayahs
      : [];

    const normalized = list
      .map((item) => ({
        ayah: Number(item.ayah),
        text: String(item.text ?? '').trim(),
      }))
      .sort((a, b) => a.ayah - b.ayah);

    if (normalized.length > 0) {
      tafsirCache[book] = normalized;
      return normalized;
    }
    throw new Error('Empty tafsir list');
  } catch (err) {
    if (book === 'mukhtasar') {
      const qRes = await fetch('https://quranenc.com/api/v1/translation/sura/arabic_mokhtasar/2');
      if (!qRes.ok) throw err;
      const qJson = await qRes.json();
      const result: Array<{ aya: string; translation: string }> = qJson?.result ?? [];
      const normalized = result.map((item) => ({
        ayah: Number(item.aya),
        text: item.translation,
      }));
      tafsirCache[book] = normalized;
      return normalized;
    }
    throw err;
  }
}

async function fetchArchiveCollectionMp3s(
  identifier: string,
  subtitle: string,
  titleFormatter: (fileName: string, index: number) => string,
  filterFn?: (fileName: string) => boolean
): Promise<AudioTafsirEpisode[]> {
  const res = await fetch(`https://archive.org/metadata/${identifier}`);
  if (!res.ok) return [];
  const json = await res.json();
  const files: Array<{ name: string }> = json?.files ?? [];
  return files
    .filter((f) => f.name.endsWith('.mp3') && (!filterFn || filterFn(f.name)))
    .sort((a, b) => a.name.localeCompare(b.name, 'ar', { numeric: true }))
    .map((f, idx) => ({
      id: `${identifier}-${f.name}`,
      title: titleFormatter(f.name, idx),
      subtitle,
      audioUrl: `https://archive.org/download/${identifier}/${encodeURIComponent(f.name)}`,
    }));
}

export async function fetchAudioTafsirByScholar(
  scholar: AudioTafsirScholarId
): Promise<AudioTafsirEpisode[]> {
  if (audioTafsirCache[scholar]) {
    return audioTafsirCache[scholar]!;
  }

  let result: AudioTafsirEpisode[] = [];

  if (scholar === 'shaarawy') {
    const fallback: AudioTafsirEpisode[] = [
      {
        id: 'shaarawy-full',
        archiveIdentifier: 'Khwater.El-Sharawy.Fi.Tafsir.EL-Quran-Karim-Up-By-mUSLEm',
        title: 'تفسير سورة البقرة كاملاً (خواطر الشعراوي · ملف جامع)',
        subtitle: 'الشيخ محمد متولي الشعراوي',
        audioUrl:
          'https://archive.org/download/Khwater.El-Sharawy.Fi.Tafsir.EL-Quran-Karim-Up-By-mUSLEm/002_Al-Baqarah.mp3',
      },
    ];
    try {
      const query = 'title:("قناة الشعراوى الشيخ الشعراوي تفسير سورة البقرة")';
      const url = `https://archive.org/advancedsearch.php?q=${encodeURIComponent(
        query
      )}&fl[]=identifier,title&rows=60&output=json`;
      const res = await fetch(url);
      if (res.ok) {
        const json = await res.json();
        const docs: Array<{ identifier: string; title: string }> = json?.response?.docs ?? [];
        const eps: AudioTafsirEpisode[] = docs
          .filter((d) => d.identifier && d.title)
          .sort((a, b) => a.title.localeCompare(b.title, 'ar'))
          .map((d) => ({
            id: `shaarawy-${d.identifier}`,
            archiveIdentifier: d.identifier,
            title: d.title,
            subtitle: 'الشيخ محمد متولي الشعراوي',
          }));
        result = [...fallback, ...eps];
      } else {
        result = fallback;
      }
    } catch {
      result = fallback;
    }
  } else if (scholar === 'uthaymeen') {
    try {
      result = await fetchArchiveCollectionMp3s(
        'ebn-othimiin-tafseer-sorah-albaqarah---by-alothymeen',
        'الشيخ محمد بن صالح العثيمين · تفسير سورة البقرة',
        (_name, idx) => `تفسير سورة البقرة — الدرس رقم ${idx + 1}`
      );
    } catch {
      result = [];
    }
  } else if (scholar === 'suhaimi') {
    try {
      result = await fetchArchiveCollectionMp3s(
        '06011442',
        'الشيخ صالح السحيمي · التعليق على تفسير السعدي',
        (name) => {
          const clean = name.replace(/\.mp3$/i, '').replace(/002_Al-Baqarah_/i, 'سورة البقرة · الدرس ');
          return clean;
        },
        (name) => name.includes('Baqarah')
      );
    } catch {
      result = [];
    }
  } else if (scholar === 'faqihi') {
    try {
      result = await fetchArchiveCollectionMp3s(
        '003_202-24',
        'الشيخ علي فقيهي · شرح تفسير السعدي لسورة البقرة',
        (name) => name.replace(/\.mp3$/i, '').replace(/^\d+/, '').trim() || name,
        (name) => name.includes('البقرة')
      );
    } catch {
      result = [];
    }
  }

  audioTafsirCache[scholar] = result;
  return result;
}

export async function resolveArchiveAudioUrl(identifier: string): Promise<string | null> {
  try {
    const res = await fetch(`https://archive.org/metadata/${identifier}`);
    if (!res.ok) return null;
    const json = await res.json();
    const files: Array<{ name: string; format?: string }> = json?.files ?? [];
    const audioFile =
      files.find((f) => f.name.endsWith('.mp3')) ||
      files.find((f) => f.name.endsWith('.ogg')) ||
      files.find((f) => f.name.endsWith('.mp4'));
    if (!audioFile) return null;
    return `https://archive.org/download/${identifier}/${encodeURIComponent(audioFile.name)}`;
  } catch {
    return null;
  }
}
