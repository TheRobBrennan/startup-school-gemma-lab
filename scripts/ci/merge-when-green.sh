#!/usr/bin/env bash
# Watch a PR's checks and merge it once all pass. Stops without merging on any failure.
# Usage: scripts/ci/merge-when-green.sh <pr-number>
set -euo pipefail

PR="${1:?usage: merge-when-green.sh <pr-number>}"

# A new PR takes a few seconds to register its checks.
for _ in $(seq 1 24); do
  [[ $(gh pr checks "$PR" 2>&1 || true) == *"no checks reported"* ]] || break
  sleep 5
done

gh pr checks "$PR" --watch --fail-fast
gh pr merge "$PR" --merge --delete-branch
gh pr view "$PR" --json state -q .state
