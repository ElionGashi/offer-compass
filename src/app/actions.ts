"use server";

import { getDb } from "@/db/client";
import { insertComparison } from "@/db/comparisons";
import { comparisonSchema } from "@/lib/offers/schema";
import { CURRENT_RULES } from "@/lib/payroll/rules";

export type SaveResult =
  | { ok: true; slug: string }
  | { ok: false; error: string };

/**
 * Persist a comparison and return its share slug.
 * Input comes from the client, so it is validated again here — the client
 * schema check is a convenience, this one is the guarantee.
 */
export async function saveComparison(input: unknown): Promise<SaveResult> {
  const parsed = comparisonSchema.safeParse(input);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return { ok: false, error: issue?.message ?? "That comparison isn't valid." };
  }

  try {
    const db = await getDb();
    const slug = await insertComparison(db, parsed.data, CURRENT_RULES.id);
    return { ok: true, slug };
  } catch (err) {
    console.error("saveComparison failed", err);
    return { ok: false, error: "Couldn't save right now. Please try again." };
  }
}
