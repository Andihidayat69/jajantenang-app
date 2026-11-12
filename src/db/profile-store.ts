import type { HabitType } from "@/features/habit-check/habit-types";

export type Profile = {
  habitType: HabitType;
  jajanBudget: number; // integer rupiah
  onboardingCompletedAt: Date;
};

export type CompleteOnboardingInput = Pick<Profile, "habitType" | "jajanBudget">;

/** Storage for the local profile. The app uses the SQLite store; tests use the in-memory one. */
export interface ProfileStore {
  getProfile(): Promise<Profile | null>;
  completeOnboarding(input: CompleteOnboardingInput): Promise<Profile>;
  updateJajanBudget(jajanBudget: number): Promise<Profile>;
}

export function createInMemoryProfileStore(initial: Profile | null = null): ProfileStore {
  let current = initial;
  return {
    async getProfile() {
      return current;
    },
    async completeOnboarding(input) {
      current = { ...input, onboardingCompletedAt: new Date() };
      return current;
    },
    async updateJajanBudget(jajanBudget) {
      if (!current) throw new Error("No profile");
      current = { ...current, jajanBudget };
      return current;
    },
  };
}
