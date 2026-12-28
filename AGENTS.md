# AGENTS.md — Panduan Proyek `web_ai` (Jovix AI)

Dokumen ini adalah peta ringkas dan aturan khusus repositori `web_ai_business_analytics` (**Jovix AI**) sebagai acuan *Smart Grounding* bagi 5 agent global di `agents/`. Bekerjalah cepat, akurat, anti-halu, dan **cek secukupnya** tanpa proses build/lint berulang.

---

## 1. Gambaran Produk & Alur Inti

- **Produk:** **Jovix AI** — Web AI Business Analytics.
- **Alur Utama User:**
  1. User **login / register** menggunakan **Neon Auth** (`/sign-in`, `/sign-up`, `/api/auth/[...path]`).
  2. User mengunggah **data mentah** (PDF, CSV/Excel, atau format file bisnis lainnya) atau menginput data bisnis secara langsung.
  3. **AI Pipeline** (`services/ai-engine` Python FastAPI + Google GenAI / Gemini Multimodal & Interactions API, serta `Neon AI Gateway` + Vercel AI SDK `ai`) mengekstrak, memverifikasi bukti kutipan (*evidence gate*), menghitung derivasi akuntansi deterministik, dan mengubah data mentah menjadi **Dashboard KPI** interaktif beserta **Jovix Copilot** kontekstual.
  4. Data terstruktur, metrik KPI, dan riwayat dashboard disimpan di **Neon Serverless Postgres**, sedangkan file mentah tersimpan privat di **Neon Object Storage** (bucket `"assets"`).

---

## 2. Tech Stack & Struktur Proyek (Terverifikasi)

- **Stack Utama:** `next@16.4.6` (App Router, `cacheComponents: true`, `partialPrefetching: true`), `react@19.3.0`, `typescript@5` (`strict: true`, alias `@/*`), `tailwindcss@4.3.3` (`@tailwindcss/turbopack`). Package manager: **`npm`**.
- **Layanan Neon:** `@neondatabase/serverless` (raw SQL, belum ada ORM), `@neon/auth`, `@neon/ai-sdk-provider` + `ai@7`, `@neon/realtime`, `@aws-sdk/client-s3` + `files-sdk` (bucket `"assets"` `private` di `neon.ts`).
- **UI & Motion:** `@radix-ui/react-label`, `@radix-ui/react-slot`, `framer-motion`, `lucide-react`, `class-variance-authority`, `clsx`, `tailwind-merge` (`cn()` di `lib/utils.ts`).
- **Status Modul:** Web-only (belum ada modul mobile → `agents/mobile-app.md` otomatis **`SKIPPED`**). Belum ada unit/E2E test runner di `package.json`.
- **Peta Direktori Inti:**
  - `app/`: `layout.tsx`, `globals.css`, `page.tsx`, `(auth)/`, `onboarding/`, `dashboard/`, `api/auth/[...path]/`, `api/onboarding/`, `api/dashboard/`, `api/internal/ai/callback/`.
  - `components/`: `navbar/`, `ui/`, `onboarding/`, `dashboard/copilot/`, `product/`, `problem-solution/`, `how-it-works/`, `faq/`, `footer/`.
  - `lib/`: `neon/` (`db.ts`, `rls.ts`, `auth-server.ts`, `auth-client.ts`, `account-actions.ts`, `user-sync.ts`, `ai-jobs.ts`, `chat-store.ts`, `ai.ts`, `realtime.ts` *server-only*, `realtime-client.ts` *client-safe*, `storage.ts`, `index.ts` *server-only*), `onboarding/`, `dashboard/`, `copilot/`.
  - `services/ai-engine/`: Python FastAPI multimodal document extraction (`app/pipeline.py`, `app/accounting.py`, `app/parsers.py`, `app/security.py`) & stateful Interactions API Copilot (`app/copilot_service.py`, `app/copilot_tools.py`).
- **Design System Jovix (`app/globals.css`):**
  - Alabaster `#F7F5F0` (bg), Surface `#FFFFFF`, Sand `#EFECE6`, Charcoal `#18221E` (text), Forest Teal `#134E4A` / `#0F3F3C` (brand), Amber AI `#D97706` (accent), Terracotta `#C2410C`. Gaya visual bersih (*Swiss editorial precision*) & mobile-first.
