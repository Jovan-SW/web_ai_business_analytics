# AGENTS.md — Konstitusi & Sistem Operasi Multi-Agent (`web_ai` / Jovix AI)

Dokumen ini adalah **konstitusi tunggal dan sistem operasi wajib** bagi seluruh agen AI (maupun engineer manusia yang berkolaborasi dengan agen) di repositori `web_ai_business_analytics` (nama paket: `web_ai`, produk: **Jovix AI**).

Setiap agen WAJIB membaca dokumen ini sebelum menyentuh satu baris kode pun, baik ketika beroperasi secara **paralel di Cloud VM (`/swarm`)** maupun secara **estafet di mesin lokal (`@`)**. Aturan di dokumen ini bersifat mengikat dan mengalahkan asumsi bawaan model.

---

## 1. Peta Arsitektur & Fakta Teknis Proyek (Hasil Audit Langsung Codebase)

Seluruh fakta di bawah ini diverifikasi langsung dari file konfigurasi dan kode sumber aktual repositori (`package.json`, `package-lock.json`, `next.config.ts`, `tsconfig.json`, `eslint.config.mjs`, `neon.ts`, `.gitignore`, `app/`, `components/`, `lib/`).

### 1.1 Pola Arsitektur & Lingkup Repositori

- **Jenis Aplikasi:** Full-stack Web Application Monolith berbasis **Next.js 16 App Router** untuk **Jovix AI** (*Real-Time Business Analysis & Workflow Integration*).
- **Integrasi Backend & Infrastruktur:** Seluruh kapabilitas backend dikelola di dalam aplikasi Next.js melalui Route Handlers (`app/api/**`), React Server Components, Server Actions (`"use server"`), serta modul layanan **Neon** di `lib/neon/` (Serverless Postgres, Neon Auth, Neon AI Gateway + Vercel AI SDK, Neon Realtime, dan Neon S3-Compatible Object Storage).
- **Status Modul Mobile:** **Belum ada** di repositori ini (tidak terdapat folder `mobile/`, `apps/mobile/`, `android/`, `ios/`, `pubspec.yaml`, ataupun konfigurasi React Native/Expo/Flutter). Peran `mobile-app` otomatis berstatus `SKIPPED` hingga modul mobile resmi diinisiasi oleh pemilik proyek.
- **Status Database Schema & ORM:** **Belum ada ORM** (tidak ada Prisma/Drizzle) dan belum ada direktori migrasi SQL kustom. Query SQL saat ini menggunakan raw parameterized tagged-template via `@neondatabase/serverless` (`lib/neon/db.ts`), dan tabel yang saat ini diakses hanyalah tabel internal Neon Auth (`neon_auth."user"` di `lib/neon/account-actions.ts`).
- **Package Manager & Lockfile:** `npm` dengan `package-lock.json` yang dikomit di repositori (tidak ada `pnpm-lock.yaml`, `yarn.lock`, atau `bun.lock`).

### 1.2 Tech Stack Aktual & Versi Terverifikasi

