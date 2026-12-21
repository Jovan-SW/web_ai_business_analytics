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
import type { IngestionJobDTO } from "@/lib/onboarding/ai-types";
import {
  getIndustryOption,
  hasDetailedProfileData,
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
      ORDER BY created_at DESC
      LIMIT 20
    `,
    txn`
      SELECT
        workspace_id,
        extracted_summary
      FROM public.data_sources
      WHERE source_type = 'guided_form'
      ORDER BY updated_at DESC
      LIMIT 5
    `,
  ]);

  const rawWorkspace = workspaceRows?.[0] as unknown as RawWorkspaceRow | undefined;
  const guidedRow = rawWorkspace
    ? (guidedRows as unknown as RawGuidedSummaryRow[]).find(
        (g) => g.workspace_id === rawWorkspace.id
      )
    : undefined;
  const detailedProfile = normalizeDetailedProfile(
    parseJsonObject(guidedRow?.extracted_summary)
  );
  const workspace = rawWorkspace
    ? toWorkspaceDTO(rawWorkspace, detailedProfile)
    : null;
  const allSources = (sourceRows as unknown as RawDataSourceRow[]).map(toDataSourceDTO);
  const dataSources = workspace
    ? allSources.filter((s) => s.workspaceId === workspace.id)
    : allSources;
  const latestJob = workspace
    ? await getLatestIngestionJob(user.id, workspace.id)
    : null;

  return { profile, workspace, dataSources, latestJob };
}

/**
 * Ensures the authenticated user has a draft/active workspace before attaching uploaded files.
 */
export async function ensureWorkspaceForUpload(
  user: AuthenticatedSessionUser,
  requestedWorkspaceId?: string | null
): Promise<string> {
  await syncAuthenticatedUser(user);

  const [existingRows] = await runAsUser(user.id, (txn) => [
    requestedWorkspaceId && isValidUuid(requestedWorkspaceId)
      ? txn`
          SELECT id
          FROM public.workspaces
          WHERE id = ${requestedWorkspaceId}::uuid
          LIMIT 1
        `
      : txn`
          SELECT id
          FROM public.workspaces
          ORDER BY updated_at DESC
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
}): Promise<DataSourceDTO> {
  const [rows] = await runAsUser(params.userId, (txn) => [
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
  ]);

  const row = rows?.[0] as unknown as RawDataSourceRow | undefined;
  if (!row) {
    throw new Error("Failed to save uploaded source metadata");
  }
  return toDataSourceDTO(row);
}

export async function deleteUploadedDataSource(
  userId: string,
  sourceId: string
): Promise<{ storageKey: string | null } | null> {
  const [rows] = await runAsUser(userId, (txn) => [
    txn`
      DELETE FROM public.data_sources
      WHERE id = ${sourceId}::uuid
        AND source_type IN ('pdf', 'csv', 'xlsx')
      RETURNING storage_key
    `,
  ]);

  const row = rows?.[0] as { storage_key?: string | null } | undefined;
  if (!row) return null;
  return { storageKey: row.storage_key ?? null };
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

/**
 * Atomically saves the user's onboarding business profile & marks onboarding complete
 * inside a single RLS-enforced transaction.
 */
export async function saveOnboardingWorkspace(
  user: AuthenticatedSessionUser,
  payload: OnboardingPayload
): Promise<OnboardingState> {
  await syncAuthenticatedUser(user);

  const industryMeta = getIndustryOption(payload.industry);
  const kpiJson = JSON.stringify(industryMeta.starterKpis);

  // Resolve target workspace ID owned by this user (if updating existing or draft)
  const [existingRows] = await runAsUser(user.id, (txn) => [
    payload.draftWorkspaceId
      ? txn`
          SELECT id
          FROM public.workspaces
          WHERE id = ${payload.draftWorkspaceId}::uuid
          LIMIT 1
        `
      : txn`
          SELECT id
          FROM public.workspaces
          ORDER BY updated_at DESC
          LIMIT 1
        `,
  ]);

  const targetWorkspaceId = (existingRows?.[0] as { id?: string } | undefined)?.id ?? null;

  const [workspaceRows, profileRows] = await runAsUser(user.id, (txn) => {
    const upsertWorkspaceQuery = targetWorkspaceId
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
            status = ${"active"},
            updated_at = NOW()
          WHERE id = ${targetWorkspaceId}::uuid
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

    return [upsertWorkspaceQuery, markCompleteQuery];
  });

  const savedWorkspaceRow = workspaceRows?.[0] as unknown as RawWorkspaceRow | undefined;
  const savedProfileRow = profileRows?.[0] as unknown as RawUserProfileRow | undefined;

  if (!savedWorkspaceRow || !savedProfileRow) {
    throw new Error("Failed to save onboarding workspace");
  }

  const workspace = toWorkspaceDTO(savedWorkspaceRow, payload.detailedProfile);
  const profile = toUserProfileDTO(savedProfileRow);

  // Record/update guided narrative & structured detailedProfile snapshot under RLS
  const hasGuidedContext = Boolean(
    payload.businessStory ||
      payload.primaryGoal ||
      payload.monthlyRevenue !== null ||
      payload.monthlyExpenses !== null ||
      hasDetailedProfileData(payload.detailedProfile)
  );

  const guidedSummary = JSON.stringify({
    businessName: payload.businessName,
    industry: payload.industry,
    currency: payload.currency,
    monthlyRevenue: payload.monthlyRevenue,
    monthlyExpenses: payload.monthlyExpenses,
    targetMarginPct: payload.targetMarginPct,
    primaryGoal: payload.primaryGoal,
    detailedProfile: payload.detailedProfile,
  });

  await runAsUser(user.id, (txn) =>
    hasGuidedContext
      ? [
          txn`
            DELETE FROM public.data_sources
            WHERE workspace_id = ${workspace.id}::uuid
              AND source_type = 'guided_form'
          `,
          txn`
            INSERT INTO public.data_sources (
              workspace_id,
              user_id,
              source_type,
              file_name,
              status,
              extracted_summary
            )
            VALUES (
              ${workspace.id}::uuid,
              ${user.id}::uuid,
              ${"guided_form"},
              ${"Guided Business Profile"},
              ${"ready_preview"},
              ${guidedSummary}::jsonb
            )
          `,
        ]
      : [
          txn`
            DELETE FROM public.data_sources
            WHERE workspace_id = ${workspace.id}::uuid
              AND source_type = 'guided_form'
          `,
        ]
  );

  const [sourceRows] = await runAsUser(user.id, (txn) => [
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
      WHERE workspace_id = ${workspace.id}::uuid
        AND source_type IN ('pdf', 'csv', 'xlsx')
      ORDER BY created_at DESC
      LIMIT 20
    `,
  ]);

  const dataSources = (sourceRows as unknown as RawDataSourceRow[]).map(toDataSourceDTO);
  const latestJob = await getLatestIngestionJob(user.id, workspace.id);

  return { profile, workspace, dataSources, latestJob };
}
