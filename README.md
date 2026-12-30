# Jovix AI — Web AI Business Analytics

Platform analitik bisnis berbasis AI yang mengubah dokumen mentah (**PDF, CSV, Excel**) menjadi **Dashboard KPI interaktif** dan **Jovix Copilot** kontekstual secara otomatis, terverifikasi, dan deterministik.

---

## Fitur Utama

- **Autentikasi & Onboarding:** Registrasi/login via **Neon Auth** dengan isolasi data per user menggunakan *Row-Level Security (RLS)*.
- **Private Document Ingestion:** Unggah dokumen bisnis ke **Neon Object Storage** (S3-compatible private bucket `assets`) melalui *presigned URL* berbatas waktu.
- **AI Extraction & Deterministic Accounting:** Pipeline Python FastAPI + **Google Gemini** yang mengekstrak data multimodal, memvalidasi kutipan (*evidence gate*), dan menghitung metrik akuntansi secara deterministik.
- **Interactive KPI Dashboard:** Visualisasi ringkasan performa, metrik keuangan/operasional, dan riwayat analisis yang tersimpan di **Neon Serverless Postgres**.
- **Jovix Copilot:** Asisten AI stateful berbasis *Interactions API* yang menjawab pertanyaan bisnis langsung dari konteks data dashboard user.

---

## Arsitektur & Tech Stack

```text
Browser (Next.js 16) ──▶ Neon Auth & Neon Postgres (RLS)
         │
         ├──▶ Neon Object Storage (private bucket "assets")
         │
         └──▶ services/ai-engine (FastAPI + Gemini) ──▶ Callback API (/api/internal/ai/callback)
```

| Layer | Teknologi |
| --- | --- |
| **Web & API** | Next.js 16 (App Router), React 19, TypeScript 5, Tailwind CSS v4, Framer Motion |
| **AI Engine** | Python 3.11+, FastAPI, Uvicorn, `google-genai` (Gemini), `pypdf`, `pdfplumber`, `openpyxl` (`uv`) |
| **Database & Auth** | Neon Serverless Postgres (`@neondatabase/serverless`), Neon Auth (`@neon/auth`), Neon Realtime |
| **Storage & AI SDK** | Neon Object Storage (`@aws-sdk/client-s3`), Vercel AI SDK (`ai`), `@neon/ai-sdk-provider` |

---

## Struktur Proyek

```text
├── app/                   # Next.js App Router (landing, auth, onboarding, dashboard, API routes)
├── components/            # Komponen UI (navbar, onboarding, dashboard, copilot, landing sections)
├── lib/                   # Integrasi Neon (db, rls, auth, storage, realtime), onboarding, dashboard, copilot
├── db/migrations/         # Skema SQL & RLS migrations (001–005)
├── services/ai-engine/    # Microservice Python FastAPI untuk ekstraksi dokumen & Jovix Copilot
├── neon.ts                # Konfigurasi storage bucket privat ("assets")
└── render.yaml            # Konfigurasi deployment AI Engine (Docker / Render)
```

---

## Menjalankan Secara Lokal

### Prasyarat
- **Node.js** 20+ & **npm**
- **Python** 3.11+ & **[uv](https://docs.astral.sh/uv/)**
- Akun **Neon** (Postgres, Auth, Object Storage) dan **Google Gemini API Key**

### 1. Konfigurasi Environment
Salin template environment dan isi kredensial masing-masing:

```bash
cp .env.example .env
cp services/ai-engine/.env.example services/ai-engine/.env
```

> Pastikan `INTERNAL_API_SECRET` (minimal 32 karakter acak) bernilai sama di `.env` dan `services/ai-engine/.env`.

### 2. Migrasi Database
Jalankan file migrasi di `db/migrations/` secara berurutan (`001` hingga `005`) pada database Neon Postgres Anda.

### 3. Jalankan AI Engine (Port `8000`)

```bash
cd services/ai-engine
uv sync
uv run uvicorn app.main:app --reload --port 8000
```

### 4. Jalankan Web App (Port `3000`)

```bash
npm install
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000) di browser.

---

## Perintah Penting

| Area | Perintah | Fungsi |
| --- | --- | --- |
| **Web App** | `npm run dev` | Menjalankan dev server Next.js |
| **Web App** | `npm run build` | Production build Next.js |
| **Web App** | `npm run lint` | Menjalankan ESLint |
| **Web App** | `npx tsc --noEmit` | Pengecekan tipe TypeScript |
| **AI Engine** | `cd services/ai-engine && uv run pytest` | Menjalankan unit test AI Engine |

---

## Deployment

- **Web App (Next.js):** Deploy ke **Vercel** (atur seluruh environment variables dari `.env.example` dan arahkan `AI_ENGINE_URL` ke URL service AI Engine).
- **AI Engine (FastAPI):** Deploy menggunakan Docker melalui `render.yaml` di **Render** (atau container host lain) dengan health check endpoint `/health`.
