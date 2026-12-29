import crypto from "crypto";
import { sql } from "./db";
import {
  isValidUuid,
  runAsUser,
  type AuthenticatedSessionUser,
} from "./rls";
import {
  getLatestIngestionJob,
  normalizeEnrichedAnalysis,
} from "./ai-jobs";
import { invalidateWorkspaceChatChains } from "./chat-store";
import type {
  IngestionJobDTO,
  ManualMetricOverrideDTO,
  ResolvedConflictOverrideDTO,
  UserMappedMetricDTO,
} from "@/lib/onboarding/ai-types";
import {
  extractOnboardingBaselineValues,
  pruneShadowedMetricOverrides,
} from "@/lib/onboarding/metric-overrides";
import {
  getIndustryOption,
  hasAnyGuidedWorkspaceInput,
  normalizeDetailedProfile,
  type BusinessModelId,
  type CurrencyCode,
  type DataSourceDTO,
  type DetailedOnboardingProfile,
  type IndustryId,
  type OnboardingMode,
  type OnboardingPayload,
  type ReportingCadence,
  type StarterKpi,
  type TeamSizeBand,
  type UserProfileDTO,
  type WorkspaceDTO,
} from "@/lib/onboarding/schema";

interface RawUserProfileRow {
  user_id: string;
  email: string;
  full_name: string;
  avatar_url: string | null;
  email_verified: boolean;
  primary_auth_provider: string;
  auth_providers: string[] | null;
  onboarding_completed: boolean;
}

interface RawWorkspaceRow {
  id: string;
  business_name: string;
  industry: string;
  business_model: string;
  currency: string;
  reporting_cadence: string;
  team_size: string | null;
  monthly_revenue: string | number | null;
  monthly_expenses: string | number | null;
  target_margin_pct: string | number | null;
  primary_goal: string | null;
  business_story: string | null;
  key_challenges: string | null;
  onboarding_mode: string;
  kpi_dictionary: StarterKpi[] | string | null;
  ai_analysis?: unknown;
  status: string;
  updated_at: string | Date;
}

interface RawDataSourceRow {
  id: string;
  workspace_id: string;
  source_type: string;
  file_name: string | null;
  mime_type: string | null;
  file_size_bytes: string | number | null;
  period_label: string | null;
  status: string;
  created_at: string | Date;
}

function toUserProfileDTO(row: RawUserProfileRow): UserProfileDTO {
  return {
    userId: row.user_id,
    email: row.email,
    fullName: row.full_name,
    avatarUrl: row.avatar_url,
    emailVerified: Boolean(row.email_verified),
    primaryAuthProvider: row.primary_auth_provider || "credential",
    authProviders: Array.isArray(row.auth_providers) && row.auth_providers.length > 0
      ? row.auth_providers
      : [row.primary_auth_provider || "credential"],
    onboardingCompleted: Boolean(row.onboarding_completed),
  };
}

function parseNumeric(value: string | number | null | undefined): number | null {
  if (value === null || value === undefined || value === "") return null;
  const parsed = typeof value === "number" ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function parseKpiDictionary(raw: StarterKpi[] | string | null | undefined): StarterKpi[] {
  if (Array.isArray(raw)) return raw;
  if (typeof raw === "string") {
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as StarterKpi[]) : [];
    } catch {
      return [];
    }
  }
  return [];
}

interface RawGuidedSummaryRow {
  workspace_id: string;
  extracted_summary: unknown;
}

function parseJsonObject(raw: unknown): Record<string, unknown> | null {
  if (!raw) return null;
  if (typeof raw === "string") {
    try {
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object"
        ? (parsed as Record<string, unknown>)
        : null;
    } catch {
      return null;
    }
  }
  return typeof raw === "object" ? (raw as Record<string, unknown>) : null;
}

function toWorkspaceDTO(
  row: RawWorkspaceRow,
  detailedProfile?: DetailedOnboardingProfile | null
): WorkspaceDTO {
  return {
    id: row.id,
    businessName: row.business_name,
    industry: row.industry as IndustryId,
    businessModel: row.business_model as BusinessModelId,
    currency: row.currency as CurrencyCode,
    reportingCadence: row.reporting_cadence as ReportingCadence,
    teamSize: (row.team_size as TeamSizeBand | null) ?? null,
    monthlyRevenue: parseNumeric(row.monthly_revenue),
    monthlyExpenses: parseNumeric(row.monthly_expenses),
    targetMarginPct: parseNumeric(row.target_margin_pct),
    primaryGoal: row.primary_goal,
    businessStory: row.business_story,
    keyChallenges: row.key_challenges,
    onboardingMode: row.onboarding_mode as OnboardingMode,
    kpiDictionary: parseKpiDictionary(row.kpi_dictionary),
    detailedProfile: detailedProfile ?? normalizeDetailedProfile(null),
    aiAnalysis: normalizeEnrichedAnalysis(row.ai_analysis),
    status: row.status,
    updatedAt:
      row.updated_at instanceof Date
        ? row.updated_at.toISOString()
        : String(row.updated_at),
  };
}

function toDataSourceDTO(row: RawDataSourceRow): DataSourceDTO {
  return {
    id: row.id,
    workspaceId: row.workspace_id,
    sourceType: row.source_type as DataSourceDTO["sourceType"],
    fileName: row.file_name,
    mimeType: row.mime_type,
    fileSizeBytes: parseNumeric(row.file_size_bytes),
    periodLabel: row.period_label,
    status: row.status,
    createdAt:
      row.created_at instanceof Date
        ? row.created_at.toISOString()
        : String(row.created_at),
  };
}

/**
 * Reads linked auth providers (e.g. `google`, `credential`) from Neon Auth's
 * read-only internal `neon_auth."account"` table without modifying it.
 */
async function resolveUserAuthProviders(userId: string): Promise<{
  primaryProvider: string;
  providers: string[];
}> {
  try {
    const rows = (await sql`
      SELECT DISTINCT "providerId" AS provider_id
      FROM neon_auth."account"
      WHERE "userId" = ${userId}::uuid
      ORDER BY "providerId" ASC
    `) as Array<{ provider_id: string }>;

    const providers = rows
      .map((r) => String(r.provider_id || "").trim().toLowerCase())
      .filter(Boolean);

    if (providers.length === 0) {
      return { primaryProvider: "credential", providers: ["credential"] };
    }

    const primaryProvider = providers.includes("google")
      ? "google"
      : providers[0];

    return { primaryProvider, providers };
  } catch (error) {
    console.error("[user-sync] failed reading auth providers", error);
    return { primaryProvider: "credential", providers: ["credential"] };
  }
}

