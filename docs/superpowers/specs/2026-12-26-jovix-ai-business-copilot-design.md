# Design Spec & Blueprint — Jovix AI Business Copilot (Voice + Interactions API + GSAP Mascot)

**Date:** 2026-12-26  
**Role:** Principal Systems Architect (`agents/architect.md`)  
**Status:** `DRAFT_PENDING_BUILDER_CHECK`  
**Selected Architecture:** Approach 1 — Unified FastAPI Interactions Brain + Next.js RLS BFF + Hybrid Smart Voice  

---

## 1. Architect Blueprint Summary

- **Referensi Proyek Diverifikasi (`EKSISTING`):**
  - `app/dashboard/dashboard-gate.tsx` — Server gate memverifikasi sesi Neon Auth (`getAuthenticatedSessionUser`) dan memastikan `workspace.status === "active"` sebelum merender `JovixAiDashboard`.
  - `components/ui/jovix-ai-dashboard.tsx`, `jovix-ai-dashboard-primitives.tsx`, `jovix-ai-dashboard-styles.ts`, `jovix-spatial-engine.ts` — 5-tab VisionOS 3D Spatial Layered Glass dashboard (4 palettes × 2 themes), `LiquidDock`, slide-over `Sheet`, dan `MetricProvenanceDetails`.
  - `lib/dashboard/derive-dashboard.ts` & `lib/dashboard/accounting-engine.ts` — Sumber tunggal angka terverifikasi (`DerivedDashboardData`, `CANONICAL_METRIC_META`, `isEditableCanonicalMetricKey`).
  - `app/api/dashboard/metrics/route.ts` — Endpoint RLS aktif (`POST /api/dashboard/metrics`) untuk `set_manual`, `map_unmapped`, `resolve_conflict`, `clear_override`.
  - `lib/neon/rls.ts`, `db/migrations/001..003` — Pola transaksi `runAsUser(userId, ...)` + `SET LOCAL ROLE jovix_app` (`NOBYPASSRLS`) + `FORCE ROW LEVEL SECURITY`.
  - `services/ai-engine/` — FastAPI stateless engine dengan `google-genai v3.12.0` (terverifikasi mendukung `client.interactions.create` + streaming), `X-Internal-Secret` (`security.py`), chain fallback model (`llm_provider.py`), dan mesin akuntansi Python (`accounting.py`).
  - `package.json` — `next@16.4.6`, `react@19.3.0`, `framer-motion@14.14.0`, `lucide-react@1.77.0`, `tailwindcss@4.3.3` *(belum memiliki `gsap`)*.
- **Keputusan Arsitektur & Kritik:**
  - Pertahankan **Next.js sebagai satu-satunya BFF & pemilik RLS/Postgres** dan **`services/ai-engine` (FastAPI) sebagai satu-satunya otak Gemini** menggunakan `client.interactions.create` (`previous_interaction_id` + SSE streaming) dengan model kelas middle (Flash) dan fallback Flash-Lite.
  - **Kritik anti-halusinasi:** LLM dilarang menghitung prediksi/simulasi finansial secara bebas. Semua prediksi tren dan simulasi *What-If* dieksekusi oleh **deterministic Python tools** di FastAPI, sedangkan mutasi metrik dashboard melalui chatbot **wajib memakai kartu konfirmasi 1-klik** ke `POST /api/dashboard/metrics` (tidak pernah auto-write).
  - **Kritik state & TTL:** `previous_interaction_id` Google memiliki TTL ~7 hari, sehingga **Neon Postgres (`public.chat_sessions`, `public.chat_messages`)** tetap menjadi *Single Source of Truth* dengan *auto-recovery* otomatis jika interaction ID kedaluwarsa dan sinkronisasi delta saat data dashboard berubah di tengah obrolan.
- **Role Aktif:** `backend`, `web-frontend`, `qa-reviewer` *(Skip: `mobile-app` — belum ada modul mobile di repositori ini)*.

---

## 2. Intent & The Why

Dashboard Jovix AI saat ini sudah unggul dalam menjawab **"apa yang terjadi sekarang"** secara akurat dan anti-halusinasi (KPI terverifikasi, bukti kutipan PDF, peringatan data, serta metrik terkunci). Namun setelah melihat grafik, pemilik bisnis tetap menghadapi celah krusial: **bagaimana menerjemahkan angka tersebut menjadi keputusan strategis berikutnya dan memahami arah bisnis ke depan (naik atau turun)?**

Fitur **Jovix AI Business Copilot** hadir **khusus di dalam `/dashboard`** (hanya aktif setelah user menuntaskan onboarding dan memiliki workspace berstatus `active`) sebagai partner analisis bisnis interaktif berbasis teks dan suara—didampingi **maskot SVG animasi GSAP yang hidup**—agar founder bisa berdiskusi mendalam secara cepat, kontekstual, hemat kuota, dan tetap 100% berpijak pada data bisnis mereka yang terverifikasi.

---

## 3. Goals, Non-Goals & Anti-Goals

