import crypto from "crypto";
import { isValidUuid, runAsUser } from "./rls";
import type {
  ChatInputMode,
  ChatMessageDTO,
  ChatSessionSummaryDTO,
  ChatStructuredBlocksDTO,
  ChatTokenUsageDTO,
} from "@/lib/copilot/types";

interface RawChatSessionRow {
  id: string;
  workspace_id: string;
  user_id: string;
  title: string;
  pinned: boolean;
  last_interaction_id: string | null;
  last_interaction_at: string | Date | null;
  context_version_hash: string;
  model_used: string | null;
  message_count: number;
  created_at: string | Date;
  updated_at: string | Date;
  last_preview?: string | null;
}

interface RawChatMessageRow {
  id: string;
  session_id: string;
  workspace_id: string;
  user_id: string;
  role: string;
  input_mode: string;
  content: string;
  structured_blocks: unknown;
  interaction_id: string | null;
  model_used: string | null;
  token_usage: unknown;
  created_at: string | Date;
}

export interface ChatSessionRecord extends ChatSessionSummaryDTO {
  lastInteractionId: string | null;
  lastInteractionAt: string | null;
  contextVersionHash: string;
}

function toIso(val: string | Date | null | undefined): string {
  if (!val) return new Date().toISOString();
  return val instanceof Date ? val.toISOString() : String(val);
}

function toIsoOrNull(val: string | Date | null | undefined): string | null {
  if (!val) return null;
  return val instanceof Date ? val.toISOString() : String(val);
}

function parseStructuredBlocks(raw: unknown): ChatStructuredBlocksDTO {
  let obj: Record<string, unknown> | null = null;
  if (typeof raw === "string") {
    try {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        obj = parsed as Record<string, unknown>;
      }
    } catch {
      return {};
    }
  } else if (raw && typeof raw === "object" && !Array.isArray(raw)) {
    obj = raw as Record<string, unknown>;
  }

  if (!obj) return {};

  const out: ChatStructuredBlocksDTO = {};
  if (Array.isArray(obj.followUps)) {
    out.followUps = obj.followUps
      .filter((x): x is string => typeof x === "string" && x.trim().length > 0)
      .slice(0, 4);
  }
  if (Array.isArray(obj.scenarios)) {
    out.scenarios = obj.scenarios as ChatStructuredBlocksDTO["scenarios"];
  }
  if (Array.isArray(obj.toolsUsed)) {
    out.toolsUsed = obj.toolsUsed
      .filter((x): x is string => typeof x === "string")
      .slice(0, 6);
  }
  if (typeof obj.contextUpdated === "boolean") {
    out.contextUpdated = obj.contextUpdated;
  }
  if (typeof obj.recoveredChain === "boolean") {
    out.recoveredChain = obj.recoveredChain;
  }
  return out;
}

function toSessionSummary(row: RawChatSessionRow): ChatSessionSummaryDTO {
  return {
    id: row.id,
    workspaceId: row.workspace_id,
    title: row.title,
    pinned: Boolean(row.pinned),
    modelUsed: row.model_used ?? null,
    messageCount: Number(row.message_count ?? 0),
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
    lastPreview: row.last_preview ?? null,
  };
}

function toSessionRecord(row: RawChatSessionRow): ChatSessionRecord {
  return {
    ...toSessionSummary(row),
    lastInteractionId: row.last_interaction_id ?? null,
    lastInteractionAt: toIsoOrNull(row.last_interaction_at),
    contextVersionHash: row.context_version_hash || "",
  };
}

function toMessageDTO(row: RawChatMessageRow): ChatMessageDTO {
  return {
    id: row.id,
    sessionId: row.session_id,
    role: row.role === "assistant" ? "assistant" : "user",
    inputMode: row.input_mode === "voice" ? "voice" : "text",
    content: row.content,
    structuredBlocks: parseStructuredBlocks(row.structured_blocks),
    modelUsed: row.model_used ?? null,
    createdAt: toIso(row.created_at),
  };
}

export function deriveChatSessionTitle(prompt: string): string {
  const cleaned = prompt.trim().replace(/\s+/g, " ");
  if (!cleaned) return "New Conversation";
  if (cleaned.length <= 56) return cleaned;
  return `${cleaned.slice(0, 55).trimEnd()}…`;
}