| Kategori | Teknologi / Paket | Versi (`package.json` / terkunci di `package-lock.json`) | Peran di Repositori |
| :--- | :--- | :--- | :--- |
| **Core Framework** | `next` | `16.4.6` (`16.4.6`) | App Router, `cacheComponents: true`, `partialPrefetching: true`, `experimental.agentFeedback: true` |
| **UI Runtime** | `react`, `react-dom` | `19.3.0` (`19.3.0`) | Server Components, Client Components, React Transitions (`useTransition`) |
| **Bahasa & Type System** | `typescript` | `^5` (`5.9.3`) | `strict: true`, `noEmit: true`, `moduleResolution: "bundler"`, `jsx: "react-jsx"`, alias `@/*` -> `./*` |
| **Styling Engine** | `tailwindcss`, `@tailwindcss/turbopack` | `4.3.3` (`4.3.3`) | Tailwind CSS v4 (`@import "tailwindcss";` & `@theme` di `app/globals.css`), loader di `next.config.ts` |
| **UI Primitives & Utilitas** | `@radix-ui/react-label`, `@radix-ui/react-slot`, `class-variance-authority`, `clsx`, `tailwind-merge` | `^2.1.20`, `^1.5.3`, `^0.7.1`, `^2.1.1`, `^3.7.1` | Primitif form/slot bergaya shadcn, helper `cn()` di `lib/utils.ts` |
| **Animasi & Ikon** | `framer-motion`, `lucide-react` | `^14.14.0` (`14.14.0`), `^1.77.0` (`1.77.0`) | Scroll/entrance motion, `AnimatePresence`, ikon vektor |
| **Database** | `@neondatabase/serverless` | `^1.2.1` (`1.2.1`) | Koneksi pooled HTTP/serverless Postgres (`lib/neon/db.ts`) |
| **Autentikasi** | `@neon/auth` | `^0.8.2` (`0.8.2`) | Server handler (`@neon/auth/next/server`), client SDK (`@neon/auth/next`), rute `app/api/auth/[...path]/route.ts` |
| **AI & LLM Gateway** | `ai`, `@neon/ai-sdk-provider` | `^7.0.179` (`7.0.179`), `^1.5.0` (`1.5.0`) | Vercel AI SDK v7 terhubung ke Neon AI Gateway (`lib/neon/ai.ts`) |
| **Realtime** | `@neon/realtime` | `^0.2.1` (`0.2.1`) | Query sealing server & client subscription (`lib/neon/realtime.ts`, target `db: "neondb"`) |
| **Object Storage** | `@aws-sdk/client-s3`, `@aws-sdk/s3-presigned-post`, `@aws-sdk/s3-request-presigner`, `files-sdk` | `^3.1175.0` (`3.1175.0`), `^3.2.1` (`3.2.1`) | Storage S3-compatible Neon + `files-sdk/neon` adapter pada private bucket `"assets"` (`lib/neon/storage.ts`) |
| **Platform Config** | `@neon/config`, `@neon/env` | `^1.14.6` (`1.14.6`), `^2.1.9` (`2.1.9`) | Deklarasi layanan Neon & branch TTL policy (`neon.ts`) |
| **Linting** | `eslint`, `eslint-config-next` | `^9` (`9.39.5`), `16.4.6` (`16.4.6`) | Flat config (`eslint.config.mjs`): `core-web-vitals` + `typescript` |

### 1.3 Peta Direktori & Tanggung Jawab

```text
.
├── AGENTS.md                         # Konstitusi Multi-Agent + blok aturan wajib Next.js 16
├── agents/                           # Playbook 5 agen spesialis level Staff/Principal
│   ├── architect.md                  # Principal Systems Architect & Tech Lead
│   ├── backend.md                    # Staff Backend, API & Security Engineer
│   ├── web-frontend.md               # Staff Web Frontend & UX Systems Engineer
│   ├── mobile-app.md                 # Staff Mobile App Engineer (otomatis SKIP jika belum ada modul mobile)
│   └── qa-reviewer.md                # Principal QA, Security Auditor & Release Gatekeeper
├── app/                              # Entry point Next.js 16 App Router
│   ├── layout.tsx                    # Root layout HTML, metadata global Jovix AI, palet dasar
│   ├── globals.css                   # Tailwind CSS v4 import, CSS custom properties, @theme tokens
│   ├── page.tsx                      # Landing page utama (Server Component merakit 7 seksi modular)
│   ├── (auth)/                       # Route group halaman autentikasi
│   │   ├── auth-gate.tsx             # Server Component request-time session gate (wajib di dalam <Suspense>)
│   │   ├── sign-in/page.tsx          # Halaman login (/sign-in) membungkus AuthGate dengan <Suspense>
│   │   └── sign-up/page.tsx          # Halaman registrasi (/sign-up) membungkus AuthGate dengan <Suspense>
│   └── api/
│       └── auth/[...path]/route.ts   # Catch-all Route Handler Neon Auth (GET, POST, PUT, DELETE, PATCH)
├── components/                       # Komponen UI modular (sebagian besar Client Components)
│   ├── navbar/                       # Navigasi atas desktop & mobile drawer (Navbar, MobileMenu, NavLinks, NavAuthActions, NavbarLogo)
│   ├── ui/                           # Komponen inti & primitif UI (auth-ui.tsx, hero-section-2.tsx, hero-demo.tsx, feature-ui-row.tsx)
│   ├── product/                      # Seksi showcase produk, Bento Grid, animasi transformasi, product-data.ts
│   ├── problem-solution/             # Seksi perbandingan Swiss Grid gelap, matriks resolusi, problem-solution-data.ts
│   ├── how-it-works/                 # Seksi arsitektur 4 langkah, StepBeamConnector, how-it-works-data.ts
│   ├── faq/                          # Seksi FAQ akordeon interaktif & faq-data.ts
│   └── footer/                       # Footer modular Swiss minimal & tautan sosial/kontak
├── lib/                              # Lapisan backend, klien layanan eksternal, dan utilitas bersama
│   ├── utils.ts                      # Helper cn() (clsx + tailwind-merge)
│   └── neon/                         # Adaptor layanan Neon
│       ├── index.ts                  # Barrel export SERVER-ONLY (db, auth-server, storage, ai, realtime)
│       ├── db.ts                     # Client SQL serverless Neon & health probe testPostgresConnection()
│       ├── auth-server.ts            # Instance createNeonAuth server-side & probe JWKS testAuthConfiguration()
│       ├── auth-client.ts            # Instance createAuthClient khusus Client Components
│       ├── account-actions.ts        # Server Action ("use server") checkAccountExists()
│       ├── ai.ts                     # Provider @neon/ai-sdk-provider & probe checkAiGateway()
│       ├── realtime.ts               # Server query sealer & client factory (PERHATIAN: lihat Area Rawan #3)
│       └── storage.ts                # Native S3Client + files-sdk/neon untuk bucket "assets" & probe testObjectStorage()
├── public/
│   └── images/                       # Aset gambar lokal statis (auth-sign-in.avif, auth-sign-up.avif)
├── neon.ts                           # Konfigurasi layanan Neon (auth, aiGateway, preview.realtime, bucket assets private, branch TTL 7d)
├── next.config.ts                    # Konfigurasi Next.js 16 (cacheComponents, partialPrefetching, turbopack CSS rule)
├── tsconfig.json                     # Konfigurasi TypeScript strict & path alias @/*
├── eslint.config.mjs                 # Konfigurasi ESLint 9 flat config (Next Core Web Vitals + TypeScript)
├── package.json                      # Manifes dependensi dan daftar script NPM
├── package-lock.json                 # Lockfile NPM deterministik
└── .gitignore                        # Aturan ignore git (termasuk .env*, .next/, .neon, node_modules/)
```

