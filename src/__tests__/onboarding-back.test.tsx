import { expect, test } from "@jest/globals";
import { fireEvent, screen, waitFor } from "expo-router/testing-library";

import { answer, launchApp } from "../test-utils/app";

test("back keeps the previous answer selected; back on question 1 returns to welcome", async () => {
  const { app } = await launchApp();
  await fireEvent.press(await screen.findByText("Mulai"));
  await answer("Tahu-tahu habis aja");
  await screen.findByText("Pertanyaan 2 dari 3");

  await fireEvent.press(screen.getByLabelText("Kembali"));
  await screen.findByText("Pertanyaan 1 dari 3");
  expect(await screen.findByRole("radio", { name: "Tahu-tahu habis aja" })).toBeSelected();
  expect(screen.getByText("Lanjut")).toBeEnabled();

  await fireEvent.press(screen.getByLabelText("Kembali"));
  await waitFor(() => expect(app.getPathname()).toBe("/welcome"));
});
