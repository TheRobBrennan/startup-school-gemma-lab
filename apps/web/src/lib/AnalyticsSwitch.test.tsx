import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it } from "vitest";
import AnalyticsSwitch from "./AnalyticsSwitch";

beforeEach(() => {
  const store = new Map<string, string>();
  Object.defineProperty(window, "localStorage", {
    configurable: true,
    value: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => store.set(k, v),
      removeItem: (k: string) => store.delete(k),
    },
  });
});
afterEach(cleanup);

it("turns analytics off and back on", () => {
  render(<AnalyticsSwitch />);
  const button = screen.getByRole("switch");
  expect(button.textContent).toBe("Analytics: On");
  fireEvent.click(button);
  expect(button.textContent).toBe("Analytics: Off");
  expect(window.localStorage.getItem("ssgl-analytics-off")).toBe("1");
  fireEvent.click(button);
  expect(button.textContent).toBe("Analytics: On");
});
