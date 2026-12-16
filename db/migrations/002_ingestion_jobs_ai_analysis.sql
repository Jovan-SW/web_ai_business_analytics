-- Jovix AI — Migration 002: Async AI Ingestion Jobs & Workspace AI Analysis (Strict RLS)
-- Depends on Migration 001 (`jovix_app`, `public.current_app_user_id()`, `user_profiles`, `workspaces`).

-- 1. Async ingestion & AI reading job tracker
CREATE TABLE IF NOT EXISTS public.ingestion_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.user_profiles(user_id) ON DELETE CASCADE,
  trigger_type TEXT NOT NULL DEFAULT 'onboarding',
  status TEXT NOT NULL DEFAULT 'queued',
  progress_pct SMALLINT NOT NULL DEFAULT 5 CHECK (progress_pct >= 0 AND progress_pct <= 100),
  status_message TEXT NOT NULL DEFAULT 'Queued for AI analysis',
  model_used TEXT,
  input_snapshot JSONB NOT NULL DEFAULT '{}'::jsonb,
  result_payload JSONB,
  error_code TEXT,
  error_message TEXT,
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ingestion_jobs_user_workspace_created
  ON public.ingestion_jobs (user_id, workspace_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_ingestion_jobs_workspace_status
  ON public.ingestion_jobs (workspace_id, status);

-- 2. Store latest confirmed/preview AI analysis summary on workspace
ALTER TABLE public.workspaces
  ADD COLUMN IF NOT EXISTS ai_analysis JSONB,
  ADD COLUMN IF NOT EXISTS latest_ingestion_job_id UUID;

-- 3. Grant DML to RLS-enforced application role
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.ingestion_jobs TO jovix_app;

-- 4. Enable and FORCE Row-Level Security on ingestion_jobs
ALTER TABLE public.ingestion_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ingestion_jobs FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS ingestion_jobs_select_own ON public.ingestion_jobs;
CREATE POLICY ingestion_jobs_select_own ON public.ingestion_jobs
  FOR SELECT TO jovix_app
  USING (user_id = public.current_app_user_id());

DROP POLICY IF EXISTS ingestion_jobs_insert_own ON public.ingestion_jobs;
CREATE POLICY ingestion_jobs_insert_own ON public.ingestion_jobs
  FOR INSERT TO jovix_app
  WITH CHECK (
    user_id = public.current_app_user_id()
    AND EXISTS (
      SELECT 1
      FROM public.workspaces w
      WHERE w.id = workspace_id
        AND w.user_id = public.current_app_user_id()
    )
  );

DROP POLICY IF EXISTS ingestion_jobs_update_own ON public.ingestion_jobs;
CREATE POLICY ingestion_jobs_update_own ON public.ingestion_jobs
  FOR UPDATE TO jovix_app
  USING (user_id = public.current_app_user_id())
  WITH CHECK (
    user_id = public.current_app_user_id()
    AND EXISTS (
      SELECT 1
      FROM public.workspaces w
      WHERE w.id = workspace_id
        AND w.user_id = public.current_app_user_id()
    )
  );

DROP POLICY IF EXISTS ingestion_jobs_delete_own ON public.ingestion_jobs;
CREATE POLICY ingestion_jobs_delete_own ON public.ingestion_jobs
  FOR DELETE TO jovix_app
  USING (user_id = public.current_app_user_id());
