-- 005_hardening_constraints_indexes.sql
-- Forward-only, idempotent hardening:
--   1. Exactly ONE guided_form row per workspace (prevents duplicate/lost Metric Overrides).
--   2. Index for DB-backed rate limits on ingestion jobs and chat messages.
--   3. SECURITY DEFINER reclaim of a profile email left behind by a deleted Neon Auth user.

BEGIN;

-- 1. Deduplicate guided_form rows (keep the most recent per workspace) then enforce uniqueness
DELETE FROM public.data_sources a
USING public.data_sources b
WHERE a.source_type = 'guided_form'
  AND b.source_type = 'guided_form'
  AND a.workspace_id = b.workspace_id
  AND (a.updated_at, a.id) < (b.updated_at, b.id);

CREATE UNIQUE INDEX IF NOT EXISTS idx_data_sources_workspace_guided_unique
  ON public.data_sources (workspace_id)
  WHERE source_type = 'guided_form';

-- 2. Rate-limit lookups
CREATE INDEX IF NOT EXISTS idx_ingestion_jobs_user_created
  ON public.ingestion_jobs (user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_chat_messages_user_role_created
  ON public.chat_messages (user_id, role, created_at DESC);

-- 3. Orphan email reclaim (only when the caller verifiably owns the email in neon_auth
--    AND the conflicting profile belongs to a user that no longer exists in neon_auth)
CREATE OR REPLACE FUNCTION public.reclaim_orphan_profile_email(p_email TEXT)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_caller UUID := public.current_app_user_id();
  v_deleted INTEGER := 0;
BEGIN
  IF v_caller IS NULL OR p_email IS NULL OR length(trim(p_email)) = 0 THEN
    RETURN 0;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM neon_auth."user" u
    WHERE u.id = v_caller
      AND lower(u.email) = lower(trim(p_email))
      AND u."emailVerified" = TRUE
  ) THEN
    RETURN 0;
  END IF;

  DELETE FROM public.user_profiles p
  WHERE lower(p.email) = lower(trim(p_email))
    AND p.user_id <> v_caller
    AND NOT EXISTS (SELECT 1 FROM neon_auth."user" u WHERE u.id = p.user_id);

  GET DIAGNOSTICS v_deleted = ROW_COUNT;
  RETURN v_deleted;
END;
$$;

REVOKE ALL ON FUNCTION public.reclaim_orphan_profile_email(TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.reclaim_orphan_profile_email(TEXT) TO jovix_app;

COMMIT;