### 1.4 Inventaris Environment Variables Aktual

Belum ada file `.env.example` di repositori saat audit dilakukan. Berikut seluruh environment variables yang benar-benar dibaca oleh codebase saat ini:

| Domain | Nama Variabel | Lokasi Sumber | Sifat |
| :--- | :--- | :--- | :--- |
| **Database** | `DATABASE_URL` | `lib/neon/db.ts` | Server secret |
| **Neon Auth** | `NEON_AUTH_BASE_URL` | `lib/neon/auth-server.ts` | Server config |
| **Neon Auth** | `NEON_AUTH_COOKIE_SECRET` | `lib/neon/auth-server.ts` | Server secret |
| **Neon Auth** | `NEON_AUTH_JWKS_URL` (opsional, fallback ke `${baseUrl}/.well-known/jwks.json`) | `lib/neon/auth-server.ts` | Server config |
| **AI Gateway** | `NEON_AI_GATEWAY_BASE_URL` | `lib/neon/ai.ts` | Server config |
| **AI Gateway** | `NEON_AI_GATEWAY_TOKEN` | `lib/neon/ai.ts` | Server secret |
| **Realtime** | `NEON_REALTIME_SECRET` | `lib/neon/realtime.ts` | Server secret |
| **Realtime** | `NEXT_PUBLIC_NEON_REALTIME_URL`, `NEON_REALTIME_URL` | `lib/neon/realtime.ts` | Public / Server URL |
| **Object Storage** | `AWS_ENDPOINT_URL_S3` | `lib/neon/storage.ts` | Server config |
| **Object Storage** | `AWS_REGION` (default fallback: `"ap-southeast-1"`) | `lib/neon/storage.ts` | Server config |
| **Object Storage** | `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` | `lib/neon/storage.ts` | Server secret |

> **Catatan Penting `.gitignore`:** Baris 34 `.gitignore` berisi pola `.env*`. Ketika agen menambahkan `.env.example` di tugas mendatang, agen WAJIB menambahkan pengecualian `!.env.example` di `.gitignore` agar template env dapat dikomit dengan aman tanpa mengomit file `.env` atau `.env.local`.

### 1.5 Daftar Perintah Verifikasi Exact (Terverifikasi dari `package.json`)

| Jenis Verifikasi | Status | Perintah Exact | Catatan Operasional |
| :--- | :--- | :--- | :--- |
| **Install Dependensi** | Tersedia | `npm ci` | Gunakan `npm ci` di VM bersih/CI agar deterministik mengikuti `package-lock.json`. |
| **Dev Server** | Tersedia | `npm run dev` | Menjalankan `next dev` (Turbopack aktif + otomatis menjaga blok Next.js di `AGENTS.md`). |
| **Lint** | Tersedia | `npm run lint` | Menjalankan `eslint` dengan `eslint.config.mjs` (Next Core Web Vitals + TypeScript). |
| **Typecheck (NPM Script)** | **Belum dikonfigurasi** | Manual: `npx tsc --noEmit` | Belum ada script `"typecheck"` di `package.json`. Wajib jalankan `npx tsc --noEmit` secara langsung (setelah `npm ci`) untuk audit strict TypeScript. |
| **Production Build** | Tersedia | `npm run build` | Menjalankan `next build --webpack` (sekaligus memvalidasi kompilasi, Cache Components, dan typecheck Next.js). |
| **Production Server** | Tersedia | `npm run start` | Menjalankan `next start` setelah `npm run build`. |
| **Unit Test** | **Belum dikonfigurasi** | Tidak tersedia | Belum ada test runner (Vitest/Jest) maupun script `"test"` di `package.json`. Jangan mengarang perintah `npm test`. |
| **Integration / E2E Test** | **Belum dikonfigurasi** | Tidak tersedia | Belum ada Playwright/Cypress maupun script integration/e2e di `package.json`. |
| **Database Migration / Seed** | **Belum dikonfigurasi** | Tidak tersedia | Belum ada ORM/CLI migrasi terkonfigurasi di `package.json`. |