/**
 * Lists strictly RLS-isolated Chat Sessions for the authenticated user & workspace,
 * ordered pinned-first then most recently updated.
 */
export async function listChatSessions(
  userId: string,
  workspaceId: string,
  limit = 40
): Promise<ChatSessionSummaryDTO[]> {
  if (!isValidUuid(userId) || !isValidUuid(workspaceId)) return [];
  const safeLimit = Math.max(1, Math.min(limit, 80));

  const [rows] = await runAsUser(userId, (txn) => [
    txn`
      SELECT
        s.id,
        s.workspace_id,
        s.user_id,
        s.title,
        s.pinned,
        s.last_interaction_id,
        s.last_interaction_at,
        s.context_version_hash,
        s.model_used,
        s.message_count,
        s.created_at,
        s.updated_at,
        (
          SELECT LEFT(m.content, 120)
          FROM public.chat_messages m
          WHERE m.session_id = s.id
          ORDER BY
            m.created_at DESC,
            CASE WHEN m.role = 'assistant' THEN 0 ELSE 1 END ASC,
            m.id DESC
          LIMIT 1
        ) AS last_preview
      FROM public.chat_sessions s
      WHERE s.workspace_id = ${workspaceId}::uuid
        AND s.user_id = ${userId}::uuid
      ORDER BY s.pinned DESC, s.updated_at DESC
      LIMIT ${safeLimit}
    `,
  ]);

  return (rows as unknown as RawChatSessionRow[]).map(toSessionSummary);
}

/**
 * Creates a new RLS-protected Chat Session belonging exclusively to `userId` & `workspaceId`.
 */
export async function createChatSession(params: {
  userId: string;
  workspaceId: string;
  title?: string;
  contextVersionHash?: string;
}): Promise<ChatSessionRecord> {
  const safeTitle = (params.title?.trim() || "New Conversation").slice(0, 160);
  const safeHash = (params.contextVersionHash || "").slice(0, 128);

  const [rows] = await runAsUser(params.userId, (txn) => [
    txn`
      INSERT INTO public.chat_sessions (
        workspace_id,
        user_id,
        title,
        context_version_hash
      )
      VALUES (
        ${params.workspaceId}::uuid,
        ${params.userId}::uuid,
        ${safeTitle},
        ${safeHash}
      )
      RETURNING
        id,
        workspace_id,
        user_id,
        title,
        pinned,
        last_interaction_id,
        last_interaction_at,
        context_version_hash,
        model_used,
        message_count,
        created_at,
        updated_at
    `,
  ]);

  const row = rows?.[0] as unknown as RawChatSessionRow | undefined;
  if (!row) {
    throw new Error("Failed to create chat session under RLS.");
  }
  return toSessionRecord(row);
}

/**
 * Fetches one strictly owned Chat Session by ID (returns null if missing or owned by another user).
 */
export async function getChatSessionById(
  userId: string,
  sessionId: string
): Promise<ChatSessionRecord | null> {
  if (!isValidUuid(userId) || !isValidUuid(sessionId)) return null;

  const [rows] = await runAsUser(userId, (txn) => [
    txn`
      SELECT
        id,
        workspace_id,
        user_id,
        title,
        pinned,
        last_interaction_id,
        last_interaction_at,
        context_version_hash,
        model_used,
        message_count,
        created_at,
        updated_at
      FROM public.chat_sessions
      WHERE id = ${sessionId}::uuid
        AND user_id = ${userId}::uuid
      LIMIT 1
    `,
  ]);

  const row = rows?.[0] as unknown as RawChatSessionRow | undefined;
  return row ? toSessionRecord(row) : null;
}

/**
 * Fetches ordered Chat Messages for a strictly owned Chat Session.
 */
