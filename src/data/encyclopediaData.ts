import {
  AyahAudioReciter,
  HadithIntervalMode,
  ReciterEntry,
  SurahHadith,
  SurahLandmark,
  TafsirBookKey,
  VideoEntry,
  VideoTafsirScholarId,
  WallpaperIntervalMode,
  WallpaperOption,
} from '../types';

export const BISMILLAH_TEXT = 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ';

export const HADITH_INTERVAL_OPTIONS: Array<{
  id: HadithIntervalMode;
  label: string;
  ms: number | null;
}> = [
  { id: '15m', label: 'كل ربع ساعة', ms: 15 * 60 * 1000 },
  { id: '1h', label: 'كل ساعة', ms: 60 * 60 * 1000 },
  { id: '4h', label: 'كل ٤ ساعات', ms: 4 * 60 * 60 * 1000 },
  { id: '12h', label: 'مرتين في اليوم', ms: 12 * 60 * 60 * 1000 },
  { id: '24h', label: 'مرة في اليوم', ms: 24 * 60 * 60 * 1000 },
  { id: 'manual', label: 'تغيير يدوي', ms: null },
];

export const WALLPAPER_INTERVAL_OPTIONS: Array<{
  id: WallpaperIntervalMode;
  label: string;
  ms: number | null;
}> = [
  { id: 'manual', label: 'تغيير يدوي', ms: null },
  { id: '1m', label: 'كل دقيقة', ms: 60 * 1000 },
  { id: '5m', label: 'كل ٥ دقائق', ms: 5 * 60 * 1000 },
  { id: '15m', label: 'كل ربع ساعة', ms: 15 * 60 * 1000 },
  { id: '1h', label: 'كل ساعة', ms: 60 * 60 * 1000 },
  { id: '4h', label: 'كل ٤ ساعات', ms: 4 * 60 * 60 * 1000 },
  { id: '24h', label: 'مرة في اليوم', ms: 24 * 60 * 60 * 1000 },
];

export const SURAH_BAQARAH_HADITHS: SurahHadith[] = [
  {
    id: 'barakah',
    text: '«اقْرَءُوا سُورَةَ الْبَقَرَةِ، فَإِنَّ أَخْذَهَا بَرَكَةٌ، وَتَرْكَهَا حَسْرَةٌ، وَلَا تَسْتَطِيعُهَا الْبَطَلَةُ»',
    narrator: 'أبو أمامة الباهلي رضي الله عنه',
    source: 'صحيح مسلم (٨٠٤)',
    benefit: 'المداومة على تلاوتها وتدبرها والعمل بها بركة في الوقت والرزق والبيت، وحفظٌ من السحرة.',
  },
  {
    id: 'house',
    text: '«لَا تَجْعَلُوا بُيُوتَكُمْ مَقَابِرَ، إِنَّ الشَّيْطَانَ يَنْفِرُ مِنَ الْبَيْتِ الَّذِي تُقْرَأُ فِيهِ سُورَةُ الْبَقَرَةِ»',
    narrator: 'أبو هريرة رضي الله عنه',
    source: 'صحيح مسلم (٧٨٠)',
    benefit: 'قراءة سورة البقرة في البيوت تحفظ أهلها وتطرد الوساوس والشياطين وتعمّرها بالسكينة.',
  },
  {
    id: 'zahrawan',
    text: '«اقْرَءُوا الزَّهْرَاوَيْنِ: الْبَقَرَةَ، وَسُورَةَ آلِ عِمْرَانَ، فَإِنَّهُمَا تَأْتِيَانِ يَوْمَ الْقِيَامَةِ كَأَنَّهُمَا غَمَامَتَانِ، أَوْ كَأَنَّهُمَا غَيَايَتَانِ، أَوْ كَأَنَّهُمَا فِرْقَانِ مِنْ طَيْرٍ صَوَافَّ، تُحَاجَّانِ عَنْ أَصْحَابِهِمَا»',
    narrator: 'أبو أمامة الباهلي رضي الله عنه',
    source: 'صحيح مسلم (٨٠٤)',
    benefit: 'سُمّيتا الزهراوين لنورهما وهدايتهما، وتشفعان لصاحبهما وتظلانه يوم القيامة.',
  },
  {
    id: 'kursi',
    text: '«يَا أَبَا الْمُنْذِرِ، أَتَدْرِي أَيُّ آيَةٍ مِنْ كِتَابِ اللهِ مَعَكَ أَعْظَمُ؟» قَالَ: اللَّهُ لَا إِلَهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ. فَضَرَبَ فِي صَدْرِي وَقَالَ: «وَاللَّهِ لِيَهْنِكَ الْعِلْمُ أَبَا الْمُنْذِرِ»',
    narrator: 'أُبيّ بن كعب رضي الله عنه',
    source: 'صحيح مسلم (٨١٠)',
    benefit: 'آية الكرسي (الآية ٢٥٥) هي أعظم آية في كتاب الله لما جمعته من توحيد الله وصفاته العلى.',
  },
  {
    id: 'last-two',
    text: '«الْآيَتَانِ مِنْ آخِرِ سُورَةِ الْبَقَرَةِ مَنْ قَرَأَهُمَا فِي لَيْلَةٍ كَفَتَاهُ»',
    narrator: 'أبو مسعود البدري رضي الله عنه',
    source: 'صحيح البخاري (٥٠٠٩) ومسلم (٨٠٧)',
    benefit: 'خواتيم سورة البقرة (٢٨٥-٢٨٦) تكفيان قارئهما في ليلته من السوء والآفات وتجزئانه عن قيام الليل.',
  },
  {
    id: 'sanam',
    text: '«إِنَّ لِكُلِّ شَيْءٍ سَنَامًا، وَإِنَّ سَنَامَ الْقُرْآنِ سُورَةُ الْبَقَرَةِ، وَفِيهَا آيَةٌ هِيَ سَيِّدَةُ آيِ الْقُرْآنِ، هِيَ آيَةُ الْكُرْسِيِّ»',
    narrator: 'أبو هريرة رضي الله عنه',
    source: 'سنن الترمذي (٢٨٧٨) والمستدرك',
    benefit: 'السنام هو أعلى الشيء وأشرفه؛ لما تحويه السورة من شمول العقيدة والتشريع والقصص.',
  },
];