### Goals
1. **Strictly Post-Onboarding Dashboard Presence:** Chatbot dan maskot hanya dimuat di dalam shell `JovixAiDashboard` (yang sudah diproteksi `DashboardGate` untuk `workspace.status === "active"`).
2. **Provenance-Grounded Business Strategist:** Jawaban strategi bisnis wajib merujuk angka terverifikasi dari workspace aktif user (bukan nasihat generik), lengkap dengan *Citation Chips* yang bisa diklik untuk membuka bukti sumber/halaman PDF pada panel provenance eksisting.
3. **Deterministic Forecasting & What-If Simulation (Zero AI Math):** Pertanyaan *"bisnis gw ke depan bakal naik atau turun?"* dan simulasi perubahan biaya/harga/penjualan dihitung secara deterministik oleh Python tools, menampilkan kartu skenario visual (*Konservatif / Base / Optimis*) secara jujur sesuai ketersediaan periode historis.
4. **Stateful & Quota-Efficient via Gemini Interactions API:** Menggunakan `client.interactions.create` dengan `previous_interaction_id` untuk menghemat pengulangan konteks, memakai **model kelas middle (Flash)** sebagai default dengan auto-fallback ke **Flash-Lite** saat terkena limit (`429`), plus pembatasan panjang pesan/audio dan concurrency lock per user.
5. **Hybrid Smart Voice (Opsi 1 — Hemat Kuota):** Input suara Push-to-Talk dengan transkripsi langsung gratis di browser (`SpeechRecognition` = 0 token audio) dan fallback/mode akurasi tinggi ke **Gemini Native Audio** (inline `type: "audio"` via Interactions API, maks. 45 detik / 2 MB) untuk browser non-support atau istilah bisnis campur ID–EN; output berupa teks terstruktur plus tombol **"Bacakan"** opsional via Web Speech Synthesis browser (0 kuota API).
6. **Hybrid UI + Living GSAP SVG Mascot (Opsi 3):**
   - **Floating Mode (seluruh 5 tab):** Menampilkan **keseluruhan tubuh maskot SVG** dengan animasi GSAP super luwes (60fps, 0 React re-render) yang bereaksi terhadap kondisi nyata (`idle`, `hover/peek`, `listening` sinkron volume mic, `thinking`, `insight`, `caution`). Klik membuka **VisionOS Glass Side-Drawer** di sisi kanan tanpa menutup grafik.
   - **Full Workspace Mode:** Tombol khusus **berlogo kepala maskot** (di header/drawer) membuka tampilan layar penuh untuk sesi strategi mendalam & navigasi riwayat percakapan.
7. **Guided Metric Fill with Explicit Confirmation (Opsi B):** Saat user menyebut angka data bisnis yang belum tercatat (`lockedMetrics`, misalnya `cash_on_hand` atau `cogs`), chatbot menghitung dampaknya sekaligus memunculkan kartu konfirmasi 1-klik yang baru memanggil `POST /api/dashboard/metrics` setelah user menekan tombol setuju.

### Explicit Non-Goals
- **Bukan Two-Way AI Voice Generation:** Tidak meminta Gemini menghasilkan output audio/TTS berbayar (output suara hanya memakai Web Speech Synthesis browser opsional saat tombol *Bacakan* diklik).
- **Tidak Ada Auto-Write ke Data Workspace:** Chatbot dilarang mengubah angka metrik, menghapus dokumen, atau mengubah profil bisnis tanpa klik konfirmasi manual dari user.
- **Tidak Menyimpan Rekaman Audio Mentah:** Klip suara fallback diproses sementara di memori untuk transkripsi/pemahaman lalu dibuang (tidak disimpan ke Neon Object Storage maupun database).
- **Tidak Mengubah 5 Tab Eksisting:** Tidak menambah tab ke-6 di `LiquidDock` dan tidak merusak layout, 8 tema warna `.jv`, maupun logika kalkulasi `derive-dashboard.ts`.

### Anti-Goals (Failure Conditions)
- **Halusinasi Angka Prediksi:** Chatbot mengarang angka proyeksi 6 bulan ke depan dari data 1 bulan tanpa menyatakan keterbatasan data atau tanpa melalui Python deterministic tool.
- **Crash saat Interaksi Kedaluwarsa / Data Berubah:** Error `400 Previous Interaction ID not found` setelah 7 hari memutus percakapan user, atau chatbot masih memakai angka lama setelah user mengedit override metrik / mengunggah PDF baru.
- **Kebocoran Data Lintas User (IDOR):** User A bisa membaca sesi chat atau menyuntikkan `workspaceId` / `sessionId` milik User B.
- **Animasi Maskot Berat / Nabrak UI:** Animasi SVG memicu re-render React terus-menerus, tetap berjalan saat tab browser di background, bentrok dengan `useJovixSpatialEngine`, atau menutupi mobile bottom dock.

---

## 4. Approaches Evaluated

*(Opsi murni Browser Web Speech API saja digugurkan karena tidak bekerja di Firefox dan sering salah menangkap istilah finansial campur Indonesia–Inggris seperti "COGS"/"EBITDA". Jalur `@neon/ai-sdk-provider` eksisting juga digugurkan karena tidak mengekspos stateful Gemini Interactions API `previous_interaction_id`.)*

