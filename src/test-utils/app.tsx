// Test harness for whole-app tests: renders the real routes with an in-memory profile store
// instead of the encrypted SQLite database. Use made-up data only.
//
// expo-router keeps navigation state in module globals, so render the app once per test file
// (one file per scenario). A fresh file is also the closest match to a fresh app launch.
import { jest } from "@jest/globals";
import { fireEvent, renderRouter, screen } from "expo-router/testing-library";

import { createInMemoryProfileStore, type Profile, type ProfileStore } from "@/db/profile-store";

let mockStore: ProfileStore = createInMemoryProfileStore();
let mockFailSaves = false;

jest.mock("@/db/open", () => ({
  openAppStores: async () => ({
    profile: {
      getProfile: () => mockStore.getProfile(),
      completeOnboarding: (input: never) =>
        mockFailSaves ? Promise.reject(new Error("save failed")) : mockStore.completeOnboarding(input),
    },
  }),
}));

export async function launchApp(options: { profile?: Profile | null; failSaves?: boolean } = {}) {
  mockStore = createInMemoryProfileStore(options.profile ?? null);
  mockFailSaves = options.failSaves ?? false;
  const app = await renderRouter("./src/app", { initialUrl: "/" });
  return { app, store: mockStore };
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