export const SURAH_LANDMARKS: SurahLandmark[] = [
  { label: 'فاتحة السورة والمؤمنون', ayah: 1, page: 2, subtitle: 'الآيات ١ - ٥' },
  { label: 'استخلاف آدم عليه السلام', ayah: 30, page: 6, subtitle: 'الآيات ٣٠ - ٣٩' },
  { label: 'قصة بقرة بني إسرائيل', ayah: 67, page: 10, subtitle: 'الآيات ٦٧ - ٧٤' },
  { label: 'تحويل القبلة والوسطية', ayah: 142, page: 22, subtitle: 'الآيات ١٤٢ - ١٥٢' },
  { label: 'آية البر الجامعة', ayah: 177, page: 27, subtitle: 'الآية ١٧٧' },
  { label: 'آيات الصيام والدعاء', ayah: 183, page: 28, subtitle: 'الآيات ١٨٣ - ١٨٧' },
  { label: 'آية الكرسي', ayah: 255, page: 42, subtitle: 'أعظم آية · ٢٥٥' },
  { label: 'آية الدَّين', ayah: 282, page: 48, subtitle: 'أطول آية · ٢٨٢' },
  { label: 'خواتيم سورة البقرة', ayah: 284, page: 49, subtitle: 'الآيات ٢٨٤ - ٢٨٦' },
];

export const CAIRO_QURAN_RADIO_STREAMS = [
  'https://n02.radiojar.com/8s5u5tpdtwzuv',
  'https://n05.radiojar.com/8s5u5tpdtwzuv',
  'https://stream.radiojar.com/8s5u5tpdtwzuv',
  'https://radio.xecod.com/station/quran-cairo',
];

export const FEATURED_EGYPTIAN_RECITERS: ReciterEntry[] = [
  {
    id: 'eg-minshawi',
    name: 'الشيخ محمد صديق المنشاوي',
    isEgyptianRadio: true,
    eraNote: 'تسجيلات الإذاعة المصرية الخالدة · القارئ الباكي',
    moshaf: [
      {
        id: 1122,
        name: 'المصحف المجود — تسجيل الإذاعة المصرية (حفص)',
        server: 'https://cdn.mp3quran.net/audio/muhammad-minshawi/r2/',
        surahUrl: 'https://cdn.mp3quran.net/audio/muhammad-minshawi/r2/002.mp3',
        riwayahTag: 'مجود · حفص',
      },
      {
        id: 1124,
        name: 'تسجيل الإذاعة النادر عام ١٣٨٧هـ / ١٩٦٧م (حفص)',
        server: 'https://cdn.mp3quran.net/audio/muhammad-minshawi/r4/',
        surahUrl: 'https://cdn.mp3quran.net/audio/muhammad-minshawi/r4/002.mp3',
        riwayahTag: 'إذاعي ١٩٦٧ · حفص',
      },
      {
        id: 1121,
        name: 'المصحف المرتل — تسجيل الإذاعة المصرية (حفص)',
        server: 'https://cdn.mp3quran.net/audio/muhammad-minshawi/r1/',
        surahUrl: 'https://cdn.mp3quran.net/audio/muhammad-minshawi/r1/002.mp3',
        riwayahTag: 'مرتل · حفص',
      },
      {
        id: 1123,
        name: 'المصحف المعلم (حفص)',
        server: 'https://cdn.mp3quran.net/audio/muhammad-minshawi/r3/',
        surahUrl: 'https://cdn.mp3quran.net/audio/muhammad-minshawi/r3/002.mp3',
        riwayahTag: 'معلم · حفص',
      },
    ],
  },
  {
    id: 'eg-husary',
    name: 'الشيخ محمود خليل الحصري',
    isEgyptianRadio: true,
    eraNote: 'شيخ عموم المقارئ المصرية · أول من سجل المصحف المرتل',
    moshaf: [
      {
        id: 1181,
        name: 'المصحف المرتل — تسجيل الإذاعة المصرية (حفص)',
        server: 'https://cdn.mp3quran.net/audio/mahmoud-husary/r1/',
        surahUrl: 'https://cdn.mp3quran.net/audio/mahmoud-husary/r1/002.mp3',
        riwayahTag: 'مرتل · حفص',
      },
      {
        id: 1186,
        name: 'المصحف المرتل بقصر المنفصل — تسجيل الإذاعة المصرية (حفص)',
        server: 'https://archive.org/download/quran---recited--by-alhosari-morattal-radio-recording-qsr-almonfasel-128kb/',
        surahUrl:
          'https://archive.org/download/quran---recited--by-alhosari-morattal-radio-recording-qsr-almonfasel-128kb/002.mp3',
        riwayahTag: 'قصر المنفصل · الإذاعة',
      },
      {
        id: 1187,
        name: 'المصحف المرتل بقصر المنفصل — تسجيل شركة صوت القاهرة (حفص)',
        server: 'https://archive.org/download/rabieaa46794679469/',
        surahUrl: 'https://archive.org/download/rabieaa46794679469/002.mp3',
        riwayahTag: 'قصر المنفصل · صوت القاهرة',
      },
      {
        id: 1188,
        name: 'المصحف المرتل بقصر المنفصل — تسجيل الحدر (حفص)',
        server: 'https://archive.org/download/002_20zzz220603/',
        surahUrl: 'https://archive.org/download/002_20zzz220603/002.mp3',
        riwayahTag: 'قصر المنفصل · حدر',
      },
      {
        id: 1182,
        name: 'المصحف المجود — تسجيل الإذاعة المصرية (حفص)',
        server: 'https://cdn.mp3quran.net/audio/mahmoud-husary/r2/',
        surahUrl: 'https://cdn.mp3quran.net/audio/mahmoud-husary/r2/002.mp3',
        riwayahTag: 'مجود · حفص',
      },
      {
        id: 1185,
        name: 'المصحف المرتل برواية قالون عن نافع',
        server: 'https://cdn.mp3quran.net/audio/mahmoud-husary/r5/',
        surahUrl: 'https://cdn.mp3quran.net/audio/mahmoud-husary/r5/002.mp3',
        riwayahTag: 'قالون عن نافع',
      },
      {
        id: 1183,
        name: 'المصحف المرتل برواية ورش عن نافع',
        server: 'https://cdn.mp3quran.net/audio/mahmoud-husary/r3/',
        surahUrl: 'https://cdn.mp3quran.net/audio/mahmoud-husary/r3/002.mp3',
        riwayahTag: 'ورش عن نافع',
      },
      {
        id: 1184,
        name: 'المصحف المرتل برواية الدوري عن أبي عمرو',
        server: 'https://cdn.mp3quran.net/audio/mahmoud-husary/r4/',
        surahUrl: 'https://cdn.mp3quran.net/audio/mahmoud-husary/r4/002.mp3',
        riwayahTag: 'الدوري',
      },
    ],
  },
  {
    id: 'eg-abdulbasit',
    name: 'الشيخ عبد الباسط عبد الصمد',
    isEgyptianRadio: true,
    eraNote: 'صوت مكة · تسجيلات الإذاعة المصرية المجودة والمرتلة',
    moshaf: [
      {
        id: 511,
        name: 'المصحف المجود — تسجيل الإذاعة المصرية (حفص)',
        server: 'https://cdn.mp3quran.net/audio/abdulbasit-abdulsamad/r1/',
        surahUrl: 'https://cdn.mp3quran.net/audio/abdulbasit-abdulsamad/r1/002.mp3',
        riwayahTag: 'مجود · حفص',
      },
      {
        id: 513,
        name: 'المصحف المرتل — تسجيل الإذاعة المصرية (حفص)',
        server: 'https://cdn.mp3quran.net/audio/abdulbasit-abdulsamad/r3/',
        surahUrl: 'https://cdn.mp3quran.net/audio/abdulbasit-abdulsamad/r3/002.mp3',
        riwayahTag: 'مرتل · حفص',
      },
      {
        id: 512,
        name: 'المصحف المرتل برواية ورش عن نافع',
        server: 'https://cdn.mp3quran.net/audio/abdulbasit-abdulsamad/r2/',
        surahUrl: 'https://cdn.mp3quran.net/audio/abdulbasit-abdulsamad/r2/002.mp3',
        riwayahTag: 'ورش عن نافع',
      },
    ],
  },
  {
    id: 'eg-banna',
    name: 'الشيخ محمود علي البنا',
    isEgyptianRadio: true,
    eraNote: 'سفير القرآن · تسجيلات الإذاعة المصرية الأصلية',
    moshaf: [
      {
        id: 1212,
        name: 'المصحف المجود — تسجيل الإذاعة المصرية (حفص)',
        server: 'https://cdn.mp3quran.net/audio/mahmoud-banna/r2/',
        surahUrl: 'https://cdn.mp3quran.net/audio/mahmoud-banna/r2/002.mp3',
        riwayahTag: 'مجود · حفص',
      },
      {
        id: 1211,
        name: 'المصحف المرتل — تسجيل الإذاعة المصرية (حفص)',
        server: 'https://cdn.mp3quran.net/audio/mahmoud-banna/r1/',
        surahUrl: 'https://cdn.mp3quran.net/audio/mahmoud-banna/r1/002.mp3',
        riwayahTag: 'مرتل · حفص',
      },
    ],
  },
];

