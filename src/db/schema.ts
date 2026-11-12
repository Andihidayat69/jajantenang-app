// Drizzle schema for the on-device database (decision 0003).
// Documented in docs/architecture/data-model.md; names follow docs/glossary.md.
import { sql } from "drizzle-orm";
import { check, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

/** The single local user's profile. One row, id = 1. Written when onboarding completes. */
export const profile = sqliteTable(
  "profile",
  {
    id: integer("id").primaryKey(),
    habitType: text("habit_type", { enum: ["impulsive", "hard_to_save", "not_tracking", "steady"] }).notNull(),
    /** Integer rupiah. */
    jajanBudget: integer("jajan_budget").notNull(),
    onboardingCompletedAt: integer("onboarding_completed_at", { mode: "timestamp_ms" }).notNull(),
  },
  (t) => [check("profile_single_row", sql`${t.id} = 1`), check("jajan_budget_positive", sql`${t.jajanBudget} > 0`)],
);
