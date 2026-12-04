import { expect, test } from "@jest/globals";
import { fireEvent, screen, waitFor } from "expo-router/testing-library";

import { launchApp, onboardedProfile } from "../test-utils/app";
import { makeDeposit, makeGoal } from "../test-utils/entries";

test("a reached goal frees a slot; premium (development toggle) removes the limit and the quota row", async () => {
  // Made-up goals: one of the three is reached, so only two count.
  const { app } = await launchApp({
    profile: onboardedProfile(),
    goals: [
      makeGoal({ id: "g-1", name: "Nonton konser", icon: "music", target: 300000, createdAt: new Date(2026, 0, 1) }),
      makeGoal({ id: "g-2", name: "Dana darurat", icon: "shield", target: 6000000, createdAt: new Date(2026, 1, 1) }),
      makeGoal({ id: "g-3", name: "HP baru", icon: "smartphone", target: 4000000, createdAt: new Date(2026, 2, 1) }),
    ],
    deposits: [makeDeposit({ goalId: "g-1", amount: 300000, occurredOn: "2026-02-01" })],
  });
  await waitFor(() => expect(app.getPathname()).toBe("/beranda"));

  await fireEvent.press(screen.getByText("Tabung"));
  await waitFor(() => expect(app.getPathname()).toBe("/tabung"));
  expect(screen.getByTestId("goal-quota")).toHaveProp("accessibilityLabel", "Tujuan aktif 2 dari 3");
  expect(screen.queryByTestId("locked-goal-row")).toBeNull();

  // Room for one more: the form opens, with the picture preview following the chosen icon.
  await fireEvent.press(screen.getByText("Buat tujuan baru"));
  await waitFor(() => expect(app.getPathname()).toBe("/tujuan/baru"));
  expect(screen.getByTestId("goal-preview")).toHaveProp("accessibilityLabel", "Nama tujuanmu, 0 persen, Rp0 dari Rp0");
  await fireEvent.changeText(screen.getByTestId("goal-name-input"), "DP rumah");
  await fireEvent.changeText(screen.getByTestId("goal-target-input"), "50000000");
  await fireEvent.press(screen.getByLabelText("Rumah"));
  expect(screen.getByTestId("goal-preview")).toHaveProp("accessibilityLabel", "DP rumah, 0 persen, Rp0 dari Rp50.000.000");
  await fireEvent.press(screen.getByText("Buat tujuan"));
  await waitFor(() => expect(app.getPathname()).toMatch(/^\/tujuan\/goal-/));

  // Back on Tabung the free slots are full; turning on premium in Profil removes the limit.
  await fireEvent.press(screen.getByLabelText("Kembali"));
  await waitFor(() => expect(app.getPathname()).toBe("/tabung"));
  expect(screen.getByTestId("goal-quota")).toHaveProp("accessibilityLabel", "Tujuan aktif 3 dari 3");

  await fireEvent.press(screen.getByText("Beranda"));
  await waitFor(() => expect(app.getPathname()).toBe("/beranda"));
  await fireEvent.press(screen.getByLabelText("Profil"));
  await waitFor(() => expect(app.getPathname()).toBe("/profil"));
  await fireEvent(screen.getByTestId("dev-premium-switch"), "valueChange", true);
  await fireEvent.press(screen.getByLabelText("Kembali"));

  await fireEvent.press(await screen.findByText("Tabung"));
  await waitFor(() => expect(app.getPathname()).toBe("/tabung"));
  expect(screen.queryByTestId("goal-quota")).toBeNull();
  await fireEvent.press(screen.getByText("Buat tujuan baru"));
  await waitFor(() => expect(app.getPathname()).toBe("/tujuan/baru"));
});
