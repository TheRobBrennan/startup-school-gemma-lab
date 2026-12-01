#!/usr/bin/env bash
# Bump the version in the root and web package.json from a PR title.
# Prints the new version. Usage: scripts/ci/bump-version.sh "<pr title>"
set -euo pipefail

BUMP=$("$(dirname "$0")/classify-pr-title.sh" "${1:-}") || { echo "Invalid PR title: ${1:-}" >&2; exit 1; }

IFS=. read -r MAJOR MINOR PATCH <<< "$(jq -r .version package.json)"
case "$BUMP" in
  major) NEW="$((MAJOR + 1)).0.0" ;;
  minor) NEW="${MAJOR}.$((MINOR + 1)).0" ;;
  *)     NEW="${MAJOR}.${MINOR}.$((PATCH + 1))" ;;
esac

# The root and the web app carry the same version
for f in package.json apps/web/package.json; do
  jq ".version = \"$NEW\"" "$f" > "$f.tmp" && mv "$f.tmp" "$f"
done
echo "$NEW"