export async function getChatSessionWithMessages(
  userId: string,
  sessionId: string,
  limit = 100
): Promise<{ session: ChatSessionRecord; messages: ChatMessageDTO[] } | null> {
  if (!isValidUuid(userId) || !isValidUuid(sessionId)) return null;
  const safeLimit = Math.max(1, Math.min(limit, 200));

  const [sessionRows, messageRows] = await runAsUser(userId, (txn) => [
    txn`
      SELECT
        id,
        workspace_id,
        user_id,
        title,
        pinned,
        last_interaction_id,
        last_interaction_at,
        context_version_hash,
        model_used,
        message_count,
        created_at,
        updated_at
      FROM public.chat_sessions
      WHERE id = ${sessionId}::uuid
        AND user_id = ${userId}::uuid
      LIMIT 1
    `,
    txn`
      SELECT
        id,
        session_id,
        workspace_id,
        user_id,
        role,
        input_mode,
        content,
        structured_blocks,
        interaction_id,
        model_used,
        token_usage,
        created_at
      FROM public.chat_messages
      WHERE session_id = ${sessionId}::uuid
        AND user_id = ${userId}::uuid
      ORDER BY
        created_at ASC,
        CASE WHEN role = 'user' THEN 0 ELSE 1 END ASC,
        id ASC
      LIMIT ${safeLimit}
    `,
  ]);

  const sessionRow = sessionRows?.[0] as unknown as RawChatSessionRow | undefined;
  if (!sessionRow) return null;

  return {
    session: toSessionRecord(sessionRow),
    messages: (messageRows as unknown as RawChatMessageRow[]).map(toMessageDTO),
  };
}

/**
 * Loads the last N messages for expired Interaction Chain fallback recovery.
 */
export async function getRecentFallbackHistory(
  userId: string,
  sessionId: string,
  limit = 10
): Promise<Array<{ role: "user" | "assistant"; content: string }>> {
  if (!isValidUuid(userId) || !isValidUuid(sessionId)) return [];
  const safeLimit = Math.max(2, Math.min(limit, 12));

  const [rows] = await runAsUser(userId, (txn) => [
    txn`
      SELECT role, content
      FROM (
        SELECT id, role, content, created_at
        FROM public.chat_messages
        WHERE session_id = ${sessionId}::uuid
          AND user_id = ${userId}::uuid
        ORDER BY
          created_at DESC,
          CASE WHEN role = 'assistant' THEN 0 ELSE 1 END ASC,
          id DESC
        LIMIT ${safeLimit}
      ) recent
      ORDER BY
        created_at ASC,
        CASE WHEN role = 'user' THEN 0 ELSE 1 END ASC,
        id ASC
    `,
  ]);

  return (rows as Array<{ role: string; content: string }>).map((r) => ({
    role: r.role === "assistant" ? "assistant" : "user",
    content: String(r.content ?? "").slice(0, 4000),
  }));
}

/**
 * Updates `title` and/or `pinned` on a strictly owned Chat Session under RLS.
 */
export async function updateChatSession(params: {
  userId: string;
  sessionId: string;
  title?: string;
  pinned?: boolean;
}): Promise<ChatSessionSummaryDTO | null> {
  if (!isValidUuid(params.userId) || !isValidUuid(params.sessionId)) return null;

  const hasTitle = typeof params.title === "string";
  const hasPinned = typeof params.pinned === "boolean";
  if (!hasTitle && !hasPinned) return null;

  const cleanTitle = hasTitle ? params.title!.trim().slice(0, 160) : null;
  if (hasTitle && !cleanTitle) return null;

  const [rows] = await runAsUser(params.userId, (txn) => [
    txn`
      UPDATE public.chat_sessions
      SET
        title = COALESCE(${cleanTitle}, title),
        pinned = COALESCE(${hasPinned ? params.pinned! : null}, pinned),
        updated_at = NOW()
      WHERE id = ${params.sessionId}::uuid
        AND user_id = ${params.userId}::uuid
      RETURNING
        id,
        workspace_id,
        user_id,
        title,
        pinned,
        last_interaction_id,
        last_interaction_at,
        context_version_hash,
        model_used,
        message_count,
        created_at,
        updated_at
    `,
  ]);

  const row = rows?.[0] as unknown as RawChatSessionRow | undefined;
  return row ? toSessionSummary(row) : null;
}

/**
 * Deletes a strictly owned Chat Session (cascading all its Chat Messages) under RLS,
 * returning any stored Gemini `interaction_id` handles so the caller can asynchronously
 * purge them from Google's Interactions storage.
 */
