#!/usr/bin/env bash
# Ship the app to this project's own user on the VM and start it with rootless Docker.
# Usage: scripts/deploy/deploy-to-oracle.sh <PUBLIC_IP>
#   SKIP_ENV_SYNC=1 keeps the .env already on the VM (CI uses this).
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/../.."

HOST="${1:-}"
[ -n "$HOST" ] || { echo "Usage: $0 <PUBLIC_IP> (set ORACLE_VM_IP in .env for make deploy)" >&2; exit 1; }
KEY="$HOME/.ssh/ssgl_oracle_deploy"
USER_NAME="ssgldeploy"
DIR="/home/$USER_NAME/startup-school-gemma-lab"
SSH=(ssh -i "$KEY" -o StrictHostKeyChecking=accept-new "$USER_NAME@$HOST")
[ -f "$KEY" ] || { echo "Missing deploy key $KEY" >&2; exit 1; }

"${SSH[@]}" "mkdir -p $DIR"
rsync -az --delete -e "ssh -i $KEY" --exclude .git --exclude node_modules --exclude .next \
  --exclude __pycache__ --exclude '.env*' ./ "$USER_NAME@$HOST:$DIR/"
if [ "${SKIP_ENV_SYNC:-}" != "1" ]; then scp -i "$KEY" .env "$USER_NAME@$HOST:$DIR/.env"; fi

TOKEN="${POSTHOG_TOKEN:-}"
[[ "$TOKEN" =~ ^[A-Za-z0-9_]*$ ]] || { echo "POSTHOG_TOKEN has unexpected characters" >&2; exit 1; }
INFO="GIT_HASH=$(git rev-parse HEAD) BUILD_TIME=$(date -u +%Y-%m-%dT%H:%M:%SZ)${TOKEN:+ POSTHOG_TOKEN=$TOKEN}"
"${SSH[@]}" "cd $DIR && export XDG_RUNTIME_DIR=/run/user/\$(id -u) && export DOCKER_HOST=unix://\$XDG_RUNTIME_DIR/docker.sock && \
  $INFO docker compose -f infra/docker-compose.yml -f infra/docker-compose.tunnel.yml --env-file .env up -d --build && docker image prune -f >/dev/null"
