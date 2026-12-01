import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import UpdateNotice from "./UpdateNotice";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

async function focusWith(version: string) {
  vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ version }))));
  await act(async () => {
    window.dispatchEvent(new Event("focus"));
  });
}

const notice = () => screen.queryByText("A new version is ready");

describe("UpdateNotice", () => {
  it("stays hidden while the version matches", async () => {
    render(<UpdateNotice current="1.0.0" />);
    await focusWith("1.0.0");
    expect(notice()).toBeNull();
  });

  it("offers a refresh when a newer version is deployed", async () => {
    const reload = vi.fn();
    render(<UpdateNotice current="1.0.0" reload={reload} />);
    await focusWith("1.0.1");
    fireEvent.click(screen.getByText("Refresh"));
    expect(reload).toHaveBeenCalled();
  });

  it("stays dismissed for that version, and returns for the next", async () => {
    render(<UpdateNotice current="1.0.0" />);
    await focusWith("1.0.1");
    fireEvent.click(screen.getByText("Later"));
    await focusWith("1.0.1");
    expect(notice()).toBeNull();
    await focusWith("1.0.2");
    expect(notice()).toBeTruthy();
  });
});