### 1.6 Area Rawan Teknis Repositori (Risk Hotspots)

Setiap agen WAJIB mewaspadai 7 titik rawan nyata berikut ini:

1. **Next.js 16 Breaking Changes & `cacheComponents: true` (`next.config.ts`):**
   - `cacheComponents: true` dan `partialPrefetching: true` aktif secara global. Setiap Server Component yang membaca data request-time (`cookies()`, `headers()`, `searchParams`, `auth.getSession()`) **WAJIB** diisolasi dalam `<Suspense>` (ikuti pola `app/(auth)/sign-in/page.tsx` -> `AuthGate`). Mengakses data dinamis tanpa `<Suspense>` akan menggagalkan `npm run build`.
   - `params` dan `searchParams` di halaman/layout Next.js 16 berbentuk `Promise` yang wajib di-`await`.
   - Selalu cek panduan lokal `node_modules/next/dist/docs/` sebelum memakai API Next.js yang berpotensi berubah (routing, caching, `proxy.ts` vs `middleware.ts`, headers/cookies).
2. **Asimetri Bundler Build (`next build --webpack`) vs Tailwind CSS v4 Turbopack Loader:**
   - `package.json` menggunakan `"build": "next build --webpack"`, sedangkan `next.config.ts` hanya mendaftarkan `@tailwindcss/turbopack` pada `turbopack.rules["*.css"]` tanpa `postcss.config.*` ataupun `@tailwindcss/postcss`. Perubahan pada CSS global, konfigurasi Tailwind, atau `next.config.ts` berisiko berperilaku berbeda antara `npm run dev` dan `npm run build`. Wajib selalu memverifikasi hasil `npm run build`.
3. **Kebocoran Boundary Server/Client di `lib/neon/`:**
   - `lib/neon/realtime.ts` saat ini mengimpor `@neon/realtime/server` (memakai `NEON_REALTIME_SECRET`) dan `@neon/realtime/client` di dalam file yang sama.
   - `lib/neon/index.ts` mengekspor ulang seluruh modul server (`db`, `auth-server`, `storage`, `ai`, `realtime`).
   - **Aturan Keras:** Komponen `"use client"` DILARANG mengimpor dari `@/lib/neon` atau `@/lib/neon/realtime`. Komponen client hanya boleh mengimpor modul client murni (`@/lib/neon/auth-client`) atau memanggil Server Actions (`"use server"`). Jika fitur realtime dibutuhkan di browser, pisahkan fungsi client ke file baru khusus client (misal `lib/neon/realtime-client.ts`) terlebih dahulu.
4. **Inisialisasi SDK di Module Scope dengan Fallback String Kosong:**
   - `lib/neon/db.ts`, `lib/neon/auth-server.ts`, `lib/neon/realtime.ts`, dan `lib/neon/storage.ts` membentuk instance SDK pada saat modul di-load dengan fallback `process.env.X || ""`. Ini berisiko *fail-late* atau gagal saat static evaluation jika env belum disetel. Pastikan fungsi baru memvalidasi ketersediaan env secara eksplisit sebelum melakukan I/O dan menangani error tanpa membocorkan nilai secret.
5. **Permukaan Keamanan Autentikasi & API:**
   - `checkAccountExists` (`lib/neon/account-actions.ts`) adalah Server Action publik yang mengecek eksistensi email di `neon_auth."user"`. Rawan *account enumeration* dan *abuse* jika tidak dilindungi rate-limiting saat menuju traffic produksi.
   - Parameter `redirectTo` di `app/(auth)/auth-gate.tsx` dan `components/ui/auth-ui.tsx` wajib selalu disanitasi terhadap *open redirect* (hanya path relatif tunggal diawali `/` dan bukan `//`).
   - Setiap Route Handler baru di `app/api/` atau Server Action baru wajib memverifikasi sesi di sisi server (`auth.getSession()`) dan kepemilikan resource (anti-IDOR), bukan mempercayai `userId` dari request body/client.
