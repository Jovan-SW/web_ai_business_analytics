"use server";

import { sql } from "@/lib/neon/db";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export interface AccountLookupResult {
  /** true: an account exists, false: no account yet, null: lookup unavailable */
  exists: boolean | null;
}

/**
 * Checks whether a Neon Auth user already exists for the given email.
 * Reads the `neon_auth.user` table that Neon Auth provisions in the project database,
 * so the sign-in form can send new visitors to registration first.
 */
export async function checkAccountExists(
  rawEmail: string
): Promise<AccountLookupResult> {
  const email = String(rawEmail ?? "").trim().toLowerCase();

  if (!email || email.length > 254 || !EMAIL_PATTERN.test(email)) {
    return { exists: null };
  }

  try {
    const rows = await sql`
      SELECT 1
      FROM neon_auth."user"
      WHERE lower(email) = ${email}
      LIMIT 1
    `;
    return { exists: rows.length > 0 };
  } catch (error) {
    console.error("[auth] account lookup failed", error);
    return { exists: null };
  }
}
