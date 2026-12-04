import { expect, test } from "@jest/globals";
import { fireEvent, screen, waitFor } from "expo-router/testing-library";

import { launchApp, onboardedProfile } from "../test-utils/app";
import { makeGoal } from "../test-utils/entries";

test("free users stop at three active goals: the sheet opens instead of the form and links to Premium", async () => {
  // Made-up goals.
  const { app } = await launchApp({
    profile: onboardedProfile(),
    goals: [
      makeGoal({ id: "g-1", name: "Liburan ke Bali", icon: "map", target: 1500000, createdAt: new Date(2026, 0, 1) }),
      makeGoal({ id: "g-2", name: "Dana darurat", icon: "shield", target: 6000000, createdAt: new Date(2026, 1, 1) }),
      makeGoal({ id: "g-3", name: "HP baru", icon: "smartphone", target: 4000000, createdAt: new Date(2026, 2, 1) }),
    ],
  });
  await waitFor(() => expect(app.getPathname()).toBe("/beranda"));

  await fireEvent.press(screen.getByText("Tabung"));
  await waitFor(() => expect(app.getPathname()).toBe("/tabung"));

  // The oldest unfinished goal is the big picture card; the others are listed below it.
  expect(screen.getByTestId("main-goal-hero")).toHaveProp("accessibilityLabel", "Liburan ke Bali, 0 persen, Rp0 dari Rp1.500.000");
  expect(screen.getByText("Tujuan lain")).toBeTruthy();
  expect(screen.getByTestId("goal-quota")).toHaveProp("accessibilityLabel", "Tujuan aktif 3 dari 3");
  expect(screen.getByText("Slot gratis penuh")).toBeTruthy();
  expect(screen.getByTestId("locked-goal-row")).toBeTruthy();

  // "Buat tujuan baru" opens the sheet, not the form.
  await fireEvent.press(screen.getByText("Buat tujuan baru"));
  expect(await screen.findByText("Impianmu lebih dari 3? Keren!")).toBeTruthy();
  expect(app.getPathname()).toBe("/tabung");
  await fireEvent.press(screen.getByText("Nanti dulu"));
  await waitFor(() => expect(screen.queryByText("Impianmu lebih dari 3? Keren!")).toBeNull());

  // The locked row opens the same sheet; "Lihat Premium" opens the offer screen.
  await fireEvent.press(screen.getByTestId("locked-goal-row"));
  await fireEvent.press(await screen.findByText("Lihat Premium"));
  await waitFor(() => expect(app.getPathname()).toBe("/premium"));
  expect(screen.getByText("Jajan Tenang Premium")).toBeTruthy();
  expect(screen.getByTestId("premium-status")).toHaveTextContent("Cara berlangganan segera hadir. Semua fitur dasar tetap gratis.");
});