/**
 * Guarantees that any authenticated Neon Auth user (email/password OR Google OAuth)
 * is uniquely synced into `public.user_profiles` under strict RLS.
 */
export async function syncAuthenticatedUser(
  user: AuthenticatedSessionUser
): Promise<UserProfileDTO> {
  const { primaryProvider, providers } = await resolveUserAuthProviders(user.id);

  try {
    return await upsertUserProfile(user, primaryProvider, providers);
  } catch (error) {
    const pgCode = (error as { code?: string } | null)?.code;
    if (pgCode !== "23505") throw error;
    if (!user.emailVerified) throw error;

    // Email is still held by a profile whose Neon Auth user was deleted (orphan).
    // Reclaim it via the SECURITY DEFINER guard (verifies caller owns the email in
    // neon_auth AND the conflicting owner no longer exists), then retry once.
    let reclaimed = 0;
    try {
      const [rows] = await runAsUser(user.id, (txn) => [
        txn`SELECT public.reclaim_orphan_profile_email(${user.email}) AS reclaimed`,
      ]);
      reclaimed = Number((rows?.[0] as { reclaimed?: number } | undefined)?.reclaimed ?? 0);
    } catch (reclaimErr) {
      console.error("[user-sync] orphan email reclaim unavailable", {
        code: (reclaimErr as { code?: string } | null)?.code,
      });
      throw error;
    }
    if (reclaimed <= 0) throw error;
    return upsertUserProfile(user, primaryProvider, providers);
  }
}

async function upsertUserProfile(
  user: AuthenticatedSessionUser,
  primaryProvider: string,
  providers: string[]
): Promise<UserProfileDTO> {
  const [profileRows] = await runAsUser(user.id, (txn) => [
    txn`
      INSERT INTO public.user_profiles (
        user_id,
        email,
        full_name,
        avatar_url,
        email_verified,
        primary_auth_provider,
        auth_providers,
        last_sign_in_at,
        updated_at
      )
      VALUES (
        ${user.id}::uuid,
        ${user.email},
        ${user.name},
        ${user.image},
        ${user.emailVerified},
        ${primaryProvider},
        ${providers}::text[],
        NOW(),
        NOW()
      )
      ON CONFLICT (user_id) DO UPDATE SET
        email = EXCLUDED.email,
        full_name = COALESCE(NULLIF(EXCLUDED.full_name, ''), public.user_profiles.full_name),
        avatar_url = COALESCE(EXCLUDED.avatar_url, public.user_profiles.avatar_url),
        email_verified = EXCLUDED.email_verified,
        primary_auth_provider = EXCLUDED.primary_auth_provider,
        auth_providers = EXCLUDED.auth_providers,
        last_sign_in_at = NOW(),
        updated_at = NOW()
      RETURNING
        user_id,
        email,
        full_name,
        avatar_url,
        email_verified,
        primary_auth_provider,
        auth_providers,
        onboarding_completed
    `,
  ]);

  const row = profileRows?.[0] as unknown as RawUserProfileRow | undefined;
  if (!row) {
    throw new Error("Failed to sync user profile under RLS");
  }

  return toUserProfileDTO(row);
}

export interface OnboardingState {
  profile: UserProfileDTO;
  workspace: WorkspaceDTO | null;
  dataSources: DataSourceDTO[];
  latestJob: IngestionJobDTO | null;
}

/**
 * Syncs the authenticated user and loads their RLS-isolated workspace & uploaded documents.
 */
export async function getOnboardingState(
  user: AuthenticatedSessionUser
): Promise<OnboardingState> {
  const profile = await syncAuthenticatedUser(user);

  const [workspaceRows, sourceRows, guidedRows] = await runAsUser(user.id, (txn) => [
    txn`
      SELECT
        id,
        business_name,
        industry,
        business_model,
        currency,
        reporting_cadence,
        team_size,
        monthly_revenue,
        monthly_expenses,
        target_margin_pct,
        primary_goal,
        business_story,
        key_challenges,
        onboarding_mode,
        kpi_dictionary,
        ai_analysis,
        status,
        updated_at
      FROM public.workspaces
      ORDER BY
        CASE WHEN status = 'active' THEN 0 ELSE 1 END,
        updated_at DESC
      LIMIT 1
    `,
    txn`
      SELECT
        id,
        workspace_id,
        source_type,
        file_name,
        mime_type,
        file_size_bytes,
        period_label,
        status,
        created_at
      FROM public.data_sources
      WHERE source_type IN ('pdf', 'csv', 'xlsx')
        AND workspace_id = (
          SELECT id
          FROM public.workspaces
          ORDER BY
            CASE WHEN status = 'active' THEN 0 ELSE 1 END,
            updated_at DESC
          LIMIT 1
        )
      ORDER BY created_at DESC
      LIMIT 20
    `,
    txn`
      SELECT
        workspace_id,
        extracted_summary
      FROM public.data_sources
      WHERE source_type = 'guided_form'
        AND workspace_id = (
          SELECT id
          FROM public.workspaces
          ORDER BY
            CASE WHEN status = 'active' THEN 0 ELSE 1 END,
            updated_at DESC
          LIMIT 1
        )
      ORDER BY updated_at DESC
      LIMIT 1
    `,
  ]);

  const rawWorkspace = workspaceRows?.[0] as unknown as RawWorkspaceRow | undefined;
  const guidedRow = (guidedRows as unknown as RawGuidedSummaryRow[])?.[0];
  const detailedProfile = normalizeDetailedProfile(
    parseJsonObject(guidedRow?.extracted_summary)
  );
  const workspace = rawWorkspace
    ? toWorkspaceDTO(rawWorkspace, detailedProfile)
    : null;
  const dataSources = (sourceRows as unknown as RawDataSourceRow[]).map(toDataSourceDTO);
  const latestJob = workspace
    ? await getLatestIngestionJob(user.id, workspace.id)
    : null;

  return { profile, workspace, dataSources, latestJob };
}

export interface WorkspaceSaveContext {
  targetWorkspaceId: string | null;
  isExistingActive: boolean;
  uploadedCount: number;
}

