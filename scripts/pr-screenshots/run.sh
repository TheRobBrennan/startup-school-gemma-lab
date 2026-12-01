#!/usr/bin/env bash
#
# Captures the app at two git refs with the project's own Docker stack, so a PR
# shows a real before and after. Both sides are built from source and use the
# head's capture spec, so only the app differs.
#
# Usage: scripts/pr-screenshots/run.sh <base-ref> <out-dir>
# The head is the current checkout. Run `make down` first.
set -euo pipefail

BASE="${1:-}" OUT="${2:-}"
[ -n "$BASE" ] && [ -n "$OUT" ] || { echo "Usage: $0 <base-ref> <out-dir>" >&2; exit 1; }

REPO="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
OUT="$(mkdir -p "$OUT" && cd "$OUT" && pwd)"
WORK="$(mktemp -d)"
# On Linux the containers write files as root, so cleanup is best effort and never fails the run
trap 'git -C "$REPO" worktree remove --force "$WORK/base" >/dev/null 2>&1 || true; rm -rf "$WORK" >/dev/null 2>&1 || true' EXIT

capture() {
  local label="$1" tree="$2"
  echo "==> [$label] capturing"
  touch "$tree/.env" # compose reads it; every value has a default
  make -C "$tree" screenshots LABEL="$label"
  cp "$tree"/apps/web/pr-shots/"$label"-*.png "$OUT/"
  rm -rf "$tree"/apps/web/pr-shots 2>/dev/null || true
}

git -C "$REPO" worktree add --detach "$WORK/base" "$BASE" >/dev/null
# The base may predate the capture tooling
cp "$REPO/Makefile" "$WORK/base/Makefile"
cp "$REPO/apps/web/e2e/screenshots.spec.ts" "$WORK/base/apps/web/e2e/"

capture before "$WORK/base"
capture after "$REPO"
ls -1 "$OUT"/*.png