export const FEATURED_ADDITIONAL_RECITERS: ReciterEntry[] = [
  {
    id: 'w2q-yahya-tahir',
    name: 'الشيخ محمد يحيى الطاهر',
    isEgyptianRadio: false,
    eraNote: 'المصحف المرتل — تسجيلات موقع طريق القرآن',
    moshaf: [
      {
        id: 9201,
        name: 'المصحف المرتل برواية حفص عن عاصم — طريق القرآن',
        server: 'https://media.way2quran.com/mohammed-yahya-tahir/hafs-an-asim/',
        surahUrl: 'https://media.way2quran.com/mohammed-yahya-tahir/hafs-an-asim/002.mp3',
        riwayahTag: 'مرتل · حفص',
      },
      {
        id: 9202,
        name: 'المصحف المرتل برواية قالون عن نافع',
        server: 'https://archive.org/download/muhammad-yahya-ahmad-tahir_Qaloun/',
        surahUrl: 'https://archive.org/download/muhammad-yahya-ahmad-tahir_Qaloun/002.mp3',
        riwayahTag: 'مرتل · قالون',
      },
    ],
  },
  {
    id: 'w2q-turki-almarri',
    name: 'الشيخ تركي بن عبيد المري',
    isEgyptianRadio: false,
    eraNote: 'المصحف المرتل — تسجيلات موقع طريق القرآن',
    moshaf: [
      {
        id: 9203,
        name: 'المصحف المرتل برواية حفص عن عاصم — طريق القرآن',
        server: 'https://media.way2quran.com/turki-obaid-al-marri/hafs-an-asim/',
        surahUrl: 'https://media.way2quran.com/turki-obaid-al-marri/hafs-an-asim/002.mp3',
        riwayahTag: 'مرتل · حفص',
      },
    ],
  },
];

const pad3 = (n: number) => String(n).padStart(3, '0');