export async function deleteChatSession(
  userId: string,
  sessionId: string
): Promise<{ deleted: boolean; interactionIds: string[] }> {
  if (!isValidUuid(userId) || !isValidUuid(sessionId)) {
    return { deleted: false, interactionIds: [] };
  }

  const [msgRows, deletedRows] = await runAsUser(userId, (txn) => [
    txn`
      SELECT DISTINCT interaction_id
      FROM public.chat_messages
      WHERE session_id = ${sessionId}::uuid
        AND user_id = ${userId}::uuid
        AND interaction_id IS NOT NULL
      LIMIT 100
    `,
    txn`
      DELETE FROM public.chat_sessions
      WHERE id = ${sessionId}::uuid
        AND user_id = ${userId}::uuid
      RETURNING id, last_interaction_id
    `,
  ]);

  const deletedRow = deletedRows?.[0] as
    | { id?: string; last_interaction_id?: string | null }
    | undefined;
  if (!deletedRow?.id) {
    return { deleted: false, interactionIds: [] };
  }

  const ids = new Set<string>();
  if (
    typeof deletedRow.last_interaction_id === "string" &&
    deletedRow.last_interaction_id.trim()
  ) {
    ids.add(deletedRow.last_interaction_id.trim());
  }
  for (const r of (msgRows ?? []) as Array<{ interaction_id?: unknown }>) {
    if (typeof r.interaction_id === "string" && r.interaction_id.trim()) {
      ids.add(r.interaction_id.trim());
    }
  }

  return { deleted: true, interactionIds: Array.from(ids) };
}

/**
 * Counts how many user Chat Messages this user persisted within the recent sliding window
 * so Copilot stream rate-limiting holds across multiple serverless instances.
 */
export async function countRecentUserChatMessages(
  userId: string,
  windowSeconds = 60
): Promise<number> {
  if (!isValidUuid(userId)) return 0;
  const safeSec = Math.max(1, Math.min(3600, Math.round(windowSeconds)));
  const [rows] = await runAsUser(userId, (txn) => [
    txn`
      SELECT count(*)::int AS total
      FROM public.chat_messages
      WHERE user_id = ${userId}::uuid
        AND role = 'user'
        AND created_at > NOW() - (${safeSec} * INTERVAL '1 second')
    `,
  ]);
  return Number((rows?.[0] as { total?: number } | undefined)?.total ?? 0);
}

/**
 * Atomically persists one completed user + assistant Chat Turn and advances the
 * session's Interaction Chain pointer in a single short RLS transaction.
 * Always called AFTER the external AI stream completes (zero long-lived DB locks).
 */
