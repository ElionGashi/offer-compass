import { jsonb, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import type { Comparison } from "@/lib/offers/schema";

export const comparisons = pgTable("comparisons", {
  id: uuid("id").primaryKey().defaultRandom(),
  /** Short public id used in share links: /c/{slug}. */
  slug: text("slug").notNull().unique(),
  title: text("title").notNull().default(""),
  /** The validated comparison payload. Shares are immutable snapshots. */
  data: jsonb("data").$type<Comparison>().notNull(),
  /** Which payroll rule set the numbers were computed with, e.g. "xk-2026". */
  rulesId: text("rules_id").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export type ComparisonRow = typeof comparisons.$inferSelect;
