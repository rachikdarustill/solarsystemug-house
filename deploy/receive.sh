#!/bin/bash
# Forced command for a dedicated deployment key. Only accept a tagged image via stdin.
set -euo pipefail
cd /opt/house
exec 9>.deploy.lock
flock -n 9
[[ ${SSH_ORIGINAL_COMMAND:-} =~ ^release\ ([a-f0-9]{40})$ ]] || exit 64
export HOUSE_IMAGE="house:${BASH_REMATCH[1]}"
docker load
docker image inspect "$HOUSE_IMAGE" >/dev/null
docker compose up -d --wait db
./backup.sh
docker compose up -d --no-build api
for attempt in {1..45}; do
  if curl --fail --silent http://127.0.0.1:3100/health/ready >/dev/null; then
    printf '%s\n' "$HOUSE_IMAGE" > current-image
    exit 0
  fi
  sleep 2
done
docker compose ps
exit 1
