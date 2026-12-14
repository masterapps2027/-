import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType, User } from '../firebase';
import { AudioTrack, AyahBookmark, FavoriteReading, UserPlaylist } from '../types';

export function toSafeDocId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
  return cleaned || `item_${Date.now()}`;
}

function normalizeTracksForCloud(tracks: AudioTrack[]) {
  return tracks.slice(0, 100).map((t) => ({
    id: String(t.id || 'track').slice(0, 200),
    title: String(t.title || 'تلاوة').slice(0, 250),
    subtitle: String(t.subtitle || '').slice(0, 300),
    url: /^https?:\/\//i.test(t.url) ? t.url.slice(0, 600) : 'https://everyayah.com/',
    sourceLabel: String(t.sourceLabel || '').slice(0, 150),
    isLive: Boolean(t.isLive),
  }));
}

export async function ensureUserProfile(user: User): Promise<void> {
  const path = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  const displayName = (user.displayName || user.email || 'مستخدم').slice(0, 120);

  let snap;
  try {
    snap = await getDoc(ref);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }

  if (!snap.exists()) {
    try {
      await setDoc(ref, {
        ownerId: user.uid,
        displayName,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  } else {
    const existingName = snap.data()?.displayName;
    if (existingName !== displayName) {
      try {
        await updateDoc(ref, {
          displayName,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    }
  }
}

export async function loadAndSyncUserLibrary(
  user: User,
  localData: {
    favoriteReadings: FavoriteReading[];
    bookmarks: AyahBookmark[];
    playlists: UserPlaylist[];
  }
): Promise<{
  favoriteReadings: FavoriteReading[];
  bookmarks: AyahBookmark[];
  playlists: UserPlaylist[];
}> {
  await ensureUserProfile(user);
  const uid = user.uid;

  const favPath = `users/${uid}/favoriteReadings`;
  const bmPath = `users/${uid}/bookmarks`;
  const plPath = `users/${uid}/playlists`;

  let favSnap, bmSnap, plSnap;

  try {
    favSnap = await getDocs(
      query(collection(db, favPath), where('ownerId', '==', uid), limit(100))
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, favPath);
  }

  try {
    bmSnap = await getDocs(
      query(collection(db, bmPath), where('ownerId', '==', uid), limit(300))
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, bmPath);
  }

  try {
    plSnap = await getDocs(
      query(collection(db, plPath), where('ownerId', '==', uid), limit(50))
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, plPath);
  }

  const cloudFavs: FavoriteReading[] = favSnap.docs.map((d) => {
    const data = d.data();
    return {
      id: String(data.readingId || d.id),
      reciterName: String(data.reciterName || ''),
      moshafName: String(data.moshafName || ''),
      riwayahTag: String(data.riwayahTag || ''),
      surahUrl: String(data.surahUrl || ''),
    };
  });

  const cloudBookmarks: AyahBookmark[] = bmSnap.docs.map((d) => {
    const data = d.data();
    const createdMillis =
      typeof data.createdAt?.toMillis === 'function' ? data.createdAt.toMillis() : Date.now();
    return {
      ayah: Number(data.ayah),
      page: Number(data.page),
      textPreview: String(data.textPreview || ''),
      note: typeof data.note === 'string' && data.note ? data.note : undefined,
      createdAt: createdMillis,
    };
  });

  const cloudPlaylists: UserPlaylist[] = plSnap.docs.map((d) => {
    const data = d.data();
    const createdMillis =
      typeof data.createdAt?.toMillis === 'function' ? data.createdAt.toMillis() : Date.now();
    return {
      id: String(data.playlistId || d.id),
      name: String(data.name || ''),
      tracks: Array.isArray(data.tracks)
        ? data.tracks.map((t) => ({
            id: String(t.id || ''),
            title: String(t.title || ''),
            subtitle: String(t.subtitle || ''),
            url: String(t.url || ''),
            sourceLabel: String(t.sourceLabel || ''),
            isLive: Boolean(t.isLive),
          }))
        : [],
      createdAt: createdMillis,
    };
  });

  // Smart merge local unsynced entries into cloud without clobbering existing cloud state
  const cloudFavIds = new Set(cloudFavs.map((f) => f.id));
  const missingFavs = localData.favoriteReadings.filter(
    (f) => !cloudFavIds.has(f.id) && /^https?:\/\//i.test(f.surahUrl)
  );

  const cloudBmAyahs = new Set(cloudBookmarks.map((b) => b.ayah));
  const missingBms = localData.bookmarks.filter(
    (b) => !cloudBmAyahs.has(b.ayah) && b.ayah >= 1 && b.ayah <= 286
  );

  const cloudPlIds = new Set(cloudPlaylists.map((p) => toSafeDocId(p.id)));
  const missingPls = localData.playlists.filter((p) => {
    const safeId = toSafeDocId(p.id);
    if (cloudPlIds.has(safeId)) return false;
    // Skip re-uploading the default starter playlist if the user already has playlists in cloud
    if (cloudPlaylists.length > 0 && p.id === 'starter-egyptian-giants') return false;
    return true;
  });

  if (missingFavs.length > 0 || missingBms.length > 0 || missingPls.length > 0) {
    const batch = writeBatch(db);
    let opCount = 0;

    for (const fav of missingFavs.slice(0, 40)) {
      const safeId = toSafeDocId(fav.id);
      batch.set(doc(db, favPath, safeId), {
        ownerId: uid,
        readingId: fav.id.slice(0, 160),
        reciterName: (fav.reciterName || 'قارئ').slice(0, 200),
        moshafName: (fav.moshafName || 'تلاوة').slice(0, 300),
        riwayahTag: (fav.riwayahTag || '').slice(0, 120),
        surahUrl: fav.surahUrl.slice(0, 600),
        createdAt: serverTimestamp(),
      });
      opCount++;
    }

    for (const bm of missingBms.slice(0, 60)) {
      const bmId = `ayah_${bm.ayah}`;
      const safePage = bm.page >= 2 && bm.page <= 49 ? bm.page : 2;
      batch.set(doc(db, bmPath, bmId), {
        ownerId: uid,
        ayah: bm.ayah,
        page: safePage,
        textPreview: (bm.textPreview || `الآية ${bm.ayah}`).slice(0, 2000),
        note: (bm.note || '').slice(0, 500),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      opCount++;
    }

    for (const pl of missingPls.slice(0, 25)) {
      const safeId = toSafeDocId(pl.id);
      batch.set(doc(db, plPath, safeId), {
        ownerId: uid,
        playlistId: safeId,
        name: (pl.name || 'قائمة تشغيل').slice(0, 150),
        tracks: normalizeTracksForCloud(pl.tracks),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      opCount++;
    }

    if (opCount > 0) {
      try {
        await batch.commit();
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `users/${uid}`);
      }
    }
  }

  return {
    favoriteReadings: [...missingFavs, ...cloudFavs],
    bookmarks: [...cloudBookmarks, ...missingBms].sort((a, b) => a.ayah - b.ayah),
    playlists: [...missingPls, ...cloudPlaylists],
  };
}

export async function saveFavoriteReadingToCloud(
  uid: string,
  reading: FavoriteReading
): Promise<void> {
  if (!/^https?:\/\//i.test(reading.surahUrl)) return;
  await ensureUserProfileByUidCheck(uid);
  const safeId = toSafeDocId(reading.id);
  const path = `users/${uid}/favoriteReadings/${safeId}`;
  try {
    await setDoc(doc(db, 'users', uid, 'favoriteReadings', safeId), {
      ownerId: uid,
      readingId: reading.id.slice(0, 160),
      reciterName: (reading.reciterName || 'قارئ').slice(0, 200),
      moshafName: (reading.moshafName || 'تلاوة').slice(0, 300),
      riwayahTag: (reading.riwayahTag || '').slice(0, 120),
      surahUrl: reading.surahUrl.slice(0, 600),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteFavoriteReadingFromCloud(
  uid: string,
  readingId: string
): Promise<void> {
  const safeId = toSafeDocId(readingId);
  const path = `users/${uid}/favoriteReadings/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'favoriteReadings', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveBookmarkToCloud(
  uid: string,
  bm: AyahBookmark
): Promise<void> {
  if (bm.ayah < 1 || bm.ayah > 286) return;
  await ensureUserProfileByUidCheck(uid);
  const docId = `ayah_${bm.ayah}`;
  const path = `users/${uid}/bookmarks/${docId}`;
  const ref = doc(db, 'users', uid, 'bookmarks', docId);
  const safePage = bm.page >= 2 && bm.page <= 49 ? bm.page : 2;

  let snap;
  try {
    snap = await getDoc(ref);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }

  if (!snap.exists()) {
    try {
      await setDoc(ref, {
        ownerId: uid,
        ayah: bm.ayah,
        page: safePage,
        textPreview: (bm.textPreview || `الآية ${bm.ayah}`).slice(0, 2000),
        note: (bm.note || '').slice(0, 500),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  } else {
    try {
      await updateDoc(ref, {
        page: safePage,
        textPreview: (bm.textPreview || `الآية ${bm.ayah}`).slice(0, 2000),
        note: (bm.note || '').slice(0, 500),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  }
}

export async function deleteBookmarkFromCloud(
  uid: string,
  ayahNumber: number
): Promise<void> {
  const docId = `ayah_${ayahNumber}`;
  const path = `users/${uid}/bookmarks/${docId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'bookmarks', docId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function savePlaylistToCloud(
  uid: string,
  playlist: UserPlaylist
): Promise<void> {
  await ensureUserProfileByUidCheck(uid);
  const safeId = toSafeDocId(playlist.id);
  const path = `users/${uid}/playlists/${safeId}`;
  const ref = doc(db, 'users', uid, 'playlists', safeId);

  let snap;
  try {
    snap = await getDoc(ref);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }

  const normalizedTracks = normalizeTracksForCloud(playlist.tracks);
  const safeName = (playlist.name || 'قائمة تشغيل').slice(0, 150);

  if (!snap.exists()) {
    try {
      await setDoc(ref, {
        ownerId: uid,
        playlistId: safeId,
        name: safeName,
        tracks: normalizedTracks,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  } else {
    try {
      await updateDoc(ref, {
        name: safeName,
        tracks: normalizedTracks,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  }
}

export async function deletePlaylistFromCloud(
  uid: string,
  playlistId: string
): Promise<void> {
  const safeId = toSafeDocId(playlistId);
  const path = `users/${uid}/playlists/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'playlists', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

async function ensureUserProfileByUidCheck(uid: string): Promise<void> {
  const path = `users/${uid}`;
  const ref = doc(db, 'users', uid);
  let snap;
  try {
    snap = await getDoc(ref);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
  if (!snap.exists()) {
    try {
      await setDoc(ref, {
        ownerId: uid,
        displayName: 'مستخدم',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  }
}