export const AYAH_BY_AYAH_RECITERS: AyahAudioReciter[] = [
  // أعلام التلاوة المصرية
  {
    id: 'minshawi_mujawwad',
    name: 'الشيخ محمد صديق المنشاوي',
    style: 'مجود · الإذاعة المصرية',
    riwayah: 'hafs',
    group: 'egyptian',
    getAyahUrl: (ayah) => `https://everyayah.com/data/Minshawy_Mujawwad_192kbps/002${pad3(ayah)}.mp3`,
  },
  {
    id: 'minshawi_murattal',
    name: 'الشيخ محمد صديق المنشاوي',
    style: 'مرتل · حفص',
    riwayah: 'hafs',
    group: 'egyptian',
    getAyahUrl: (_ayah, global) => `https://cdn.islamic.network/quran/audio/128/ar.minshawi/${global}.mp3`,
  },
  {
    id: 'husary_murattal',
    name: 'الشيخ محمود خليل الحصري',
    style: 'مرتل · حفص',
    riwayah: 'hafs',
    group: 'egyptian',
    getAyahUrl: (_ayah, global) => `https://cdn.islamic.network/quran/audio/128/ar.husary/${global}.mp3`,
  },
  {
    id: 'husary_mujawwad',
    name: 'الشيخ محمود خليل الحصري',
    style: 'مجود · الإذاعة المصرية',
    riwayah: 'hafs',
    group: 'egyptian',
    getAyahUrl: (_ayah, global) => `https://cdn.islamic.network/quran/audio/128/ar.husarymujawwad/${global}.mp3`,
  },
  {
    id: 'abdulbasit_mujawwad',
    name: 'الشيخ عبد الباسط عبد الصمد',
    style: 'مجود · الإذاعة المصرية',
    riwayah: 'hafs',
    group: 'egyptian',
    getAyahUrl: (ayah) => `https://everyayah.com/data/Abdul_Basit_Mujawwad_128kbps/002${pad3(ayah)}.mp3`,
  },
  {
    id: 'abdulbasit_murattal',
    name: 'الشيخ عبد الباسط عبد الصمد',
    style: 'مرتل · حفص',
    riwayah: 'hafs',
    group: 'egyptian',
    getAyahUrl: (ayah) => `https://everyayah.com/data/Abdul_Basit_Murattal_192kbps/002${pad3(ayah)}.mp3`,
  },
  {
    id: 'banna_murattal',
    name: 'الشيخ محمود علي البنا',
    style: 'مرتل · الإذاعة المصرية',
    riwayah: 'hafs',
    group: 'egyptian',
    getAyahUrl: (ayah) => `https://everyayah.com/data/Mahmoud_Ali_Al_Banna_32kbps/002${pad3(ayah)}.mp3`,
  },
  {
    id: 'mustafa_ismail',
    name: 'الشيخ مصطفى إسماعيل',
    style: 'مرتل · الإذاعة المصرية',
    riwayah: 'hafs',
    group: 'egyptian',
    getAyahUrl: (ayah) => `https://everyayah.com/data/Mustafa_Ismail_48kbps/002${pad3(ayah)}.mp3`,
  },
  {
    id: 'muhammad_jibreel',
    name: 'الشيخ محمد جبريل',
    style: 'مرتل · حفص',
    riwayah: 'hafs',
    group: 'egyptian',
    getAyahUrl: (ayah) => `https://everyayah.com/data/Muhammad_Jibreel_128kbps/002${pad3(ayah)}.mp3`,
  },
  {
    id: 'akram_alaqimy',
    name: 'الشيخ أكرم العلاقمي',
    style: 'مرتل · حفص',
    riwayah: 'hafs',
    group: 'egyptian',
    getAyahUrl: (ayah) => `https://everyayah.com/data/Akram_AlAlaqimy_128kbps/002${pad3(ayah)}.mp3`,
  },

  // أئمة الحرمين والمرتلون
  {
    id: 'alafasy',
    name: 'الشيخ مشاري راشد العفاسي',
    style: 'مرتل · حفص',
    riwayah: 'hafs',
    group: 'haramain',
    getAyahUrl: (_ayah, global) => `https://cdn.islamic.network/quran/audio/128/ar.alafasy/${global}.mp3`,
  },
  {
    id: 'ajamy',
    name: 'الشيخ أحمد بن علي العجمي',
    style: 'مرتل · قناة المجد',
    riwayah: 'hafs',
    group: 'haramain',
    getAyahUrl: (_ayah, global) => `https://cdn.islamic.network/quran/audio/128/ar.ahmedajamy/${global}.mp3`,
  },
  {
    id: 'maher_muaiqly',
    name: 'الشيخ ماهر المعيقلي',
    style: 'مرتل · إمام الحرم المكي',
    riwayah: 'hafs',
    group: 'haramain',
    getAyahUrl: (ayah) => `https://everyayah.com/data/MaherAlMuaiqly128kbps/002${pad3(ayah)}.mp3`,
  },
  {
    id: 'yasser_dussary',
    name: 'الشيخ ياسر الدوسري',
    style: 'مرتل · إمام الحرم المكي',
    riwayah: 'hafs',
    group: 'haramain',
    getAyahUrl: (ayah) => `https://everyayah.com/data/Yasser_Ad-Dussary_128kbps/002${pad3(ayah)}.mp3`,
  },
  {
    id: 'nasser_qatami',
    name: 'الشيخ ناصر القطامي',
    style: 'مرتل · حفص',
    riwayah: 'hafs',
    group: 'haramain',
    getAyahUrl: (ayah) => `https://everyayah.com/data/Nasser_Alqatami_128kbps/002${pad3(ayah)}.mp3`,
  },
  {
    id: 'saad_ghamadi',
    name: 'الشيخ سعد الغامدي',
    style: 'مرتل · حفص',
    riwayah: 'hafs',
    group: 'haramain',
    getAyahUrl: (ayah) => `https://everyayah.com/data/Ghamadi_40kbps/002${pad3(ayah)}.mp3`,
  },
  {
    id: 'saood_shuraym',
    name: 'الشيخ سعود الشريم',
    style: 'مرتل · إمام الحرم المكي',
    riwayah: 'hafs',
    group: 'haramain',
    getAyahUrl: (ayah) => `https://everyayah.com/data/Saood_ash-Shuraym_128kbps/002${pad3(ayah)}.mp3`,
  },
  {
    id: 'abdurrahman_sudais',
    name: 'الشيخ عبد الرحمن السديس',
    style: 'مرتل · إمام الحرم المكي',
    riwayah: 'hafs',
    group: 'haramain',
    getAyahUrl: (ayah) => `https://everyayah.com/data/Abdurrahmaan_As-Sudais_192kbps/002${pad3(ayah)}.mp3`,
  },
  {
    id: 'ali_hudhaify',
    name: 'الشيخ علي الحذيفي',
    style: 'مرتل · إمام المسجد النبوي',
    riwayah: 'hafs',
    group: 'haramain',
    getAyahUrl: (ayah) => `https://everyayah.com/data/Hudhaify_128kbps/002${pad3(ayah)}.mp3`,
  },
  {
    id: 'muhammad_ayyoub',
    name: 'الشيخ محمد أيوب',
    style: 'مرتل · إمام المسجد النبوي',
    riwayah: 'hafs',
    group: 'haramain',
    getAyahUrl: (ayah) => `https://everyayah.com/data/Muhammad_Ayyoub_128kbps/002${pad3(ayah)}.mp3`,
  },
  {
    id: 'ali_jaber',
    name: 'الشيخ علي جابر',
    style: 'مرتل · إمام الحرم المكي سابقاً',
    riwayah: 'hafs',
    group: 'haramain',
    getAyahUrl: (ayah) => `https://everyayah.com/data/Ali_Jaber_64kbps/002${pad3(ayah)}.mp3`,
  },
  {
    id: 'abubakr_shaatree',
    name: 'الشيخ أبو بكر الشاطري',
    style: 'مرتل · حفص',
    riwayah: 'hafs',
    group: 'haramain',
    getAyahUrl: (ayah) => `https://everyayah.com/data/Abu_Bakr_Ash-Shaatree_128kbps/002${pad3(ayah)}.mp3`,
  },
  {
    id: 'hani_rifai',
    name: 'الشيخ هاني الرفاعي',
    style: 'مرتل · حفص',
    riwayah: 'hafs',
    group: 'haramain',
    getAyahUrl: (ayah) => `https://everyayah.com/data/Hani_Rifai_192kbps/002${pad3(ayah)}.mp3`,
  },
  {
    id: 'abdullah_basfar',
    name: 'الشيخ عبد الله بصفر',
    style: 'مرتل · حفص',
    riwayah: 'hafs',
    group: 'haramain',
    getAyahUrl: (ayah) => `https://everyayah.com/data/Abdullah_Basfar_192kbps/002${pad3(ayah)}.mp3`,
  },
  {
    id: 'fares_abbad',
    name: 'الشيخ فارس عباد',
    style: 'مرتل · حفص',
    riwayah: 'hafs',
    group: 'haramain',
    getAyahUrl: (ayah) => `https://everyayah.com/data/Fares_Abbad_64kbps/002${pad3(ayah)}.mp3`,
  },
  {
    id: 'salah_bukhatir',
    name: 'الشيخ صلاح بو خاطر',
    style: 'مرتل · حفص',
    riwayah: 'hafs',
    group: 'haramain',
    getAyahUrl: (ayah) => `https://everyayah.com/data/Salaah_AbdulRahman_Bukhatir_128kbps/002${pad3(ayah)}.mp3`,
  },
  {
    id: 'abdullah_matroud',
    name: 'الشيخ عبد الله المطرود',
    style: 'مرتل · حفص',
    riwayah: 'hafs',
    group: 'haramain',
    getAyahUrl: (ayah) => `https://everyayah.com/data/Abdullah_Matroud_128kbps/002${pad3(ayah)}.mp3`,
  },
  {
    id: 'khalefa_tunaiji',
    name: 'الشيخ خليفة الطنيجي',
    style: 'مرتل · حفص',
    riwayah: 'hafs',
    group: 'haramain',
    getAyahUrl: (ayah) => `https://everyayah.com/data/khalefa_al_tunaiji_64kbps/002${pad3(ayah)}.mp3`,
  },
  {
    id: 'muhammad_abdulkareem',
    name: 'الشيخ محمد عبد الكريم',
    style: 'مرتل · حفص',
    riwayah: 'hafs',
    group: 'haramain',
    getAyahUrl: (ayah) => `https://everyayah.com/data/Muhammad_AbdulKareem_128kbps/002${pad3(ayah)}.mp3`,
  },

  // المصحف المعلم ورواية ورش
  {
    id: 'husary_muallim',
    name: 'الشيخ محمود خليل الحصري',
    style: 'المصحف المعلم · حفص',
    riwayah: 'hafs',
    group: 'riwayat',
    getAyahUrl: (ayah) => `https://everyayah.com/data/Husary_Muallim_128kbps/002${pad3(ayah)}.mp3`,
  },
  {
    id: 'ayman_sowaid',
    name: 'د. أيمن رشدي سويد',
    style: 'المصحف المعلم · تجويد وتعليم',
    riwayah: 'hafs',
    group: 'riwayat',
    getAyahUrl: (ayah) => `https://everyayah.com/data/Ayman_Sowaid_64kbps/002${pad3(ayah)}.mp3`,
  },
  {
    id: 'warsh_yassin',
    name: 'الشيخ ياسين الجزائري',
    style: 'مرتل · رواية ورش عن نافع',
    riwayah: 'warsh',
    group: 'riwayat',
    getAyahUrl: (ayah) => `https://everyayah.com/data/warsh/warsh_yassin_al_jazaery_64kbps/002${pad3(ayah)}.mp3`,
  },
  {
    id: 'warsh_abdulbasit',
    name: 'الشيخ عبد الباسط عبد الصمد',
    style: 'مرتل · رواية ورش عن نافع',
    riwayah: 'warsh',
    group: 'riwayat',
    getAyahUrl: (ayah) => `https://everyayah.com/data/warsh/warsh_Abdul_Basit_128kbps/002${pad3(ayah)}.mp3`,
  },
  {
    id: 'warsh_dossary',
    name: 'الشيخ إبراهيم الدوسري',
    style: 'مرتل · رواية ورش عن نافع',
    riwayah: 'warsh',
    group: 'riwayat',
    getAyahUrl: (ayah) => `https://everyayah.com/data/warsh/warsh_ibrahim_aldosary_128kbps/002${pad3(ayah)}.mp3`,
  },
];

