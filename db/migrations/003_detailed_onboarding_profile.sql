-- Jovix AI — Migration 003: Detailed Onboarding Business Profile JSONB
-- Forward-compatible optional column for structured onboarding inputs
-- (cost breakdown, 3-month trend, sales channels, customer/order metrics, cash & revenue targets).
-- Application layer also mirrors this payload in `public.data_sources.extracted_summary`
-- (`source_type = 'guided_form'`) so deployments stay zero-downtime before/after applying 003.

ALTER TABLE public.workspaces
  ADD COLUMN IF NOT EXISTS detailed_profile JSONB NOT NULL DEFAULT '{}'::jsonb;
