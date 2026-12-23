import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { getAuthenticatedSessionUser, isValidUuid } from "@/lib/neon/rls";
import {
  applyWorkspaceMetricOverride,
  type MetricOverrideMutation,
} from "@/lib/neon/user-sync";
import {
  CANONICAL_METRIC_META,
  isEditableCanonicalMetricKey,
  normalizeCanonicalKey,
  parseAccountingNumberTS,
} from "@/lib/dashboard/accounting-engine";

const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store, max-age=0",
} as const;

function clampText(raw: unknown, maxLen: number): string | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  return trimmed ? trimmed.slice(0, maxLen) : null;
}

/**
 * POST /api/dashboard/metrics
 * Schema-first, RLS-protected endpoint for:
 *  - `set_manual`: micro-manual input for missing canonical KPI variables (Priority 1)
 *  - `map_unmapped`: 1-click map of a verified unmapped PDF item to a canonical metric (Priority 2)
 *  - `resolve_conflict`: select authoritative candidate when two sources disagree
 *  - `clear_override`: remove override to revert to verified document / derived metric
 */
export async function POST(request: Request) {
  const sessionUser = await getAuthenticatedSessionUser();
  if (!sessionUser) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Request body must be valid JSON." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 422, headers: NO_STORE_HEADERS }
    );
  }

  const input = body as Record<string, unknown>;
  const rawWorkspaceId = clampText(input.workspaceId, 64);
  if (rawWorkspaceId && !isValidUuid(rawWorkspaceId)) {
    return NextResponse.json(
      { error: "Invalid workspaceId." },
      { status: 422, headers: NO_STORE_HEADERS }
    );
  }

  const action = clampText(input.action, 32);
  let mutation: MetricOverrideMutation | null = null;

  if (action === "set_manual") {
    const rawEntries = Array.isArray(input.entries)
      ? input.entries
      : input.metricKey
        ? [
            {
              metricKey: input.metricKey,
              value: input.value,
              periodLabel: input.periodLabel,
              note: input.note,
            },
          ]
        : [];

    if (rawEntries.length === 0 || rawEntries.length > 10) {
      return NextResponse.json(
        { error: "Provide between 1 and 10 metric values." },
        { status: 422, headers: NO_STORE_HEADERS }
      );
    }

    const parsedEntries: Array<{
      metricKey: string;
      value: number;
      periodLabel: string | null;
      note: string | null;
    }> = [];

    for (const item of rawEntries) {
      if (!item || typeof item !== "object") continue;
      const obj = item as Record<string, unknown>;
      const rawKey = clampText(obj.metricKey, 64);
      if (!rawKey) {
        return NextResponse.json(
          { error: "Each entry must include a valid metricKey." },
          { status: 422, headers: NO_STORE_HEADERS }
        );
      }
      const key = normalizeCanonicalKey(rawKey);
      if (!isEditableCanonicalMetricKey(key)) {
        return NextResponse.json(
          { error: `Metric '${rawKey}' is not an editable canonical input.` },
          { status: 422, headers: NO_STORE_HEADERS }
        );
      }
      const meta = CANONICAL_METRIC_META[key];
      const parsedVal = parseAccountingNumberTS(obj.value, { unit: meta.unit });
      if (parsedVal === null || !Number.isFinite(parsedVal) || Math.abs(parsedVal) > 1e15) {
        return NextResponse.json(
          { error: `Enter a valid number for ${meta.label}.` },
          { status: 422, headers: NO_STORE_HEADERS }
        );
      }
      if (meta.unit === "percent" && (parsedVal < 0 || parsedVal > 100)) {
        return NextResponse.json(
          { error: `${meta.label} must be between 0% and 100%.` },
          { status: 422, headers: NO_STORE_HEADERS }
        );
      }
      if ((meta.unit === "number" || meta.isExpenseMagnitude) && parsedVal < 0) {
        return NextResponse.json(
          { error: `${meta.label} cannot be negative.` },
          { status: 422, headers: NO_STORE_HEADERS }
        );
      }

      parsedEntries.push({
        metricKey: key,
        value: parsedVal,
        periodLabel: clampText(obj.periodLabel, 48),
        note: clampText(obj.note, 180),
      });
    }

    if (parsedEntries.length === 0) {
      return NextResponse.json(
        { error: "No valid metric entries provided." },
        { status: 422, headers: NO_STORE_HEADERS }
      );
    }

    mutation = { action: "set_manual", entries: parsedEntries };
  } else if (action === "map_unmapped") {
    const rawKey = clampText(input.metricKey, 64);
    const key = rawKey ? normalizeCanonicalKey(rawKey) : "";
    if (!key || !isEditableCanonicalMetricKey(key)) {
      return NextResponse.json(
        { error: "Select a valid target metric for mapping." },
        { status: 422, headers: NO_STORE_HEADERS }
      );
    }

    const unmappedId = clampText(input.unmappedId, 64);
    const originalLabel = clampText(input.originalLabel, 120);
    const value = parseAccountingNumberTS(input.value, {
      unit: CANONICAL_METRIC_META[key].unit,
    });
    if (!unmappedId || !originalLabel || value === null || Math.abs(value) > 1e15) {
      return NextResponse.json(
        { error: "Invalid unmapped item payload." },
        { status: 422, headers: NO_STORE_HEADERS }
      );
    }
    const pageNumRaw = typeof input.pageNumber === "number" ? input.pageNumber : Number(input.pageNumber);
    const pageNumber =
      Number.isInteger(pageNumRaw) && pageNumRaw >= 1 && pageNumRaw <= 5000 ? pageNumRaw : null;

    mutation = {
      action: "map_unmapped",
      metricKey: key,
      mapping: {
        unmappedId,
        originalLabel,
        value,
        rawValue: clampText(input.rawValue, 64) ?? String(value),
        sourceReference: clampText(input.sourceReference, 160) ?? "Uploaded document",
        evidenceQuote: clampText(input.evidenceQuote, 280),
        pageNumber,
        periodColumn: clampText(input.periodColumn, 64),
      },
    };
  } else if (action === "resolve_conflict") {
    const rawKey = clampText(input.metricKey, 64);
    const key = rawKey ? normalizeCanonicalKey(rawKey) : "";
    if (!key || !isEditableCanonicalMetricKey(key)) {
      return NextResponse.json(
        { error: "Invalid metricKey for conflict resolution." },
        { status: 422, headers: NO_STORE_HEADERS }
      );
    }
    const value = parseAccountingNumberTS(input.value, {
      unit: CANONICAL_METRIC_META[key].unit,
    });
    if (value === null || Math.abs(value) > 1e15) {
      return NextResponse.json(
        { error: "Invalid conflict resolution value." },
        { status: 422, headers: NO_STORE_HEADERS }
      );
    }
    const pageNumRaw = typeof input.pageNumber === "number" ? input.pageNumber : Number(input.pageNumber);
    const pageNumber =
      Number.isInteger(pageNumRaw) && pageNumRaw >= 1 && pageNumRaw <= 5000 ? pageNumRaw : null;

    mutation = {
      action: "resolve_conflict",
      metricKey: key,
      resolution: {
        value,
        sourceReference: clampText(input.sourceReference, 160) ?? "Selected source",
        evidenceQuote: clampText(input.evidenceQuote, 280),
        pageNumber,
        periodColumn: clampText(input.periodColumn, 64),
      },
    };
  } else if (action === "clear_override") {
    const rawKey = clampText(input.metricKey, 64);
    const key = rawKey ? normalizeCanonicalKey(rawKey) : "";
    if (!key || !isEditableCanonicalMetricKey(key)) {
      return NextResponse.json(
        { error: "Invalid metricKey." },
        { status: 422, headers: NO_STORE_HEADERS }
      );
    }
    mutation = { action: "clear_override", metricKey: key };
  } else {
    return NextResponse.json(
      { error: "Unsupported action." },
      { status: 422, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const state = await applyWorkspaceMetricOverride(
      sessionUser,
      rawWorkspaceId,
      mutation
    );
    revalidatePath("/dashboard");
    revalidatePath("/onboarding");
    return NextResponse.json(state, { status: 200, headers: NO_STORE_HEADERS });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "";
    if (msg === "Workspace not found") {
      return NextResponse.json(
        { error: "Workspace not found." },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }
    console.error("[api/dashboard/metrics] POST failed", error);
    return NextResponse.json(
      { error: "Unable to save metric update right now." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
