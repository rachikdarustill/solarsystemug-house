#!/bin/bash
set -euo pipefail
umask 077
cd /opt/house
install -d -m 700 backups
tmp=$(mktemp backups/.dump.XXXXXX)
trap 'rm -f "$tmp"' EXIT
docker compose exec -T db pg_dump -U house -d house -Fc > "$tmp"
docker compose exec -T db pg_restore -l < "$tmp" >/dev/null
mv "$tmp" "backups/house-$(date -u +%Y%m%dT%H%M%SZ).dump"