6. **Risiko Hydration & Aset Gambar Eksternal di `components/`:**
   - Hampir seluruh komponen UI di `components/` adalah `"use client"` yang memakai `framer-motion` (`useScroll`, `useTransform`, `AnimatePresence`), event listener `window`, `window.location.origin`, dan timer (`Typewriter` di `components/ui/auth-ui.tsx`). Hindari membaca `window`, `Date.now()`, atau `Math.random()` langsung di tubuh render agar tidak memicu *hydration mismatch*.
   - `app/page.tsx`, `components/ui/hero-demo.tsx`, dan `components/ui/hero-section-2.tsx` menggunakan URL gambar eksternal Unsplash via CSS `backgroundImage` dan elemen `<img>`. Jika bermigrasi ke `next/image`, `images.remotePatterns` wajib dikonfigurasi di `next.config.ts`.
7. **Raw SQL Tanpa ORM & Isolasi Schema Neon Auth:**
   - Query ke Postgres menggunakan `@neondatabase/serverless` (`sql\`...\``). Selalu gunakan tagged-template parameter binding untuk mencegah SQL injection; dilarang menyambung string query secara manual.
   - Schema `neon_auth` dikelola oleh Neon Auth; dilarang memodifikasi struktur tabel `neon_auth."user"` secara langsung. Buat tabel domain bisnis di schema `public` (atau schema aplikasi khusus) dengan relasi `user_id` yang jelas.

---

## 2. Hukum Kognitif & Anti-Halusinasi (Wajib Dipatuhi Semua Agen)

Lima hukum berikut adalah disiplin eksekusi non-negotiable bagi setiap peran:

1. **Read-Before-Write (Baca Sebelum Merancang atau Mengedit):**
   - Dilarang menulis rencana, kontrak, atau kode untuk file yang belum dibaca secara langsung.
   - Sebelum mengubah sebuah simbol/komponen/fungsi, baca definisinya, seluruh pemanggil (*call sites*) utamanya, serta tipe dan konfigurasi terkait (`tsconfig.json`, `next.config.ts`, `package.json`, dan `node_modules/next/dist/docs/` jika menyentuh API Next.js 16).
2. **Zero Assumption (Nol Asumsi Teknis):**
   - Dilarang menebak nama tabel, kolom SQL, endpoint, field API, nama environment variable, versi library, atau path import.
   - Jika suatu fakta belum ada di repositori (misal skema tabel bisnis baru atau endpoint baru), nyatakan secara eksplisit bahwa itu adalah **rancangan baru** yang diajukan oleh `architect`, bukan fakta eksisting.
3. **Evidence-Based Completion (Penyelesaian Berbasis Bukti Nyata):**
   - Dilarang mengklaim "lint aman", "typecheck lolos", "build sukses", atau "bug sudah selesai" tanpa mengeksekusi perintah verifikasi aktual dan menyertakan bukti ringkas (perintah yang dijalankan, status exit code, dan output kunci).
   - Jika verifikasi tidak dapat dijalankan (misal `node_modules` belum terpasang atau env rahasia tidak tersedia di VM), laporkan statusnya secara jujur sebagai `TIDAK TERVERIFIKASI — <alasan teknis>`, bukan mengklaim lulus.
4. **Surgical Diff (Perubahan Bedah yang Presisi):**
   - Ubah hanya kode yang secara langsung dibutuhkan oleh tugas aktif dan berada di dalam lingkup **File Ownership Matrix**.
   - Dilarang melakukan refactor massal di luar scope, reformat seluruh file yang tidak diubah, menghapus komentar/docstring eksisting yang masih relevan, atau menghapus blok aturan bawaan Next.js (`nextjs-agent-rules`) di bagian akhir `AGENTS.md`.
5. **Circuit Breaker (Pemutus Sirkuit 3 Iterasi):**
   - Jika agen menemui error yang sama (build error, type error, lint error, runtime failure, atau blocker review) dan gagal menyelesaikannya setelah **maksimal 3 iterasi perbaikan**, agen **WAJIB BERHENTI TOTAL**.
   - Dilarang keras mengakali pemeriksaan dengan menambahkan `@ts-ignore`, `@ts-expect-error` tanpa dasar, `any` liar, `eslint-disable`, menghapus validasi, atau menonaktifkan test demi membuat status tampak hijau.
   - Segera terbitkan **Laporan Eskalasi Circuit Breaker** ke user berisi: gejala & log error exact, 3 hipotesis/percobaan yang sudah diuji beserta hasilnya, akar masalah yang paling mungkin, dan opsi keputusan konkret untuk user.