export const ALMAJD_YOUTUBE_VIDEOS: VideoEntry[] = [
  {
    id: 'majd-ghamdi',
    youtubeId: 'BjY_uk1RIAQ',
    title: 'تلاوة سورة البقرة كاملة مع عرض الآيات (الختمة المرتلة)',
    reciterOrSpeaker: 'الشيخ سعد الغامدي',
    channel: 'قناة المجد للقرآن الكريم',
    scope: 'سورة البقرة كاملة · HD',
  },
  {
    id: 'majd-ajamy',
    youtubeId: 'c7pIZKino7o',
    title: 'سورة البقرة كاملة بالخط العثماني لتحصين البيوت',
    reciterOrSpeaker: 'الشيخ أحمد بن علي العجمي',
    channel: 'قناة المجد للقرآن الكريم',
    scope: 'سورة البقرة كاملة · HD',
  },
  {
    id: 'majd-abdulbasit',
    youtubeId: '34ycSZYLUp8',
    title: 'سورة البقرة كاملة (ترتيل) — عرض الآيات من المصحف',
    reciterOrSpeaker: 'الشيخ عبد الباسط عبد الصمد',
    channel: 'قناة المجد للقرآن الكريم',
    scope: 'سورة البقرة كاملة',
  },
  {
    id: 'majd-minshawi',
    youtubeId: 'UFYaCuhqKlc',
    title: 'سورة البقرة كاملة (مرتل) — مع تتبع الآيات',
    reciterOrSpeaker: 'الشيخ محمد صديق المنشاوي',
    channel: 'قناة المجد للقرآن الكريم',
    scope: 'سورة البقرة كاملة',
  },
  {
    id: 'majd-bukhait',
    youtubeId: 'sHjc2Rprvg0',
    title: 'سورة البقرة كاملة بتلاوة خاشعة وعرض الآيات',
    reciterOrSpeaker: 'الشيخ محمد البخيت',
    channel: 'قناة المجد للقرآن الكريم',
    scope: 'سورة البقرة كاملة · HD',
  },
];