/**
 * Resolves the authenticated user's target workspace and attached document count
 * under strict RLS before validating an onboarding/edit-setup submission.
 */
export async function getWorkspaceSaveContext(
  userId: string,
  requestedWorkspaceId?: string | null
): Promise<WorkspaceSaveContext> {
  const validRequestedId =
    requestedWorkspaceId && isValidUuid(requestedWorkspaceId)
      ? requestedWorkspaceId
      : null;

  const [wsRows] = await runAsUser(userId, (txn) => [
    validRequestedId
      ? txn`
          SELECT id, status
          FROM public.workspaces
          ORDER BY
            CASE WHEN id = ${validRequestedId}::uuid THEN 0 ELSE 1 END,
            CASE WHEN status = 'active' THEN 0 ELSE 1 END,
            updated_at DESC
          LIMIT 1
        `
      : txn`
          SELECT id, status
          FROM public.workspaces
          ORDER BY
            CASE WHEN status = 'active' THEN 0 ELSE 1 END,
            updated_at DESC
          LIMIT 1
        `,
  ]);

  const ws = wsRows?.[0] as { id?: string; status?: string } | undefined;
  if (!ws?.id) {
    return {
      targetWorkspaceId: null,
      isExistingActive: false,
      uploadedCount: 0,
    };
  }

  const uploadedCount = await countWorkspaceDocuments(userId, ws.id);
  return {
    targetWorkspaceId: ws.id,
    isExistingActive: ws.status === "active",
    uploadedCount,
  };
}

/**
 * Ensures the authenticated user has a draft/active workspace before attaching uploaded files.
 */
export async function ensureWorkspaceForUpload(
  user: AuthenticatedSessionUser,
  requestedWorkspaceId?: string | null
): Promise<string> {
  await syncAuthenticatedUser(user);

  const validRequestedId =
    requestedWorkspaceId && isValidUuid(requestedWorkspaceId)
      ? requestedWorkspaceId
      : null;

  const [existingRows] = await runAsUser(user.id, (txn) => [
    validRequestedId
      ? txn`
          SELECT id
          FROM public.workspaces
          ORDER BY
            CASE WHEN id = ${validRequestedId}::uuid THEN 0 ELSE 1 END,
            CASE WHEN status = 'active' THEN 0 ELSE 1 END,
            updated_at DESC
          LIMIT 1
        `
      : txn`
          SELECT id
          FROM public.workspaces
          ORDER BY
            CASE WHEN status = 'active' THEN 0 ELSE 1 END,
            updated_at DESC
          LIMIT 1
        `,
  ]);

  const existing = existingRows?.[0] as { id?: string } | undefined;
  if (existing?.id) {
    return existing.id;
  }

  const defaultKpis = getIndustryOption("other").starterKpis;
  const [createdRows] = await runAsUser(user.id, (txn) => [
    txn`
      INSERT INTO public.workspaces (
        user_id,
        business_name,
        industry,
        business_model,
        currency,
        reporting_cadence,
        onboarding_mode,
        kpi_dictionary,
        status
      )
      VALUES (
        ${user.id}::uuid,
        ${"Untitled Business"},
        ${"other"},
        ${"b2c"},
        ${"IDR"},
        ${"monthly"},
        ${"document"},
        ${JSON.stringify(defaultKpis)}::jsonb,
        ${"draft"}
      )
      RETURNING id
    `,
  ]);

  const created = createdRows?.[0] as { id?: string } | undefined;
  if (!created?.id) {
    throw new Error("Could not create draft workspace for file upload");
  }

  return created.id;
}

export async function findDuplicateDataSource(
  userId: string,
  workspaceId: string,
  fileSha256: string
): Promise<boolean> {
  const [rows] = await runAsUser(userId, (txn) => [
    txn`
      SELECT id
      FROM public.data_sources
      WHERE workspace_id = ${workspaceId}::uuid
        AND file_sha256 = ${fileSha256}
      LIMIT 1
    `,
  ]);
  return rows.length > 0;
}

export async function recordUploadedDataSource(params: {
  userId: string;
  workspaceId: string;
  sourceType: "pdf" | "csv" | "xlsx";
  fileName: string;
  mimeType: string;
  fileSizeBytes: number;
  storageKey: string;
  fileSha256: string;
  periodLabel: string | null;
}): Promise<{ dataSource: DataSourceDTO; workspaceStatus: string }> {
  const [rows, wsRows] = await runAsUser(params.userId, (txn) => [
    txn`
      INSERT INTO public.data_sources (
        workspace_id,
        user_id,
        source_type,
        file_name,
        mime_type,
        file_size_bytes,
        storage_key,
        file_sha256,
        period_label,
        status
      )
      VALUES (
        ${params.workspaceId}::uuid,
        ${params.userId}::uuid,
        ${params.sourceType},
        ${params.fileName},
        ${params.mimeType},
        ${params.fileSizeBytes},
        ${params.storageKey},
        ${params.fileSha256},
        ${params.periodLabel},
        ${"uploaded"}
      )
      RETURNING
        id,
        workspace_id,
        source_type,
        file_name,
        mime_type,
        file_size_bytes,
        period_label,
        status,
        created_at
    `,
    txn`
      UPDATE public.workspaces
      SET updated_at = NOW()
      WHERE id = ${params.workspaceId}::uuid
      RETURNING status
    `,
  ]);

  const row = rows?.[0] as unknown as RawDataSourceRow | undefined;
  if (!row) {
    throw new Error("Failed to save uploaded source metadata");
  }
  const wsStatus = (wsRows?.[0] as { status?: string } | undefined)?.status ?? "draft";
  await invalidateWorkspaceChatChains(params.userId, params.workspaceId);
  return {
    dataSource: toDataSourceDTO(row),
    workspaceStatus: wsStatus,
  };
}

