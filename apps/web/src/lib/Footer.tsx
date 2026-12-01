"use client";

import { useEffect, useState } from "react";

// Repo, version, commit, and release time.
// The version comes from package.json, which main-merge.yml bumps on every merge.
// The commit and the release (deploy) time are baked in when `make deploy` builds
// the image (see Dockerfile.prod). Local development has neither.
const REPO_URL = "https://github.com/TheRobBrennan/startup-school-gemma-lab";

// In the visitor's own time zone, for example "2026.11.14 @ 4:45 PM EST"
export function formatReleaseTime(iso: string, timeZone?: string): string | null {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  const parts = new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZoneName: "short",
    timeZone,
  }).formatToParts(date);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return `${get("year")}.${get("month")}.${get("day")} @ ${get("hour")}:${get("minute")} ${get("dayPeriod")} ${get("timeZoneName")}`;
}

export default function Footer() {
  const version = process.env.NEXT_PUBLIC_APP_VERSION;
  const hash = process.env.NEXT_PUBLIC_GIT_HASH;
  const releasedAt = process.env.NEXT_PUBLIC_BUILD_TIME;
  const [released, setReleased] = useState<string | null>(null);

  useEffect(() => {
    // Needs the browser's time zone, so it can only happen after the first render
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (releasedAt) setReleased(formatReleaseTime(releasedAt));
  }, [releasedAt]);

  const link = "underline underline-offset-2 hover:text-black dark:hover:text-white";
  return (
    <footer className="flex flex-wrap justify-center gap-x-5 gap-y-1 bg-zinc-50 px-4 py-4 font-mono text-xs text-zinc-500 dark:bg-black dark:text-zinc-400">
      <p className="whitespace-nowrap">
        <a href={REPO_URL} target="_blank" rel="noopener noreferrer" className={link}>
          GitHub
        </a>{" "}
        &middot; v{version}
        {hash && (
          <>
            {" "}
            &middot;{" "}
            <a href={`${REPO_URL}/commit/${hash}`} target="_blank" rel="noopener noreferrer" className={link}>
              {hash.slice(0, 7)}
            </a>
          </>
        )}
      </p>
      {released && <p>Released {released}</p>}
      <p>
        <a href="/privacy" className={link}>
          Privacy
        </a>
      </p>
    </footer>
  );
}