| Approach | Cara Kerja | Trade-off | Keputusan |
| --- | --- | --- | --- |
| **1. Unified FastAPI Interactions Brain + Next.js RLS BFF + Hybrid Smart Voice** | Next.js BFF urus Auth/RLS/Postgres + bangun snapshot `deriveDashboardData`, proxy SSE ke FastAPI (`google-genai v3.12.0` `client.interactions.create` + 3 Python deterministic tools). Voice memakai live Web Speech browser (0 token audio) + fallback/toggle Gemini Native Audio (WebM/Opus ≤ 45s). | Satu pintu otak AI & retry chain (`llm_provider.py`), paling hemat kuota (`previous_interaction_id` + 0-token voice mayoritas browser), matematika forecast serumpun dengan `accounting.py`, RLS ketat utuh. Menambah 2 jalur voice di frontend & bergantung FastAPI aktif. | **SELECTED** (Pilihan User + Rekomendasi Architect) |
| **2. Unified FastAPI Interactions Brain + Always-On Gemini Native Audio** | Backend identik dengan Approach 1, tetapi seluruh Push-to-Talk selalu merekam WebM/Opus dan mengirim langsung sebagai `type: "audio"` ke Interactions API. | 1 jalur frontend voice paling konsisten di semua browser dan akurasi campur ID–EN tertinggi, tetapi setiap voice turn memakan token audio (~32 token/detik) dan tidak ada live transcript saat bicara. | Rejected |
| **3. Direct Next.js `@google/genai` Interactions Route** | Install `@google/genai` di Next.js dan jalankan Interactions API + tool forecast di TypeScript tanpa melewati FastAPI. | Mengurangi 1 internal hop dan independen dari container FastAPI, tetapi memecah otak AI menjadi 2 runtime berbeda, menduplikasi retry/quota logic, dan menambah dependensi AI di bundle Next.js. | Rejected |

---

## 5. Product Experience & Visual Architecture

### 5.1 Hybrid Presence & Interaction Flow

```text
[Dashboard 5 Tab (.jv VisionOS Glass)]
   ├── Floating Bottom-Right: Full-Body SVG Mascot (GSAP idle/hover/alert)
   │      • Mobile: posisi aman di atas bottom dock (compact scale, menyusut halus saat scroll)
   │      • Klik maskot ATAU tombol "Tanya Maskot" di kartu KPI/Warning
   │             ▼
   ├── [Glass Side-Drawer (Kanan, ~440px desktop / full-height sheet mobile)]
   │      • Grafik & KPI di kiri tetap terlihat saat diskusi
   │      • Header: Avatar Kepala Maskot + Status Model + Tombol [Head Mascot Icon: Expand Full]
   │      • Context Pill (opsional jika dipicu dari kartu KPI/Warning tertentu)
   │      • Smart Starter Chips (deterministik dari kondisi data user saat ini)
   │      • Chat Stream: Teks Strategi + Citation Chips + Scenario Card + Metric Proposal Card
   │      • Composer: Text Input + Push-to-Talk Mic (Hybrid Voice) + Tombol Toggle Audio Akurasi Tinggi
   │             │ klik tombol [Head Mascot Icon]
   │             ▼
   └── [Full Workspace Overlay (VisionOS Glass)]
          • Sidebar Kiri: Daftar Riwayat Sesi Chat + Tombol "Sesi Baru" + Hapus Sesi
          • Panel Utama: Ruang baca strategi & tabel skenario lega + Pinned Live KPI Strip
          • Tombol Collapse kembali ke Side-Drawer / Tutup ke Dashboard
```

### 5.2 Structured Blocks di Dalam Bubble Chat

Agar jawaban terasa seperti analis bisnis profesional (bukan tembok teks biasa), setiap pesan asisten dapat membawa array `structured_blocks` tervalidasi:
1. **`citation` Chips:** Daftar metrik terverifikasi yang dirujuk dalam jawaban (misal `Net Margin: 14.2% · P&L Hal. 2`). Klik chip langsung memicu `setSelectedProvenance(...)` eksisting di `JovixAiDashboard` untuk membuka slide-over bukti sumber.
2. **`scenario_card` (Forecast / What-If):** Kartu visual terstruktur menampilkan 3 skenario (**Konservatif / Base / Optimis**), angka proyeksi (Revenue, Expenses, Net Profit, Net Margin %, Runway), asumsi matematis, dan *Honesty Badge* (misal `"Tren 3 Periode"` vs `"Simulasi What-If (Data 1 Periode)"`).
3. **`metric_proposal` (Guided Metric Fill — Opsi B):** Kartu konfirmasi eksplisit saat user menyebut angka untuk metrik kanonik yang bisa diedit (tervalidasi oleh `isEditableCanonicalMetricKey` di `accounting-engine.ts`), menampilkan nama metrik, nilai terformat, daftar `lockedMetrics` yang akan terbuka, serta tombol **`Simpan ke Dashboard`** dan **`Batal`**.
   - Klik **`Simpan ke Dashboard`** memanggil endpoint eksisting `POST /api/dashboard/metrics` (`action: "set_manual"`), memperbarui state dashboard langsung + `notifyWorkspaceMutated()`, lalu memanggil `PATCH /api/dashboard/chat/messages/[messageId]/proposal` untuk menandai status kartu menjadi `applied` (persisten lintas reload).