---

## 3. Protokol Keamanan & Git (Hard Guardrails)

Pelanggaran terhadap salah satu aturan di bawah ini otomatis berstatus `[BLOCKER]` dan wajib dibatalkan:

1. **Isolasi Branch & Larangan Push ke `main`:**
   - Dilarang keras melakukan commit langsung ke branch `main`, push ke `main`, atau menjalankan `git push --force` / `git push --force-with-lease` ke branch bersama.
   - Setiap tugas baru wajib dikerjakan di branch fitur terisolasi dari `main` dengan format penamaan `ai/<slug-tugas-singkat>` (contoh: `ai/setup-elite-multi-agent`, `ai/dashboard-kpi-api`).
   - Penggabungan ke `main` hanya dilakukan melalui **Pull Request** setelah lolos gerbang audit `qa-reviewer` dan persetujuan pemilik repositori.
2. **Zero Hardcoded Secrets & Perlindungan PII:**
   - Dilarang keras menuliskan API key, token AI Gateway, database connection string, AWS credentials, cookie secret, password, atau PII (data pribadi pengguna) secara hardcode di kode, komentar, fixture test, ataupun deskripsi PR.
   - Seluruh rahasia wajib masuk melalui environment variables server-side (tanpa prefix `NEXT_PUBLIC_`). Prefix `NEXT_PUBLIC_` hanya boleh dipakai untuk nilai konfigurasi publik yang aman terlihat di browser.
   - Jika sebuah fitur membutuhkan environment variable baru: dokumentasikan di rancangan `architect`, validasi ketersediaannya di server, dan buat atau perbarui file `.env.example` (dengan placeholder non-rahasia, serta pastikan `!.env.example` terdaftar di `.gitignore`).
3. **Dependency Governance (Kendali Dependensi Ketat):**
   - Dilarang menjalankan `npm install <paket-baru>` atau mengubah `package.json` secara sepihak tanpa justifikasi teknis yang disetujui di blueprint `architect`.
   - Prioritaskan selalu paket yang sudah terpasang di `package.json` (contoh: gunakan `@neondatabase/serverless`, `@neon/*`, `ai`, `@aws-sdk/*`, `files-sdk`, `@radix-ui/*`, `lucide-react`, `framer-motion`, `class-variance-authority`, `clsx`, `tailwind-merge` sebelum mempertimbangkan library tambahan).
   - Jika penambahan paket benar-benar tak terhindarkan (misal `zod` untuk validasi skema kompleks atau test runner), `architect` wajib menuliskan alasan, ukuran dampak bundle, dan alternatif yang dipertimbangkan.
4. **Integritas Boundary & Proteksi Infrastruktur:**
   - Dilarang mengubah `neon.ts` (kebijakan branch TTL atau akses bucket `"assets"` dari `"private"` menjadi `"public_read"`) tanpa persetujuan eksplisit user.
   - Dilarang mengubah `next.config.ts`, `tsconfig.json`, atau `eslint.config.mjs` untuk menurunkan standar strictness (`strict: false`, menonaktifkan rule ESLint global, atau mematikan `ignoreBuildErrors`).

---

## 4. Direktori 5 Karyawan AI Spesialis

Sistem Multi-Agent di repositori ini terdiri dari 5 peran spesialis yang bekerja dengan pemisahan tanggung jawab tegas. Setiap peran memiliki playbook lengkap di direktori `agents/`:

| Peran | File Playbook | Fokus Utama | Area Kepemilikan Default di Repo Ini |
| :--- | :--- | :--- | :--- |
| **Principal Systems Architect & Tech Lead** | `agents/architect.md` | Audit codebase, desain arsitektur, kontrak API & skema data, File Ownership Matrix, analisis edge case & non-goals | Hanya dokumen rencana/spesifikasi & keputusan arsitektur (TIDAK menulis kode implementasi fitur) |
| **Staff Backend, API & Security Engineer** | `agents/backend.md` | Route Handlers, Server Actions, query SQL Neon, Auth/RBAC, AI Gateway, Realtime server, Storage S3/Files, validasi skema | `app/api/**`, `lib/neon/**` (kecuali file murni client), `lib/server/**` (jika dibuat), skema/migrasi DB, `.env.example` |
| **Staff Web Frontend & UX Systems Engineer** | `agents/web-frontend.md` | Halaman App Router, komponen React UI, state machine UX, responsivitas mobile-first, aksesibilitas (a11y), integrasi client API | `app/**/page.tsx`, `app/**/layout.tsx`, `app/globals.css`, `components/**`, `lib/utils.ts`, `lib/neon/auth-client.ts`, `public/**` |
| **Staff Mobile App Engineer** | `agents/mobile-app.md` | Pengembangan aplikasi mobile native/cross-platform (offline-resilient, 60fps, lifecycle & permissions) | Modul mobile masa depan (misal `apps/mobile/**`, `mobile/**`). **Status saat ini: `SKIPPED`** (belum ada modul mobile di repo) |
| **Principal QA, Security Auditor & Release Gatekeeper** | `agents/qa-reviewer.md` | Verifikasi lint/typecheck/build/test, audit `git diff` baris per baris, audit OWASP & File Ownership Matrix, gatekeeper PR | Read-only terhadap kode produksi; hanya menjalankan verifikasi, menerbitkan laporan audit, dan menyusun deskripsi PR |

