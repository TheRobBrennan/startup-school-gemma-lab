// Analytics sent straight to PostHog's capture API: no SDK, no cookies, no autocapture.
// Event properties must never carry anything a person typed, or who they are.

const ENDPOINT = "https://us.i.posthog.com/i/v0/e/";
export const ANALYTICS_HOSTNAME = "startup-school-gemma-lab.example.com";
const OPT_OUT_KEY = "ssgl-analytics-off";
const CHOICE_EVENT = "ssgl-analytics-choice";
// Add every new page here, and every new event to AnalyticsEvent and docs/monitoring-and-analytics.md
const PAGES = new Set(["/", "/privacy"]);

export type AnalyticsEvent = { event: "$pageview"; $pathname: string } | { event: "greeting_checked" };

let visitId: string | undefined;

function optedOut() {
  const choice = new URLSearchParams(window.location.search).get("analytics");
  try {
    if (choice === "off") window.localStorage.setItem(OPT_OUT_KEY, "1");
    if (choice === "on") window.localStorage.removeItem(OPT_OUT_KEY);
    return window.localStorage.getItem(OPT_OUT_KEY) === "1";
  } catch {
    return choice === "off";
  }
}

export function analyticsEnabled() {
  try {
    return window.localStorage.getItem(OPT_OUT_KEY) !== "1";
  } catch {
    return true;
  }
}

export function setAnalyticsEnabled(enabled: boolean) {
  try {
    if (enabled) window.localStorage.removeItem(OPT_OUT_KEY);
    else window.localStorage.setItem(OPT_OUT_KEY, "1");
  } catch {
    // Blocked storage keeps the default
  }
  window.dispatchEvent(new Event(CHOICE_EVENT));
}

export function subscribeToAnalyticsChoice(listener: () => void) {
  window.addEventListener(CHOICE_EVENT, listener);
  window.addEventListener("storage", listener);
  return () => {
    window.removeEventListener(CHOICE_EVENT, listener);
    window.removeEventListener("storage", listener);
  };
}

export function capture(
  { event, ...properties }: AnalyticsEvent,
  // The project token is write-only and built in on deploy. Without it, analytics is off.
  { token = process.env.NEXT_PUBLIC_POSTHOG_TOKEN ?? "", hostname = window.location.hostname } = {},
) {
  if (optedOut() || !token || hostname !== ANALYTICS_HOSTNAME || navigator.doNotTrack === "1") return;
  if ("$pathname" in properties && !PAGES.has(properties.$pathname)) return;

  visitId ??= crypto.randomUUID();
  const path = "$pathname" in properties ? properties.$pathname : window.location.pathname;
  void fetch(ENDPOINT, {
    method: "POST",
    credentials: "omit",
    referrerPolicy: "no-referrer",
    keepalive: true,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      api_key: token,
      event,
      distinct_id: visitId,
      properties: {
        ...properties,
        $current_url: `https://${ANALYTICS_HOSTNAME}${path}`,
        $host: ANALYTICS_HOSTNAME,
        $process_person_profile: false,
      },
    }),
  }).catch(() => {
    // The app works the same when analytics cannot be delivered
  });
}
