import { expect, test } from "@jest/globals";
import { fireEvent, screen, waitFor } from "expo-router/testing-library";

import { answer, launchApp } from "../test-utils/app";

// Closing the app mid-flow: quiz answers live only in memory, so nothing reaches the store,
// and a launch with an empty store opens welcome (a fresh launch = a fresh test file).
test("answers before the budget step are not saved; an empty store opens welcome", async () => {
  const { app, store } = await launchApp();
  await waitFor(() => expect(app.getPathname()).toBe("/welcome"));
  await fireEvent.press(screen.getByText("Mulai"));
  await answer("Langsung kepakai semua");
  await answer("Langsung checkout");
  await answer("Kira-kira tahu");
  await screen.findByText("Tipe kebiasaanmu");
  expect(await store.getProfile()).toBeNull();
});
