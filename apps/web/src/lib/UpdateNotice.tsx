"use client";

import { useCallback, useEffect, useState } from "react";

const CHECK_EVERY_MS = 10 * 60 * 1000;

// Tells an open tab that a newer version has been deployed. It asks when the tab
// comes back into view, when its window regains focus, and every ten minutes
// while visible. It never reloads on its own.
export default function UpdateNotice({
  current = process.env.NEXT_PUBLIC_APP_VERSION,
  reload = () => window.location.reload(),
}: {
  current?: string;
  reload?: () => void;
}) {
  const [latest, setLatest] = useState<string | null>(null);
  const [dismissed, setDismissed] = useState<string | null>(null);

  const check = useCallback(async () => {
    if (document.visibilityState !== "visible" || !navigator.onLine) return;
    try {
      const response = await fetch("/api/version", { cache: "no-store" });
      if (!response.ok) return;
      const { version } = await response.json();
      if (typeof version === "string") setLatest(version);
    } catch {
      // Offline or mid-deploy: ask again later
    }
  }, []);

  useEffect(() => {
    const timer = setInterval(check, CHECK_EVERY_MS);
    document.addEventListener("visibilitychange", check);
    window.addEventListener("focus", check);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
      window.removeEventListener("focus", check);
    };
  }, [check]);

  if (latest === null || latest === current || latest === dismissed) return null;

  return (
    <div
      role="status"
      className="fixed inset-x-3 bottom-6 z-40 mx-auto flex max-w-md flex-wrap items-center justify-center gap-x-3 gap-y-2 rounded-xl border border-white/20 bg-zinc-900 p-3 text-white shadow-2xl"
    >
      <p className="text-sm font-semibold">A new version is ready</p>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={reload}
          className="min-h-11 rounded-md bg-white px-4 text-sm font-bold text-zinc-900 hover:bg-zinc-200"
        >
          Refresh
        </button>
        <button
          type="button"
          onClick={() => setDismissed(latest)}
          className="min-h-11 rounded-md border border-white/30 px-4 text-sm font-medium hover:bg-white/10"
        >
          Later
        </button>
      </div>
    </div>
  );
}
