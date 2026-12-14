import { eq } from "drizzle-orm";
import { customAlphabet } from "nanoid";
import { comparisonSchema, type Comparison } from "@/lib/offers/schema";
import type { Db } from "./client";
import { comparisons } from "./schema";

// No look-alike characters (0/O, 1/l/I) so links survive being read aloud.
const ALPHABET = "23456789abcdefghijkmnpqrstuvwxyz";
const SLUG_LENGTH = 10;
const newSlug = customAlphabet(ALPHABET, SLUG_LENGTH);
const SLUG_PATTERN = new RegExp(`^[${ALPHABET}]{${SLUG_LENGTH}}$`);

export const isValidSlug = (slug: string) => SLUG_PATTERN.test(slug);

export type SavedComparison = {
  slug: string;
  data: Comparison;
  rulesId: string;
  createdAt: Date;
};

export async function insertComparison(
  db: Db,
  data: Comparison,
  rulesId: string,
): Promise<string> {
  const slug = newSlug();
  await db.insert(comparisons).values({
    slug,
    title: data.title,
    data,
    rulesId,
  });
  return slug;
}

export async function findComparison(
  db: Db,
  slug: string,
): Promise<SavedComparison | null> {
  if (!isValidSlug(slug)) return null;

  const [row] = await db
    .select()
    .from(comparisons)
    .where(eq(comparisons.slug, slug))
    .limit(1);
  if (!row) return null;

  // Stored JSON is re-validated so an old row can never crash the page.
  const parsed = comparisonSchema.safeParse(row.data);
  if (!parsed.success) {
    console.error(`Comparison ${slug} failed validation`, parsed.error.issues);
    return null;
  }
  return {
    slug: row.slug,
    data: parsed.data,
    rulesId: row.rulesId,
    createdAt: row.createdAt,
  };
}
