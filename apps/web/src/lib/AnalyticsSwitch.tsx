"use client";

import { useSyncExternalStore } from "react";
import { analyticsEnabled, setAnalyticsEnabled, subscribeToAnalyticsChoice } from "./analytics";

// The visible on/off control on /privacy
export default function AnalyticsSwitch() {
  const on = useSyncExternalStore(subscribeToAnalyticsChoice, analyticsEnabled, () => true);
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={() => setAnalyticsEnabled(!on)}
      className="min-h-11 self-start rounded-md border border-zinc-300 bg-white px-4 font-medium text-black dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
    >
      Analytics: {on ? "On" : "Off"}
    </button>
  );
}
