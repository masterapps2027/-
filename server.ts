import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DEFAULT_ALMAJD_PLAYLIST_ID = 'PL7itay8SQqIpaLQ-IbwD2y3-NAg4qhuS6';
const PLAYLIST_ID_PATTERN = /^[a-zA-Z0-9_-]{10,64}$/;

interface PlaylistVideo {
  id: string;
  youtubeId: string;
  title: string;
  reciterOrSpeaker: string;
  channel: string;
  scope: string;
}

function cleanTitle(raw: string): string {
  return raw
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}❤♥⭐✨👈👉✋○◘🎧💦✅👐●►◄]/gu, ' ')
    .replace(/كـــ*املة|كـاملة/g, 'كاملة')
    .replace(/البقــــ*رة|البقـرة/g, 'البقرة')
    .replace(/\|+/g, ' · ')
    .replace(/\s+/g, ' ')
    .replace(/^\s*·\s*|\s*·\s*$/g, '')
    .trim();
}

function extractReciterName(rawTitle: string): string {
  const cleaned = cleanTitle(rawTitle);
  const directMatch = cleaned.match(
    /(?:لقارئ القلوب|للقارئ الشيخ|للقارئ|القارئ|الشيخ)\s*\/?\s*([^·،|]+)/
  );
  if (directMatch?.[1]) {
    let name = directMatch[1]
      .replace(
        /\s*(?:لتحصين|حصن نفسك|حصن من|طاردة|رحمه الله|من الروائع|تلاوة مرتلة|تسكن|تريح|يخطف|جديد المجد|البركة|مرتل|مونتاج|رمضان|HD|تحصين البيوت|والنفوس|البيوت).*$/gi,
        ''
      )
      .replace(/^\/?\s*(?:الشيخ|القارئ|الرائع|المحبوب|الابداعي|المتيم)\s+/g, '')
      .replace(/^[\/\s-]+|[\/\s-]+$/g, '')
      .replace(/ـ+/g, '')
      .trim();
    if (name.length >= 3) {
      return name.startsWith('الشيخ') || name.startsWith('القارئ') ? name : `الشيخ ${name}`;
    }
  }
  return 'قارئ من قناة المجد';
}

function extractLockupVideos(node: unknown, out: PlaylistVideo[], seen: Set<string>): void {
  if (!node || typeof node !== 'object') return;
  if (Array.isArray(node)) {
    for (const item of node) {
      extractLockupVideos(item, out, seen);
    }
    return;
  }

  const record = node as Record<string, unknown>;

  if (record.lockupViewModel && typeof record.lockupViewModel === 'object') {
    const lm = record.lockupViewModel as Record<string, unknown>;
    const vid = typeof lm.contentId === 'string' ? lm.contentId : '';
    const metadata = lm.metadata as Record<string, unknown> | undefined;
    const lockupMeta = metadata?.lockupMetadataViewModel as Record<string, unknown> | undefined;
    const titleObj = lockupMeta?.title as Record<string, unknown> | undefined;
    const rawTitle = typeof titleObj?.content === 'string' ? titleObj.content : '';
    if (vid.length === 11 && rawTitle && !seen.has(vid)) {
      seen.add(vid);
      out.push({
        id: `majd-pl-${vid}`,
        youtubeId: vid,
        title: cleanTitle(rawTitle),
        reciterOrSpeaker: extractReciterName(rawTitle),
        channel: 'قناة المجد للقرآن الكريم',
        scope: 'سورة البقرة كاملة · عرض الآيات',
      });
    }
  }

  if (record.playlistVideoRenderer && typeof record.playlistVideoRenderer === 'object') {
    const pvr = record.playlistVideoRenderer as Record<string, unknown>;
    const vid = typeof pvr.videoId === 'string' ? pvr.videoId : '';
    const titleObj = pvr.title as { runs?: Array<{ text?: string }>; simpleText?: string } | undefined;
    const rawTitle =
      titleObj?.runs?.map((r) => r.text || '').join('') || titleObj?.simpleText || '';
    if (vid.length === 11 && rawTitle && !seen.has(vid)) {
      seen.add(vid);
      out.push({
        id: `majd-pl-${vid}`,
        youtubeId: vid,
        title: cleanTitle(rawTitle),
        reciterOrSpeaker: extractReciterName(rawTitle),
        channel: 'قناة المجد للقرآن الكريم',
        scope: 'سورة البقرة كاملة · عرض الآيات',
      });
    }
  }

  for (const val of Object.values(record)) {
    extractLockupVideos(val, out, seen);
  }
}

