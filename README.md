# EKATRA — Everything. Together. Simplified.

**EKATRA** is an independent, full-stack GovTech digital documentation assistant built for Indian citizens. It helps citizens discover essential government documents, follow step-by-step official application guides with authoritative `.gov.in` links, track a lifetime documentation checklist, receive rule-based recommendations and reminders, and manage personal copies in a private document vault.

> **Disclaimer:** EKATRA is an independent documentation assistant — it is **not** a government portal, does **not** issue government documents, and never marks manually uploaded documents as government-verified.

---

## Architecture & Stack

- **Frontend (`client/`):** React 19, Vite, TypeScript, Tailwind CSS v4, React Router, TanStack Query, React Hook Form + Zod, Lucide React
- **Backend (`server/`):** Node.js, Express, TypeScript, Mongoose, Zod, bcryptjs, JWT + HTTP-only rotating refresh cookies, Helmet, rate limiting, Multer with magic-byte verification
- **Database:** MongoDB (supports standard `MONGODB_URI` / Atlas, plus zero-config `mongodb-memory-server` fallback in local development when `mongod` is not installed)
- **Private Storage:** Pluggable driver supporting **AWS S3 / S3-compatible private buckets** (`STORAGE_DRIVER=s3` with presigned URLs) and **isolated local private storage** (`STORAGE_DRIVER=local` with HMAC-SHA256 short-lived signed download tokens)
- **AI-Ready Recommendation Layer:** Rule-based engine isolated behind `server/src/services/recommendationEngine.ts` so a future FastAPI/OCR/LLM service can be plugged in without breaking API contracts.

---

## Quick Start (Local Development)

### 1. Install dependencies
```bash
npm run install:all
```

### 2. Optional environment configuration
Copy the example environment files (defaults work out of the box in development using automatic MongoDB Memory Server + local private storage):
```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

### 3. Run both backend and frontend
```bash
npm run dev
```
- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5001/api`
- On first startup with an empty database, EKATRA automatically seeds **9 categories**, **18 Indian government documents & application guides**, and two demo accounts.

### Seeded Preview Accounts (development only)
| Role | Email | Password |
| --- | --- | --- |
| Citizen | `arjun.mehta@example.com` | `ChangeMe@Demo123` |
| Admin | `admin@ekatra.local` | `ChangeMe@Admin123` |

To run the seed script manually against an external MongoDB instance:
```bash
npm run seed
```

---

## Commands

| Command | Description |
| --- | --- |
| `npm run dev` | Run backend (`:5000`) and frontend (`:5173`) concurrently |
| `npm run build` | Type-check and build both server and client for production |
| `npm run seed` | Seed categories, 18 documents, guides, and sample accounts |
| `npm test` | Run backend API, RBAC, upload magic-byte & IDOR security tests |

---

## Docker Deployment

```bash
docker compose up --build
```
Starts `mongo:7`, `server` (`:5000`), and `client` served via Nginx (`http://localhost:8080`).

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