### 5.3 Hybrid Smart Voice Experience (Opsi 1)

- **Push-to-Talk Mic Control:** Mendukung *click-to-toggle* (klik mulai, klik selesai) agar nyaman di desktop maupun mobile.
- **Path A — Browser Live Speech (`voice_browser`, 0 token audio):**
  - Aktif default saat `SpeechRecognition` / `webkitSpeechRecognition` tersedia.
  - Bahasa default mengikuti preferensi/deteksi sesi (`id-ID` default, mendukung kata Inggris bisnis umum), menampilkan transkrip langsung di kolom input saat user berbicara agar bisa dikoreksi cepat sebelum kirim (atau kirim otomatis setelah jeda singkat opsional).
- **Path B — Gemini Native Audio (`voice_audio`, Akurasi Maksimal ID–EN):**
  - Otomatis menjadi jalur utama pada browser tanpa `SpeechRecognition` (seperti Firefox), **dan** tersedia sebagai toggle opsional *"Audio Akurasi Tinggi"* di sebelah tombol mic bagi user yang sering memakai istilah bisnis campur ID–EN.
  - Merekam via `MediaRecorder` (`audio/webm;codecs=opus` dengan fallback `audio/mp4` untuk Safari), **batas keras 45 detik & 2 MB**.
  - Dikirim sebagai `multipart/form-data` ke Next.js BFF → FastAPI meneruskan inline base64 `{"type": "audio", "mime_type": ..., "data": ...}` ke Interactions API. Gemini mengembalikan event `transcript` (ringkasan pertanyaan user) + jawaban analisis dalam **1 kali panggilan API** (hemat kuota & hemat latency).
- **Read-Aloud Opsional ("Bacakan"):**
  - Tombol speaker kecil pada tiap bubble jawaban asisten memakai `window.speechSynthesis` (0 kuota API). Membersihkan simbol markdown sebelum dibacakan, memilih voice `id-ID` atau `en-US` sesuai bahasa jawaban, mendukung stop instan, dan tersembunyi rapi jika browser tidak mendukung `speechSynthesis`.

### 5.4 GSAP Animated SVG Mascot Architecture (`BARU`: `gsap`)

- **Paket Baru:** `gsap` (core library ~23KB gzipped, lisensi standar gratis — tanpa plugin berbayar).
- **Konvensi 1 Aset SVG, 2 Varian Tampilan:**
  - File komponen maskot (`components/dashboard/copilot/JovixMascotSvg.tsx`) menerima `variant: "full" | "head"` dan `state: MascotState`.
  - Menggunakan grup layer semantik tetap agar GSAP dapat menganimasikan tiap bagian secara independen: `#mascot-root`, `#mascot-aura`, `#mascot-body`, `#mascot-head`, `#mascot-eyes`, `#mascot-mouth`, `#mascot-arms`.
  - `variant="full"` merender seluruh `viewBox` tubuh untuk floating anchor; `variant="head"` merender `viewBox` fokus kepala untuk tombol Full Workspace & avatar chat.
  - *Architect Call (Asset Readiness):* Sediakan adapter rigging yang siap menerima SVG final milik user (dengan fallback SVG placeholder ringan yang memakai ID layer yang sama sampai aset SVG user dimasukkan).
- **GSAP Animation State Machine (`components/dashboard/copilot/useMascotGsap.ts`):**
  - Semua animasi berjalan di dalam `gsap.context()` + `gsap.quickTo()` memanipulasi transform GPU (`x`, `y`, `rotation`, `scaleX`, `scaleY`, `opacity`) — **0 React re-render per frame**.
  - **States:**
    - `idle`: melayang & bernapas sinusoidal halus + kedip mata acak natural (interval 3–6 detik).
    - `hover`: kepala/mata melirik halus ke arah kursor (`quickTo` dibatasi ±8px/±6deg) saat pointer mendekati floating anchor.
    - `listening`: saat mic aktif, membaca level audio real-time (RMS) dari Web Audio `AnalyserNode` di rAF dan menggerakkan skala `#mascot-aura` & anggukan halus `#mascot-head` secara organik.
    - `thinking`: rotasi aura lembut + gerak kepala mikir saat SSE status berada di fase `tool_status` / menunggu token pertama.
    - `responding`: anggukan antusias & kilau singkat saat jawaban strategi/skenario masuk.
    - `caution`: postur fokus/waspada halus + tint warna peringatan tema `.jv` saat `verificationWarnings` aktif atau skenario *Base* memproyeksikan tren turun.
  - **Guardrail Performa:** Auto-pause seluruh timeline saat `document.hidden === true` atau komponen di luar viewport (`IntersectionObserver`), dan mematikan gerak kontinu sepenuhnya saat `prefers-reduced-motion: reduce`. Elemen internal SVG tidak pernah diberi `data-jv-3d` agar tidak bentrok dengan `useJovixSpatialEngine`.

