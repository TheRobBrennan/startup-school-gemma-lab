# Monitoring and analytics

## Uptime
UptimeRobot, HTTP check of `https://startup-school-gemma-lab.example.com` every 5 minutes. Not set up yet.

## Analytics
PostHog, US Cloud. Off until a project token is built in: copy it in the project settings, then `make posthog-token`.

- Only the live host sends. No cookies, autocapture, session recording, or person profiles. Do Not Track respected.
- `?analytics=off`, `?analytics=on`, and a switch on `/privacy`.
- Never send anything a person typed. Changing what is collected means updating `/privacy` in the same PR.

| Event | Properties |
| --- | --- |
| `$pageview` | path |
