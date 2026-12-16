-- Jovix AI — Migration 001: User Profiles, Workspaces, Data Sources & Strict RLS
-- Note: Never modifies internal Neon Auth tables (`neon_auth.*`).
-- All application tables live in `public` and enforce tenant isolation via
-- a non-BYPASSRLS role (`jovix_app`) + transaction-scoped `app.current_user_id`.

-- 1. Dedicated non-BYPASSRLS application role for transaction-scoped RLS enforcement
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'jovix_app') THEN
    CREATE ROLE jovix_app NOLOGIN NOBYPASSRLS;
  ELSE
    ALTER ROLE jovix_app NOBYPASSRLS;
  END IF;
END $$;

DO $$
BEGIN
  EXECUTE format('GRANT jovix_app TO %I', current_user);
END $$;

GRANT USAGE ON SCHEMA public TO jovix_app;

-- 2. Stable helper to read the transaction-scoped authenticated user UUID
CREATE OR REPLACE FUNCTION public.current_app_user_id()
RETURNS UUID
LANGUAGE sql
STABLE
AS $$
  SELECT NULLIF(current_setting('app.current_user_id', true), '')::uuid;
$$;

GRANT EXECUTE ON FUNCTION public.current_app_user_id() TO jovix_app;

-- 3. Application User Profiles (1-to-1 unique sync of both email & Google Neon Auth users)
CREATE TABLE IF NOT EXISTS public.user_profiles (
  user_id UUID PRIMARY KEY,
  email TEXT NOT NULL,
  full_name TEXT NOT NULL DEFAULT '',
  avatar_url TEXT,
  email_verified BOOLEAN NOT NULL DEFAULT FALSE,
  primary_auth_provider TEXT NOT NULL DEFAULT 'credential',
  auth_providers TEXT[] NOT NULL DEFAULT ARRAY['credential']::TEXT[],
  onboarding_completed BOOLEAN NOT NULL DEFAULT FALSE,
  last_sign_in_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_user_profiles_email_lower
  ON public.user_profiles (lower(email));

-- 4. Business Workspaces created during onboarding (supports multi-workspace later)
CREATE TABLE IF NOT EXISTS public.workspaces (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.user_profiles(user_id) ON DELETE CASCADE,
  business_name TEXT NOT NULL,
  industry TEXT NOT NULL,
  business_model TEXT NOT NULL DEFAULT 'b2c',
  currency TEXT NOT NULL DEFAULT 'IDR',
  reporting_cadence TEXT NOT NULL DEFAULT 'monthly',
  team_size TEXT,
  monthly_revenue NUMERIC(18, 2),
  monthly_expenses NUMERIC(18, 2),
  target_margin_pct NUMERIC(5, 2),
  primary_goal TEXT,
  business_story TEXT,
  key_challenges TEXT,
  onboarding_mode TEXT NOT NULL DEFAULT 'guided',
  kpi_dictionary JSONB NOT NULL DEFAULT '[]'::jsonb,
  status TEXT NOT NULL DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_workspaces_user_created
  ON public.workspaces (user_id, created_at DESC);

-- 5. Uploaded Documents & Guided Input Sources (references private Neon Object Storage bucket)
CREATE TABLE IF NOT EXISTS public.data_sources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.user_profiles(user_id) ON DELETE CASCADE,
  source_type TEXT NOT NULL,
  file_name TEXT,
  mime_type TEXT,
  file_size_bytes BIGINT,
  storage_key TEXT,
  file_sha256 TEXT,
  period_label TEXT,
  status TEXT NOT NULL DEFAULT 'uploaded',
  extracted_summary JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_data_sources_user_workspace
  ON public.data_sources (user_id, workspace_id, created_at DESC);

CREATE UNIQUE INDEX IF NOT EXISTS idx_data_sources_workspace_hash
  ON public.data_sources (workspace_id, file_sha256)
  WHERE file_sha256 IS NOT NULL;

-- 6. Grants for RLS-enforced application role
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE
  public.user_profiles,
  public.workspaces,
  public.data_sources
TO jovix_app;

-- 7. Enable and FORCE Row-Level Security on every business table
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_profiles FORCE ROW LEVEL SECURITY;

ALTER TABLE public.workspaces ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workspaces FORCE ROW LEVEL SECURITY;

ALTER TABLE public.data_sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.data_sources FORCE ROW LEVEL SECURITY;

-- 8. Explicit RLS policies for user_profiles
DROP POLICY IF EXISTS user_profiles_select_own ON public.user_profiles;
CREATE POLICY user_profiles_select_own ON public.user_profiles
  FOR SELECT TO jovix_app
  USING (user_id = public.current_app_user_id());

DROP POLICY IF EXISTS user_profiles_insert_own ON public.user_profiles;
CREATE POLICY user_profiles_insert_own ON public.user_profiles
  FOR INSERT TO jovix_app
  WITH CHECK (user_id = public.current_app_user_id());

DROP POLICY IF EXISTS user_profiles_update_own ON public.user_profiles;
CREATE POLICY user_profiles_update_own ON public.user_profiles
  FOR UPDATE TO jovix_app
  USING (user_id = public.current_app_user_id())
  WITH CHECK (user_id = public.current_app_user_id());

DROP POLICY IF EXISTS user_profiles_delete_own ON public.user_profiles;
CREATE POLICY user_profiles_delete_own ON public.user_profiles
  FOR DELETE TO jovix_app
  USING (user_id = public.current_app_user_id());

-- 9. Explicit RLS policies for workspaces
DROP POLICY IF EXISTS workspaces_select_own ON public.workspaces;
CREATE POLICY workspaces_select_own ON public.workspaces
  FOR SELECT TO jovix_app
  USING (user_id = public.current_app_user_id());

DROP POLICY IF EXISTS workspaces_insert_own ON public.workspaces;
CREATE POLICY workspaces_insert_own ON public.workspaces
  FOR INSERT TO jovix_app
  WITH CHECK (user_id = public.current_app_user_id());

DROP POLICY IF EXISTS workspaces_update_own ON public.workspaces;
CREATE POLICY workspaces_update_own ON public.workspaces
  FOR UPDATE TO jovix_app
  USING (user_id = public.current_app_user_id())
  WITH CHECK (user_id = public.current_app_user_id());

DROP POLICY IF EXISTS workspaces_delete_own ON public.workspaces;
CREATE POLICY workspaces_delete_own ON public.workspaces
  FOR DELETE TO jovix_app
  USING (user_id = public.current_app_user_id());

-- 10. Explicit RLS policies for data_sources (verifies BOTH user_id AND workspace ownership)
DROP POLICY IF EXISTS data_sources_select_own ON public.data_sources;
CREATE POLICY data_sources_select_own ON public.data_sources
  FOR SELECT TO jovix_app
  USING (user_id = public.current_app_user_id());

DROP POLICY IF EXISTS data_sources_insert_own ON public.data_sources;
CREATE POLICY data_sources_insert_own ON public.data_sources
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

DROP POLICY IF EXISTS data_sources_update_own ON public.data_sources;
CREATE POLICY data_sources_update_own ON public.data_sources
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

DROP POLICY IF EXISTS data_sources_delete_own ON public.data_sources;
CREATE POLICY data_sources_delete_own ON public.data_sources
  FOR DELETE TO jovix_app
  USING (user_id = public.current_app_user_id());

-- 11. Safe idempotent backfill for any existing Neon Auth users (read-only on neon_auth)
INSERT INTO public.user_profiles (
  user_id,
  email,
  full_name,
  avatar_url,
  email_verified,
  primary_auth_provider,
  auth_providers,
  last_sign_in_at,
  created_at,
  updated_at
)
SELECT
  u.id,
  lower(u.email),
  COALESCE(u.name, ''),
  u.image,
  COALESCE(u."emailVerified", FALSE),
  COALESCE(
    (
      SELECT a."providerId"
      FROM neon_auth."account" a
      WHERE a."userId" = u.id
      ORDER BY CASE WHEN a."providerId" = 'google' THEN 0 ELSE 1 END, a."createdAt" ASC
      LIMIT 1
    ),
    'credential'
  ),
  COALESCE(
    (
      SELECT ARRAY_AGG(DISTINCT a."providerId" ORDER BY a."providerId")
      FROM neon_auth."account" a
      WHERE a."userId" = u.id
    ),
    ARRAY['credential']::TEXT[]
  ),
  COALESCE(u."updatedAt", NOW()),
  COALESCE(u."createdAt", NOW()),
  NOW()
FROM neon_auth."user" u
ON CONFLICT (user_id) DO UPDATE SET
  email = EXCLUDED.email,
  full_name = COALESCE(NULLIF(EXCLUDED.full_name, ''), public.user_profiles.full_name),
  avatar_url = COALESCE(EXCLUDED.avatar_url, public.user_profiles.avatar_url),
  email_verified = EXCLUDED.email_verified,
  primary_auth_provider = EXCLUDED.primary_auth_provider,
  auth_providers = EXCLUDED.auth_providers,
  updated_at = NOW();