---

## 6. System Boundaries, Data Schema & API Contracts

### 6.1 Database Schema (`BARU` — `db/migrations/004_copilot_chat_sessions_rls.sql`)

Mengikuti pola ketat `001` & `002` (`jovix_app` role, `public.current_app_user_id()`, `ENABLE` + `FORCE ROW LEVEL SECURITY`, tidak menyentuh schema `neon_auth.*`):

```sql
-- 1. Persistent Chat Sessions (Single Source of Truth)
CREATE TABLE IF NOT EXISTS public.chat_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.user_profiles(user_id) ON DELETE CASCADE,
  title TEXT NOT NULL DEFAULT 'New Strategy Session',
  last_interaction_id TEXT,
  last_interaction_at TIMESTAMPTZ,
  context_version_hash TEXT NOT NULL DEFAULT '',
  model_used TEXT,
  message_count INTEGER NOT NULL DEFAULT 0 CHECK (message_count >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_chat_sessions_user_workspace_updated
  ON public.chat_sessions (user_id, workspace_id, updated_at DESC);

-- 2. Persistent Chat Messages (with structured scenario/citation/proposal blocks)
CREATE TABLE IF NOT EXISTS public.chat_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES public.chat_sessions(id) ON DELETE CASCADE,
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.user_profiles(user_id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
  input_mode TEXT NOT NULL DEFAULT 'text' CHECK (input_mode IN ('text', 'voice_browser', 'voice_audio')),
  content TEXT NOT NULL,
  structured_blocks JSONB NOT NULL DEFAULT '[]'::jsonb,
  interaction_id TEXT,
  model_used TEXT,
  token_usage JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_chat_messages_session_created
  ON public.chat_messages (session_id, created_at ASC);

CREATE INDEX IF NOT EXISTS idx_chat_messages_user_workspace_created
  ON public.chat_messages (user_id, workspace_id, created_at DESC);
```

- **RLS Policies (`jovix_app`):**
  - `chat_sessions`: `SELECT`/`DELETE` mengecek `user_id = public.current_app_user_id()`; `INSERT`/`UPDATE` mengecek `user_id = public.current_app_user_id()` **dan** `EXISTS (SELECT 1 FROM public.workspaces w WHERE w.id = workspace_id AND w.user_id = public.current_app_user_id())`.
  - `chat_messages`: `SELECT`/`DELETE` mengecek `user_id = public.current_app_user_id()`; `INSERT`/`UPDATE` mengecek `user_id = public.current_app_user_id()` **dan** `EXISTS (SELECT 1 FROM public.chat_sessions s WHERE s.id = session_id AND s.workspace_id = workspace_id AND s.user_id = public.current_app_user_id())`.

### 6.2 Next.js BFF Contracts (`BARU` — Wajib Sesi Server + RLS + `Cache-Control: private, no-store`)

1. **`GET /api/dashboard/chat/sessions?workspaceId=<uuid>`**
   - Auth: `getAuthenticatedSessionUser()` (401 jika tidak login). Verifikasi `workspaceId` UUID valid & milik user (404/422).
   - Output (`200`): `{ sessions: ChatSessionSummaryDTO[] }` (maks. 30 sesi terbaru).
2. **`POST /api/dashboard/chat/sessions`**
   - Input: `{ workspaceId: string, title?: string }`
   - Output (`201`): `{ session: ChatSessionSummaryDTO }`.
3. **`GET /api/dashboard/chat/sessions/[sessionId]`**
   - Output (`200`): `{ session: ChatSessionSummaryDTO, messages: ChatMessageDTO[] }` (50 pesan terbaru urut kronologis). Error: `401 / 404 / 422`.
4. **`DELETE /api/dashboard/chat/sessions/[sessionId]`**
   - Output (`200`): `{ deleted: true, sessionId: string }`. Error: `401 / 404 / 422`.
5. **`PATCH /api/dashboard/chat/messages/[messageId]/proposal`**
   - Input: `{ proposalId: string, status: "applied" | "dismissed" }`
   - Output (`200`): `{ messageId: string, proposalId: string, status: "applied" | "dismissed" }`.
   - *Catatan keamanan:* Endpoint ini hanya mencatat status UI kartu proposal pada `structured_blocks`; perubahan angka metrik bisnis tetap eksklusif lewat endpoint tervalidasi `POST /api/dashboard/metrics`.