- **Environment Variables:**
  - *Server secrets/config:* `DATABASE_URL`, `NEON_AUTH_BASE_URL`, `NEON_AUTH_COOKIE_SECRET`, `NEON_AUTH_JWKS_URL`, `GEMINI_API_KEY`, `AI_ENGINE_URL`, `INTERNAL_API_SECRET`, `NEON_AI_GATEWAY_BASE_URL`, `NEON_AI_GATEWAY_TOKEN`, `NEON_REALTIME_SECRET`, `AWS_ENDPOINT_URL_S3`, `AWS_REGION`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`.
  - *Public:* `NEXT_PUBLIC_NEON_REALTIME_URL`. *(Catatan: `.gitignore` memuat `.env*`; tambah `!.env.example` jika membuat template env.)*

---

## 3. Titik Rawan Khusus Repo Ini (Wajib Dipatuhi)

1. **Next.js 16 (`cacheComponents: true`):** Setiap Server Component yang membaca `cookies()`, `headers()`, `searchParams`, atau `auth.getSession()` **wajib** dibungkus `<Suspense>` (ikuti `app/(auth)/sign-in/page.tsx`). `params` & `searchParams` berupa `Promise` wajib di-`await`.
2. **Batas Server vs Client (`lib/neon/`):** Komponen `"use client"` **dilarang** mengimpor `@/lib/neon` atau `@/lib/neon/realtime` (berisi secret server). Gunakan hanya `@/lib/neon/auth-client`, `@/lib/neon/realtime-client`, atau Server Actions.
3. **Database & Anti-IDOR:** Selalu gunakan parameterized tagged-template `sql\`...\`` (`@neondatabase/serverless`), nol string concatenation. Dilarang mengubah tabel internal `neon_auth."user"`; buat tabel bisnis (file, dataset, KPI, dashboard) di schema `public` dengan `user_id` dan selalu verifikasi kepemilikan via `auth.getSession()` di server.
4. **Upload File & AI Pipeline:** Pertahankan bucket `"assets"` tetap `private` di `neon.ts`; validasi MIME (PDF/CSV/XLSX/dll.), ukuran file, dan isolasi prefix key per `userId` (anti *path traversal*); gunakan presigned URL berbatas waktu dan pasang timeout untuk panggilan AI Gateway.
5. **Asimetri Dev vs Build:** `npm run dev` memakai `@tailwindcss/turbopack`, sedangkan `npm run build` memakai `next build --webpack`.
6. **Keamanan Auth & Hydration:** Sanitasi `redirectTo` (hanya path relatif `/` tunggal, bukan `//`); hindari membaca `window`, `Date.now()`, atau `Math.random()` langsung di tubuh render SSR.

---

## 4. Aturan Kerja Cepat & Verifikasi Proporsional (Anti-Lama)

- **Targeted Read Only:** Baca hanya file yang berhubungan langsung dengan tugas. Jangan memindai seluruh folder proyek yang tidak terkait.
- **Direktori 5 Agent Global (`agents/`):**
  - `agents/architect.md` — Desain, kontrak API/skema DB, peta kepemilikan file (0% overlap). **0 cek build/lint/typecheck.**
  - `agents/backend.md` — `app/api/**`, `lib/neon/**` (server), skema SQL, AI & storage. **Cek cepat 1x:** `npx tsc --noEmit` + `npx eslint <file-diubah>`. *(Jangan jalankan `npm run build` berulang; build 1x hanya jika kerja mandiri pada perubahan struktural besar.)*
  - `agents/web-frontend.md` — `app/**` (UI), `components/**`, `lib/utils.ts`, `lib/neon/auth-client.ts`. **Cek cepat 1x:** `npx tsc --noEmit` + `npx eslint <file-diubah>`. *(Build 1x hanya jika kerja mandiri pada perubahan routing/SSR/config penting.)*
  - `agents/mobile-app.md` — Otomatis **`SKIPPED`** selama belum ada modul mobile di repo ini.
  - `agents/qa-reviewer.md` — Audit diff statis + **1x cek final proporsional:** `npx tsc --noEmit`, lint file berubah (atau `npm run lint`), dan **`npm run build` 1x saja** bila menyentuh kode produksi/SSR/routing/config *(lewati build untuk docs atau edit teks/styling trivial)*.
- **Batas Perbaikan Cepat:** Maksimal **2 iterasi** perbaikan untuk error yang sama — jika tetap gagal, berhenti dan eskalasikan akar masalah ke user (dilarang mengakali dengan `@ts-ignore`, `eslint-disable`, atau melonggarkan `tsconfig.json`/`eslint.config.mjs`).
- **Guardrails Keras:** Jangan commit `.env`/secret/PII, jangan push paksa ke `main`, jangan ubah bucket `neon.ts` ke `public_read`, prioritaskan library yang sudah ada di `package.json`, dan jangan hapus blok Next.js di bawah ini.

---

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