export async function deleteUploadedDataSource(
  userId: string,
  sourceId: string
): Promise<{
  storageKey: string | null;
  workspaceId: string | null;
  workspaceStatus: string | null;
} | null> {
  const [rows] = await runAsUser(userId, (txn) => [
    txn`
      DELETE FROM public.data_sources
      WHERE id = ${sourceId}::uuid
        AND source_type IN ('pdf', 'csv', 'xlsx')
      RETURNING workspace_id, storage_key
    `,
  ]);

  const row = rows?.[0] as
    | { workspace_id?: string | null; storage_key?: string | null }
    | undefined;
  if (!row) return null;

  let workspaceStatus: string | null = null;
  if (row.workspace_id && isValidUuid(row.workspace_id)) {
    const [wsInfoRows] = await runAsUser(userId, (txn) => [
      txn`
        SELECT industry, status
        FROM public.workspaces
        WHERE id = ${row.workspace_id}::uuid
        LIMIT 1
      `,
    ]);
    const wsInfo = wsInfoRows?.[0] as
      | { industry?: string; status?: string }
      | undefined;
    workspaceStatus = wsInfo?.status ?? null;
    const starterKpisJson = JSON.stringify(
      getIndustryOption(wsInfo?.industry).starterKpis
    );

    // Only wipe the AI snapshot when NO uploaded document remains. When other documents
    // remain, keep the snapshot (deleted-file citations are already filtered out on read)
    // so the dashboard never flashes empty while the background re-analysis refreshes it.
    await runAsUser(userId, (txn) => [
      txn`
        UPDATE public.workspaces
        SET
          ai_analysis = NULL,
          latest_ingestion_job_id = NULL,
          kpi_dictionary = ${starterKpisJson}::jsonb,
          updated_at = NOW()
        WHERE id = ${row.workspace_id}::uuid
          AND NOT EXISTS (
            SELECT 1
            FROM public.data_sources
            WHERE workspace_id = ${row.workspace_id}::uuid
              AND source_type IN ('pdf', 'csv', 'xlsx')
          )
      `,
      txn`
        UPDATE public.workspaces
        SET updated_at = NOW()
        WHERE id = ${row.workspace_id}::uuid
      `,
    ]);
    await invalidateWorkspaceChatChains(userId, row.workspace_id);
  }

  return {
    storageKey: row.storage_key ?? null,
    workspaceId: row.workspace_id ?? null,
    workspaceStatus,
  };
}

export async function countWorkspaceDocuments(
  userId: string,
  workspaceId?: string | null
): Promise<number> {
  const [rows] = await runAsUser(userId, (txn) => [
    workspaceId && isValidUuid(workspaceId)
      ? txn`
          SELECT count(*)::int AS total
          FROM public.data_sources
          WHERE workspace_id = ${workspaceId}::uuid
            AND source_type IN ('pdf', 'csv', 'xlsx')
        `
      : txn`
          SELECT count(*)::int AS total
          FROM public.data_sources
          WHERE source_type IN ('pdf', 'csv', 'xlsx')
        `,
  ]);

  const row = rows?.[0] as { total?: number } | undefined;
  return Number(row?.total ?? 0);
}

export interface SaveOnboardingResult extends OnboardingState {
  inputsChanged: boolean;
}

/**
 * Atomically saves the user's onboarding business profile, updates/clears guided_form
 * structured inputs, invalidates stale AI snapshots whenever any field was added/changed/removed,
 * and marks onboarding complete inside a single RLS-enforced transaction.
 */
export async function saveOnboardingWorkspace(
  user: AuthenticatedSessionUser,
  payload: OnboardingPayload
): Promise<SaveOnboardingResult> {
  await syncAuthenticatedUser(user);

  const industryMeta = getIndustryOption(payload.industry);
  const kpiJson = JSON.stringify(industryMeta.starterKpis);

  const validDraftId =
    payload.draftWorkspaceId && isValidUuid(payload.draftWorkspaceId)
      ? payload.draftWorkspaceId
      : null;

  for (let attempt = 0; attempt < MAX_OVERRIDE_CAS_ATTEMPTS; attempt++) {
    const saved = await trySaveOnboardingWorkspaceOnce(
      user,
      payload,
      validDraftId,
      kpiJson
    );
    if (saved) {
      return saved;
    }
  }

  throw new MetricOverrideConflictError();
}