export const ABDELMONEM_TAFSIR_VIDEOS: VideoEntry[] = [
  {
    id: 'abdelmonem-1',
    youtubeId: 'FUlAj34_3tk',
    title: 'تفسير سورة البقرة (١) · مقدمة السورة والآيات (١ - ٥)',
    reciterOrSpeaker: 'د. أحمد عبد المنعم',
    channel: 'إنه القرآن',
    scope: 'الآيات ١ - ٥',
  },
  {
    id: 'abdelmonem-2',
    youtubeId: 'KwRTAM-xLyM',
    title: 'تفسير سورة البقرة (٢) · أصناف الناس والمنافقون (٦ - ٢٠)',
    reciterOrSpeaker: 'د. أحمد عبد المنعم',
    channel: 'إنه القرآن',
    scope: 'الآيات ٦ - ٢٠',
  },
  {
    id: 'abdelmonem-3',
    youtubeId: 'FO5APkkwOa8',
    title: 'تفسير سورة البقرة (٣) · نداء العبادة وإثبات البعث (٢١ - ٢٩)',
    reciterOrSpeaker: 'د. أحمد عبد المنعم',
    channel: 'إنه القرآن',
    scope: 'الآيات ٢١ - ٢٩',
  },
  {
    id: 'abdelmonem-4',
    youtubeId: '0QqPb3ZE6gg',
    title: 'تفسير سورة البقرة (٤) · قصة الخلافة وآدم عليه السلام (٣٠ - ٣٩)',
    reciterOrSpeaker: 'د. أحمد عبد المنعم',
    channel: 'إنه القرآن',
    scope: 'الآيات ٣٠ - ٣٩',
  },
  {
    id: 'abdelmonem-15',
    youtubeId: 'XqJ_sZ2HlRo',
    title: 'تفسير سورة البقرة (١٥) · تحويل القبلة والوسطية (١٤٢ - ١٥٧)',
    reciterOrSpeaker: 'د. أحمد عبد المنعم',
    channel: 'إنه القرآن',
    scope: 'الآيات ١٤٢ - ١٥٧',
  },
  {
    id: 'abdelmonem-secrets',
    youtubeId: 'U-NK7Uc5UJo',
    title: 'أسرار سورة البقرة ومقاصدها الكبرى',
    reciterOrSpeaker: 'د. أحمد عبد المنعم',
    channel: 'إنه القرآن',
    scope: 'مدخل ومقاصد السورة',
  },
  {
    id: 'abdelmonem-wird',
    youtubeId: 'OghbJ48Foko',
    title: 'ماذا يفعل بك الورد اليومي من القرآن الكريم؟',
    reciterOrSpeaker: 'د. أحمد عبد المنعم',
    channel: 'إنه القرآن',
    scope: 'تدبر وعمل',
  },
];

export const SHAARAWY_TAFSIR_VIDEOS: VideoEntry[] = [
  {
    id: 'shaarawy-v1',
    youtubeId: 'O2smpurpayw',
    title: 'خواطر فضيلة الشيخ الشعراوي · تفسير سورة البقرة (الآية ١)',
    reciterOrSpeaker: 'الشيخ محمد متولي الشعراوي',
    channel: 'القناة الرسمية للشيخ الشعراوي',
    scope: 'الآية ١ (الم)',
  },
  {
    id: 'shaarawy-v2',
    youtubeId: 'gV9c83-ZURg',
    title: 'تفسير سورة البقرة · ذلك الكتاب لا ريب فيه (الآيات ١ - ٣)',
    reciterOrSpeaker: 'الشيخ محمد متولي الشعراوي',
    channel: 'القناة الرسمية للشيخ الشعراوي',
    scope: 'الآيات ١ - ٣',
  },
  {
    id: 'shaarawy-v67',
    youtubeId: 'W4kl6-GMDOI',
    title: 'تفسير سورة البقرة · قصة بقرة بني إسرائيل (الآية ٦٧)',
    reciterOrSpeaker: 'الشيخ محمد متولي الشعراوي',
    channel: 'القناة الرسمية للشيخ الشعراوي',
    scope: 'الآية ٦٧',
  },
  {
    id: 'shaarawy-v170',
    youtubeId: '2AfFBYhW1js',
    title: 'تفسير سورة البقرة · الآيات (١٧٠ - ١٧١)',
    reciterOrSpeaker: 'الشيخ محمد متولي الشعراوي',
    channel: 'القناة الرسمية للشيخ الشعراوي',
    scope: 'الآيات ١٧٠ - ١٧١',
  },
  {
    id: 'shaarawy-full',
    youtubeId: 'caAwG_yZU5E',
    title: 'مختارات جامعة من تفسير سورة البقرة',
    reciterOrSpeaker: 'الشيخ محمد متولي الشعراوي',
    channel: 'خواطر الشعراوي',
    scope: 'دروس مرئية جامعة',
  },
];

