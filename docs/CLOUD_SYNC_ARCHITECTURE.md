# EKATRA — User-Based Cloud Storage & Cross-Device Synchronisation Architecture

## 1. Database Configuration (MongoDB)

EKATRA stores all user accounts, document metadata, folder trees, checklist progress, notifications, and active device sessions in MongoDB (via Mongoose):

- **Production / Hosted:** Set `MONGODB_URI` (e.g., MongoDB Atlas `mongodb+srv://...`) and `USE_MEMORY_DB_FALLBACK=false`.
- **Local Development:** When `MONGODB_URI` is unset or unreachable and `USE_MEMORY_DB_FALLBACK=true`, `server/src/config/db.ts` initializes a persistent local MongoDB WiredTiger instance at `server/.mongo-data` so user accounts, uploaded document records, folders, checklists, and sessions persist across server restarts.

### Collections & Ownership Indexing

Every personal collection stores a required `userId` (`ObjectId` referencing `Users`) and enforces server-side ownership checks derived exclusively from the verified JWT/session (`req.userId`):

| Collection | Key Fields | Indexes & Isolation |
|---|---|---|
| `Users` | `_id`, `fullName`, `email`, `passwordHash`, `age`, `state`, `preferredLanguage`, `profile`, `mfaEnabled`, `mfaSecret`, `avatarStorageKey`, `createdAt`, `updatedAt` | Unique index on `email`; `passwordHash` and `mfaSecret` have `select: false` |
| `UserDocuments` | `_id`, `userId`, `folderId`, `title`, `description`, `category`, `fileStorageKey`, `originalFilename`, `mimeType`, `fileSize`, `issueDate`, `expiryDate`, `verificationStatus`, `versionNumber`, `previousVersions`, `uploadedAt` | Indexed on `userId`, `folderId`, `category`, `expiryDate`, and text index on `{ userId, title, description, category }` |
| `DriveFolders` | `_id`, `userId`, `name`, `parentId`, `category`, `createdAt` | Indexed on `{ userId, parentId }` |
| `UserChecklists` | `_id`, `userId`, `documentId`, `status`, `lifeStage`, `completionDate`, `notes`, `updatedAt` | Compound ownership queries `{ _id, userId }` |
| `Notifications` | `_id`, `userId`, `title`, `message`, `notificationType`, `scheduledAt`, `readAt`, `createdAt` | Indexed on `{ userId, readAt, scheduledAt }` |
| `RefreshTokens` (Sessions) | `_id`, `userId`, `sessionId`, `tokenHash`, `deviceInformation`, `ipAddress`, `lastActiveAt`, `revokedAt`, `expiresAt` | Unique indexes on `sessionId`, `tokenHash`; TTL index on `expiresAt` |

## 2. Cloud Storage Configuration

File binaries are never stored in `localStorage` or public directories. `server/src/services/storageService.ts` supports:

1. **Private AWS S3 / S3-Compatible Object Storage (`STORAGE_DRIVER=s3`)**:
   - Uploads objects with `ServerSideEncryption: 'AES256'` to a private bucket (`S3_BUCKET`, `S3_REGION`, optional `S3_ENDPOINT` for Cloudflare R2 / MinIO).
   - Serves previews and downloads exclusively via short-lived S3 pre-signed URLs (`S3_SIGNED_URL_EXPIRES_SECONDS=180`).
2. **Private Local Object Storage (`STORAGE_DRIVER=local`)**:
   - Stores files outside the web root in `PRIVATE_STORAGE_DIR` with `0o600` permissions.
   - Streams files only through `GET /api/vault/:id/stream` after validating an HMAC-SHA256 signed, expiring token (`STORAGE_SIGNING_SECRET`) and confirming the `UserDocument` still exists in MongoDB.

### Logical Object Key Organisation

Every uploaded file is stored under its owner's isolated prefix:

```text
users/
  <userId>/
    my-drive/
      identity/<uuid>.<ext>
      education/<uuid>.<ext>
      financial/<uuid>.<ext>
      certificates/<uuid>.<ext>
      employment/<uuid>.<ext>
      personal/<uuid>.<ext>
      other/<uuid>.<ext>
    profile/<uuid>.<ext>
```

Access control never relies on folder names alone: every API endpoint queries MongoDB with `{ _id, userId: req.userId }`.

## 3. Environment Variables

See `.env.example` and `server/.env.example`:

