#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
echo "Resetting LAB-017..."
docker compose down -v --remove-orphans
docker compose up -d
echo "Waiting briefly for http://127.0.0.1:5000..."
sleep 2
bash ./verify.sh