async function trySaveOnboardingWorkspaceOnce(
  user: AuthenticatedSessionUser,
  payload: OnboardingPayload,
  validDraftId: string | null,
  kpiJson: string
): Promise<SaveOnboardingResult | null> {
  // 1. Resolve existing workspace + existing guided_form profile under RLS to detect exact edits/removals
  const [existingRows, existingGuidedRows] = await runAsUser(user.id, (txn) => [
    validDraftId
      ? txn`
          SELECT
            id,
            business_name,
            industry,
            business_model,
            currency,
            reporting_cadence,
            team_size,
            monthly_revenue,
            monthly_expenses,
            target_margin_pct,
            primary_goal,
            business_story,
            key_challenges,
            onboarding_mode,
            status
          FROM public.workspaces
          ORDER BY
            CASE WHEN id = ${validDraftId}::uuid THEN 0 ELSE 1 END,
            CASE WHEN status = 'active' THEN 0 ELSE 1 END,
            updated_at DESC
          LIMIT 1
        `
      : txn`
          SELECT
            id,
            business_name,
            industry,
            business_model,
            currency,
            reporting_cadence,
            team_size,
            monthly_revenue,
            monthly_expenses,
            target_margin_pct,
            primary_goal,
            business_story,
            key_challenges,
            onboarding_mode,
            status
          FROM public.workspaces
          ORDER BY
            CASE WHEN status = 'active' THEN 0 ELSE 1 END,
            updated_at DESC
          LIMIT 1
        `,
    validDraftId
      ? txn`
          SELECT id, workspace_id, extracted_summary
          FROM public.data_sources
          WHERE source_type = 'guided_form'
            AND workspace_id = (
              SELECT id
              FROM public.workspaces
              ORDER BY
                CASE WHEN id = ${validDraftId}::uuid THEN 0 ELSE 1 END,
                CASE WHEN status = 'active' THEN 0 ELSE 1 END,
                updated_at DESC
              LIMIT 1
            )
          ORDER BY updated_at DESC
          LIMIT 1
        `
      : txn`
          SELECT id, workspace_id, extracted_summary
          FROM public.data_sources
          WHERE source_type = 'guided_form'
            AND workspace_id = (
              SELECT id
              FROM public.workspaces
              ORDER BY
                CASE WHEN status = 'active' THEN 0 ELSE 1 END,
                updated_at DESC
              LIMIT 1
            )
          ORDER BY updated_at DESC
          LIMIT 1
        `,
  ]);

  const existingWs = existingRows?.[0] as unknown as RawWorkspaceRow | undefined;
  const targetWorkspaceId = existingWs?.id ?? null;
  const resolvedWorkspaceId = targetWorkspaceId ?? crypto.randomUUID();

  const existingGuided = targetWorkspaceId
    ? (
        existingGuidedRows as unknown as Array<RawGuidedSummaryRow & { id: string }>
      ).find((g) => g.workspace_id === targetWorkspaceId)
    : undefined;
  const prevGuidedId = existingGuided?.id ?? null;
  const previousDetailedProfile = normalizeDetailedProfile(
    parseJsonObject(existingGuided?.extracted_summary)
  );
  const incomingNormalized = normalizeDetailedProfile(payload.detailedProfile);
  // Preserve existing dashboard metricOverrides unless caller explicitly supplies them,
  // then drop overrides that would shadow an Onboarding field the user just changed.
  const mergedOverrides = {
    manualValues: {
      ...(previousDetailedProfile.metricOverrides?.manualValues ?? {}),
      ...(incomingNormalized.metricOverrides?.manualValues ?? {}),
    },
    mappedUnmappedItems: {
      ...(previousDetailedProfile.metricOverrides?.mappedUnmappedItems ?? {}),
      ...(incomingNormalized.metricOverrides?.mappedUnmappedItems ?? {}),
    },
    resolvedConflicts: {
      ...(previousDetailedProfile.metricOverrides?.resolvedConflicts ?? {}),
      ...(incomingNormalized.metricOverrides?.resolvedConflicts ?? {}),
    },
  };
  const prevBaseline = existingWs
    ? extractOnboardingBaselineValues({
        monthlyRevenue: parseNumeric(existingWs.monthly_revenue),
        monthlyExpenses: parseNumeric(existingWs.monthly_expenses),
        detailedProfile: previousDetailedProfile,
      })
    : {};
  const nextBaseline = extractOnboardingBaselineValues({
    monthlyRevenue: payload.monthlyRevenue,
    monthlyExpenses: payload.monthlyExpenses,
    detailedProfile: incomingNormalized,
  });
  const normalizedIncomingDetailed: DetailedOnboardingProfile = {
    ...incomingNormalized,
    metricOverrides: pruneShadowedMetricOverrides(
      mergedOverrides,
      prevBaseline,
      nextBaseline
    ),
  };

  const inputsChanged =
    !existingWs ||
    existingWs.status !== "active" ||
    existingWs.business_name !== payload.businessName ||
    existingWs.industry !== payload.industry ||
    existingWs.business_model !== payload.businessModel ||
    existingWs.currency !== payload.currency ||
    existingWs.reporting_cadence !== payload.reportingCadence ||
    (existingWs.team_size ?? null) !== (payload.teamSize ?? null) ||
    parseNumeric(existingWs.monthly_revenue) !== payload.monthlyRevenue ||
    parseNumeric(existingWs.monthly_expenses) !== payload.monthlyExpenses ||
    parseNumeric(existingWs.target_margin_pct) !== payload.targetMarginPct ||
    (existingWs.primary_goal ?? null) !== (payload.primaryGoal ?? null) ||
    (existingWs.business_story ?? null) !== (payload.businessStory ?? null) ||
    (existingWs.key_challenges ?? null) !== (payload.keyChallenges ?? null) ||
    JSON.stringify(previousDetailedProfile) !==
      JSON.stringify(normalizedIncomingDetailed);

  const hasGuidedContext = hasAnyGuidedWorkspaceInput({
    monthlyRevenue: payload.monthlyRevenue,
    monthlyExpenses: payload.monthlyExpenses,
    targetMarginPct: payload.targetMarginPct,
    primaryGoal: payload.primaryGoal,
    businessStory: payload.businessStory,
    keyChallenges: payload.keyChallenges,
    detailedProfile: normalizedIncomingDetailed,
  });

  const guidedSummary = JSON.stringify({
    businessName: payload.businessName,
    industry: payload.industry,
    currency: payload.currency,
    monthlyRevenue: payload.monthlyRevenue,
    monthlyExpenses: payload.monthlyExpenses,
    targetMarginPct: payload.targetMarginPct,
    primaryGoal: payload.primaryGoal,
    keyChallenges: payload.keyChallenges,
    detailedProfile: normalizedIncomingDetailed,
  });

  // 2. Single atomic RLS transaction with workspace row lock + guided_form CAS so concurrent
  //    dashboard metric overrides in another tab are never silently overwritten.
  let txResults: Record<string, unknown>[][];
  try {
    txResults = await runAsUser(user.id, (txn) => {
      const setupQueries = targetWorkspaceId
        ? [
            txn`SET LOCAL lock_timeout = '4000ms'`,
            txn`
              SELECT id
              FROM public.workspaces
              WHERE id = ${targetWorkspaceId}::uuid
              FOR UPDATE
            `,
          ]
        : [txn`SET LOCAL lock_timeout = '4000ms'`];

      const upsertWorkspaceQuery = targetWorkspaceId
        ? inputsChanged
          ? prevGuidedId
            ? txn`
                UPDATE public.workspaces
                SET
                  business_name = ${payload.businessName},
                  industry = ${payload.industry},
                  business_model = ${payload.businessModel},
                  currency = ${payload.currency},
                  reporting_cadence = ${payload.reportingCadence},
                  team_size = ${payload.teamSize},
                  monthly_revenue = ${payload.monthlyRevenue},
                  monthly_expenses = ${payload.monthlyExpenses},
                  target_margin_pct = ${payload.targetMarginPct},
                  primary_goal = ${payload.primaryGoal},
                  business_story = ${payload.businessStory},
                  key_challenges = ${payload.keyChallenges},
                  onboarding_mode = ${payload.onboardingMode},
                  kpi_dictionary = ${kpiJson}::jsonb,
                  ai_analysis = NULL,
                  latest_ingestion_job_id = NULL,
                  status = ${"active"},
                  updated_at = NOW()
                WHERE id = ${targetWorkspaceId}::uuid
                  AND EXISTS (
                    SELECT 1
                    FROM public.data_sources
                    WHERE id = ${prevGuidedId}::uuid
                      AND workspace_id = ${targetWorkspaceId}::uuid
                      AND source_type = 'guided_form'
                  )
                RETURNING
                  id,
                  business_name,
                  industry,
                  business_model,
                  currency,
                  reporting_cadence,
                  team_size,
                  monthly_revenue,
                  monthly_expenses,
                  target_margin_pct,
                  primary_goal,
                  business_story,
                  key_challenges,
                  onboarding_mode,
                  kpi_dictionary,
                  ai_analysis,
                  status,
                  updated_at
              `
            : txn`
                UPDATE public.workspaces
                SET
                  business_name = ${payload.businessName},
                  industry = ${payload.industry},
                  business_model = ${payload.businessModel},
                  currency = ${payload.currency},
                  reporting_cadence = ${payload.reportingCadence},
                  team_size = ${payload.teamSize},
                  monthly_revenue = ${payload.monthlyRevenue},
                  monthly_expenses = ${payload.monthlyExpenses},
                  target_margin_pct = ${payload.targetMarginPct},
                  primary_goal = ${payload.primaryGoal},
                  business_story = ${payload.businessStory},
                  key_challenges = ${payload.keyChallenges},
                  onboarding_mode = ${payload.onboardingMode},
                  kpi_dictionary = ${kpiJson}::jsonb,
                  ai_analysis = NULL,
                  latest_ingestion_job_id = NULL,
                  status = ${"active"},
                  updated_at = NOW()
                WHERE id = ${targetWorkspaceId}::uuid
                  AND NOT EXISTS (
                    SELECT 1
                    FROM public.data_sources
                    WHERE workspace_id = ${targetWorkspaceId}::uuid
                      AND source_type = 'guided_form'
                  )
                RETURNING
                  id,
                  business_name,
                  industry,
                  business_model,
                  currency,
                  reporting_cadence,
                  team_size,
                  monthly_revenue,
                  monthly_expenses,
                  target_margin_pct,
                  primary_goal,
                  business_story,
                  key_challenges,
                  onboarding_mode,
                  kpi_dictionary,
                  ai_analysis,
                  status,
                  updated_at
              `
          : prevGuidedId
            ? txn`
                UPDATE public.workspaces
                SET
                  onboarding_mode = ${payload.onboardingMode},
                  status = ${"active"},
                  updated_at = NOW()
                WHERE id = ${targetWorkspaceId}::uuid
                  AND EXISTS (
                    SELECT 1
                    FROM public.data_sources
                    WHERE id = ${prevGuidedId}::uuid
                      AND workspace_id = ${targetWorkspaceId}::uuid
                      AND source_type = 'guided_form'
                  )
                RETURNING
                  id,
                  business_name,
                  industry,
                  business_model,
                  currency,
                  reporting_cadence,
                  team_size,
                  monthly_revenue,
                  monthly_expenses,
                  target_margin_pct,
                  primary_goal,
                  business_story,
                  key_challenges,
                  onboarding_mode,
                  kpi_dictionary,
                  ai_analysis,
                  status,
                  updated_at
              `
            : txn`
                UPDATE public.workspaces
                SET
                  onboarding_mode = ${payload.onboardingMode},
                  status = ${"active"},
                  updated_at = NOW()
                WHERE id = ${targetWorkspaceId}::uuid
                  AND NOT EXISTS (
                    SELECT 1
                    FROM public.data_sources
                    WHERE workspace_id = ${targetWorkspaceId}::uuid
                      AND source_type = 'guided_form'
                  )
                RETURNING
                  id,
                  business_name,
                  industry,
                  business_model,
                  currency,
                  reporting_cadence,
                  team_size,
                  monthly_revenue,
                  monthly_expenses,
                  target_margin_pct,
                  primary_goal,
                  business_story,
                  key_challenges,
                  onboarding_mode,
                  kpi_dictionary,
                  ai_analysis,
                  status,
                  updated_at
              `
        : txn`
            INSERT INTO public.workspaces (
              id,
              user_id,
              business_name,
              industry,
              business_model,
              currency,
              reporting_cadence,
              team_size,
              monthly_revenue,
              monthly_expenses,
              target_margin_pct,
              primary_goal,
              business_story,
              key_challenges,
              onboarding_mode,
              kpi_dictionary,
              status
            )
            VALUES (
              ${resolvedWorkspaceId}::uuid,
              ${user.id}::uuid,
              ${payload.businessName},
              ${payload.industry},
              ${payload.businessModel},
              ${payload.currency},
              ${payload.reportingCadence},
              ${payload.teamSize},
              ${payload.monthlyRevenue},
              ${payload.monthlyExpenses},
              ${payload.targetMarginPct},
              ${payload.primaryGoal},
              ${payload.businessStory},
              ${payload.keyChallenges},
              ${payload.onboardingMode},
              ${kpiJson}::jsonb,
              ${"active"}
            )
            RETURNING
              id,
              business_name,
              industry,
              business_model,
              currency,
              reporting_cadence,
              team_size,
              monthly_revenue,
              monthly_expenses,
              target_margin_pct,
              primary_goal,
              business_story,
              key_challenges,
              onboarding_mode,
              kpi_dictionary,
              ai_analysis,
              status,
              updated_at
          `;

      const markCompleteQuery = txn`
        UPDATE public.user_profiles
        SET
          onboarding_completed = TRUE,
          updated_at = NOW()
        WHERE user_id = ${user.id}::uuid
        RETURNING
          user_id,
          email,
          full_name,
          avatar_url,
          email_verified,
          primary_auth_provider,
          auth_providers,
          onboarding_completed
      `;

      const syncGuidedQuery = hasGuidedContext
        ? prevGuidedId
          ? txn`
              WITH del AS (
                DELETE FROM public.data_sources
                WHERE workspace_id = ${resolvedWorkspaceId}::uuid
                  AND source_type = 'guided_form'
                  AND EXISTS (
                    SELECT 1
                    FROM public.data_sources
                    WHERE id = ${prevGuidedId}::uuid
                      AND workspace_id = ${resolvedWorkspaceId}::uuid
                      AND source_type = 'guided_form'
                  )
                RETURNING id
              )
              INSERT INTO public.data_sources (
                workspace_id,
                user_id,
                source_type,
                file_name,
                status,
                extracted_summary
              )
              SELECT
                ${resolvedWorkspaceId}::uuid,
                ${user.id}::uuid,
                ${"guided_form"},
                ${"Guided Business Profile"},
                ${"ready_preview"},
                ${guidedSummary}::jsonb
              WHERE EXISTS (SELECT 1 FROM del)
              RETURNING id
            `
          : txn`
              INSERT INTO public.data_sources (
                workspace_id,
                user_id,
                source_type,
                file_name,
                status,
                extracted_summary
              )
              SELECT
                ${resolvedWorkspaceId}::uuid,
                ${user.id}::uuid,
                ${"guided_form"},
                ${"Guided Business Profile"},
                ${"ready_preview"},
                ${guidedSummary}::jsonb
              WHERE NOT EXISTS (
                SELECT 1
                FROM public.data_sources
                WHERE workspace_id = ${resolvedWorkspaceId}::uuid
                  AND source_type = 'guided_form'
              )
              RETURNING id
            `
        : prevGuidedId
          ? txn`
              DELETE FROM public.data_sources
              WHERE workspace_id = ${resolvedWorkspaceId}::uuid
                AND source_type = 'guided_form'
                AND EXISTS (
                  SELECT 1
                  FROM public.data_sources
                  WHERE id = ${prevGuidedId}::uuid
                    AND workspace_id = ${resolvedWorkspaceId}::uuid
                    AND source_type = 'guided_form'
                )
              RETURNING id
            `
          : txn`SELECT 1 AS noop`;

      const selectSourcesQuery = txn`
        SELECT
          id,
          workspace_id,
          source_type,
          file_name,
          mime_type,
          file_size_bytes,
          period_label,
          status,
          created_at
        FROM public.data_sources
        WHERE workspace_id = ${resolvedWorkspaceId}::uuid
          AND source_type IN ('pdf', 'csv', 'xlsx')
        ORDER BY created_at DESC
        LIMIT 20
      `;

      return [
        ...setupQueries,
        upsertWorkspaceQuery,
        markCompleteQuery,
        syncGuidedQuery,
        selectSourcesQuery,
      ];
    });
  } catch (error) {
    const pgCode = (error as { code?: string } | null)?.code;
    if (pgCode === "23505" || pgCode === "55P03") return null;
    throw error;
  }

  const baseIdx = targetWorkspaceId ? 2 : 1;
  const savedWorkspaceRow = txResults[baseIdx]?.[0] as unknown as
    | RawWorkspaceRow
    | undefined;
  if (!savedWorkspaceRow) {
    // CAS miss: another writer mutated guided_form concurrently -> retry cleanly
    return null;
  }

  const savedProfileRow = txResults[baseIdx + 1]?.[0] as unknown as
    | RawUserProfileRow
    | undefined;
  const sourceRows = txResults[baseIdx + 3] ?? [];

  if (!savedWorkspaceRow || !savedProfileRow) {
    throw new Error("Failed to save onboarding workspace");
  }

  const workspace = toWorkspaceDTO(savedWorkspaceRow, normalizedIncomingDetailed);
  const profile = toUserProfileDTO(savedProfileRow);
  const dataSources = (sourceRows as unknown as RawDataSourceRow[]).map(toDataSourceDTO);
  const latestJob = inputsChanged
    ? null
    : await getLatestIngestionJob(user.id, workspace.id);

  if (inputsChanged) {
    await invalidateWorkspaceChatChains(user.id, workspace.id);
  }

  return { profile, workspace, dataSources, latestJob, inputsChanged };
}

