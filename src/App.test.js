import { render, screen } from "@testing-library/react";
import App from "./App";

jest.mock("./useBethakData", () => ({
  __esModule: true,
  default: () => ({
    data: {
      total: 0,
      amount: 0,
      groups: [],
      currentGroup: "",
      familyRemaining: 0,
      showFamily: false,
      section: "none",
    },
    loading: false,
    error: "",
    updateData: jest.fn(),
  }),
}));

test("shows the control view by default", () => {
  window.history.replaceState({}, "", "/");

  render(<App />);

  expect(screen.getByText("Control Panel")).toBeInTheDocument();
});

test("shows the display view when requested in the URL", () => {
  window.history.replaceState({}, "", "/?mode=display");

  render(<App />);

  expect(screen.getByText("المجموع")).toBeInTheDocument();
});