6. **`POST /api/dashboard/chat/stream`** *(SSE `text/event-stream`)*
   - Input:
     - `application/json`: `{ workspaceId, sessionId?, message, inputMode?: "text" | "voice_browser", focusMetricKey?, preferredLanguage? }` (maks. `message` 1.500 karakter).
     - `multipart/form-data`: `workspaceId`, `sessionId?`, `focusMetricKey?`, `preferredLanguage?`, `audio` (Blob wajib MIME `audio/webm` | `audio/mp4` | `audio/ogg` | `audio/wav`, maks. 2 MB, durasi tervalidasi ≤ 45 detik).
   - Alur Server-Side (Zero Trust terhadap angka dari client):
     1. Verifikasi sesi & workspace aktif (`workspace.status === "active"`). Jika `sessionId` belum ada, buat sesi baru secara atomik.
     2. Cek per-user concurrency guard (maks. 1 active stream per user → `429` jika double-submit bersamaan) dan kuota pesan harian/menit ringan.
     3. Muat state workspace terbaru lewat `getOnboardingState(sessionUser)` + bangun **Compact Workspace Context Digest** (~600–900 token) dari `deriveDashboardData(...)` dan hitung SHA-256 `contextVersionHash`.
     4. Tentukan mode continuity Interactions API:
        - **Chain aktif:** jika `last_interaction_id` ada DAN `now - last_interaction_at < 6 days` (margin aman dari TTL 7 hari Google). Jika `contextVersionHash` berubah sejak turn terakhir, kirim **`context_delta`** ringkas saja (metrik yang berubah) agar model sinkron tanpa kirim ulang seluruh konteks.
        - **Fresh / Re-hydrate:** jika sesi baru atau `last_interaction_id` > 6 hari, kirim penuh `workspace_digest` + ringkasan maks. 6 pesan terakhir dari Neon Postgres sebagai `fallback_history`.
     5. Proxy stream ke FastAPI `POST /internal/v1/chat/stream` dengan header `X-Internal-Secret` & timeout terkontrol (60 detik).
     6. Saat stream selesai (`done`), simpan pesan `user` (termasuk transkrip jika `voice_audio`) dan pesan `assistant` (konten + `structured_blocks` + `interaction_id` + `model_used` + `token_usage`) serta update `chat_sessions` dalam 1 transaksi `runAsUser`.
   - Error utama: `400 / 401 / 403 / 404 / 413 (audio > 2MB) / 415 (MIME audio invalid) / 422 / 429 / 502 / 504`.

### 6.3 FastAPI Internal Endpoint & Deterministic Tools (`services/ai-engine/app/`)

- **Target & Auth:** `POST /internal/v1/chat/stream` · dilindungi `Depends(verify_internal_secret)` (`X-Internal-Secret`, constant-time compare).
- **Konfigurasi Model Mid-Tier & Env Baru (`BARU` di `.env.example` & `config.py`):**
  - `GEMINI_CHAT_MODEL` (default mid-tier Flash, mis. `gemini-3.5-flash` atau fallback ke `GEMINI_PRIMARY_MODEL` bila kosong) — dapat diganti lewat env tanpa edit kode.
  - Fallback chain otomatis saat `429` / transient error: `GEMINI_CHAT_MODEL` → `GEMINI_LITE_MODEL` → `GEMINI_FALLBACK_MODEL`.
  - `GEMINI_CHAT_MAX_OUTPUT_TOKENS` (default `1400`) & `CHAT_STREAM_TIMEOUT_SECONDS` (default `60`).
- **Interactions API Lifecycle & Auto-Recovery:**
  - Memanggil `client.interactions.create(model=..., input=..., system_instruction=..., previous_interaction_id=..., tools=..., stream=True, store=True, generation_config={...})`.
  - Jika Google mengembalikan error `400` (*Previous Interaction ID not found / expired*), FastAPI otomatis melakukan **1x retry bersih** tanpa `previous_interaction_id` dengan menyertakan `workspace_digest` + `fallback_history` yang dikirim Next.js — user tidak pernah melihat error putus sesi.
- **3 Deterministic Python Tools (`services/ai-engine/app/copilot_tools.py`):**
  1. `forecast_business_trend(periods_ahead: int = 3)`:
     - Input: `periods_ahead` (dibatasi `1..6`), membaca `period_series` dari `workspace_digest` server-side (bukan dari argumen model!).
     - Jika `len(period_series) >= 2`: menghitung laju pertumbuhan rata-rata berbobot / regresi linear sederhana pada revenue & expenses, menghasilkan 3 skenario (`conservative`, `base`, `optimistic`), proyeksi net profit & net margin %, serta `confidence_tier` (`medium` untuk ≥ 3 periode, `low` untuk 2 periode).
     - Jika `len(period_series) < 2`: mengembalikan `sufficient_data = false`, pesan jujur bahwa data historis belum cukup untuk forecast tren, plus saran lever simulasi *What-If*.
  2. `run_what_if_simulation(revenue_delta_pct?, cogs_delta_pct?, opex_delta_pct?, marketing_delta_pct?, custom_cash_on_hand?)`:
     - Menghitung ulang secara deterministik: revenue baru, total biaya baru, net profit baru, net margin %, gap terhadap `target_margin_pct`, dan perubahan cash runway (bulan) dibandingkan baseline terverifikasi saat ini.
  3. `propose_metric_update(metric_key, value, period_label?, note?)`:
     - Memvalidasi `metric_key` terhadap allowlist metrik kanonik yang boleh diedit (sinkron dengan `CANONICAL_METRIC_META` / `isEditableCanonicalMetricKey`), memvalidasi rentang angka (persen 0–100, non-negatif untuk biaya/jumlah), menghitung metrik terkunci yang berpotensi terbuka, lalu memancarkan `structured_block` bertipe `metric_proposal` (tidak menulis database!).