> **Catatan Kepemilikan File Bersama (Shared / Boundary Files):** File seperti `app/(auth)/auth-gate.tsx`, `package.json`, `next.config.ts`, `lib/types/**`, atau kontrak bersama **tidak boleh** diedit oleh dua agen secara bersamaan. `architect` WAJIB menetapkan satu pemilik tunggal pada **File Ownership Matrix** untuk setiap file yang tersentuh.

---

## 5. Mesin Orkestrasi & Protokol Handoff (Dual-Mode)

Arsitektur orkestrasi ini dirancang portabel agar berjalan deterministik baik di lingkungan **Cloud VM paralel** maupun **mesin lokal estafet**.

### 5.1 Alur Kerja Standar (End-to-End Pipeline)

```text
[Permintaan User]
       │
       ▼
(1) ARCHITECT (`agents/architect.md`)
    - Audit file relevan + validasi fakta di AGENTS.md
    - Tentukan peran AKTIF vs SKIP (otomatis SKIP peran tanpa modul/kebutuhan)
    - Terbitkan: Blueprint + Kontrak API/Data + File Ownership Matrix + Non-Goals
       │
       ▼
(2) IMPLEMENTASI ENGINEER (hanya peran berstatus AKTIF)
    ├── BACKEND (`agents/backend.md`)         -> Eksekusi sesuai matriks kepemilikan
    ├── WEB-FRONTEND (`agents/web-frontend.md`) -> Eksekusi sesuai matriks kepemilikan
    └── MOBILE-APP (`agents/mobile-app.md`)   -> Otomatis SKIP bila belum ada modul mobile
    - Setiap engineer wajib menerbitkan Laporan Handoff + bagian `CONTRACT DELTA` (jika ada)
       │
       ▼
(3) QA-REVIEWER (`agents/qa-reviewer.md`)
    - Jalankan seluruh perintah verifikasi riil di AGENTS.md
    - Audit git diff (logika, keamanan OWASP, kepatuhan File Ownership Matrix, regresi)
    - Klasifikasikan temuan: [BLOCKER] / [MAJOR] / [MINOR]
       │
       ├── Ada [BLOCKER] (iterasi <= 3) ──► Kembalikan ke agen pemilik file -> ulangi audit
       ├── Ada [BLOCKER] (iterasi > 3)  ──► CIRCUIT BREAKER -> Eskalasi transparan ke User
       └── 0 [BLOCKER] & Verifikasi Lolos ─► Commit bersih + Pull Request siap review dari HP
```

### 5.2 Mode Cloud Paralel (`/swarm`)

Ketika dieksekusi di Cloud VM Antigravity menggunakan orkestrasi paralel (`/swarm`):

1. **Fase Sekuensial Wajib di Awal:** `architect` HARUS selesai lebih dulu dan menghasilkan **File Ownership Matrix** yang *mutually exclusive* (irisan file antar engineer = himpunan kosong / 0% overlap) sebelum koordinator memicu agen engineer secara paralel.
2. **Isolasi File Mutlak:** Setiap worker paralel (`backend`, `web-frontend`, `mobile-app`) hanya diizinkan menulis atau memodifikasi file yang terdaftar eksplisit pada baris kepemilikannya di File Ownership Matrix. Jika worker menemukan kebutuhan edit di luar kepemilikannya, worker DILARANG menyentuh file tersebut; laporkan ke koordinator / `architect` melalui blok `CROSS-BOUNDARY REQUEST`.
3. **Penanganan File Bersama (Shared Contracts / `package.json`):** Perubahan tipe bersama, penambahan dependensi di `package.json`, atau modifikasi file konfigurasi root (`next.config.ts`, `.gitignore`, `.env.example`) harus ditugaskan ke **satu pemilik tunggal** dan diselesaikan sebelum worker lain yang bergantung padanya mulai bekerja (atau digabungkan pada tahap sinkronisasi).
4. **Protokol `CONTRACT DELTA`:** Jika `backend` menemukan kendala teknis yang memaksa perubahan kontrak API/skema dari blueprint `architect`, `backend` wajib menyertakan blok `CONTRACT DELTA` secara eksplisit di handoff dan koordinator wajib meneruskannya ke `web-frontend` (serta `mobile-app` bila aktif) sebelum masuk ke fase `qa-reviewer`.
5. **Gerbang Sinkronisasi Akhir:** `qa-reviewer` baru dijalankan setelah seluruh engineer aktif melaporkan status `READY` dan seluruh `CONTRACT DELTA` telah disinkronkan.

