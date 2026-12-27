-- Jovix AI — Migration 004: Business Copilot Chat Sessions & Messages (Strict RLS)
-- Depends on Migration 001 (`jovix_app`, `public.current_app_user_id()`, `user_profiles`, `workspaces`).
-- Guarantees strict per-user & per-workspace isolation via FORCE ROW LEVEL SECURITY + NOBYPASSRLS role `jovix_app`.

-- 1. Per-user, per-workspace persistent chat sessions
CREATE TABLE IF NOT EXISTS public.chat_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.user_profiles(user_id) ON DELETE CASCADE,
  title TEXT NOT NULL DEFAULT 'Percakapan Baru' CHECK (char_length(title) BETWEEN 1 AND 160),
  pinned BOOLEAN NOT NULL DEFAULT FALSE,
  last_interaction_id TEXT,
  last_interaction_at TIMESTAMPTZ,
  context_version_hash TEXT NOT NULL DEFAULT '',
  model_used TEXT,
  message_count INTEGER NOT NULL DEFAULT 0 CHECK (message_count >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_chat_sessions_user_workspace_order
  ON public.chat_sessions (user_id, workspace_id, pinned DESC, updated_at DESC);

CREATE INDEX IF NOT EXISTS idx_chat_sessions_workspace_updated
  ON public.chat_sessions (workspace_id, updated_at DESC);

-- 2. Immutable per-session chat message history & structured blocks (follow-ups, citations, scenarios)
CREATE TABLE IF NOT EXISTS public.chat_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES public.chat_sessions(id) ON DELETE CASCADE,
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.user_profiles(user_id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
  input_mode TEXT NOT NULL DEFAULT 'text' CHECK (input_mode IN ('text', 'voice')),
  content TEXT NOT NULL CHECK (char_length(content) >= 1),
  structured_blocks JSONB NOT NULL DEFAULT '{}'::jsonb,
  interaction_id TEXT,
  model_used TEXT,
  token_usage JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_chat_messages_session_created
  ON public.chat_messages (session_id, created_at ASC);

CREATE INDEX IF NOT EXISTS idx_chat_messages_user_session
  ON public.chat_messages (user_id, session_id, created_at DESC);

-- 3. Grant DML privileges exclusively to the NOBYPASSRLS application role
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.chat_sessions TO jovix_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.chat_messages TO jovix_app;

-- 4. Enable and FORCE Row-Level Security on chat_sessions
ALTER TABLE public.chat_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_sessions FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS chat_sessions_select_own ON public.chat_sessions;
CREATE POLICY chat_sessions_select_own ON public.chat_sessions
  FOR SELECT TO jovix_app
  USING (user_id = public.current_app_user_id());

DROP POLICY IF EXISTS chat_sessions_insert_own ON public.chat_sessions;
CREATE POLICY chat_sessions_insert_own ON public.chat_sessions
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

DROP POLICY IF EXISTS chat_sessions_update_own ON public.chat_sessions;
CREATE POLICY chat_sessions_update_own ON public.chat_sessions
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

DROP POLICY IF EXISTS chat_sessions_delete_own ON public.chat_sessions;
CREATE POLICY chat_sessions_delete_own ON public.chat_sessions
  FOR DELETE TO jovix_app
  USING (user_id = public.current_app_user_id());

-- 5. Enable and FORCE Row-Level Security on chat_messages
ALTER TABLE public.chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_messages FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS chat_messages_select_own ON public.chat_messages;
CREATE POLICY chat_messages_select_own ON public.chat_messages
  FOR SELECT TO jovix_app
  USING (user_id = public.current_app_user_id());

DROP POLICY IF EXISTS chat_messages_insert_own ON public.chat_messages;
CREATE POLICY chat_messages_insert_own ON public.chat_messages
  FOR INSERT TO jovix_app
  WITH CHECK (
    user_id = public.current_app_user_id()
    AND EXISTS (
      SELECT 1
      FROM public.chat_sessions s
      WHERE s.id = session_id
        AND s.workspace_id = workspace_id
        AND s.user_id = public.current_app_user_id()
    )
  );

DROP POLICY IF EXISTS chat_messages_update_own ON public.chat_messages;
CREATE POLICY chat_messages_update_own ON public.chat_messages
  FOR UPDATE TO jovix_app
  USING (user_id = public.current_app_user_id())
  WITH CHECK (
    user_id = public.current_app_user_id()
    AND EXISTS (
      SELECT 1
      FROM public.chat_sessions s
      WHERE s.id = session_id
        AND s.workspace_id = workspace_id
        AND s.user_id = public.current_app_user_id()
    )
  );

DROP POLICY IF EXISTS chat_messages_delete_own ON public.chat_messages;
CREATE POLICY chat_messages_delete_own ON public.chat_messages
  FOR DELETE TO jovix_app
  USING (user_id = public.current_app_user_id());