- **SSE Event Protocol (`FastAPI -> Next.js -> Browser`):**
  - `event: session_meta` — `{ sessionId, isNewSession, contextSynced }`
  - `event: transcript` — `{ text }` *(khusus `voice_audio` agar bubble user langsung menampilkan transkrip bersih)*
  - `event: tool_status` — `{ tool, label }` *(menggerakkan state `thinking` maskot + sub-label seperti "Menghitung proyeksi 3 bulan...")*
  - `event: text_delta` — `{ delta }`
  - `event: structured_block` — `{ block: CitationBlock | ScenarioCardBlock | MetricProposalBlock }`
  - `event: done` — `{ messageId, userMessageId, interactionId, modelUsed, tokenUsage }`
  - `event: error` — `{ code, message, retryable }`

---

## 7. Quota Efficiency Guardrails

1. **Interactions API Server-Side State:** Context digest penuh (~600–900 token) hanya dikirim saat Turn 1 atau re-hydrasi; Turn 2+ cukup mengirim pesan singkat user + `previous_interaction_id` (dan delta kecil hanya bila data dashboard berubah).
2. **Mid-Tier Default + Lite Fallback:** Model default `GEMINI_CHAT_MODEL` (kelas Flash middle) menyeimbangkan kualitas strategi bisnis dan kuota, dengan auto-fallback ke `GEMINI_LITE_MODEL` saat rate limit `429`.
3. **Zero-Token Voice Path First:** Browser `SpeechRecognition` menangani mayoritas voice desktop tanpa 1 token audio pun; jalur Gemini Native Audio dibatasi 45 detik / 2 MB; fitur "Bacakan" memakai Web Speech Synthesis browser (0 kuota API).
4. **Zero-LLM Starter Prompts:** Saran pertanyaan awal di drawer/full-mode dihitung secara deterministik dari `DerivedDashboardData` di client/server tanpa memanggil LLM.
5. **Anti Double-Submit & Output Cap:** Concurrency lock 1 stream aktif per user + batas input 1.500 karakter + `max_output_tokens = 1400`.

---

## 8. Peta Kepemilikan File (0% Overlap)

### `backend`
- `db/migrations/004_copilot_chat_sessions_rls.sql` (`CREATE`): Skema `chat_sessions`, `chat_messages`, index, grants `jovix_app`, dan `FORCE RLS` policies.
- `lib/copilot/types.ts` (`CREATE`): Kontrak DTO TypeScript bersama (`ChatSessionSummaryDTO`, `ChatMessageDTO`, `StructuredBlockDTO`, `CopilotContextDigest`, SSE event types).
- `lib/copilot/context-digest.ts` (`CREATE`): Builder deterministik untuk mengubah `DerivedDashboardData` menjadi `CopilotContextDigest` ringkas + `contextVersionHash` + diff delta + Zero-LLM Smart Starter Prompts.
- `lib/neon/chat-store.ts` (`CREATE`): Layer akses data Postgres berbasis `runAsUser` (CRUD sesi, histori pesan, simpan pesan transaksi atomik, patch status proposal, concurrency/cooldown guard).
- `app/api/dashboard/chat/sessions/route.ts` (`CREATE`): `GET` list sesi & `POST` buat sesi baru.
- `app/api/dashboard/chat/sessions/[sessionId]/route.ts` (`CREATE`): `GET` detail+pesan & `DELETE` sesi.
- `app/api/dashboard/chat/messages/[messageId]/proposal/route.ts` (`CREATE`): `PATCH` status proposal (`applied` / `dismissed`).
- `app/api/dashboard/chat/stream/route.ts` (`CREATE`): `POST` BFF SSE streaming (JSON + multipart audio validation, context hydration/delta, proxy ke FastAPI, persist on `done`).
- `services/ai-engine/app/config.py` (`MODIFY`): Tambah `gemini_chat_model`, `gemini_chat_max_output_tokens`, `chat_stream_timeout_seconds`.
- `services/ai-engine/app/copilot_schemas.py` (`CREATE`): Pydantic schemas request/response/SSE/tool outputs untuk Copilot.
- `services/ai-engine/app/copilot_tools.py` (`CREATE`): 3 deterministic Python tools (`forecast_business_trend`, `run_what_if_simulation`, `propose_metric_update`).
- `services/ai-engine/app/copilot_service.py` (`CREATE`): Orkestrasi Gemini Interactions API (`client.interactions.create` streaming, `previous_interaction_id` chaining, 1x auto-recovery saat expired 400, tool loop, model fallback chain).
- `services/ai-engine/app/main.py` (`MODIFY`): Tambah route internal `POST /internal/v1/chat/stream`.
- `.env.example` & `services/ai-engine/.env.example` (`MODIFY`): Dokumentasikan variabel `GEMINI_CHAT_MODEL` opsional.