export type MetricOverrideMutation =
  | {
      action: "set_manual";
      entries: Array<{
        metricKey: string;
        value: number;
        periodLabel: string | null;
        note: string | null;
      }>;
    }
  | {
      action: "map_unmapped";
      metricKey: string;
      mapping: Omit<UserMappedMetricDTO, "updatedAt">;
    }
  | {
      action: "clear_override";
      metricKey: string;
    }
  | {
      action: "resolve_conflict";
      metricKey: string;
      resolution: Omit<ResolvedConflictOverrideDTO, "updatedAt">;
    };

export class MetricOverrideConflictError extends Error {
  constructor() {
    super("Concurrent metric update conflict");
    this.name = "MetricOverrideConflictError";
  }
}

const MAX_OVERRIDE_CAS_ATTEMPTS = 3;

/**
 * Atomically persists dashboard micro-manual inputs, 1-click unmapped item mappings,
 * or conflict resolutions strictly inside the authenticated user's RLS context.
 * Uses a workspace row lock + compare-and-swap on the guided_form row id so two
 * concurrent edits can never silently overwrite each other (lost update).
 */
export async function applyWorkspaceMetricOverride(
  user: AuthenticatedSessionUser,
  requestedWorkspaceId: string | null,
  mutation: MetricOverrideMutation
): Promise<OnboardingState> {
  const validRequestedId =
    requestedWorkspaceId && isValidUuid(requestedWorkspaceId)
      ? requestedWorkspaceId
      : null;

  for (let attempt = 0; attempt < MAX_OVERRIDE_CAS_ATTEMPTS; attempt++) {
    const appliedWorkspaceId = await tryApplyMetricOverrideOnce(
      user,
      validRequestedId,
      mutation
    );
    if (appliedWorkspaceId) {
      await invalidateWorkspaceChatChains(user.id, appliedWorkspaceId);
      return getOnboardingState(user);
    }
  }
  throw new MetricOverrideConflictError();
}

