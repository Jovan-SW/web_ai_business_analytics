# Design Spec — Jovix AI Ingestion & Document/Narrative Reader (Phase 2–3)

- **Date:** 2026-12-16
- **Status:** Approved
- **Scope:** Embed Python FastAPI AI engine (`services/ai-engine/`) into Jovix so business documents (PDF/CSV/XLSX) and guided onboarding text are read, extracted, and structured by Gemini Free Tier before the dashboard stage. Interactive dashboard rendering is explicitly deferred to the next milestone.

## Intent & Goals
- **Why:** Business owners upload PDF/CSV/Excel reports or describe their business in `/onboarding`. Before building charts, the AI must reliably read both documents and written context, extract real numbers/metrics without hallucinating math, refine the workspace KPI dictionary, and surface an inspectable **AI Understanding Preview**.
- **Goals:**
  1. Keep Next.js 16 as the sole BFF owning Neon Auth, Neon Postgres schema/RLS, and Neon Object Storage (`"assets"` private bucket).
  2. Run a stateless Python FastAPI AI engine (`services/ai-engine/`) communicating strictly via internal secret (`X-Internal-Secret`) + short-lived S3 presigned GET URLs (5 minutes).
  3. Maximize Gemini Free Tier resilience via Python-first local parsing (`csv`, `openpyxl`, `pypdf`/`pdfplumber` = 0 LLM tokens for tabular & digital PDFs), multimodal Gemini fallback for scanned PDFs, 1-shot Pydantic Structured Output, and 2-tier routing (`GEMINI_PRIMARY_MODEL` -> `GEMINI_LITE_MODEL` auto-fallback on `429`).
  4. Persist async job states and extracted results in Neon Postgres under strict `FORCE ROW LEVEL SECURITY` (`jovix_app` role).
- **Non-Goals (This Milestone):** Interactive dashboard chart rendering, decision chatbot Q&A, external POS/ERP connectors.
- **Anti-Goals:** Blocking Next.js HTTP requests waiting for PDF parsing/Gemini retries; letting browser call FastAPI directly; trusting unverified SSRF URLs inside FastAPI; exposing raw stack traces or secrets.

## Approaches Considered
1. **Sync Next.js → FastAPI HTTP:** Rejected because PDF parsing + Gemini `429` retry backoff risks gateway timeouts.
2. **Dual Backend (FastAPI directly accessing Neon Postgres & S3):** Rejected to avoid TypeScript/Python schema drift, duplicate JWT verification, and credential sprawl.
3. **Async Job + Callback Hybrid (Selected):** Next.js creates `public.ingestion_jobs` (`queued`) under RLS, dispatches `POST /internal/v1/ingest` (`202 Accepted`) to FastAPI with short-lived presigned URLs, FastAPI processes in background and posts structured results back to `POST /api/internal/ai/callback`, and `/onboarding` polls `GET /api/onboarding/analysis` for live progress and **AI Understanding Preview**.

## Data & Security Contracts
- **Migration `002_ingestion_jobs_ai_analysis.sql`:**
  - `public.ingestion_jobs` (`id`, `workspace_id`, `user_id`, `trigger_type`, `status`, `progress_pct`, `status_message`, `model_used`, `input_snapshot`, `result_payload`, `error_code`, `error_message`, `started_at`, `completed_at`, timestamps) with `ENABLE` + `FORCE RLS` for `jovix_app`.
  - `public.workspaces` adds `ai_analysis JSONB` and `latest_ingestion_job_id UUID`.
- **Internal Security Boundaries:**
  - `X-Internal-Secret` validated with constant-time comparison in both FastAPI and Next.js callback route.
  - FastAPI enforces SSRF hostname allowlist matching `ALLOWED_STORAGE_HOST` (derived from `AWS_ENDPOINT_URL_S3`), HTTPS-only scheme, max 10 MB download stream limit, and strict timeouts.
  - Next.js callback verifies `(jobId, workspaceId, userId)` ownership inside `runAsUser(userId, ...)` and ignores duplicate terminal updates.
