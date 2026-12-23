# EKATRA — Everything. Together. Simplified.

**EKATRA** is an independent, full-stack GovTech digital documentation assistant built for Indian citizens. It helps citizens discover essential government documents, follow step-by-step official application guides with authoritative `.gov.in` links, track a lifetime documentation checklist, receive rule-based recommendations and reminders, and manage personal copies in a private document vault.

> **Disclaimer:** EKATRA is an independent documentation assistant — it is **not** a government portal, does **not** issue government documents, and never marks manually uploaded documents as government-verified.

---

## Architecture & Stack

- **User Frontend (`client/`, `:5173`):** React 19, Vite, TypeScript, Tailwind CSS v4, React Router, TanStack Query, React Hook Form + Zod, Lucide React
- **User Backend (`server/`, `:5001`):** Node.js, Express, TypeScript, Mongoose, Zod, bcryptjs, JWT + per-device rotating HTTP-only refresh sessions (`RefreshToken` / `sid` revocation), Helmet, rate limiting, Multer with magic-byte verification
- **Separate Admin Frontend (`admin-frontend/`, `:5175`):** Independent React + Vite + Tailwind portal (e.g. `admin.yourdomain.com`) with its own login, optional TOTP MFA, read-only Member Directory (`User ID`, `Name`, `Age`, `Account Status`, `Joined Date`), and Admin Audit Logs
- **Separate Admin Backend (`admin-backend/`, `:5002`):** Isolated Express + TypeScript service with its own `ekatra_admin` database (`AdminUser`, `AdminAuditLog`), its own `ADMIN_JWT_SECRET`, and zero access to user databases or file storage. Retrieves only allowlisted member fields via `server`'s restricted `INTERNAL_SERVICE_SECRET`-protected `/api/internal/members` projection.
- **Database:** MongoDB (supports standard `MONGODB_URI` / Atlas, plus zero-config `mongodb-memory-server` fallback in local development when `mongod` is not installed)
- **Private Cloud Storage:** Pluggable driver supporting **AWS S3 / S3-compatible private buckets (MinIO/R2)** (`STORAGE_DRIVER=s3` with AES-256 server-side encryption and presigned URLs) and **isolated local private storage** (`STORAGE_DRIVER=local` with HMAC-SHA256 short-lived signed download tokens)

> **Privacy Guarantee:** All documents uploaded to My Drive and personal citizen content are localized strictly to the user's own account (`userId` ownership check on every operation). Neither other users nor EKATRA administrators can access personal files unless credentials are shared.

---

## Quick Start (Local Development)

### 1. Install dependencies (all 4 apps)
```bash
npm run install:all
```

### 2. Optional environment configuration
Copy the example environment files (defaults work out of the box in development using automatic MongoDB Memory Server + local private storage):
```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
cp admin-backend/.env.example admin-backend/.env
cp admin-frontend/.env.example admin-frontend/.env
```

### 3. Run User App + Separate Administrator Portal
```bash
npm run dev:all
```
- **Citizen Website:** `http://localhost:5173`
- **Citizen API:** `http://localhost:5001/api`
- **Admin Portal:** `http://localhost:5175`
- **Admin API:** `http://localhost:5002/api`

To run only the citizen app (`server` + `client`), use `npm run dev`. To run only the admin portal, use `npm run dev:admin`.

### Seeded Development Accounts
| Portal | Username / Email | Password |
| --- | --- | --- |
| Citizen Website | `arjun@ekatra.com` | `ChangeMe@Demo123` |
| Admin Portal (`:5175`) | `ekatra_admin` | `ChangeMe@AdminPortal123` |

---

## Commands

| Command | Description |
| --- | --- |
| `npm run dev` | Run citizen backend (`:5001`) and frontend (`:5173`) |
| `npm run dev:admin` | Run separate admin backend (`:5002`) and admin portal (`:5175`) |
| `npm run dev:all` | Run all 4 services concurrently |
| `npm run build` | Type-check and build all 4 apps (`server`, `client`, `admin-backend`, `admin-frontend`) |
| `npm run seed` | Seed categories, 18 documents, guides, and sample accounts |
| `npm test` | Run all security, multi-device, isolation, and admin-boundary tests (`server` + `admin-backend`) |

---

## Docker Deployment (Separated User + Admin + MinIO S3)

```bash
docker compose -f infrastructure/docker-compose.yml up --build
```
Starts isolated `mongo-user`, `mongo-admin`, `minio` (S3-compatible private bucket), `server` (`:5001`), `client` (`http://localhost:8080`), `admin-backend` (`:5002`), and `admin-frontend` (`http://localhost:8081`).

---

## Key Security & Privacy Controls (DPDP-Ready)

- **Data minimisation:** Registration never requests Aadhaar or PAN numbers.
- **Explicit privacy consent:** Timestamped consent captured at registration.
- **Token architecture:** Short-lived JWT access tokens kept strictly in memory (never `localStorage`) + rotating HTTP-only refresh-token cookies.
- **Upload security:** Strict MIME allow-list (`PDF`, `JPEG`, `PNG`), 10 MB cap, **magic-byte signature verification**, private storage outside the public web root, and short-lived signed download/preview URLs.
- **Ownership & RBAC:** Every vault, checklist, and notification operation checks `userId` ownership to prevent IDOR; admin endpoints enforce `role === 'admin'`.
- **Audit logging:** Auth, vault uploads/previews/downloads/deletes, account erasure, and admin updates are logged.
- **Right to erasure:** Users can permanently delete their account, checklist, reminders, and every privately stored file from **Settings & Privacy**.

---

## REST API Overview

- **Auth:** `POST /api/auth/{register,login,logout,refresh,forgot-password,reset-password}`
- **Users:** `GET /api/users/me`, `PUT /api/users/me`, `DELETE /api/users/me`, `GET /api/users/dashboard`
- **Directory:** `GET /api/documents/categories`, `GET /api/documents`, `GET /api/documents/:id`
- **Guides:** `GET /api/guides`, `GET /api/guides/:documentId`
- **Checklist:** `GET /api/checklist`, `POST /api/checklist`, `PATCH /api/checklist/:id`, `DELETE /api/checklist/:id`
- **Vault:** `GET /api/vault`, `POST /api/vault/upload`, `GET /api/vault/:id`, `GET /api/vault/:id/download`, `DELETE /api/vault/:id`
- **Recommendations:** `GET /api/recommendations`, `PATCH /api/recommendations/:id/dismiss`
- **Notifications:** `GET /api/notifications`, `POST /api/notifications`, `PATCH /api/notifications/:id/read`, `PATCH /api/notifications/read-all`, `DELETE /api/notifications/:id`
- **Admin:** `GET /api/admin/overview`, `GET/POST /api/admin/documents`, `PUT /api/admin/documents/:id`, `GET/POST /api/admin/guides`, `PUT /api/admin/guides/:id`

---

## Data Verification Note

Central statutory portal links (`uidai.gov.in`, `myaadhaar.uidai.gov.in`, `incometax.gov.in`, `voters.eci.gov.in`, `passportindia.gov.in`, `sarathi.parivahan.gov.in`, `crsorgi.gov.in`, `nfsa.gov.in`, `digilocker.gov.in`, `udyamregistration.gov.in`, `gst.gov.in`) reflect authoritative `.gov.in` sources as of December 2026. State-specific certificates (Marriage, Income, Community/Caste, Domicile, Transfer Certificate) are explicitly labelled where rules and fees vary by state or require verification on the issuing authority’s portal.