### `web-frontend`
- `package.json` (`MODIFY`): Tambah dependensi `gsap` (`npm install gsap`).
- `components/dashboard/copilot/JovixMascotSvg.tsx` (`CREATE`): Komponen SVG maskot 1-aset 2-varian (`full` & `head`) dengan semantic layer IDs + adapter siap terima SVG final user.
- `components/dashboard/copilot/useMascotGsap.ts` (`CREATE`): GSAP state machine (`idle`, `hover`, `listening` via `AnalyserNode`, `thinking`, `responding`, `caution`) dengan auto-pause tab hidden & reduced motion.
- `components/dashboard/copilot/useHybridVoice.ts` (`CREATE`): Hook Push-to-Talk Hybrid Voice (`SpeechRecognition` 0-token + `MediaRecorder` fallback/toggle ≤ 45s/2MB + `AnalyserNode` level + browser `speechSynthesis` "Bacakan").
- `components/dashboard/copilot/CopilotStructuredBlocks.tsx` (`CREATE`): Renderer VisionOS Glass untuk `CitationChips`, `ScenarioForecastCard`, dan `MetricProposalCard` (terhubung ke `POST /api/dashboard/metrics`).
- `components/dashboard/copilot/CopilotPanel.tsx` (`CREATE`): UI chat lengkap untuk mode Side-Drawer dan Full Workspace Overlay (sidebar riwayat sesi, pinned KPI strip, starter chips, streaming prose, composer voice/text).
- `components/dashboard/copilot/JovixCopilotWidget.tsx` (`CREATE`): Koordinator utama Floating Full-Body Mascot + Glass Side-Drawer + Head-Icon Full Workspace toggle + SSE stream client.
- `components/ui/jovix-ai-dashboard-styles.ts` (`MODIFY`): Token & gaya `.jv-copilot-*` terisolasi di dalam `.jv` (adaptif seluruh 4 palettes × 2 themes + mobile safe-area).
- `components/ui/jovix-ai-dashboard.tsx` (`MODIFY`): Mount `JovixCopilotWidget` di dalam shell `.jv`, sambungkan callback `onOpenProvenance(metricKey)` & `onMetricApplied(updatedState)`, serta tambahkan tombol kecil *"Tanya Maskot"* pada kartu KPI/Warning utama.

---

## 9. Risiko Kritis & Cek Proporsional

### Mitigasi Wajib
1. **Stale / Expired `previous_interaction_id` (TTL 7 hari) & Context Drift:** Simpan `last_interaction_at` + `context_version_hash` di `public.chat_sessions`; proaktif re-hydrate setelah 6 hari, lakukan 1x silent retry jika Google melempar `400`, dan kirim delta otomatis saat user mengubah override metrik atau upload PDF baru.
2. **Audio Payload & Prompt-Injection Hardening:** Validasi ketat MIME + magic bytes/size ≤ 2 MB + durasi ≤ 45 detik di Next.js sebelum relay ke FastAPI; pisahkan tegas `system_instruction` + `workspace_digest` dari input user, dan validasi seluruh argumen tool `propose_metric_update` di sisi server Python maupun Next.js (`isEditableCanonicalMetricKey`).
3. **Stream Abort / Partial Persistence:** Tangani `request.signal` abort agar tidak meninggalkan stream menggantung; hanya simpan pesan asisten final saat event `done` (atau tandai terpotong bersih bila user klik *Stop Generating*) agar riwayat Postgres dan `last_interaction_id` tidak pernah tidak sinkron.
4. **Mobile & 3D Glass Coexistence:** Posisikan floating full-body maskot dengan safe-area di atas bottom dock (`bottom-[calc(88px+env(safe-area-inset-bottom))]`), hindari nested `backdrop-filter` di dalam bubble chat (gunakan frosted fill seperti aturan Tier B di spec 3D Glass), dan pastikan GSAP berhenti otomatis saat tab background.

### What's Left to the Builder
- Penyesuaian detail *easing curve*, durasi transisi drawer ↔ full-workspace, dan *spring/amplitude* gerak halus maskot GSAP (selama memenuhi target 60fps & reduced-motion).
- Peracikan redaksi *system prompt* dan template *Smart Starter Prompts* (selama mematuhi aturan Zero AI Math & mandatory citation).
- Integrasi kode `<path>` / `<g>` final SVG maskot milik user ke dalam `JovixMascotSvg.tsx` saat aset diserahkan.
- Struktur unit test Python untuk `copilot_tools.py` (`pytest` di `services/ai-engine/tests/`).

### Cek Proporsional Disarankan
- **Backend:** `npx tsc --noEmit`, `npx eslint <changed-ts-files>`, dan `pytest` di `services/ai-engine/` (khususnya unit test `copilot_tools.py` & `copilot_service.py` mock Interactions API).
- **Web Frontend:** `npx tsc --noEmit` dan `npx eslint <changed-tsx-files>`.
- **QA Final:** Verifikasi migrasi RLS (`004`), audit diff statis (batas server/client, anti-IDOR, audio limits), `npx tsc --noEmit`, lint file berubah, dan **1x `npm run build`**.