export const ALKHAMIS_TAFSIR_VIDEOS: VideoEntry[] = [
  {
    id: 'khamis-1',
    youtubeId: 'IOg1AecvCYc',
    title: 'تفسير سورة البقرة (١) · الآيات (١ - ٥) · د. عثمان الخميس',
    reciterOrSpeaker: 'الشيخ د. عثمان الخميس',
    channel: 'دروس التفسير',
    scope: 'الآيات ١ - ٥',
  },
  {
    id: 'khamis-3',
    youtubeId: 'y398K9v3rwI',
    title: 'تفسير سورة البقرة (٣) · الآيات (١٠ - ١٦) · د. عثمان الخميس',
    reciterOrSpeaker: 'الشيخ د. عثمان الخميس',
    channel: 'دروس التفسير',
    scope: 'الآيات ١٠ - ١٦',
  },
  {
    id: 'khamis-5',
    youtubeId: 'O59zfls5NIM',
    title: 'تفسير سورة البقرة (٥) · الآيات (٢١ - ٢٤) · د. عثمان الخميس',
    reciterOrSpeaker: 'الشيخ د. عثمان الخميس',
    channel: 'دروس التفسير',
    scope: 'الآيات ٢١ - ٢٤',
  },
  {
    id: 'khamis-7',
    youtubeId: 'qT9J5NUOOUs',
    title: 'تفسير سورة البقرة (٧) · الآيات (٢٧ - ٢٩) · د. عثمان الخميس',
    reciterOrSpeaker: 'الشيخ د. عثمان الخميس',
    channel: 'دروس التفسير',
    scope: 'الآيات ٢٧ - ٢٩',
  },
  {
    id: 'khamis-32',
    youtubeId: 'PggqSa2opNU',
    title: 'تفسير سورة البقرة (٣٢) · الآيات (١٠٤ - ١٠٨) · د. عثمان الخميس',
    reciterOrSpeaker: 'الشيخ د. عثمان الخميس',
    channel: 'دروس التفسير',
    scope: 'الآيات ١٠٤ - ١٠٨',
  },
  {
    id: 'khamis-65',
    youtubeId: 'CQ4yLLkWl60',
    title: 'تفسير سورة البقرة (٦٥) · الآيات (١٩٨ - ١٩٩) · د. عثمان الخميس',
    reciterOrSpeaker: 'الشيخ د. عثمان الخميس',
    channel: 'دروس التفسير',
    scope: 'الآيات ١٩٨ - ١٩٩',
  },
];

export const NABULSI_TAFSIR_VIDEOS: VideoEntry[] = [
  {
    id: 'nabulsi-1',
    youtubeId: 'R7DZ9PTJnfE',
    title: 'د. محمد راتب النابلسي · تفسير سورة البقرة (الدرس ١ / ٩٥)',
    reciterOrSpeaker: 'د. محمد راتب النابلسي',
    channel: 'موسوعة النابلسي',
    scope: 'الدرس الأول',
  },
  {
    id: 'nabulsi-2',
    youtubeId: '354eVRk5Oq8',
    title: 'د. محمد راتب النابلسي · تفسير سورة البقرة (الدرس ٢ / ٩٥)',
    reciterOrSpeaker: 'د. محمد راتب النابلسي',
    channel: 'موسوعة النابلسي',
    scope: 'الدرس الثاني',
  },
  {
    id: 'nabulsi-p1',
    youtubeId: 'J_pEUul20zI',
    title: 'تفسير سورة البقرة · الجزء الأول — د. محمد راتب النابلسي',
    reciterOrSpeaker: 'د. محمد راتب النابلسي',
    channel: 'موسوعة النابلسي',
    scope: 'درس جامع',
  },
  {
    id: 'nabulsi-21',
    youtubeId: 'BYiMPr310gY',
    title: 'تفسير سورة البقرة (الدرس ٢١ / ٩٥) · د. محمد راتب النابلسي',
    reciterOrSpeaker: 'د. محمد راتب النابلسي',
    channel: 'موسوعة النابلسي',
    scope: 'الدرس ٢١',
  },
  {
    id: 'nabulsi-intro',
    youtubeId: '3IZm0QAxZNE',
    title: 'قبل أن تقرأ سورة البقرة · تدبرات د. محمد راتب النابلسي',
    reciterOrSpeaker: 'د. محمد راتب النابلسي',
    channel: 'موسوعة النابلسي',
    scope: 'مقدمة تدبرية',
  },
];

export const UTHAYMEEN_TAFSIR_VIDEOS: VideoEntry[] = [
  {
    id: 'uth-1',
    youtubeId: '_Uhl4GtOa-4',
    title: 'تفسير سورة البقرة (١ / ٨٢) · فضيلة الشيخ محمد بن صالح العثيمين',
    reciterOrSpeaker: 'الشيخ محمد بن صالح العثيمين',
    channel: 'مشروع كبار العلماء',
    scope: 'الدرس الأول',
  },
  {
    id: 'uth-2',
    youtubeId: '9N_RYYHTjrY',
    title: 'تفسير سورة البقرة (٢ / ٨٢) · فضيلة الشيخ محمد بن صالح العثيمين',
    reciterOrSpeaker: 'الشيخ محمد بن صالح العثيمين',
    channel: 'مشروع كبار العلماء',
    scope: 'الدرس الثاني',
  },
  {
    id: 'uth-16',
    youtubeId: 'LqD3HlemxNs',
    title: 'تفسير الآية (٢٥) من سورة البقرة · الشيخ ابن عثيمين',
    reciterOrSpeaker: 'الشيخ محمد بن صالح العثيمين',
    channel: 'مشروع كبار العلماء',
    scope: 'الآية ٢٥',
  },
  {
    id: 'uth-kursi',
    youtubeId: 'M-d6CIyy8ds',
    title: 'شرح ومناقشة آية الكرسي · فضيلة الشيخ ابن عثيمين',
    reciterOrSpeaker: 'الشيخ محمد بن صالح العثيمين',
    channel: 'مشروع كبار العلماء',
    scope: 'آية الكرسي ٢٥٥',
  },
];

export const VIDEO_TAFSIR_SCHOLARS: Record<
  VideoTafsirScholarId,
  {
    label: string;
    subtitle: string;
    playlistUrl: string;
    videos: VideoEntry[];
  }
> = {
  abdelmonem: {
    label: 'د. أحمد عبد المنعم',
    subtitle: 'سلسلة دروس «إنه القرآن» في تدبر وتفسير سورة البقرة',
    playlistUrl: 'https://www.youtube.com/playlist?list=PLnpYU8_AiEPeQRMu7ON4GnoPBkbgwkju6',
    videos: ABDELMONEM_TAFSIR_VIDEOS,
  },
  shaarawy: {
    label: 'الشيخ الشعراوي',
    subtitle: 'خواطر فضيلة الشيخ محمد متولي الشعراوي المرئية',
    playlistUrl: 'https://www.youtube.com/playlist?list=PL5188B8FAE08F7191',
    videos: SHAARAWY_TAFSIR_VIDEOS,
  },
  alkhamis: {
    label: 'د. عثمان الخميس',
    subtitle: 'سلسلة تفسير سورة البقرة الميسر — الشيخ د. عثمان الخميس',
    playlistUrl: 'https://www.youtube.com/playlist?list=PL3LHGfxSuSpKjFlud0r0_t1qH1UvaD-j2',
    videos: ALKHAMIS_TAFSIR_VIDEOS,
  },
  nabulsi: {
    label: 'د. محمد راتب النابلسي',
    subtitle: 'دروس التفسير الإيماني والتربوي لسورة البقرة (٩٥ درساً)',
    playlistUrl: 'https://www.youtube.com/playlist?list=PLnnJgW8IZrL95UAYdtitKQETaaq1Pmoou',
    videos: NABULSI_TAFSIR_VIDEOS,
  },
  uthaymeen: {
    label: 'الشيخ ابن عثيمين',
    subtitle: 'التفسير التحليلي لسورة البقرة — مشروع كبار العلماء',
    playlistUrl: 'https://www.youtube.com/playlist?list=PLXS0usquloW9CeD3jaV0dMsTdWUZ2XAxK',
    videos: UTHAYMEEN_TAFSIR_VIDEOS,
  },
};

