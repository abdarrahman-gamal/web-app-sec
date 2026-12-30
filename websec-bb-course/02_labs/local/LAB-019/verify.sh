#!/usr/bin/env bash
set -euo pipefail
URL="http://127.0.0.1:3001"
echo "Checking LAB-019 readiness at $URL ..."
STATUS=$(curl -s -o /dev/null -w "%{http_code}" --max-time 5 "$URL" || true)
if [ "$STATUS" -ge 200 ] && [ "$STATUS" -lt 400 ]; then
  echo "OK: LAB-019 responded with HTTP $STATUS at $URL"
  exit 0
fi
echo "FAIL: LAB-019 not ready (HTTP status: $STATUS). Ensure Docker Desktop is running and run 'docker compose up -d'." >&2
exit 1
