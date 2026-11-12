import { eq } from "drizzle-orm";
import type { ExpoSQLiteDatabase } from "drizzle-orm/expo-sqlite";

import type { ProfileStore } from "./profile-store";
import * as schema from "./schema";

const PROFILE_ID = 1;

export function createSqliteProfileStore(db: ExpoSQLiteDatabase<typeof schema>): ProfileStore {
  return {
    async getProfile() {
      const row = await db.select().from(schema.profile).where(eq(schema.profile.id, PROFILE_ID)).get();
      if (!row) return null;
      return {
        habitType: row.habitType,
        jajanBudget: row.jajanBudget,
        onboardingCompletedAt: row.onboardingCompletedAt,
      };
    },
    async completeOnboarding({ habitType, jajanBudget }) {
      const values = { id: PROFILE_ID, habitType, jajanBudget, onboardingCompletedAt: new Date() };
      await db.transaction(async (tx) => {
        await tx.insert(schema.profile).values(values).onConflictDoUpdate({ target: schema.profile.id, set: values });
      });
      return { habitType, jajanBudget, onboardingCompletedAt: values.onboardingCompletedAt };
    },
    async updateJajanBudget(jajanBudget) {
      const rows = await db
        .update(schema.profile)
        .set({ jajanBudget })
        .where(eq(schema.profile.id, PROFILE_ID))
        .returning();
      const row = rows[0];
      if (!row) throw new Error("No profile");
      return { habitType: row.habitType, jajanBudget: row.jajanBudget, onboardingCompletedAt: row.onboardingCompletedAt };
    },
  };
}