export async function persistChatTurn(params: {
  userId: string;
  workspaceId: string;
  sessionId: string;
  userContent: string;
  inputMode: ChatInputMode;
  assistantContent: string;
  structuredBlocks: ChatStructuredBlocksDTO;
  interactionId: string | null;
  modelUsed: string | null;
  tokenUsage: ChatTokenUsageDTO | null;
  contextVersionHash: string;
  autoTitleIfDefault?: string | null;
}): Promise<{
  userMessage: ChatMessageDTO;
  assistantMessage: ChatMessageDTO;
  session: ChatSessionSummaryDTO;
}> {
  const blocksJson = JSON.stringify(params.structuredBlocks ?? {});
  const usageJson = params.tokenUsage ? JSON.stringify(params.tokenUsage) : null;
  const candidateTitle = params.autoTitleIfDefault
    ? params.autoTitleIfDefault.trim().slice(0, 160)
    : null;

  const [userRows, assistantRows, sessionRows] = await runAsUser(
    params.userId,
    (txn) => [
      txn`
        INSERT INTO public.chat_messages (
          session_id,
          workspace_id,
          user_id,
          role,
          input_mode,
          content,
          structured_blocks,
          created_at
        )
        VALUES (
          ${params.sessionId}::uuid,
          ${params.workspaceId}::uuid,
          ${params.userId}::uuid,
          'user',
          ${params.inputMode},
          ${params.userContent},
          '{}'::jsonb,
          NOW()
        )
        RETURNING
          id,
          session_id,
          workspace_id,
          user_id,
          role,
          input_mode,
          content,
          structured_blocks,
          interaction_id,
          model_used,
          token_usage,
          created_at
      `,
      txn`
        INSERT INTO public.chat_messages (
          session_id,
          workspace_id,
          user_id,
          role,
          input_mode,
          content,
          structured_blocks,
          interaction_id,
          model_used,
          token_usage,
          created_at
        )
        VALUES (
          ${params.sessionId}::uuid,
          ${params.workspaceId}::uuid,
          ${params.userId}::uuid,
          'assistant',
          'text',
          ${params.assistantContent},
          ${blocksJson}::jsonb,
          ${params.interactionId},
          ${params.modelUsed},
          ${usageJson}::jsonb,
          NOW() + INTERVAL '1 millisecond'
        )
        RETURNING
          id,
          session_id,
          workspace_id,
          user_id,
          role,
          input_mode,
          content,
          structured_blocks,
          interaction_id,
          model_used,
          token_usage,
          created_at
      `,
      txn`
        UPDATE public.chat_sessions
        SET
          title = CASE
            WHEN message_count = 0 AND ${candidateTitle}::text IS NOT NULL THEN ${candidateTitle}
            ELSE title
          END,
          last_interaction_id = COALESCE(${params.interactionId}, last_interaction_id),
          last_interaction_at = CASE
            WHEN ${params.interactionId}::text IS NOT NULL THEN NOW()
            ELSE last_interaction_at
          END,
          context_version_hash = ${params.contextVersionHash},
          model_used = COALESCE(${params.modelUsed}, model_used),
          message_count = message_count + 2,
          updated_at = NOW()
        WHERE id = ${params.sessionId}::uuid
          AND user_id = ${params.userId}::uuid
        RETURNING
          id,
          workspace_id,
          user_id,
          title,
          pinned,
          last_interaction_id,
          last_interaction_at,
          context_version_hash,
          model_used,
          message_count,
          created_at,
          updated_at
      `,
    ]
  );

  const userRow = userRows?.[0] as unknown as RawChatMessageRow | undefined;
  const assistantRow = assistantRows?.[0] as unknown as RawChatMessageRow | undefined;
  const sessionRow = sessionRows?.[0] as unknown as RawChatSessionRow | undefined;

  if (!userRow || !assistantRow || !sessionRow) {
    throw new Error("Failed to persist chat turn under RLS.");
  }

  return {
    userMessage: toMessageDTO(userRow),
    assistantMessage: toMessageDTO(assistantRow),
    session: toSessionSummary({
      ...sessionRow,
      last_preview: params.assistantContent.slice(0, 120),
    }),
  };
}

/**
 * Atomically creates a brand-new Chat Session AND inserts its first user + assistant
 * Chat Messages in a single short RLS transaction after the first AI reply completes.
 * Prevents orphan 0-message sessions if a Turn-1 request fails or is cancelled.
 */
