import { expect, test } from "@jest/globals";
import { fireEvent, screen, waitFor } from "expo-router/testing-library";

import { answer, launchApp } from "../test-utils/app";

test("welcome → three answers → result → budget → Beranda, and the profile is saved", async () => {
  const { app, store } = await launchApp();
  await waitFor(() => expect(app.getPathname()).toBe("/welcome"));
  expect(screen.getByText("Hai, aku teman jajanmu!")).toBeTruthy();

  await fireEvent.press(screen.getByText("Mulai"));
  await screen.findByText("Pertanyaan 1 dari 3");
  expect(screen.getByText("Lanjut")).toBeDisabled();

  await answer("Langsung kepakai semua"); // hard_to_save
  await screen.findByText("Pertanyaan 2 dari 3");
  await answer("Masuk keranjang dulu"); // none
  await screen.findByText("Pertanyaan 3 dari 3");
  await answer("Kira-kira tahu"); // hard_to_save

  expect(await screen.findByText("Si Nanti-Nanti")).toBeTruthy();
  expect(app.getPathname()).toBe("/result");
  expect(await store.getProfile()).toBeNull(); // nothing saved before the budget
  await fireEvent.press(screen.getByText("Lanjut"));

  await screen.findByText("Berapa kuota jajanmu sebulan?");
  await fireEvent.press(screen.getByText("Rp800.000"));
  expect(screen.getByTestId("jajan-budget-input").props.value).toBe("800.000");
  await fireEvent.press(screen.getByText("Simpan kuota"));

  // Optional payday reminder step; onboarding is already complete here.
  await waitFor(() => expect(app.getPathname()).toBe("/gajian"));
  expect(await store.getProfile()).not.toBeNull();
  await fireEvent.press(screen.getByText("Nanti saja"));
  await waitFor(() => expect(app.getPathname()).toBe("/beranda"));
  const saved = await store.getProfile();
  expect(saved).toMatchObject({ habitType: "hard_to_save", jajanBudget: 800000, payday: null });
  expect(saved?.onboardingCompletedAt).toBeInstanceOf(Date);
  for (const tab of ["Beranda", "Catat", "Tabung", "Misi"]) expect(screen.getAllByText(tab).length).toBeGreaterThan(0);
});