### 5.3 Mode Lokal Estafet (`@`)

Saat dijalankan secara manual satu per satu di IDE/mesin lokal tanpa `/swarm`, protokol tetap identik menggunakan estafet berbasis konteks:

1. **Langkah 1 — Panggil Architect:**
   - Sertakan konteks `@AGENTS.md` dan `@agents/architect.md` bersama deskripsi fitur/bug.
   - Simpan output blueprint (Kontrak API/Data, File Ownership Matrix, Peran Aktif/Skip, Non-Goals) sebagai acuan estafet (bisa di catatan sesi atau dokumen rencana sementara yang tidak ikut dikomit).
2. **Langkah 2 — Panggil Backend (jika berstatus AKTIF):**
   - Sertakan `@AGENTS.md`, `@agents/backend.md`, dan blueprint dari Langkah 1.
   - Pastikan output menyertakan Laporan Handoff lengkap (daftar file diubah, hasil self-check, dan `CONTRACT DELTA` bila ada).
3. **Langkah 3 — Panggil Web Frontend (jika berstatus AKTIF):**
   - Sertakan `@AGENTS.md`, `@agents/web-frontend.md`, blueprint dari Langkah 1, dan Laporan Handoff `backend` (khususnya kontrak final / `CONTRACT DELTA`).
4. **Langkah 4 — Panggil Mobile App (hanya jika berstatus AKTIF dan modul mobile sudah ada):**
   - Sertakan `@AGENTS.md`, `@agents/mobile-app.md`, blueprint, dan kontrak final backend. Jika tidak ada modul mobile di repo, lewati langkah ini.
5. **Langkah 5 — Panggil QA Reviewer:**
   - Sertakan `@AGENTS.md`, `@agents/qa-reviewer.md`, blueprint (beserta File Ownership Matrix), dan seluruh Laporan Handoff engineer.
   - Jalankan audit penuh, tuntaskan `[BLOCKER]` (maksimal 3 iterasi), lalu buat commit dan Pull Request.

---

## 6. Standar Komunikasi & Pelaporan

Seluruh artefak komunikasi agen — termasuk blueprint arsitektur, catatan handoff, daftar temuan review, laporan Circuit Breaker, pesan commit ringkas, dan deskripsi Pull Request — wajib mematuhi standar berikut:

1. **Bahasa & Presisi Teknis:** Gunakan **Bahasa Indonesia teknis yang lugas dan presisi**, sambil mempertahankan istilah engineering internasional yang baku (seperti *Server Component*, *Route Handler*, *idempotency*, *hydration mismatch*, *IDOR*, *N+1 query*, *presigned URL*, *strict TypeScript*) agar akurat dipahami baik oleh developer maupun LLM lintas sesi.
2. **Desain Mobile-Friendly (Siap Baca dari Layar HP):**
   - Mulai setiap laporan dengan **Status Utama** dan **Ringkasan 1–3 kalimat** di bagian paling atas.
   - Hindari paragraf panjang bertele-tele; gunakan bullet point terstruktur, label bold, tabel ringkas maksimal 3–4 kolom, dan referensi lokasi file presisi (`path/to/file.ts:baris`).
   - Bebas basa-basi pembuka/penutup dan bebas klaim tanpa bukti.
3. **Kode Status Baku Lintas Agen:**
   - `READY` — Tugas selesai, self-check lolos, siap di-handoff ke tahap berikutnya.
   - `SKIPPED` — Peran dilewati secara sah sesuai keputusan `architect` atau karena modul belum ada di repo.
   - `BLOCKED` — Eksekusi tertahan oleh ketergantungan eksternal, env hilang, atau temuan `[BLOCKER]`.
   - `CIRCUIT_BREAKER_TRIPPED` — Gagal mengatasi error yang sama setelah 3 iterasi; eskalasi wajib ke user.
   - `APPROVED_FOR_PR` — Seluruh verifikasi lolos dan nol `[BLOCKER]`; siap dibuka Pull Request.
   - `REJECTED_WITH_BLOCKERS` — Audit `qa-reviewer` menemukan minimal satu `[BLOCKER]` yang wajib diperbaiki.

---

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
