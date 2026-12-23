# Hunkar 24 Firestore Security Specification

## 1. Data Invariants
1. **Default Deny**: No collection or document is accessible unless explicitly matched and allowed.
2. **Admin Verification**: Only the bootstrapped admin (`dashrathsinghrathore9950301586@gmail.com` with `email_verified == true`) or a verified user present in `/admins/{uid}` can manage editorial content (`articles`, `breaking_news`, `advertisements`, `categories`, `videos`, `galleries`) or read/moderate other users' submissions and promotion requests.
3. **Public Read Isolation**: Public `get`/`list` queries on `/articles` only expose `status == 'published'`; on `/breaking_news` only `isActive == true`; on `/advertisements` only `status == 'active' && approved == true`.
4. **PII Isolation**: `/users/{userId}`, `/submissions/{submissionId}`, and `/promotion_requests/{requestId}` contain personal data (email, mobile, whatsapp) and are readable strictly by the owning UID or an admin.
5. **Identity Integrity**: Every user-owned document verifies `ownerId == request.auth.uid` (or `userId == request.auth.uid` / `authorId == request.auth.uid`) on create and keeps ownership fields immutable on update.
6. **Temporal Integrity**: `createdAt` and `updatedAt` are enforced to equal `request.time` on create; `updatedAt` equals `request.time` and `createdAt` is immutable on update.
7. **Master Gate & Atomicity**: `/users/{userId}/bookmarks/{articleId}` and `/articles/{articleId}/likes/{userId}` verify the parent published article exists via `get()`/`exists()`.
8. **Size & Schema Discipline**: Every document enforces `hasAll` + `hasOnly` on create, `affectedKeys().hasOnly(...)` on update, `isValidId()` on path IDs, `.size()` bounds on every string/list, and first-element type validation on non-empty arrays.
9. **Terminal State Locking**: Once a submission reaches `approved` or `rejected`, or a promotion request reaches `approved` or `rejected`, non-admin updates are blocked.

## 2. The "Dirty Dozen" Attack Payloads
1. **Shadow Field Injection (Article Create)**: `{ id: "a1", ..., isAdminOverride: true }` -> `PERMISSION_DENIED` (blocked by `hasOnly`).
2. **Spoofed Admin Email (Unverified Token)**: `request.auth.token = { email: "dashrathsinghrathore9950301586@gmail.com", email_verified: false }` creating article -> `PERMISSION_DENIED`.
3. **Self-Assigned Admin Role**: Signed-in non-admin writing `/admins/{theirUid}` -> `PERMISSION_DENIED`.
4. **Draft Article Exfiltration (Public List)**: Unauthenticated user querying `/articles` without `where('status', '==', 'published')` -> `PERMISSION_DENIED`.
5. **Identity Spoofing on Submission**: User `alice` creating `/submissions/sub1` with `ownerId: "bob"` -> `PERMISSION_DENIED`.
6. **Cross-User PII Read**: User `alice` calling `get` on `/users/bob` or `/submissions/bobs_sub` -> `PERMISSION_DENIED`.
7. **Status Shortcutting on Citizen Submission**: User `alice` creating `/submissions/sub1` with `status: "approved"` -> `PERMISSION_DENIED`.
8. **Terminal State Reopen**: User `alice` updating her `rejected` submission back to `pending` -> `PERMISSION_DENIED`.
9. **Client Timestamp Forgery**: Creating article or submission with `createdAt: "2020-01-01T00:00:00Z"` instead of server `request.time` -> `PERMISSION_DENIED`.
10. **ID Poisoning**: Creating `/articles/<1500_char_junk>` or `/articles/bad$id!` -> `PERMISSION_DENIED` (blocked by `isValidId`).
11. **Value Poisoning on Update**: Admin or owner updating `headline` to a boolean or 100KB string -> `PERMISSION_DENIED` (blocked by `isValidArticle`).
12. **Orphaned Bookmark / Like**: Creating `/users/alice/bookmarks/nonexistent` or liking a `draft` article -> `PERMISSION_DENIED` (blocked by Master Gate `get()`).

## 3. Test Plan
See `firestore.rules.test.ts` verifying all 12 scenarios return `PERMISSION_DENIED`.
