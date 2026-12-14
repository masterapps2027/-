# Security Specification — Surah Al-Baqarah Encyclopedia

## 1. Data Invariants
1. **Strict Ownership Isolation**: Every document under `/users/{userId}` and its subcollections (`favoriteReadings`, `bookmarks`, `playlists`) MUST be accessible (`get`, `list`, `create`, `update`, `delete`) ONLY when `request.auth != null`, `request.auth.token.email_verified == true`, and `request.auth.uid == userId`.
2. **No Public User Listing**: Listing `/users` is strictly denied (`allow list: if false`).
3. **Parent Document Integrity**: Subcollection `create` operations verify parent `/users/{userId}` exists and `data.ownerId == request.auth.uid`.
4. **Immutable Ownership & Timestamps**: `ownerId` and `createdAt` cannot be modified after creation; `createdAt` (on create) and `updatedAt` (on create/update) must equal `request.time`.
5. **Bounded Payloads**: All strings and arrays (`tracks.size() <= 100`) are strictly bounded in size, numeric ranges (`ayah` 1..286, `page` 2..49) are enforced, URLs match `^https?://.*`, and all document IDs pass `^[a-zA-Z0-9_\-]+$` up to 128 chars.

## 2. Adversarial Payloads ("Dirty Dozen") — All Must Return PERMISSION_DENIED
1. **Unauthenticated read** on `/users/uid1/playlists/pl1` (`request.auth == null`).
2. **Unverified email** (`email_verified == false`) attempting `create` on `/users/uid1`.
3. **Cross-user access** (`uid2` reading `/users/uid1/favoriteReadings/fav1`).
4. **Identity spoofing on create**: `uid1` creating `/users/uid1/bookmarks/ayah_1` with `ownerId: "uid2"`.
5. **Orphaned subcollection write**: creating `/users/uid1/playlists/pl1` when `/users/uid1` does not exist.
6. **Shadow / ghost field injection**: creating playlist with extra key `isAdmin: true`.
7. **Timestamp forgery**: creating bookmark with client-chosen `createdAt` instead of `request.time`.
8. **Immutable field tampering on update**: changing `ayah` or `createdAt` on an existing bookmark.
9. **ID poisoning**: writing `/users/uid1/bookmarks/bad$id` or 300-char ID.
10. **Out-of-range ayah**: writing bookmark with `ayah: 999` or `page: 604`.
11. **Denial-of-Wallet oversized string / unbounded array**: writing playlist with `tracks` length 101 or 20KB `name`.
12. **JavaScript URL injection**: writing `surahUrl: "javascript:alert(1)"` in `favoriteReadings`.