- `PORT=5001`
- `NODE_ENV=development|production`
- `CLIENT_URL=https://ekatra-sage.vercel.app` (or `http://localhost:5173` locally)
- `MONGODB_URI=` (MongoDB Atlas connection string in production)
- `USE_MEMORY_DB_FALLBACK=true` (`false` in production)
- `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET` / `STORAGE_SIGNING_SECRET` (strong random >= 32-char secrets)
- `STORAGE_DRIVER=s3` (`local` for dev, `s3` for cloud object storage)
- `S3_BUCKET`, `S3_REGION`, `S3_ENDPOINT`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`, `S3_SIGNED_URL_EXPIRES_SECONDS=180`
- `COOKIE_SECURE=true` and `COOKIE_SAME_SITE=none` (when frontend and backend are on different HTTPS domains)
- `VITE_API_URL=https://your-api-domain.com/api` (set in Vercel project environment variables so the deployed frontend connects to the live backend instead of static mode)

## 4. Authentication & Session Architecture

- **Password Hashing:** `bcryptjs` (cost factor 12). Plaintext passwords are never stored or returned.
- **Short-Lived Access Tokens:** Signed JWT (`15m` default) held strictly in React memory (`accessTokenMemory` in `client/src/lib/api.ts`), never in `localStorage`.
- **Rotating Refresh Tokens:** Opaque 48-byte random token stored as a SHA-256 hash in `RefreshTokens` and delivered via an `HttpOnly`, `SameSite`, `Secure` cookie scoped to `/api/auth`.
- **Multi-Device Sessions & Revocation:** Every login issues a distinct `sessionId` with parsed device info (`Browser on OS`). `authenticate` checks `RefreshToken` for `revokedAt` on every protected request so revoking a device session in **Profile & Settings** immediately invalidates both its refresh cookie and active access token.
- **Password Recovery:** `POST /api/auth/forgot-password` and `POST /api/auth/reset-password` with 1-hour hashed reset tokens and automatic revocation of all active sessions on reset.
- **Optional Two-Factor Authentication (TOTP MFA):** RFC 6238 6-digit TOTP authenticator support (`POST /api/users/me/mfa/setup`, `enable`, `disable`) verified during `POST /api/auth/login`.

## 5. Deployment Instructions

1. **Backend (`server/`):**
   - Deploy `server/` to a Node.js host (Render, Railway, Fly.io, AWS ECS, or Docker via `server/Dockerfile`).
   - Configure `MONGODB_URI`, `STORAGE_DRIVER=s3` + S3 credentials, strong `JWT_*` & `STORAGE_SIGNING_SECRET`, `CLIENT_URL=https://ekatra-sage.vercel.app`, `COOKIE_SECURE=true`, `COOKIE_SAME_SITE=none`.
   - Run `npm --prefix server run build && npm --prefix server run start` (and `npm --prefix server run seed` once to populate the 18 government documents and guides).
2. **Frontend (`client/` on Vercel):**
   - In the Vercel project settings (`ekatra`), set `VITE_API_URL=https://<your-backend-host>/api` and trigger a redeploy.

## 6. Automated Verification Results

Executed via `npm --prefix server test` (Vitest + Supertest + MongoDB Memory Server):

- `tests/api.test.ts` — **10/10 passed** (health, 9 categories & 18 documents/guides, `@ekatra.com` registration, auth guard, checklist CRUD, magic-byte upload rejection, signed download & IDOR protection, My Drive folders/rename/multi-upload/What's Needed, dynamic recommendations, avatar validation).
- `tests/cloudSync.test.ts` — **7/7 passed**:
  - **TEST 1:** User A registers on laptop, uploads Aadhaar & PAN organized under `users/<userId>/my-drive/<category>/`, creates folder and reminder.
  - **TEST 2:** User A logs in on mobile device and sees all uploaded documents, folders, and 2 active device sessions.
  - **TEST 3 & 4:** User B sees zero User A records and receives `404` on direct IDOR requests to User A's files, folders, and notifications.
  - **TEST 5:** Checklist updated on mobile session syncs immediately to laptop session; User B cannot modify it.
  - **TEST 6 & 7:** After logout and fresh login with zero cached state/cookies, all cloud documents remain listed and downloadable via fresh signed URLs.
  - **TEST 8:** Revoking a device session immediately rejects both its active access token (`401`) and refresh cookie (`401`).
  - **MFA:** TOTP setup, login challenge, rejection of invalid 6-digit code (`401`), and successful MFA login.
