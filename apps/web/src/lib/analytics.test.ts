import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { ANALYTICS_HOSTNAME, capture } from "./analytics";

const live = { token: "phc_test", hostname: ANALYTICS_HOSTNAME };
const send = vi.fn(() => Promise.resolve(new Response()));

beforeEach(() => {
  send.mockClear();
  vi.stubGlobal("fetch", send);
  // Node 26 shadows jsdom's localStorage, so the test brings its own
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
afterEach(() => vi.unstubAllGlobals());

it("sends an event only from the live host with a token", () => {
  capture({ event: "greeting_checked" }, { ...live, token: "" });
  capture({ event: "greeting_checked" }, { ...live, hostname: "localhost" });
  expect(send).not.toHaveBeenCalled();
  capture({ event: "greeting_checked" }, live);
  expect(send).toHaveBeenCalledTimes(1);
});
