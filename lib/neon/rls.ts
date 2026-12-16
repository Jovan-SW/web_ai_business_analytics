import type { NeonQueryFunctionInTransaction } from "@neondatabase/serverless";
import { sql } from "./db";
import { auth } from "./auth-server";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export interface AuthenticatedSessionUser {
  id: string;
  email: string;
  name: string;
  image: string | null;
  emailVerified: boolean;
}

export function isValidUuid(value: unknown): value is string {
  return typeof value === "string" && UUID_PATTERN.test(value);
}

/**
 * Resolves and validates the currently authenticated Neon Auth user on the server.
 * Never trusts client-provided identifiers.
 */
export async function getAuthenticatedSessionUser(): Promise<AuthenticatedSessionUser | null> {
  try {
    const { data: session } = await auth.getSession();
    const user = session?.user;
    if (!user || !isValidUuid(user.id) || !user.email) {
      return null;
    }

    return {
      id: user.id,
      email: user.email.trim().toLowerCase(),
      name: (user.name ?? "").trim(),
      image: user.image ?? null,
      emailVerified: Boolean(user.emailVerified),
    };
  } catch (error) {
    const digest = (error as { digest?: string } | null)?.digest;
    if (
      digest === "HANGING_PROMISE_REJECTION" ||
      digest === "DYNAMIC_SERVER_USAGE"
    ) {
      throw error;
    }
    console.error("[auth] failed to resolve server session", error);
    return null;
  }
}

type NeonTransactionClient = NeonQueryFunctionInTransaction<false, false>;
type NeonTransactionQuery = ReturnType<NeonTransactionClient>;

/**
 * Executes one or more parameterized SQL queries inside a single atomic
 * Postgres transaction with strict Row-Level Security (RLS) enforced:
 *  1. Sets transaction-local `app.current_user_id` to the verified session UUID.
 *  2. Switches transaction role to `jovix_app` (`NOBYPASSRLS`) so Postgres
 *     enforces every `public.*` RLS policy even when DATABASE_URL connects as `neondb_owner`.
 */
export async function runAsUser(
  userId: string,
  buildQueries: (txn: NeonTransactionClient) => NeonTransactionQuery[]
): Promise<Record<string, unknown>[][]> {
  if (!isValidUuid(userId)) {
    throw new Error("Invalid authenticated user UUID for RLS context");
  }

  const results = await sql.transaction((txn) => [
    txn`SELECT set_config('app.current_user_id', ${userId}, true)`,
    txn`SET LOCAL ROLE jovix_app`,
    ...buildQueries(txn),
  ]);

  // Drop the two RLS setup statements so callers receive only their query results.
  return results.slice(2) as Record<string, unknown>[][];
}
