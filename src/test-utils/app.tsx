// Test harness for whole-app tests: renders the real routes with an in-memory profile store
// instead of the encrypted SQLite database. Use made-up data only.
//
// expo-router keeps navigation state in module globals, so render the app once per test file
// (one file per scenario). A fresh file is also the closest match to a fresh app launch.
import { jest } from "@jest/globals";
import { fireEvent, renderRouter, screen } from "expo-router/testing-library";

import { createInMemoryEntryStore, type EntryStore } from "@/db/entry-store";
import { createInMemoryProfileStore, type Profile, type ProfileStore } from "@/db/profile-store";
import type { Entry } from "@/features/expenses/entry";

let mockStore: ProfileStore = createInMemoryProfileStore();
let mockEntryStore: EntryStore = createInMemoryEntryStore();
let mockFailSaves = false;

jest.mock("@/db/open", () => ({
  openAppStores: async () => ({
    profile: {
      getProfile: () => mockStore.getProfile(),
      completeOnboarding: (input: never) =>
        mockFailSaves ? Promise.reject(new Error("save failed")) : mockStore.completeOnboarding(input),
      updateJajanBudget: (value: number) => mockStore.updateJajanBudget(value),
    },
    entries: {
      listAll: () => mockEntryStore.listAll(),
      add: (input: never) => mockEntryStore.add(input),
      update: (id: string, input: never) => mockEntryStore.update(id, input),
      remove: (id: string) => mockEntryStore.remove(id),
    },
  }),
}));

export async function launchApp(
  options: { profile?: Profile | null; entries?: Entry[]; failSaves?: boolean } = {},
) {
  mockStore = createInMemoryProfileStore(options.profile ?? null);
  mockEntryStore = createInMemoryEntryStore(options.entries ?? []);
  mockFailSaves = options.failSaves ?? false;
  const app = await renderRouter("./src/app", { initialUrl: "/" });
  return { app, store: mockStore, entryStore: mockEntryStore };
}

/** A made-up onboarded profile. */
export function onboardedProfile(jajanBudget = 800000): Profile {
  return { habitType: "impulsive", jajanBudget, onboardingCompletedAt: new Date(2026, 0, 1) };
}

/** Selects an answer on the current question and continues. */
export async function answer(label: string) {
  await fireEvent.press(await screen.findByText(label));
  await fireEvent.press(screen.getByText("Lanjut"));
}

/** From welcome to the jajan budget step. */
export async function reachBudgetStep(answers: [string, string, string]) {
  await fireEvent.press(await screen.findByText("Mulai"));
  for (const label of answers) await answer(label);
  await fireEvent.press(await screen.findByText("Lanjut")); // result → budget
  await screen.findByText("Berapa kuota jajanmu sebulan?");
}