function decodeXmlEntities(text: string): string {
  return text
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

async function fetchYoutubePlaylistVideos(playlistId: string): Promise<PlaylistVideo[]> {
  const videos: PlaylistVideo[] = [];
  const seen = new Set<string>();

  // 1) Parse full playlist HTML page (returns all public items, e.g. 61+)
  try {
    const pageUrl = `https://www.youtube.com/playlist?list=${encodeURIComponent(playlistId)}`;
    const response = await fetch(pageUrl, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
        'Accept-Language': 'ar,en;q=0.9',
      },
      signal: AbortSignal.timeout(12000),
    });

    if (response.ok) {
      const html = await response.text();
      const match = html.match(/ytInitialData\s*=\s*(\{.+?\});<\/script>/);
      if (match?.[1]) {
        const parsed = JSON.parse(match[1]) as unknown;
        extractLockupVideos(parsed, videos, seen);
      }
    }
  } catch {
    // Fall back to RSS feed below
  }

  // 2) Also check official YouTube RSS feed to pick up the newest uploads
  try {
    const rssUrl = `https://www.youtube.com/feeds/videos.xml?playlist_id=${encodeURIComponent(
      playlistId
    )}`;
    const rssRes = await fetch(rssUrl, {
      headers: { 'User-Agent': 'Mozilla/5.0' },
      signal: AbortSignal.timeout(10000),
    });
    if (rssRes.ok) {
      const xml = await rssRes.text();
      const entryRegex = /<yt:videoId>([a-zA-Z0-9_-]{11})<\/yt:videoId>[\s\S]*?<title>([\s\S]*?)<\/title>/g;
      let m: RegExpExecArray | null;
      while ((m = entryRegex.exec(xml)) !== null) {
        const vid = m[1];
        const rawTitle = decodeXmlEntities(m[2].trim());
        if (!seen.has(vid)) {
          seen.add(vid);
          videos.unshift({
            id: `majd-pl-${vid}`,
            youtubeId: vid,
            title: cleanTitle(rawTitle),
            reciterOrSpeaker: extractReciterName(rawTitle),
            channel: 'قناة المجد للقرآن الكريم',
            scope: 'سورة البقرة كاملة · جديد',
          });
        }
      }
    }
  } catch {
    // ignore if RSS fails
  }

  return videos;
}

async function startServer() {
  const app = express();
  const isProd = process.env.NODE_ENV === 'production';
  const port = Number(process.env.PORT || 3000);

  app.get('/api/almajd-playlist', async (req, res) => {
    const requested = typeof req.query.list === 'string' ? req.query.list.trim() : '';
    const playlistId =
      requested && PLAYLIST_ID_PATTERN.test(requested) ? requested : DEFAULT_ALMAJD_PLAYLIST_ID;

    try {
      const videos = await fetchYoutubePlaylistVideos(playlistId);
      if (videos.length === 0) {
        res.status(502).json({
          error: 'تعذر جلب مقاطع قائمة التشغيل من يوتيوب حالياً.',
        });
        return;
      }
      res.json({
        playlistId,
        totalCount: videos.length,
        updatedAt: new Date().toISOString(),
        videos,
      });
    } catch {
      res.status(502).json({
        error: 'حدث خطأ أثناء الاتصال بخدمة يوتيوب لتحديث السلسلة.',
      });
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.use((req, res, next) => {
      if (req.path.startsWith('/api/')) {
        next();
        return;
      }
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Not found');
      }
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
