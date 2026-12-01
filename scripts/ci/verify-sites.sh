#!/usr/bin/env bash
# Wait for each address to answer after a deploy. Any status below 400 passes.
# Usage: scripts/ci/verify-sites.sh <url>...
set -euo pipefail
for url in "$@"; do
  for i in $(seq 1 18); do
    code=$(curl -sL -o /dev/null --max-time 15 -w '%{http_code}' "$url" || true)
    echo "Attempt $i: $url -> ${code:-000}"
    [ "${code:-000}" -ge 200 ] && [ "${code:-000}" -lt 400 ] && break
    [ "$i" -eq 18 ] && { echo "$url did not answer after the deploy" >&2; exit 1; }
    sleep 10
  done
done
