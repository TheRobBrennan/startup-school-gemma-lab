import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import Footer, { formatReleaseTime } from "./Footer";

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
});

it("formats the release time like the other core apps", () => {
  expect(formatReleaseTime("2026-11-29T17:57:00Z", "America/New_York")).toBe(
    "2026.11.29 @ 12:57 PM EST",
  );
  expect(formatReleaseTime("nonsense")).toBeNull();
});

it("shows the repo, version, commit, and release time of a deployed build", () => {
  vi.stubEnv("NEXT_PUBLIC_APP_VERSION", "1.2.3");
  vi.stubEnv("NEXT_PUBLIC_GIT_HASH", "abcdef0123456789");
  vi.stubEnv("NEXT_PUBLIC_BUILD_TIME", "2026-11-29T18:00:00Z");
  const text = render(<Footer />).container.textContent;
  expect(text).toContain("GitHub · v1.2.3 · abcdef0");
  expect(text).toContain("Released 2026.11.");
  expect(screen.getByText("abcdef0").getAttribute("href")).toMatch(/commit\/abcdef0123456789$/);
});

it("shows only the repo and version in local development", () => {
  vi.stubEnv("NEXT_PUBLIC_APP_VERSION", "1.2.3");
  vi.stubEnv("NEXT_PUBLIC_GIT_HASH", "");
  vi.stubEnv("NEXT_PUBLIC_BUILD_TIME", "");
  expect(render(<Footer />).container.textContent).toBe("GitHub · v1.2.3Privacy");
});
