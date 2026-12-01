# Startup School Gemma Lab

Next.js web in `apps/web`, FastAPI in `apps/api`.

## Install and run in Docker, always
Use this project's Docker setup for installs, tests, builds, and runs: `make up`, `make test`, `make check-web`,
`make lint`, `make e2e`. Never install on the host.

## Every change
1. Tests with the change. 2. Responsive at 320, 375, 768, and 1280. 3. PostHog events, docs, and privacy copy in the
same PR, or say why none are needed.

## Git
- Branch `YYYY.MM.DD/short-description`, never commit to `main`. PR titles are semantic; the title picks the version bump.
- After opening a PR run `scripts/ci/merge-when-green.sh <number>`. Do not ask whether to check again or to merge.
  Stop on a failed check, a review that was asked for, or a visible change that has not been seen.
- The `PR Screenshots` workflow adds before and after pictures. Add new pages to `apps/web/e2e/screenshots.spec.ts`.
  A change with no visible effect gets the `no-visual-change` label.

## The assistant sets up PostHog
All PostHog setup is done by the assistant, end to end: create the project (US Cloud), turn on Discard client IP
data, confirm $0 billing limits, `make posthog-token`, deploy, verify live events, build the dashboard.

## Deploy
See `docs/deploy.md`. This project has its own non-sudo VM user and SSH key.
