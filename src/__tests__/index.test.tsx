import { expect, test } from "@jest/globals";
import { render, screen } from "@testing-library/react-native";

import Index from "../app/index";

test("renders the app name", async () => {
  await render(<Index />);
  expect(screen.getByText("Jajan Tenang")).toBeTruthy();
});