/** Returns the workspace id on success, or `null` when a concurrent writer won the CAS. */
async function tryApplyMetricOverrideOnce(
  user: AuthenticatedSessionUser,
  validRequestedId: string | null,
  mutation: MetricOverrideMutation
): Promise<string | null> {
  const [wsRows, guidedRows] = await runAsUser(user.id, (txn) => [
    validRequestedId
      ? txn`
          SELECT
            id,
            business_name,
            industry,
            currency,
            monthly_revenue,
            monthly_expenses,
            target_margin_pct,
            primary_goal,
            key_challenges
          FROM public.workspaces
          WHERE id = ${validRequestedId}::uuid
          LIMIT 1
        `
      : txn`
          SELECT
            id,
            business_name,
            industry,
            currency,
            monthly_revenue,
            monthly_expenses,
            target_margin_pct,
            primary_goal,
            key_challenges
          FROM public.workspaces
          ORDER BY
            CASE WHEN status = 'active' THEN 0 ELSE 1 END,
            updated_at DESC
          LIMIT 1
        `,
    validRequestedId
      ? txn`
          SELECT id, workspace_id, extracted_summary
          FROM public.data_sources
          WHERE source_type = 'guided_form'
            AND workspace_id = ${validRequestedId}::uuid
          ORDER BY updated_at DESC
          LIMIT 1
        `
      : txn`
          SELECT id, workspace_id, extracted_summary
          FROM public.data_sources
          WHERE source_type = 'guided_form'
            AND workspace_id = (
              SELECT id
              FROM public.workspaces
              ORDER BY
                CASE WHEN status = 'active' THEN 0 ELSE 1 END,
                updated_at DESC
              LIMIT 1
            )
          ORDER BY updated_at DESC
          LIMIT 1
        `,
  ]);

  const ws = wsRows?.[0] as
    | {
        id?: string;
        business_name?: string;
        industry?: string;
        currency?: string;
        monthly_revenue?: string | number | null;
        monthly_expenses?: string | number | null;
        target_margin_pct?: string | number | null;
        primary_goal?: string | null;
        key_challenges?: string | null;
      }
    | undefined;

  if (!ws?.id) {
    throw new Error("Workspace not found");
  }

  const workspaceId = ws.id;
  const existingGuided = (
    guidedRows as unknown as Array<RawGuidedSummaryRow & { id: string }>
  ).find((g) => g.workspace_id === workspaceId);
  const prevGuidedId = existingGuided?.id ?? null;
  const existingSummaryObj = parseJsonObject(existingGuided?.extracted_summary) ?? {};
  const detailed = normalizeDetailedProfile(existingSummaryObj);
  const nowIso = new Date().toISOString();

  const manualValues: Record<string, ManualMetricOverrideDTO> = {
    ...(detailed.metricOverrides?.manualValues ?? {}),
  };
  const mappedUnmappedItems: Record<string, UserMappedMetricDTO> = {
    ...(detailed.metricOverrides?.mappedUnmappedItems ?? {}),
  };
  const resolvedConflicts: Record<string, ResolvedConflictOverrideDTO> = {
    ...(detailed.metricOverrides?.resolvedConflicts ?? {}),
  };

  if (mutation.action === "set_manual") {
    for (const entry of mutation.entries) {
      manualValues[entry.metricKey] = {
        value: Math.round(entry.value * 100) / 100,
        periodLabel: entry.periodLabel,
        note: entry.note,
        updatedAt: nowIso,
      };
    }
  } else if (mutation.action === "map_unmapped") {
    // Prevent double-counting the same unmapped document figure under two different KPI keys
    for (const [existingKey, existingMapped] of Object.entries(mappedUnmappedItems)) {
      if (existingMapped.unmappedId === mutation.mapping.unmappedId) {
        delete mappedUnmappedItems[existingKey];
      }
    }
    mappedUnmappedItems[mutation.metricKey] = {
      ...mutation.mapping,
      value: Math.round(mutation.mapping.value * 100) / 100,
      updatedAt: nowIso,
    };
    // Clear any stale lower/conflicting manual override on same key so user's fresh 1-click mapping takes effect immediately
    delete manualValues[mutation.metricKey];
  } else if (mutation.action === "resolve_conflict") {
    resolvedConflicts[mutation.metricKey] = {
      ...mutation.resolution,
      value: Math.round(mutation.resolution.value * 100) / 100,
      updatedAt: nowIso,
    };
  } else if (mutation.action === "clear_override") {
    delete manualValues[mutation.metricKey];
    delete mappedUnmappedItems[mutation.metricKey];
    delete resolvedConflicts[mutation.metricKey];
  }

  const nextDetailed: DetailedOnboardingProfile = {
    ...detailed,
    metricOverrides: {
      manualValues,
      mappedUnmappedItems,
      resolvedConflicts,
    },
  };

  const nextSummaryJson = JSON.stringify({
    ...existingSummaryObj,
    businessName: ws.business_name,
    industry: ws.industry,
    currency: ws.currency,
    monthlyRevenue: parseNumeric(ws.monthly_revenue),
    monthlyExpenses: parseNumeric(ws.monthly_expenses),
    targetMarginPct: parseNumeric(ws.target_margin_pct),
    primaryGoal: ws.primary_goal ?? null,
    keyChallenges: ws.key_challenges ?? null,
    detailedProfile: nextDetailed,
  });

  // Single batch transaction: lock workspace row, then CAS-replace the guided_form row
  // only if it is still the exact row we read (or still absent). A concurrent writer that
  // committed first makes the INSERT affect 0 rows -> caller retries with fresh state.
  let results: Record<string, unknown>[][];
  try {
    results = await runAsUser(user.id, (txn) => [
      txn`SET LOCAL lock_timeout = '4000ms'`,
      txn`
        SELECT id
        FROM public.workspaces
        WHERE id = ${workspaceId}::uuid
        FOR UPDATE
      `,
      prevGuidedId
        ? txn`
            WITH del AS (
              DELETE FROM public.data_sources
              WHERE workspace_id = ${workspaceId}::uuid
                AND source_type = 'guided_form'
                AND EXISTS (
                  SELECT 1
                  FROM public.data_sources
                  WHERE id = ${prevGuidedId}::uuid
                    AND workspace_id = ${workspaceId}::uuid
                    AND source_type = 'guided_form'
                )
              RETURNING id
            )
            INSERT INTO public.data_sources (
              workspace_id,
              user_id,
              source_type,
              file_name,
              status,
              extracted_summary
            )
            SELECT
              ${workspaceId}::uuid,
              ${user.id}::uuid,
              ${"guided_form"},
              ${"Guided Business Profile"},
              ${"ready_preview"},
              ${nextSummaryJson}::jsonb
            WHERE EXISTS (SELECT 1 FROM del)
            RETURNING id
          `
        : txn`
            INSERT INTO public.data_sources (
              workspace_id,
              user_id,
              source_type,
              file_name,
              status,
              extracted_summary
            )
            SELECT
              ${workspaceId}::uuid,
              ${user.id}::uuid,
              ${"guided_form"},
              ${"Guided Business Profile"},
              ${"ready_preview"},
              ${nextSummaryJson}::jsonb
            WHERE NOT EXISTS (
              SELECT 1
              FROM public.data_sources
              WHERE workspace_id = ${workspaceId}::uuid
                AND source_type = 'guided_form'
            )
            RETURNING id
          `,
      txn`
        UPDATE public.workspaces
        SET updated_at = NOW()
        WHERE id = ${workspaceId}::uuid
      `,
    ]);
  } catch (error) {
    const pgCode = (error as { code?: string } | null)?.code;
    // 23505: concurrent insert hit the guided_form unique index; 55P03: lock timeout
    if (pgCode === "23505" || pgCode === "55P03") return null;
    throw error;
  }

  const insertedRows = results[2] ?? [];
  return insertedRows.length > 0 ? workspaceId : null;
}