export async function createSessionAndPersistFirstTurn(params: {
  userId: string;
  workspaceId: string;
  title: string;
  userContent: string;
  inputMode: ChatInputMode;
  assistantContent: string;
  structuredBlocks: ChatStructuredBlocksDTO;
  interactionId: string | null;
  modelUsed: string | null;
  tokenUsage: ChatTokenUsageDTO | null;
  contextVersionHash: string;
}): Promise<{
  userMessage: ChatMessageDTO;
  assistantMessage: ChatMessageDTO;
  session: ChatSessionSummaryDTO;
}> {
  const sessionId = crypto.randomUUID();
  const safeTitle = (params.title.trim() || "New Conversation").slice(0, 160);
  const blocksJson = JSON.stringify(params.structuredBlocks ?? {});
  const usageJson = params.tokenUsage ? JSON.stringify(params.tokenUsage) : null;

  // Execute 3 sequential statements inside ONE atomic RLS transaction rather than a
  // single multi-CTE statement: PostgreSQL CTEs share a pre-statement MVCC snapshot,
  // so `chat_messages` RLS WITH CHECK cannot see a parent `chat_sessions` row inserted
  // in the same CTE, whereas sequential statements advance CommandId and succeed atomically.
  const [sessionRows, userRows, assistantRows] = await runAsUser(
    params.userId,
    (txn) => [
      txn`
        INSERT INTO public.chat_sessions (
          id,
          workspace_id,
          user_id,
          title,
          last_interaction_id,
          last_interaction_at,
          context_version_hash,
          model_used,
          message_count
        )
        VALUES (
          ${sessionId}::uuid,
          ${params.workspaceId}::uuid,
          ${params.userId}::uuid,
          ${safeTitle},
          ${params.interactionId},
          CASE WHEN ${params.interactionId}::text IS NOT NULL THEN NOW() ELSE NULL END,
          ${params.contextVersionHash},
          ${params.modelUsed},
          2
        )
        RETURNING
          id,
          workspace_id,
          user_id,
          title,
          pinned,
          last_interaction_id,
          last_interaction_at,
          context_version_hash,
          model_used,
          message_count,
          created_at,
          updated_at
      `,
      txn`
        INSERT INTO public.chat_messages (
          session_id,
          workspace_id,
          user_id,
          role,
          input_mode,
          content,
          structured_blocks,
          created_at
        )
        VALUES (
          ${sessionId}::uuid,
          ${params.workspaceId}::uuid,
          ${params.userId}::uuid,
          'user',
          ${params.inputMode},
          ${params.userContent},
          '{}'::jsonb,
          NOW()
        )
        RETURNING
          id,
          session_id,
          workspace_id,
          user_id,
          role,
          input_mode,
          content,
          structured_blocks,
          interaction_id,
          model_used,
          token_usage,
          created_at
      `,
      txn`
        INSERT INTO public.chat_messages (
          session_id,
          workspace_id,
          user_id,
          role,
          input_mode,
          content,
          structured_blocks,
          interaction_id,
          model_used,
          token_usage,
          created_at
        )
        VALUES (
          ${sessionId}::uuid,
          ${params.workspaceId}::uuid,
          ${params.userId}::uuid,
          'assistant',
          'text',
          ${params.assistantContent},
          ${blocksJson}::jsonb,
          ${params.interactionId},
          ${params.modelUsed},
          ${usageJson}::jsonb,
          NOW() + INTERVAL '1 millisecond'
        )
        RETURNING
          id,
          session_id,
          workspace_id,
          user_id,
          role,
          input_mode,
          content,
          structured_blocks,
          interaction_id,
          model_used,
          token_usage,
          created_at
      `,
    ]
  );

  const sessionRow = sessionRows?.[0] as unknown as RawChatSessionRow | undefined;
  const userRow = userRows?.[0] as unknown as RawChatMessageRow | undefined;
  const assistantRow = assistantRows?.[0] as unknown as RawChatMessageRow | undefined;

  if (!sessionRow || !userRow || !assistantRow) {
    throw new Error("Failed to create session and persist first chat turn under RLS.");
  }

  return {
    userMessage: toMessageDTO(userRow),
    assistantMessage: toMessageDTO(assistantRow),
    session: toSessionSummary({
      ...sessionRow,
      last_preview: params.assistantContent.slice(0, 120),
    }),
  };
}

/**
 * Proactively clears cached Gemini Interactions API chain pointers (`last_interaction_id`)
 * for all Chat Sessions in a Workspace whenever the Dashboard is mutated (profile edit,
 * KPI override, document upload/delete, or completed AI re-analysis).
 *
 * Intentionally preserves `context_version_hash` and all `chat_messages` so the user's
 * next turn both forces a fresh Interactions API chain hydrated with the latest
 * `<WORKSPACE_CONTEXT_DIGEST>` AND detects context drift to inject `[DASHBOARD_SYNC_UPDATE]`.
 */
export async function invalidateWorkspaceChatChains(
  userId: string,
  workspaceId: string
): Promise<number> {
  if (!isValidUuid(userId) || !isValidUuid(workspaceId)) return 0;

  try {
    const [rows] = await runAsUser(userId, (txn) => [
      txn`
        UPDATE public.chat_sessions
        SET
          last_interaction_id = NULL,
          last_interaction_at = NULL
        WHERE workspace_id = ${workspaceId}::uuid
          AND user_id = ${userId}::uuid
          AND last_interaction_id IS NOT NULL
        RETURNING id
      `,
    ]);
    return Array.isArray(rows) ? rows.length : 0;
  } catch (error) {
    // Non-blocking: never prevent a dashboard save/upload from succeeding
    console.warn("[chat-store] invalidateWorkspaceChatChains warning", {
      workspaceId,
      message: error instanceof Error ? error.message : String(error),
    });
    return 0;
  }
}