export const TAFSIR_BOOKS_META: Record<
  TafsirBookKey,
  {
    name: string;
    author: string;
    slug: string;
    description: string;
    externalUrl?: (ayah: number) => string;
  }
> = {
  mukhtasar: {
    name: 'المختصر في التفسير',
    author: 'مركز تفسير للدراسات القرآنية',
    slug: 'ar-tafsir-al-mukhtasar',
    description: 'تفسير معاصر موجز يوضح المعنى الإجمالي للآيات بأسلوب ميسر وواضح.',
  },
  muharrar: {
    name: 'التفسير المحرر',
    author: 'مؤسسة الدرر السنية / المحرر الوجيز',
    slug: 'al-muharrar-al-wajiz-ibn-atiyyah',
    description: 'عرض تحقيقي لمعاني الآيات وغريبها وإعرابها وفوائدها، مع ربط مباشر بموسوعة الدرر السنية.',
    externalUrl: (ayah) => `https://dorar.net/tafseer/2/${ayah}`,
  },
  tabari: {
    name: 'تفسير الطبري (جامع البيان)',
    author: 'الإمام محمد بن جرير الطبري (ت ٣١٠هـ)',
    slug: 'ar-tafsir-al-tabari',
    description: 'أصل كتب التفسير بالمأثور وأعظمها؛ يجمع أقوال الصحابة والتابعين والترجيح اللغوي.',
  },
  tadabbur: {
    name: 'القرآن تدبر وعمل',
    author: 'مركز المنهاج للإشراف والتدريب التربوي',
    slug: 'tadabbur-wa-amal',
    description: 'وقفات تدبرية، وتوجيهات عملية، ومعاني كلمات لتطبيق الآيات في الحياة اليومية.',
  },
  ibn_kathir: {
    name: 'تفسير ابن كثير',
    author: 'الإمام إسماعيل بن كثير (ت ٧٧٤هـ)',
    slug: 'ar-tafsir-ibn-kathir',
    description: 'تفسير القرآن بالقرآن والسنة وأقوال السلف بأسلوب محرر رصين.',
  },
  saadi: {
    name: 'تفسير السعدي (تيسير الكريم الرحمن)',
    author: 'الشيخ عبد الرحمن بن ناصر السعدي',
    slug: 'ar-tafsir-as-saadi',
    description: 'تفسير تربوي سهل العبارة يبرز المقاصد الإيمانية والهدايات العملية.',
  },
};

export const CURATED_WALLPAPERS: WallpaperOption[] = [
  {
    id: 'none',
    label: 'صفاء الورق (بدون خلفية)',
    src: null,
    themeHint: 'both',
  },
  {
    id: 'ottoman',
    label: 'رقّ المخطوطة المذهبة',
    src: '/src/assets/images/bg_ottoman_illumination_1795731621234.jpg',
    themeHint: 'light',
  },
  {
    id: 'madinah',
    label: 'الصحن النبوي عند الغروب',
    src: '/src/assets/images/bg_madinah_courtyard_1795731619415.jpg',
    themeHint: 'both',
  },
  {
    id: 'andalus',
    label: 'عقود الأندلس الصباحية',
    src: '/src/assets/images/bg_andalus_arch_1795731620583.jpg',
    themeHint: 'light',
  },
  {
    id: 'night',
    label: 'القبة الليلية الهادئة',
    src: '/src/assets/images/bg_night_dome_1795731621796.jpg',
    themeHint: 'dark',
  },
  {
    id: 'kaaba_dawn',
    label: 'أروقة الرخام عند الفجر',
    src: '/src/assets/images/bg_kaaba_dawn_1795776137249.jpg',
    themeHint: 'both',
  },
  {
    id: 'aqsa_olive',
    label: 'ساحة الزيتون والتراث المقدسي',
    src: '/src/assets/images/bg_aqsa_olive_1795776138602.jpg',
    themeHint: 'light',
  },
  {
    id: 'cairo_sanctuary',
    label: 'محراب القاهرة المملوكية',
    src: '/src/assets/images/bg_cairo_sanctuary_1795776138149.jpg',
    themeHint: 'both',
  },
  {
    id: 'desert_dusk',
    label: 'هلال الغسق في الصحراء',
    src: '/src/assets/images/bg_desert_dusk_1795776140230.jpg',
    themeHint: 'dark',
  },
  {
    id: 'alhambra_fountain',
    label: 'بهو المرايا والأقواس الأندلسية',
    src: '/src/assets/images/bg_alhambra_fountain_1796339347004.jpg',
    themeHint: 'both',
  },
  {
    id: 'samarkand_tilework',
    label: 'فسيفساء سمرقند الزرقاء',
    src: '/src/assets/images/bg_samarkand_tilework_1796339346596.jpg',
    themeHint: 'both',
  },
  {
    id: 'fajr_palms',
    label: 'نخيل المدينة في ضياء الفجر',
    src: '/src/assets/images/bg_fajr_palms_1796339347463.jpg',
    themeHint: 'light',
  },
  {
    id: 'mashrabiya_study',
    label: 'نور المشربية ومقعد التلاوة',
    src: '/src/assets/images/bg_mashrabiya_study_1796339347098.jpg',
    themeHint: 'both',
  },
  {
    id: 'hijaz_dawn_hills',
    label: 'جبال الحجاز عند السحر',
    src: '/src/assets/images/bg_hijaz_dawn_hills_1796339347530.jpg',
    themeHint: 'both',
  },
  {
    id: 'limestone_courtyard',
    label: 'الصحن الحجري والفسقية الهادئة',
    src: '/src/assets/images/bg_limestone_courtyard_1796339348124.jpg',
    themeHint: 'light',
  },
];
